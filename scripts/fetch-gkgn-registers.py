#!/usr/bin/env python3
"""Fetch only GKGN PDFs whose exact URLs were discovered in an official catalogue index."""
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
from urllib.parse import urlparse

PDF_CATALOG_URL = "https://cgkipd.ru/science/names/reestry-gkgn.php"
ROSREESTR_CSV_CATALOG_URL = "https://rosreestr.gov.ru/opendata/7706560536svedeniyaizgosudarstvennogokatalogageograficheskikhnazvaniy/"
ALLOWED_HOSTS = {"cgkipd.ru", "www.cgkipd.ru", "kadastr.ru", "www.kadastr.ru"}


class FetchFailure(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def safe_slug(value):
    value = re.sub(r"[^0-9A-Za-zА-Яа-яЁё]+", "-", value).strip("-").lower()
    return value or "region"


def validate_official_pdf_url(url):
    parsed = urlparse(url or "")
    return parsed.scheme == "https" and parsed.hostname in ALLOWED_HOSTS


def fetch_pdf(url, timeout=20, context=None):
    request = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
        "Accept": "application/pdf,application/octet-stream,*/*;q=0.8",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.5",
        "Referer": "https://cgkipd.ru/",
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
    parser.add_argument("--url-map", help="JSON object mapping exact region names to verified official PDF URLs")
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
    url_map = json.loads(Path(args.url_map).read_text(encoding="utf-8")) if args.url_map else {}
    if not isinstance(url_map, dict):
        raise ValueError("--url-map must contain a JSON object")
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
        url = url_map.get(name)
        result = {
            "region_name": name, "status": "url_not_discovered",
            "source": "State Catalogue of Geographical Names (AGKGN), Roskadastr",
            "checked_at": checked_at, "url": url, "last_modified": None,
            "bytes": 0, "sha256": None, "error": None,
        }
        if url:
            if not validate_official_pdf_url(url):
                result.update({"status": "invalid_source_url", "error": "URL is not HTTPS on an approved official catalogue host"})
            else:
                try:
                    body, last_modified, status = fetch_pdf(url, args.timeout, context)
                    path = pdf_dir / (safe_slug(name) + ".pdf")
                    path.write_bytes(body)
                    result.update({
                        "status": "downloaded", "last_modified": last_modified,
                        "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest(),
                        "local_file": str(path.relative_to(out)), "http_status": status,
                    })
                except FetchFailure as error:
                    result.update({"status": error.status, "error": str(error)})
        else:
            result["error"] = "Exact PDF URL has not yet been discovered from the official catalogue index; no guessed URL was requested."
        results.append(result)
        print(f"{result['status'].upper()} {name}" + (f" — {url}" if url else " — exact source URL not discovered"), flush=True)
        if index + 1 < len(regions):
            time.sleep(max(0, args.delay))

    counts = {}
    for item in results:
        counts[item["status"]] = counts.get(item["status"], 0) + 1
    manifest = {
        "source": "PПК Роскадастр / Государственный каталог географических названий",
        "pdf_catalog_index": PDF_CATALOG_URL,
        "rosreestr_csv_catalog": ROSREESTR_CSV_CATALOG_URL,
        "checked_at": checked_at,
        "requested_regions": len(results),
        "downloaded_regions": counts.get("downloaded", 0),
        "status_counts": counts,
        "discovery_note": "No regional PDF URL is inferred from a filename pattern. Only exact URLs discovered in the official catalogue index and supplied through --url-map are eligible for download.",
        "regions": results,
    }
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"requested_regions": manifest["requested_regions"], "downloaded_regions": manifest["downloaded_regions"], "status_counts": counts}, ensure_ascii=False))
    if manifest["downloaded_regions"] == 0:
        print("ERROR: zero regional PDFs downloaded; manifest preserved, but retrieval is not successful.", flush=True)
        raise SystemExit(2)


if __name__ == "__main__":
    main()
