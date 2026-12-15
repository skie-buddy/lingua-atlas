#!/usr/bin/env python3
"""Import Japanese vocabulary from JMdict (EDRDG) into Lingua Atlas.

Downloads JMdict_e.gz, stream-parses it (stdlib only), keeps ~4,500 common
entries, and writes a compact JSON pack.

Selection blends JMdict priority tags because no single tag is enough:
nf01-nf07 (Mainichi newspaper frequency bands, ~3,450 entries) forms the
core, then ichi1 ("basic vocabulary") entries fill up to the target,
function words / verbs / adjectives / adverbs first. Pure nf sorting would
exclude basic kana-written words such as 行く, 食べる and ありがとう, which
carry ichi1 but a poor or missing nf band. news1 / gai1 / spec1 entries are
the fallback fill if the first two pools ever fall short.

Licence: CC BY-SA 4.0 (EDRDG). Raw download is deleted after packing
unless --keep-raw is given.
"""
import argparse
import gzip
import json
import os
import re
import sys
import tempfile
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

URL = "https://www.edrdg.org/pub/Nihongo/JMdict_e.gz"
TARGET = 4500
PRIORITY_TAGS = {"news1", "ichi1", "spec1", "gai1"}
ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT / "data" / "imported" / "ja.json"
MANIFEST = ROOT / "data" / "imported" / "manifest.json"

# JMdict POS entity text (already expanded by the XML parser) -> plain label.
POS_MAP = {
    "noun (common) (futsuumeishi)": "noun",
    "nouns which may take the genitive case particle 'no'": "noun",
    "noun or verb acting prenominally": "prenominal",
    "noun, used as a suffix": "noun suffix",
    "noun, used as a prefix": "noun prefix",
    "adjectival nouns or quasi-adjectives (keiyodoshi)": "adjectival noun",
    "adjective (keiyoushi)": "adjective",
    "adjective (keiyoushi) - yoi/ii class": "adjective",
    "'taru' adjective": "adjective",
    "adverb (fukushi)": "adverb",
    "adverb taking the 'to' particle": "adverb",
    "expressions (phrases, clauses, etc.)": "expression",
    "Ichidan verb": "verb (ichidan)",
    "Ichidan verb - kureru special class": "verb (ichidan)",
    "Kuru verb - special class": "verb (kuru)",
    "suru verb - special class": "verb (suru)",
    "suru verb - included": "verb (suru)",
    "noun or participle which takes the aux. verb suru": "noun (suru)",
    "transitive verb": "verb (transitive)",
    "intransitive verb": "verb (intransitive)",
    "auxiliary verb": "auxiliary verb",
    "auxiliary adjective": "auxiliary adjective",
    "unclassified": "unclassified",
}


def simplify_pos(pos: str) -> str:
    if not pos:
        return ""
    if pos in POS_MAP:
        return POS_MAP[pos]
    if pos.startswith("Godan verb"):
        return "verb (godan)"
    if pos.startswith("Nidan verb"):
        return "verb (nidan)"
    if pos.startswith("Yodan verb"):
        return "verb (yodan)"
    if "verb" in pos:
        return "verb"
    # Generic fallback: drop parentheticals, lowercase.
    return re.sub(r"\s*\([^)]*\)", "", pos).strip().lower()


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "LinguaAtlas importer"})
    with urllib.request.urlopen(req) as resp, open(dest, "wb") as fh:
        while chunk := resp.read(1 << 20):
            fh.write(chunk)


def read_version(gz_path: Path) -> str:
    """JMdict creation date lives in a comment after the DTD."""
    with gzip.open(gz_path, "rb") as fh:
        head = fh.read(2 << 20).decode("utf-8", "ignore")
    m = re.search(r"JMdict created:\s*([0-9-]+)", head)
    return m.group(1) if m else "unknown"


def pos_group(pos: str) -> int:
    """For the ichi1 fill pool: function words first, then verbs/adjectives/
    adverbs, then nouns (the nf core is already noun-heavy)."""
    if pos in ("verb (godan)", "verb (ichidan)", "verb (suru)", "verb (kuru)",
               "verb", "verb (transitive)", "verb (intransitive)",
               "adjective", "adjectival noun", "adverb"):
        return 1
    if pos.startswith("noun") or pos in ("numeric", "counter", "prenominal"):
        return 2
    return 0  # expression, pronoun, conjunction, interjection, particle, ...


def parse(gz_path: Path):
    candidates = []  # dicts with entry + selection metadata
    with gzip.open(gz_path, "rb") as fh:
        for _event, el in ET.iterparse(fh, events=("end",)):
            if el.tag != "entry":
                continue
            tags = {e.text for e in el.iter() if e.tag in ("ke_pri", "re_pri") and e.text}
            nf = [int(t[2:]) for t in tags if re.fullmatch(r"nf\d\d", t)]
            nf_min = min(nf) if nf else None
            pri1 = tags & PRIORITY_TAGS
            is_candidate = bool(pri1) or (nf_min is not None and nf_min <= 20)
            if is_candidate:
                headword = el.findtext("./k_ele/keb") or el.findtext("./r_ele/reb") or ""
                reading = el.findtext("./r_ele/reb") or ""
                glosses = [
                    g.text for g in el.findall("./sense/gloss")
                    if g.text and g.get("{http://www.w3.org/XML/1998/namespace}lang") in (None, "eng")
                ]
                pos = simplify_pos(el.findtext("./sense/pos") or "")
                ent_seq = el.findtext("./ent_seq") or ""
                if headword and reading and glosses:
                    # rank: nf band if present, else priority-based
                    # (ichi1 basic vocab ~ band 8; other priority tags 12+).
                    if nf_min is not None:
                        rank = nf_min
                    elif "ichi1" in tags:
                        rank = 8
                    else:
                        rank = 12 + (3 - len(pri1 & {"news1", "gai1", "spec1"}))
                    candidates.append({
                        "tags": tags, "nf": nf_min, "pri_count": len(pri1),
                        "seq": int(ent_seq) if ent_seq.isdigit() else 0,
                        "entry": [headword, reading, "; ".join(glosses[:2]), pos,
                                  rank, ent_seq, {"common": True}],
                    })
            el.clear()

    # Core: newspaper-frequency bands nf01-nf07.
    core = sorted((c for c in candidates if c["nf"] is not None and c["nf"] <= 7),
                  key=lambda c: (c["nf"], -c["pri_count"], c["seq"]))
    chosen = {c["seq"] for c in core}
    # Fill: ichi1 basic vocabulary not already in the core.
    fill = sorted((c for c in candidates
                   if "ichi1" in c["tags"] and c["seq"] not in chosen),
                  key=lambda c: (pos_group(c["entry"][3]),
                                 min(c["nf"], 15) if c["nf"] is not None else 15,
                                 len(c["entry"][1]), c["seq"]))
    selected = core + fill[:max(0, TARGET - len(core))]
    if len(selected) < TARGET:  # fallback: remaining priority entries by nf
        chosen = {c["seq"] for c in selected}
        rest = sorted((c for c in candidates if c["seq"] not in chosen),
                      key=lambda c: (c["nf"] if c["nf"] is not None else 99,
                                     -c["pri_count"], c["seq"]))
        selected += rest[:TARGET - len(selected)]
    selected.sort(key=lambda c: (c["entry"][4], -c["pri_count"], c["seq"]))
    return [c["entry"] for c in selected[:TARGET]]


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
    ap.add_argument("--input", type=Path, help="local JMdict_e.gz (skip download)")
    ap.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    ap.add_argument("--keep-raw", action="store_true", help="keep the raw download")
    ap.add_argument("--no-manifest", action="store_true")
    args = ap.parse_args()

    tmpdir = None
    if args.input:
        gz_path = args.input
    else:
        tmpdir = tempfile.mkdtemp(prefix="jmdict-")
        gz_path = Path(tmpdir) / "JMdict_e.gz"
        print(f"Downloading {URL} ...")
        download(URL, gz_path)
        print(f"Downloaded {gz_path.stat().st_size:,} bytes")

    try:
        version = read_version(gz_path)
        entries = parse(gz_path)
    finally:
        if tmpdir and not args.keep_raw:
            gz_path.unlink(missing_ok=True)
            os.rmdir(tmpdir)
            print("Raw download deleted.")
        elif tmpdir:
            print(f"Raw download kept at {gz_path}")

    pack = {
        "language": "ja",
        "source": "JMdict",
        "source_url": "https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project",
        "license": "CC BY-SA 4.0",
        "attribution": "JMdict/EDICT project, Electronic Dictionary Research and Development Group (EDRDG)",
        "version": version,
        "imported_at": date.today().isoformat(),
        "count": len(entries),
        "fields": ["headword", "reading", "gloss", "pos", "rank", "source_id", "meta"],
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
        update_manifest("jmdict", {
            "count": len(entries), "version": version,
            "license": "CC BY-SA 4.0", "file": "ja.json",
        })
        print(f"Updated {MANIFEST} [jmdict]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
