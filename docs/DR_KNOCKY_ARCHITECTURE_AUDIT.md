# Dr. Knocky — Codebase Audit & Integration Architecture

**Date:** 2026-12-13  
**Branch:** `feat/dr-knocky-ai`  
**Platform:** KnockoutNotes (`knockoutnotes` v3.0.0)

---

## 1. Existing Architecture Overview

KnockoutNotes is a static-first, progressive web application (PWA) and Capacitor Android hybrid app backed by a Cloudflare Worker (`worker/index.js`) with Cloudflare D1 SQLite (`DB` binding, `knockoutnotes-db`) and static asset serving (`ASSETS` binding with `run_worker_first: true` in `wrangler.jsonc`).

- **Frontend Stack:** Vanilla HTML5, modular CSS3, and ES6+ JavaScript. Zero heavy frontend frameworks (no React/Vue/Angular).
- **Routing:** Multi-page HTML entry points (`index.html`, `study.html`, `calculators.html`, `critical-care.html`, `echo-expert-pro.html`, `resuscitation-chamber.html`, `regional-anaesthesia.html`, `ventilator.html`, `notes.html`, `pearls.html`, `drugs.html`, `viva.html`, `workspace.html`, `recent-updates.html`, `resources.html`) enhanced with client-side navigation (`spa-router.js` where applicable) and query/hash routing (`?cat=`, `?item=`, `#anchor`).
- **PWA & Offline:** `sw.js` (`knockoutnotes-cache-v109`) implements Network-First for HTML navigation and Stale-While-Revalidate for static assets.

---

## 2. Available Backend APIs (`worker/index.js`)

The Cloudflare Worker handles:
- **Public & Auth:** `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/profile`, `/api/auth/password`, `/api/auth/google*`, `/api/auth/config`
- **User Workspace (`worker/user-workspace.js`):**
  - `/api/user/bookmarks`, `/api/user/bookmarks/toggle`
  - `/api/user/notes`, `/api/user/sticky-notes`
  - `/api/user/sync` (offline sync queue)
  - `/api/user/pyq-progress` (GET/POST)
  - `/api/user/payments`, `/api/user/invoices`, `/api/user/disputes`
- **Admin (`/api/admin/*`):** Protected via `validateUserSession` + `isServerAdmin(userAuth, env, request)` (supports `admin_session` cookie or primary admin user). Includes stats, subscribers, CMS content/categories, file manager, regional images, workstation markers, PYQ audit, payments, analytics, and settings status.
- **Rate Limiting (`worker/rate-limit.js`):** D1-backed atomic UPSERT (`rate_limits` table) with in-memory fallback.

---

## 3. Existing Content Sources & Search

1. **Study & Drug Monographs (`study-data.js`):** Exposes `window.KN_STUDY` containing `categories`, `topics` (with structured sections, references, evidence status), and `drugs` (overview, structure, PD, PK, dosage, off-label, complications, references).
2. **Unified Content Registry (`kn-content-registry.js`):** Exposes `window.KN_CONTENT_REGISTRY` with evidence status normalization (`Verified`, `Verified with clarification`, `Outdated`, `Pending review`, `Unreviewed`) and `DOMAIN_CROSSLINKS` mapping topics to calculators, drugs, guidelines, protocols, and cases.
3. **Sitewide Search (`kn-site-search.js`):** Universal search index (`STATIC_ENTRIES` + dynamic `KN_STUDY` / CSV / MCQ indexing) with `MED_SYNONYMS`, Levenshtein typo tolerance (`editDistance`), subscript normalization, and `extractSnippet`.
4. **Echo Expert Pro (`echo-expert-pro-data.js`):** Exposes `window.KN_ECHO_DATA` (`CARDIAC_VIEWS`, `LUNG_DATA`, `HAEMODYNAMICS_DATA`, `DIAPHRAGM_DATA`, `CASE_LIBRARY`, `LEARNING_QUIZZES`, `PROBE_POSITIONS`).
5. **Guidelines & Protocols (`guidelines-engine.js`):** Exposes `window.KN_GUIDELINES_ENGINE` (`SPECIALTIES`, `GUIDELINES`, `PROTOCOLS`).
6. **Clinical Calculators (`calculators.js`, `advanced-calc-engine.js`, `abg-engine.js`, `echo-calc-engine.js`, `paeds-chart-engine.js`):** Deterministic, validated engines (Vasopressor titration, Marsh/Schnider Propofol TCI, Minto Remifentanil TCI, PBW & ARDSNet, MABL, MTP, TEG/ROTEM, ABG, Echo calculations, Paediatric charts).
7. **PYQ & MCQ Bank (`mcq-engine.js`, `INI_CET_SS_2026_Critical_Care_PYQs.json`, `INI_SS_CC_NOV_2025_Recall.json`, `NEET_SS_*` JSONs):** Verified & recall PYQs/MCQs with answer keys, explanations, and `KN_WORKSPACE` progress sync.
8. **Code Room (`code-room-2-data.js`):** Resuscitation scenarios, ACLS algorithms, and rhythm lab data.
9. **Live Google Sheet CSV (`sheet-config.js`, `content-library.js`):** Dynamic Pearls, Notes, Viva, and Critical Care entries.

---

## 4. Authentication & Database Structures

- **User Auth:** `user_sessions` joined with `users` (`id`, `email`, `name`, `avatar_url`, `auth_provider`, `status`), extracted via `extractUserSessionId(request)` (`Authorization: Bearer` or `user_session` HttpOnly cookie) and validated via `validateUserSession(env.DB, sessionId)`.
- **Admin Auth:** `admin_sessions` cookie (`admin_session`) or `isServerAdmin` check.
- **D1 Migrations:** `0001` through `0011`. New Dr. Knocky tables will be added via `migrations/0012_dr_knocky_ai.sql` (and auto-ensured idempotently in Worker code if needed for local dev without manual migration).

---

## 5. Reusable UI Components & Theme

- **Theme System:** `body.dark` (default Obsidian Void) and light mode (`kn-theme` in `localStorage`).
- **Toast & Auth Modals:** `window.KN_WORKSPACE.showToast`, `window.KN_WORKSPACE.openAuthModal`, `window.KN_WORKSPACE.isLoggedIn()`, `window.KN_WORKSPACE.getUser()`.
- **Styling:** `styles.css`, `page-common.css`, `bubble-menu.css`, `border-glow.css`. Glassmorphic cards, `#0a0e17` / `#121826` dark surfaces, `#38bdf8` / `#22d3ee` / `#34d399` medical accents, `44px` minimum touch targets.

---

## 6. Security Considerations

- **CSP (`worker/index.js`):** `default-src 'self'`, `connect-src 'self' ...`. Since all AI calls go through `/api/dr-knocky/*` on the same origin (`'self'`), no external LLM endpoints need to be exposed in CSP or frontend JS.
- **Secrets:** Provider API keys (`DR_KNOCKY_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY`, etc.) reside strictly in Cloudflare Worker `env` / `.dev.vars` secrets—never in D1 public responses or frontend code.
- **Prompt Injection & Clinical Safety:** Retrieved KnockoutNotes content is wrapped as untrusted evidence blocks; system prompt enforces zero fabrication of doses/citations, deterministic calculator delegation, and clear separation of verified vs unreviewed vs model-generated content.
- **PII / PHI:** Logs strip patient-identifiable data; anonymous conversations stay in browser storage with clear notice.

---

## 7. Dependencies & Zero-Cost-First Design

- **Zero new paid dependencies.** No external vector DB, no paid UI libraries, no mandatory API keys.
- **Provider Abstraction (`worker/dr-knocky-providers.js`):**
  1. `mock` (Local Educational Knowledge Engine — always available, clearly labelled as non-LLM local synthesis).
  2. `ollama` (Local Ollama `http://127.0.0.1:11434/v1/chat/completions` or configured endpoint).
  3. `openai-compatible` (Works with OpenAI, Groq, OpenRouter, Together, Mistral, Google Gemini OpenAI-compat, etc. via `DR_KNOCKY_ENDPOINT` + `DR_KNOCKY_API_KEY` + `DR_KNOCKY_MODEL`).
- **Tests:** Python (`tests/*.py`) and Node.js (`tests/*.js`) suites.

---

## 8. Recommended Integration Architecture

1. **Backend (`worker/dr-knocky.js` + `worker/dr-knocky-providers.js` + `migrations/0012_dr_knocky_ai.sql`):**
   - `/api/dr-knocky/status` (GET): Provider availability, active mode (`real` vs `mock`), rate limit tier, configured model name (never secrets).
   - `/api/dr-knocky/chat` (POST): Validated request, rate-limited (D1), prompt-injection hardened, supports streaming (`text/event-stream`) & non-streaming JSON, logs anonymized usage/latency.
   - `/api/dr-knocky/conversations` (GET/POST/PUT/DELETE): Authenticated user conversation persistence & cross-device sync.
   - `/api/dr-knocky/saved` (GET/POST/DELETE): Saved/pinned responses.
   - `/api/dr-knocky/feedback` (POST): Response rating & medical accuracy feedback.
   - `/api/admin/dr-knocky/*`: Protected admin endpoints for provider config (non-secret), usage stats, feedback review, and diagnostics.
2. **Unified Knowledge & Citation Engine (`dr-knocky-knowledge.js`):**
   - Indexes `KN_STUDY` (topics & drugs), `KN_ECHO_DATA`, `KN_GUIDELINES_ENGINE`, `KN_CONTENT_REGISTRY`, calculators, and `kn-site-search.js` entries.
   - Implements intent identification, medical synonym expansion, typo-tolerant retrieval, evidence status classification, conflict detection, and citation validation.
3. **UI Layer (`dr-knocky.css`, `dr-knocky.js`, `dr-knocky.html`):**
   - Auto-bootstrapped across all KnockoutNotes pages via `script.js` (and directly on `dr-knocky.html` for `/dr-knocky` route).
   - Floating bottom-right Dr. Knocky button with custom SVG mascot & honest status badge.
   - Expandable chat drawer + full-screen `/dr-knocky` workspace with all 10 interactive medical modes, page-context awareness, text-selection "Explain this paragraph", deterministic calculator/drug integration, and mobile-first responsive layout.
