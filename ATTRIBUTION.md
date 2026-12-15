# Attribution & Source Register — Sachin Language World · Lingua Atlas

Research snapshot: **15 December 2026**, based on `MASTER_PROMPT.md` §1, §5, §6,
§7, §12 and §13. The six reference sites were **not re-scraped for this build**;
licences below are as stated in the brief / on the reference attribution pages
and must be re-verified at the upstream source before any further import.
Machine-readable version: [`data/sources.json`](data/sources.json)
(101 entries: 22 imported, 48 documented-only,
22 reference-only, 9 excluded).

## What is actually in v1 — read this first

- **Original starter packs** (`data/packs/*.json`): written for this project,
  project content under **CC BY 4.0**, `ai_assisted: true`,
  **`human_reviewed: false`** — they have *not* been reviewed by a human
  language teacher. Treat them as a starter, not a certified curriculum.
- **Imported subsets** (`data/imported/*.json`): subsets of JMdict, KANJIDIC2,
  CC-CEDICT, Kaikki (German, Spanish, French, Italian), FrequencyWords and
  Tatoeba, imported from the upstream sources below under their licences
  (mostly CC BY-SA 4.0; Tatoeba record-level CC BY 2.0 FR / CC0). Real
  versions and record counts live in `data/imported/manifest.json`.
- **Everything else in this register is NOT imported in v1.** Status
  `documented-only` = researched candidate for a later phase;
  `reference-only` = level/format/product reference whose content is not
  republished; `excluded` = must not be imported (see Exclusions).
- No reference-site content (lessons, questions, design, code, media) is used.
  Upstream datasets are taken from upstream, never scraped from a reference
  site. No protected examination content is included.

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

CC BY-SA datasets keep their licence: they are **not** MIT and not proprietary.
See [`licences/CC-BY-SA-4.0-NOTICE.md`](licences/CC-BY-SA-4.0-NOTICE.md).
Code is MIT ([`LICENSE`](LICENSE)); content/data licences are separate.

## Explicit exclusions (never import without separate legal review)

- **Non-commercial (NC):** AllSet Chinese Grammar Wiki (CC BY-NC-SA),
  non-commercial Tatoeba audio, non-commercial African Storybook stories.
- **No-derivatives (ND):** Taiwan MOE / MOEDict (CC BY-ND).
- **GPL/LGPL data:** `cjkvi-ids` (GPL), Make Me a Hanzi `dictionary.txt` (LGPL)
  — the Make Me a Hanzi *graphics* (Arphic Public License) are a separate,
  documented-only candidate and must stay in a separately licensed bundle.
- **No licence / unclear rights:** Minddory word list (no licence listed);
  OPUS / OpenSubtitles v2024 (OPUS does not own the underlying subtitle texts —
  frequency *ranks* from FrequencyWords are imported, subtitle text is not).
- **Examination content:** JLPT, HSK (incl. past papers, official audio,
  pictures, transcripts), Goethe, DELE, DELF/DALF, CILS and CELI question
  banks, answer keys, audio, images and past-paper PDFs. Only public
  format/timing/skill information is referenced; all practice questions are
  original and unofficial.
- **Reference-site and publisher media:** the six reference products' own
  lessons/questions/design/media; immersion-video publishers' video and
  captions (link/embed originals only); AniList cover art; the specific
  Vecteezy portrait credited by Practice JLPT.
- **Scraped dictionaries** of any kind, and any dataset whose exact file/record
  licence has not been verified upstream.

## Register by language

Status key: **imported** = subset present in v1 · **documented-only** =
researched, not imported · **reference-only** = reference, not republished ·
**excluded** = do not import.


### Japanese (11)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| Practice JLPT (reference product) | https://practicejlpt.com/ | Proprietary / all rights reserved (site content) | reference-only | Product research only: feature scope and data-source discovery. Credits page: https://practicejlpt.com/credits/ . Research snapshot 15 December 2026; not re-scraped for this build. No branding, design, code, lessons, questions or media copied; never scrape as a substitute for upstream data. |
| JMdict / EDRDG | https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project | CC BY-SA 4.0 (as stated by Practice JLPT) | imported | Vocabulary definitions and example-word links (imported subset). Imported subset in data/imported/; attribution + ShareAlike apply to covered derivatives. Preserve source record IDs; see licences/CC-BY-SA-4.0-NOTICE.md and data/imported/manifest.json for version/count. |
| KANJIDIC2 / EDRDG | https://www.edrdg.org/wiki/index.php/KANJIDIC_Project | CC BY-SA 4.0 (as stated by Practice JLPT) | imported | Kanji readings, meanings, stroke count, radical, grade/frequency metadata (imported subset). Imported subset in data/imported/; attribution + ShareAlike. See manifest for version/count. |
| Tatoeba (Japanese) | https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 (record-level) | imported | Japanese example sentences and translations (imported subset). Imported subset only. Preserve sentence IDs, authors and each record's licence; records differ (CC BY 2.0 FR and CC0). Non-commercial audio excluded. |
| Aozora Bunko | https://www.aozora.gr.jp/ | Public domain only per individual work/author | documented-only | Japanese reading material and literary example sentences. Verify copyright expiry per author/work; keep work, author, transcription source and provenance. Not every item is public domain. |
| KanjiVG | https://kanjivg.tagaini.net/ | CC BY-SA 3.0 | documented-only | Kanji SVG stroke paths, direction/order, components/radicals. Preserve attribution and ShareAlike for adaptations; keep in a separately identifiable bundle. |
| strokesvg | https://github.com/zhengkyl/strokesvg | SIL Open Font License 1.1 (as stated by Practice JLPT) | documented-only | Hiragana/katakana animated stroke SVGs. Include licence file and preserve notices if bundled. |
| AniList | https://anilist.co/ | User-contributed database; cover art held by studios/licensors | documented-only | Optional anime metadata/recommendations via links or approved API use. Do not download/republish cover art without suitable rights. |
| Vecteezy | https://www.vecteezy.com/ | Per-asset licence (Vecteezy Free License for the credited portrait) | documented-only | Optional illustration only if a specific asset is individually licensed. Do not reuse the portrait credited by Practice JLPT; do not assume all assets share terms. Prefer original art. |
| OpenJLPT (unverified, not named by Practice JLPT) | https://practicejlpt.com/credits/ | Unknown — not verified | documented-only | No use until investigated. The reviewed Practice JLPT credits page does NOT name OpenJLPT; do not claim it uses it. URL points to that credits page only as evidence of absence. Verify repository, licence, schema, quality and provenance before any use. |
| JLPT official website | https://www.jlpt.jp/e/ | Publisher rights reserved; public information reference only | reference-only | Official JLPT information reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |

### Mandarin Chinese (21)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| Mandarin Fluent (reference product) | https://mandarinfluent.com/ | Proprietary / all rights reserved (site content) | reference-only | Product research only: feature scope and data-source discovery. Credits page: https://mandarinfluent.com/attribution/ . Research snapshot 15 December 2026; not re-scraped for this build. No branding, design, code, lessons, questions or media copied; never scrape as a substitute for upstream data. |
| CC-CEDICT / MDBG | https://cc-cedict.org/editor/editor.php?handler=Download | CC BY-SA 4.0 (as stated on the reference page) | imported | Simplified/traditional headwords, pinyin, definitions, measure-word annotations (imported subset). Imported subset in data/imported/; retain attribution + ShareAlike. Also listed at https://www.mdbg.net/chinese/dictionary?page=cedict . See manifest for version/count. |
| Kaikki Chinese / Wiktextract | https://kaikki.org/dictionary/Chinese/ | CC BY-SA 4.0 (as stated by the reference page) | documented-only | IPA, grammatical metadata, classifiers, separable verbs, glyph etymology, Taiwan variants, examples. Check exact current dump and schema before import. Wiktextract: https://github.com/tatuylonen/wiktextract |
| Unicode Unihan | https://unicode.org/charts/unihan.html | Unicode License v3 | documented-only | Kangxi radicals, stroke counts, residual strokes, Cangjie, simplified/traditional mappings. Keep its notice distinct from CC BY-SA datasets. |
| Tatoeba (Mandarin) | https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 (record-level) | imported | Example sentences and aligned translations (imported subset). Imported subset only; do not assume all records share one licence. Preserve IDs/authors/licence per record. |
| Lingua Libre / Wikimedia Commons (Mandarin recordings) | https://lingualibre.org/ | Per-file: CC BY-SA 4.0, CC BY 4.0 or CC0 (as listed by reference page) | documented-only | Human speaker recordings. Individual file licence and speaker attribution required; verify each asset. Commons: https://commons.wikimedia.org/ |
| Complete HSK Vocabulary | https://github.com/drkameleon/complete-hsk-vocabulary | MIT (as listed by reference page; verify) | documented-only | HSK 2.0/3.0 word/character band metadata. Verify current repository licence, data provenance, and whether MIT applies to every file; level metadata only where clear. Keep HSK 2.0 and 3.0 distinct. |
| HSK 3.0 repository (krmanik) | https://github.com/krmanik/HSK-3.0 | Mixed provenance/licences — verify per file | documented-only | HSK 3.0 words, characters, grammar and related tags. Read its License.md and each file's lineage before import; do not apply one licence to the whole repository. |
| TOCFL/TBCL lists | https://mandarinfluent.com/attribution/ | Not confirmed — verify exact official/open source | documented-only | Optional alternate proficiency framework. Not automatically reusable. Confirm exact source, version, licence, and official vs community-compiled status before use. URL is the reference attribution page where the topic is noted, not an upstream download. |
| wordfreq (Chinese) | https://github.com/rspeer/wordfreq | CC BY-SA 4.0 for content (as credited by reference page) | documented-only | Frequency ordering and usage estimates. Verify project version/data sources; keep licence separate. Frequency never makes a level official. |
| FrequencyWords (Chinese) | https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 for content (code MIT) | imported | Subtitle/written frequency ranks (imported subset). Imported subset where present in data/imported/; apply content licence, not the code licence. |
| Make Me a Hanzi (graphics) | https://github.com/skishore/makemeahanzi | Arphic Public License (relevant graphics files) | documented-only | Hanzi stroke vectors and tracing paths. Keep graphics in a separately licensed bundle. dictionary.txt excluded separately (LGPL). |
| African Storybook / Global ASP (Mandarin) | https://africanstorybook.org/ | Per story: CC BY 3.0 for selected stories; NC stories excluded | documented-only | Selected Mandarin reading stories and translations. Reference page identifies 50 CC BY 3.0 stories and excludes 24 non-commercial stories. Verify each story/translation; omit NC works. Repo: https://github.com/global-asp/global-asp |
| Chinese Wikipedia | https://zh.wikipedia.org/ | CC BY-SA 4.0 | documented-only | Selected article excerpts for reading. Preserve exact page revision and contributor-history link; attribution + ShareAlike. |
| AllSet Chinese Grammar Wiki | https://mandarinfluent.com/attribution/ | CC BY-NC-SA | excluded | No use — excluded. Non-commercial ShareAlike; excluded from the redistributable dataset without separate legal review. Exclusion noted on the reference attribution page (URL given); no upstream download is used. |
| Taiwan MOE / MOEDict | https://mandarinfluent.com/attribution/ | CC BY-ND | excluded | No use — excluded. No-derivatives; cannot adapt/translate/excerpt into the dataset. Excluded. Exclusion noted on the reference attribution page (URL given); no upstream download is used. |
| Make Me a Hanzi dictionary.txt | https://mandarinfluent.com/attribution/ | LGPL | excluded | No use — excluded. Different terms from the graphics files; excluded unless separately cleared. Exclusion noted on the reference attribution page (URL given); no upstream download is used. |
| cjkvi-ids | https://mandarinfluent.com/attribution/ | GPL | excluded | No use — excluded. Excluded; do not merge casually into a CC dataset. Exclusion noted on the reference attribution page (URL given); no upstream download is used. |
| Tatoeba non-commercial audio (Mandarin) | https://mandarinfluent.com/attribution/ | Non-commercial terms (per record) | excluded | No use — excluded. Excluded. Only per-record cleared audio may ever be used. Exclusion noted on the reference attribution page (URL given); no upstream download is used. |
| HSK past papers / official audio, pictures, transcripts | https://mandarinfluent.com/attribution/ | Publisher rights reserved | excluded | No use — excluded. Exam content: must not be bundled or republished without permission. Original unofficial practice only; link to official provider. Exclusion noted on the reference attribution page (URL given); no upstream download is used. |
| HSK / Chinese Test official portal | https://www.chinesetest.cn/ | Publisher rights reserved; public information reference only | reference-only | Official HSK information reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |

### German (16)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| German Fluent (reference product) | https://germanfluent.com/ | Proprietary / all rights reserved (site content) | reference-only | Product research only: feature scope and data-source discovery. Credits page: https://germanfluent.com/attribution/ . Research snapshot 15 December 2026; not re-scraped for this build. No branding, design, code, lessons, questions or media copied; never scrape as a substitute for upstream data. |
| Kaikki German / Wiktextract | https://kaikki.org/dictionary/German/ | CC BY-SA 4.0 (as stated on the reference page) | imported | Gender, article, plural, genitive, verb forms, auxiliary, comparative/superlative, definitions, IPA, topic labels, synonyms/antonyms, conjugation/declension (imported subset). Imported subset in data/imported/; attribution + ShareAlike. Verify dump version/provenance in manifest. Wiktextract: https://github.com/tatuylonen/wiktextract |
| German Wiktionary | https://de.wiktionary.org/ | CC BY-SA 4.0 (as stated on the reference page) | documented-only | Compounds and supplementary German-language lexical data. Preserve attribution/ShareAlike and page provenance. |
| Tatoeba (German) | https://tatoeba.org/en/downloads | CC BY 2.0 FR (record-level; some CC0) | imported | Example sentences and corpus usage counts (imported subset). Imported subset only; retain sentence IDs and contributor credits per record. |
| Goethe-Institut word lists | https://www.goethe.de/ | Reference use only; republication not permitted unless terms say so | reference-only | A1–B1 level reference only. Do not republish word-list files/protected content. Level tags derived from reference must carry source + confidence. |
| Goethe-Institut model sets | https://www.goethe.de/ | Publisher rights reserved; format reference only where permitted | reference-only | Exam task formats, timing, task types, repeat counts, assessment structure (reference). Do not copy questions, audio, scripts, images or protected test content. Original unofficial practice only. |
| FrequencyWords (German) | https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 for content | imported | Spoken/subtitle frequency ranks (imported subset). Imported subset; underlying OpenSubtitles data terms still require review — ranks only, no subtitle text redistributed. |
| Leipzig Corpora Collection | https://wortschatz.uni-leipzig.de/ | CC BY (reference page, for its chosen news dataset; verify edition) | documented-only | Written frequency and distribution labels. Verify corpus edition, language and terms before use. |
| MERLIN learner corpus | https://www.merlin-platform.eu/ | CC BY-SA 4.0 (as stated by reference page) | documented-only | Learner error examples and corrections. Check exact data release and privacy/consent scope. |
| Klexikon | https://klexikon.zum.de/ | CC BY-SA 4.0 (as stated by reference page) | documented-only | Beginner/intermediate reading passages. Keep source page/author and licence; preserve revision. |
| MiniKlexikon | https://miniklexikon.zum.de/ | CC BY-SA 4.0 (as stated by reference page) | documented-only | A2/simple-language passages. Keep source page/author and licence. |
| Hurraki | https://hurraki.de/ | CC BY-SA 3.0 DE (as stated by reference page) | documented-only | A2/simple-language passages. Do not mislabel as CC BY-SA 4.0. |
| Wikimedia Commons (German recordings) | https://commons.wikimedia.org/ | Per-file licence and creator | documented-only | Individual pronunciation recordings. Link or stream only after per-file review; credit creator per file. |
| Minddory | https://minddory.com/ | No licence listed on the German attribution page | excluded | No use — excluded. Starting word list identified by reference page with no licence. Do not reuse unless owner and redistribution terms are verified. |
| OPUS / OpenSubtitles v2024 (German-English) | https://opus.nlpl.eu/OpenSubtitles-v2024.php | Underlying texts not owned by OPUS; rights unclear | excluded | No redistribution — excluded. Reference page notes 65.7m German-English pairs but OPUS does not own underlying texts. Exclude unless underlying rights/terms explicitly cleared. |
| Goethe-Institut examinations | https://www.goethe.de/en/spr/kup/prf.html | Publisher rights reserved; public information reference only | reference-only | Official Goethe exam information reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |

### Spanish (11)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| Spanish Atlas (reference product) | https://spanishatlas.com/ | Proprietary / all rights reserved (site content) | reference-only | Product research only: feature scope and data-source discovery. Credits page: https://spanishatlas.com/attribution/ . Research snapshot 15 December 2026; not re-scraped for this build. No branding, design, code, lessons, questions or media copied; never scrape as a substitute for upstream data. |
| Kaikki Spanish / Wiktextract | https://kaikki.org/dictionary/Spanish/ | CC BY-SA 4.0 (as stated by reference page) | imported | Words, POS, meanings, gender, plurals, feminine forms, IPA (Spain/Latin America), synonyms/antonyms, verb tables incl. vos (imported subset). Imported subset in data/imported/; attribution + ShareAlike. Wiktextract: https://github.com/tatuylonen/wiktextract |
| Tatoeba (Spanish) | https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 (record-level) | imported | Example sentences, English translations, usage counts (imported subset). Imported subset only; preserve source IDs and item-level credits. |
| Lingua Libre / Wikimedia Commons (Spanish recordings) | https://lingualibre.org/ | Per-file: CC BY-SA 4.0, CC BY 4.0 or CC0 (as listed by reference page) | documented-only | Word recordings by native speakers. Verify every file and speaker attribution. Commons: https://commons.wikimedia.org/ |
| wordfreq (Spanish) | https://github.com/rspeer/wordfreq | CC BY-SA 4.0 for content (per reference page) | documented-only | General-text frequency. Verify current version; frequency is not an official level. |
| FrequencyWords (Spanish) | https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 for content | imported | Film/subtitle frequency ranks (imported subset). Imported subset; verify corpus version in manifest. |
| Instituto Cervantes Plan Curricular | https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/ | Curriculum reference only; not an extractable data dump | reference-only | CEFR level reference for listed vocabulary/grammar. Reference site uses it for levels only, not republishing. Do not extract/republish its content. |
| African Storybook / Global ASP (Spanish) | https://africanstorybook.org/ | Per story: CC BY 3.0 or CC BY 4.0 | documented-only | Selected Spanish stories and translations. Credit original author, translator, source English and exact file/record. Repo: https://github.com/global-asp/global-asp |
| Spanish Wikipedia | https://es.wikipedia.org/ | CC BY-SA 4.0 | documented-only | Selected reading excerpts. Preserve exact revision, contributor history and source URL. |
| Immersion video publishers (Spanish) | https://spanishatlas.com/attribution/ | Publisher rights reserved | reference-only | Listening/subtitle practice by linking/embedding original video only. Video/caption rights remain with publishers; do not copy captions or video files. URL is the reference attribution page; each lesson must link the original channel/video. |
| DELE official information (Instituto Cervantes) | https://examenes.cervantes.es/en/dele | Publisher rights reserved; public information reference only | reference-only | Official DELE information reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |

### French (13)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| French Atlas (reference product) | https://frenchatlas.com/ | Proprietary / all rights reserved (site content) | reference-only | Product research only: feature scope and data-source discovery. Credits page: https://frenchatlas.com/attribution/ . Research snapshot 15 December 2026; not re-scraped for this build. No branding, design, code, lessons, questions or media copied; never scrape as a substitute for upstream data. |
| Kaikki French / Wiktextract | https://kaikki.org/dictionary/French/ | CC BY-SA 4.0 (as stated by reference page) | imported | Word forms, meanings, gender, plurals, feminine forms, bel/nouvel, aspirated h, IPA incl. Quebec variants, synonyms/antonyms, verb tables/auxiliaries (imported subset). Imported subset in data/imported/; attribution + ShareAlike. Wiktextract: https://github.com/tatuylonen/wiktextract |
| French Wiktionary | https://fr.wiktionary.org/ | CC BY-SA 4.0 (as stated by reference page) | documented-only | Supplementary lexical distinctions such as aspirated h. Credit specific pages/data; preserve revision. |
| Tatoeba (French) | https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 (record-level) | imported | Example sentences, translations, usage counts (imported subset). Imported subset only; preserve individual attribution. |
| Lingua Libre / Wikimedia Commons (French recordings) | https://lingualibre.org/ | Per-file: CC BY-SA 4.0, CC BY-SA 3.0, CC BY 4.0 or CC0 (as listed by reference page) | documented-only | Word audio recordings. Verify each file/speaker. Commons: https://commons.wikimedia.org/ |
| wordfreq (French) | https://github.com/rspeer/wordfreq | CC BY-SA 4.0 for content (per reference page) | documented-only | General-text frequency. Verify current version. |
| FrequencyWords (French) | https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 for content (per reference page) | imported | Film/subtitle frequency ranks (imported subset). Imported subset; verify corpus version in manifest. |
| Lexique 3.83 | https://www.lexique.org/ | CC BY-SA 4.0 (as stated by reference page; verify release/file) | documented-only | Book frequency and written syllable data. Verify precise release and file licence before import. |
| Eaquals / CIEP CEFR inventory (2015) | https://www.eaquals.org/resources/inventaire-des-contenus-cles-aux-niveaux-du-cecr/ | Level reference only; do not republish the inventory | reference-only | Map grammar points to CEFR levels (reference). Check publication/version before use; record level_source and confidence. |
| African Storybook / Global ASP (French) | https://africanstorybook.org/ | Per work: CC BY 3.0 or CC BY 4.0 | documented-only | Selected French reading texts/translations. Preserve authors, translators, source English and exact source record. Repo: https://github.com/global-asp/global-asp |
| French Wikipedia | https://fr.wikipedia.org/ | CC BY-SA 4.0 | documented-only | Selected reading excerpts. Preserve exact revision and contributor history. |
| Immersion video publishers (French) | https://frenchatlas.com/attribution/ | Publisher rights reserved | reference-only | Listening/immersion by linking/embedding original video only. Video and native caption rights remain with publishers. URL is the reference attribution page; link original publisher/channel/video per lesson. |
| DELF/DALF official information (France Éducation international) | https://www.france-education-international.fr/diplome/delf-tout-public?langue=fr | Publisher rights reserved; public information reference only | reference-only | Official DELF/DALF information reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |

### Italian (15)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| Italian Fluent (reference product) | https://italianfluent.com/ | Proprietary / all rights reserved (site content) | reference-only | Product research only: feature scope and data-source discovery. Credits page: https://italianfluent.com/attribution/ . Research snapshot 15 December 2026; not re-scraped for this build. No branding, design, code, lessons, questions or media copied; never scrape as a substitute for upstream data. |
| Kaikki Italian / Wiktextract | https://kaikki.org/dictionary/Italian/ | CC BY-SA 4.0 (as stated by reference page) | imported | Words, POS, meanings, gender, articles, plural patterns, feminine forms, pre-noun forms, stressed spelling, IPA, synonyms/antonyms, verb tables/auxiliaries (imported subset). Imported subset in data/imported/; attribution + ShareAlike. Wiktextract: https://github.com/tatuylonen/wiktextract |
| Tatoeba (Italian) | https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 (record-level) | imported | Example sentences, English translations, usage counts (imported subset). Imported subset only; preserve IDs and credits. |
| Lingua Libre / Wikimedia Commons (Italian recordings) | https://lingualibre.org/ | Per-file: CC BY-SA 4.0, CC BY-SA 3.0, CC BY 4.0 or CC0 (as listed by reference page) | documented-only | Word recordings. Verify each file/speaker. Commons: https://commons.wikimedia.org/ |
| wordfreq (Italian) | https://github.com/rspeer/wordfreq | CC BY-SA 4.0 for content (per reference page) | documented-only | General-text frequency. Verify current version. |
| FrequencyWords (Italian) | https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 for content (per reference page) | imported | Film/subtitle frequency ranks (imported subset). Imported subset; verify corpus version in manifest. |
| Profilo della lingua italiana | https://www.unistrapg.it/profilo_lingua_italiana/ | Level reference only | reference-only | CEFR grammar-level reference A1–B2. Do not republish source prose or tables without permission. |
| CILS guidelines | https://cils.unistrasi.it/ | Level/format reference only; exam content protected | reference-only | CILS level/exam reference, especially advanced levels. No copying protected exam questions. Original unofficial practice only. |
| UD Italian MarkIT | https://universaldependencies.org/treebanks/it_markit/ | CC BY 4.0 (as indicated on the UD page) | documented-only | Sentence analysis, morphology, syntax, POS, linguistic examples. Preserve author and treebank attribution. |
| UD Italian PUD | https://universaldependencies.org/treebanks/it_pud/ | Verify exact treebank licence | documented-only | Parsed Italian examples/sentence analysis. Do not assume every UD treebank uses the same licence; check before use. |
| UD Italian TWITTIRO | https://universaldependencies.org/treebanks/it_twittiro/ | Verify exact treebank licence | documented-only | Parsed Italian examples/sentence analysis. Check exact page/licence before use. |
| African Storybook / Global ASP (Italian) | https://africanstorybook.org/ | Per text/translation licence — verify | documented-only | Selected Italian reading texts/translations where published and licensed. Check each licence, author, translator and source record. Repo: https://github.com/global-asp/global-asp |
| Italian Wikipedia | https://it.wikipedia.org/ | CC BY-SA 4.0 | documented-only | Selected reading excerpts. Preserve exact revision and contributor history. |
| Immersion video publishers (Italian) | https://italianfluent.com/attribution/ | Publisher rights reserved | reference-only | Listening/immersion by linking/embedding original video only. Publisher video/captions remain protected unless permission says otherwise. URL is the reference attribution page; link original per lesson. |
| CELI (CVCL) | https://cvcl.unistrapg.it/ | Publisher rights reserved; public information reference only | reference-only | Official CELI information reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |

### Multi-language / common (14)

| Source | URL | Licence (as stated in brief) | Status | Proposed use / conditions |
|---|---|---|---|---|
| Sachin Language World — Lingua Atlas original starter packs | https://github.com/ | CC BY 4.0 (project content) | imported | Original starter vocabulary, grammar and readings for all six languages (data/packs/*.json). Original content written for this project; ai_assisted=true, human_reviewed=false (not human-reviewed). The GitHub URL is a placeholder until the repository is published; see ATTRIBUTION.md. Replace with the real repository URL at publication. |
| Plus Jakarta Sans | https://fonts.google.com/specimen/Plus+Jakarta+Sans | SIL Open Font License 1.1 | documented-only | Optional interface typography. Include correct notice if bundling the font. |
| Tatoeba (all languages) | https://tatoeba.org/en/downloads | CC BY 2.0 FR / CC0 (record-level) | imported | Example-sentence subsets across languages (imported subsets). See per-language tatoeba-* entries. Preserve IDs, authors, per-record licence; NC audio excluded. Home: https://tatoeba.org/ |
| Kaikki machine-readable dictionaries | https://kaikki.org/ | CC BY-SA 4.0 (per-language dumps; verify) | imported | Imported subsets for de/es/fr/it; zh documented-only. See kaikki-* entries and data/imported/manifest.json for dumps/versions/counts. |
| Wiktextract | https://github.com/tatuylonen/wiktextract | See repository licence; extracted Wiktionary content CC BY-SA | documented-only | Tooling that produces Kaikki extracts. Tool, not a content licence shortcut: Wiktionary-derived content keeps CC BY-SA terms. |
| wordfreq | https://github.com/rspeer/wordfreq | CC BY-SA 4.0 for content (per reference pages) | documented-only | Frequency ordering across languages. Verify version/data sources per language. |
| FrequencyWords | https://github.com/hermitdave/FrequencyWords | CC BY-SA 4.0 for content (code MIT) | imported | Frequency-rank subsets across languages (imported subsets). See frequencywords-* entries; ranks only. Underlying subtitle text is not redistributed (see opus-opensubtitles-de exclusion). |
| Lingua Libre | https://lingualibre.org/ | Per-file licence | documented-only | Human speaker recordings across languages. Per-file licence + speaker attribution always required. |
| Wikimedia Commons | https://commons.wikimedia.org/ | Per-file licence | documented-only | Pronunciation recordings and media. Verify file page, creator and licence per asset. |
| African Storybook | https://africanstorybook.org/ | Per-story licence (CC BY 3.0/4.0 selected; NC excluded) | documented-only | Graded reading stories/translations. Verify each story/translation; omit NC works. |
| Global ASP repository | https://github.com/global-asp/global-asp | Per-file/story licence — verify | documented-only | Machine-readable African Storybook source records. Preserve exact file/source record, author and translator. |
| Unicode Unihan (common family) | https://unicode.org/charts/unihan.html | Unicode License v3 | documented-only | CJK character metadata. Same source as unicode-unihan (zh); listed again because brief §5.7 names it as a common family. Keep notice separate. |
| Council of Europe CEFR | https://www.coe.int/en/web/common-european-framework-reference-languages | Publisher rights reserved; public information reference only | reference-only | CEFR framework reference. Public format/timing/skill information may be referenced where terms permit. No protected exam questions, audio, images or past papers copied; original practice is unofficial. |
| Protected examination content (JLPT/HSK/Goethe/DELE/DELF-DALF/CILS/CELI) | https://www.coe.int/en/web/common-european-framework-reference-languages | Publisher rights reserved | excluded | No use — excluded. Do not copy question banks, answer keys, audio, images, transcripts or past-paper PDFs without explicit redistribution permission. Create original tasks from broad task types; mark mocks unofficial. URL is a framework reference, not a source of exam content. |

## How to credit Lingua Atlas content

- Starter-pack content: “Sachin Language World — Lingua Atlas starter packs,
  CC BY 4.0, AI-assisted, not human-reviewed”, with a link to this repository.
- Imported CC BY-SA subsets: credit the upstream providers named above
  (EDRDG for JMdict/KANJIDIC2; CC-CEDICT contributors; Wiktionary contributors
  via Kaikki/Wiktextract; FrequencyWords) and license adaptations under
  CC BY-SA 4.0. See `licences/CC-BY-SA-4.0-NOTICE.md`.
- Tatoeba sentences: credit each sentence's author/contributor as preserved in
  the imported records, under that record's licence (CC BY 2.0 FR or CC0).

This register is a good-faith research record, not legal advice. Licence terms
can change and files within one repository can differ; re-check upstream before
every data release.
