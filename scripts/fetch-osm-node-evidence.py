#!/usr/bin/env python3
"""Fetch raw OpenStreetMap node evidence for candidate administrative-centre points.

The script is evidence-only: it never edits source registers or canonical coordinates.
"""
import argparse
import csv
import hashlib
import json
import math
import re
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path


USER_AGENT = "RusTuristoCoordinateReview/1.0 (https://github.com/qwertymarketolog-lab/RUSTURISTO)"


def haversine_m(a_lat, a_lon, b_lat, b_lon):
    radius = 6_371_000
    p1, p2 = math.radians(a_lat), math.radians(b_lat)
    dp = math.radians(b_lat - a_lat)
    dl = math.radians(b_lon - a_lon)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(h))


def extract_node_id(value):
    match = re.search(r"\bnode\s+(\d+)\b", str(value or ""), re.I)
    return match.group(1) if match else ""


def parse_node_element(node):
    if node is None or node.attrib.get("visible") == "false" or "lat" not in node.attrib or "lon" not in node.attrib:
        raise ValueError("OSM node is deleted or has no coordinates")
    return {
        "id": node.attrib.get("id", ""),
        "lat": float(node.attrib["lat"]),
        "lon": float(node.attrib["lon"]),
        "version": int(node.attrib["version"]) if node.attrib.get("version") else None,
        "timestamp": node.attrib.get("timestamp"),
        "changeset": int(node.attrib["changeset"]) if node.attrib.get("changeset") else None,
        "uid": int(node.attrib["uid"]) if node.attrib.get("uid") else None,
        "user": node.attrib.get("user"),
        "tags": {tag.attrib["k"]: tag.attrib["v"] for tag in node.findall("tag")},
    }


def parse_node_xml(xml_bytes):
    root = ET.fromstring(xml_bytes)
    node = root.find("node")
    if node is None:
        raise ValueError("OSM response contains no node element")
    return parse_node_element(node)


def parse_nodes_xml(xml_bytes):
    root = ET.fromstring(xml_bytes)
    return {node.attrib.get("id"): parse_node_element(node) for node in root.findall("node")}


def fetch_nodes_batch(node_ids, retries=3):
    url = "https://api.openstreetmap.org/api/0.6/nodes?nodes=" + ",".join(node_ids)
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/xml"})
    last_error = None
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                if response.status != 200:
                    raise RuntimeError(f"OSM multi-fetch returned HTTP {response.status}")
                body = response.read()
                return body, parse_nodes_xml(body), url
        except (urllib.error.URLError, TimeoutError, RuntimeError, ValueError) as error:
            last_error = error
            if attempt + 1 < retries:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Unable to batch-fetch OSM nodes: {last_error}")


def read_csv(path):
    with Path(path).open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle, delimiter=";"))


def collect_candidates(register_path, supplemental_path=None):
    candidates = {}
    missing = []
    supplemental_names = set()
    for row in read_csv(register_path):
        source = (row.get("reference_provenance", "") + " " + row.get("reference_source", "")).lower()
        if "openstreetmap" not in source and "osm" not in source:
            continue
        node_id = extract_node_id(row.get("reference_record_id"))
        if not node_id:
            missing.append({"settlement_name": row.get("settlement_name", ""), "source_url": row.get("reference_url", ""), "reason": "OSM reference has no explicit node ID in register"})
            continue
        candidates.setdefault(node_id, {
            "node_id": node_id,
            "region_name": row.get("region_name", ""),
            "settlement_name": row.get("settlement_name", ""),
            "pcgn_latitude": row.get("pcgn_latitude", ""),
            "pcgn_longitude": row.get("pcgn_longitude", ""),
            "reference_latitude": row.get("reference_latitude", ""),
            "reference_longitude": row.get("reference_longitude", ""),
            "source_url": row.get("reference_url", ""),
            "source_record": row.get("reference_record_id", ""),
        })
    if supplemental_path:
        for row in read_csv(supplemental_path):
            node_id = str(row.get("osm_node_id", "")).strip()
            if not node_id:
                continue
            supplemental_names.add(row.get("settlement_name", ""))
            candidates.setdefault(node_id, {
                "node_id": node_id,
                "region_name": row.get("region_name", ""),
                "settlement_name": row.get("settlement_name", ""),
                "pcgn_latitude": row.get("pcgn_latitude", ""),
                "pcgn_longitude": row.get("pcgn_longitude", ""),
                "reference_latitude": row.get("osm_latitude", ""),
                "reference_longitude": row.get("osm_longitude", ""),
                "source_url": row.get("osm_reference_url", ""),
                "source_record": "supplemental outlier triage",
            })
    missing = [item for item in missing if item['settlement_name'] not in supplemental_names]
    return list(candidates.values()), missing


def fetch_node(node_id, retries=3):
    url = f"https://api.openstreetmap.org/api/0.6/node/{node_id}"
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/xml"})
    last_error = None
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                if response.status != 200:
                    raise RuntimeError(f"OSM API returned HTTP {response.status}")
                body = response.read()
                return body, parse_node_xml(body), url
        except (urllib.error.URLError, TimeoutError, RuntimeError, ValueError) as error:
            last_error = error
            if attempt + 1 < retries:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"Unable to fetch OSM node {node_id}: {last_error}")


def write_csv(path, rows):
    fields = [
        "node_id", "region_name", "settlement_name", "pcgn_latitude", "pcgn_longitude",
        "reference_latitude", "reference_longitude", "osm_latitude", "osm_longitude",
        "pcgn_distance_m", "version", "timestamp", "changeset", "user", "place",
        "name", "name_ru", "capital", "admin_level", "population", "source_url", "api_url",
        "fetch_status", "error",
    ]
    with Path(path).open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, delimiter=";", extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--register", required=True)
    parser.add_argument("--supplemental")
    parser.add_argument("--out", required=True)
    parser.add_argument("--delay", type=float, default=1.1)
    args = parser.parse_args()

    out = Path(args.out)
    raw_dir = out / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    candidates, missing = collect_candidates(args.register, args.supplemental)
    checked_at = datetime.now(timezone.utc).isoformat()
    evidence = []
    raw_hashes = {}
    raw_batch_hashes = {}
    batch_size = 20
    for batch_index, offset in enumerate(range(0, len(candidates), batch_size), start=1):
        batch = candidates[offset:offset + batch_size]
        node_map = {}
        batch_url = ""
        try:
            body, node_map, batch_url = fetch_nodes_batch([item["node_id"] for item in batch])
            (raw_dir / f"batch-{batch_index}.osm").write_bytes(body)
            raw_batch_hashes[str(batch_index)] = hashlib.sha256(body).hexdigest()
        except Exception as batch_error:
            print(f"OSM multi-fetch batch {batch_index} failed; falling back to per-node requests: {batch_error}")

        for candidate in batch:
            record = dict(candidate)
            record.update({"fetch_status": "pending", "error": ""})
            try:
                node = node_map.get(candidate["node_id"])
                api_url = batch_url
                if node is None:
                    body, node, api_url = fetch_node(candidate["node_id"])
                node_xml = ET.Element("osm", {"version": "0.6", "generator": "OpenStreetMap API 0.6"})
                raw_node = ET.SubElement(node_xml, "node", {
                    "id": str(node["id"]), "lat": str(node["lat"]), "lon": str(node["lon"]),
                    "version": str(node["version"] or ""),
                    "timestamp": str(node["timestamp"] or ""),
                    "changeset": str(node["changeset"] or ""),
                    "uid": str(node["uid"] or ""),
                    "user": str(node["user"] or ""),
                })
                for key, value in node["tags"].items():
                    ET.SubElement(raw_node, "tag", {"k": key, "v": value})
                raw_bytes = ET.tostring(node_xml, encoding="utf-8", xml_declaration=True)
                (raw_dir / f"node-{candidate['node_id']}.osm").write_bytes(raw_bytes)
                raw_hashes[candidate["node_id"]] = hashlib.sha256(raw_bytes).hexdigest()
                record.update({
                    "fetch_status": "fetched",
                    "api_url": api_url,
                    "osm_latitude": node["lat"],
                    "osm_longitude": node["lon"],
                    "version": node["version"],
                    "timestamp": node["timestamp"],
                    "changeset": node["changeset"],
                    "user": node["user"],
                    "place": node["tags"].get("place", ""),
                    "name": node["tags"].get("name", ""),
                    "name_ru": node["tags"].get("name:ru", ""),
                    "capital": node["tags"].get("capital", ""),
                    "admin_level": node["tags"].get("admin_level", ""),
                    "population": node["tags"].get("population", ""),
                    "tags": node["tags"],
                })
                try:
                    record["pcgn_distance_m"] = round(haversine_m(
                        float(candidate["pcgn_latitude"]), float(candidate["pcgn_longitude"]),
                        node["lat"], node["lon"]), 1)
                except (TypeError, ValueError):
                    record["pcgn_distance_m"] = None
            except Exception as error:
                record["fetch_status"] = "error"
                record["error"] = str(error)
            evidence.append(record)
        if offset + batch_size < len(candidates):
            time.sleep(max(0, args.delay))

    write_csv(out / "osm-node-evidence.csv", evidence)
    (out / "osm-node-evidence.json").write_text(json.dumps({
        "source": "OpenStreetMap API 0.6",
        "source_url_template": "https://api.openstreetmap.org/api/0.6/node/{id}",
        "license": "Open Database License (ODbL)",
        "checked_at": checked_at,
        "requested_nodes": len(candidates),
        "fetched_nodes": sum(item["fetch_status"] == "fetched" for item in evidence),
        "failed_nodes": sum(item["fetch_status"] == "error" for item in evidence),
        "missing_node_ids": missing,
        "raw_xml_sha256": raw_hashes,
        "raw_batch_sha256": raw_batch_hashes,
        "warning": "OSM node tags and coordinates are reference evidence only; they do not establish that a node is the official administrative-centre coordinate."
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "requested_nodes": len(candidates),
        "fetched_nodes": sum(item["fetch_status"] == "fetched" for item in evidence),
        "failed_nodes": sum(item["fetch_status"] == "error" for item in evidence),
        "missing_node_ids": len(missing),
        "raw_xml_files": len(raw_hashes),
    }, ensure_ascii=False))
    if not evidence:
        raise SystemExit("No OSM node IDs found in the supplied registers")


if __name__ == "__main__":
    main()
