# Sachin Language World — Lingua Atlas

**One world. Six languages. One personal language teacher.**

Lingua Atlas is a free, static, six-language learning website — Japanese
(JLPT N5–N1), Mandarin Chinese (HSK 1–9), German, Spanish, French and Italian
(CEFR A1–C2) — in one workspace with one progress system. It is an original
product informed by research into six single-language reference products
(see [`REFERENCE_RESEARCH.md`](REFERENCE_RESEARCH.md)); no reference-site
branding, design, code, lessons or questions are copied.

## Features (v1)

- Language + level selection per language, with each framework kept separate
  and visibly labelled (JLPT / HSK / CEFR are never merged into a fake
  common scale).
- Daily study plan assembled from the learner's level, time budget, due
  reviews and recorded mistakes.
- Vocabulary explorer over original starter packs plus imported dictionary
  subsets (JMdict, KANJIDIC2, CC-CEDICT, Kaikki de/es/fr/it), with frequency
  ranks (FrequencyWords) and example sentences (Tatoeba subsets).
- Flashcards with spaced repetition (Again / Hard / Good / Easy), persisted
  locally.
- Grammar studio: original explanations, examples, common errors and an
  exercise with per-option explanations for every point.
- Graded readings with word lookup and comprehension questions.
- Quizzes and quick drills (original questions only), with explanations for
  correct *and* wrong options.
- Exam-style practice built from public format/timing references — original,
  unofficial, never copied exam content, and never claimed to equal an
  official score.
- Progress tracking: streak, accuracy, weak areas, recurring mistakes.
- Personal-teacher prompt builder: copy a context-rich prompt into your own
  AI assistant. **No API key is ever embedded in the frontend.**
- Sources & Licences transparency: every dataset is registered in
  [`ATTRIBUTION.md`](ATTRIBUTION.md) / [`data/sources.json`](data/sources.json),
  with honest status (imported subset / documented-only / reference-only /
  excluded).

## Honest status

- **Starter packs are original project content** (CC BY 4.0), written for
  Lingua Atlas, **AI-assisted and not human-reviewed**
  (`ai_assisted: true`, `human_reviewed: false`). They are a starting point,
  not a certified curriculum.
- **Imported datasets are subsets**, not complete dumps: JMdict, KANJIDIC2,
  CC-CEDICT, Kaikki (de/es/fr/it), FrequencyWords and Tatoeba subsets live in
  `data/imported/`, with real versions/counts in
  `data/imported/manifest.json`.
- **All other researched datasets are documented, not imported** in v1
  (audio libraries, stroke graphics, reading corpora, level lists, …).
  See the register for exactly what is and is not in the build. Features that
  depend on a not-yet-imported dataset say so in the UI rather than
  pretending.
- Level tags carry a source and confidence (`official | mapped | estimated |
  ungraded`). Crowdsourced/frequency-based groupings are never presented as
  an official exhaustive syllabus.

### Imported-dataset counts

Counts read from `data/imported/manifest.json` at final integration,
2026-12-15. All subsets imported 2026-12-15; raw dumps were deleted after
packing and are reproducible via `scripts/import_*.py`.

| Dataset | Language(s) | Licence | Count | Source version |
|---|---|---|---|---|
| JMdict (`data/imported/ja.json`) | ja | CC BY-SA 4.0 | 4,500 | 2026-12-15 |
| KANJIDIC2 (`data/imported/kanji.json`) | ja | CC BY-SA 4.0 | 2,599 | 2026-349 (2026-12-15) |
| CC-CEDICT (`data/imported/zh.json`) | zh | CC BY-SA 4.0 | 5,000 | 1.0 2026-12-14T02:06:03Z |
| Kaikki / Wiktextract (`data/imported/{de,es,fr,it}.json`) | de, es, fr, it | CC BY-SA 4.0 | 3,000 each (12,000) | 2026-10-30 dumps |
| FrequencyWords (ranks merged into zh/de/es/fr/it packs) | zh, de, es, fr, it | CC BY-SA 4.0 (content) | ranks only | 2018 lists |
| Tatoeba (`data/imported/examples-{ja,zh,de,es,fr,it}.json`) | ja, zh, de, es, fr, it | CC BY 2.0 FR (some records CC0) | 1,000 each (6,000) | exports accessed 2026-12-15 |
| Original starter packs (`data/packs/*.json`) | ja, zh, de, es, fr, it | CC BY 4.0 (project content) | 285 vocab, 40 grammar, 13 readings | v1, 2026-12-15 |

## Run locally

No build step and no dependencies for the static site:

```bash
cd lingua-atlas
python3 -m http.server 8000
# open http://localhost:8000/
```

Validate the data before committing changes:

```bash
python3 -m json.tool data/sources.json > /dev/null
python3 scripts/validate_data.py
```

## Deploy to GitHub Pages

1. Create a GitHub repository (e.g. `lingua-atlas`) and push this folder's
   contents to its default branch.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select
   the default branch and the `/ (root)` folder, and save.
4. Wait for the Pages build, then open
   `https://<your-username>.github.io/lingua-atlas/`.
5. The app uses **hash routing** (`#/…`) and relative asset/data paths, so it
   works unchanged under a repository subpath — no base-path configuration
   and no server rewrites needed. Do not switch to history routing without
   adding a Pages-compatible fallback.
6. Never commit API keys, private learner data, or raw multi-gigabyte dumps.
   Raw downloads stay outside Git; only the processed, licensed subsets in
   `data/imported/` are published.

## Project structure

```text
lingua-atlas/
  index.html              app entry (hash routing, subpath-safe)
  assets/                 styles, scripts, icons
  data/
    sources.json          machine-readable source register (101 entries)
    packs/                original starter packs, one JSON per language
    imported/             imported dataset subsets + manifest.json
  scripts/
    validate_data.py      data validation (stdlib only)
    import_*.py           per-source importers (owned by import workers)
    importers/README.md   how importing works / provenance rules
  licences/
    CC-BY-SA-4.0-NOTICE.md
  README.md  REFERENCE_RESEARCH.md  ATTRIBUTION.md  DATA_POLICY.md
  PRIVACY.md  LICENSE  MASTER_PROMPT.md
```

## Privacy

Local-first: profile, progress, flashcards and settings are stored only in
your browser (`localStorage`). No accounts, no tracking, no analytics, no
API keys. Export/import a JSON backup, or reset everything, from Settings.
See [`PRIVACY.md`](PRIVACY.md).

## Licensing

Code: MIT ([`LICENSE`](LICENSE)). Content and data are licensed separately —
starter packs CC BY 4.0 (AI-assisted, not human-reviewed); imported datasets
under their upstream licences (mostly CC BY-SA 4.0, with attribution and
ShareAlike). See [`ATTRIBUTION.md`](ATTRIBUTION.md) and
[`licences/CC-BY-SA-4.0-NOTICE.md`](licences/CC-BY-SA-4.0-NOTICE.md).
