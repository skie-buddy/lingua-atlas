# Importers — how dataset ingestion works

Real ingestion is implemented per source, one adapter per upstream dataset
(never one giant importer, and never scraping a reference website). The
import scripts live in `scripts/` and are owned by the import workers:

| Script | Upstream source | Licence | Output |
|---|---|---|---|
| `scripts/import_jmdict.py` | JMdict / EDRDG — https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project | CC BY-SA 4.0 | `data/imported/*.json` subset |
| `scripts/import_kanjidic2.py` (if present) | KANJIDIC2 / EDRDG — https://www.edrdg.org/wiki/index.php/KANJIDIC_Project | CC BY-SA 4.0 | `data/imported/*.json` subset |
| `scripts/import_cedict.py` | CC-CEDICT — https://cc-cedict.org/editor/editor.php?handler=Download | CC BY-SA 4.0 | `data/imported/*.json` subset |
| `scripts/import_kaikki.py` | Kaikki / Wiktextract (de/es/fr/it) — https://kaikki.org/ | CC BY-SA 4.0 | `data/imported/*.json` subsets |
| `scripts/import_tatoeba.py` | Tatoeba — https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 per record | `data/imported/*.json` subsets |
| frequency importer (if present) | FrequencyWords — https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 (content) | `data/imported/*.json` subsets |

Exact script names, source versions, record counts and transformations are
recorded in **`data/imported/manifest.json`** — that manifest, not this file,
is the authority on what was actually imported. This folder intentionally
contains no stub scripts duplicating the real importers.

## Rules every importer must follow (see `../../DATA_POLICY.md`)

1. **Upstream only.** Download from the upstream source; never scrape the six
   reference sites, their APIs, compiled lists, questions or media.
2. **Verify the licence** of the exact file/record set before importing, and
   register the source in `data/sources.json` + `ATTRIBUTION.md` with status
   `imported` (subset) only once a subset is really present.
3. **Preserve provenance** per record where supplied: stable id,
   `source_name`, `source_url`, `source_record_id`, `license`,
   `creator_or_contributor`, `attribution_text`, `source_version`,
   `imported_at`, `transformation`, `ai_assisted`, `human_reviewed`,
   `level_source`, `level_confidence`. Never discard a source ID; omit
   unsupplied fields rather than inventing them. Tatoeba records keep
   sentence IDs, authors and each record's own licence.
4. **Keep licences separate.** CC BY-SA subsets stay CC BY-SA (attribution +
   ShareAlike; see `../../licences/CC-BY-SA-4.0-NOTICE.md`); never merge
   NC/ND/GPL/LGPL or unclear-licence data into them (exclusions are listed in
   `ATTRIBUTION.md`).
5. **Raw data stays out of Git.** Downloaded dumps go in a gitignored raw
   folder; only processed, reasonably sized, licensed subsets are committed
   under `data/imported/`. No API keys or private data in static assets.
6. **Report honestly.** Update `data/imported/manifest.json` with real
   counts, versions, exclusions and warnings — never invented statistics —
   then run:

   ```bash
   python3 scripts/validate_data.py
   ```

   Validation checks the source register, starter packs and imported subsets
   (entries array, declared count matches, licence present).

## Adding a future source

Pick a `documented-only` entry from `data/sources.json`, re-verify its
upstream licence, write a dedicated `scripts/import_<source>.py`, import a
subset with full provenance, update the manifest and register status, and
validate. Reference-only sources (level/format references, official exam
pages, immersion publishers) are never imported — link to them instead.
