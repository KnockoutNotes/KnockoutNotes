# Dr. Knocky 3.0 — Failure Audit & Root Cause Report

**Date:** 2026-12-13  
**Branch:** `feat/dr-knocky-3-intelligence`

---

## 1. Primary Root Cause: `"No matching results found"` Across Site Pages

Inspection of all public HTML pages confirmed that medical data modules are only loaded on their respective module pages:
- `index.html`, `calculators.html`, `critical-care.html`, `notes.html`, `crisis.html`, `resuscitation-chamber.html`: `study-data.js = False`, `echo-expert-pro-data.js = False`, `guidelines-engine.js = False`.
- `study.html`: `study-data.js = True`, `echo-expert-pro-data.js = False`, `guidelines-engine.js = False`.
- `echo-expert-pro.html`: `study-data.js = False`, `echo-expert-pro-data.js = True`, `guidelines-engine.js = False`.

Because `dr-knocky-knowledge.js` only read `window.KN_STUDY`, `window.KN_ECHO_DATA`, and `window.KN_GUIDELINES_ENGINE` synchronously without lazy-loading missing datasets, **almost every page outside `/study` had 0 topics, 0 drugs, 0 guidelines, 0 echo views, and 0 PYQs/MCQs in the index** (only 7 `CALCULATOR_CATALOG` items). Once strict relevance filtering (`score >= 24`, stopword removal) was added in v2.0, queries like `"Plan CKD in anaesthesia"` or `"Explain ARDS"` on the homepage returned **zero** results.

---

## 2. Secondary Root Causes & Architectural Gaps

1. **Missing Multi-Stage Search Fallback:** `retrieveKnowledge()` dropped all candidates below `score >= 24` in a single pass with no fallback to relaxed synonym, fuzzy typo (`editDistance <= 2`), or full-text matching.
2. **Unindexed Datasets:** PYQs/MCQs (`criticalCare/mcqs.json`, `INI_CET_SS_2026_Critical_Care_PYQs.json`), Lung POCUS (`LUNG_DATA`), Diaphragm (`DIAPHRAGM_DATA`), and Code Room (`code-room-2-data.js`) were not indexed.
3. **No Follow-Up Context Resolution:** Multi-turn follow-ups (e.g., `"Explain ARDS"` → `"What about severe ARDS?"` → `"When should I prone?"`) did not carry forward the prior clinical topic into local retrieval.
4. **No Intelligent Planner:** Study plans (7/14/30/60-day NEET SS / INI SS), clinical learning pathways, and research PICO/methodology plans had no dedicated planning engine.
5. **Admin Connection Test Missing:** `/admin/dr-knocky` lacked a live `"Test Connection"` endpoint (`/api/admin/dr-knocky/test`) to verify configured LLM providers on demand.
6. **AI Provider Status:** Currently `mock` (no live LLM API key configured in production secrets).

---

## 3. Affected Files
- `dr-knocky-knowledge.js` — Lazy universal dataset loader, layered 8-stage search + fallback, full PYQ/MCQ/POCUS/Code Room indexing, conversational topic continuity, and Study/Clinical/Research Planner.
- `dr-knocky.js` — Async `ensureKnowledgeLoaded()` before retrieval, conversational topic tracking, error-resilient fallback, and grouped search/resource rendering.
- `worker/dr-knocky.js` & `worker/index.js` — `/api/admin/dr-knocky/test` connection test endpoint + enhanced system prompt for planning & follow-ups.
- `admin/index.html` & `admin/admin.js` — `"Test Connection"` button and diagnostic output in `/admin/dr-knocky`.
