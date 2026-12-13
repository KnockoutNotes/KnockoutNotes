# Dr. Knocky — Test & Verification Report

**Date:** 2026-12-13  
**Branch:** `feat/dr-knocky-ai`

## 1. Automated Unit & Integration Tests (`tests/test_dr_knocky.js`)
- **Result:** 10 / 10 passed (`node tests/test_dr_knocky.js`).
- **Covered:**
  - Provider abstraction: missing provider mock fallback, OpenAI-compatible config without secret leakage, local Ollama config, `PROVIDER_NOT_CONFIGURED` guard.
  - Prompt-injection isolation (`<UNTRUSTED_EVIDENCE>` delimiters + system override guard).
  - Worker endpoints: `/api/dr-knocky/status` secret-free + `Cache-Control: no-store`, `/api/dr-knocky/chat` honest `isMock: true` response, `/api/dr-knocky/conversations` `401` unauthenticated isolation, `/api/admin/dr-knocky/overview` secret-free response.
  - Knowledge engine: synonym expansion (`noradrenaline -> norepinephrine`), outdated source detection, empty retrieval fallback message, and fake route rejection (`validateRoute`).

## 2. Regression Tests
- `python tests/calculator_tests.py`: **PASSED** (all 33 clinical calculators, Table 42-6 paediatric airway sizing, paediatric drug chart formulas, `calculators.html` tag balance).
- `node tests/test_echo_expert_pro.js`: **PASSED** (all Echo, Valvular, Haemodynamic, Diaphragm formulas, boundary guards, and responsive checks 320–1280px).

## 3. Live Local Browser Verification (`http://127.0.0.1:8787`)
- **Home page (`/`):** `#dkFab` visible bottom-right; clicking opens `#dkDrawer` cleanly above `.kn-mode-switch-dock`; zero console errors; `"Explain mechanical power in ventilation"` returned HTTP 200 with structured response and 6 verified citation links.
- **Full-screen workspace (`/dr-knocky`):** Loaded HTTP 200 with `#dkWorkspaceApp`, conversation sidebar, all 10 modes in `#dkWsModeSelect`, and level selector. `"Compare norepinephrine and vasopressin in septic shock"` returned HTTP 200 from local index (393 indexed items) with 7 citation badge links.
- **Mobile (`390x844`):** Zero horizontal overflow (`375.4px` width); mobile header links collapsed cleanly on `<600px` after final polish.
