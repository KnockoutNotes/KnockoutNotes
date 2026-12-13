# DR. KNOCKY 3.0 — Full Architecture Audit (Gemini RAG, Universal Search & Planning)

## 1. Existing Frontend & Search Infrastructure
- **Chat UI & Workspace:** [dr-knocky.js](file:///f:/KnockoutNotes/dr-knocky.js), [dr-knocky.css](file:///f:/KnockoutNotes/dr-knocky.css), [dr-knocky.html](file:///f:/KnockoutNotes/dr-knocky.html) (`/dr-knocky` full-screen workspace + global bottom-right floating 3D doctor mascot drawer).
- **Content Registry & Cross-Links:** [kn-content-registry.js](file:///f:/KnockoutNotes/kn-content-registry.js) provides normalized evidence statuses (`Verified`, `Verified with clarification`, `Outdated`, `Pending review`, `Unreviewed`) and `DOMAIN_CROSSLINKS`.
- **Site-Wide Search:** [kn-site-search.js](file:///f:/KnockoutNotes/kn-site-search.js) indexes topics, subtopics, calculators, viva cards, study topics, drug monographs, regional blocks, and guidelines.
- **Dr. Knocky Knowledge Engine:** [dr-knocky-knowledge.js](file:///f:/KnockoutNotes/dr-knocky-knowledge.js) provides `ensureKnowledgeLoaded()`, `classifyClinicalQuery()`, `buildKnowledgeIndex()`, `retrieveKnowledge()`, `resolveFollowUpQuery()`, `synthesizeLocalResponse()`, `validateCitations()`, `validateInternalResources()`, and `extractExternalReferences()`.

## 2. Content Sources & Module Coverage
- **Study Topics & Drug Monographs:** `study-data.js` (`window.KN_STUDY.topics` using `t.name` and `window.KN_STUDY.drugs`).
- **Echo Expert Pro & POCUS:** `echo-expert-pro-data.js` (`window.KN_ECHO_DATA`: `CARDIAC_VIEWS`, `HAEMODYNAMICS_DATA` including IVC & VExUS, `LUNG_DATA`, `DIAPHRAGM_DATA`, `CASE_LIBRARY`).
- **Guidelines & Protocols:** `guidelines-engine.js` (`window.KN_GUIDELINES`).
- **Clinical Calculators:** `CALCULATOR_CATALOG` in `dr-knocky-knowledge.js` + `advanced-calc-engine.js`.
- **PYQs & MCQs:** `criticalCare/mcqs.json` and `INI_CET_SS_2026_Critical_Care_PYQs.json`.
- **Code Room 2.0:** `code-room-2-data.js` (`window.KN_CODE_ROOM_2_DATA.SCENARIOS`).

## 3. Cloudflare Worker Backend, Auth & Database
- **Router:** [worker/index.js](file:///f:/KnockoutNotes/worker/index.js) routes `/api/dr-knocky/*` and `/api/admin/dr-knocky/*`, enforces CORS, CSP, rate limiting, and admin auth.
- **AI Handlers:** [worker/dr-knocky.js](file:///f:/KnockoutNotes/worker/dr-knocky.js) handles `status`, `chat`, `conversations`, `feedback`, and admin `overview`, `settings`, and `test`.
- **Provider Abstraction:** [worker/dr-knocky-providers.js](file:///f:/KnockoutNotes/worker/dr-knocky-providers.js) resolves provider config from Cloudflare Worker secrets (`GEMINI_API_KEY`, `DR_KNOCKY_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY`) and D1 `dr_knocky_settings`, never exposing secrets to the browser.
- **Database:** Cloudflare D1 (`DB` binding `knockoutnotes-db` in [wrangler.jsonc](file:///f:/KnockoutNotes/wrangler.jsonc)).
- **PWA / Service Worker:** [sw.js](file:///f:/KnockoutNotes/sw.js) precaches core assets and supports offline fallback.

## 4. Root Causes Identified & Target Gemini RAG Architecture
1. **Cross-page data availability:** Resolved by `ensureKnowledgeLoaded()` in `dr-knocky-knowledge.js` lazy-loading `study-data.js`, `echo-expert-pro-data.js`, `guidelines-engine.js`, `code-room-2-data.js`, and PYQ/MCQ JSON on any page.
2. **Gemini API Integration (Free Tier):** Use Google's OpenAI-compatible REST endpoint (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`) with `GEMINI_API_KEY` stored as a Cloudflare Worker secret, defaulting to the free-tier-eligible `gemini-3.8-flash` (configurable via `DR_KNOCKY_MODEL` or `/admin`).
3. **Structured RAG Source Map & Citation Validation:** Pass compact `[S1]`, `[S2]` source entries to Gemini inside `<retrieved_evidence>` (strictly isolated from system instructions to prevent prompt injection), then validate every `[S#]` citation in the model response against the retrieved source map.
4. **Quota & Failure Resilience:** Detect `429` / `RESOURCE_EXHAUSTED` as `QUOTA_EXHAUSTED` (`API Quota Exhausted` state), detect timeouts/errors as `AI Temporarily Unavailable`, and automatically fall back to Local Knowledge Mode (when fallback is enabled) without fabricating answers.
