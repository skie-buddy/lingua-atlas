#!/usr/bin/env python3
"""Import a Tatoeba example-sentence subset for Lingua Atlas.

Downloads the official Tatoeba per-language sentence exports and the global
links export, pairs short target-language sentences with an English
translation, and writes one JSON pack per language:

    data/imported/examples-{ja,zh,de,es,fr,it}.json

plus a merge into data/imported/manifest.json (read-modify-write; existing
entries from other importers are preserved).

Sources (official exports only; tatoeba.org web pages are never scraped):
    https://downloads.tatoeba.org/exports/per_language/{code}/{code}_sentences.tsv.bz2
    https://downloads.tatoeba.org/exports/links.tar.bz2
Codes: jpn, cmn, deu, spa, fra, ita, eng.

Export format (verified 2026-12-15): headerless TSV, columns
    sentence_id <TAB> language_code <TAB> text
There is no per-record licence column (the *_sentences_detailed.tsv.bz2
export adds username/date columns but still no licence), so packs are
labelled with the Tatoeba default licence and sentence IDs are preserved
for attribution lookup: "CC BY 2.0 FR (Tatoeba default; some records CC0)".

Selection (deterministic): length-filter target sentences
(<=60 chars for ja/zh, <=90 chars for de/es/fr/it; script/letter checks;
no URLs), take the lowest sentence IDs as candidates, keep those with a
direct English link (lowest English sentence ID if several), deduplicate
by normalised target text and by normalised English text, then take the
lowest target sentence IDs up to --per-language pairs (default 1000).

If links.tar.bz2 is larger than 400 MB the import stops, records the
exclusion in the manifest, and produces no packs.

Raw downloads go to a temporary directory and are deleted after packing
(unless --keep-raw is given). Standard library only.

Usage:
    python3 scripts/import_tatoeba.py [--per-language 1000]
                                      [--out-dir data/imported]
                                      [--imported-at YYYY-MM-DD]
"""

import argparse
import bz2
import datetime
import json
import os
import sys
import tarfile
import tempfile
import urllib.request

BASE = "https://downloads.tatoeba.org/exports"
LINKS_URL = f"{BASE}/links.tar.bz2"
MAX_LINKS_BYTES = 400 * 1024 * 1024
MAX_PACK_BYTES = 2 * 1024 * 1024
MIN_PAIRS = 500

# pack language -> (tatoeba code, max target chars, min target chars)
LANGUAGES = {
    "ja": ("jpn", 60, 2),
    "zh": ("cmn", 60, 2),
    "de": ("deu", 90, 5),
    "es": ("spa", 90, 5),
    "fr": ("fra", 90, 5),
    "it": ("ita", 90, 5),
}
ENGLISH_CODE = "eng"
MAX_ENGLISH_CHARS = 120
LICENSE = "CC BY 2.0 FR (Tatoeba default; some records CC0)"
ENTRY_LICENSE = "CC BY 2.0 FR"
ATTRIBUTION = "Tatoeba contributors; sentence IDs preserved"
METHOD = (
    "Length-filtered target sentences (<=60 chars ja/zh, <=90 chars "
    "de/es/fr/it), lowest sentence IDs as candidates, direct English "
    "translation via links export (lowest English ID if several), "
    "deduplicated by normalised target and English text, lowest target "
    "sentence IDs selected."
)


def sentence_url(code):
    return f"{BASE}/per_language/{code}/{code}_sentences.tsv.bz2"


def head_size(url):
    req = urllib.request.Request(url, method="HEAD")
    with urllib.request.urlopen(req) as resp:
        length = resp.headers.get("Content-Length")
        return int(length) if length else None


def download(url, dest):
    print(f"download {url}", flush=True)
    req = urllib.request.Request(url, headers={"User-Agent": "lingua-atlas-importer/1.0"})
    total = 0
    with urllib.request.urlopen(req) as resp, open(dest, "wb") as fh:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            fh.write(chunk)
            total += len(chunk)
    print(f"  -> {dest} ({total} bytes)", flush=True)
    return total


def iter_sentences(path):
    """Yield (sentence_id, text) from a headerless Tatoeba TSV.bz2 export."""
    with bz2.open(path, "rt", encoding="utf-8", errors="replace") as fh:
        for line in fh:
            parts = line.rstrip("\n").split("\t", 2)
            if len(parts) != 3:
                continue
            try:
                sid = int(parts[0])
            except ValueError:
                continue
            yield sid, parts[2].strip()


def has_cjk(text, japanese):
    for ch in text:
        o = ord(ch)
        if 0x4E00 <= o <= 0x9FFF or 0x3400 <= o <= 0x4DBF:
            return True
        if japanese and (0x3040 <= o <= 0x30FF or 0x31F0 <= o <= 0x31FF):
            return True
    return False


def target_ok(lang, text, max_chars, min_chars):
    if not (min_chars <= len(text) <= max_chars):
        return False
    if "http://" in text or "https://" in text or "www." in text:
        return False
    if lang == "ja":
        return has_cjk(text, japanese=True)
    if lang == "zh":
        return has_cjk(text, japanese=False)
    return any(ch.isalpha() for ch in text)


def english_ok(text):
    return (
        3 <= len(text) <= MAX_ENGLISH_CHARS
        and any(ch.isalpha() for ch in text)
        and "http://" not in text
        and "https://" not in text
    )


def normalise(text):
    return " ".join(text.casefold().split()).strip(" .!?。！？…")


def load_candidates(lang, path, candidate_cap):
    """Lowest-ID length-filtered sentences for one language: {id: text}."""
    _code, max_chars, min_chars = LANGUAGES[lang]
    kept = [
        (sid, text)
        for sid, text in iter_sentences(path)
        if target_ok(lang, text, max_chars, min_chars)
    ]
    kept.sort(key=lambda item: item[0])
    kept = kept[:candidate_cap]
    print(f"{lang}: {len(kept)} candidates (lowest IDs after length filter)")
    return dict(kept)


def pair_with_english(links_path, targets, english_ids):
    """Stream links.tar.bz2; return {target_id: lowest linked English id}.

    Links may be listed in either direction, so both are checked.
    """
    best = {}
    lines = 0
    with tarfile.open(links_path, "r|bz2") as tar:
        for member in tar:
            if not member.isfile():
                continue
            print(f"links member: {member.name} ({member.size} bytes uncompressed)")
            fh = tar.extractfile(member)
            if fh is None:
                continue
            remainder = b""
            while True:
                chunk = fh.read(8 * 1024 * 1024)
                if not chunk:
                    break
                buf = remainder + chunk
                parts = buf.split(b"\n")
                remainder = parts.pop()
                for line in parts:
                    if not line:
                        continue
                    lines += 1
                    a_raw, sep, b_raw = line.partition(b"\t")
                    if not sep:
                        a_raw, sep, b_raw = line.partition(b",")
                        if not sep:
                            continue
                    try:
                        a = int(a_raw)
                        b = int(b_raw.strip())
                    except ValueError:
                        continue
                    if a in targets and b in english_ids:
                        if a not in best or b < best[a]:
                            best[a] = b
                    elif b in targets and a in english_ids:
                        if b not in best or a < best[b]:
                            best[b] = a
                if lines and lines % 10_000_000 < len(parts):
                    print(f"  links scanned: {lines}, paired targets: {len(best)}", flush=True)
    print(f"links scanned: {lines} lines, paired targets: {len(best)}")
    return best


def fetch_english_texts(eng_path, wanted_ids):
    texts = {}
    for sid, text in iter_sentences(eng_path):
        if sid in wanted_ids:
            texts[sid] = text
            if len(texts) == len(wanted_ids):
                break
    return texts


def build_pack(lang, candidates, pairs, english_texts, per_language):
    entries = []
    seen_target = set()
    seen_english = set()
    for sid in sorted(candidates):
        if len(entries) >= per_language:
            break
        eng_id = pairs.get(sid)
        if eng_id is None:
            continue
        target = candidates[sid]
        english = english_texts.get(eng_id)
        if english is None or not english_ok(english):
            continue
        if normalise(target) == normalise(english):
            continue
        t_key, e_key = normalise(target), normalise(english)
        if t_key in seen_target or e_key in seen_english:
            continue
        seen_target.add(t_key)
        seen_english.add(e_key)
        entries.append([sid, target, english, ENTRY_LICENSE])
    return entries


def merge_manifest(out_dir, new_entries, imported_at):
    """Read-modify-write manifest.json, preserving other importers' entries."""
    path = os.path.join(out_dir, "manifest.json")
    manifest = {}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as fh:
            manifest = json.load(fh)
    if not isinstance(manifest, dict):
        raise ValueError(f"{path} is not a JSON object; refusing to overwrite")
    packs = manifest.get("packs")
    if isinstance(packs, dict):
        packs.update(new_entries)
    elif isinstance(packs, list):
        by_file = {p.get("file"): p for p in packs if isinstance(p, dict)}
        for entry in new_entries.values():
            by_file[entry["file"]] = entry
        manifest["packs"] = list(by_file.values())
    else:
        manifest["packs"] = dict(new_entries)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    os.replace(tmp, path)
    # Verify our entries survived the merge.
    with open(path, encoding="utf-8") as fh:
        check = json.load(fh)
    merged = check.get("packs", {})
    if isinstance(merged, dict):
        missing = [k for k in new_entries if k not in merged]
    else:
        files = {p.get("file") for p in merged if isinstance(p, dict)}
        missing = [e["file"] for e in new_entries.values() if e["file"] not in files]
    if missing:
        raise RuntimeError(f"manifest merge lost entries: {missing}")
    print(f"manifest merged: {path} (+{len(new_entries)} entries)")
    return path


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    script_dir = os.path.dirname(os.path.abspath(__file__))
    parser.add_argument(
        "--out-dir",
        default=os.path.join(script_dir, "..", "data", "imported"),
        help="output directory (default: ../data/imported relative to script)",
    )
    parser.add_argument("--per-language", type=int, default=1000,
                        help="pairs per language (500-1000, default 1000)")
    parser.add_argument("--candidate-cap", type=int, default=60000,
                        help="lowest-ID candidates kept per language before pairing")
    parser.add_argument("--imported-at", default=datetime.date.today().isoformat(),
                        help="import date YYYY-MM-DD (default: today)")
    parser.add_argument("--keep-raw", action="store_true",
                        help="keep raw downloads (default: delete after packing)")
    args = parser.parse_args(argv)
    if not (MIN_PAIRS <= args.per_language <= 1000):
        parser.error("--per-language must be between 500 and 1000")
    out_dir = os.path.normpath(args.out_dir)
    os.makedirs(out_dir, exist_ok=True)

    links_size = head_size(LINKS_URL)
    print(f"links.tar.bz2 size: {links_size} bytes")
    if links_size is not None and links_size > MAX_LINKS_BYTES:
        reason = (
            f"Tatoeba links export is {links_size} bytes (>400 MB limit); "
            "pairing not attempted, no example packs produced."
        )
        print(reason, file=sys.stderr)
        merge_manifest(out_dir, {
            "examples-tatoeba": {
                "source": "Tatoeba",
                "source_url": "https://tatoeba.org/",
                "license": LICENSE,
                "attribution": ATTRIBUTION,
                "imported_at": args.imported_at,
                "count": 0,
                "excluded": reason,
            }
        }, args.imported_at)
        return 1

    tmp_ctx = tempfile.TemporaryDirectory(prefix="tatoeba-")
    work = tmp_ctx.name
    try:
        paths = {}
        for code in [ENGLISH_CODE] + [c for c, _, _ in LANGUAGES.values()]:
            dest = os.path.join(work, f"{code}_sentences.tsv.bz2")
            download(sentence_url(code), dest)
            paths[code] = dest
        links_path = os.path.join(work, "links.tar.bz2")
        download(LINKS_URL, links_path)

        english_ids = {sid for sid, _ in iter_sentences(paths[ENGLISH_CODE])}
        print(f"eng: {len(english_ids)} sentence IDs")

        candidates = {}   # lang -> {id: text}
        targets = {}      # id -> lang
        for lang, (code, _, _) in LANGUAGES.items():
            candidates[lang] = load_candidates(lang, paths[code], args.candidate_cap)
            for sid in candidates[lang]:
                targets[sid] = lang

        pairs = pair_with_english(links_path, targets, english_ids)

        # Fetch English texts for the lowest paired IDs per language, with
        # headroom for dedup/length rejects during selection.
        wanted = set()
        for lang in LANGUAGES:
            paired_ids = sorted(sid for sid in candidates[lang] if sid in pairs)
            print(f"{lang}: {len(paired_ids)} candidates with English link")
            for sid in paired_ids[: args.per_language * 6]:
                wanted.add(pairs[sid])
        english_texts = fetch_english_texts(paths[ENGLISH_CODE], wanted)
        print(f"eng: fetched {len(english_texts)}/{len(wanted)} needed texts")

        manifest_entries = {}
        failures = []
        for lang in LANGUAGES:
            entries = build_pack(lang, candidates[lang], pairs,
                                 english_texts, args.per_language)
            if len(entries) < MIN_PAIRS:
                failures.append(lang)
                print(f"{lang}: only {len(entries)} pairs (<{MIN_PAIRS}); pack skipped",
                      file=sys.stderr)
                continue
            pack = {
                "language": lang,
                "source": "Tatoeba",
                "source_url": "https://tatoeba.org/",
                "license": LICENSE,
                "attribution": ATTRIBUTION,
                "imported_at": args.imported_at,
                "count": len(entries),
                "fields": ["sentence_id", "target", "english", "license"],
                "entries": entries,
            }
            filename = f"examples-{lang}.json"
            path = os.path.join(out_dir, filename)
            with open(path, "w", encoding="utf-8") as fh:
                json.dump(pack, fh, ensure_ascii=False, indent=2)
                fh.write("\n")
            size = os.path.getsize(path)
            if size > MAX_PACK_BYTES:
                raise RuntimeError(f"{filename} is {size} bytes (>2 MB limit)")
            print(f"{lang}: wrote {filename} count={len(entries)} size={size}")
            manifest_entries[f"examples-{lang}"] = {
                "language": lang,
                "file": filename,
                "count": len(entries),
                "source": "Tatoeba",
                "source_url": "https://tatoeba.org/",
                "license": LICENSE,
                "attribution": ATTRIBUTION,
                "imported_at": args.imported_at,
                "size_bytes": size,
                "method": METHOD,
                "source_files": [
                    sentence_url(LANGUAGES[lang][0]),
                    sentence_url(ENGLISH_CODE),
                    LINKS_URL,
                ],
            }

        if manifest_entries:
            merge_manifest(out_dir, manifest_entries, args.imported_at)
        if failures:
            print(f"languages below {MIN_PAIRS} pairs: {failures}", file=sys.stderr)
            return 1
        return 0
    finally:
        if args.keep_raw:
            print(f"raw downloads kept in {work}")
        else:
            tmp_ctx.cleanup()
            print("raw downloads deleted")


if __name__ == "__main__":
    sys.exit(main())
