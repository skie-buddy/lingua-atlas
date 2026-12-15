#!/usr/bin/env python3
"""Import Mandarin vocabulary from CC-CEDICT, ranked by FrequencyWords.

Downloads (into a temporary directory that is deleted on exit -- no raw
downloads are kept):
  * CC-CEDICT (MDBG export, CC BY-SA 4.0)
    https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz
  * FrequencyWords zh_cn 50k list (content CC BY-SA 4.0), with fallbacks
    https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/zh_cn/zh_cn_50k.txt

Writes:
  * data/imported/zh.json        -- the Mandarin pack (top ~5,000 by frequency)
  * data/imported/manifest.json  -- merged (read-modify-write; other packs kept)

Pack entry layout (see "fields" in the pack):
  [headword, reading, gloss, pos, rank, source_id, meta]
  headword  simplified characters
  reading   pinyin with tone marks, converted here from numbered pinyin
  gloss     first two CC-CEDICT definitions joined with "; "
            (CL:... classifier notes are moved to meta.classifier)
  pos       "" -- CC-CEDICT has no part of speech; never invented
  rank      position in the FrequencyWords list (1 = most frequent)
  source_id simplified + traditional (stable across re-imports)
  meta      {"traditional": ..., "pinyin_numbered": ..., "classifier": ...?}

Standard library only. Run:  python3 scripts/import_cedict.py
"""

import gzip
import io
import json
import re
import sys
import tempfile
import urllib.request
from collections import defaultdict
from datetime import date, timezone, datetime
from pathlib import Path

CEDICT_URL = (
    "https://www.mdbg.net/chinese/export/cedict/"
    "cedict_1_0_ts_utf-8_mdbg.txt.gz"
)
FREQUENCY_URLS = [
    "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/"
    "content/2018/zh_cn/zh_cn_50k.txt",
    "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/"
    "content/2018/zh/zh_50k.txt",
]
TARGET_COUNT = 5000
MAX_PACK_BYTES = 5 * 1024 * 1024

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "data" / "imported"
PACK_PATH = OUT_DIR / "zh.json"
MANIFEST_PATH = OUT_DIR / "manifest.json"

# ---------------------------------------------------------------- pinyin ---

_TONE_MARKS = {
    "a": "āáǎà", "e": "ēéěè", "i": "īíǐì",
    "o": "ōóǒò", "u": "ūúǔù", "ü": "ǖǘǚǜ",
    "A": "ĀÁǍÀ", "E": "ĒÉĚÈ", "I": "ĪÍǏÌ",
    "O": "ŌÓǑÒ", "U": "ŪÚǓÙ", "Ü": "ǕǗǙǛ",
}
_VOWELS = "aeiouüAEIOUÜ"


def _tone_syllable(syllable: str) -> str:
    """Convert one numbered-pinyin syllable (e.g. 'xue2', 'nu:3') to tone marks."""
    m = re.match(r"^(.*?)([1-5])$", syllable)
    if not m:
        # No tone digit (e.g. the erhua 'r' or a separator): just normalise ü.
        return syllable.replace("u:", "ü").replace("U:", "Ü").replace("v", "ü")
    body, tone = m.group(1), int(m.group(2))
    body = body.replace("u:", "ü").replace("U:", "Ü").replace("v", "ü")
    if tone == 5:  # neutral tone: no mark
        return body
    # Tone-mark placement: 'a'/'e' wins, then 'ou' -> 'o', else last vowel.
    idx = -1
    for ch in "aAeE":
        if ch in body:
            idx = body.index(ch)
            break
    if idx < 0 and "ou" in body.lower():
        idx = body.lower().index("ou")
    if idx < 0:
        for i in range(len(body) - 1, -1, -1):
            if body[i] in _VOWELS:
                idx = i
                break
    if idx < 0:  # syllabic consonant (m, ng, r ...): nothing to mark
        return body
    marked = _TONE_MARKS[body[idx]][tone - 1]
    return body[:idx] + marked + body[idx + 1:]


def pinyin_tone_marks(numbered: str) -> str:
    """'Zhong1 guo2' -> 'Zhōngguó'; syllables are joined without spaces."""
    parts = []
    for token in numbered.split():
        # A token may contain an apostrophe joining syllables (Xi1'an1).
        parts.append("'".join(_tone_syllable(s) for s in token.split("'")))
    return "".join(parts)


# --------------------------------------------------------------- CEDICT ----

_LINE_RE = re.compile(r"^(\S+) (\S+) \[([^\]]*)\] /(.*)/\s*$")


def parse_cedict(text: str):
    """Return (header_dict, {simplified: [entry, ...]})."""
    header = {}
    by_simplified = defaultdict(list)
    for line in text.splitlines():
        if line.startswith("#"):
            m = re.match(r"#!\s*([^=]+)=(.*)$", line)
            if m:
                header[m.group(1).strip()] = m.group(2).strip()
            continue
        m = _LINE_RE.match(line)
        if not m:
            continue
        traditional, simplified, pinyin, defs_raw = m.groups()
        definitions = [d.strip() for d in defs_raw.split("/") if d.strip()]
        if not definitions:
            continue
        by_simplified[simplified].append({
            "traditional": traditional,
            "simplified": simplified,
            "pinyin_numbered": pinyin,
            "definitions": definitions,
        })
    return header, by_simplified


def _parse_classifier_list(raw: str):
    """'個|个[ge4],位[wei4]' -> ['个', '位'] (simplified, pinyin dropped)."""
    out = []
    for part in raw.split(","):
        part = re.sub(r"\[[^\]]*\]", "", part).strip()
        if "|" in part:  # traditional|simplified -> keep simplified
            part = part.split("|")[-1]
        if part:
            out.append(part)
    return out


def split_classifier(definitions):
    """Separate CL:... notes from glosses.

    Handles both standalone 'CL:...' definitions and embedded notes such as
    'computer (CL:臺|台[tai2])'. Returns (glosses, classifier_or_None) where
    classifier is the simplified classifier characters, e.g. '个, 位'.
    """
    glosses, classifiers = [], []
    for d in definitions:
        if d.startswith("CL:"):
            classifiers.extend(_parse_classifier_list(d[3:]))
            continue
        for raw in re.findall(r"\(CL:([^)]*)\)", d):
            classifiers.extend(_parse_classifier_list(raw))
        d = re.sub(r"\s*\(CL:[^)]*\)", "", d).strip(" ;")
        if d:
            glosses.append(d)
    return glosses, (", ".join(classifiers) if classifiers else None)


# Common polyphonic characters: the reading a learner meets first when the
# character stands alone. Only used to break ties between CEDICT entries.
_PREFERRED_READING = {
    "行": "xing2", "重": "zhong4", "为": "wei4", "还": "hai2",
    "长": "chang2", "乐": "le4", "着": "zhe5", "发": "fa1",
    "干": "gan1", "种": "zhong3", "少": "shao3", "好": "hao3",
    "教": "jiao1", "觉": "jue2", "空": "kong1", "都": "dou1",
    "得": "de2", "地": "de5", "了": "le5", "的": "de5",
    "吗": "ma5", "吧": "ba5", "呢": "ne5", "啊": "a5", "哦": "o5",
    "么": "me5", "哪": "na3", "那": "na4", "这": "zhe4", "给": "gei3",
    "和": "he2", "只": "zhi3", "中": "zhong1", "难": "nan2",
    "过": "guo4", "当": "dang1", "应": "ying1", "答": "da2",
    "系": "xi4", "结": "jie2",
}


def _candidate_score(entry) -> float:
    """Lower is better. Penalises surnames, variants and proper-name senses."""
    glosses, _ = split_classifier(entry["definitions"])
    if not glosses:
        return 100.0
    score = 0.0
    first = glosses[0].lower()
    if all(g.lower().startswith("surname") for g in glosses):
        score += 50
    elif first.startswith("surname"):
        score += 20
    if first.startswith(("variant of", "old variant of", "see ", "see also")):
        score += 15
    if first.startswith("used in"):
        score += 8
    if first.startswith("abbr."):
        score += 4
    # Capitalised pinyin marks a proper name in CEDICT; prefer common senses
    # when both exist (e.g. 王 wang2 'king' over Wang2 surname), but a lone
    # proper entry (中国 Zhong1 guo2) is still kept.
    if entry["pinyin_numbered"][:1].isupper():
        score += 3
    preferred = _PREFERRED_READING.get(entry["simplified"])
    if preferred and entry["pinyin_numbered"] == preferred:
        score -= 10
    score -= min(len(glosses), 4) * 0.1  # richer entries slightly preferred
    return score


def is_pure_surname(entry) -> bool:
    glosses, _ = split_classifier(entry["definitions"])
    return bool(glosses) and all(
        g.lower().startswith("surname") for g in glosses
    )


def is_unusable(entry) -> bool:
    """Pure surnames, transliterated person names, and cross-reference-only
    entries ('variant of ...', 'see ...') make useless flashcards; the
    subtitle frequency list is full of the first two."""
    glosses, _ = split_classifier(entry["definitions"])
    if not glosses:
        return True
    if all(g.lower().startswith("surname") for g in glosses):
        return True
    if all("(name)" in g for g in glosses):
        return True
    if all(g.lower().startswith(("variant of", "old variant of", "see "))
           for g in glosses):
        return True
    return False


# ------------------------------------------------------------- downloads ---

def fetch(url: str) -> bytes:
    req = urllib.request.Request(
        url, headers={"User-Agent": "LinguaAtlas-importer/1.0 (stdlib)"}
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def fetch_first(urls):
    """Return (url_used, bytes) for the first URL that downloads."""
    errors = []
    for url in urls:
        try:
            return url, fetch(url)
        except Exception as exc:  # noqa: BLE001 - report and try fallback
            errors.append(f"{url}: {exc}")
    raise RuntimeError("all downloads failed:\n" + "\n".join(errors))


# ----------------------------------------------------------------- build ---

def build_pack(cedict_text: str, frequency_text: str, frequency_url: str):
    header, by_simplified = parse_cedict(cedict_text)

    version_bits = []
    if header.get("version"):
        v = header["version"]
        if header.get("subversion"):
            v += "." + header["subversion"]
        version_bits.append(v)
    if header.get("date"):
        version_bits.append(header["date"])
    version = " ".join(version_bits) or "unknown (no header version/date)"

    entries = []
    seen = set()
    for rank, line in enumerate(frequency_text.splitlines(), start=1):
        if len(entries) >= TARGET_COUNT:
            break
        word = line.split()[0] if line.split() else ""
        if not word or word in seen:
            continue
        seen.add(word)
        candidates = by_simplified.get(word)
        if not candidates:
            continue
        best = min(candidates, key=_candidate_score)
        if is_unusable(best):
            continue  # surname / person-name / cross-reference only
        glosses, classifier = split_classifier(best["definitions"])
        if not glosses:
            continue
        meta = {
            "traditional": best["traditional"],
            "pinyin_numbered": best["pinyin_numbered"],
        }
        if classifier:
            meta["classifier"] = classifier
        entries.append([
            word,
            pinyin_tone_marks(best["pinyin_numbered"]),
            "; ".join(glosses[:2]),
            "",  # pos: CC-CEDICT provides none
            rank,
            word + best["traditional"],  # source_id: simplified+traditional
            meta,
        ])

    entries.sort(key=lambda e: e[4])
    pack = {
        "language": "zh",
        "source": "CC-CEDICT",
        "source_url": "https://cc-cedict.org/",
        "license": "CC BY-SA 4.0",
        "attribution": "CC-CEDICT, via MDBG",
        "frequency_source": {
            "name": "FrequencyWords (hermitdave)",
            "url": "https://github.com/hermitdave/FrequencyWords",
            "file_url": frequency_url,
            "license": "CC BY-SA 4.0",
            "attribution": (
                "Frequency ranking from FrequencyWords by hermitdave "
                "(content CC BY-SA 4.0), derived from OpenSubtitles"
            ),
        },
        "version": version,
        "imported_at": datetime.now(timezone.utc).date().isoformat(),
        "count": len(entries),
        "fields": ["headword", "reading", "gloss", "pos", "rank",
                   "source_id", "meta"],
        "entries": entries,
    }
    return pack, header


def merge_manifest(pack: dict, pack_bytes: int) -> None:
    """Read-modify-write manifest.json, preserving other workers' packs."""
    manifest = {}
    if MANIFEST_PATH.exists():
        try:
            manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except (ValueError, OSError):
            manifest = {}
    entry = {
        "language": pack["language"],
        "file": PACK_PATH.name,
        "count": pack["count"],
        "source": pack["source"],
        "source_url": pack["source_url"],
        "license": pack["license"],
        "attribution": pack["attribution"],
        "frequency_source": pack["frequency_source"],
        "version": pack["version"],
        "imported_at": pack["imported_at"],
        "size_bytes": pack_bytes,
    }
    if isinstance(manifest, list):
        manifest = [m for m in manifest
                    if not (isinstance(m, dict)
                            and m.get("language") == "zh")]
        manifest.append(entry)
    elif isinstance(manifest, dict):
        packs = manifest.get("packs")
        if isinstance(packs, list):
            packs = [p for p in packs
                     if not (isinstance(p, dict)
                             and p.get("language") == "zh")]
            packs.append(entry)
            manifest["packs"] = packs
        elif isinstance(packs, dict):
            packs["zh"] = entry
            manifest["packs"] = packs
        else:
            manifest["packs"] = {"zh": entry}
        # Peer importers key their entries at top level by source/language;
        # mirror there too so either lookup style finds this pack.
        manifest["zh"] = entry
    else:
        manifest = {"packs": {"zh": entry}}

    tmp = MANIFEST_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
                   encoding="utf-8")
    tmp.replace(MANIFEST_PATH)


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # Raw downloads live only in this temp dir and are deleted on exit.
    with tempfile.TemporaryDirectory(prefix="cedict-import-") as tmpdir:
        tmp = Path(tmpdir)
        cedict_gz = tmp / "cedict.txt.gz"
        cedict_gz.write_bytes(fetch(CEDICT_URL))
        with gzip.open(cedict_gz, "rt", encoding="utf-8") as fh:
            cedict_text = fh.read()

        frequency_url, frequency_bytes = fetch_first(FREQUENCY_URLS)
        frequency_path = tmp / "frequency.txt"
        frequency_path.write_bytes(frequency_bytes)
        frequency_text = frequency_bytes.decode("utf-8")

        pack, header = build_pack(cedict_text, frequency_text, frequency_url)
    # temp dir (raw CEDICT + frequency list) deleted here

    payload = json.dumps(pack, ensure_ascii=False,
                         separators=(",", ":")).encode("utf-8")
    if len(payload) > MAX_PACK_BYTES:
        print(f"pack too large: {len(payload)} bytes", file=sys.stderr)
        return 1
    tmp_pack = PACK_PATH.with_suffix(".json.tmp")
    tmp_pack.write_bytes(payload)
    tmp_pack.replace(PACK_PATH)
    merge_manifest(pack, len(payload))

    print(json.dumps({
        "count": pack["count"],
        "version": pack["version"],
        "cedict_header": header,
        "frequency_url_used": frequency_url,
        "pack_path": str(PACK_PATH),
        "pack_bytes": len(payload),
        "manifest_path": str(MANIFEST_PATH),
        "rank_range": [pack["entries"][0][4], pack["entries"][-1][4]],
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
