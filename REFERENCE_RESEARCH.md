# Reference Research — Six Single-Language Products

**Research snapshot date: 15 December 2026.**
This document is based on the research brief in
[`MASTER_PROMPT.md`](MASTER_PROMPT.md) §1 (which records the inspection of the
six products and their credits pages). **The six reference sites were not
re-scraped for this build**, and nothing from them — branding, names, logos,
visual design, source code, lesson wording, AI-generated explanations,
illustrations, captions, questions or media — is copied into Lingua Atlas.
They were used only to learn feature scope, study workflows and which
upstream open datasets exist. Upstream data is obtained from upstream
sources directly (see [`ATTRIBUTION.md`](ATTRIBUTION.md)).

| Language | Reference product | Credits page |
|---|---|---|
| Japanese | https://practicejlpt.com/ | https://practicejlpt.com/credits/ |
| Mandarin Chinese | https://mandarinfluent.com/ | https://mandarinfluent.com/attribution/ |
| German | https://germanfluent.com/ | https://germanfluent.com/attribution/ |
| Spanish | https://spanishatlas.com/ | https://spanishatlas.com/attribution/ |
| French | https://frenchatlas.com/ | https://frenchatlas.com/attribution/ |
| Italian | https://italianfluent.com/ | https://italianfluent.com/attribution/ |

## Feature comparison (from brief §1.1)

Legend: ● demonstrated · ◐ partial / language-specific form · — not noted.

| Feature | Practice JLPT (ja) | Mandarin Fluent (zh) | German Fluent (de) | Spanish Atlas (es) | French Atlas (fr) | Italian Fluent (it) |
|---|---|---|---|---|---|---|
| Level framework | JLPT N5–N1 | HSK 1–9 | CEFR A1–C2 | CEFR A1–C2, DELE | CEFR A1–C2, DELF/DALF + citizenship | CEFR A1–C2, CILS/CELI + B1 cittadinanza |
| Daily dashboard / plan | ● new vocab, kanji, grammar | ● daily vocab/grammar plans | ● daily study lists | ◐ | ◐ daily voice lessons | ◐ daily lessons |
| Vocabulary with rich metadata | ● readings, POS | ● simp/trad, pinyin, measure words, audio | ● gender, article, plural, case, genitive, IPA, frequency, synonyms/antonyms, topics | ● gender, plural, feminine, frequency, ES/LatAm variants | ● gender, article, plural, feminine, IPA, FR/QC variants | ● article, gender, plurals (incl. gender-changing), stressed spelling, IPA |
| Character / writing system | ● kanji + kana libraries, animated stroke order | ● hanzi, radicals, stroke order, tracing | — | — | — | — |
| Pronunciation lab | ◐ spoken/daily lesson | ● tones, tone pairs, sandhi, recording practice | ◐ IPA/audio | ● native recordings, IPA | ● IPA, human vs synthetic TTS distinguished | ● native recordings, IPA, stress |
| Grammar by level | ● | ● points + examples | ● | ● | ● | ● articles → congiuntivo, passato remoto |
| Verb / morphology tables | ◐ conjugation practice | ◐ classifiers, aspect, complements | ● full declension/conjugation, auxiliaries, comparatives | ● all tenses, `vos`/`vosotros` | ● auxiliaries, irregulars | ● `avere`/`essere`, full tables |
| Flashcards / spaced review | ● missed material returns | ● | ● | ● | ● | ◐ |
| Quick drills | ◐ | ● tone/quick drills | ● grammar/vocab tests | ● | ● | ◐ |
| Graded reading + word lookup | ● passages, in-text lookup | ● | ● incl. simplified-language sources | ● | ● | ● |
| Listening / immersion video | ● video/immersion | ● immersion videos | ● captioned videos | ● immersion videos | ● immersion | ● immersion video |
| Speaking / conversation | ● daily conversation | ● daily voice practice | ● daily speaking, typed or spoken | ◐ | ● daily voice lessons | ◐ |
| Exam practice / mock tests | ● timed, all sections | ● HSK past-paper/mock organisation | ● Goethe Lesen/Hören/Schreiben/Sprechen, timed mocks | ● DELE tests, full mocks | ● DELF/DALF tests, mocks | ● CILS/CELI tests, mocks |
| Progress / streaks | ● | ◐ | ◐ | ◐ | ◐ | ◐ |
| Visible credits page | ● dictionaries, corpora, stroke graphics, literature, illustrations, fonts | ● separates lexical data, stroke graphics, recordings, texts, AI material, protected media | ● incl. estimated-level honesty | ● | ● incl. human vs synthetic audio | ● |

Per-product highlights worth learning from (brief §1.1):

- **Practice JLPT** — level navigation N5–N1, small daily set (vocab + kanji +
  grammar), flashcards that resurface misses, animated kana/kanji stroke
  order, timed exam-style sections, reading with in-text lookup.
- **Mandarin Fluent** — HSK 1–9, simplified/traditional + pinyin + measure
  words, hanzi radicals/stroke tracing, tone-pair and sandhi drills,
  recording-based pronunciation, and an attribution page that carefully
  separates open data from protected exam/video material.
- **German Fluent** — deep morphology (gender, plurals, cases, genitives,
  auxiliaries, full tables), frequency + topic labels, Goethe four-skill
  formats, simplified-language reading for beginners, and explicit notes
  where a level boundary is estimated rather than official.
- **Spanish Atlas** — Spain vs Latin American variants, `vos`/`vosotros`
  verb forms, noun groupings by `el`/`la`, native recordings, DELE practice.
- **French Atlas** — gender/article/plural/feminine metadata, France/Quebec
  differences, `le`/`la` groupings, citizenship course kept separate, and a
  clear human-recording vs synthetic-TTS distinction.
- **Italian Fluent** — articles, gender-changing plurals, stressed spelling,
  `avere`/`essere` auxiliaries, grammar through congiuntivo and passato
  remoto, B1 citizenship as its own path.

## The shared pattern (brief §1.2)

1. Choose a language. 2. Choose a level or exam track. 3. Get a clear daily
plan. 4. Learn vocabulary with useful linguistic metadata. 5. See grammar
through authentic or carefully labelled examples. 6. Practise active recall
(flashcards, quizzes). 7. Read level-appropriate material with instant word
help. 8. Listen and speak, not only read. 9. Practise exam-style tasks with
explanations. 10. Track progress, weak areas and review history. 11. Show
exactly where data and media came from.

## What Lingua Atlas adopts — and improves

Adopted (as original implementations): the shared pattern above; per-language
level frameworks kept separate; rich per-language metadata (kana/kanji,
pinyin/measure words, gender/article/plural, regional variants, auxiliaries);
flashcards with spaced review; graded reading with lookup; original
exam-style practice with explanations; and a public, detailed credits
register (`ATTRIBUTION.md` + `data/sources.json`).

Improvements over the single-language pattern:

- **Six languages, one workspace:** one profile, one progress system, one
  daily plan across languages — switching language never mixes vocabulary,
  progress or level tags.
- **Personal-teacher loop:** today's lesson is assembled from level, time
  budget, due reviews, weak areas and recurring mistakes, with the reason
  for each recommendation shown.
- **Honesty as a feature:** imported vs documented-only vs reference-only vs
  excluded status per dataset; level source + confidence on every tag
  (official / mapped / estimated / ungraded); AI-assisted and
  human-review status on generated content; synthetic speech labelled as
  synthetic; original mocks labelled unofficial.
- **Privacy by default:** local-only storage, no accounts, no tracking, no
  embedded API keys (prompt-builder tutor in v1).
- **Static and portable:** GitHub Pages hosting with hash routing that works
  under a repository subpath; core starter experience works even if a large
  data pack fails to load.

## Originality note

Lingua Atlas has its own name, brand, interface, information architecture,
code and learning content. Starter-pack lessons, grammar explanations,
readings and questions are original project content (CC BY 4.0, AI-assisted,
not human-reviewed). Dictionary/frequency/example-sentence subsets come from
the upstream open datasets credited in `ATTRIBUTION.md`, obtained upstream —
never scraped from a reference site, and never including a reference site's
compiled files, transformations, paid features or protected exam material.
Where an upstream licence was non-commercial, no-derivatives, GPL/LGPL,
unclear or absent, the source was excluded rather than reused.
