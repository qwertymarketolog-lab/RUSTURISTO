#!/usr/bin/env python3
"""Fetch official regional populated-place registers from the State Catalogue of Geographical Names."""
import argparse
import hashlib
import json
import re
import ssl
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

BASE = "https://kadastr.ru/upload/export_kadastr_files/"
ALIASES = {
    "Республика Адыгея (Адыгея)": ["Республика Адыгея", "Адыгея"],
    "Кемеровская область - Кузбасс": ["Кемеровская область - Кузбасс", "Кемеровская область"],
    "Республика Северная Осетия - Алания": ["Республика Северная Осетия - Алания", "Республика Северная Осетия"],
    "Чувашская Республика - Чувашия": ["Чувашская Республика - Чувашия", "Чувашская Республика"],
    "Ханты-Мансийский автономный округ - Югра": ["Ханты-Мансийский автономный округ - Югра", "Ханты-Мансийский автономный округ"],
    "Москва": ["Москва", "г. Москва"],
    "Санкт-Петербург": ["Санкт-Петербург", "г. Санкт-Петербург"],
    "Севастополь": ["Севастополь", "г. Севастополь"],
}


class FetchFailure(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def safe_slug(value):
    value = re.sub(r"[^0-9A-Za-zА-Яа-яЁё]+", "-", value).strip("-").lower()
    return value or "region"


def candidate_names(region_name):
    return list(dict.fromkeys(ALIASES.get(region_name, [region_name])))


def fetch_pdf(url, timeout=20, context=None):
    request = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        "Accept": "application/pdf,application/octet-stream,*/*;q=0.8",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.5",
        "Referer": "https://kadastr.ru/",
    })
    last_error = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, context=context, timeout=timeout) as response:
                body = response.read()
                if response.status != 200:
                    raise FetchFailure("http_error", f"HTTP {response.status}")
                if not body.startswith(b"%PDF-"):
                    raise FetchFailure("invalid_content", "response is not a PDF document")
                return body, response.headers.get("Last-Modified"), response.status
        except urllib.error.HTTPError as error:
            status = "forbidden" if error.code == 403 else "not_found" if error.code == 404 else "http_error"
            raise FetchFailure(status, f"HTTP {error.code}") from error
        except ssl.SSLError as error:
            raise FetchFailure("tls_error", str(error)) from error
        except (TimeoutError, urllib.error.URLError) as error:
            reason = getattr(error, "reason", error)
            if isinstance(reason, ssl.SSLError):
                raise FetchFailure("tls_error", str(reason)) from error
            last_error = error
            if attempt < 2:
                time.sleep(attempt + 1)
    raise FetchFailure("network_error", str(last_error))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--regions", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--delay", type=float, default=0.2)
    parser.add_argument("--timeout", type=int, default=8)
    parser.add_argument("--ca-cert")
    parser.add_argument("--only", default="", help="Comma-separated exact region names for a bounded probe")
    args = parser.parse_args()

    source = json.loads(Path(args.regions).read_text(encoding="utf-8"))
    regions = source.get("regions", source if isinstance(source, list) else [])
    only = {item.strip() for item in args.only.split(",") if item.strip()}
    if only:
        regions = [item for item in regions if (item.get("name") or item.get("region_name") or "") in only]
    out = Path(args.out)
    pdf_dir = out / "pdf"
    pdf_dir.mkdir(parents=True, exist_ok=True)
    context = ssl.create_default_context(cafile=args.ca_cert) if args.ca_cert else ssl.create_default_context()
    checked_at = datetime.now(timezone.utc).isoformat()
    results = []

    for index, region in enumerate(regions):
        name = region.get("name") or region.get("region_name") or ""
        if not name:
            continue
        result = {
            "region_name": name, "status": "not_found",
            "source": "State Catalogue of Geographical Names (AGKGN), Roskadastr",
            "title": "Реестр зарегистрированных в АГКГН географических названий населённых пунктов",
            "checked_at": checked_at, "url": None, "last_modified": None,
            "bytes": 0, "sha256": None, "error": None,
        }
        errors = []
        for alias in candidate_names(name):
            url = BASE + quote(alias + "_202нп.pdf", safe="")
            try:
                body, last_modified, status = fetch_pdf(url, args.timeout, context)
                path = pdf_dir / (safe_slug(name) + ".pdf")
                path.write_bytes(body)
                result.update({
                    "status": "downloaded", "url": url, "last_modified": last_modified,
                    "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest(),
                    "local_file": str(path.relative_to(out)), "http_status": status,
                })
                break
            except FetchFailure as error:
                errors.append({"status": error.status, "message": f"{alias}: {error}"})
                if error.status == "forbidden":
                    break
        if result["status"] != "downloaded":
            statuses = {item["status"] for item in errors}
            if "forbidden" in statuses:
                result["status"] = "forbidden"
            elif statuses == {"not_found"}:
                result["status"] = "not_found"
            elif "tls_error" in statuses:
                result["status"] = "tls_error"
            elif "invalid_content" in statuses:
                result["status"] = "invalid_content"
            elif "http_error" in statuses:
                result["status"] = "http_error"
            elif errors:
                result["status"] = "network_error"
            else:
                result["status"] = "not_attempted"
            result["error"] = " | ".join(item["message"] for item in errors) or "No URL candidate was attempted"
            result["http_status"] = 403 if "forbidden" in statuses else 404 if statuses == {"not_found"} else None
        results.append(result)
        print(f"{result['status'].upper()} {name}" + (f" — {result['url']}" if result["url"] else f" — {result['error']}"), flush=True)
        if index + 1 < len(regions):
            time.sleep(max(0, args.delay))

    counts = {}
    for item in results:
        counts[item["status"]] = counts.get(item["status"], 0) + 1
    manifest = {
        "source": "PПК Роскадастр / Государственный каталог географических названий",
        "source_base_url": BASE, "checked_at": checked_at,
        "requested_regions": len(results), "downloaded_regions": counts.get("downloaded", 0),
        "status_counts": counts,
        "license_note": "The PDFs are official factual register extracts; retain source attribution and review reuse terms before redistributing the source files.",
        "regions": results,
    }
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"requested_regions": manifest["requested_regions"], "downloaded_regions": manifest["downloaded_regions"], "status_counts": counts}, ensure_ascii=False))
    if manifest["downloaded_regions"] == 0:
        print("ERROR: zero regional PDFs downloaded; manifest preserved, but retrieval is not successful.", flush=True)
        raise SystemExit(2)


if __name__ == "__main__":
    main()
