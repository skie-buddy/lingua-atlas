/* ============================================================================
   Sachin Language World — Lingua Atlas v1
   Plain static app: hash routing, no build step, no external requests except
   same-origin JSON packs under data/. All learner state lives in localStorage.

   Data loaded at runtime (relative paths, GitHub-Pages safe):
     data/packs/{ja,zh,de,es,fr,it}.json   starter curriculum packs
     data/sources.json                      source/licence register
     data/imported/{lang}.json              imported dictionary (lazy, see below)
     data/imported/kanji.json               KANJIDIC2-derived kanji (lazy)
     data/imported/examples-{lang}.json     Tatoeba examples (lazy, optional)
   Every fetch degrades gracefully: a missing pack shows a clear error state,
   never a crash, and the rest of the app keeps working.

   Spaced repetition: SM-2 (Wozniak, 1990) — see sm2Grade() for the exact
   algorithm and the two documented adaptations for Again/Hard.
   ============================================================================ */
'use strict';

/* ---------------- Language configuration ---------------- */
const LANGS = {
  ja: { code:'ja', name:'Japanese',        native:'日本語',   framework:'JLPT', levels:['N5','N4','N3','N2','N1'], exam:'JLPT-style practice (unofficial)', tts:'ja-JP', script:'Hiragana · Katakana · Kanji', blurb:'Kana, kanji, particles and polite, precise expression — from first greetings to N1 reading.' },
  zh: { code:'zh', name:'Mandarin Chinese',native:'中文',     framework:'HSK',  levels:['HSK1','HSK2','HSK3','HSK4','HSK5','HSK6','HSK7','HSK8','HSK9'], exam:'HSK-style practice (unofficial)', tts:'zh-CN', script:'Simplified characters · Pinyin · Tones', blurb:'Characters, pinyin, tones and classifiers — the full HSK 1–9 ladder in one place.' },
  de: { code:'de', name:'German',          native:'Deutsch',  framework:'CEFR', levels:['A1','A2','B1','B2','C1','C2'], exam:'Goethe-style practice (unofficial)', tts:'de-DE', script:'Latin alphabet · Umlauts · ß', blurb:'Articles, cases and compound words, organised by CEFR level from A1 to C2.' },
  es: { code:'es', name:'Spanish',         native:'Español',  framework:'CEFR', levels:['A1','A2','B1','B2','C1','C2'], exam:'DELE-style practice (unofficial)', tts:'es-ES', script:'Latin alphabet · Accents · ñ', blurb:'Ser and estar, subjunctive and regional variety — Spain and Latin America both noted.' },
  fr: { code:'fr', name:'French',          native:'Français', framework:'CEFR', levels:['A1','A2','B1','B2','C1','C2'], exam:'DELF/DALF-style practice (unofficial)', tts:'fr-FR', script:'Latin alphabet · Accents · Liaison', blurb:'Gender, liaison, nasal vowels and elegant sentence-building, A1 to C2.' },
  it: { code:'it', name:'Italian',         native:'Italiano', framework:'CEFR', levels:['A1','A2','B1','B2','C1','C2'], exam:'CILS/CELI-style practice (unofficial)', tts:'it-IT', script:'Latin alphabet · Double consonants', blurb:'Articles, plurals, avere/essere and musical pronunciation, A1 to C2.' }
};
const LANG_CODES = Object.keys(LANGS);
const FOCUS_AREAS = ['vocabulary','grammar','reading','listening','speaking','writing','characters','exam practice'];
const MINUTE_CHOICES = [5,10,15,20,30,45,60];

/* ---------------- localStorage state ----------------
   Keys: la_profile, la_srs, la_vocab_state, la_mistakes, la_activity,
         la_settings, la_drafts.  Nothing ever leaves the browser. */
const store = {
  get(key, fallback){
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch(e){ return fallback; }
  },
  set(key, value){
    try { localStorage.setItem(key, JSON.stringify(value)); } catch(e){ /* storage full/blocked: app still runs in-memory */ }
  },
  remove(key){ try { localStorage.removeItem(key); } catch(e){} }
};
function defaultProfile(){
  return {
    targets:['ja'], active:'ja',
    levels:{ ja:'N2', zh:'HSK3', de:'A2', es:'A2', fr:'A2', it:'A2' },
    minutes:20, focus:['vocabulary','grammar','reading'],
    newPerDay:10, maxReviews:50, onboarded:false
  };
}
let profile  = Object.assign(defaultProfile(), store.get('la_profile', {}));
profile.levels = Object.assign(defaultProfile().levels, profile.levels || {});
if (!LANGS[profile.active]) profile.active = 'ja';
let settings = Object.assign({ theme: document.documentElement.dataset.theme || 'light' }, store.get('la_settings', {}));
let srs         = store.get('la_srs', { cards:{} });            // {cards:{id:card}}
let vocabState  = store.get('la_vocab_state', {});              // {id:{saved,learned,difficult,note,lang}}
let mistakes    = store.get('la_mistakes', []);                 // [{date,lang,skill,topic,question,chosen,correct}]
let activity    = store.get('la_activity', []);                 // [{date,type,language,detail,score}]
let drafts      = store.get('la_drafts', {});                   // {key:{text,checks,updated,completed,...}}
if (!srs.cards) srs = { cards:{} };

const saveProfile  = () => store.set('la_profile', profile);
const saveSettings = () => store.set('la_settings', settings);
const saveSrs      = () => store.set('la_srs', srs);
const saveVocab    = () => store.set('la_vocab_state', vocabState);
const saveMistakes = () => store.set('la_mistakes', mistakes);
const saveActivity = () => store.set('la_activity', activity);
const saveDrafts   = () => store.set('la_drafts', drafts);

function logActivity(type, detail, score){
  activity.push({ date:new Date().toISOString(), type, language:profile.active, detail:detail||'', score:(score===undefined?null:score) });
  if (activity.length > 2000) activity = activity.slice(-2000);
  saveActivity();
}
function recordMistake(skill, topic, question, chosen, correct){
  mistakes.push({ date:new Date().toISOString(), lang:profile.active, skill, topic:topic||skill, question:String(question||''), chosen:String(chosen||''), correct:String(correct||'') });
  if (mistakes.length > 500) mistakes = mistakes.slice(-500);
  saveMistakes();
}

/* ---------------- Small utilities ---------------- */
const $  = (sel, root) => (root||document).querySelector(sel);
const $$ = (sel, root) => Array.from((root||document).querySelectorAll(sel));
function esc(v){
  return String(v==null?'':v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const shuffle = arr => { const a = arr.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const sample  = (arr,n) => shuffle(arr).slice(0,n);
const todayKey = (d) => { const x = d ? new Date(d) : new Date(); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
function levelIndex(lang, level){
  const levels = (packCache[lang] && packCache[lang].levels && packCache[lang].levels.length) ? packCache[lang].levels : LANGS[lang].levels;
  const norm = s => String(s||'').toUpperCase().replace(/\s+/g,'');
  let i = levels.findIndex(l => norm(l) === norm(level));
  if (i < 0) i = LANGS[lang].levels.findIndex(l => norm(l) === norm(level));
  return i;
}
function levelsFor(lang){
  const p = packCache[lang];
  return (p && Array.isArray(p.levels) && p.levels.length) ? p.levels : LANGS[lang].levels;
}
function activeLang(){ return LANGS[profile.active]; }
function activeLevel(){ return profile.levels[profile.active] || LANGS[profile.active].levels[0]; }
function download(filename, text){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type:'application/json'}));
  a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}
function speak(text, langCode){
  /* Browser speech synthesis — always labelled "Synthetic speech" in the UI. */
  if (!('speechSynthesis' in window)) { alert('Speech synthesis is not available in this browser.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text||''));
  u.lang = (LANGS[langCode] || activeLang()).tts;
  u.rate = 0.92;
  speechSynthesis.speak(u);
}
const ttsBtn = (text, langCode, label) =>
  `<button type="button" class="btn secondary small tts-btn" data-speak="${esc(text)}" data-speak-lang="${esc(langCode||profile.active)}" aria-label="Listen (synthetic speech): ${esc(label||text)}">▶ Synthetic speech</button>`;

/* ---------------- Data loading (starter packs + sources) ---------------- */
const packCache = {};        // code -> pack object | null (failed)
const packErrors = {};       // code -> error message
const packPromises = {};
function loadPack(code){
  if (packCache[code] !== undefined) return Promise.resolve(packCache[code]);
  if (packPromises[code]) return packPromises[code];
  packPromises[code] = fetch('data/packs/' + code + '.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(pack => { packCache[code] = normalisePack(code, pack); return packCache[code]; })
    .catch(err => { packCache[code] = null; packErrors[code] = err.message; return null; });
  return packPromises[code];
}
function normalisePack(code, pack){
  pack = pack || {};
  pack.language = pack.language || code;
  pack.name = pack.name || LANGS[code].name;
  pack.nativeName = pack.nativeName || LANGS[code].native;
  pack.framework = pack.framework || LANGS[code].framework;
  pack.levels = (Array.isArray(pack.levels) && pack.levels.length) ? pack.levels : LANGS[code].levels;
  pack.examName = pack.examName || LANGS[code].exam;
  ['vocab','grammar','readings','speaking','writing'].forEach(k => { if (!Array.isArray(pack[k])) pack[k] = []; });
  pack.characters = pack.characters || { title:'Characters', intro:'', groups:[], notes:[] };
  pack.pronunciation = pack.pronunciation || { title:'Pronunciation', points:[] };
  pack.exam = pack.exam || { title:'Practice exam', note:'', minutes:10, questions:[] };
  return pack;
}
let sourcesCache; let sourcesPromise;
function loadSources(){
  if (sourcesCache !== undefined) return Promise.resolve(sourcesCache);
  if (sourcesPromise) return sourcesPromise;
  sourcesPromise = fetch('data/sources.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => { sourcesCache = j; return j; })
    .catch(() => { sourcesCache = null; return null; });
  return sourcesPromise;
}
function packErrorHtml(code){
  const L = LANGS[code];
  return `<div class="notice error" role="alert"><strong>The ${esc(L.name)} starter pack could not be loaded</strong>
    (data/packs/${code}.json${packErrors[code] ? ' — ' + esc(packErrors[code]) : ''}).
    The pack may not have been published yet, or you may be offline / opening the file directly instead of through a web server.
    Everything else — your profile, flashcards already saved, progress — still works.
    <div class="btn-row"><button class="btn secondary small" data-retry-pack="${code}">Try again</button>
    <a class="btn secondary small" href="#/dashboard">Back to dashboard</a></div></div>`;
}

/* ---------------- Imported datasets (lazy-loaded) ----------------
   Imported dictionary packs can hold ~5k entries per language, so they are
   fetched ONLY when Vocabulary / Flashcards / a word page needs them, and
   only for the active language. Entries are compact arrays:
     [headword, reading, gloss, pos, rank, source_id, meta]
   We convert each to a vocab-shaped object once and pre-build a lowercase
   search string, so searching 5k entries stays instant. */
const importedCache = {};    // code -> {meta, entries:[vocabObj]} | null
const importedPromises = {};
function loadImported(code){
  if (importedCache[code] !== undefined) return Promise.resolve(importedCache[code]);
  if (importedPromises[code]) return importedPromises[code];
  importedPromises[code] = fetch('data/imported/' + code + '.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(raw => {
      const entries = (raw.entries || []).map(e => importedEntry(code, raw, e));
      importedCache[code] = { source:raw.source||'Imported dataset', license:raw.license||'', version:raw.version||'', imported_at:raw.imported_at||'', count:raw.count||entries.length, entries };
      return importedCache[code];
    })
    .catch(() => { importedCache[code] = null; return null; });
  return importedPromises[code];
}
function importedEntry(code, raw, e){
  const meta = (e && e[6]) || {};
  const headword = e[0] || '', reading = e[1] || '';
  const transcription = meta.romaji || meta.pinyin || meta.ipa || (code==='zh' ? reading : '');
  const obj = {
    id: 'imp-' + code + '-' + (e[5] != null && e[5] !== '' ? e[5] : (headword + '|' + reading)),
    headword, reading, transcription,
    gloss: e[2] || '', pos: e[3] || '', level:'', topic:'imported dictionary',
    rank: (typeof e[4] === 'number' ? e[4] : null), source_id: (e[5] != null ? String(e[5]) : ''),
    meta, example:null, imported:true,
    provenance:{ source_name:raw.source||'Imported dataset', license:raw.license||'', ai_assisted:false, human_reviewed:false, level_confidence:'ungraded' }
  };
  obj._search = [headword, reading, transcription, obj.gloss, obj.pos, meta.traditional||'', meta.article||'', meta.plural||'']
    .join(' ').toLowerCase();
  return obj;
}
let kanjiCache, kanjiPromise;
function loadKanji(){
  if (kanjiCache !== undefined) return Promise.resolve(kanjiCache);
  if (kanjiPromise) return kanjiPromise;
  kanjiPromise = fetch('data/imported/kanji.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(raw => {
      /* entries: [char, on, kun, meaning, strokes, grade, source_id] */
      const entries = (raw.entries || []).map(e => ({
        char:e[0]||'', on:e[1]||'', kun:e[2]||'', meaning:e[3]||'',
        strokes:e[4], grade:e[5], source_id:(e[6]!=null?String(e[6]):''),
        _search:[e[0],e[1],e[2],e[3]].join(' ').toLowerCase()
      }));
      kanjiCache = { source:raw.source||'KANJIDIC2', license:raw.license||'', count:raw.count||entries.length, entries };
      return kanjiCache;
    })
    .catch(() => { kanjiCache = null; return null; });
  return kanjiPromise;
}
const examplesCache = {}; const examplesPromises = {};
function loadExamples(code){
  if (examplesCache[code] !== undefined) return Promise.resolve(examplesCache[code]);
  if (examplesPromises[code]) return examplesPromises[code];
  examplesPromises[code] = fetch('data/imported/examples-' + code + '.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(raw => {
      /* entries: [sentenceId, target, english, licence] */
      examplesCache[code] = { source:raw.source||'Tatoeba', license:raw.license||'', count:raw.count||(raw.entries||[]).length,
        entries:(raw.entries||[]).map(e => ({ id:e[0], target:e[1]||'', en:e[2]||'', license:e[3]||raw.license||'' })) };
      return examplesCache[code];
    })
    .catch(() => { examplesCache[code] = null; return null; });
  return examplesPromises[code];
}
function findExamples(code, headword, cap){
  const pack = examplesCache[code];
  if (!pack || !headword) return [];
  const out = [];
  for (const ex of pack.entries){
    if (ex.target && ex.target.includes(headword)){ out.push(ex); if (out.length >= (cap||3)) break; }
  }
  return out;
}

/* ---------------- Provenance rendering ---------------- */
function provenanceHtml(prov, extra){
  if (!prov && !extra) return '';
  const p = prov || {};
  const rows = [];
  if (p.source_name) rows.push(['Source', p.source_name]);
  if (p.license) rows.push(['Licence', p.license]);
  if (extra && extra.source_id) rows.push(['Source ID', extra.source_id]);
  if (extra && extra.rank != null) rows.push(['Frequency rank', '#' + extra.rank]);
  if (p.level_confidence) rows.push(['Level confidence', p.level_confidence]);
  rows.push(['AI-assisted', p.ai_assisted ? 'yes — labelled as such' : 'no']);
  rows.push(['Human reviewed', p.human_reviewed ? 'yes' : 'not yet']);
  return `<div class="card" style="margin-top:1rem"><h3>Source &amp; provenance</h3>
    <table><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>
    <p class="small muted">Full register: <a href="#/sources">Sources &amp; licences</a>.</p></div>`;
}
function vocabMetaChips(v){
  const m = v.meta || {}; const chips = [];
  if (v.level) chips.push(v.level);
  if (v.pos) chips.push(v.pos);
  if (v.topic) chips.push(v.topic);
  if (m.article) chips.push('article: ' + m.article);
  if (m.gender) chips.push('gender: ' + m.gender);
  if (m.plural) chips.push('plural: ' + m.plural);
  if (m.classifier) chips.push('classifier: ' + m.classifier);
  if (m.traditional) chips.push('traditional: ' + m.traditional);
  if (m.feminine) chips.push('feminine: ' + m.feminine);
  if (m.common) chips.push('common word');
  if (v.imported) chips.push('imported dataset');
  return chips.map(c => `<span class="chip">${esc(c)}</span>`).join('');
}

/* ---------------- Spaced repetition: SM-2 ----------------
   Classic SM-2 (Piotr Woźniak, 1990):
     quality q:  Again=1, Hard=3, Good=4, Easy=5
     easiness factor EF starts at 2.5 and updates as
       EF' = EF + (0.1 − (5−q)·(0.08 + (5−q)·0.02)),  floored at 1.3
     intervals: 1st successful repetition → 1 day, 2nd → 6 days,
       thereafter previous interval × EF.
   Two documented adaptations (common in modern SM-2 apps):
     • Again (q<3) resets repetitions, counts a lapse, and re-queues the card
       in ~10 minutes instead of tomorrow, so it is seen again this session.
     • Hard keeps the SM-2 EF update but grows the interval by ×1.2 (min 1
       day) rather than the full EF multiplier, so shaky cards return sooner.
   State persists in la_srs across reloads; export/import is on the
   Flashcards and Progress pages. */
function sm2Grade(card, grade){
  const q = { again:1, hard:3, good:4, easy:5 }[grade];
  const now = Date.now();
  card.ef = Math.max(1.3, (card.ef || 2.5) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  if (q < 3){
    card.reps = 0; card.lapses = (card.lapses || 0) + 1; card.interval = 0;
    card.due = now + 10 * 60 * 1000;
  } else {
    card.reps = (card.reps || 0) + 1;
    if (card.reps === 1) card.interval = 1;
    else if (card.reps === 2) card.interval = 6;
    else if (grade === 'hard') card.interval = Math.max(1, Math.round((card.interval || 1) * 1.2));
    else card.interval = Math.max(1, Math.round((card.interval || 1) * card.ef));
    if (grade === 'easy' && card.reps > 2) card.interval = Math.round(card.interval * 1.15);
    card.due = now + card.interval * 24 * 60 * 60 * 1000;
  }
  card.lastGrade = grade; card.lastReviewed = now;
  return card;
}
function ensureCard(id, lang, kind, front, back, extra){
  if (!srs.cards[id]){
    srs.cards[id] = { id, lang, kind, front, back, extra:extra||'', ef:2.5, reps:0, interval:0, lapses:0, due:Date.now(), added:Date.now() };
  } else { /* refresh wording if the pack changed */
    srs.cards[id].front = front; srs.cards[id].back = back; srs.cards[id].extra = extra || srs.cards[id].extra;
  }
  return srs.cards[id];
}
function vocabCard(v, lang){
  const back = [v.gloss, v.reading && v.reading !== v.headword ? v.reading : '', v.transcription].filter(Boolean).join(' · ');
  const extra = v.example && v.example.target ? v.example.target + (v.example.en ? ' — ' + v.example.en : '') : '';
  return ensureCard(v.id, lang, 'vocab', v.headword, back, extra);
}
function dueCards(lang){
  const now = Date.now();
  return Object.values(srs.cards)
    .filter(c => (!lang || c.lang === lang) && c.due <= now)
    .sort((a,b) => a.due - b.due);
}
function vocabStatus(id){
  const s = vocabState[id] || {};
  if (s.learned) return 'learned';
  if (s.difficult) return 'difficult';
  if (s.saved) return 'saved';
  return 'new';
}

/* ---------------- Progress helpers ---------------- */
function streakDays(){
  const days = new Set(activity.map(a => todayKey(a.date)));
  let streak = 0; const cursor = new Date();
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1); /* today not done yet: streak still alive */
  while (days.has(todayKey(cursor))){ streak++; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}
function calendarHtml(days){
  const active = new Set(activity.map(a => todayKey(a.date)));
  const cells = [];
  for (let i = days - 1; i >= 0; i--){
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = todayKey(d);
    cells.push(`<div class="day${active.has(key) ? ' active' : ''}${i === 0 ? ' today' : ''}" title="${key}${active.has(key) ? ' — studied' : ''}">
      <span>${'SMTWTFS'[d.getDay()]}</span><strong>${d.getDate()}</strong></div>`);
  }
  return `<div class="cal" role="img" aria-label="Last ${days} days; filled days are days you studied">${cells.join('')}</div>`;
}
function weakAreas(limit){
  const counts = {};
  mistakes.filter(m => m.lang === profile.active).forEach(m => {
    const key = (m.skill || 'general') + ' · ' + (m.topic || '');
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0, limit || 5);
}
function skillProgress(){
  const skills = ['vocabulary','grammar','reading','flashcards','drills','speaking','writing','exam','characters'];
  return skills.map(skill => {
    const rows = activity.filter(a => a.type === skill && a.language === profile.active);
    const scored = rows.filter(a => typeof a.score === 'number');
    const avg = scored.length ? Math.round(scored.reduce((s,a) => s + a.score, 0) / scored.length) : null;
    return { skill, sessions:rows.length, avg };
  });
}
function accuracyPct(){
  const scored = activity.filter(a => typeof a.score === 'number');
  if (!scored.length) return null;
  return Math.round(scored.reduce((s,a) => s + a.score, 0) / scored.length);
}

/* ---------------- Header / theme / drawer ---------------- */
function syncHeader(){
  const sel = $('#langSwitcher');
  sel.innerHTML = LANG_CODES.map(c =>
    `<option value="${c}"${c === profile.active ? ' selected' : ''}>${esc(LANGS[c].name)} · ${esc(LANGS[c].native)}</option>`).join('');
  $('#levelBadge').textContent = activeLevel().startsWith(activeLang().framework) ? activeLevel() : activeLang().framework + ' ' + activeLevel();
  const route = (location.hash || '#/').split('/')[1] || '';
  $$('.top-nav a, .bottom-nav a').forEach(a => {
    const r = (a.getAttribute('href') || '').split('/')[1] || '';
    if (r && r === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function applyTheme(theme){
  settings.theme = theme;
  document.documentElement.dataset.theme = theme;
  saveSettings();
}
function initChrome(){
  $('#themeToggle').addEventListener('click', () =>
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  $('#langSwitcher').addEventListener('change', e => {
    profile.active = e.target.value;
    if (!profile.targets.includes(profile.active)) profile.targets.push(profile.active);
    saveProfile(); syncHeader(); render();
  });
  const drawer = $('#drawer'), backdrop = $('#drawerBackdrop'), btn = $('#drawerBtn');
  const setDrawer = open => {
    drawer.hidden = !open; backdrop.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) $('#drawerClose').focus();
  };
  btn.addEventListener('click', () => setDrawer(true));
  $('#drawerClose').addEventListener('click', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false));
  $$('.drawer-nav a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) setDrawer(false); });
  /* Global delegated actions: TTS + pack retry work on every page. */
  document.addEventListener('click', e => {
    const sp = e.target.closest('[data-speak]');
    if (sp){ speak(sp.getAttribute('data-speak'), sp.getAttribute('data-speak-lang')); return; }
    const rt = e.target.closest('[data-retry-pack]');
    if (rt){
      const code = rt.getAttribute('data-retry-pack');
      delete packCache[code]; delete packPromises[code]; delete packErrors[code];
      render();
    }
  });
}

/* ---------------- Router ---------------- */
let examTimer = null;
function clearTimers(){ if (examTimer){ clearInterval(examTimer); examTimer = null; } }
function setApp(html){ $('#app').innerHTML = html; syncHeader(); }
function loadingHtml(what){ return `<div class="loading" role="status">Loading ${esc(what)}…</div>`; }

async function render(){
  clearTimers();
  const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const route = parts[0] || '';
  const param = parts[1] || '';
  window.scrollTo(0, 0);
  try {
    switch (route){
      case '':           return viewLanding();
      case 'onboarding': return viewProfileForm('onboarding');
      case 'settings':   return viewProfileForm('settings');
      case 'dashboard':  return await viewDashboard();
      case 'vocab':      return param ? await viewVocabDetail(param) : await viewVocab();
      case 'flashcards': return await viewFlashcards();
      case 'grammar':    return param ? await viewGrammarDetail(param) : await viewGrammar();
      case 'reading':    return param ? await viewReadingDetail(param) : await viewReading();
      case 'drills':     return await viewDrills();
      case 'characters': return await viewCharacters();
      case 'speaking':   return await viewPractice('speaking');
      case 'writing':    return await viewPractice('writing');
      case 'exam':       return await viewExam();
      case 'tutor':      return viewTutor();
      case 'progress':   return viewProgress();
      case 'sources':    return await viewSources();
      case 'about':      return viewAbout();
      case 'privacy':    return viewPrivacy();
      case 'help':       return viewHelp();
      default:
        return setApp(`<div class="empty"><h1>Page not found</h1><p>That route does not exist in the Atlas.</p>
          <p><a class="btn" href="#/dashboard">Go to your dashboard</a></p></div>`);
    }
  } catch (err){
    setApp(`<div class="notice error" role="alert"><strong>Something went wrong rendering this page.</strong>
      <p class="small">${esc(err && err.message)}</p><p><a class="btn secondary" href="#/">Back home</a></p></div>`);
  }
}

/* ---------------- Landing ---------------- */
function viewLanding(){
  const cards = LANG_CODES.map(code => {
    const L = LANGS[code];
    const range = L.framework === 'JLPT' ? 'JLPT N5–N1' : L.framework === 'HSK' ? 'HSK 1–9' : 'CEFR A1–C2';
    return `<article class="card lang-card">
      <div class="native" lang="${code}">${esc(L.native)}</div>
      <h3>${esc(L.name)}</h3>
      <div class="framework">${esc(range)}</div>
      <div class="small muted">${esc(L.script)}</div>
      <p>${esc(L.blurb)}</p>
      <div class="spacer"></div>
      <button class="btn" data-start-lang="${code}">Start ${esc(L.name)} — no registration</button>
    </article>`;
  }).join('');
  setApp(`
    <section class="hero">
      <div class="kicker">Sachin Language World</div>
      <h1>Lingua Atlas</h1>
      <p class="lede"><strong>One world. Six languages. One personal language teacher.</strong><br>
      Japanese, Mandarin Chinese, German, Spanish, French and Italian in one calm study space —
      vocabulary, grammar, reading, flashcards, drills and exam-style practice, with your progress
      remembered on this device. No account, no tracking, start in one tap.</p>
      <div class="btn-row" style="justify-content:center">
        <a class="btn gold" href="#/onboarding">Set up my learning</a>
        <a class="btn secondary" href="#/dashboard">Go to today's dashboard</a>
      </div>
      <p class="small muted">Currently learning: <strong>${esc(activeLang().name)}</strong> at <strong>${esc(activeLevel())}</strong> · ${profile.minutes} minutes a day</p>
    </section>

    <h2>Six languages, three honest frameworks</h2>
    <p class="muted">Each language keeps its own level system — JLPT for Japanese, HSK for Mandarin,
    CEFR for German, Spanish, French and Italian. We never force them into one fake scale,
    and level tags that are estimated are labelled as estimated.</p>
    <div class="grid grid-lang">${cards}</div>

    <h2>What you can do here</h2>
    <div class="grid grid-3">
      ${[
        ['📖 Learn','Levelled vocabulary with readings, examples and provenance for every word.','#/vocab'],
        ['▦ Remember','SM-2 spaced-repetition flashcards that return exactly when you are about to forget.','#/flashcards'],
        ['🧩 Understand','Grammar studio with form, examples, common errors and explained exercises.','#/grammar'],
        ['📰 Read','Graded passages with tap-a-word mini-dictionary and comprehension questions.','#/reading'],
        ['✎ Practise','Quick drills: multiple choice, fill-the-blank, grammar choice, sentence ordering.','#/drills'],
        ['🎧 Listen & speak','Characters, pronunciation and synthetic-speech listening drills — always labelled.','#/characters'],
        ['🗣 Speak & write','Guided prompts with honest self-review checklists. No fake AI scores.','#/speaking'],
        ['⏱ Exam centre','Timed, unofficial original practice in the style of your exam — with explanations.','#/exam'],
        ['🧭 Personal tutor','Build a copy-ready prompt from your level and mistakes for your own AI assistant.','#/tutor']
      ].map(c => `<a class="card card-link" href="${c[2]}"><h3>${c[0]}</h3><p class="muted">${c[1]}</p></a>`).join('')}
    </div>

    <div class="notice"><strong>Honest by design.</strong> Starter content is original and labelled
    AI-assisted where it is; imported dictionaries keep their source and licence on every word
    (see <a href="#/sources">Sources &amp; licences</a>). Speech is synthetic and says so.
    Exam practice is unofficial. Your data never leaves this browser — read the
    <a href="#/privacy">privacy page</a>.</div>
  `);
  $$('[data-start-lang]').forEach(b => b.addEventListener('click', () => {
    profile.active = b.getAttribute('data-start-lang');
    if (!profile.targets.includes(profile.active)) profile.targets.push(profile.active);
    saveProfile(); syncHeader();
    location.hash = profile.onboarded ? '#/dashboard' : '#/onboarding';
  }));
}

/* ---------------- Onboarding + Settings ---------------- */
function viewProfileForm(mode){
  const isOnboarding = mode === 'onboarding';
  const langRows = LANG_CODES.map(code => {
    const L = LANGS[code];
    const levels = levelsFor(code);
    const current = profile.levels[code] || levels[0];
    return `<div class="list-item"><div class="grow">
        <label><input type="checkbox" name="target" value="${code}"${profile.targets.includes(code) ? ' checked' : ''}>
        <strong>${esc(L.name)}</strong> <span lang="${code}">${esc(L.native)}</span>
        <span class="chip">${esc(L.framework)}</span></label>
      </div>
      <label class="small">Level
        <select name="level-${code}" aria-label="${esc(L.name)} level">
          ${levels.map(l => `<option${l === current ? ' selected' : ''}>${esc(l)}</option>`).join('')}
        </select></label>
    </div>`;
  }).join('');
  setApp(`
    <h1>${isOnboarding ? 'Welcome to Lingua Atlas' : 'Settings'}</h1>
    <p class="muted">${isOnboarding
      ? 'Thirty seconds of setup, then straight into learning. Everything is stored only in this browser and you can change it any time in Settings.'
      : 'Your profile lives only in this browser (localStorage). Change anything — it applies immediately.'}</p>
    <form id="profileForm" class="card">
      <h2 style="margin-top:0">Target languages &amp; levels</h2>
      <div class="list">${langRows}</div>
      <label class="field"><span>Active language (shown first everywhere)</span>
        <select name="active">${LANG_CODES.map(c =>
          `<option value="${c}"${c === profile.active ? ' selected' : ''}>${esc(LANGS[c].name)} · ${esc(LANGS[c].native)}</option>`).join('')}
        </select></label>
      <label class="field"><span>Daily study minutes</span>
        <select name="minutes">${MINUTE_CHOICES.map(m =>
          `<option value="${m}"${m === profile.minutes ? ' selected' : ''}>${m} minutes</option>`).join('')}
        </select></label>
      <fieldset style="border:0;padding:0;margin:.8rem 0">
        <legend><strong>Focus areas</strong></legend>
        <div class="check-grid">${FOCUS_AREAS.map(f =>
          `<label><input type="checkbox" name="focus" value="${esc(f)}"${profile.focus.includes(f) ? ' checked' : ''}> ${esc(f)}</label>`).join('')}
        </div>
      </fieldset>
      <div class="grid grid-2">
        <label class="field"><span>New flashcards per day</span>
          <input type="number" name="newPerDay" min="0" max="100" value="${profile.newPerDay}"></label>
        <label class="field"><span>Maximum reviews per session</span>
          <input type="number" name="maxReviews" min="1" max="500" value="${profile.maxReviews}"></label>
      </div>
      <label class="field"><span>Theme</span>
        <select name="theme">
          <option value="light"${settings.theme === 'light' ? ' selected' : ''}>Light</option>
          <option value="dark"${settings.theme === 'dark' ? ' selected' : ''}>Dark</option>
        </select></label>
      <div class="btn-row">
        <button class="btn gold" type="submit">${isOnboarding ? 'Start learning' : 'Save settings'}</button>
        ${isOnboarding ? '<a class="btn secondary" href="#/dashboard">Skip — use defaults (Japanese, N2, 20 min)</a>' : ''}
      </div>
      <p class="small muted" id="profileSaved" role="status"></p>
    </form>
    ${isOnboarding ? '' : `<div class="card" style="margin-top:1rem"><h3>Your data</h3>
      <p class="muted">Export a full backup, import one, or reset everything on the <a href="#/progress">Progress page</a>.</p></div>`}
  `);
  $('#profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const targets = fd.getAll('target');
    profile.targets = targets.length ? targets : [fd.get('active')];
    profile.active = fd.get('active');
    if (!profile.targets.includes(profile.active)) profile.targets.push(profile.active);
    LANG_CODES.forEach(c => { profile.levels[c] = fd.get('level-' + c) || profile.levels[c]; });
    profile.minutes = parseInt(fd.get('minutes'), 10) || 20;
    profile.focus = fd.getAll('focus');
    profile.newPerDay = Math.max(0, Math.min(100, parseInt(fd.get('newPerDay'), 10) || 0));
    profile.maxReviews = Math.max(1, Math.min(500, parseInt(fd.get('maxReviews'), 10) || 50));
    profile.onboarded = true;
    saveProfile(); applyTheme(fd.get('theme')); syncHeader();
    if (isOnboarding) location.hash = '#/dashboard';
    else $('#profileSaved').textContent = 'Saved ✓ — active language ' + activeLang().name + ' at ' + activeLevel() + '.';
  });
}

/* ---------------- Dashboard ---------------- */
function todaysPlan(pack){
  /* A plan sized to the learner's minutes: reviews first (they decay),
     then new words, one grammar point, one reading. */
  const mins = profile.minutes;
  const due = dueCards(profile.active).length;
  const newWords = Math.min(profile.newPerDay, Math.max(3, Math.round(mins / 2)));
  const plan = [];
  if (due) plan.push({ icon:'▦', title:`Review ${Math.min(due, profile.maxReviews)} due flashcard${due === 1 ? '' : 's'}`, detail:'Spaced repetition first — these are the words about to fade.', href:'#/flashcards', mins:Math.min(15, Math.max(3, Math.round(due / 4))) });
  plan.push({ icon:'📖', title:`Learn ${newWords} new ${activeLang().name} words`, detail:`At ${activeLevel()} level, with examples. Save the useful ones to your deck.`, href:'#/vocab', mins:Math.max(3, Math.round(mins * 0.3)) });
  if (pack && pack.grammar.length){
    const g = pack.grammar.find(x => x.level === activeLevel()) || pack.grammar[0];
    plan.push({ icon:'🧩', title:'Grammar: ' + g.title, detail:(g.category || 'grammar') + ' · ' + (g.level || ''), href:'#/grammar/' + encodeURIComponent(g.id), mins:Math.max(3, Math.round(mins * 0.25)) });
  }
  if (pack && pack.readings.length){
    const r = pack.readings.find(x => x.level === activeLevel()) || pack.readings[0];
    plan.push({ icon:'📰', title:'Read: ' + r.title, detail:(r.minutes || 3) + ' min · ' + (r.level || '') + (r.topic ? ' · ' + r.topic : ''), href:'#/reading/' + encodeURIComponent(r.id), mins:r.minutes || 3 });
  }
  if (mins >= 15) plan.push({ icon:'✎', title:'Quick drills (10 questions)', detail:'Mixed vocabulary, grammar and sentence ordering.', href:'#/drills', mins:5 });
  if (mins >= 30) plan.push({ icon:'🗣', title:'Speaking or writing task', detail:'One guided prompt with a self-review checklist.', href:'#/speaking', mins:8 });
  return plan;
}
async function viewDashboard(){
  setApp(loadingHtml(activeLang().name));
  const pack = await loadPack(profile.active);
  const due = dueCards(profile.active).length;
  const streak = streakDays();
  const plan = todaysPlan(pack);
  const weak = weakAreas(5);
  const skills = skillProgress().filter(s => s.sessions > 0);
  const last = activity.filter(a => a.language === profile.active).slice(-1)[0];
  const lessonKey = 'lesson:' + todayKey() + ':' + profile.active;
  const lesson = drafts[lessonKey] || null;
  setApp(`
    <h1>Today in ${esc(activeLang().name)} <span class="chip gold">${esc(activeLang().framework)} ${esc(activeLevel())}</span></h1>
    <p class="muted">${profile.minutes} minutes planned · focus: ${esc(profile.focus.join(', ') || 'general')}
      ${profile.targets.length > 1 ? '· also learning ' + profile.targets.filter(t => t !== profile.active).map(t => esc(LANGS[t].name)).join(', ') : ''}</p>
    ${pack ? '' : packErrorHtml(profile.active)}
    <div class="stat-row">
      <div class="stat"><div class="num">${due}</div><div class="lbl">Cards due</div></div>
      <div class="stat"><div class="num">${streak}</div><div class="lbl">Day streak</div></div>
      <div class="stat"><div class="num">${Object.values(srs.cards).filter(c => c.lang === profile.active).length}</div><div class="lbl">Cards in deck</div></div>
      <div class="stat"><div class="num">${accuracyPct() == null ? '—' : accuracyPct() + '%'}</div><div class="lbl">Average score</div></div>
    </div>

    <div class="grid grid-2">
      <section class="card">
        <h2 style="margin-top:0">Today's plan</h2>
        <div class="list">${plan.map(p => `<div class="list-item"><div class="grow">
          <strong>${p.icon} ${esc(p.title)}</strong><div class="small muted">${esc(p.detail)} · ~${p.mins} min</div></div>
          <a class="btn secondary small" href="${p.href}">Open</a></div>`).join('')}
        </div>
        <div class="btn-row">
          <button class="btn gold" id="buildLesson">${lesson ? "Rebuild today's lesson" : "Build today's lesson"}</button>
          ${last ? `<a class="btn secondary" href="#/vocab">Continue where I left off</a>` : ''}
        </div>
        <div id="lessonBox">${lesson ? lessonHtml(lesson) : '<p class="small muted">“Build today\'s lesson” turns this plan into a checklist you can tick off as you go.</p>'}</div>
      </section>

      <section class="card">
        <h2 style="margin-top:0">Your last 14 days</h2>
        ${calendarHtml(14)}
        <p class="small muted">${streak ? `🔥 ${streak}-day streak — keep it gentle, missing a day is fine.` : 'Study today to start a streak. No punishment for missed days, ever.'}</p>
        <h3>Switch language</h3>
        <div class="check-grid">${LANG_CODES.map(c =>
          `<button class="btn ${c === profile.active ? '' : 'secondary'} small" data-switch-lang="${c}">${esc(LANGS[c].name)} ${esc(profile.levels[c] || '')}</button>`).join('')}
        </div>
      </section>
    </div>

    <div class="grid grid-2" style="margin-top:1rem">
      <section class="card">
        <h2 style="margin-top:0">Progress by skill</h2>
        ${skills.length ? skills.map(s => `<div class="skill-row"><span>${esc(s.skill)}</span>
          <div class="progressbar" role="img" aria-label="${esc(s.skill)} average ${s.avg == null ? 'no score yet' : s.avg + ' percent'}"><i style="width:${s.avg == null ? Math.min(100, s.sessions * 10) : s.avg}%"></i></div>
          <span class="small muted">${s.avg == null ? s.sessions + '×' : s.avg + '%'}</span></div>`).join('')
          : '<p class="muted">No activity yet in ' + esc(activeLang().name) + '. Your first session will appear here.</p>'}
      </section>
      <section class="card">
        <h2 style="margin-top:0">Weak areas</h2>
        ${weak.length ? `<ul>${weak.map(w => `<li><strong>${esc(w[0])}</strong> — ${w[1]} mistake${w[1] === 1 ? '' : 's'}</li>`).join('')}</ul>
          <p class="small muted">Built from your drill, grammar, reading and exam mistakes. The <a href="#/tutor">tutor prompt builder</a> uses these too.</p>`
          : '<p class="muted">No mistakes recorded yet. Do a <a href="#/drills">drill session</a> and this fills in honestly.</p>'}
      </section>
    </div>
  `);
  $$('[data-switch-lang]').forEach(b => b.addEventListener('click', () => {
    profile.active = b.getAttribute('data-switch-lang');
    if (!profile.targets.includes(profile.active)) profile.targets.push(profile.active);
    saveProfile(); render();
  }));
  const build = $('#buildLesson');
  if (build) build.addEventListener('click', () => {
    drafts[lessonKey] = { items: plan.map(p => ({ title:p.title, href:p.href, mins:p.mins })), done:{}, updated:Date.now() };
    saveDrafts(); logActivity('lesson', "Built today's lesson (" + plan.length + ' items)');
    $('#lessonBox').innerHTML = lessonHtml(drafts[lessonKey]);
    bindLesson(lessonKey);
  });
  if (lesson) bindLesson(lessonKey);
}
function lessonHtml(lesson){
  const doneCount = lesson.items.filter((_, i) => lesson.done[i]).length;
  return `<h3>Today's lesson — ${doneCount}/${lesson.items.length} done</h3>
    <div class="progressbar" style="margin-bottom:.8rem"><i style="width:${lesson.items.length ? Math.round(doneCount / lesson.items.length * 100) : 0}%"></i></div>
    <div class="list">${lesson.items.map((item, i) => `
      <div class="list-item lesson-item${lesson.done[i] ? ' done' : ''}">
        <input type="checkbox" data-lesson-done="${i}" ${lesson.done[i] ? 'checked' : ''} aria-label="Mark done: ${esc(item.title)}">
        <div class="grow"><strong>${esc(item.title)}</strong><div class="small muted">~${item.mins} min</div></div>
        <a class="btn secondary small" href="${item.href}">Open</a>
      </div>`).join('')}
    </div>`;
}
function bindLesson(lessonKey){
  $$('[data-lesson-done]').forEach(cb => cb.addEventListener('change', () => {
    const lesson = drafts[lessonKey]; if (!lesson) return;
    lesson.done[cb.getAttribute('data-lesson-done')] = cb.checked;
    lesson.updated = Date.now(); saveDrafts();
    if (cb.checked) logActivity('lesson', 'Completed: ' + lesson.items[cb.getAttribute('data-lesson-done')].title);
    $('#lessonBox').innerHTML = lessonHtml(lesson);
    bindLesson(lessonKey);
  }));
}

/* ---------------- Vocabulary explorer ----------------
   Searches the starter pack AND the imported dictionary (lazy-loaded here,
   active language only). Imported entries carry a pre-built lowercase
   _search string; results are capped at 100 rendered rows with the true
   match count shown, so 5k-entry packs stay fast. */
const vocabFilters = { q:'', level:'', pos:'', topic:'', status:'', source:'all', lang:null };
async function viewVocab(){
  if (vocabFilters.lang !== profile.active) /* fresh filters per language */
    Object.assign(vocabFilters, { q:'', level:'', pos:'', topic:'', status:'', source:'all', lang:profile.active });
  setApp(loadingHtml(activeLang().name + ' vocabulary'));
  const [pack, imported] = await Promise.all([loadPack(profile.active), loadImported(profile.active)]);
  if (!pack && !imported){ setApp(`<h1>Vocabulary</h1>${packErrorHtml(profile.active)}`); return; }
  const starter = pack ? pack.vocab : [];
  const impEntries = imported ? imported.entries : [];
  const levels = levelsFor(profile.active);
  const poses = [...new Set(starter.concat(impEntries.slice(0, 500)).map(v => v.pos).filter(Boolean))].sort();
  const topics = [...new Set(starter.map(v => v.topic).filter(Boolean))].sort();
  setApp(`
    <h1>${esc(activeLang().name)} vocabulary</h1>
    <p class="muted">${starter.length} starter-pack words${imported
      ? ` + ${imported.count.toLocaleString()} imported entries (${esc(imported.source)}, ${esc(imported.license)})`
      : ' · imported dictionary not available for this language yet'}.
      Search by ${esc(activeLang().native)}, reading, transcription or English meaning.</p>
    ${pack ? '' : packErrorHtml(profile.active)}
    <form class="filters" id="vocabFilters" role="search">
      <label>Search<input type="search" name="q" value="${esc(vocabFilters.q)}" placeholder="word, reading or English…" autocomplete="off"></label>
      <label>Source<select name="source">
        <option value="all"${vocabFilters.source === 'all' ? ' selected' : ''}>All sources</option>
        <option value="starter"${vocabFilters.source === 'starter' ? ' selected' : ''}>Starter pack</option>
        <option value="imported"${vocabFilters.source === 'imported' ? ' selected' : ''}>Imported dataset</option>
      </select></label>
      <label>Level<select name="level"><option value="">All levels</option>
        ${levels.map(l => `<option${vocabFilters.level === l ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <label>Part of speech<select name="pos"><option value="">All</option>
        ${poses.map(p => `<option${vocabFilters.pos === p ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
      <label>Topic<select name="topic"><option value="">All topics</option>
        ${topics.map(t => `<option${vocabFilters.topic === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label>Status<select name="status"><option value="">Any status</option>
        ${['new','saved','learned','difficult'].map(s => `<option value="${s}"${vocabFilters.status === s ? ' selected' : ''}>${s}</option>`).join('')}
      </select></label>
    </form>
    <p class="small muted" id="vocabCount" role="status"></p>
    <div class="list" id="vocabResults"></div>
  `);
  const runSearch = () => {
    const q = vocabFilters.q.trim().toLowerCase();
    let pool = [];
    if (vocabFilters.source !== 'imported') pool = pool.concat(starter);
    if (vocabFilters.source !== 'starter') pool = pool.concat(impEntries);
    const matches = [];
    for (const v of pool){
      if (vocabFilters.level && v.level !== vocabFilters.level) continue;
      if (vocabFilters.pos && v.pos !== vocabFilters.pos) continue;
      if (vocabFilters.topic && v.topic !== vocabFilters.topic) continue;
      if (vocabFilters.status && vocabStatus(v.id) !== vocabFilters.status) continue;
      if (q){
        const hay = v._search || [v.headword, v.reading, v.transcription, v.gloss, v.pos].join(' ').toLowerCase();
        if (!hay.includes(q)) continue;
      }
      matches.push(v);
    }
    const shown = matches.slice(0, 100);
    $('#vocabCount').textContent = matches.length.toLocaleString() + ' match' + (matches.length === 1 ? '' : 'es') +
      (matches.length > shown.length ? ' — showing first ' + shown.length + ', refine your search to see more' : '');
    $('#vocabResults').innerHTML = shown.length ? shown.map(v => vocabRowHtml(v)).join('')
      : '<div class="empty">No words match. Try a shorter search or clear a filter.</div>';
    bindVocabRows();
  };
  const form = $('#vocabFilters');
  form.addEventListener('input', () => {
    const fd = new FormData(form);
    vocabFilters.q = fd.get('q') || ''; vocabFilters.source = fd.get('source');
    vocabFilters.level = fd.get('level'); vocabFilters.pos = fd.get('pos');
    vocabFilters.topic = fd.get('topic'); vocabFilters.status = fd.get('status');
    runSearch();
  });
  form.addEventListener('submit', e => e.preventDefault());
  runSearch();
}
function vocabRowHtml(v){
  const st = vocabStatus(v.id);
  return `<article class="list-item"><div class="grow">
      <a href="#/vocab/${encodeURIComponent(v.id)}" style="text-decoration:none;color:inherit">
        <span class="headword" lang="${profile.active}">${esc(v.headword)}</span>
        ${v.reading && v.reading !== v.headword ? `<span class="reading" lang="${profile.active}"> ${esc(v.reading)}</span>` : ''}
        ${v.transcription ? `<span class="reading"> · ${esc(v.transcription)}</span>` : ''}
      </a>
      <div class="gloss">${esc(v.gloss)}</div>
      <div>${vocabMetaChips(v)}${st !== 'new' ? `<span class="chip gold">${st}</span>` : ''}</div>
    </div>
    <div class="btn-row" style="margin:0">
      ${ttsBtn(v.headword, profile.active)}
      <button class="btn ${st === 'saved' || st === 'learned' ? '' : 'secondary'} small" data-save-word="${esc(v.id)}">
        ${srs.cards[v.id] ? 'In deck ✓' : 'Save to deck'}</button>
    </div></article>`;
}
function bindVocabRows(){
  $$('[data-save-word]').forEach(b => b.addEventListener('click', async () => {
    const v = await findVocabById(b.getAttribute('data-save-word'));
    if (!v) return;
    saveWordToDeck(v);
    b.textContent = 'In deck ✓'; b.classList.remove('secondary');
  }));
}
function saveWordToDeck(v){
  const st = vocabState[v.id] || {};
  st.saved = true; st.lang = profile.active;
  vocabState[v.id] = st; saveVocab();
  vocabCard(v, profile.active); saveSrs();
}
async function findVocabById(id){
  const pack = await loadPack(profile.active);
  if (pack){ const hit = pack.vocab.find(v => v.id === id); if (hit) return hit; }
  if (String(id).startsWith('imp-')){
    const imported = await loadImported(profile.active);
    if (imported) return imported.entries.find(v => v.id === id) || null;
  }
  /* Saved card from another language still resolves via its SRS snapshot. */
  const card = srs.cards[id];
  if (card) return { id, headword:card.front, reading:'', transcription:'', gloss:card.back, pos:'', level:'', topic:'', meta:{}, example:null,
    provenance:{ source_name:'Saved flashcard', license:'', ai_assisted:false, human_reviewed:false } };
  return null;
}
async function viewVocabDetail(id){
  setApp(loadingHtml('word'));
  const v = await findVocabById(id);
  if (!v){
    setApp(`<div class="empty"><h1>Word not found</h1><p>It may belong to another language's pack — switch language in the header, or search again.</p>
      <p><a class="btn" href="#/vocab">Back to vocabulary</a></p></div>`);
    return;
  }
  /* Tatoeba examples load lazily and only enrich this page if present. */
  const examples = await loadExamples(profile.active).then(() => findExamples(profile.active, v.headword, 3));
  const st = vocabState[v.id] || {};
  const m = v.meta || {};
  const metaRows = [
    ['Reading', v.reading], ['Transcription', v.transcription], ['Part of speech', v.pos],
    ['Level', v.level], ['Topic', v.topic], ['Article', m.article], ['Gender', m.gender],
    ['Plural', m.plural], ['Classifier / measure word', m.classifier], ['Traditional', m.traditional],
    ['Feminine', m.feminine], ['Romaji', m.romaji], ['Pinyin', m.pinyin], ['IPA', m.ipa]
  ].filter(r => r[1]);
  setApp(`
    <p><a href="#/vocab">← Vocabulary</a></p>
    <div class="card">
      <div class="headword" style="font-size:2.6rem" lang="${profile.active}">${esc(v.headword)}</div>
      ${v.reading && v.reading !== v.headword ? `<div class="reading" style="font-size:1.2rem" lang="${profile.active}">${esc(v.reading)}</div>` : ''}
      ${v.transcription ? `<div class="reading">${esc(v.transcription)}</div>` : ''}
      <p style="font-size:1.2rem">${esc(v.gloss)}</p>
      <div>${vocabMetaChips(v)}</div>
      ${metaRows.length ? `<table><tbody>${metaRows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td lang="${profile.active}">${esc(r[1])}</td></tr>`).join('')}</tbody></table>` : ''}
      ${v.example && v.example.target ? `<h3>Example</h3>
        <p class="target-text" lang="${profile.active}">${esc(v.example.target)}</p>
        <p class="muted">${esc(v.example.en || '')}</p>${ttsBtn(v.example.target, profile.active, 'example sentence')}` : ''}
      ${examples.length ? `<h3>Example sentences from Tatoeba</h3>
        ${examples.map(ex => `<div style="margin:.7rem 0">
          <p class="target-text" lang="${profile.active}" style="margin:.2rem 0">${esc(ex.target)}</p>
          <p class="muted" style="margin:.2rem 0">${esc(ex.en)}</p>
          <p class="small muted">Tatoeba sentence #${esc(ex.id)} · ${esc(ex.license)}</p>
          ${ttsBtn(ex.target, profile.active, 'Tatoeba example')}</div>`).join('')}` : ''}
      <div class="btn-row">
        ${ttsBtn(v.headword, profile.active)}
        <button class="btn" id="saveWord">${srs.cards[v.id] ? 'In your deck ✓ (save again)' : 'Save to deck'}</button>
        <button class="btn secondary" id="markLearned" aria-pressed="${!!st.learned}">${st.learned ? 'Learned ✓' : 'Mark learned'}</button>
        <button class="btn secondary" id="markDifficult" aria-pressed="${!!st.difficult}">${st.difficult ? 'Difficult ✓' : 'Mark difficult'}</button>
      </div>
      <label class="field"><span>Your personal note</span>
        <textarea id="wordNote" style="min-height:4.5rem" placeholder="A memory hook, a confusion to watch, where you saw it…">${esc(st.note || '')}</textarea></label>
      <button class="btn secondary small" id="saveNote">Save note</button>
      <span class="small muted" id="noteSaved" role="status"></span>
    </div>
    ${provenanceHtml(v.provenance, v)}
  `);
  const update = patch => {
    vocabState[v.id] = Object.assign({}, vocabState[v.id], patch, { lang:profile.active });
    saveVocab();
  };
  $('#saveWord').addEventListener('click', e => { saveWordToDeck(v); e.target.textContent = 'In your deck ✓'; logActivity('vocabulary', 'Saved ' + v.headword); });
  $('#markLearned').addEventListener('click', e => {
    const now = !(vocabState[v.id] || {}).learned;
    update({ learned:now }); e.target.textContent = now ? 'Learned ✓' : 'Mark learned';
    e.target.setAttribute('aria-pressed', String(now));
    if (now) logActivity('vocabulary', 'Marked learned: ' + v.headword);
  });
  $('#markDifficult').addEventListener('click', e => {
    const now = !(vocabState[v.id] || {}).difficult;
    update({ difficult:now }); e.target.textContent = now ? 'Difficult ✓' : 'Mark difficult';
    e.target.setAttribute('aria-pressed', String(now));
  });
  $('#saveNote').addEventListener('click', () => {
    update({ note:$('#wordNote').value });
    $('#noteSaved').textContent = 'Note saved on this device ✓';
  });
}

/* ---------------- Flashcards (SM-2) ---------------- */
const flashSession = { queue:[], index:0, flipped:false, mode:'target-en', reviewed:0, lang:null };
async function buildFlashQueue(){
  /* Deck = due reviews (capped) + saved-but-new + fresh words at/below your
     level from the starter pack, then imported words by frequency rank.
     Imported pack loads lazily here — never on the landing page. */
  const pack = await loadPack(profile.active);
  const imported = await loadImported(profile.active);
  const due = dueCards(profile.active).slice(0, profile.maxReviews);
  const inQueue = new Set(due.map(c => c.id));
  const queue = due.slice();
  let newLeft = profile.newPerDay;
  const myLevel = levelIndex(profile.active, activeLevel());
  const candidates = [];
  if (pack) candidates.push(...pack.vocab.filter(v =>
    (levelIndex(profile.active, v.level) <= myLevel || vocabStatus(v.id) === 'saved')));
  if (imported) candidates.push(...imported.entries
    .filter(v => vocabStatus(v.id) === 'saved' || v.rank != null)
    .sort((a,b) => (a.rank == null ? 1e9 : a.rank) - (b.rank == null ? 1e9 : b.rank)));
  /* Saved words first, then level-appropriate / frequent new words. */
  candidates.sort((a,b) => (vocabStatus(b.id) === 'saved') - (vocabStatus(a.id) === 'saved'));
  for (const v of candidates){
    if (newLeft <= 0) break;
    if (inQueue.has(v.id) || srs.cards[v.id]) continue;
    if (vocabStatus(v.id) === 'learned') continue;
    queue.push(vocabCard(v, profile.active));
    inQueue.add(v.id); newLeft--;
  }
  saveSrs();
  return queue;
}
async function viewFlashcards(){
  setApp(loadingHtml('flashcards'));
  if (flashSession.lang !== profile.active || !flashSession.queue.length){
    flashSession.queue = await buildFlashQueue();
    flashSession.index = 0; flashSession.reviewed = 0; flashSession.lang = profile.active;
  }
  flashSession.flipped = false;
  renderFlash();
}
function renderFlash(){
  const { queue, index } = flashSession;
  const card = queue[index];
  const dueTotal = dueCards(profile.active).length;
  const header = `
    <h1>${esc(activeLang().name)} flashcards</h1>
    <p class="muted">Spaced repetition with the <strong>SM-2</strong> algorithm: Again re-queues in ~10 minutes,
    Hard grows the interval slowly (×1.2), Good uses your easiness factor, Easy adds a small bonus.
    Progress is saved on this device and survives reloads.</p>
    <div class="btn-row">
      <button class="btn ${flashSession.mode === 'target-en' ? '' : 'secondary'} small" data-flash-mode="target-en">${esc(activeLang().native)} → English</button>
      <button class="btn ${flashSession.mode === 'en-target' ? '' : 'secondary'} small" data-flash-mode="en-target">English → ${esc(activeLang().native)}</button>
      <span class="chip">${dueTotal} due now</span>
      <span class="chip">${profile.newPerDay} new/day · max ${profile.maxReviews} reviews</span>
      <a class="btn secondary small" href="#/settings">Change limits</a>
    </div>`;
  if (!card){
    setApp(header + `<div class="card center">
      <h2>${flashSession.reviewed ? 'Session complete 🎉' : 'Nothing due right now'}</h2>
      <p class="muted">${flashSession.reviewed
        ? 'You reviewed ' + flashSession.reviewed + ' card' + (flashSession.reviewed === 1 ? '' : 's') + '. SM-2 has scheduled each one for when you are about to forget it.'
        : 'Save words from the vocabulary explorer, or come back when cards fall due.'}</p>
      <div class="btn-row" style="justify-content:center">
        <button class="btn" id="flashAgain">Build a new session</button>
        <a class="btn secondary" href="#/vocab">Browse vocabulary</a>
        <a class="btn secondary" href="#/dashboard">Dashboard</a>
      </div></div>
      ${srsBackupHtml()}`);
    bindFlashChrome(); bindSrsBackup();
    const again = $('#flashAgain');
    if (again) again.addEventListener('click', async () => {
      flashSession.queue = await buildFlashQueue(); flashSession.index = 0; flashSession.reviewed = 0; renderFlash();
    });
    return;
  }
  const frontIsTarget = flashSession.mode === 'target-en';
  const front = frontIsTarget ? card.front : card.back;
  const back  = frontIsTarget ? card.back : card.front;
  setApp(header + `
    <div class="flash-wrap">
      <p class="small muted">Card ${index + 1} of ${queue.length} · ${esc(card.kind)} ·
        ${card.reps ? 'interval ' + card.interval + 'd · easiness ' + card.ef.toFixed(2) : 'new card'}</p>
      <div class="flashcard${flashSession.flipped ? ' flipped' : ''}" id="flashcard">
        <div class="flash-inner">
          <div class="flash-face front">
            <div class="big" lang="${frontIsTarget ? profile.active : 'en'}">${esc(front)}</div>
            ${frontIsTarget ? ttsBtn(card.front, profile.active) : ''}
            <button class="btn gold" id="flipBtn">Show answer</button>
          </div>
          <div class="flash-face back">
            <div class="big" lang="${frontIsTarget ? 'en' : profile.active}" style="font-size:clamp(1.5rem,5vw,2.2rem)">${esc(back)}</div>
            ${card.extra ? `<p class="target-text muted" lang="${profile.active}">${esc(card.extra)}</p>` : ''}
            ${ttsBtn(card.front, profile.active)}
            <p class="small muted">How well did you remember it?</p>
          </div>
        </div>
      </div>
      ${flashSession.flipped ? `<div class="grade-row" role="group" aria-label="Grade your recall">
        <button class="btn grade-again" data-grade="again">Again<br><small>~10 min</small></button>
        <button class="btn grade-hard" data-grade="hard">Hard</button>
        <button class="btn" data-grade="good">Good</button>
        <button class="btn grade-easy" data-grade="easy">Easy</button>
      </div>` : '<p class="small muted">Tip: say the answer out loud before flipping — active recall is what makes SM-2 work.</p>'}
    </div>
    ${srsBackupHtml()}`);
  bindFlashChrome(); bindSrsBackup();
  const flip = $('#flipBtn');
  if (flip) flip.addEventListener('click', () => { flashSession.flipped = true; renderFlash(); });
  $$('[data-grade]').forEach(b => b.addEventListener('click', () => {
    const grade = b.getAttribute('data-grade');
    sm2Grade(card, grade); saveSrs();
    flashSession.reviewed++;
    if (grade === 'again') flashSession.queue.push(card); /* see it again this session */
    flashSession.index++; flashSession.flipped = false;
    if (flashSession.index >= flashSession.queue.length)
      logActivity('flashcards', 'Reviewed ' + flashSession.reviewed + ' cards');
    renderFlash();
  }));
}
function bindFlashChrome(){
  $$('[data-flash-mode]').forEach(b => b.addEventListener('click', () => {
    flashSession.mode = b.getAttribute('data-flash-mode'); flashSession.flipped = false; renderFlash();
  }));
}
function srsBackupHtml(){
  return `<section class="card" style="margin-top:1.2rem"><h3>Export / import flashcards &amp; profile</h3>
    <p class="small muted">A JSON file with your SRS schedule and learner profile. Importing replaces the current schedule — export first if unsure.</p>
    <div class="btn-row">
      <button class="btn secondary small" id="exportSrs">Export SRS + profile JSON</button>
      <label class="btn secondary small" style="cursor:pointer">Import JSON
        <input type="file" id="importSrs" accept="application/json,.json" class="visually-hidden"></label>
      <span class="small muted" id="srsBackupMsg" role="status"></span>
    </div></section>`;
}
function bindSrsBackup(){
  const exp = $('#exportSrs'), imp = $('#importSrs');
  if (exp) exp.addEventListener('click', () =>
    download('lingua-atlas-srs-' + todayKey() + '.json',
      JSON.stringify({ app:'lingua-atlas', kind:'srs+profile', exported:new Date().toISOString(), profile, srs }, null, 2)));
  if (imp) imp.addEventListener('change', async () => {
    const file = imp.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.srs || !data.srs.cards) throw new Error('No SRS data in that file.');
      srs = data.srs; saveSrs();
      if (data.profile){ profile = Object.assign(defaultProfile(), data.profile); saveProfile(); }
      flashSession.queue = []; flashSession.lang = null;
      $('#srsBackupMsg').textContent = 'Imported ✓ — reloading your deck…';
      setTimeout(render, 600);
    } catch(e){ $('#srsBackupMsg').textContent = 'Import failed: ' + e.message; }
  });
}

/* ---------------- Grammar studio ---------------- */
async function viewGrammar(){
  setApp(loadingHtml(activeLang().name + ' grammar'));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(`<h1>Grammar</h1>${packErrorHtml(profile.active)}`); return; }
  const byLevel = {};
  pack.grammar.forEach(g => { (byLevel[g.level || '—'] = byLevel[g.level || '—'] || []).push(g); });
  const ordered = levelsFor(profile.active).filter(l => byLevel[l])
    .concat(Object.keys(byLevel).filter(l => !levelsFor(profile.active).includes(l)));
  setApp(`
    <h1>${esc(activeLang().name)} grammar studio</h1>
    <p class="muted">${pack.grammar.length} grammar points, organised by ${esc(activeLang().framework)} level.
    Each has form, plain-English explanation, examples, common errors and an explained exercise.</p>
    ${pack.grammar.length ? ordered.map(level => `
      <h2>${esc(level)}</h2>
      <div class="list">${byLevel[level].map(g => `
        <a class="card card-link" href="#/grammar/${encodeURIComponent(g.id)}">
          <strong>${esc(g.title)}</strong>
          <span class="chip">${esc(g.level || '')}</span>${g.category ? `<span class="chip">${esc(g.category)}</span>` : ''}
          ${(drafts['grammar-flag:' + g.id] || {}).confused ? '<span class="chip gold">still confusing</span>' : ''}
          <div class="muted small" lang="${profile.active}">${esc(g.form || '')}</div>
        </a>`).join('')}</div>`).join('')
      : '<div class="empty">No grammar points in this pack yet.</div>'}
  `);
}
async function viewGrammarDetail(id){
  setApp(loadingHtml('grammar point'));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(packErrorHtml(profile.active)); return; }
  const g = pack.grammar.find(x => x.id === id);
  if (!g){ setApp('<div class="empty"><h1>Grammar point not found</h1><p><a class="btn" href="#/grammar">All grammar</a></p></div>'); return; }
  const flagKey = 'grammar-flag:' + g.id;
  const flagged = !!(drafts[flagKey] || {}).confused;
  const ex = g.exercise;
  setApp(`
    <p><a href="#/grammar">← Grammar</a></p>
    <div class="card">
      <h1 style="font-size:2rem">${esc(g.title)}</h1>
      <div><span class="chip gold">${esc(g.level || '')}</span>${g.category ? `<span class="chip">${esc(g.category)}</span>` : ''}</div>
      ${g.form ? `<h3>Form</h3><p class="target-text" lang="${profile.active}">${esc(g.form)}</p>` : ''}
      ${g.explanation ? `<h3>Explanation</h3><p>${esc(g.explanation)}</p>` : ''}
      ${(g.examples || []).length ? `<h3>Examples</h3>${g.examples.map(e => `
        <div style="margin:.6rem 0"><p class="target-text" lang="${profile.active}" style="margin:.2rem 0">${esc(e.target)}</p>
        <p class="muted" style="margin:.2rem 0">${esc(e.en || '')}${e.note ? ' — <em>' + esc(e.note) + '</em>' : ''}</p>
        ${ttsBtn(e.target, profile.active, 'grammar example')}</div>`).join('')}` : ''}
      ${(g.commonErrors || []).length ? `<h3>Common errors</h3><ul>${g.commonErrors.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      <div class="btn-row">
        <button class="btn" id="grammarToReview">${srs.cards[g.id] ? 'In review deck ✓' : 'Add to review'}</button>
        <button class="btn secondary" id="grammarConfused" aria-pressed="${flagged}">${flagged ? 'Flagged: still confusing ✓' : "Still don't understand"}</button>
      </div>
      <p class="small muted" id="grammarMsg" role="status"></p>
    </div>
    ${ex && ex.options ? `<section class="card" style="margin-top:1rem">
      <h2 style="margin-top:0">Check yourself</h2>
      <p class="target-text" lang="${profile.active}">${esc(ex.question)}</p>
      <div id="grammarExercise">${ex.options.map((o, i) =>
        `<button class="option" data-ex-opt="${i}" lang="${profile.active}">${esc(o)}</button>`).join('')}
      </div><div id="grammarExerciseResult" aria-live="polite"></div>
    </section>` : ''}
    ${provenanceHtml(g.provenance)}
  `);
  $('#grammarToReview').addEventListener('click', e => {
    ensureCard(g.id, profile.active, 'grammar', g.title, (g.form ? g.form + ' — ' : '') + (g.explanation || ''),
      (g.examples && g.examples[0]) ? g.examples[0].target + ' — ' + (g.examples[0].en || '') : '');
    saveSrs(); e.target.textContent = 'In review deck ✓';
    $('#grammarMsg').textContent = 'Added to your flashcard deck — it will appear in Flashcards when due.';
  });
  $('#grammarConfused').addEventListener('click', e => {
    const now = !(drafts[flagKey] || {}).confused;
    drafts[flagKey] = { confused:now, lang:profile.active, title:g.title, updated:Date.now() };
    saveDrafts();
    e.target.textContent = now ? 'Flagged: still confusing ✓' : "Still don't understand";
    e.target.setAttribute('aria-pressed', String(now));
    $('#grammarMsg').textContent = now
      ? 'Flagged. It stays marked in the grammar list, and the tutor prompt builder will mention it.'
      : 'Flag removed — nice, it clicked.';
  });
  if (ex && ex.options){
    $$('[data-ex-opt]').forEach(btn => btn.addEventListener('click', () => {
      const chosen = parseInt(btn.getAttribute('data-ex-opt'), 10);
      const correct = chosen === ex.answer;
      $$('[data-ex-opt]').forEach((b, i) => {
        b.disabled = true;
        if (i === ex.answer) b.classList.add('correct');
        else if (i === chosen) b.classList.add('wrong');
      });
      $('#grammarExerciseResult').innerHTML =
        `<p><strong>${correct ? 'Correct ✓' : 'Not quite — the correct answer is highlighted.'}</strong></p>` +
        ex.options.map((o, i) => `<p class="explain"><strong>${esc(o)}:</strong> ${esc((ex.explanations || [])[i] || (i === ex.answer ? 'Correct.' : ''))}</p>`).join('');
      logActivity('grammar', g.title + ' exercise', correct ? 100 : 0);
      if (!correct) recordMistake('grammar', g.category || g.title, ex.question, ex.options[chosen], ex.options[ex.answer]);
    }));
  }
}

/* ---------------- Reading room ---------------- */
async function viewReading(){
  setApp(loadingHtml(activeLang().name + ' reading'));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(`<h1>Reading</h1>${packErrorHtml(profile.active)}`); return; }
  setApp(`
    <h1>${esc(activeLang().name)} reading room</h1>
    <p class="muted">Graded passages with optional translation, tap-a-word dictionary help and comprehension questions.</p>
    <div class="list">${pack.readings.length ? pack.readings.map(r => `
      <a class="card card-link" href="#/reading/${encodeURIComponent(r.id)}">
        <strong>${esc(r.title)}</strong>
        <span class="chip">${esc(r.level || '')}</span>${r.topic ? `<span class="chip">${esc(r.topic)}</span>` : ''}
        <span class="chip">${r.minutes || 3} min</span>
        ${(drafts['reading-done:' + r.id] || {}).completed ? '<span class="chip gold">completed ✓</span>' : ''}
      </a>`).join('') : '<div class="empty">No readings in this pack yet.</div>'}
    </div>`);
}
function tokenise(text){
  /* Latin scripts: word tokens. CJK: character tokens (glossary/vocab lookup
     still matches multi-character words via the surrounding-text search). */
  if (profile.active === 'ja' || profile.active === 'zh')
    return String(text).split('').map(ch => ({ text:ch, word:/[\p{L}\p{N}]/u.test(ch) }));
  return String(text).split(/(\s+)/).filter(Boolean).map(part => ({ text:part, word:/[\p{L}\p{N}]/u.test(part) }));
}
async function viewReadingDetail(id){
  setApp(loadingHtml('reading passage'));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(packErrorHtml(profile.active)); return; }
  const r = pack.readings.find(x => x.id === id);
  if (!r){ setApp('<div class="empty"><h1>Reading not found</h1><p><a class="btn" href="#/reading">All readings</a></p></div>'); return; }
  const doneKey = 'reading-done:' + r.id;
  let showTranslation = false;
  const renderPassage = () => {
    $('#passageBox').innerHTML = (r.paragraphs || []).map(p => `
      <p class="passage" lang="${profile.active}">${tokenise(p.target).map(t =>
        t.word ? `<span class="tok" tabindex="0" role="button" data-tok="${esc(t.text)}" aria-label="Look up ${esc(t.text)}">${esc(t.text)}</span>` : esc(t.text)).join('')}</p>
      ${showTranslation && p.en ? `<p class="translation">${esc(p.en)}</p>` : ''}`).join('');
    $$('[data-tok]').forEach(el => {
      const lookup = () => miniDict(el.getAttribute('data-tok'), pack, r);
      el.addEventListener('click', lookup);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); lookup(); } });
    });
  };
  setApp(`
    <p><a href="#/reading">← Reading</a></p>
    <div class="card">
      <h1 style="font-size:2rem">${esc(r.title)}</h1>
      <div><span class="chip gold">${esc(r.level || '')}</span>${r.topic ? `<span class="chip">${esc(r.topic)}</span>` : ''}
      <span class="chip">${r.minutes || 3} min</span></div>
      <div class="btn-row">
        <button class="btn secondary small" id="toggleTranslation" aria-pressed="false">Show translation</button>
        ${ttsBtn((r.paragraphs || []).map(p => p.target).join(' '), profile.active, 'whole passage')}
        <button class="btn secondary small" id="markRead">${(drafts[doneKey] || {}).completed ? 'Completed ✓' : 'Mark complete'}</button>
      </div>
      <p class="small muted">Tap or click any word for a mini-dictionary (passage glossary first, then the vocabulary pack).</p>
      <div id="passageBox"></div>
      <div id="miniDict" aria-live="polite"></div>
    </div>
    ${(r.questions || []).length ? `<section class="card" style="margin-top:1rem">
      <h2 style="margin-top:0">Comprehension</h2>
      <div id="readingQuiz">${r.questions.map((q, qi) => `
        <fieldset style="border:0;padding:0;margin:0 0 1rem"><legend><strong>${qi + 1}. ${esc(q.q)}</strong></legend>
        ${q.options.map((o, oi) => `<button class="option" data-rq="${qi}" data-ro="${oi}">${esc(o)}</button>`).join('')}
        <div class="explain" id="rqExplain-${qi}"></div></fieldset>`).join('')}
      </div>
      <p id="readingScore" role="status"></p>
    </section>` : ''}
    ${provenanceHtml(r.provenance)}
  `);
  renderPassage();
  $('#toggleTranslation').addEventListener('click', e => {
    showTranslation = !showTranslation;
    e.target.textContent = showTranslation ? 'Hide translation' : 'Show translation';
    e.target.setAttribute('aria-pressed', String(showTranslation));
    renderPassage();
  });
  $('#markRead').addEventListener('click', e => {
    drafts[doneKey] = { completed:true, lang:profile.active, title:r.title, updated:Date.now() };
    saveDrafts(); e.target.textContent = 'Completed ✓';
    logActivity('reading', 'Completed reading: ' + r.title);
  });
  if ((r.questions || []).length){
    const answered = {};
    $$('[data-rq]').forEach(btn => btn.addEventListener('click', () => {
      const qi = parseInt(btn.getAttribute('data-rq'), 10);
      const oi = parseInt(btn.getAttribute('data-ro'), 10);
      if (answered[qi] !== undefined) return;
      answered[qi] = oi;
      const q = r.questions[qi];
      $$(`[data-rq="${qi}"]`).forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) b.classList.add('correct');
        else if (i === oi) b.classList.add('wrong');
      });
      $('#rqExplain-' + qi).textContent = q.explanation || '';
      if (oi !== q.answer) recordMistake('reading', r.topic || r.title, q.q, q.options[oi], q.options[q.answer]);
      if (Object.keys(answered).length === r.questions.length){
        const score = Math.round(r.questions.filter((qq, i) => answered[i] === qq.answer).length / r.questions.length * 100);
        $('#readingScore').innerHTML = `<strong>Score: ${score}%</strong> — ${score >= 80 ? 'excellent comprehension.' : 're-read with the translation on, then try again another day.'}`;
        logActivity('reading', r.title + ' comprehension', score);
      }
    }));
  }
}
async function miniDict(token, pack, reading){
  const box = $('#miniDict');
  const clean = token.replace(/[^\p{L}\p{N}'’-]/gu, '');
  const glossary = (reading && reading.glossary) || {};
  let html = '';
  const glossHit = glossary[token] || glossary[clean] ||
    Object.keys(glossary).find(k => k.includes(clean) && clean.length > 1);
  if (glossHit){
    const key = glossary[token] || glossary[clean] ? (glossary[token] ? token : clean) : glossHit;
    html = `<div class="mini-dict"><span class="headword" lang="${profile.active}">${esc(key)}</span>
      <p>${esc(glossary[key])}</p><p class="small muted">From this passage's glossary.</p>
      ${ttsBtn(key, profile.active)}</div>`;
  } else {
    const vocabHit = pack.vocab.find(v => v.headword === clean) ||
      pack.vocab.find(v => clean.length > 1 && (v.headword.includes(clean) || clean.includes(v.headword)));
    if (vocabHit){
      html = `<div class="mini-dict"><span class="headword" lang="${profile.active}">${esc(vocabHit.headword)}</span>
        ${vocabHit.reading ? `<span class="reading" lang="${profile.active}"> ${esc(vocabHit.reading)}</span>` : ''}
        <p>${esc(vocabHit.gloss)}</p><div>${vocabMetaChips(vocabHit)}</div>
        <div class="btn-row">${ttsBtn(vocabHit.headword, profile.active)}
        <a class="btn secondary small" href="#/vocab/${encodeURIComponent(vocabHit.id)}">Full word page</a>
        <button class="btn small" id="miniSave">Save to deck</button></div></div>`;
      box.innerHTML = html;
      const save = $('#miniSave');
      if (save) save.addEventListener('click', () => { saveWordToDeck(vocabHit); save.textContent = 'Saved ✓'; });
      return;
    }
    html = `<div class="mini-dict"><span class="headword" lang="${profile.active}">${esc(token)}</span>
      <p class="muted">Not in this passage's glossary or the starter vocabulary pack.
      Try the <a href="#/vocab">vocabulary explorer</a> — it also searches the imported dictionary.</p>
      ${ttsBtn(token, profile.active)}</div>`;
  }
  box.innerHTML = html;
}

/* ---------------- Quick drills ----------------
   Generated fresh from pack data each session: vocabulary MCQ, fill-the-
   blank (headword blanked out of its example), grammar choice (from grammar
   exercises) and sentence ordering (shuffled example chunks). 10 questions,
   explanations, mistakes recorded with skill + topic. */
function buildDrills(pack){
  const questions = [];
  const vocab = pack.vocab.filter(v => v.headword && v.gloss);
  const withExample = vocab.filter(v => v.example && v.example.target && v.example.target.includes(v.headword));
  const kinds = ['vocab','fill','grammar','order'];
  let guard = 0;
  while (questions.length < 10 && guard++ < 200){
    const kind = kinds[questions.length % kinds.length];
    if (kind === 'vocab' && vocab.length >= 4){
      const v = vocab[Math.floor(Math.random() * vocab.length)];
      const distractors = sample(vocab.filter(x => x.id !== v.id && x.gloss !== v.gloss), 3);
      if (distractors.length < 3) continue;
      const options = shuffle([v.gloss].concat(distractors.map(d => d.gloss)));
      questions.push({ kind, skill:'vocabulary', topic:v.topic || v.pos || 'vocabulary',
        prompt:`What does “${v.headword}”${v.reading && v.reading !== v.headword ? ' (' + v.reading + ')' : ''} mean?`,
        options, answer:options.indexOf(v.gloss),
        explanation:`${v.headword} = ${v.gloss}${v.example ? '. Example: ' + v.example.target + ' — ' + (v.example.en || '') : ''}` });
    } else if (kind === 'fill' && withExample.length >= 4){
      const v = withExample[Math.floor(Math.random() * withExample.length)];
      const distractors = sample(vocab.filter(x => x.id !== v.id), 3);
      if (distractors.length < 3) continue;
      const options = shuffle([v.headword].concat(distractors.map(d => d.headword)));
      questions.push({ kind, skill:'vocabulary', topic:v.topic || 'fill the blank',
        prompt:'Fill the blank: ' + v.example.target.replace(v.headword, '＿＿＿＿') +
          (v.example.en ? '\n(' + v.example.en + ')' : ''),
        options, answer:options.indexOf(v.headword),
        explanation:`The missing word is ${v.headword} (${v.gloss}). Full sentence: ${v.example.target}` });
    } else if (kind === 'grammar' && pack.grammar.some(g => g.exercise && g.exercise.options)){
      const pool = pack.grammar.filter(g => g.exercise && g.exercise.options);
      const g = pool[Math.floor(Math.random() * pool.length)];
      questions.push({ kind, skill:'grammar', topic:g.category || g.title,
        prompt:g.exercise.question, options:g.exercise.options.slice(), answer:g.exercise.answer,
        explanation:(g.exercise.explanations || [])[g.exercise.answer] || ('From: ' + g.title),
        optionExplanations:g.exercise.explanations || [] });
    } else if (kind === 'order' && withExample.length){
      const v = withExample[Math.floor(Math.random() * withExample.length)];
      const sentence = v.example.target;
      let chunks = sentence.split(/\s+/).filter(Boolean);
      if (chunks.length < 3) /* CJK: chunk by characters, capped for sanity */
        chunks = sentence.replace(/[。！？.!?]+$/, '').split('').slice(0, 10);
      if (chunks.length < 3 || chunks.length > 12) continue;
      questions.push({ kind, skill:'sentence ordering', topic:v.topic || 'word order',
        prompt:'Put the chunks in the correct order' + (v.example.en ? ' — “' + v.example.en + '”' : ''),
        chunks, answerText:chunks.join(profile.active === 'ja' || profile.active === 'zh' ? '' : ' '),
        explanation:'Correct order: ' + sentence });
    }
  }
  return questions;
}
const drillSession = { questions:[], index:0, score:0, answered:false, built:[], lang:null };
async function viewDrills(){
  setApp(loadingHtml(activeLang().name + ' drills'));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(`<h1>Drills</h1>${packErrorHtml(profile.active)}`); return; }
  if (!pack.vocab.length){ setApp('<h1>Drills</h1><div class="empty">This pack has no vocabulary yet, so drills cannot be generated.</div>'); return; }
  drillSession.questions = buildDrills(pack);
  drillSession.index = 0; drillSession.score = 0; drillSession.answered = false; drillSession.lang = profile.active;
  renderDrill();
}
function renderDrill(){
  const { questions, index } = drillSession;
  if (index >= questions.length){
    const pct = questions.length ? Math.round(drillSession.score / questions.length * 100) : 0;
    setApp(`<h1>Drills complete</h1><div class="card center">
      <div class="stat" style="border:0;box-shadow:none"><div class="num">${drillSession.score}/${questions.length}</div>
      <div class="lbl">${pct}% correct</div></div>
      <p class="muted">Mistakes were saved to your weak-areas list on the dashboard.</p>
      <div class="btn-row" style="justify-content:center">
        <button class="btn gold" id="drillAgain">Another 10 questions</button>
        <a class="btn secondary" href="#/dashboard">Dashboard</a>
        <a class="btn secondary" href="#/flashcards">Review flashcards</a>
      </div></div>`);
    $('#drillAgain').addEventListener('click', render);
    return;
  }
  const q = questions[index];
  drillSession.answered = false; drillSession.built = [];
  const kindLabel = { vocab:'Vocabulary', fill:'Fill the blank', grammar:'Grammar', order:'Sentence ordering' }[q.kind];
  setApp(`
    <h1>Quick drills — ${esc(activeLang().name)}</h1>
    <p class="small muted">Question ${index + 1} of ${questions.length} · ${kindLabel} · score so far ${drillSession.score}</p>
    <div class="progressbar"><i style="width:${Math.round(index / questions.length * 100)}%"></i></div>
    <section class="card" style="margin-top:1rem">
      <p class="target-text" style="white-space:pre-line" lang="${profile.active}">${esc(q.prompt)}</p>
      ${q.kind === 'order' ? `
        <div class="answer-line" id="orderAnswer" aria-live="polite"><span class="muted small">Tap chunks below to build the sentence…</span></div>
        <div class="chunk-row" id="orderChunks">${shuffle(q.chunks.map((c, i) => ({ c, i }))).map(x =>
          `<button class="chunk" data-chunk="${esc(x.c)}" lang="${profile.active}">${esc(x.c)}</button>`).join('')}
        </div>
        <div class="btn-row"><button class="btn" id="orderCheck">Check order</button>
        <button class="btn secondary" id="orderReset">Reset</button></div>`
      : `<div id="drillOptions">${q.options.map((o, i) =>
          `<button class="option" data-drill-opt="${i}" lang="${profile.active}">${esc(o)}</button>`).join('')}</div>`}
      <div id="drillResult" aria-live="polite"></div>
    </section>`);
  const finish = (correct, chosenText, correctText) => {
    if (drillSession.answered) return;
    drillSession.answered = true;
    if (correct) drillSession.score++;
    else recordMistake(q.skill, q.topic, q.prompt, chosenText, correctText);
    $('#drillResult').innerHTML = `
      <p><strong>${correct ? 'Correct ✓' : 'Not quite.'}</strong></p>
      <p class="explain">${esc(q.explanation)}</p>
      ${q.optionExplanations ? q.options.map((o, i) =>
        `<p class="explain"><strong>${esc(o)}:</strong> ${esc(q.optionExplanations[i] || '')}</p>`).join('') : ''}
      <button class="btn gold" id="drillNext">${index + 1 >= questions.length ? 'See result' : 'Next question'}</button>`;
    $('#drillNext').addEventListener('click', () => {
      drillSession.index++;
      if (drillSession.index >= questions.length)
        logActivity('drills', 'Drill session ' + drillSession.score + '/' + questions.length,
          Math.round(drillSession.score / questions.length * 100));
      renderDrill();
    });
    $('#drillNext').focus();
  };
  if (q.kind === 'order'){
    const sep = profile.active === 'ja' || profile.active === 'zh' ? '' : ' ';
    const paint = () => {
      $('#orderAnswer').innerHTML = drillSession.built.length
        ? `<span class="target-text" lang="${profile.active}">${esc(drillSession.built.join(sep))}</span>`
        : '<span class="muted small">Tap chunks below to build the sentence…</span>';
    };
    $$('[data-chunk]').forEach(b => b.addEventListener('click', () => {
      if (drillSession.answered) return;
      drillSession.built.push(b.getAttribute('data-chunk'));
      b.classList.add('used'); paint();
    }));
    $('#orderReset').addEventListener('click', () => {
      if (drillSession.answered) return;
      drillSession.built = [];
      $$('[data-chunk]').forEach(b => b.classList.remove('used')); paint();
    });
    $('#orderCheck').addEventListener('click', () => {
      const built = drillSession.built.join(sep);
      finish(built === q.answerText, built, q.answerText);
    });
  } else {
    $$('[data-drill-opt]').forEach(btn => btn.addEventListener('click', () => {
      if (drillSession.answered) return;
      const chosen = parseInt(btn.getAttribute('data-drill-opt'), 10);
      $$('[data-drill-opt]').forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) b.classList.add('correct');
        else if (i === chosen) b.classList.add('wrong');
      });
      finish(chosen === q.answer, q.options[chosen], q.options[q.answer]);
    }));
  }
}

/* ---------------- Characters & pronunciation (+ listening drill) ---------------- */
async function viewCharacters(){
  setApp(loadingHtml(activeLang().name + ' characters'));
  const pack = await loadPack(profile.active);
  const kanji = profile.active === 'ja' ? await loadKanji() : null;
  if (!pack && !kanji){ setApp(`<h1>Characters &amp; pronunciation</h1>${packErrorHtml(profile.active)}`); return; }
  const chars = pack ? pack.characters : { title:'Characters', intro:'', groups:[], notes:[] };
  const pron = pack ? pack.pronunciation : { title:'Pronunciation', points:[] };
  setApp(`
    <h1>${esc(chars.title || activeLang().name + ' characters')}</h1>
    ${chars.intro ? `<p class="muted">${esc(chars.intro)}</p>` : ''}
    <p class="small muted">All audio here is <strong>synthetic speech</strong> from your browser
    (${esc(activeLang().tts)}) — helpful for practice, not a native-speaker recording.</p>
    ${(chars.groups || []).map(group => `
      <h2>${esc(group.title)}</h2>
      <div class="char-grid">${(group.items || []).map(item => `
        <div class="char-cell">
          <div class="char" lang="${profile.active}">${esc(item.char)}</div>
          <div class="reading">${esc(item.reading || '')}</div>
          ${item.meaning ? `<div class="small muted">${esc(item.meaning)}</div>` : ''}
          <button class="btn secondary small tts-btn" data-speak="${esc(item.char)}" data-speak-lang="${profile.active}"
            aria-label="Listen (synthetic speech): ${esc(item.char)}">▶ Synthetic</button>
        </div>`).join('')}
      </div>`).join('')}
    ${(chars.notes || []).length ? `<div class="notice"><strong>Notes</strong><ul>${chars.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}

    ${kanji ? `<h2>Kanji dictionary (${esc(kanji.source)})</h2>
      <p class="muted">${kanji.count.toLocaleString()} kanji · licence ${esc(kanji.license)}.
      Search by character, on/kun reading or English meaning.</p>
      <label class="field"><span>Search kanji</span>
        <input type="search" id="kanjiSearch" placeholder="日, ニチ, ひ, sun…" autocomplete="off"></label>
      <p class="small muted" id="kanjiCount" role="status"></p>
      <div class="kanji-grid" id="kanjiGrid"></div>`
    : profile.active === 'ja' ? '<div class="notice">The imported kanji dictionary (data/imported/kanji.json) is not available yet — kana above still works.</div>' : ''}

    <h2>${esc(pron.title || 'Pronunciation')}</h2>
    <div class="grid grid-2">${(pron.points || []).map(p => `
      <article class="card"><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>
      ${(p.examples || []).map(e => `<p><span class="target-text" lang="${profile.active}">${esc(e)}</span>
        ${ttsBtn(e, profile.active, 'pronunciation example')}</p>`).join('')}
      </article>`).join('') || '<p class="muted">No pronunciation points in this pack yet.</p>'}
    </div>

    <section class="card" style="margin-top:1.2rem">
      <h2 style="margin-top:0">Listening drill <span class="chip">synthetic speech</span></h2>
      <p class="muted">Hear a word (browser speech synthesis, labelled synthetic) and choose its meaning.</p>
      <div id="listeningBox"><button class="btn gold" id="listeningStart">Start listening drill</button></div>
    </section>
  `);
  if (kanji){
    const runKanji = () => {
      const q = $('#kanjiSearch').value.trim().toLowerCase();
      const matches = q ? kanji.entries.filter(k => k._search.includes(q)) : kanji.entries;
      const shown = matches.slice(0, 120);
      $('#kanjiCount').textContent = matches.length.toLocaleString() + ' kanji' +
        (matches.length > shown.length ? ' — showing first ' + shown.length + ', refine your search' : '');
      $('#kanjiGrid').innerHTML = shown.map(k => `<div class="kanji-cell">
        <div class="char" lang="ja">${esc(k.char)}</div>
        <div class="small">${esc(k.meaning)}</div>
        <div class="small muted" lang="ja">音 ${esc(k.on || '—')}<br>訓 ${esc(k.kun || '—')}</div>
        <div class="small muted">${k.strokes != null ? k.strokes + ' strokes' : ''}${k.grade != null ? ' · grade ' + k.grade : ''}</div>
        <button class="btn secondary small tts-btn" data-speak="${esc(k.char)}" data-speak-lang="ja"
          aria-label="Listen (synthetic speech): ${esc(k.char)}">▶ Synthetic</button>
      </div>`).join('') || '<div class="empty">No kanji match that search.</div>';
    };
    $('#kanjiSearch').addEventListener('input', runKanji);
    runKanji();
  }
  const startBtn = $('#listeningStart');
  if (startBtn) startBtn.addEventListener('click', () => listeningRound(pack, 0, 0));
}
function listeningRound(pack, round, score){
  const box = $('#listeningBox'); if (!box) return;
  const vocab = pack ? pack.vocab.filter(v => v.headword && v.gloss) : [];
  if (vocab.length < 4){ box.innerHTML = '<p class="muted">Not enough vocabulary in this pack for a listening drill yet.</p>'; return; }
  if (round >= 5){
    box.innerHTML = `<p><strong>Listening score: ${score}/5</strong> (synthetic speech)</p>
      <button class="btn" id="listeningAgain">Play again</button>`;
    logActivity('characters', 'Listening drill ' + score + '/5', score * 20);
    $('#listeningAgain').addEventListener('click', () => listeningRound(pack, 0, 0));
    return;
  }
  const v = vocab[Math.floor(Math.random() * vocab.length)];
  const options = shuffle([v].concat(sample(vocab.filter(x => x.id !== v.id), 3)));
  box.innerHTML = `
    <p class="small muted">Question ${round + 1} of 5 · score ${score}</p>
    <div class="btn-row"><button class="btn gold" id="listeningPlay">▶ Hear the word (synthetic speech)</button></div>
    <div>${options.map((o, i) => `<button class="option" data-listen-opt="${i}">${esc(o.gloss)}</button>`).join('')}</div>
    <div id="listeningResult" aria-live="polite"></div>`;
  const play = () => speak(v.headword, profile.active);
  $('#listeningPlay').addEventListener('click', play);
  play();
  $$('[data-listen-opt]').forEach(btn => btn.addEventListener('click', () => {
    const chosen = options[parseInt(btn.getAttribute('data-listen-opt'), 10)];
    const correct = chosen.id === v.id;
    $$('[data-listen-opt]').forEach((b, i) => {
      b.disabled = true;
      if (options[i].id === v.id) b.classList.add('correct');
      else if (options[i].id === chosen.id) b.classList.add('wrong');
    });
    if (!correct) recordMistake('listening', v.topic || 'vocabulary', 'Heard: ' + v.headword, chosen.gloss, v.gloss);
    $('#listeningResult').innerHTML = `<p><strong>${correct ? 'Correct ✓' : 'Not quite.'}</strong>
      <span class="target-text" lang="${profile.active}">${esc(v.headword)}</span>
      ${v.reading ? '(' + esc(v.reading) + ')' : ''} = ${esc(v.gloss)}</p>
      <button class="btn gold" id="listeningNext">${round + 1 >= 5 ? 'See result' : 'Next'}</button>`;
    $('#listeningNext').addEventListener('click', () => listeningRound(pack, round + 1, score + (correct ? 1 : 0)));
  }));
}

/* ---------------- Speaking & writing ----------------
   Honest by design: typed practice + self-review checklist. There is NO
   automatic scoring here and we say so — paste your text into your own AI
   assistant via the tutor prompt builder if you want corrections. */
async function viewPractice(kind){
  const isSpeaking = kind === 'speaking';
  setApp(loadingHtml(activeLang().name + ' ' + kind));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(`<h1>${isSpeaking ? 'Speaking' : 'Writing'}</h1>${packErrorHtml(profile.active)}`); return; }
  const tasks = isSpeaking ? pack.speaking : pack.writing;
  setApp(`
    <h1>${esc(activeLang().name)} ${kind} practice</h1>
    <div class="notice"><strong>No fake AI scoring.</strong> This page cannot hear or grade you.
    Write your response, review it honestly against the checklist, save it, and — if you want
    corrections — take it to the <a href="#/tutor">tutor prompt builder</a> and paste it into your own AI assistant.</div>
    ${tasks.length ? tasks.map(t => practiceTaskHtml(kind, t)).join('')
      : '<div class="empty">No ' + kind + ' tasks in this pack yet.</div>'}
  `);
  tasks.forEach(t => bindPracticeTask(kind, t));
}
function practiceTaskHtml(kind, t){
  const key = kind + ':' + t.id;
  const draft = drafts[key] || { text:'', checks:[], completed:false };
  const checklist = t.checklist || [];
  return `<section class="card" style="margin-bottom:1rem" data-task="${esc(t.id)}">
    <h2 style="margin-top:0">${esc(t.title)} <span class="chip">${esc(t.level || '')}</span>
      ${draft.completed ? '<span class="chip gold">completed ✓</span>' : ''}</h2>
    ${t.scenario ? `<p><strong>Scenario:</strong> ${esc(t.scenario)}</p>` : ''}
    ${t.task ? `<p><strong>Task:</strong> ${esc(t.task)}</p>` : ''}
    ${(t.prompts || []).length ? `<h3>Prompts — answer each in ${esc(activeLang().name)}</h3>
      <ol>${t.prompts.map(p => `<li><span class="target-text" lang="${profile.active}">${esc(p)}</span> ${ttsBtn(p, profile.active, 'speaking prompt')}</li>`).join('')}</ol>` : ''}
    ${t.modelOutline ? `<details><summary><strong>Model outline</strong> (try first, then peek)</summary><p>${esc(t.modelOutline)}</p></details>` : ''}
    <label class="field"><span>${kind === 'speaking' ? 'Type what you would say (or notes after speaking aloud)' : 'Your writing'}</span>
      <textarea data-draft-text lang="${profile.active}" placeholder="Write in ${esc(activeLang().name)}…">${esc(draft.text || '')}</textarea></label>
    ${checklist.length ? `<fieldset style="border:0;padding:0"><legend><strong>Self-review checklist</strong></legend>
      ${checklist.map((c, i) => `<label style="display:block;margin:.35rem 0">
        <input type="checkbox" data-draft-check="${i}"${(draft.checks || [])[i] ? ' checked' : ''}> ${esc(c)}</label>`).join('')}
      </fieldset>` : ''}
    <div class="btn-row">
      <button class="btn secondary small" data-draft-save>Save draft</button>
      <button class="btn small" data-draft-complete>${draft.completed ? 'Completed ✓ (save again)' : 'Mark complete'}</button>
      ${kind === 'speaking' ? '<button class="btn secondary small" data-draft-speak>▶ Hear my text (synthetic speech)</button>' : ''}
      <span class="small muted" data-draft-msg role="status">${draft.updated ? 'Last saved ' + new Date(draft.updated).toLocaleString() : ''}</span>
    </div>
  </section>`;
}
function bindPracticeTask(kind, t){
  const root = $(`[data-task="${CSS.escape(t.id)}"]`);
  if (!root) return;
  const key = kind + ':' + t.id;
  const collect = completed => {
    const prev = drafts[key] || {};
    drafts[key] = {
      text:$('[data-draft-text]', root).value,
      checks:$$('[data-draft-check]', root).map(c => c.checked),
      completed: completed || prev.completed || false,
      lang:profile.active, title:t.title, updated:Date.now()
    };
    saveDrafts();
    $('[data-draft-msg]', root).textContent = 'Saved on this device ✓ ' + new Date().toLocaleTimeString();
  };
  $('[data-draft-save]', root).addEventListener('click', () => collect(false));
  $('[data-draft-complete]', root).addEventListener('click', e => {
    collect(true);
    e.target.textContent = 'Completed ✓';
    logActivity(kind, 'Completed ' + kind + ' task: ' + t.title);
  });
  const speakBtn = $('[data-draft-speak]', root);
  if (speakBtn) speakBtn.addEventListener('click', () =>
    speak($('[data-draft-text]', root).value || t.title, profile.active));
  /* Autosave typing (debounced) so a reload never loses a draft. */
  let timer;
  $('[data-draft-text]', root).addEventListener('input', () => {
    clearTimeout(timer); timer = setTimeout(() => collect(false), 800);
  });
}

/* ---------------- Exam centre ---------------- */
const examSession = { started:false, index:0, answers:{}, submitted:false, deadline:0, lang:null };
async function viewExam(){
  setApp(loadingHtml('exam centre'));
  const pack = await loadPack(profile.active);
  if (!pack){ setApp(`<h1>Exam centre</h1>${packErrorHtml(profile.active)}`); return; }
  const exam = pack.exam || { questions:[] };
  if (examSession.lang !== profile.active){ examSession.started = false; examSession.lang = profile.active; }
  if (!exam.questions || !exam.questions.length){
    setApp(`<h1>Exam centre — ${esc(activeLang().name)}</h1>
      <div class="empty">No practice exam in this pack yet.</div>`); return;
  }
  if (!examSession.started){
    setApp(`
      <h1>${esc(exam.title || activeLang().exam)}</h1>
      <div class="notice"><strong>Unofficial original practice — not an official test.</strong>
      ${esc(exam.note || 'These questions were written for Lingua Atlas in the general style of the exam. A score here does not predict or equal an official result.')}</div>
      <div class="card">
        <p><strong>${exam.questions.length} questions</strong> · <strong>${exam.minutes || 10} minutes</strong> ·
        skills: ${esc([...new Set(exam.questions.map(q => q.skill).filter(Boolean))].join(', ') || 'mixed')}</p>
        <p class="muted">The timer starts when you press start and submits automatically at zero.
        You can move between questions freely before submitting.</p>
        <button class="btn gold" id="examStart">Start timed practice</button>
      </div>`);
    $('#examStart').addEventListener('click', () => {
      examSession.started = true; examSession.submitted = false;
      examSession.index = 0; examSession.answers = {};
      examSession.deadline = Date.now() + (exam.minutes || 10) * 60 * 1000;
      renderExam(pack);
    });
    return;
  }
  renderExam(pack);
}
function renderExam(pack){
  const exam = pack.exam;
  const qs = exam.questions;
  if (examSession.submitted){
    const correct = qs.filter((q, i) => examSession.answers[i] === q.answer).length;
    const pct = Math.round(correct / qs.length * 100);
    setApp(`
      <h1>Result — ${esc(exam.title || activeLang().exam)}</h1>
      <div class="card center">
        <div class="stat" style="border:0;box-shadow:none"><div class="num">${correct}/${qs.length}</div>
        <div class="lbl">${pct}% · unofficial practice score</div></div>
        <p class="muted">This is original Lingua Atlas practice, not an official ${esc(activeLang().framework)} result.</p>
        <div class="btn-row" style="justify-content:center">
          <button class="btn gold" id="examRetry">Retake</button>
          <a class="btn secondary" href="#/drills">Quick drills</a>
          <a class="btn secondary" href="#/dashboard">Dashboard</a>
        </div>
      </div>
      <h2>Review every question</h2>
      ${qs.map((q, i) => `<section class="card" style="margin-bottom:.8rem">
        <p><strong>${i + 1}.</strong> <span lang="${profile.active}">${esc(q.q)}</span>
        ${q.skill ? `<span class="chip">${esc(q.skill)}</span>` : ''}
        <span class="chip ${examSession.answers[i] === q.answer ? 'gold' : ''}">${examSession.answers[i] === q.answer ? 'correct ✓' : 'incorrect'}</span></p>
        ${q.options.map((o, oi) => `<div class="option${oi === q.answer ? ' correct' : oi === examSession.answers[i] ? ' wrong' : ''}" lang="${profile.active}">${esc(o)}</div>`).join('')}
        ${q.explanation ? `<p class="explain">${esc(q.explanation)}</p>` : ''}
      </section>`).join('')}`);
    $('#examRetry').addEventListener('click', () => { examSession.started = false; render(); });
    return;
  }
  const i = examSession.index;
  const q = qs[i];
  setApp(`
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.6rem">
      <h1 style="margin:0">${esc(exam.title || activeLang().exam)}</h1>
      <div class="timer" id="examTimer" role="timer" aria-label="Time remaining">--:--</div>
    </div>
    <p class="small muted">Unofficial original practice · question ${i + 1} of ${qs.length}${q.skill ? ' · ' + esc(q.skill) : ''} ·
      answered ${Object.keys(examSession.answers).length}/${qs.length}</p>
    <nav class="qnav" aria-label="Question navigation">${qs.map((_, qi) =>
      `<button data-exam-nav="${qi}" class="${examSession.answers[qi] !== undefined ? 'answered' : ''}${qi === i ? ' current' : ''}"
        aria-label="Question ${qi + 1}${examSession.answers[qi] !== undefined ? ' (answered)' : ''}">${qi + 1}</button>`).join('')}
    </nav>
    <section class="card">
      <p class="target-text" lang="${profile.active}">${esc(q.q)}</p>
      ${q.options.map((o, oi) => `<button class="option${examSession.answers[i] === oi ? ' selected' : ''}"
        data-exam-opt="${oi}" lang="${profile.active}" aria-pressed="${examSession.answers[i] === oi}">${esc(o)}</button>`).join('')}
      <div class="btn-row">
        <button class="btn secondary" id="examPrev" ${i === 0 ? 'disabled' : ''}>← Previous</button>
        <button class="btn secondary" id="examNext" ${i === qs.length - 1 ? 'disabled' : ''}>Next →</button>
        <button class="btn gold" id="examSubmit">Submit exam</button>
      </div>
    </section>`);
  const tick = () => {
    const el = $('#examTimer'); if (!el) return;
    const left = Math.max(0, examSession.deadline - Date.now());
    const mm = String(Math.floor(left / 60000)).padStart(2, '0');
    const ss = String(Math.floor(left % 60000 / 1000)).padStart(2, '0');
    el.textContent = mm + ':' + ss;
    el.classList.toggle('low', left < 60000);
    if (left <= 0) submitExam(pack);
  };
  tick();
  examTimer = setInterval(tick, 500);
  $$('[data-exam-nav]').forEach(b => b.addEventListener('click', () => {
    examSession.index = parseInt(b.getAttribute('data-exam-nav'), 10); renderExam(pack);
  }));
  $$('[data-exam-opt]').forEach(b => b.addEventListener('click', () => {
    examSession.answers[i] = parseInt(b.getAttribute('data-exam-opt'), 10);
    renderExam(pack);
  }));
  const prev = $('#examPrev'), next = $('#examNext');
  if (prev) prev.addEventListener('click', () => { examSession.index--; renderExam(pack); });
  if (next) next.addEventListener('click', () => { examSession.index++; renderExam(pack); });
  $('#examSubmit').addEventListener('click', () => {
    const unanswered = qs.length - Object.keys(examSession.answers).length;
    if (unanswered && !confirm(unanswered + ' question(s) unanswered. Submit anyway?')) return;
    submitExam(pack);
  });
}
function submitExam(pack){
  if (examSession.submitted) return;
  examSession.submitted = true;
  clearTimers();
  const qs = pack.exam.questions;
  const correct = qs.filter((q, i) => examSession.answers[i] === q.answer).length;
  qs.forEach((q, i) => {
    if (examSession.answers[i] !== q.answer)
      recordMistake('exam', q.skill || 'exam', q.q,
        examSession.answers[i] !== undefined ? q.options[examSession.answers[i]] : '(no answer)',
        q.options[q.answer]);
  });
  logActivity('exam', (pack.exam.title || 'Practice exam') + ' ' + correct + '/' + qs.length,
    Math.round(correct / qs.length * 100));
  renderExam(pack);
}

/* ---------------- Personal tutor (prompt builder) ---------------- */
function viewTutor(){
  const modes = {
    teacher:'a patient language teacher who teaches one concept at a time and checks understanding with questions',
    'exam coach':'an exam coach who drills me in the style of my target exam and explains every answer',
    conversation:'a friendly conversation partner who keeps me talking in the target language and gently corrects me',
    'writing reviewer':'a writing reviewer who corrects my text, explains each change, and gives a natural alternative',
    dictionary:'a dictionary helper who gives readings, nuance, register, collocations and example sentences'
  };
  setApp(`
    <h1>Personal tutor</h1>
    <div class="notice"><strong>No API key, no hidden AI.</strong> Lingua Atlas is a static site, so it cannot
    chat with you directly — and it will never ask for your API key. Instead it builds a high-quality,
    personalised prompt from your profile, progress and recent mistakes. Copy it into your own AI assistant
    (ChatGPT, Claude, Gemini…) and learn there. Nothing is sent anywhere by this page.</div>
    <div class="card">
      <label class="field"><span>Tutor mode</span>
        <select id="tutorMode">${Object.keys(modes).map(m => `<option>${m}</option>`).join('')}</select></label>
      <label class="field"><span>What do you want to work on today? (optional)</span>
        <input type="text" id="tutorTopic" placeholder="e.g. particles は vs が, job interview, travel phrases…"></label>
      <label class="field"><span>Your generated prompt</span>
        <textarea id="tutorPrompt" style="min-height:16rem" readonly></textarea></label>
      <div class="btn-row">
        <button class="btn gold" id="tutorCopy">Copy prompt</button>
        <span class="small muted" id="tutorMsg" role="status"></span>
      </div>
    </div>`);
  const build = () => {
    const mode = $('#tutorMode').value;
    const topic = $('#tutorTopic').value.trim();
    const weak = weakAreas(5);
    const recent = mistakes.filter(m => m.lang === profile.active).slice(-8);
    const confused = Object.values(drafts).filter(d => d && d.confused && d.lang === profile.active).map(d => d.title);
    const due = dueCards(profile.active).length;
    $('#tutorPrompt').value =
`You are ${modes[mode]} for a learner of ${activeLang().name} (${activeLang().native}).

My profile:
- Level: ${activeLang().framework} ${activeLevel()} (target exam style: ${activeLang().exam} — unofficial practice only, never claim an official score)
- Also learning: ${profile.targets.filter(t => t !== profile.active).map(t => LANGS[t].name).join(', ') || 'nothing else right now'}
- Time today: ${profile.minutes} minutes
- Focus areas: ${profile.focus.join(', ') || 'general'}
- Flashcards due for review: ${due}
- Study streak: ${streakDays()} day(s)
${weak.length ? '- My weak areas (from recorded mistakes): ' + weak.map(w => w[0] + ' ×' + w[1]).join('; ') : '- No weak areas recorded yet'}
${confused.length ? '- Grammar I flagged as still confusing: ' + confused.join('; ') : ''}
${recent.length ? '- Recent mistakes to help me fix:\n' + recent.map(m => '  • [' + m.skill + '/' + m.topic + '] "' + m.question + '" — I chose "' + m.chosen + '", correct was "' + m.correct + '"').join('\n') : ''}
${topic ? '\nToday I want to work on: ' + topic : '\nPlease plan today\'s ' + profile.minutes + '-minute lesson for me.'}

How to teach me:
1. Explain in simple English, with ${activeLang().name} examples (include reading/transcription where helpful).
2. Teach one concept at a time, then ask me a question before moving on.
3. Correct my errors specifically: show my version, the corrected version, and one short reason.
4. Turn my recurring mistakes into 3–5 flashcard-style prompts at the end.
5. Be honest about uncertainty — never invent readings, genders, or exam facts. If unsure, say so.
6. End with a one-line summary of what to review tomorrow.

Start now with your first question or the first step of the lesson.`;
  };
  $('#tutorMode').addEventListener('change', build);
  $('#tutorTopic').addEventListener('input', build);
  build();
  $('#tutorCopy').addEventListener('click', async () => {
    const text = $('#tutorPrompt').value;
    try { await navigator.clipboard.writeText(text); $('#tutorMsg').textContent = 'Copied ✓ — paste it into your AI assistant.'; }
    catch(e){ $('#tutorPrompt').select(); document.execCommand('copy'); $('#tutorMsg').textContent = 'Copied ✓'; }
    logActivity('tutor', 'Built tutor prompt (' + $('#tutorMode').value + ')');
  });
}

/* ---------------- Progress ---------------- */
function viewProgress(){
  const weak = weakAreas(8);
  const history = activity.slice(-30).reverse();
  setApp(`
    <h1>Progress</h1>
    <div class="stat-row">
      <div class="stat"><div class="num">${streakDays()}</div><div class="lbl">Day streak</div></div>
      <div class="stat"><div class="num">${accuracyPct() == null ? '—' : accuracyPct() + '%'}</div><div class="lbl">Average score</div></div>
      <div class="stat"><div class="num">${activity.length}</div><div class="lbl">Study actions</div></div>
      <div class="stat"><div class="num">${Object.keys(srs.cards).length}</div><div class="lbl">Flashcards total</div></div>
      <div class="stat"><div class="num">${dueCards().length}</div><div class="lbl">Due (all languages)</div></div>
    </div>
    <div class="grid grid-2">
      <section class="card"><h2 style="margin-top:0">Last 14 days</h2>${calendarHtml(14)}
        <p class="small muted">Streaks are encouragement, not punishment — a missed day changes nothing about what you know.</p></section>
      <section class="card"><h2 style="margin-top:0">Weak topics in ${esc(activeLang().name)}</h2>
        ${weak.length ? `<table><thead><tr><th>Skill · topic</th><th>Mistakes</th></tr></thead>
          <tbody>${weak.map(w => `<tr><td>${esc(w[0])}</td><td>${w[1]}</td></tr>`).join('')}</tbody></table>`
          : '<p class="muted">No mistakes recorded yet in this language.</p>'}
      </section>
    </div>
    <section class="card" style="margin-top:1rem"><h2 style="margin-top:0">Activity history</h2>
      ${history.length ? `<table><thead><tr><th>When</th><th>Type</th><th>Language</th><th>Detail</th><th>Score</th></tr></thead>
        <tbody>${history.map(a => `<tr><td>${esc(new Date(a.date).toLocaleString())}</td><td>${esc(a.type)}</td>
          <td>${esc((LANGS[a.language] || {}).name || a.language)}</td><td>${esc(a.detail)}</td>
          <td>${a.score == null ? '—' : a.score + '%'}</td></tr>`).join('')}</tbody></table>`
        : '<p class="muted">Nothing yet — your study actions will be listed here.</p>'}
    </section>
    <section class="card" style="margin-top:1rem"><h2 style="margin-top:0">Backup &amp; reset</h2>
      <p class="muted">Everything Lingua Atlas knows about you is in this browser. Export a full backup
      before clearing browser data or switching devices; import restores it exactly.</p>
      <div class="btn-row">
        <button class="btn" id="exportAll">Export full backup JSON</button>
        <label class="btn secondary" style="cursor:pointer">Import backup
          <input type="file" id="importAll" accept="application/json,.json" class="visually-hidden"></label>
        <button class="btn danger" id="resetAll">Reset all data</button>
        <span class="small muted" id="backupMsg" role="status"></span>
      </div>
    </section>`);
  $('#exportAll').addEventListener('click', () =>
    download('lingua-atlas-backup-' + todayKey() + '.json', JSON.stringify({
      app:'lingua-atlas', kind:'full-backup', exported:new Date().toISOString(),
      profile, settings, srs, vocabState, mistakes, activity, drafts
    }, null, 2)));
  $('#importAll').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (d.app !== 'lingua-atlas') throw new Error('That file is not a Lingua Atlas backup.');
      if (d.profile){ profile = Object.assign(defaultProfile(), d.profile); saveProfile(); }
      if (d.settings){ settings = d.settings; saveSettings(); applyTheme(settings.theme || 'light'); }
      if (d.srs){ srs = d.srs; saveSrs(); }
      if (d.vocabState){ vocabState = d.vocabState; saveVocab(); }
      if (d.mistakes){ mistakes = d.mistakes; saveMistakes(); }
      if (d.activity){ activity = d.activity; saveActivity(); }
      if (d.drafts){ drafts = d.drafts; saveDrafts(); }
      flashSession.queue = []; flashSession.lang = null;
      $('#backupMsg').textContent = 'Backup imported ✓ — refreshing…';
      setTimeout(render, 600);
    } catch(err){ $('#backupMsg').textContent = 'Import failed: ' + err.message; }
  });
  $('#resetAll').addEventListener('click', () => {
    if (!confirm('Reset ALL Lingua Atlas data on this device? Profile, flashcards, progress, drafts and mistakes will be deleted. This cannot be undone — export a backup first if unsure.')) return;
    ['la_profile','la_srs','la_vocab_state','la_mistakes','la_activity','la_settings','la_drafts']
      .forEach(k => store.remove(k));
    profile = defaultProfile(); settings = { theme:document.documentElement.dataset.theme };
    srs = { cards:{} }; vocabState = {}; mistakes = []; activity = []; drafts = {};
    flashSession.queue = []; flashSession.lang = null;
    syncHeader(); render();
  });
}

/* ---------------- Sources & licences ---------------- */
async function viewSources(){
  setApp(loadingHtml('source register'));
  const data = await loadSources();
  if (!data){
    setApp(`<h1>Sources &amp; licences</h1>
      <div class="notice error" role="alert"><strong>The source register (data/sources.json) could not be loaded.</strong>
      It may not be published yet. Until it is, treat every dataset in this app as uncredited and check
      each word's provenance panel instead.</div>
      <p>Starter-pack content is original to Lingua Atlas and labelled AI-assisted where it is.
      Imported dictionaries keep their source and licence on every entry.</p>`);
    return;
  }
  const statusLabel = {
    'imported':'Imported — in the app',
    'documented-only':'Documented only — not imported',
    'reference-only':'Reference only — format/curriculum guidance',
    'excluded':'Excluded — deliberately not used'
  };
  const sources = data.sources || [];
  const byStatus = {};
  sources.forEach(s => { (byStatus[s.status || 'documented-only'] = byStatus[s.status || 'documented-only'] || []).push(s); });
  const order = ['imported','documented-only','reference-only','excluded'];
  setApp(`
    <h1>Sources &amp; licences</h1>
    <p class="muted">${esc(data.note || 'Every dataset considered for Lingua Atlas, with its licence and an honest status. A source being listed here does not mean its data is in the app — check the status label.')}
    ${data.generated ? ' Register generated ' + esc(data.generated) + '.' : ''}</p>
    ${order.filter(st => byStatus[st]).map(st => `
      <h2>${esc(statusLabel[st] || st)} <span class="chip">${byStatus[st].length}</span></h2>
      <div class="list">${byStatus[st]
        .slice().sort((a,b) => String(a.language).localeCompare(String(b.language)) || String(a.name).localeCompare(String(b.name)))
        .map(s => `<article class="card">
          <strong>${esc(s.name)}</strong>
          ${s.language ? `<span class="chip">${esc((LANGS[s.language] || {}).name || s.language)}</span>` : ''}
          <span class="chip gold">${esc(statusLabel[s.status] || s.status || '')}</span>
          <table><tbody>
            ${s.license ? `<tr><th scope="row">Licence</th><td>${esc(s.license)}</td></tr>` : ''}
            ${s.use ? `<tr><th scope="row">Use</th><td>${esc(s.use)}</td></tr>` : ''}
            ${s.notes ? `<tr><th scope="row">Notes</th><td>${esc(s.notes)}</td></tr>` : ''}
            ${s.url ? `<tr><th scope="row">Source</th><td><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url)}</a></td></tr>` : ''}
          </tbody></table>
        </article>`).join('')}
      </div>`).join('')}
    ${sources.length ? '' : '<div class="empty">The register is empty.</div>'}
  `);
}

/* ---------------- About / Privacy / Help ---------------- */
function viewAbout(){
  setApp(`
    <h1>About Lingua Atlas</h1>
    <p class="lede" style="font-size:1.15rem"><strong>Sachin Language World — Lingua Atlas.</strong>
    One world. Six languages. One personal language teacher.</p>
    <p>Lingua Atlas brings Japanese (JLPT N5–N1), Mandarin Chinese (HSK 1–9), and German, Spanish,
    French and Italian (CEFR A1–C2) into one calm study space: levelled vocabulary with provenance,
    SM-2 flashcards, a grammar studio, graded reading with tap-a-word help, quick drills, characters
    and pronunciation, speaking and writing practice, timed unofficial exam-style practice, and a
    personal-tutor prompt builder that turns your level and mistakes into a lesson plan for your own
    AI assistant.</p>
    <h2>Principles</h2>
    <ul>
      <li><strong>Honest labels.</strong> AI-assisted content says so. Synthetic speech says so.
      Estimated levels say so. Unofficial exam practice says so. Nothing pretends to be what it is not.</li>
      <li><strong>Provenance.</strong> Imported data keeps its source, licence and record ID on every word.
      The full register is on the <a href="#/sources">Sources &amp; licences</a> page.</li>
      <li><strong>Yours.</strong> No account, no tracking, no server. Your progress lives in your browser
      and can be exported as JSON at any time.</li>
      <li><strong>One teacher, six languages.</strong> One profile, one streak, one weak-areas list —
      switch language in the header and everything follows.</li>
    </ul>
    <h2>What this is not</h2>
    <p>Not an official JLPT, HSK, Goethe, DELE, DELF/DALF, CILS or CELI product, and not affiliated with
    those exam bodies. Practice questions are original. Scores here do not predict official results.
    Speech is browser synthesis, not native-speaker recording. Speaking and writing are self-reviewed —
    there is no automatic grader hiding behind the curtain.</p>
    <div class="btn-row"><a class="btn gold" href="#/onboarding">Start learning</a>
    <a class="btn secondary" href="#/sources">Sources &amp; licences</a></div>`);
}
function viewPrivacy(){
  setApp(`
    <h1>Privacy</h1>
    <p><strong>Short version: your data never leaves this browser.</strong></p>
    <h2>What is stored, and where</h2>
    <p>Lingua Atlas is a static website. There is no account system, no analytics, no advertising,
    no cookies for tracking, and no server receiving your study data. The following is stored in your
    browser's localStorage, on this device only:</p>
    <table><thead><tr><th>Key</th><th>Contents</th></tr></thead><tbody>
      <tr><td><code>la_profile</code></td><td>Target languages, levels, daily minutes, focus areas, flashcard limits</td></tr>
      <tr><td><code>la_srs</code></td><td>Flashcard schedule (SM-2 state)</td></tr>
      <tr><td><code>la_vocab_state</code></td><td>Saved / learned / difficult words and your personal notes</td></tr>
      <tr><td><code>la_mistakes</code></td><td>Questions you got wrong (for weak-areas)</td></tr>
      <tr><td><code>la_activity</code></td><td>Study activity log (for streaks and progress)</td></tr>
      <tr><td><code>la_settings</code></td><td>Theme preference</td></tr>
      <tr><td><code>la_drafts</code></td><td>Speaking/writing drafts, checklists, lesson checklists, flags</td></tr>
    </tbody></table>
    <h2>Network requests</h2>
    <p>The app only fetches its own static files (language packs and the source register) from the
    same site that served this page. The tutor page builds a prompt locally — copying it into an AI
    assistant is your choice, and that assistant's privacy policy then applies. Speech uses your
    browser's built-in synthesis; depending on your browser, voices may be generated on-device or by
    your browser vendor.</p>
    <h2>Your controls</h2>
    <ul>
      <li><a href="#/progress">Export</a> a full JSON backup at any time.</li>
      <li><a href="#/progress">Reset all data</a> deletes every key above from this browser.</li>
      <li>Clearing site data in your browser also removes everything — export first if you want to keep it.</li>
    </ul>`);
}
function viewHelp(){
  setApp(`
    <h1>Help</h1>
    <h2>Getting started</h2>
    <ol>
      <li>Pick a language on the <a href="#/">home page</a> or run <a href="#/onboarding">onboarding</a>
      (defaults: Japanese, JLPT N2, 20 minutes a day).</li>
      <li>Open the <a href="#/dashboard">dashboard</a> and press <strong>Build today's lesson</strong>.</li>
      <li>Save words you want to remember from <a href="#/vocab">Vocabulary</a> — they become
      <a href="#/flashcards">flashcards</a>.</li>
    </ol>
    <h2>How do flashcards decide when to return?</h2>
    <p>They use SM-2, a well-documented spaced-repetition algorithm. <strong>Again</strong> brings a card
    back in about 10 minutes, <strong>Hard</strong> grows its interval slowly, <strong>Good</strong> uses
    your personal easiness factor, and <strong>Easy</strong> pushes it further out. New cards per day and
    maximum reviews are in <a href="#/settings">Settings</a>.</p>
    <h2>Why does a word say “imported dataset”?</h2>
    <p>Alongside the original starter pack, the vocabulary explorer searches an imported open dictionary
    for the active language. Every imported word shows its source, licence, source ID and frequency rank
    on its word page. The <a href="#/sources">Sources &amp; licences</a> page explains what is imported,
    what is only documented, and what was deliberately excluded.</p>
    <h2>Is the exam practice official?</h2>
    <p>No. It is original, unofficial practice written in the general style of JLPT / HSK / Goethe / DELE /
    DELF-DALF / CILS-CELI tasks. It never reproduces protected exam questions, and a score here is not
    an official result or a prediction of one.</p>
    <h2>Does the tutor page send my data to an AI?</h2>
    <p>No. It builds a prompt locally from your profile and mistakes. You copy it into your own AI
    assistant if you choose to. Lingua Atlas has no API key and asks for none.</p>
    <h2>My progress disappeared</h2>
    <p>Progress lives in this browser's localStorage. Private/incognito windows, clearing site data, or a
    different browser/device will not see it. Use <a href="#/progress">Export full backup</a> to move or
    safeguard your data, and import it on the new browser.</p>
    <h2>A language pack failed to load</h2>
    <p>The app shows a clear error and keeps working. Check your connection, make sure you opened the site
    through a web server (not a <code>file://</code> path), then press “Try again”.</p>
    <h2>Keyboard &amp; accessibility</h2>
    <p>Tab through everything, Enter/Space activates controls and reading words, Escape closes the menu.
    The theme toggle respects your system preference on first visit, and animations honour
    <em>prefers-reduced-motion</em>.</p>`);
}

/* ---------------- Boot ---------------- */
initChrome();
syncHeader();
window.addEventListener('hashchange', render);
render();
