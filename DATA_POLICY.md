# Data Policy — Lingua Atlas

Research snapshot: 15 December 2026 (brief: `MASTER_PROMPT.md` §5–§7).
This policy is a hard requirement, not a guideline. A source appearing on a
reference site's credits page does **not** grant Lingua Atlas permission to
reuse that site's compiled files or transformations — always go upstream and
verify the exact file/record/media licence.

## 1. What is in v1

- **Original starter packs** (`data/packs/*.json`): project content,
  CC BY 4.0, `ai_assisted: true`, `human_reviewed: false`.
- **Imported subsets** (`data/imported/*.json`): JMdict, KANJIDIC2, CC-CEDICT,
  Kaikki (de/es/fr/it), FrequencyWords, Tatoeba subsets — under their
  upstream licences, with versions/counts in `data/imported/manifest.json`.
- **Everything else is documented-only, reference-only or excluded** in
  [`ATTRIBUTION.md`](ATTRIBUTION.md) / [`data/sources.json`](data/sources.json)
  and is **not** in the build. The UI must say "dataset not yet connected"
  rather than presenting an empty feature as working.

## 2. Inclusion rules

A dataset may be imported only when **all** of these hold:

1. It is obtained from the upstream source, never scraped from a reference
   website, its internal APIs, paid features, questions, media or compiled
   level lists.
2. The exact data file / record / media item licence has been checked
   upstream (files in one repository can differ; terms can change).
3. The licence permits redistribution in this project, and its conditions
   (attribution, ShareAlike, licence-file inclusion, per-file credits) are
   implemented, with the dataset kept in a separately identifiable bundle.
4. It is registered in `data/sources.json` + `ATTRIBUTION.md` before or with
   the import, with status, URL, licence, proposed use and conditions.
5. Provenance (below) is preserved per record wherever the source supplies
   it; source IDs are never discarded during transformation.
6. The import is reproducible: a per-source importer script, a manifest entry
   with source version/date and record count, and a validation pass
   (`scripts/validate_data.py`).

## 3. Exclusion rules

Never import, without a separate legal review and a documented reason:

- **Non-commercial** material (e.g. AllSet Chinese Grammar Wiki CC BY-NC-SA,
  NC Tatoeba audio, NC African Storybook stories) — incompatible with
  unrestricted reuse.
- **No-derivatives** material (e.g. Taiwan MOE/MOEDict CC BY-ND) — it cannot
  be adapted, translated, excerpted or transformed into the dataset.
- **GPL/LGPL data** merged casually into a CC dataset (e.g. `cjkvi-ids` GPL,
  Make Me a Hanzi `dictionary.txt` LGPL). Separately licensed bundles (e.g.
  Arphic-licensed stroke graphics) stay separate and labelled.
- **Unclear or absent licences** (e.g. Minddory; OPUS/OpenSubtitles subtitle
  text, whose underlying rights OPUS does not own).
- **Reference-site content**: branding, design, code, lessons, generated
  prose, questions, mock exams, translations, images, audio, captions.
- **Publisher media**: immersion video/captions, cover art, stock assets —
  link/embed originals under the publisher's terms only; license any asset
  individually or create original art.
- **Scraped dictionaries** and any asset whose per-file licence/creator has
  not been verified (audio especially: verify the file page, not the host).
- Public-domain claims without item-level verification (e.g. Aozora Bunko:
  per author/work, with transcription provenance).

## 4. Examination-content rule

Do not copy JLPT, HSK, Goethe, DELE, DELF/DALF, CILS or CELI question banks,
answer keys, audio, images, transcripts or past-paper PDFs unless an explicit
licence/permission allows redistribution. Public exam specifications, task
descriptions, timing, skill categories and marking criteria may be referenced
where their terms permit, citing the official provider and last-checked date.
Practice tasks are **original**, inspired by broad task types — never a
rewrite of a protected question — and every mock is marked **unofficial**;
no practice score is claimed to equal an official result.

## 5. Provenance fields

Every dataset, and wherever possible every record, preserves:

```json
{
  "id": "stable-language-source-id",
  "language": "ja",
  "source_name": "JMdict",
  "source_url": "https://www.edrdg.org/",
  "source_record_id": "upstream-id-or-page-revision",
  "license": "CC BY-SA 4.0",
  "creator_or_contributor": "creator-name-if-supplied",
  "attribution_text": "required-credit-text",
  "source_version": "release-or-dump-date",
  "imported_at": "ISO-8601-date",
  "transformation": "normalisation/filter/translation/derivation description",
  "ai_assisted": false,
  "human_reviewed": null,
  "level_source": "framework/source used for level assignment",
  "level_confidence": "official | mapped | estimated | ungraded"
}
```

Omit a field the source does not supply rather than inventing it. For
revision-based sources (Wikipedia, Wiktionary, Klexikon…) retain page title,
revision ID, contributor-history link, licence and access date. Keep code,
original lessons, dictionaries, corpora, images, fonts, audio and stroke
graphics in separately identifiable, separately licensed bundles; never label
a ShareAlike dataset as MIT or proprietary. CC0 data keeps its provenance too.

## 6. AI labelling

Every generated item identifies: `ai_assisted` (true/false), model/provider
when known and relevant, generation date, whether a human language teacher
reviewed it, whether it is original or derived from licensed input, and the
licence of the generated text separately from source-data licences.
Starter-pack content is AI-assisted and **not human-reviewed**; an AI
self-check is never described as teacher review. AI-generated readings are
marked AI-assisted with human-review status; machine translations are
labelled as machine translations; dictionary senses are distinguished from
AI-written simplified explanations.

## 7. Level-confidence honesty

A frequency rank never makes a formal level. Level tags use transparent
methods — official/public framework mapping where legally usable as
reference, a documented crosswalk, frequency-based estimates, or human
curriculum review — and the UI distinguishes `officially listed`,
`curriculum-mapped`, `frequency-estimated` and `ungraded`. In particular:
crowdsourced/inferred JLPT groupings are not an official exhaustive syllabus;
HSK 2.0 and HSK 3.0 are distinct versioned frameworks, never silently merged;
German word levels above B1 are heuristic/frequency-based where no official
public list supports an exact level. Reference-only level sources (Goethe
lists, Cervantes Plan Curricular, Eaquals/CIEP inventory, Profilo, CILS
guidelines) inform mapping; their content is not republished.

## 8. Speech labelling

Use real licensed human recordings where available, with per-file licence and
speaker attribution. Otherwise browser/device speech synthesis may be used
and must be labelled **"Synthetic speech"** (with voice name where possible).
Synthetic TTS is never implied to be a native-speaker recording, and
automatic speech scoring is never presented as a certified pronunciation or
exam score.

## 9. Privacy

Learner data is local-first: profile, progress, flashcards, notes and
settings live in the browser (`localStorage`) only. No accounts, tracking,
analytics or embedded API keys. Export/import backup and full reset are
provided. Nothing is sent to an external AI/model without explicit consent,
and then only a compact relevant summary. See [`PRIVACY.md`](PRIVACY.md).

## 10. Validation & releases

`python3 scripts/validate_data.py` checks the source register, starter packs
(counts, unique IDs, quiz answer/explanation integrity, provenance, level
membership) and imported subsets (entries array, declared count, licence).
Before every data release: re-check upstream licences, update the manifest
with real counts/versions, and keep release notes honest about what is
implemented, imported, documented-only or missing. Never publish fake counts.
