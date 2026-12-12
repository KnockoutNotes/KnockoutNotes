# KnockoutNotes — ABCDE Platform Upgrade: Phase 0 Audit & Implementation Plan

**Branch:** `feat/abcde-platform-upgrade`  
**Audit Date:** 2026-12-12  

## 1. Existing Architecture Discovered

| Module | Primary Entry Points & Files | Existing Data & Capabilities | Gaps / Upgrade Targets |
|---|---|---|---|
| **A. Study Mode & Learning Engine** | `study.html`, `study-ron-design.js`, `study-ron-design.css`, `study-annotations.js`, `workspace-engine.js`, `study-data.js` | 224 Study Topics across 43 categories (Anaesthesia, Critical Care, Drugs, Case Discussions), `kn_study_progress_v1` (mastered / revision), Reading Mode, bookmarks & workspace sync. | Missing personalized Study Dashboard (continue learning, recently viewed, weak topics, daily progress, spaced repetition queue), Reading Mode font-size adjuster & section bookmarks, and full 7-way topic cross-linking (PYQs, MCQs, Drugs, Calculators, Guidelines, Protocols, Cases). |
| **B. Drug Monographs** | `drugs.html`, `study.html?domain=drugs`, `study-data.js` (`window.KN_STUDY.drugs` — 126 drugs), `study-ron-design.js`, `advanced-calc-engine.js` | 126 drug monographs with `structure`, `pd`, `pk`, `dosage`, `offLabel`, `complications`, `references`, plus vasopressor/TCI calculators in `advanced-calc-engine.js`. | No unified Quick Review vs. 18-Section Detailed Notes toggle using single drug ID; missing standardized safety badges (High-Alert, LASA, NTI, Renal/Hepatic/Pregnancy); missing inline Infusion & Dilution validation calculator on drug sheets; missing `last_reviewed` / `evidence_status` metadata. |
| **C. Clinical Calculators** | `calculators.html`, `calculators.js` (33 calculator functions), `advanced-calc-engine.js`, `advanced-calc-ui.js`, `abg-engine.js` | 33 clinical calculators + 7 advanced engines (Vasopressors, Marsh/Schnider, Minto, PBW/ARDSNet, MABL, MTP, TEG/ROTEM). | Need formula-by-formula mathematical & boundary audit across all 33 calculators; standardize Result cards with Reference Range, Formula Details, Clinical Interpretation, Limitations, Copy Result, Reset, Recent History, and strict invalid/negative/missing-input guards. |
| **D. Guidelines & Protocols** | `recent-updates.html`, `crisis.html`, `index.html` (`#knHomeUpdates`), `script.js`, `content-config.js` | Guideline Radar widget on Home + `recent-updates.html` changelog + `crisis.html` emergency protocols. | Scattered across pages; needs centralized Guidelines & Protocols hub organized by specialty, Guideline Comparison (Previous vs. New), Radar flags (new/updated/superseded), and explicit separation of International Guidelines vs. Institutional Protocols. |
| **E. Anaesthesia & Critical Care Notes** | `study.html`, `notes.html`, `critical-care.html`, `study-data.js` (224 topics), `study-ron-design.js` | 224 rich study topics, full-screen Reading Mode, responsive layout. | Needs explicit clinical algorithms (Sepsis, ARDS, Shock, Difficult Airway, AKI, Acid-Base, Neuro emergencies) marked clearly as educational summaries, plus end-of-chapter Related Content dock (PYQs, MCQs, Drugs, Calculators, Guidelines, Protocols, Cases). |
| **Shared Design, Registry & Search** | `styles.css`, `page-common.css`, `study-ron-design.css`, `kn-site-search.js` | Light/Dark theme system (`body.dark`), `kn-site-search.js` static + dynamic search index. | Needs unified CSS design tokens (`--kn-bg`, `--kn-surface`, `--kn-glass`, `--kn-border`, `--kn-text-primary`, etc.), a Shared Medical Content Registry (`kn-content-registry.js`), and cross-module unified search with medical abbreviations, synonyms, typo tolerance, and type/chapter filters. |

## 2. Persistent Implementation Checklist

- [x] **Phase 0**: Repository audit, module mapping, feature branch `feat/abcde-platform-upgrade` created.
- [x] **Phase 1**: Unified Glassmorphism CSS Design Tokens (`styles.css`).
- [x] **Phase 2**: Shared Medical Content Registry (`kn-content-registry.js`) with `content_id`, `content_type`, `evidence_status`, `last_reviewed`, `version`, `related_content`.
- [x] **Module A & E**: Study Dashboard, Reading Mode enhancements (font size, reading progress), Spaced Repetition Queue, Clinical Algorithms & Chapter Related Content dock (`study-ron-design.js`, `study-ron-design.css`, `study.html`).
- [x] **Module B**: Drug Monographs Quick Review / Detailed Notes sync, Safety Badges (High-Alert, LASA, NTI, Renal/Hepatic/Pregnancy), Inline Infusion & Dilution Calculator with unit/range validation (`study-ron-design.js`).
- [x] **Module C**: Independent audit & validation of all 33 clinical calculators + GCS boundary fix + Copy/Reset/Recent History (`calculators.js`, `advanced-calc-ui.js`).
- [x] **Module D**: Centralized Guidelines & Protocols Library + Upgraded Guideline Radar + Guideline Comparison + Protocol attribution separation (`guidelines-engine.js`, `recent-updates.html`).
- [x] **Phase 3**: Unified Global Search (`kn-site-search.js`) with medical abbreviations, synonyms, and typo tolerance.
- [x] **Phase 4**: Comprehensive automated test suite (`tests/test_abcde_platform_upgrade.js`) + PYQ regression suites.
- [x] **Phase 5**: Logical commits on `feat/abcde-platform-upgrade` (awaiting explicit release approval before push/deploy).
