# KNOCKOUTNOTES CODE ROOM 2.0 — Initial Architecture Audit

**Branch:** `feat/code-room-2`  
**Base Commit:** `47ce04b` (`main`)  
**Date:** 2026-12-13  

## 1. Existing Code Room Audit (`resuscitation-chamber.*`)
- **Entry Point:** `resuscitation-chamber.html` (`/resuscitation-chamber`)
- **Logic (`resuscitation-chamber.js`, 1,130 lines):**
  - Precision Web Audio look-ahead metronome (`110 BPM` adult/paeds, `120 BPM` neonatal 3:1), visual LED (`#metronomeLed`), pendulum arm (`#metronomeArm`), compression counter (`#metronomeCount`), and `KnockoutEmergencyWakeLock` integration.
  - 2-minute CPR cycle countdown (`#cycleCountdown`), total code time (`#totalCodeTime`), rescuer switch/rhythm check button (`#btnSwitchRescuer`).
  - Interactive AHA ACLS / PALS / NLS decision flowcharts (`#flowchartCanvas`) and `5 H's & 5 T's` checklist.
- **Gaps / Code Room 2.0 Upgrade Targets:**
  - Metronome rate is fixed (no user BPM slider `80–140` BPM, no pause-without-reset, no haptic toggle, no fullscreen toggle, and requires `AudioContext` to run—needs timer fallback if audio is blocked).
  - Missing interactive Simulation Scenarios, Synthetic Rhythm Recognition Lab & Quizzes, Structured Simulation Event Logger (edit/delete/CSV export), Team Role Allocation & Closed-Loop Checklists, Post-Simulation Debrief, and integrated Learning Progress (`kn_coderoom2_progress_v1`).

## 2. Implementation Plan (Additive, Preserving Existing Code Room)
- Create `code-room-2-data.js` (8 Scenarios, 12 Synthetic ECG Rhythms with SVG generator, Team Roles, Authoritative AHA/ERC References).
- Create `code-room-2.js` + `code-room-2.css` mounted cleanly inside `#codeRoom2Hub` in `resuscitation-chamber.html`, enhancing the existing metronome controls and preserving all classic flowcharts and 5H/5T checklists.
- Create `tests/test_code_room_2.js` and `docs/CODE_ROOM_2_IMPLEMENTATION_REPORT.md`.
