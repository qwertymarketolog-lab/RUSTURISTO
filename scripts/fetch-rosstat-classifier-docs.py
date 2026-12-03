#!/usr/bin/env python3
"""Download the current official Rosstat OKATO archive and OKTMO documentation."""
import argparse
import hashlib
import json
import re
import ssl
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, urljoin, urlparse


PAGE = "https://rosstat.gov.ru/classification?print=1"
USER_AGENT = "RusTuristoClassifierSchemaReview/1.0 (https://github.com/qwertymarketolog-lab/RUSTURISTO)"


class AnchorParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.assets = []
        self.current_anchor = None
        self.div_stack = []
        self.item_stack = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "div":
            classes = values.get("class", "").split()
            is_document_item = "document-list__item" in classes
            self.div_stack.append(is_document_item)
            if is_document_item:
                self.item_stack.append({"text": "", "links": []})
        if tag == "a":
            href = values.get("href")
            if href:
                anchor = {"href": href, "text": ""}
                if self.item_stack:
                    self.item_stack[-1]["links"].append(anchor)
                else:
                    self.links.append(anchor)
                self.current_anchor = anchor
        for key in ("href", "src", "data-href", "data-url"):
            if values.get(key):
                self.assets.append({"tag": tag, "attribute": key, "value": values[key]})

    def handle_data(self, data):
        if self.item_stack:
            self.item_stack[-1]["text"] += data
        if self.current_anchor is not None:
            self.current_anchor["text"] += data

    def handle_endtag(self, tag):
        if tag == "a":
            self.current_anchor = None
        elif tag == "div" and self.div_stack:
            is_document_item = self.div_stack.pop()
            if is_document_item and self.item_stack:
                item = self.item_stack.pop()
                context = " ".join(item["text"].split())
                for link in item["links"]:
                    link["context"] = context
                    link["text"] = " ".join(link["text"].split())
                    self.links.append(link)


def download(url, context, timeout=40):
    request_url = quote(url, safe=":/?&=%#")
    request = urllib.request.Request(request_url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "*/*",
    })
    with urllib.request.urlopen(request, context=context, timeout=timeout) as response:
        body = response.read()
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status}")
        return body, response.headers.get("Content-Type", ""), response.headers.get("Last-Modified")


def select_resources(links, page_url):
    resolved = []
    for item in links:
        url = urljoin(page_url, item["href"])
        ext = Path(urlparse(url).path).suffix.lower()
        resolved.append({**item, "url": url, "ext": ext})
    okato_candidates = [x for x in resolved if x["ext"] in {".zip", ".rar"} and
                        ("окато" in (x["text"] + " " + x["url"] + " " + x.get("context", "")).casefold() or
                         "administrative-territorial" in x["url"].casefold())]
    okato_zip = [x for x in okato_candidates if x["ext"] == ".zip"]
    okato = okato_zip or okato_candidates
    intro = [x for x in resolved if "введение" in (x["text"] + " " + x["url"] + " " + x.get("context", "")).casefold() and
             "октмо" in (x["text"] + " " + x["url"] + " " + x.get("context", "")).casefold() and x["ext"] == ".docx"]
    volumes = {}
    for item in resolved:
        match = re.search(r"том\s*(?:№\s*)?([1-8])\b", (item["text"] + " " + item["url"] + " " + item.get("context", "")).casefold())
        if match and item["ext"] == ".docx":
            volumes[int(match.group(1))] = item
    return (okato[-1] if okato else None), (intro[-1] if intro else None), volumes


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    parser.add_argument("--ca-cert")
    parser.add_argument("--delay", type=float, default=0.2)
    args = parser.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    context = ssl.create_default_context(cafile=args.ca_cert) if args.ca_cert else ssl.create_default_context()
    page, content_type, last_modified = download(PAGE, context)
    (out / "classification.html").write_bytes(page)
    parser_html = AnchorParser()
    parser_html.feed(page.decode("utf-8", errors="replace"))
    okato, intro, volumes = select_resources(parser_html.links, PAGE)
    resources = []
    selected = []
    if okato:
        selected.append(("okato-classifier", okato))
    if intro:
        selected.append(("oktmo-introduction", intro))
    selected.extend((f"oktmo-volume-{number}", item) for number, item in sorted(volumes.items()))
    checked_at = datetime.now(timezone.utc).isoformat()
    for index, (key, item) in enumerate(selected):
        url = item["url"]
        filename = Path(urlparse(url).path).name or f"{key}.bin"
        try:
            body, file_type, file_modified = download(url, context)
            target = out / filename
            target.write_bytes(body)
            resources.append({
                "key": key, "title": item["text"], "url": url,
                "filename": filename, "status": "downloaded",
                "content_type": file_type, "last_modified": file_modified,
                "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest(),
            })
            print(f"DOWNLOADED {key}: {filename} ({len(body)} bytes)")
        except (urllib.error.URLError, TimeoutError, RuntimeError, ValueError) as error:
            resources.append({"key": key, "title": item["text"], "url": url, "status": "error", "error": str(error)})
            print(f"FAILED {key}: {error}")
        if index + 1 < len(selected):
            time.sleep(max(0, args.delay))
    manifest = {
        "source_page": PAGE, "checked_at": checked_at,
        "page_last_modified": last_modified, "page_content_type": content_type,
        "expected_resources": {"okato_archive": bool(okato), "oktmo_introduction": bool(intro), "oktmo_volumes_found": len(volumes)},
        "downloaded_resources": sum(item["status"] == "downloaded" for item in resources),
        "resources": resources,
        "anchor_links": parser_html.links,
        "asset_references": parser_html.assets,
    }
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest["expected_resources"], ensure_ascii=False))
    if not okato or not intro or len(volumes) != 8:
        print("Expected classifier resources were not exposed as ordinary HTML anchors; preserve page HTML and link diagnostics for inspection.")
    if manifest["downloaded_resources"] != len(selected):
        print("One or more official classifier documents could not be downloaded; preserve diagnostics and continue the review-only candidate process.")


if __name__ == "__main__":
    main()
