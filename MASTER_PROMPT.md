# SACHIN — MASTER PRODUCT, RESEARCH, DATA & BUILD PROMPT

**Prompt version:** 2.0  
**Research snapshot:** 15 December 2026  
**Product name:** SACHIN LANGUAGE WORLD
**Product tagline:** One world. Six languages. One personal language teacher.

---

## 0. Your role and the assignment

Act as a senior product designer, language-learning curriculum architect, data engineer, full-stack developer, accessibility specialist, and open-data/licensing researcher.

Your assignment is to research, design, build, test, document, and prepare for publication **one unified multilingual language-learning website** called **Lingua Atlas**. It must bring together the strongest learning features and open-data practices found across the six reference products listed below, while remaining an original product with its own interface, content, code, brand, information architecture, and learning experience.

Do not stop after writing a plan, mock-up, static landing page, or a small demo. Build a functional application with working navigation, working learning interactions, persistent progress, usable study content, data-import scripts, attribution, tests, and deployment instructions. Where a source, data pack, API, or legal permission is not available, show that honestly and make the feature degrade gracefully. Never pretend that data has been imported when it has not.

The goal is **not** to make six disconnected websites or six thin dictionary clones. The goal is to make one intelligent study environment that understands the selected language, proficiency level, goals, strengths, recurring mistakes, and study history, then acts like a personal language teacher.

Use the reference products as research examples for feature scope and data-source discovery. Do not copy their branding, names, logos, visual design, source code, paid content, proprietary lesson wording, original AI-generated explanations, illustrations, video captions, or protected examination papers. Build an original product based on independently obtained and properly licensed sources.

---

## 1. The six reference websites — inspect all of them

Study both the main learning site and the attribution/credits page for every product. Inspect navigation, level selection, vocabulary entries, grammar pages, verb tables, flashcards, practice tests, reading, audio, video, progress dashboard, daily lesson, and the attribution notes. Do not rely only on the homepage.

| Language | Main reference website | Credits / attribution page |
|---|---|---|
| Japanese | https://practicejlpt.com/ | https://practicejlpt.com/credits/ |
| Mandarin Chinese | https://mandarinfluent.com/ | https://mandarinfluent.com/attribution/ |
| German | https://germanfluent.com/ | https://germanfluent.com/attribution/ |
| Spanish | https://spanishatlas.com/ | https://spanishatlas.com/attribution/ |
| French | https://frenchatlas.com/ | https://frenchatlas.com/attribution/ |
| Italian | https://italianfluent.com/ | https://italianfluent.com/attribution/ |

### 1.1 What the reference products demonstrate

Use these as product-research observations, not as a specification to copy pixel-for-pixel.

**Practice JLPT (Japanese)** demonstrates:
- JLPT level navigation from N5 through N1.
- A daily dashboard with a small set of new vocabulary, kanji, and grammar.
- Flashcards and return of missed material for review.
- Spoken/daily lesson or conversation practice.
- Vocabulary, kanji, kana, and grammar libraries.
- Animated kanji and kana stroke order.
- Grammar, vocabulary, reading, listening, and mock-test sections.
- Timed examination-style practice and progress/streak tracking.
- Graded passages, video/immersion material, and word lookup within reading.
- A visible credits page describing dictionaries, corpora, stroke graphics, literature, illustrations, and fonts.

**Mandarin Fluent** demonstrates:
- HSK 1–9 level navigation and daily vocabulary/grammar plans.
- Vocabulary with simplified/traditional characters, pinyin, definitions, measure words, and audio.
- Hanzi library, radicals, stroke order animation, and tracing.
- Tone and tone-pair practice, tone sandhi, quick drills, and recording-based pronunciation.
- Grammar points and sentence examples.
- Flashcards and spaced review.
- Graded reading and immersion videos.
- Daily voice/conversation practice and HSK past-paper/mock-test organisation.
- A detailed attribution page that separates lexical data, stroke graphics, pronunciation recordings, reading texts, AI-written material, and protected video/exam materials.

**German Fluent** demonstrates:
- CEFR A1–C2 learning paths.
- Levelled vocabulary and grammar with daily study lists and spaced review.
- Noun gender, articles, plurals, cases, genitives, verb forms, auxiliaries, comparatives, superlatives, and full declension/conjugation tables.
- Real example sentences, IPA/audio, word frequency, synonyms, antonyms, and word-topic labels.
- Goethe-format practice across Lesen, Hören, Schreiben, and Sprechen.
- Grammar/vocabulary tests, timed mock exams, graded reading, and captioned immersion videos.
- Daily speaking lessons with typed or spoken responses.
- Use of simplified-language reading sources for beginner learners, plus explicit notes where a level boundary is estimated rather than official.

**Spanish Atlas** demonstrates:
- CEFR A1–C2 and DELE-oriented practice.
- Vocabulary presented with gender, plural, feminine forms, frequency, and real contextual sentences.
- Explicit Spain and Latin American pronunciation/usage variants.
- Verb tables across tenses, including regional `vos` and `vosotros` forms where relevant.
- Grammar points organised by level and illustrated with real examples.
- Noun groupings by `el` / `la`, plus verbs, adjectives, adverbs, and function words.
- Native-speaker word recordings, IPA, graded reading, quick drills, flashcards, practice tests, full mock exams, and immersion videos.

**French Atlas** demonstrates:
- CEFR A1–C2, DELF/DALF-oriented practice, and citizenship-focused learning content.
- Vocabulary with gender, article, plural, feminine forms, IPA, pronunciation, and real translated example sentences.
- France/Quebec pronunciation differences where supported.
- Verb tables including auxiliary selection and irregular forms.
- Grammar arranged by level, noun groupings (`le` / `la`), reading, tests, mock exams, guides, flashcards, quick drills, daily voice lessons, and immersion.
- A distinction between native human recordings and synthetic TTS.

**Italian Fluent** demonstrates:
- CEFR A1–C2 and CILS/CELI-oriented practice, including B1 citizenship practice where appropriate.
- Vocabulary with articles, gender, plural patterns (including gender-changing plurals), stressed spelling, IPA, and native-speaker recordings.
- Full verb tables and explicit `avere` / `essere` auxiliary use.
- Grammar points from articles through the congiuntivo and passato remoto.
- Noun categories, graded reading, practice tests/mock exams, daily lessons, audio, guides, and immersion video.

### 1.2 Shared product pattern to learn from

The shared pattern is:
1. Choose a language.
2. Choose a level or examination track.
3. Receive a clear daily learning plan.
4. Learn vocabulary with useful linguistic metadata.
5. See grammar explained through authentic or carefully labelled example sentences.
6. Practise active recall through flashcards and quizzes.
7. Read level-appropriate material with instant word help.
8. Listen and speak, not only read.
9. Practise exam-style tasks and receive explanations.
10. Track progress, weak areas, and review history.
11. Show exactly where the data and media came from.

Lingua Atlas should improve this pattern by combining six languages in one account/workspace, providing a unified progress system, and using the learner's mistakes and goals to personalise the next lesson.

---

## 2. Product vision and target experience

Build a high-quality, welcoming, modern language-learning platform that a person can use daily for months or years. It should feel like a combination of a personal tutor, a structured language course, a multilingual dictionary, a reading library, a pronunciation lab, and an exam-preparation centre.

A learner should be able to say:

> “I am studying Japanese at N2 level. I have 20 minutes today. I struggle with grammar, kanji readings, and listening. Teach me today's lesson, test me, correct me, remember what I got wrong, and make tomorrow's revision based on my mistakes.”

The website should respond with a structured session, clear explanations, interactive practice, feedback, and saved progress.

### Core goals

- Support six languages in one master website.
- Use multiple independent datasets per language, not a single dictionary or single corpus.
- Combine structured vocabulary, grammar, morphology, frequency, example sentences, audio, writing systems, and graded reading.
- Preserve the source and licence of every imported dataset and, wherever possible, every individual record or media file.
- Offer a coherent daily learning journey across languages.
- Support both general language learning and exam preparation.
- Work on desktop, laptop, tablet, and mobile.
- Be deployable as a static website on GitHub Pages.
- Keep the core experience usable even without an AI API or a cloud account.
- Be honest about data completeness, curriculum uncertainty, synthetic audio, AI-generated content, and material that is not yet integrated.

### Initial learner configuration

Make all of this editable in onboarding and Settings:
- Interface/support language: **English** by default.
- Initial active language: **Japanese**.
- Initial active target: **JLPT N2**, configurable to another level at any time.
- Default session: 15–20 minutes, adjustable to 5, 10, 30, 45, or 60 minutes.
- Study frequency: daily goal, adjustable by the learner.
- Preferred study mix: vocabulary, grammar, reading, listening, speaking, writing, kanji/character work, and exam practice.
- Additional target languages may be activated at any time. Do not restrict the learner to studying only one language.

Do not hard-code personal data into the public source code. The learner profile must be local and editable.

---

## 3. Languages, levels, and exam tracks

Build the following six language programmes. Keep the level framework for each language separate and visibly labelled. Do not force all languages into a fake common level list.

### 3.1 Japanese
- Levels: JLPT N5, N4, N3, N2, N1.
- Writing systems: hiragana, katakana, kanji, okurigana, furigana, and romaji as an optional beginner aid.
- Learning areas: vocabulary, kanji, kana, grammar, reading, listening, pronunciation, conversation, writing, and JLPT-style practice.
- Kanji data should include readings, meanings, radicals, stroke counts, grade/frequency metadata when available, example compounds, and stroke-order diagrams.
- Vocabulary should distinguish readings and parts of speech; support pitch-accent information when an appropriate source exists.
- Grammar pages should include formation, meaning, nuance, register, common confusions, sentence examples, and an exercise.
- Provide Japanese-only, Japanese-plus-English, and furigana display modes.
- Important: never label crowdsourced or inferred vocabulary/kanji/grammar groupings as an official exhaustive JLPT syllabus. Store the level source and confidence. Clearly identify curated, inferred, or frequency-based level tags.

### 3.2 Mandarin Chinese
- Levels: HSK 1–9. Keep HSK 2.0 and HSK 3.0 as distinct versioned frameworks; do not silently merge their numbering or vocabulary requirements.
- Optional separate TOCFL/TBCL mappings when source rights and version are confirmed.
- Simplified and traditional characters; pinyin with tone marks; optional Zhuyin/Bopomofo.
- Hanzi stroke order, radicals, components, stroke count, character variants, and handwriting practice.
- Tones, tone pairs, tone sandhi, listening discrimination, and recording-based practice.
- Measure words/classifiers, separable verbs, aspect particles, complements, word order, and resultative/directional structures.
- Support regional readings and Taiwan variants when source data supports them.

### 3.3 German
- CEFR A1, A2, B1, B2, C1, C2.
- Goethe-Zertifikat practice formats where relevant.
- Noun gender and article, plural, cases, genitive, adjective endings, prepositions and governed cases, separable verbs, word order, subordinate clauses, passive, Konjunktiv I/II, and full declension/conjugation.
- Include Lesen, Hören, Schreiben, and Sprechen practice.
- Clearly mark word-level assignments above B1 as heuristic or frequency-based where no official public list supports an exact level.

### 3.4 Spanish
- CEFR A1–C2.
- DELE-oriented practice; optional SIELE resources only after separate research.
- Noun gender, articles, plural, feminine forms, adjectives, pronouns, ser/estar, por/para, preterite/imperfect, subjunctive, commands, and complete verb paradigms.
- Show Spain and Latin American pronunciation/usage where data exists.
- Explicitly distinguish `tú`, `vos`, `vosotros`, `usted`, `ustedes`, and relevant regional forms. Do not treat one regional norm as universal.
- Include accent rules, IPA, listening, reading, writing, and speaking.

### 3.5 French
- CEFR A1–C2.
- DELF/DALF-oriented practice; add citizenship-oriented learning only as a clearly separate optional course.
- Gender and articles, plural, adjective agreement, contractions, elision, liaison, nasal vowels, IPA, negation, pronouns, auxiliaries, tense/aspect, subjunctive, and verb conjugations.
- Distinguish France French and Quebec French where credible data supports the difference.
- Include reading, listening, writing, and speaking practice.

### 3.6 Italian
- CEFR A1–C2.
- CILS/CELI-oriented practice; include B1 cittadinanza as an optional dedicated practice path, not as a replacement for general B1.
- Articles, gender, plural patterns, irregular and gender-changing plurals, prepositions, clitics, stressed spelling, IPA, auxiliary `avere`/`essere`, reflexive verbs, passato prossimo, imperfetto, futuro, condizionale, congiuntivo, and passato remoto.
- Show natural pronunciation and stress marks when orthography alone does not make stress obvious.

---

## 4. Required website modules

Every module below must be genuinely interactive. Do not create inert navigation links or decorative buttons. If a feature is not implemented yet, label it “Coming later” or “Dataset not yet connected” rather than presenting an empty control as working.

### 4.1 Public landing page
- Explain Lingua Atlas in one clear headline and short description.
- Display all six languages with their relevant level frameworks.
- Allow the learner to start immediately without forced registration.
- Show the major capabilities: learn, practise, read, listen, speak, write, track progress.
- Include clear links to About, Sources & Licences, Privacy, Help, and Project repository.

### 4.2 Onboarding and learner profile
- Select interface language.
- Select one or more target languages.
- Select current level or take a short placement diagnostic.
- Select target level/date or learning goal.
- Select time available per day.
- Select focus areas and learning style.
- Allow a learner to skip optional questions and revise settings later.
- Store the profile locally by default.

### 4.3 Unified dashboard
Show:
- Current active language and level.
- Today's learning plan and remaining estimated time.
- New vocabulary due today.
- Flashcards due for review.
- Grammar goal.
- Reading/listening/speaking/writing task.
- Current study streak and calendar.
- Progress by skill and level.
- Weak areas and recurring mistakes.
- A “Continue where I left off” action.
- A quick language switcher.
- A “Build today's lesson” action that assembles a manageable session.

### 4.4 Vocabulary dictionary and explorer
Provide:
- Search in target script and, where relevant, romanisation/transliteration.
- Search by English meaning.
- Filters by language, level, part of speech, frequency, topic, gender/article, and status.
- Headword/lemma, variant forms, readings, pronunciation, IPA or pinyin/kana, English gloss, full definitions, part of speech, inflection, usage/register, synonyms, antonyms, collocations, classifiers, example sentences, translations, and audio when available.
- Word detail page with source attribution and licence information.
- Save to personal deck, mark learned, mark difficult, add personal note, report an issue.
- Distinguish dictionary sense from AI-written simplified explanation.
- Clearly identify uncertain, regional, archaic, slang, or rare entries.

### 4.5 Flashcards and spaced repetition
- Support target-to-support-language, support-language-to-target, audio-to-word, character-to-reading, and cloze modes.
- Buttons: Again, Hard, Good, Easy.
- Use a transparent scheduling algorithm such as FSRS or a well-documented SM-2 implementation.
- New cards, learning steps, due reviews, lapses, suspend, bury, and manual reschedule.
- Let the learner choose new cards per day and maximum reviews.
- Cards should include example sentences and audio when available.
- Save state locally and support JSON/CSV export/import.
- Avoid marking a card as mastered after one correct answer.

### 4.6 Grammar studio
Every grammar point should have:
- Language and level tag.
- Name/title and grammatical category.
- Form/construction.
- Plain-English explanation.
- Meaning, nuance, register, and usage conditions.
- Positive, negative, question, and contrast examples as appropriate.
- Common learner errors and corrections.
- Similar grammar comparison.
- Real corpus examples with source attribution, separated from original examples written for Lingua Atlas.
- A short exercise with explanations for every option.
- “Add to review” and “I still don't understand this” controls.

### 4.7 Conjugation, morphology, and declension lab
- Build language-aware tables rather than a single generic verb table.
- German: cases, articles, adjective endings, noun plural, verb conjugation, participles, auxiliaries, separable prefixes, Konjunktiv.
- Spanish: all common indicative/subjunctive/imperative tenses, irregular stems, participles, reflexive forms, regional pronouns including vos/vosotros.
- French: common tense/mood paradigms, être/avoir auxiliaries, agreement, pronominal verbs, irregular verbs.
- Italian: tense/mood paradigms, avere/essere, reflexives, -isc- verbs, irregular forms, participles and agreement.
- Japanese: verb/adjective conjugation, particles and conjugation transformations.
- Mandarin: aspect markers, complements, reduplication, classifiers, and sentence pattern transformation.
- Every form must retain its source or derivation method. Label rule-generated forms and exceptions.

### 4.8 Writing systems and pronunciation lab
- Japanese: kana grid, dakuten/handakuten, yōon, handwriting tracing, kanji radicals and stroke order.
- Mandarin: pinyin, Zhuyin, tone marks, tone pairs, tone sandhi, Hanzi radicals/components/stroke order, simplified/traditional comparison.
- German: alphabet, umlauts, ß, stress, vowel length, consonant clusters, IPA.
- Spanish: vowels, stress, accents, syllabification, regional pronunciation contrasts, IPA.
- French: nasal vowels, liaison, elision, silent letters, syllabification, IPA, France/Quebec variants.
- Italian: open/closed vowels where supported, consonant length, stress, IPA, apostrophes and elision.
- Use real licensed human recordings when available. Otherwise use browser/device speech synthesis and label it “Synthetic speech” with the voice name where possible.
- Do not imply synthetic text-to-speech is a native-speaker recording.

### 4.9 Reading room
- Graded stories, short articles, dialogues, public-domain literature, and properly licensed open reading material.
- Filter by language, level, topic, length, and reading time.
- Show target text with optional line-by-line translation.
- Click/tap a word to open a mini dictionary card without losing reading position.
- Furigana/pinyin/IPA display options as applicable.
- Vocabulary coverage estimate: percentage of words known to the learner, based on their saved vocabulary, not an invented number.
- Comprehension questions, summary, vocabulary list, audio, and save-to-library.
- Show author, translator, source, exact work/page or revision, licence, and changes made.
- Machine translations must be labelled as machine translations.
- AI-generated stories must be marked AI-assisted and include human-review status.

### 4.10 Listening and immersion room
- Short clips, dialogues, graded audio, and video embeds from sources that permit embedding.
- Link to the original video/channel and display publisher/creator attribution.
- Do not download or republish a publisher's video, audio, or captions unless its specific rights permit it.
- Provide transcript only if rights allow. Label machine-generated or machine-translated transcript sections.
- Playback speed, replay sentence, loop segment, transcript reveal, and comprehension questions.
- Distinguish human recording, publisher audio, licensed dataset audio, and synthetic TTS.

### 4.11 Speaking and conversation practice
- A daily voice lesson / role-play with a selectable scenario (shopping, work, travel, interview, daily life, academic discussion, exam speaking).
- One question or prompt at a time.
- Allow typed response when microphone access is unavailable or unwanted.
- Speech recognition/transcription only where supported by browser/platform; explain its limitations.
- Give a correction containing: the learner's original response, corrected version, brief reason, natural alternative, pronunciation notes if available, and one follow-up practice item.
- Use language-specific politeness/register guidance.
- Do not present automatic speech scoring as a certified pronunciation or exam score.

### 4.12 Writing practice
- Short guided writing, sentence construction, translation practice, email/message tasks, short essays, and exam-style responses.
- Provide a checklist based on the task and level.
- Show grammar, vocabulary, word order, spelling, and register feedback.
- Separate deterministic checks from AI-generated suggestions.
- Do not claim writing has been reviewed by a teacher unless it has.
- Save drafts and allow learner export.

### 4.13 Quick drills and quizzes
- Vocabulary recognition and recall.
- Fill in the blank.
- Listening recognition.
- Grammar selection and sentence completion.
- Conjugation and morphology.
- Character/reading matching.
- Sentence ordering.
- Translation both directions.
- Reading comprehension.
- Spelling and typing practice.
- Distractors must be plausible but unambiguous. Include an explanation for the correct option and why each wrong option is wrong.
- Use original or openly licensed questions only.

### 4.14 Examination centre
- Separate tabs for individual skills and complete mock exams.
- Timers, sections, question navigation, answer review, scoring, and performance report.
- Use public exam specifications, published task descriptions, publicly available timing, and marking criteria as reference where legally permitted.
- Create original practice tasks that follow broad task types and timing. Do not reproduce protected official exam content.
- No claim that an original practice score equals an official test result.
- For each exam track, cite official public information and last-checked date.

### 4.15 Personal AI teacher
The AI teacher is the key differentiator. It should:
- Know the active language, level, support language, target date, daily time budget, and skill priorities.
- Use the learner's saved vocabulary, grammar progress, recent quiz results, and repeated mistakes as context.
- Teach one concept at a time and adjust difficulty.
- Ask questions instead of delivering huge walls of explanation.
- Explain in simple English by default, with optional target-language immersion.
- Correct errors respectfully and specifically.
- Generate original practice from the learner's weak areas.
- Turn recurring mistakes into flashcards and future review tasks.
- Recommend the next 10–20 minute session based on progress.
- Use source-grounded data for dictionary facts and label generated explanations.
- Avoid hallucinating word readings, grammatical gender, inflections, exam facts, or source citations. If uncertain, say so and link the source.
- Keep language teacher, exam coach, conversation partner, writing reviewer, and dictionary helper modes.
- Never claim to be a certified teacher or official exam assessor.

**Architecture constraint:** A GitHub Pages frontend is static. Never place a private AI API key in browser JavaScript, HTML, JSON, a public repository, or a client-side environment variable. For version 1, provide a high-quality prompt builder that can be copied into the user's chosen AI assistant. For live AI integration, create a separately deployable backend/edge function with its key in server-side secrets, rate limits, privacy notice, and explicit user consent.

### 4.16 Study planner and progress analytics
- Daily and weekly study goals.
- Streak and study calendar.
- New words, reviewed words, retention, accuracy, and time studied.
- Grammar mastery and weak-topic dashboard.
- Reading completion and listening/speaking/writing task history.
- Practice exam results by section.
- “Most common mistakes” report.
- Next-study recommendations.
- Progress by language, level, and skill.
- Exportable progress backup.
- Never make the learner feel punished for missing a day; streaks should be encouraging, not coercive.

### 4.17 Sources, credits, and data transparency
Create a detailed Sources & Licences area within the product. It must include:
- Dataset name and provider.
- Direct source URL and/or specific file/revision page.
- Data fields/features used.
- Exact licence for that dataset or individual record/media file.
- Attribution statement and required author/contributor credit.
- Whether source material is imported, streamed, linked externally, transformed, or used only as a curriculum/format reference.
- Import version, source release/date, build date, and record count.
- Notes on transformations, translations, filtering, and AI assistance.
- Human-review status.
- Whether the source can be redistributed, must be shared alike, is non-commercial, or cannot be republished.
- A visible notice when data is unavailable or not yet imported.

Provide both a human-readable Credits page and machine-readable `data/sources.json` / per-record provenance fields.

---

## 5. Research and data-source register

The following list records sources explicitly named on the six reference credit pages or linked from their source tables. It is a research starting point, **not blanket permission**. Before importing any version, inspect the upstream licence and data file directly. Licence terms may change, and different files in one repository may have different terms.

### 5.1 Japanese sources

| Source | URL | Proposed use | Licence / important conditions |
|---|---|---|---|
| Practice JLPT credits | https://practicejlpt.com/credits/ | Verify the original site's source disclosures | Research reference only; does not grant rights to the site's own content |
| JMdict / EDRDG | https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project | Vocabulary definitions and example-word links | CC BY-SA 4.0 as stated by Practice JLPT; attribution and ShareAlike apply to covered derivatives |
| KANJIDIC2 / EDRDG | https://www.edrdg.org/wiki/index.php/KANJIDIC_Project | Kanji readings, meanings, stroke count, radical, grade/frequency metadata | CC BY-SA 4.0 as stated by Practice JLPT |
| Tatoeba | https://tatoeba.org/ and https://tatoeba.org/en/downloads | Japanese example sentences and translations | The reference site credits CC BY 2.0 FR; Tatoeba has record-level differences including CC0. Preserve sentence IDs, authors, and each record's licence; use the correct export and attribution method |
| Aozora Bunko | https://www.aozora.gr.jp/ | Japanese reading material and literary example sentences | Public domain only when the individual author's/work's copyright has expired. Keep work, author, transcription source, and provenance. Do not treat every item as automatically public domain |
| KanjiVG | https://kanjivg.tagaini.net/ | Kanji SVG stroke paths, direction/order, components/radicals | CC BY-SA 3.0. Preserve attribution and ShareAlike for adaptations |
| strokesvg | https://github.com/zhengkyl/strokesvg | Hiragana/katakana animated stroke SVGs | SIL Open Font License 1.1 as stated by Practice JLPT; include the licence file and preserve notices |
| AniList | https://anilist.co/ | Optional anime metadata/recommendations | The reference page says database data is user-contributed. Cover art remains with studios/licensors; do not download/republish artwork without suitable rights. Prefer links or approved API usage |
| Vecteezy | https://www.vecteezy.com/ | Optional portrait/illustration asset only if a specific asset licence is checked | Practice JLPT credits a portrait under the Vecteezy Free License. Do not reuse that portrait or assume all Vecteezy assets share the same terms; license a different asset individually or create original art |
| Plus Jakarta Sans | https://fonts.google.com/specimen/Plus+Jakarta+Sans | Optional interface typography | SIL Open Font License 1.1; include correct notice if bundling |

**Important Japanese correction:** The currently reviewed Practice JLPT credits page explicitly names KanjiVG, strokesvg, Aozora Bunko, Tatoeba, JMdict, KANJIDIC2, AniList, Vecteezy, and Plus Jakarta Sans. It does **not** name OpenJLPT. OpenJLPT may be investigated as a separate optional source, but do not claim that Practice JLPT uses it. If considered, verify its current repository, exact licence, schema, quality, and source provenance before use.

### 5.2 Mandarin Chinese sources

| Source | URL | Proposed use | Licence / important conditions |
|---|---|---|---|
| Mandarin Fluent attribution | https://mandarinfluent.com/attribution/ | Research reference and source verification | Not permission to reuse Mandarin Fluent's original website content |
| CC-CEDICT / MDBG | https://www.mdbg.net/chinese/dictionary?page=cedict and https://cc-cedict.org/editor/editor.php?handler=Download | Simplified/traditional headwords, pinyin, definitions, measure-word annotations | CC BY-SA 4.0 as stated on the reference page; retain attribution and ShareAlike |
| Kaikki Chinese / Wiktextract | https://kaikki.org/dictionary/Chinese/ and https://github.com/tatuylonen/wiktextract | IPA, grammatical metadata, classifiers, separable verbs, glyph etymology, Taiwan reading variants, examples | CC BY-SA 4.0 as stated by the reference page; check exact current dump and schema |
| Unicode Unihan | https://unicode.org/charts/unihan.html | Kangxi radicals, stroke counts, residual strokes, Cangjie, simplified/traditional mappings | Unicode License v3; keep its notice distinct from CC BY-SA datasets |
| Tatoeba | https://tatoeba.org/en/downloads | Example sentences and aligned translations | CC BY 2.0 FR / CC0 depending on record. Do not assume all records share one licence |
| Lingua Libre / Wikimedia Commons | https://lingualibre.org/ and https://commons.wikimedia.org/ | Human speaker recordings | Individual file licence and speaker attribution required. Reference page lists CC BY-SA 4.0, CC BY 4.0, or CC0 for its Mandarin recordings; verify each asset |
| Complete HSK Vocabulary | https://github.com/drkameleon/complete-hsk-vocabulary | HSK 2.0/3.0 word/character band metadata | Reference page lists MIT for this source. Verify current repository licence, included data provenance, and whether MIT applies to every file; use as level metadata only where clear |
| HSK 3.0 repository | https://github.com/krmanik/HSK-3.0 | HSK 3.0 words, characters, grammar and related tags | Mixed provenance/licences may occur. Read its `License.md` and each file's lineage before import. Do not apply one licence to the whole repository without verification |
| TOCFL/TBCL lists | Confirm exact official or open source before use | Optional alternate proficiency framework | Not automatically reusable. Verify specific version, licence, and whether it is official or community-compiled |
| wordfreq | https://github.com/rspeer/wordfreq | Frequency ordering and usage estimates | Reference page credits CC BY-SA 4.0 for content. Verify project version/data sources and keep its licence separate |
| FrequencyWords | https://github.com/hermitdave/FrequencyWords | Subtitle/written frequency ranks | Repository says code is MIT but content is CC BY-SA 4.0. Apply the correct content licence |
| Make Me a Hanzi | https://github.com/skishore/makemeahanzi | Hanzi stroke vectors and tracing paths | Arphic Public License for relevant graphics files. Keep graphics in a separately licensed bundle. Do not import `dictionary.txt` or other files with different terms unless separately cleared |
| African Storybook / Global ASP | https://github.com/global-asp/global-asp and https://africanstorybook.org/ | Selected Mandarin reading stories and translations | The reference page identifies 50 CC BY 3.0 stories and excludes 24 non-commercial stories. Verify each story and translation individually; omit NC works from this project |
| Chinese Wikipedia | https://zh.wikipedia.org/ | Selected article excerpts for reading | CC BY-SA 4.0; preserve exact page revision and contributor-history link, and comply with attribution/share-alike |

**Explicit Mandarin exclusions noted by the reference page:** AllSet Chinese Grammar Wiki (CC BY-NC-SA), Taiwan MOE/MOEDict (CC BY-ND), Make Me a Hanzi `dictionary.txt` (LGPL), `cjkvi-ids` (GPL), non-commercial Tatoeba audio, and scraped Chinese dictionaries. Do not import these into the redistributable dataset without a separate legal review and a clear reason. The reference's HSK past-paper material, official audio, pictures, transcripts, and publisher video/captions retain their original publishers' rights and must not be bundled or republished without permission.

### 5.3 German sources

| Source | URL | Proposed use | Licence / important conditions |
|---|---|---|---|
| German Fluent attribution | https://germanfluent.com/attribution/ | Research reference and source verification | Not permission to copy the site's generated lessons or proprietary test sets |
| Kaikki German / Wiktextract | https://kaikki.org/dictionary/German/ and https://github.com/tatuylonen/wiktextract | Gender, article, plural, genitive, verb forms, auxiliary, comparative/superlative, definitions, IPA, audio references, topic labels, synonyms/antonyms, conjugation/declension | CC BY-SA 4.0 as stated on the reference page; verify dump version and provenance |
| German Wiktionary | https://de.wiktionary.org/ | Compounds and supplementary German-language lexical data | CC BY-SA 4.0 as stated on the reference page; preserve attribution/share-alike |
| Tatoeba | https://tatoeba.org/en/downloads | Example sentences and corpus usage counts | CC BY 2.0 FR; retain sentence IDs and contributor credits |
| Goethe-Institut word lists | https://www.goethe.de/ | A1–B1 level references | Used for level reference only by the reference site; do not republish word-list files/protected content unless terms explicitly permit it |
| Goethe-Institut model sets | https://www.goethe.de/ | Exam task formats, timing, task types, repeat counts and assessment structure | Use only as a format/reference source where permitted. Do not copy questions, audio, scripts, images, or protected test content |
| FrequencyWords | https://github.com/hermitdave/FrequencyWords | Spoken/subtitle frequency ranks | CC BY-SA 4.0 for content per its repository; underlying OpenSubtitles data terms still require review |
| Leipzig Corpora Collection | https://wortschatz.uni-leipzig.de/ | Written frequency and distribution labels | Reference page cites CC BY for its chosen news dataset; verify corpus edition, language, and terms before using |
| MERLIN learner corpus | https://www.merlin-platform.eu/ | Learner error examples and corrections | CC BY-SA 4.0 as stated by reference page; check exact data release and user privacy/consent scope |
| Klexikon | https://klexikon.zum.de/ | Beginner/intermediate reading passages | CC BY-SA 4.0 as stated by reference page; keep source page/author and licence |
| MiniKlexikon | https://miniklexikon.zum.de/ | A2/simple-language passages | CC BY-SA 4.0 as stated by reference page |
| Hurraki | https://hurraki.de/ | A2/simple-language passages | CC BY-SA 3.0 DE as stated by reference page; do not mislabel as CC BY-SA 4.0 |
| Wikimedia Commons | https://commons.wikimedia.org/ | Individual pronunciation recordings | Every audio file has its own licence and creator; link or stream only after per-file review |
| Minddory | https://minddory.com/ | Reference page identifies it as the starting word list | The German attribution page lists no licence for this source. Do not re-use its list unless its owner and redistribution terms are verified |
| OPUS / OpenSubtitles v2024 | https://opus.nlpl.eu/OpenSubtitles-v2024.php | Potential corpus research only | The reference page says the corpus is based on 65.7m German-English pairs but notes OPUS does not own the underlying texts. Exclude from redistribution unless underlying rights and terms are explicitly cleared |

### 5.4 Spanish sources

| Source | URL | Proposed use | Licence / important conditions |
|---|---|---|---|
| Spanish Atlas attribution | https://spanishatlas.com/attribution/ | Research reference and source verification | Not permission to copy its proprietary lesson copy, question banks, or interface |
| Kaikki Spanish / Wiktextract | https://kaikki.org/dictionary/Spanish/ and https://github.com/tatuylonen/wiktextract | Words, parts of speech, meanings, gender, plurals, feminine forms, IPA for Spain/Latin America, synonyms/antonyms, and verb tables including `vos` | CC BY-SA 4.0 as stated by reference page |
| Tatoeba | https://tatoeba.org/en/downloads | Example sentences, English translations, corpus usage counts | CC BY 2.0 FR, with some CC0 records. Preserve source IDs and item-level credits |
| Lingua Libre / Wikimedia Commons | https://lingualibre.org/ and https://commons.wikimedia.org/ | Word recordings by native speakers | Per-file licences; reference page lists CC BY-SA 4.0, CC BY 4.0, or CC0 for its Spanish recordings. Verify every file |
| wordfreq | https://github.com/rspeer/wordfreq | General-text frequency | CC BY-SA 4.0 for content per reference page; verify current version |
| FrequencyWords | https://github.com/hermitdave/FrequencyWords | Film/subtitle frequency ranks | CC BY-SA 4.0 for content; verify current corpus version |
| Instituto Cervantes Plan Curricular | https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/ | CEFR level reference for listed vocabulary/grammar | The reference site uses it for levels only, not republishing. Treat it as a curriculum reference, not an extractable data dump |
| African Storybook / Global ASP | https://github.com/global-asp/global-asp and https://africanstorybook.org/ | Selected Spanish stories and translations | Individual stories may be CC BY 3.0 or CC BY 4.0. Credit original author, translator, source English, and exact file/source record |
| Spanish Wikipedia | https://es.wikipedia.org/ | Selected reading excerpts | CC BY-SA 4.0; preserve exact revision, author/contributor history and source URL |
| Immersion video publishers | Link to the original channel/video on each lesson page | Listening and subtitle practice | Video/caption rights remain with publishers. Embed or link only under platform/publisher terms; do not copy captions or video files without permission |

### 5.5 French sources

| Source | URL | Proposed use | Licence / important conditions |
|---|---|---|---|
| French Atlas attribution | https://frenchatlas.com/attribution/ | Research reference and source verification | Not permission to copy its proprietary material |
| Kaikki French / Wiktextract | https://kaikki.org/dictionary/French/ and https://github.com/tatuylonen/wiktextract | Word forms, meanings, gender, plurals, feminine forms, bel/nouvel, aspirated h, IPA including Quebec variants, synonyms/antonyms, verb tables/auxiliaries | CC BY-SA 4.0 as stated by reference page |
| French Wiktionary | https://fr.wiktionary.org/ | Supplementary lexical distinctions such as aspirated h | CC BY-SA 4.0 as stated by reference page; credit specific pages/data |
| Tatoeba | https://tatoeba.org/en/downloads | Example sentences, translations, usage counts | CC BY 2.0 FR, with some CC0 records. Preserve individual attribution |
| Lingua Libre / Wikimedia Commons | https://lingualibre.org/ and https://commons.wikimedia.org/ | Word audio recordings | Per-file licence; reference page lists CC BY-SA 4.0, CC BY-SA 3.0, CC BY 4.0, or CC0 for its French recordings |
| wordfreq | https://github.com/rspeer/wordfreq | General-text frequency | CC BY-SA 4.0 for content per reference page |
| FrequencyWords | https://github.com/hermitdave/FrequencyWords | Film/subtitle frequency | CC BY-SA 4.0 for content per reference page |
| Lexique 3.83 | https://www.lexique.org/ | Book frequency and written syllable data | CC BY-SA 4.0 as stated by reference page; verify the precise release and file licence |
| Eaquals / CIEP CEFR inventory (2015) | https://www.eaquals.org/resources/inventaire-des-contenus-cles-aux-niveaux-du-cecr/ | Map grammar points to CEFR levels | Used for level reference only; do not republish the inventory. Check publication/version before use |
| African Storybook / Global ASP | https://github.com/global-asp/global-asp and https://africanstorybook.org/ | Selected French reading texts/translations | Individual works may be CC BY 3.0 or CC BY 4.0; preserve authors, translators, source English, and exact source record |
| French Wikipedia | https://fr.wikipedia.org/ | Selected reading excerpts | CC BY-SA 4.0; preserve exact revision and contributor history |
| Immersion video publishers | Link to original publisher/channel/video | Listening and immersion | Video and native caption rights remain with publishers; link/embed only under their terms |

### 5.6 Italian sources

| Source | URL | Proposed use | Licence / important conditions |
|---|---|---|---|
| Italian Fluent attribution | https://italianfluent.com/attribution/ | Research reference and source verification | Not permission to copy site-generated material |
| Kaikki Italian / Wiktextract | https://kaikki.org/dictionary/Italian/ and https://github.com/tatuylonen/wiktextract | Words, part of speech, meanings, gender, definite/indefinite articles, plural patterns, feminine forms, pre-noun forms, stressed spelling, IPA, synonyms/antonyms, verb tables/auxiliaries | CC BY-SA 4.0 as stated by reference page |
| Tatoeba | https://tatoeba.org/en/downloads | Example sentences, English translations, usage counts | CC BY 2.0 FR, with some CC0 records. Preserve IDs and credits |
| Lingua Libre / Wikimedia Commons | https://lingualibre.org/ and https://commons.wikimedia.org/ | Word recordings | Per-file licences; reference page lists CC BY-SA 4.0, CC BY-SA 3.0, CC BY 4.0, or CC0 for its Italian recordings |
| wordfreq | https://github.com/rspeer/wordfreq | General-text frequency | CC BY-SA 4.0 for content per reference page |
| FrequencyWords | https://github.com/hermitdave/FrequencyWords | Film/subtitle frequency | CC BY-SA 4.0 for content per reference page |
| Profilo della lingua italiana | https://www.unistrapg.it/profilo_lingua_italiana/ | CEFR grammar-level reference A1–B2 | Level reference only; do not republish source prose or tables without permission |
| CILS guidelines | https://cils.unistrasi.it/ | CILS level/exam reference, especially advanced levels | Level/format reference only; no copying protected exam questions |
| UD Italian MarkIT | https://universaldependencies.org/treebanks/it_markit/ | Sentence analysis, morphology, syntax, POS, and linguistic examples | CC BY 4.0 as indicated on the current UD page; preserve author and treebank attribution |
| UD Italian PUD | https://universaldependencies.org/treebanks/it_pud/ | Parsed Italian examples/sentence analysis | Check the exact treebank page and licence before use; do not assume every UD treebank uses the same licence |
| UD Italian TWITTIRO | https://universaldependencies.org/treebanks/it_twittiro/ | Parsed Italian examples/sentence analysis | Check the exact treebank page and licence before use; do not assume every UD treebank uses the same licence |
| African Storybook / Global ASP | https://github.com/global-asp/global-asp and https://africanstorybook.org/ | Selected Italian reading texts/translations where published and licensed | Check each text and translation's individual licence, author, translator and source record |
| Italian Wikipedia | https://it.wikipedia.org/ | Selected reading excerpts | CC BY-SA 4.0; preserve exact revision and contributor history |
| Immersion video publishers | Link to original channel/video | Listening/immersion | Publisher's video and captions remain protected unless permission says otherwise |

### 5.7 Common supplementary resource families

These can support several languages but must still be checked independently for each data release and language:
- Tatoeba: https://tatoeba.org/en/downloads
- Kaikki machine-readable dictionaries: https://kaikki.org/
- Wiktextract: https://github.com/tatuylonen/wiktextract
- wordfreq: https://github.com/rspeer/wordfreq
- FrequencyWords: https://github.com/hermitdave/FrequencyWords
- Lingua Libre: https://lingualibre.org/
- Wikimedia Commons: https://commons.wikimedia.org/
- African Storybook / Global ASP: https://africanstorybook.org/ and https://github.com/global-asp/global-asp
- Unicode Unihan: https://unicode.org/charts/unihan.html

---

## 6. Data and licensing rules — mandatory

Treat this section as a hard requirement. A source appearing on a competitor's credits page does not automatically give Lingua Atlas permission to reuse the competitor's compiled files or their transformations. Go to the upstream source and verify the terms of the exact data file or media item.

### 6.1 Never scrape the reference websites as a substitute for source data

- Do not scrape their dictionaries, compiled level lists, paid member features, questions, mock exams, generated prose, reading translations, videos, captions, images, audio, or internal APIs.
- Use the credited upstream datasets directly where reuse is permitted.
- Use the reference sites only to discover useful datasets, study workflows, and the kinds of features learners value.
- If an upstream file is not available or its licence is unclear, leave it out and provide a link/reference instead.

### 6.2 Maintain strict provenance

Every dataset and imported record should preserve as many of these fields as apply:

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

Do not discard a source ID because a record was transformed. If the source does not supply a field, omit it rather than invent it.

### 6.3 Keep licences separate

- Keep code, original lessons, imported dictionaries, corpora, images, fonts, audio, and stroke graphics in separately identifiable bundles.
- CC BY requires attribution. CC BY-SA requires attribution and ShareAlike for adaptations covered by the licence. Do not label ShareAlike datasets as MIT or proprietary.
- CC0 data may be used under its terms, but retain provenance anyway.
- Public-domain claims require item-level verification.
- Non-commercial licences are not compatible with a project intended for unrestricted commercial reuse. Exclude them unless the project scope is deliberately changed and legal review confirms the plan.
- No-derivatives material cannot be adapted. Do not translate, modify, excerpt, or transform it unless a permitted use or separate permission applies.
- GPL/LGPL and other software/data licences must be reviewed on their own terms; do not merge them casually into a CC dataset.
- For audio/media, verify the file page and licence, not only the hosting website.
- For Wikipedia and similar revision-based sources, retain page title, revision ID, contributors/history link, licence, and access date.
- Keep a licence manifest with each imported pack and provide required licence texts/notices in the repository.

### 6.4 Do not copy examination content

- Do not copy commercial, official, or protected JLPT, HSK, Goethe, DELE, DELF/DALF, CILS, or CELI question banks, answer keys, audio recordings, images, transcripts, or past examination PDFs unless an explicit licence/permission allows redistribution.
- Public exam format descriptions, timing, skill categories, and published assessment structures may be used as references only where their terms permit.
- Create original practice questions inspired by general task types, not by rewriting a protected question.
- Link to the official examination provider for copyrighted materials that must be obtained there.
- Mark every original mock exam as unofficial practice.

### 6.5 AI-generated material must be labelled

Every generated item should identify:
- `ai_assisted: true/false`.
- Model/provider when disclosure is relevant and known.
- Date generated.
- Whether a human language teacher reviewed it.
- Whether the content is original or derived from licensed/open input.
- Licence for the generated text, if any, separately from source-data licences.

Do not say a lesson is teacher-reviewed if it was only checked by another AI system. AI self-checks do not equal qualified teacher review.

### 6.6 Source transparency in the UI

Every word, sentence, audio clip, reading passage, grammar note, question, image, font, and stroke diagram should be traceable to its source or marked as original/generated. The UI must show attribution in context and a complete central source register.

---

## 7. Data acquisition and import architecture

The data ecosystem is intentionally multi-source. Build a separate adapter/importer for each source rather than one giant importer that assumes all sources use the same schema.

### Required pipeline

1. **Source registry:** `data/sources.json` with provider, source URL, terms, licence, language(s), data type, source version, use permissions, and review status.
2. **Raw data:** `data/raw/` for downloaded dumps; ignored by Git by default.
3. **Importers:** reproducible scripts for each approved source.
4. **Normalisation:** per-language normalisers preserving source data and language-specific fields.
5. **De-duplication:** stable IDs, canonical lemmas, variant management, duplicate detection, and source-record preservation.
6. **Level mapping:** independent framework mappings with method, confidence, and source.
7. **Validation:** schema, attribution, language tags, valid references, licence presence, duplicate IDs, malformed text, and encoding checks.
8. **Generated packs:** `data/generated/{language}/...`, split into reasonably sized chunks.
9. **Indexing:** full-text and prefix indexes by language and script.
10. **Reporting:** produce import reports with record counts, exclusions, warnings, source versions, licence summary, and known gaps.

### Suggested repository structure

```text
lingua-atlas/
  index.html
  package.json
  vite.config.ts
  README.md
  LICENSE
  PRIVACY.md
  ATTRIBUTION.md
  DATA_POLICY.md
  RESEARCH_NOTES.md
  MASTER_PROMPT.md
  public/
    favicon.svg
    manifest.webmanifest
    robots.txt
    data/
      sources.json
      catalog.json
      generated/
        ja/
        zh/
        de/
        es/
        fr/
        it/
  src/
    app/
    components/
    features/
      dashboard/
      vocabulary/
      flashcards/
      grammar/
      reading/
      listening/
      speaking/
      writing/
      exams/
      tutor/
      progress/
      sources/
    languages/
      ja/
      zh/
      de/
      es/
      fr/
      it/
    data/
    services/
    styles/
    utils/
  scripts/
    download_sources.py
    import_jmdict.py
    import_kanjidic2.py
    import_kanjivg.py
    import_strokesvg.py
    import_cedict.py
    import_kaikki.py
    import_tatoeba.py
    import_lingualibre.py
    import_frequency.py
    import_reading_sources.py
    validate_data.py
    build_search_index.py
  data-build/
    raw/                 # gitignored
    processed/
    reports/
  tests/
  .github/
    workflows/
      pages.yml
```

Adapt this structure to the actual framework chosen, but preserve the separation of app code, source registry, raw data, processed packs, and licence records.

### Data size and GitHub constraints

- Do not commit multi-gigabyte dumps or huge raw corpora into the main Git repository.
- Keep raw downloads outside Git and document exact download commands.
- Split app data into compressed, versioned, language-specific packs.
- Use GitHub Releases or suitable static object storage for large generated packs if necessary; check current file-size and bandwidth limits before choosing.
- GitHub Pages must only host the static frontend and safely distributable static data.
- Do not put private API keys or private learner data in static assets.
- Show a progress state and retry option while loading larger data packs.
- Cache approved packs in IndexedDB/Cache Storage where possible.
- Allow the core starter experience to work when large data packs fail to load.

### Level assignment and quality

Never assign a formal level merely because a source has a frequency rank. Use one or more transparent methods:
- Official/public framework mapping where legally usable as a reference.
- A clearly documented crosswalk from a recognised syllabus.
- Frequency-based estimates with confidence metadata.
- Human curriculum review.

The UI must distinguish `officially listed`, `curriculum-mapped`, `frequency-estimated`, and `ungraded`. Do not make a level look official when it is an estimate.

---

## 8. Technical architecture and implementation requirements

### Recommended approach

Use a maintainable modern front end such as **React + TypeScript + Vite** (or an equally suitable framework if there is a strong technical reason). Use a responsive component system with accessible semantic HTML. Keep the architecture simple enough for a solo developer to maintain.

A plain static HTML/CSS/JavaScript build is acceptable only if it can support the requested navigation, search, state management, data loading, tests, and maintainability without becoming a single unmanageable file.

### Required technical behaviour

- GitHub Pages-compatible build and base-path configuration.
- Responsive layout for desktop, tablet, and phone.
- Accessible keyboard navigation, focus states, labels, contrast, and screen-reader announcements.
- Functional client-side routing compatible with GitHub Pages (hash routing or correctly configured fallback).
- Fast search by target script and support-language meaning.
- Lazy loading of larger language datasets and media.
- IndexedDB/local storage for learner profile, progress, flashcards, settings, notes, and offline queue.
- Export/import backup for learner data.
- Robust handling of missing datasets, offline mode, broken media links, and malformed source entries.
- No external tracker by default. No collection of personal data without informed consent.
- No API secrets in frontend source.
- Error handling and useful empty/loading/error states.
- Automated unit, integration, and data validation checks.

### Search and data models

Use language-aware data structures. Do not flatten every writing system into one `romanized` string. Preserve:
- Original script.
- Simplified/traditional or orthographic variants.
- Kana, furigana, pinyin, Zhuyin, IPA, or other transcription systems as needed.
- Lemma and inflected forms.
- Sense-level definitions.
- POS and grammatical features.
- Language variants/dialect/region.
- Frequency source/rank.
- Level mapping and confidence.
- Sentence alignment and source IDs.
- Media file metadata and licence.

### AI tutor architecture

- Version 1: prompt builder with templates and saved learner context.
- Later version: separate serverless/backend endpoint.
- API secrets only in server-side environment variables/secrets.
- Apply rate limits, cost controls, abuse prevention, and error handling.
- Obtain user consent before sending progress, writing, or microphone transcripts to an external model.
- Allow users to delete/reset local progress.
- Do not send full personal history if a compact relevant summary will do.

### Offline and PWA behaviour

- Basic browsing, flashcards, progress, and saved lessons should work offline after data is cached.
- Clearly identify resources requiring internet (external audio, video, large datasets, AI endpoints).
- Provide an optional installable PWA only after core functionality is stable.

---

## 9. Visual and interaction design direction

Create a polished, calm, premium-feeling learning workspace. Do not imitate the exact look of any reference website.

Design qualities:
- Friendly but not childish.
- Modern editorial typography.
- Strong hierarchy and clear language labels.
- Generous spacing and readable line lengths.
- Subtle visual cues by language while maintaining a unified Lingua Atlas identity.
- Excellent readability for CJK scripts and European diacritics.
- Support light and dark themes.
- Motion should be purposeful and respect reduced-motion preferences.
- Use clear progress visualisation, but avoid guilt-inducing streak mechanics.

### Suggested navigation

- Home / Dashboard
- My Languages
- Vocabulary
- Flashcards
- Grammar
- Characters & Pronunciation
- Reading
- Listening / Immersion
- Speaking
- Writing
- Practice Tests
- Exam Centre
- Personal Tutor
- Progress
- Sources & Licences
- Settings

On narrow screens, use a compact navigation drawer or bottom navigation. Keep current language and level visible throughout study pages.

---

## 10. Personal learning intelligence

Implement a transparent learner model based on actions the user takes:
- Known / learning / difficult / suspended vocabulary.
- Review due date and retention history.
- Grammar points understood / uncertain / needs review.
- Quiz accuracy and repeated error types.
- Reading words known and unknown.
- Listening task completion and learner self-rating.
- Speaking/writing task completion and saved feedback.
- Study time and stated goals.

Use this data to:
1. Select a small number of new items.
2. Schedule due reviews.
3. Detect recurring mistakes.
4. Recommend a weak-area drill.
5. Balance receptive and productive skills.
6. Increase difficulty gradually.
7. Avoid showing the same mastered content unnecessarily.
8. Explain why a lesson was recommended.

Do not infer sensitive personal traits. Do not sell/share learner records. Make reset/export available.

---

## 11. Quality assurance and acceptance criteria

The first release is not complete until all checks below pass or the remaining items are explicitly listed as known gaps.

### Functional acceptance
- A new user can open the website without registering.
- The user can select any of the six languages and see the correct level framework.
- Switching languages does not mix vocabulary, progress, or level tags.
- Search works with target script and support-language meanings.
- Vocabulary detail pages show useful metadata and provenance.
- Flashcards work and schedule reviews persist after reload.
- Grammar pages include examples and an actual exercise.
- Morphology/verb tools show correct language-specific forms for a tested sample.
- Reading supports word lookup and comprehension questions.
- Listening pages distinguish external licensed audio, publisher media, and synthetic speech.
- Speaking/writing exercises work in typed mode even if browser microphone features are unavailable.
- Quizzes score answers and explain errors.
- Study plan and dashboard update after study activity.
- Data-source and licence pages are reachable and accurate.
- Local progress can be exported and imported.

### Data acceptance
- Every imported dataset has a source registry entry.
- Every redistributed dataset has a licence notice.
- Every restricted/uncertain asset is excluded or linked only.
- Every audio file has per-file attribution/licence where needed.
- No record loses its source ID during processing.
- No official examination question is bundled without redistribution permission.
- Level tags include method/confidence and are not falsely represented as official.
- Import reports give record counts and warnings.

### Technical acceptance
- `npm install` and documented run/build commands work.
- Production build completes without errors.
- GitHub Pages deployment succeeds under a repository subpath.
- No missing assets or console-breaking errors in a browser test.
- Mobile layout is tested.
- Accessibility checks cover keyboard, focus, labels, and contrast.
- JSON/schema/attribution tests pass.
- A synthetic data-import test verifies source IDs and licence metadata are preserved.
- Search and data loading remain usable when a large pack is unavailable.

### Honest release notes
At the end, provide:
- What is genuinely implemented.
- Which language datasets are fully imported.
- Which datasets are only documented, linked, or partially loaded.
- Number of records by source and language.
- Current licence overview.
- What was tested and what could not be tested.
- Known limitations and next steps.

Never use fake dataset counts or placeholder statistics as if they were live values.

---

## 12. Development phases — work in this order

### Phase 1 — inspect, audit, and design
- Revisit all six main sites and all six credits pages.
- Produce `REFERENCE_RESEARCH.md` with a feature comparison by language.
- Produce `ATTRIBUTION.md` and `data/sources.json` with direct upstream URLs and licence status.
- Verify exact licences from upstream sources, not only the competitor's attribution page.
- Create a source-by-source import priority list and identify excluded datasets.
- Make a concise design system and route map.

### Phase 2 — functional six-language core
- Build app shell, onboarding, dashboard, language switcher, and level selector.
- Implement shared vocabulary, flashcards, grammar, reading, quiz, study plan, progress, and credits modules.
- Implement different metadata and display components per language.
- Add a small, clearly labelled starter pack for all six languages.
- Ensure starter content is useful and not just repeated placeholders.

### Phase 3 — data ingestion
- Implement source adapters one by one.
- Start with structured, clearly licensed sources.
- Add automated licence/provenance validation.
- Build compact language-specific data packs.
- Report exact source and record counts.
- Keep very large or restricted data outside GitHub Pages.

### Phase 4 — language-specific depth
- Add Japanese kana/kanji stroke tools and N2-first content depth.
- Add Mandarin tones, measure words, HSK versioning, and Hanzi writing.
- Add German article/case/declension and Goethe skill sections.
- Add Spanish regional variants and verb paradigms.
- Add French pronunciation/Quebec options and conjugation.
- Add Italian stress, articles, auxiliaries, verb paradigms, and CILS paths.

### Phase 5 — personal teacher and advanced practice
- Build prompt-based tutor first.
- Add lesson generation and learner-error tracking.
- Build original practice and timed mock structures per exam.
- Integrate secure AI backend only if explicitly configured.
- Add privacy controls and consent flows.

### Phase 6 — final QA and GitHub publication
- Run tests, production build, browser test, mobile test, and accessibility review.
- Update README, source credits, licence notices, and deployment workflow.
- Test GitHub Pages under a repository path.
- Produce ZIP release and step-by-step deployment instructions.
- Do not publish automatically to a user's account unless authorised access is available and the user explicitly requests publishing.

---

## 13. Required deliverables

Provide all of the following in the repository:

1. Working Lingua Atlas website.
2. `README.md` with local setup and GitHub Pages deployment.
3. `MASTER_PROMPT.md` containing this product brief.
4. `REFERENCE_RESEARCH.md` with the six-site feature comparison and research date.
5. `ATTRIBUTION.md` with source, fields used, exact licence, and attribution requirements.
6. `DATA_POLICY.md` explaining inclusion/exclusion rules and AI-generated content labels.
7. `data/sources.json` with machine-readable source metadata.
8. Per-language starter packs and a defined data schema.
9. Reproducible import scripts for every integrated upstream dataset.
10. Validation scripts/tests for schema, provenance, licence, duplicate IDs, and record counts.
11. GitHub Pages workflow/configuration.
12. A ZIP of the complete GitHub-ready repository.
13. A release summary that accurately distinguishes implemented features from planned work.

---

## 14. Final instruction to the builder

Build Lingua Atlas as a serious long-term learning product. Make the common experience coherent, but respect the fact that Japanese, Mandarin, German, Spanish, French, and Italian have different scripts, grammatical systems, sound systems, regional varieties, and examination structures.

Use multiple data sources for every language wherever useful and legally possible. A dictionary alone is not enough. Combine dictionary data, grammar and morphology data, sentence corpora, frequency information, pronunciation/audio, writing-system data, and licensed reading resources. Prefer original, carefully labelled explanations and exercises over copied competitor content.

Be rigorous about licensing and source attribution. Be transparent about incomplete datasets. Keep the learner's data private. Make every button work. Make the core app useful without an AI API. Then make the personal teacher increasingly intelligent by using the learner's goals, progress, and mistakes.

**The end result should feel like one complete personal language teacher for six languages — not a directory of links, not a static mock-up, and not six cloned websites.**

---

## 15. Research references and verification log

The following primary pages were revisited for this prompt on 15 December 2026. The page content and licensing statements can change; re-check them before every data release.

### Reference products
- Practice JLPT: https://practicejlpt.com/
- Practice JLPT credits: https://practicejlpt.com/credits/
- Mandarin Fluent: https://mandarinfluent.com/
- Mandarin Fluent attribution: https://mandarinfluent.com/attribution/
- German Fluent: https://germanfluent.com/
- German Fluent attribution: https://germanfluent.com/attribution/
- Spanish Atlas: https://spanishatlas.com/
- Spanish Atlas attribution: https://spanishatlas.com/attribution/
- French Atlas: https://frenchatlas.com/
- French Atlas attribution: https://frenchatlas.com/attribution/
- Italian Fluent: https://italianfluent.com/
- Italian Fluent attribution: https://italianfluent.com/attribution/

### Official examination and proficiency-framework references
- JLPT official website: https://www.jlpt.jp/e/
- HSK / Chinese Test official portal: https://www.chinesetest.cn/
- Goethe-Institut examinations: https://www.goethe.de/en/spr/kup/prf.html
- DELE official information (Instituto Cervantes): https://examenes.cervantes.es/en/dele
- DELF/DALF official information (France Éducation international): https://www.france-education-international.fr/diplome/delf-tout-public?langue=fr
- CILS: https://cils.unistrasi.it/
- CELI: https://cvcl.unistrapg.it/
- Council of Europe CEFR: https://www.coe.int/en/web/common-european-framework-reference-languages

### High-value upstream data resources
- JMdict: https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project
- KANJIDIC2: https://www.edrdg.org/wiki/index.php/KANJIDIC_Project
- KanjiVG: https://kanjivg.tagaini.net/
- strokesvg: https://github.com/zhengkyl/strokesvg
- Aozora Bunko: https://www.aozora.gr.jp/
- Tatoeba downloads: https://tatoeba.org/en/downloads
- CC-CEDICT: https://cc-cedict.org/editor/editor.php?handler=Download
- Kaikki dictionaries: https://kaikki.org/dictionary/
- Wiktextract: https://github.com/tatuylonen/wiktextract
- Unicode Unihan: https://unicode.org/charts/unihan.html
- Lingua Libre: https://lingualibre.org/
- Wikimedia Commons: https://commons.wikimedia.org/
- Complete HSK Vocabulary: https://github.com/drkameleon/complete-hsk-vocabulary
- HSK 3.0 repository: https://github.com/krmanik/HSK-3.0
- wordfreq: https://github.com/rspeer/wordfreq
- FrequencyWords: https://github.com/hermitdave/FrequencyWords
- Make Me a Hanzi: https://github.com/skishore/makemeahanzi
- African Storybook: https://africanstorybook.org/
- Global ASP repository: https://github.com/global-asp/global-asp
- German Goethe-Institut: https://www.goethe.de/
- Leipzig Corpora: https://wortschatz.uni-leipzig.de/
- MERLIN learner corpus: https://www.merlin-platform.eu/
- Klexikon: https://klexikon.zum.de/
- MiniKlexikon: https://miniklexikon.zum.de/
- Hurraki: https://hurraki.de/
- OPUS OpenSubtitles v2024: https://opus.nlpl.eu/OpenSubtitles-v2024.php
- Instituto Cervantes Plan Curricular: https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/
- Lexique 3.83: https://www.lexique.org/
- Eaquals/CIEP CEFR inventory: https://www.eaquals.org/resources/inventaire-des-contenus-cles-aux-niveaux-du-cecr/
- Profilo della lingua italiana: https://www.unistrapg.it/profilo_lingua_italiana/
- CILS: https://cils.unistrasi.it/
- Universal Dependencies Italian MarkIT: https://universaldependencies.org/treebanks/it_markit/
- Universal Dependencies Italian PUD: https://universaldependencies.org/treebanks/it_pud/
- Universal Dependencies Italian TWITTIRO: https://universaldependencies.org/treebanks/it_twittiro/

**Verification caution:** This register captures the data sources and licence descriptions visible on the six reference attribution pages at the research date. It is not a legal opinion and does not replace checking the current upstream licence, release, file, record, speaker, author, and redistribution terms.
