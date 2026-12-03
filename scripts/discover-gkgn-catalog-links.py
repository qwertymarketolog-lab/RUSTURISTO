#!/usr/bin/env python3
"""Snapshot official GKGN/ Rosreestr catalogue pages and inventory their real links."""
import argparse
import hashlib
import json
import ssl
import urllib.error
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse

PAGES = {
    "rosreestr_csv_catalog": "https://rosreestr.gov.ru/opendata/7706560536svedeniyaizgosudarstvennogokatalogageograficheskikhnazvaniy/",
    "gkgn_pdf_catalog": "https://kadastr.ru/services/gosudarstvennyy-katalog-geograficheskikh-nazvaniy/",
}


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag.lower() == "a" and attrs.get("href"):
            self.links.append({"tag": "a", "href": attrs["href"], "text": ""})
        elif tag.lower() in {"iframe", "source"} and attrs.get("src"):
            self.links.append({"tag": tag.lower(), "href": attrs["src"], "text": ""})

    def handle_data(self, data):
        if self.links and data.strip():
            self.links[-1]["text"] = (self.links[-1]["text"] + " " + data.strip()).strip()


def fetch_page(url, timeout):
    request = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; RusTuristo-source-audit/1.0)",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.5",
    })
    try:
        with urllib.request.urlopen(request, timeout=timeout, context=ssl.create_default_context()) as response:
            body = response.read()
            content_type = response.headers.get("Content-Type", "")
            status = response.status
            final_url = response.geturl()
            headers = dict(response.headers.items())
    except urllib.error.HTTPError as error:
        body = error.read()
        content_type = error.headers.get("Content-Type", "") if error.headers else ""
        status = error.code
        final_url = error.geturl()
        headers = dict(error.headers.items()) if error.headers else {}
    return body, status, final_url, content_type, headers


def write_manifest(path, inventory):
    path.write_text(json.dumps(inventory, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    parser.add_argument("--timeout", type=int, default=30)
    args = parser.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    snapshots = out / "html"
    snapshots.mkdir(exist_ok=True)
    checked_at = datetime.now(timezone.utc).isoformat()
    records = []
    all_links = []

    for key, url in PAGES.items():
        record = {
            "key": key, "requested_url": url, "checked_at": checked_at,
            "status": "fetch_error", "http_status": None, "final_url": None,
            "content_type": None, "bytes": 0, "sha256": None,
            "snapshot": None, "links": [], "error": None,
        }
        try:
            body, status, final_url, content_type, headers = fetch_page(url, args.timeout)
            record.update({
                "http_status": status, "final_url": final_url,
                "content_type": content_type, "bytes": len(body),
                "sha256": hashlib.sha256(body).hexdigest(),
                "response_headers": headers,
            })
            if body:
                filename = key + ".html"
                (snapshots / filename).write_bytes(body)
                record["snapshot"] = "html/" + filename
            if status != 200:
                record["status"] = "http_error"
            elif not body:
                record["status"] = "empty_response"
            elif "html" not in content_type.lower() and b"<html" not in body[:4096].lower() and b"<!doctype" not in body[:4096].lower():
                record["status"] = "non_html_response"
            else:
                record["status"] = "captured"
                parser_obj = LinkParser()
                parser_obj.feed(body.decode("utf-8", errors="replace"))
                for item in parser_obj.links:
                    absolute = urljoin(final_url, item["href"])
                    parsed = urlparse(absolute)
                    if parsed.scheme not in {"http", "https"}:
                        continue
                    path = parsed.path.lower()
                    suffix = Path(path).suffix
                    kind = "csv" if suffix == ".csv" else "pdf" if suffix == ".pdf" else "other"
                    link = {
                        "catalog": key, "kind": kind, "url": absolute,
                        "text": item["text"], "tag": item["tag"],
                        "host": parsed.hostname,
                    }
                    record["links"].append(link)
                    all_links.append(link)
        except Exception as error:
            record["error"] = f"{type(error).__name__}: {error}"
        records.append(record)
        print(
            f"{key}: {record['status']} HTTP={record['http_status']} "
            f"bytes={record['bytes']} links={len(record['links'])} "
            f"error={record['error']!r}",
            flush=True,
        )

    inventory = {
        "source": "Official catalogue HTML snapshots; links are inventoried, not downloaded or presumed valid.",
        "checked_at": checked_at,
        "pages_requested": len(PAGES),
        "pages_captured": sum(item["status"] == "captured" for item in records),
        "link_counts": {
            kind: sum(item["kind"] == kind for item in all_links)
            for kind in ("csv", "pdf", "other")
        },
        "pages": records,
        "links": all_links,
    }
    write_manifest(out / "discovery.json", inventory)
    print(json.dumps({"pages_captured": inventory["pages_captured"], "link_counts": inventory["link_counts"]}, ensure_ascii=False))
    if inventory["pages_captured"] == 0:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
