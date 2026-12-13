# Dr. Knocky — Global Floating Mascot Fix & Release Report

**Date:** 2026-12-13  
**Production URL:** https://knockoutnotes.knockoutnotes-anaesthesia.workers.dev  
**Cloudflare Worker Version ID:** `1e8c5998-ead0-4eb8-9ba5-a83d52198f88`  
**Git Commit Hash (`fix/dr-knocky-global-mascot` & `main`):** `3ce579e`

---

## 1. Root Causes Discovered
1. **SPA Router Wrapping (`spa-router.js`):** `#dkMascotWrap`, `#dkDrawer`, `#dkReopenTab`, `#dkSelectionPill`, and `#dkFab` were missing from `SHELL_IDS`, causing `setupStage()` to wrap Dr. Knocky inside `.kn-page-view` so it disappeared when navigating to another page.
2. **Fault-Coupled Bootstrap (`script.js`):** Dr. Knocky was bootstrapped at the very end of `initKnockoutNotes()` instead of an independent fault-isolated function.
3. **Missing Script on Standalone Pages:** `crisis.html` and `workspace.html` did not load `script.js` and therefore never mounted Dr. Knocky.
4. **Permanent Dismissal & Homepage Offset (`dr-knocky.js`, `styles.css`):** `kn_dk_mascot_dismissed_v1` in `localStorage` could permanently hide the mascot across sessions, and `anchorMascotToRecentUpdates()` offset the mascot upward on the homepage.

---

## 2. Fixes Implemented
- [spa-router.js](file:///f:/KnockoutNotes/spa-router.js): Added `dkMascotWrap`, `dkDrawer`, `dkReopenTab`, `dkSelectionPill`, `dkFab` to `SHELL_IDS`.
- [script.js](file:///f:/KnockoutNotes/script.js): Extracted `bootstrapDrKnocky()` outside `initKnockoutNotes()` with `try/catch` isolation and bumped cache version to `20261213e`.
- [crisis.html](file:///f:/KnockoutNotes/crisis.html) & [workspace.html](file:///f:/KnockoutNotes/workspace.html): Added direct Dr. Knocky asset tags.
- [dr-knocky.css](file:///f:/KnockoutNotes/dr-knocky.css) & [styles.css](file:///f:/KnockoutNotes/styles.css): Enforced `position: fixed` bottom-right (`24px` desktop, `14px` + `env(safe-area-inset-bottom)` mobile, `z-index: 2147483000`) and shifted `.kn-updates-pill` cleanly to the left (`right: 120px` desktop / `92px` mobile).
- [dr-knocky.js](file:///f:/KnockoutNotes/dr-knocky.js): Switched dismissal persistence to `sessionStorage`, kept the mascot permanently fixed at bottom-right after the optional homepage climb-and-wave entrance, and ensured closing the chat drawer always leaves the mascot visible.
- [sw.js](file:///f:/KnockoutNotes/sw.js): Bumped PWA cache to `knockoutnotes-cache-v115`.

---

## 3. Live Production Verification (`tests/test_global_mascot.js`)
Verified against `https://knockoutnotes.knockoutnotes-anaesthesia.workers.dev` on Desktop (`1280×800`) and Mobile (`390×844`):
- `/`, `/study`, `/calculators`, `/critical-care`, `/echo-expert-pro`, `/notes`, `/crisis`, `/resuscitation-chamber`: **All 8 routes PASS** (mascot visible at bottom-right, `position: fixed` verified on scroll, tapping opens `#dkDrawer`, closing leaves mascot visible).
- Viewports `320×640`, `360×740`, `375×667`, `412×915`, `768×1024`: **PASS** (zero horizontal overflow).
- SPA internal navigation (`/` -> `calculators.html`): **PASS**.
- Zero JS runtime errors across all routes and viewports.
