# learning_language — handoff notes

## User
- Japanese speaker (signs emails "Shion"). **Always reply in Japanese, concisely.**
- Goal: high TOEFL iBT Writing/Speaking score. Builds a personal app with Claude.
- When telling them about an artifact update, say 「アプリを更新しました」 (never "published"/公開).
- Real Claude calls can't be tested from the container (only mocked); say so when reporting.

## Main app: `toefl-coach.html` (single file, ~2300 lines)
- Claude artifact: slug `f9c9b7ac-f8f8-4fa2-8e4a-05a9c517920a`,
  URL https://claude.ai/artifact/Xr1Bda7hLJdaGt7w4R5cRo, read mode `owner` (no shared_live).
- Publish: `publish_files` with `{as:"index.html", path:"/home/user/learning_language/toefl-coach.html"}`
  and `base_version` = live version (get it with `get_artifact` first; last known `1798683997-eef9`).
- Capabilities declared: `{sample:{images:true}, dictation:{}, tts:{}, db:{}, user:{}, ui:{claims:"all"}}`.
  A new capability must be declared with `declare_capabilities` BEFORE publishing code that uses it.
- Model for Claude calls: `const MODEL='claude-opus-5-5'` (user asked for Opus 5.5). `askJSON(prompt,opt)` wraps `sample.json`.
- Storage: `store` → db `data/users/<uid>` + `/lists/<name>` (phrases, days, drafts), localStorage fallback `toeflCoach.<name>`.
- Git branch `claude/cool-cray-bvb6ei`. Commit trailer lines are given by the session; no model IDs in commits. No PR unless asked.

### Rules learned the hard way
- Prompts live in JS template literals: **never put a backtick character inside prompt text.**
- Always syntax-check before publishing:
  `node -e "const s=require('fs').readFileSync('toefl-coach.html','utf8');[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((x,i)=>{try{new Function(x[1])}catch(e){console.log('SYNTAX',i,e.message)}})"`
  then `node tests/toefl/load.js` (no page errors) and the relevant Playwright tests in `tests/toefl/` (they mock `window.claude.use`).

### Features (Writing view unless noted)
- Modes: Build a Sentence / Write an Email / Academic Discussion. Tasks: `EMAILS`, `DISCUSS`, AI tasks, photo tasks (custom, saved in `drafts`).
- Real-time per-sentence scoring (`coach`, `checkOne`, max 3 parallel; `runOverall` for the live score card). Marks above sentences, tooltip `showAnnTip` (reason, fix, how to reach 5, notebook options, notebook links).
- Vault (`drafts`, per task), submit grading (`submitWriting`, uses the task's High-Scoring Answer as reference).
- Photo scoring (`photoGrade(files, asModel)`): upload/paste/drop; reads task from photo and switches/creates the task; detects High-Scoring Answer images.
- Before/after comparison (`#wCompare`, `wordDiff`, tabs: fix / 5-level / High-Scoring Answer / rewrite).
- Per-task High-Scoring Answer (`#wModel`, `curModel`, `putModel`, `saveModel`, `moreModel` up to 30 phrases, runs by itself right after `saveModel`; `autoMore` completes older answers when ②–④ open, `sMore` does the same for Speaking up to 20; `full:true` = done; shared `moreOf`; test `more.js`). Built-in task 「暖房の修理依頼」 has a preset model + 18 phrases (`task.model.builtin`).
- Key-phrase quizzes (`keyPhrasesHTML`, `wireKeyPhrases(root,list,modelText)`): 応用文で覚える (apply cloze) and 模範解答で穴埋め (cloze in the model text). Grading updates notebook SRS (`GAPS`, box/due).
- Phrase notebook (表現帳): reusable chunks with ~, categories (`PCATS`), `organizePhrases`; links: `log` (used/seen/again), `cases` (how to use per task), `rel` (related). `phraseRe`, `scanWriting`, `#wLinks` (phrases that fit this task).
- Speaking (interview only): same 5 steps, `#sFlow` / `setSStep`, data in the speaking draft (`smodel`, `sres`, `sflow`). ① `#sMain` (45s talk, `#sPlan` flow chart follows the clock, one correction row per sentence `sSentHTML`), ②–⑤ in `#sStep` (`renderSStep`). ⑤ `openSpeak`/`drawSpeak`: 1文ずつ (`spCheck`, hints, listen, `clozeAsk`) then 45秒で通す (`spGrade`; `spTimes` splits 45s by model word count). Guide from `getOutline(task,model)`, `spLocal` when Claude is unavailable. `sTo` routes dictation to ⑤. No model yet → `sMakeModel` (AI or pasted). Test: `speak.js`.

## Learning flow (built)
- Step bar `#wFlow` (①添削 ②模範と比較 ③表現を確認 ④穴埋め ⑤再現), progress in `drafts[id].flow` (`flowSet`, `flowState`, `goStep`).
- Each step shows only its own panel: `setStep(n)` sets `.wg[data-step]`, CSS hides the rest (model answer stays hidden while writing; quiz hides the phrase list; ⑤ hides hints). ②/⑤ use `modelPair` (green = phrase used, gold = not yet) instead of a word diff.
- ③ `#wStudy`: `studyList()` = model phrases + phrases from sentence corrections (`ensureCorr`, cached in `drafts[id].corr` by signature). ④ = text-mode cloze via `wireKeyPhrases(...,onDone)`.
- ⑤ `#wRepro`: hides answer/model (`data-step="5"`), rewrite from memory, local phrase check (`usedIn`) + AI feedback + diff vs model.
- ⑤ guide (user wants it always visible): `#rpNow` card (いまここ, 何のため?, 言いたいこと, sentence chunks with the current one marked, コツ, staged hints: frame → initials → answer) and `#rpMap` (vertical flow chart: a box per part, arrows labelled with the reader's question; labels come from the local `RPROLE` table by part name). Outline: `OLBASE` for the heating task, else `getOutline()` (one Claude call, saved in the `outline` list), `OLGEN` when Claude is unavailable. `rpLocate` finds the current step from the cursor, `rpChunkAt` the current chunk; `rpCheck` corrects each finished sentence. One number per sentence ties together the map, the textarea overlay (`#rpBk`, `rpPaint`) and the corrections (`rpFeed`, in text order, grouped by part; only sentences to fix: `rpOld` keeps a correction while its sentence is rewritten/rechecked, then 直りました fades out); cursor in a finished sentence → 見ている文 + the chunk under the cursor (`L.foc`), hover → `rpHover` lights the sentence in all three places; a △ (`rpBad`) must always show its reason (`rpShort` in the map, `rpIssues` below and in the card). ① `#wNext` also shows the purpose (`next.why`). Layout must not move while rewriting (user complaint): text box on top with fixed height, guide and corrections below, `keepH` keeps panels from shrinking (also ① side panels). Tests: `guide.js`, `still.js`.
- ⑤ layout since 12/26 (replaces the positions above; user: "I mostly understand the structure, learning expressions correctly matters more"): no left column in any step (user: wasted space): the task is one slim small-print strip on top (`#wTaskBox`, `#wSetup` inside its title row), 指示チェック・型・`#wForm` sit in the right column; `#rpMap` is one horizontal row of numbers; corrections (`#rpFb`) are in a sticky right column, never below; the card shows この文で覚える表現 (`rpTargets`, `rpExHTML`), the purpose is folded (`.rpwhy`). `rpHere` = `rpLocate` + hold: a sentence being typed counts as the NEXT step and only moves on strong evidence (it used to jump back one step); `L.rows` = every sentence with its step, `L.cov` = steps covered by a merged sentence; `rpNextChunk` = next chunk to write. `reproCheck(auto)` scores once by itself when the last sentence is written and typing stops (`rpAutoRun`), then by button; score in `#rpSc` and in the records; unused/wrong expressions → `data-rp="drill"`. "—" gets a note on how to type it (--).
- Phone (`pointer:coarse` + small screen, `body.mq`; narrow PC windows keep the full app): only `#mQuiz` (today's reviews, random 20, per-task sets) via `quizRun`; the full app is hidden on phones by the user's request.
- Cloze Japanese: every question shows the whole-sentence translation with the blank's part in 【】 (`clozeJa`, `trHTML`). `trans` map keyed by `trKey(sentence, blank)`; 18 built-in ones are hand-written, others come from `ensureTrans` (one batched Claude call) and are saved in the `trans` list. If the original sentence has no translation yet, `mqItem` uses the `apply` sentence (has `apply_ja`). Test: `trans.js`.
- Cloze grading: `clozeOK` (exact words; contractions expanded, no typo tolerance) and `showCloze` → `clozeDiff` (local: spelling per character, word form, missing/extra/wrong word, order) + a short Claude reason for non-spelling mistakes. Order-only mistakes: `clozeOrd` (which word moves where). `clozeAsk` = pinpoint AI Q&A under every answer (chips from the notes + free text). Test: `mark.js`.
- Cloze △ (user's request): `clozeSlip` = only spelling, spacing or a missing/extra s (`sOnly`), at most 2 places. Stored as '2' in `ans`; not weak, `box` kept, due tomorrow, still written to `errs`, `needOf` 3.5. Articles, prepositions, -ing/-ed stay ×. Always read history through `ansOf` (old × whose last error was only a slip counts as △).
- General patterns: `LIBBASE` (72 built in, 6 per category) + `patterns` list (AI-made, `libGrow`). Panels `#pLib` (PC notebook) and `#mqLib` (phone); study list then `quizRun`. A pattern enters the notebook when first answered (`libAdd`), so the review covers it.
- Review order is by recency, NOT accuracy (user's explicit choice): `needOf`/`byNeed` = last answer wrong (longer miss streak first) > just recovered > untested > correct streak. `isWeak` = last answer wrong, stays in 最近正解していない表現 until answered correctly. Data per phrase: `ans` (last 10, '1'/'0'), `okd` (last correct day), `errs` (last 10 wrong answers `{t,d,v,a,why}`, `v:''` = わからない), all written by `clozeResult(p,good,q,v)`; `errHTML` shows them after answering, on notebook cards and in the phone's 間違いの記録. A correct answer before the due date does not raise `box`. PC: `#pQuiz` (`startCloze`). Test: `weak.js`.
- Notebook phrases keep `ctx/inText/core/apply/apply_ja` so phone quizzes need no AI.
- Tests: `node tests/toefl/flow.js` (desktop flow + phone quiz), `steps.js` (panel visibility, model paste). Older tests' mobile halves no longer apply (phone shows only the quiz).

## Layout rules (UI review)
- `#wFlow` sits above `.wg` at full width (hidden for Build a Sentence), sticky under the header; anything scrolled to needs `scroll-margin-top:96px` (html already has scroll-padding 72px). `stepTop` aligns steps ②–⑤ right under the bar.
- `nextStart()` sets the placeholder and first hint per task kind. One gold (main) button per group; no emoji on quiz buttons.
- Speaking ①: after grading, the result (`#sResult`) moves above `#sPlan` and is scrolled into view; score/levels are kept in `sres`.
- Test: `ui.js` (bar in one row, headings not hidden, no sideways scroll at 1024–1920).

## Added from the user's videos and workbook
- **The GitHub repo is public**: never put the user's answers or pasted workbook text in code, tests, notes or commits. The two interview sets (8 questions) live only in the private `drafts` list of the artifact db.
- Writing 本番モード (`exam('write'|'check'|'')`, `.wg[data-exam]`): no AI, hints or marks while writing; the old answer goes to `drafts[id].prev` (`#wPrev` swaps back). Then `#wSelf` self-check, then `submitWriting`. `live()` = realtime on and not in exam mode; use it instead of reading `#wLive`.
- `submitWriting` returns `top3` (shown first, other corrections folded). `altQuiz(box,srcs)` = every other sentence from memory (Writing ④ and Speaking ④, `altBtn`), local comparison.
- `#wForm` (`formRows`): local counts (words, sentences, long sentences, linkers, would/could, repeats); targets are teachers' advice, not ETS. `#wKit`: sentence starters by tone (`toFriend`).
- Speaking modes `#sModes` (`sTab('lr'|'iv')`). Interview: `QT`/`qType` (4 question types, `#sKind`), sets (`sset`, `sNext`), import (`parseSet`, `addSet`, images via Claude), `smodel.book` is never overwritten by grading, `sfix` = corrected own answer, `suse:'fix'` picks it for ②–⑤, `snote` = earlier corrections.
- Listen and Repeat (`LRSETS`, `lrCmp`, `renderLR`; list `repeat`, sentences stored as JSON in `sj`): 1文ずつ / 少しずつ長く / 本番どおり. Dictation may only start straight from a click or key, so after the audio the mic button gets focus (Space starts it). The score is a local word comparison.
- 採点 tab (`#v-grade`) is where the app opens (no hash). User's explicit wish: at first show ONLY two paste boxes, ① 自分の答え and ② High-Scoring Answer (text or images, `gF`/`gBox`); the problem text and kind are behind `#gMore`. One problem → graded at once (`gGrade` → `gWrite`/`gSpeak`), several or unclear words → cards to confirm in `#gList`; graded ones are folded in `.gold1`. No problem text → Claude infers it (`gAsk`). List in localStorage `toeflCoach.gradeList`. An older answer goes to `prev` (`#wPrev`, `#sPrev2`).
- A High-Scoring Answer must be pasteable everywhere: `#wHS` in Writing ①, anything pasted in Writing ② counts as the model (never switches the task or touches the answer), Speaking ② always shows `sOwnHTML` (`sOwn`, `sOwnImg`, `gOcr`).
- Tests: `newq.js`, `exam.js`, `repeat.js`. Run about 5 tests at a time in parallel (more causes timeouts).

## Next ideas (not requested yet)
- Discussion built-in model answers; Reading section (offered; the user said not now).
