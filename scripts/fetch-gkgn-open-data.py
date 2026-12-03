#!/usr/bin/env python3
"""Attempt to retrieve Rosreestr's national GKGN open-data CSV and its schema."""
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


PAGES = [
    "https://rosreestr.gov.ru/opendata/7706560536svedeniyaizgosudarstvennogokatalogageograficheskikhnazvaniy/",
    "https://www.rosreestr.gov.ru/opendata/7706560536svedeniyaizgosudarstvennogokatalogageograficheskikhnazvaniy/",
]
USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            href = dict(attrs).get("href")
            if href:
                self.current = {"href": href, "text": ""}

    def handle_data(self, data):
        if self.current is not None:
            self.current["text"] += data

    def handle_endtag(self, tag):
        if tag == "a" and self.current is not None:
            self.current["text"] = " ".join(self.current["text"].split())
            self.links.append(self.current)
            self.current = None


def select_resources(links, page_url):
    resolved = []
    for link in links:
        url = urljoin(page_url, link["href"])
        path = urlparse(url).path.lower()
        if any(token in path for token in ("data-", "structure-", "data.csv", "structure.csv")):
            resolved.append({**link, "url": url})
    data = [x for x in resolved if Path(urlparse(x["url"]).path).name.lower().startswith("data-") or Path(urlparse(x["url"]).path).name.lower() == "data.csv"]
    structure = [x for x in resolved if Path(urlparse(x["url"]).path).name.lower().startswith("structure-") or Path(urlparse(x["url"]).path).name.lower() == "structure.csv"]
    return data, structure


def request_bytes(url, referer, timeout=30, context=None):
    request = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "text/html,text/csv,application/zip,application/octet-stream,*/*;q=0.8",
        "Accept-Language": "ru-RU,ru;q=0.9,en;q=0.5",
        "Referer": referer,
    })
    with urllib.request.urlopen(request, context=context or ssl.create_default_context(), timeout=timeout) as response:
        body = response.read()
        return body, response.status, response.headers.get("Content-Type", ""), response.headers.get("Last-Modified")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', required=True)
    parser.add_argument('--ca-cert')
    args = parser.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    context = ssl.create_default_context(cafile=args.ca_cert) if args.ca_cert else ssl.create_default_context()
    checked_at = datetime.now(timezone.utc).isoformat()
    result = {"source": "Rosreestr national GKGN open data", "checked_at": checked_at, "page_attempts": [], "resources": []}
    selected_page = None
    page_bytes = None
    for page_url in PAGES:
        try:
            page_bytes, status, content_type, modified = request_bytes(page_url, "https://rosreestr.gov.ru/", timeout=12, context=context)
            selected_page = page_url
            (out / "gkgn-open-data-page.html").write_bytes(page_bytes)
            result["page_attempts"].append({"url": page_url, "status": status, "content_type": content_type, "last_modified": modified})
            break
        except (urllib.error.URLError, TimeoutError, OSError) as error:
            result["page_attempts"].append({"url": page_url, "status": "error", "error": str(error)})
    if selected_page and page_bytes:
        links = LinkParser()
        links.feed(page_bytes.decode("utf-8", errors="replace"))
        data_links, structure_links = select_resources(links.links, selected_page)
        result["data_links_found"] = len(data_links)
        result["structure_links_found"] = len(structure_links)
        for key, items in (("data", data_links[:3]), ("structure", structure_links[:3])):
            for index, item in enumerate(items):
                try:
                    body, status, content_type, modified = request_bytes(item["url"], selected_page, timeout=60, context=context)
                    suffix = Path(urlparse(item["url"]).path).suffix or ".bin"
                    filename = f"{key}-{index+1}{suffix}"
                    target = out / filename
                    target.write_bytes(body)
                    result["resources"].append({
                        "kind": key, "title": item["text"], "url": item["url"],
                        "filename": filename, "status": "downloaded", "http_status": status,
                        "content_type": content_type, "last_modified": modified,
                        "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest(),
                    })
                except (urllib.error.URLError, TimeoutError, OSError) as error:
                    result["resources"].append({"kind": key, "title": item["text"], "url": item["url"], "status": "error", "error": str(error)})
    result["downloaded_resources"] = sum(item["status"] == "downloaded" for item in result["resources"])
    (out / "manifest.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "selected_page": selected_page,
        "page_attempts": result["page_attempts"],
        "data_links_found": result.get("data_links_found", 0),
        "structure_links_found": result.get("structure_links_found", 0),
        "downloaded_resources": result["downloaded_resources"],
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
