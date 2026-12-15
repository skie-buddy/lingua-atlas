#!/usr/bin/env python3
"""Import a Kaikki/Wiktextract (Wiktionary) subset for Lingua Atlas.

Streams the per-language JSONL.gz dump from kaikki.org line by line (the raw
dump is never written to disk), keeps headwords that appear in the top of the
FrequencyWords 2018 list, and writes a compact pack to data/imported/<lang>.json
plus a merged entry in data/imported/manifest.json.

Sources / licences:
  - Kaikki / Wiktextract (Wiktionary content), CC BY-SA 4.0
    https://kaikki.org/dictionary/<Language>/
  - FrequencyWords (hermitdave), content CC BY-SA 4.0
    https://github.com/hermitdave/FrequencyWords

Stdlib only. Usage:
  python3 scripts/import_kaikki.py de [--freq-limit 8000] [--limit 3000]
  python3 scripts/import_kaikki.py all
"""
import argparse
import datetime
import email.utils
import gzip
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "data" / "imported"

LANGS = {
    "de": "German",
    "es": "Spanish",
    "fr": "French",
    "it": "Italian",
}
KAIKKI_URL = "https://kaikki.org/dictionary/{name}/kaikki.org-dictionary-{name}.jsonl.gz"
FREQ_URL = ("https://raw.githubusercontent.com/hermitdave/FrequencyWords/"
            "master/content/2018/{code}/{code}_50k.txt")

PREFERRED_POS = {"noun", "verb", "adj", "adv"}
# Glosses that merely point at another lemma (inflected forms etc.).
FORM_OF_RE = re.compile(
    r"^(inflection|plural|singular|feminine|masculine|neuter|genitive|dative|"
    r"accusative|nominative|past participle|present participle|gerund|"
    r"first-person|second-person|third-person|alternative form|obsolete form|"
    r"misspelling|synonym) of\b", re.IGNORECASE)
GENDER_TAGS = {"masculine": "m", "feminine": "f", "neuter": "n"}
# Letter-name homographs of function words (es de = letter D, it mi = mu)
# inherit the function word's rank; they are not learner vocabulary.
LETTER_NAME_RE = re.compile(
    r"name of the .*letter|(Greek|Hebrew|Latin[- ]script) letter", re.IGNORECASE)
DE_ARTICLE = {"m": "der", "f": "die", "n": "das"}


def fetch_frequency(code, limit):
    """Return {lowercased word: rank} for the top `limit` FrequencyWords rows."""
    url = FREQ_URL.format(code=code)
    ranks = {}
    with urllib.request.urlopen(url, timeout=60) as resp:
        for i, raw in enumerate(resp, start=1):
            if i > limit:
                break
            parts = raw.decode("utf-8", "replace").split()
            if not parts:
                continue
            word = parts[0].lower()
            if word not in ranks:
                ranks[word] = i
    return ranks


def clean_gloss(entry):
    """First real sense gloss, whitespace-collapsed, <=120 chars. '' if none."""
    for sense in entry.get("senses") or []:
        tags = sense.get("tags") or []
        if "form-of" in tags or "alt-of" in tags:
            continue
        for gloss in sense.get("glosses") or []:
            gloss = re.sub(r"\s+", " ", gloss).strip()
            if not gloss or FORM_OF_RE.match(gloss):
                continue
            if len(gloss) > 120:
                gloss = gloss[:119].rsplit(" ", 1)[0].rstrip(",;:") + "…"
            return gloss
    return ""


def extract_ipa(entry):
    ipas = [s["ipa"] for s in entry.get("sounds") or []
            if isinstance(s, dict) and s.get("ipa")]
    if not ipas:
        return ""
    for ipa in ipas:  # prefer phonemic /.../ over phonetic [...]
        if ipa.startswith("/"):
            return ipa
    ipa = ipas[0]
    if ipa.startswith("[") and ipa.endswith("]"):
        ipa = "/" + ipa[1:-1] + "/"
    return ipa


def extract_gender(code, entry):
    if entry.get("pos") != "noun":
        return ""
    # Head-template first arg: de "n,,^er", es/fr/it "f", "m-p", "mf", ...
    for tmpl in entry.get("head_templates") or []:
        arg = str((tmpl.get("args") or {}).get("1", "")).strip()
        m = re.match(r"^(mf|m|f|n)\b", arg)
        if m:
            return "m/f" if m.group(1) == "mf" else m.group(1)
    for sense in entry.get("senses") or []:
        found = [GENDER_TAGS[t] for t in sense.get("tags") or [] if t in GENDER_TAGS]
        if found:
            return found[0]
    return ""


def extract_form(entry, want_tags, forbid_tags=()):
    """First form whose tags include all want_tags and none of forbid_tags."""
    fallback = ""
    for form in entry.get("forms") or []:
        tags = set(form.get("tags") or [])
        value = (form.get("form") or "").strip()
        if not value or " " in value or value in ("-", "—"):
            continue
        if tags & set(forbid_tags):
            continue
        if set(want_tags) <= tags:
            if tags == set(want_tags):
                return value
            fallback = fallback or value
    return fallback


def build_meta(code, entry):
    meta = {}
    gender = extract_gender(code, entry)
    if gender:
        meta["gender"] = gender
        if code == "de" and gender in DE_ARTICLE:
            meta["article"] = DE_ARTICLE[gender]
    if entry.get("pos") == "noun":
        plural = extract_form(entry, ["plural"],
                              forbid_tags=["definite", "diminutive", "alternative"])
        if plural and plural != entry.get("word"):
            meta["plural"] = plural
    if entry.get("pos") in ("adj", "noun"):
        feminine = extract_form(entry, ["feminine"],
                                forbid_tags=["plural", "diminutive", "alternative"])
        if feminine and feminine != entry.get("word"):
            meta["feminine"] = feminine
    # Keep a stable, spec-shaped key order.
    order = ["article", "gender", "plural", "feminine"]
    return {k: meta[k] for k in order if k in meta}


def richness(entry, gloss, ipa, meta):
    return (bool(ipa) * 2 + len(meta) * 2 + min(len(entry.get("senses") or []), 5)
            + min(len(gloss), 60) / 60.0)


def import_language(code, freq_limit, limit):
    name = LANGS[code]
    ranks = fetch_frequency(code, freq_limit)
    print(f"[{code}] frequency words (top {freq_limit}): {len(ranks)}", flush=True)

    url = KAIKKI_URL.format(name=name)
    best = {}  # (word, pos) -> (richness, row)
    scanned = matched = 0
    version = ""
    with urllib.request.urlopen(url, timeout=120) as resp:
        last_mod = resp.headers.get("Last-Modified")
        if last_mod:
            version = email.utils.parsedate_to_datetime(last_mod).date().isoformat()
        with gzip.GzipFile(fileobj=resp) as gz:
            for line in gz:
                scanned += 1
                # Cheap prefilter before json parsing is not reliable for
                # case-folded German nouns, so parse; memory stays bounded
                # because only frequency-list candidates are retained.
                try:
                    entry = json.loads(line)
                except (ValueError, UnicodeDecodeError):
                    continue
                word = entry.get("word") or ""
                rank = ranks.get(word.lower())
                if rank is None or entry.get("lang_code") not in (code, None):
                    continue
                pos = entry.get("pos") or ""
                if not pos or " " in word:
                    continue
                gloss = clean_gloss(entry)
                if not gloss or len(word) == 1 or LETTER_NAME_RE.search(gloss):
                    continue
                matched += 1
                ipa = extract_ipa(entry)
                meta = build_meta(code, entry)
                row = [word, ipa, gloss, pos, rank,
                       f"{code}:{word}:{pos}", meta]
                key = (word, pos)
                score = richness(entry, gloss, ipa, meta)
                if key not in best or score > best[key][0]:
                    best[key] = (score, row)
    print(f"[{code}] scanned {scanned} dump entries, {matched} candidate rows, "
          f"{len(best)} unique word+pos", flush=True)

    rows = [row for _, row in best.values()]
    # Case-folded matching inflates capitalised lexemes that share spelling
    # with a lowercase function word (de Ich/ich, Es/es): their frequency
    # rank really belongs to the function word, so drop the capitalised
    # variant when the exact-lowercase function word also matched.
    function_pos = {"pron", "det", "prep", "conj", "particle", "interj",
                    "article", "num"}
    lower_function = {r[0] for r in rows
                      if r[0] == r[0].lower() and r[3] in function_pos}
    rows = [r for r in rows
            if not (r[0] != r[0].lower() and r[0].lower() in lower_function)]
    # Prefer content POS; fill with other POS only if short of the target.
    preferred = sorted((r for r in rows if r[3] in PREFERRED_POS),
                       key=lambda r: (r[4], r[0].lower(), r[3]))
    others = sorted((r for r in rows if r[3] not in PREFERRED_POS),
                    key=lambda r: (r[4], r[0].lower(), r[3]))
    selected = preferred[:limit]
    if len(selected) < limit:
        selected += others[:limit - len(selected)]
    selected.sort(key=lambda r: (r[4], r[0].lower(), r[3]))

    pack = {
        "language": code,
        "source": "Kaikki / Wiktextract (Wiktionary)",
        "source_url": f"https://kaikki.org/dictionary/{name}/",
        "license": "CC BY-SA 4.0",
        "attribution": "Wiktionary contributors via Wiktextract/Kaikki",
        "version": version or datetime.date.today().isoformat(),
        "imported_at": datetime.date.today().isoformat(),
        "frequency_source": "FrequencyWords (CC BY-SA 4.0)",
        "count": len(selected),
        "fields": ["headword", "reading", "gloss", "pos", "rank",
                   "source_id", "meta"],
        "entries": selected,
    }
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / f"{code}.json"
    out_path.write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")),
                        encoding="utf-8")
    update_manifest(code, pack, out_path)
    size = out_path.stat().st_size
    nouns = [r for r in selected if r[3] == "noun"]
    gender_pct = (100.0 * sum(1 for r in nouns if r[6].get("gender")) / len(nouns)
                  if nouns else 0.0)
    ipa_pct = 100.0 * sum(1 for r in selected if r[1]) / max(len(selected), 1)
    print(f"[{code}] wrote {out_path} count={len(selected)} bytes={size} "
          f"version={pack['version']} nouns={len(nouns)} "
          f"gender_cov={gender_pct:.1f}% ipa_cov={ipa_pct:.1f}%", flush=True)
    return pack


def update_manifest(code, pack, out_path):
    """Read-modify-write manifest.json, preserving other packs' entries."""
    manifest_path = OUT_DIR / "manifest.json"
    manifest = {}
    if manifest_path.exists():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except ValueError:
            manifest = {}
    if not isinstance(manifest, dict):
        manifest = {}
    packs = manifest.get("packs")
    if not isinstance(packs, dict):
        packs = {}
    packs[code] = {
        "language": code,
        "file": out_path.name,
        "count": pack["count"],
        "source": pack["source"],
        "source_url": pack["source_url"],
        "license": pack["license"],
        "attribution": pack["attribution"],
        "version": pack["version"],
        "imported_at": pack["imported_at"],
        "frequency_source": pack["frequency_source"],
        "bytes": out_path.stat().st_size,
    }
    manifest["packs"] = packs
    manifest["updated_at"] = datetime.date.today().isoformat()
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("language", choices=[*LANGS, "all"],
                        help="language code (de/es/fr/it) or 'all'")
    parser.add_argument("--freq-limit", type=int, default=8000,
                        help="consider headwords in the frequency top N (default 8000)")
    parser.add_argument("--limit", type=int, default=3000,
                        help="keep at most N entries, best by rank (default 3000)")
    args = parser.parse_args(argv)
    codes = list(LANGS) if args.language == "all" else [args.language]
    for code in codes:
        import_language(code, args.freq_limit, args.limit)
    return 0


if __name__ == "__main__":
    sys.exit(main())
