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
  and `base_version` = live version (get it with `get_artifact` first; last known `1798091538-4074`).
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
- Per-task High-Scoring Answer (`#wModel`, `curModel`, `putModel`, `saveModel`, `moreModel` up to 25 phrases). Built-in task 「暖房の修理依頼」 has a preset model + 18 phrases (`task.model.builtin`).
- Key-phrase quizzes (`keyPhrasesHTML`, `wireKeyPhrases(root,list,modelText)`): 応用文で覚える (apply cloze) and 模範解答で穴埋め (cloze in the model text). Grading updates notebook SRS (`GAPS`, box/due).
- Phrase notebook (表現帳): reusable chunks with ~, categories (`PCATS`), `organizePhrases`; links: `log` (used/seen/again), `cases` (how to use per task), `rel` (related). `phraseRe`, `scanWriting`, `#wLinks` (phrases that fit this task).
- Speaking: dictation, 45s, grading, model answer phrases quiz.

## IN PROGRESS (user's latest request, not built yet)
User wants this learning flow (PC):
1. 答案を一文ずつ添削 (existing per-sentence scoring)
2. 模範解答と比べる (compare with High-Scoring Answer)
3. 模範解答と添削から使える表現を確認 (phrases from the model answer AND from the sentence corrections)
4. 一つ一つ穴埋め問題 (cloze quiz for each phrase)
5. 自分でいちから再現できるか確認 (hide answer/model, rewrite the whole answer from scratch, then check which target phrases were used + AI feedback vs the model)
Plan: a step bar (①〜⑤) in Writing that guides through these, with progress saved per task in `drafts[id].flow`; a study card combining model phrases + phrases extracted from corrections (store a context sentence `ctx` for cloze); a reproduce panel.
- **Smartphone: do NOT support the full app.** On phones show ONLY a fill-in-the-blank quiz UI (today's reviews from the notebook, per-task phrase sets). Store `ctx`/`apply`/`core`/`apply_ja` on notebook phrases so phone quizzes work without AI.
