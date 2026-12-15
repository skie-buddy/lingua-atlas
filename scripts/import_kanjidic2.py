#!/usr/bin/env python3
"""Import kanji from KANJIDIC2 (EDRDG) into Lingua Atlas.

Downloads kanjidic2.xml.gz, stream-parses it (stdlib only), keeps every kanji
with school grade 1-8 or a frequency rank <= 2500 (joyo + common jinmeiyou),
sorted by frequency then grade, and writes a compact JSON pack.

Licence: CC BY-SA 4.0 (EDRDG). Raw download is deleted after packing
unless --keep-raw is given.
"""
import argparse
import gzip
import json
import os
import sys
import tempfile
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

URL = "https://www.edrdg.org/pub/Nihongo/kanjidic2.xml.gz"
ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT / "data" / "imported" / "kanji.json"
MANIFEST = ROOT / "data" / "imported" / "manifest.json"


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "LinguaAtlas importer"})
    with urllib.request.urlopen(req) as resp, open(dest, "wb") as fh:
        while chunk := resp.read(1 << 20):
            fh.write(chunk)


def parse(gz_path: Path):
    version = "unknown"
    rows = []  # (sort_key, entry)
    with gzip.open(gz_path, "rb") as fh:
        for _event, el in ET.iterparse(fh, events=("end",)):
            if el.tag == "header":
                db = el.findtext("./database_version") or ""
                created = el.findtext("./date_of_creation") or ""
                version = f"{db} ({created})" if db and created else (db or created or "unknown")
                el.clear()
            elif el.tag == "character":
                grade_txt = el.findtext("./misc/grade")
                freq_txt = el.findtext("./misc/freq")
                grade = int(grade_txt) if grade_txt and grade_txt.isdigit() else None
                freq = int(freq_txt) if freq_txt and freq_txt.isdigit() else None
                if (grade is not None and grade <= 8) or (freq is not None and freq <= 2500):
                    char = el.findtext("./literal") or ""
                    ucs = ""
                    for cp in el.findall("./codepoint/cp_value"):
                        if cp.get("cp_type") == "ucs" and cp.text:
                            ucs = cp.text.strip().lower()
                    on = [r.text for r in el.findall("./reading_meaning/rmgroup/reading")
                          if r.get("r_type") == "ja_on" and r.text]
                    kun = [r.text for r in el.findall("./reading_meaning/rmgroup/reading")
                           if r.get("r_type") == "ja_kun" and r.text]
                    meanings = [m.text for m in el.findall("./reading_meaning/rmgroup/meaning")
                                if m.text and m.get("m_lang") is None]  # no m_lang = English
                    strokes_txt = el.findtext("./misc/stroke_count")
                    strokes = int(strokes_txt) if strokes_txt and strokes_txt.isdigit() else None
                    if char:
                        entry = [char, "、".join(on), "、".join(kun),
                                 "; ".join(meanings[:3]), strokes, grade,
                                 f"u{ucs}" if ucs else f"u{ord(char):x}"]
                        sort_key = (freq if freq is not None else 99999,
                                    grade if grade is not None else 99, char)
                        rows.append((sort_key, entry))
                el.clear()
    rows.sort(key=lambda r: r[0])
    return version, [entry for _key, entry in rows]


def update_manifest(key: str, value: dict) -> None:
    """Read-modify-write manifest.json, retrying if another worker changed it."""
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    for _ in range(10):
        before = MANIFEST.read_bytes() if MANIFEST.exists() else None
        data = json.loads(before) if before else {}
        if not isinstance(data, dict):
            data = {}
        data[key] = value
        tmp = MANIFEST.with_suffix(f".tmp{os.getpid()}")
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        now = MANIFEST.read_bytes() if MANIFEST.exists() else None
        if now == before:
            os.replace(tmp, MANIFEST)
            return
        tmp.unlink(missing_ok=True)
        time.sleep(0.2)
    raise RuntimeError("manifest.json kept changing; not updated")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--input", type=Path, help="local kanjidic2.xml.gz (skip download)")
    ap.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    ap.add_argument("--keep-raw", action="store_true", help="keep the raw download")
    ap.add_argument("--no-manifest", action="store_true")
    args = ap.parse_args()

    tmpdir = None
    if args.input:
        gz_path = args.input
    else:
        tmpdir = tempfile.mkdtemp(prefix="kanjidic2-")
        gz_path = Path(tmpdir) / "kanjidic2.xml.gz"
        print(f"Downloading {URL} ...")
        download(URL, gz_path)
        print(f"Downloaded {gz_path.stat().st_size:,} bytes")

    try:
        version, entries = parse(gz_path)
    finally:
        if tmpdir and not args.keep_raw:
            gz_path.unlink(missing_ok=True)
            os.rmdir(tmpdir)
            print("Raw download deleted.")
        elif tmpdir:
            print(f"Raw download kept at {gz_path}")

    pack = {
        "language": "ja",
        "source": "KANJIDIC2",
        "source_url": "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project",
        "license": "CC BY-SA 4.0",
        "attribution": "KANJIDIC2, EDRDG",
        "version": version,
        "imported_at": date.today().isoformat(),
        "count": len(entries),
        "fields": ["char", "on", "kun", "meaning", "strokes", "grade", "source_id"],
        "entries": entries,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size = args.output.stat().st_size
    print(f"Wrote {args.output}: {len(entries)} entries, {size:,} bytes, version {version}")
    for entry in entries[:3] + [e for e in entries if e[0] == "猫"][:1]:
        print(" ", entry)

    if not args.no_manifest:
        update_manifest("kanjidic2", {
            "count": len(entries), "version": version,
            "license": "CC BY-SA 4.0", "file": "kanji.json",
        })
        print(f"Updated {MANIFEST} [kanjidic2]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
