/**
 * KNOCKOUTNOTES CODE ROOM 2.0 — Interactive Controller (code-room-2.js)
 * Additive Code Room 2.0 Hub: Dashboard, Upgraded Metronome Pro (slider/pause/haptics/fullscreen),
 * 8-Scenario Resuscitation Simulator, 12-Rhythm Recognition Lab + Quiz,
 * Structured Simulation Event Logger (add/edit/delete/CSV), Team Role Allocation,
 * Post-Simulation Debrief, and Learning Progress (kn_coderoom2_progress_v1).
 */
(function (root) {
  "use strict";

  const PROGRESS_KEY = "kn_coderoom2_progress_v1";
  const LOG_KEY = "kn_coderoom2_simlog_v1";

  const state = {
    tab: "dashboard", // dashboard | metronome | simulator | rhythms | logger | roles | debrief
    // Metronome Pro
    bpm: 110,
    metRunning: false,
    metPaused: false,
    metAudio: true,
    metHaptic: true,
    metCount: 0,
    metElapsedSec: 0,
    metFullscreen: false,
    // Simulator
    activeScenarioIdx: 0,
    stageIdx: 0,
    stageChoices: {}, // `${scenId}:${stageIdx}` -> pickedIdx
    // Rhythm Lab
    activeRhythmId: "vfib",
    rhythmQuizMode: false,
    rhythmQuizAns: {},
    // Event Logger (Training / Simulation Records ONLY)
    events: [],
    editingEventId: null,
    simStartMs: null,
    // Team Roles
    roles: {
      leader: "Dr. A (Team Leader)",
      compressor: "Member B",
      airway: "Member C",
      defib: "Member D",
      meds: "Nurse E",
      recorder: "Member F"
    },
    roleChecks: {}
  };

  let metAudioCtx = null;
  let metInterval = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}"); } catch (_) { return {}; }
  }

  function saveProgress(p) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (_) {}
  }

  function loadEvents() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
      if (Array.isArray(raw)) state.events = raw;
    } catch (_) {}
  }

  function persistEvents() {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(state.events)); } catch (_) {}
  }

  function sortEventsChronological(evList) {
    return (evList || []).slice().sort((a, b) => (a.seq || 0) - (b.seq || 0));
  }

  function exportEventsCSV(evList) {
    const header = "Sequence,Timestamp,ElapsedSec,EventType,Notes,RecordType\n";
    const rows = sortEventsChronological(evList).map(ev => {
      const escCsv = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
      return [ev.seq, escCsv(ev.timestamp), ev.elapsedSec || 0, escCsv(ev.type), escCsv(ev.notes || ""), escCsv("SIMULATION TRAINING RECORD ONLY")].join(",");
    });
    return header + rows.join("\n");
  }

  function formatSec(s) {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  function triggerSafeBeepAndHaptic() {
    if (state.metAudio) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          if (!metAudioCtx) metAudioCtx = new AC();
          if (metAudioCtx.state === "suspended") metAudioCtx.resume().catch(() => {});
          const osc = metAudioCtx.createOscillator();
          const g = metAudioCtx.createGain();
          osc.frequency.setValueAtTime(state.metCount % 30 === 0 ? 1046 : 880, metAudioCtx.currentTime);
          g.gain.setValueAtTime(0.22, metAudioCtx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.001, metAudioCtx.currentTime + 0.05);
          osc.connect(g);
          g.connect(metAudioCtx.destination);
          osc.start();
          osc.stop(metAudioCtx.currentTime + 0.06);
        }
      } catch (_) {}
    }
    if (state.metHaptic) {
      try {
        if ((!navigator.userActivation || navigator.userActivation.hasBeenActive) && navigator.vibrate) {
          navigator.vibrate(14);
        }
      } catch (_) {}
    }
    const dot = document.getElementById("cr2MetBeatDot");
    if (dot) {
      dot.classList.add("is-flash");
      setTimeout(() => dot.classList.remove("is-flash"), 90);
    }
  }

  function startMetronomePro() {
    if (metInterval) clearInterval(metInterval);
    state.metRunning = true;
    state.metPaused = false;
    const intervalMs = Math.round(60000 / Math.max(80, Math.min(140, state.bpm)));
    const startWall = Date.now() - state.metElapsedSec * 1000;
    metInterval = setInterval(() => {
      if (!state.metRunning) return;
      state.metCount++;
      state.metElapsedSec = Math.floor((Date.now() - startWall) / 1000);
      triggerSafeBeepAndHaptic();
      const cEl = document.getElementById("cr2MetCount");
      const tEl = document.getElementById("cr2MetTime");
      if (cEl) cEl.textContent = String(state.metCount);
      if (tEl) tEl.textContent = formatSec(state.metElapsedSec);
    }, intervalMs);
    render();
  }

  function pauseMetronomePro() {
    if (metInterval) { clearInterval(metInterval); metInterval = null; }
    state.metRunning = false;
    state.metPaused = true;
    render();
  }

  function resetMetronomePro() {
    if (metInterval) { clearInterval(metInterval); metInterval = null; }
    state.metRunning = false;
    state.metPaused = false;
    state.metCount = 0;
    state.metElapsedSec = 0;
    render();
  }

  function addSimEvent(type, notes) {
    if (!state.simStartMs) state.simStartMs = Date.now();
    const seq = state.events.length ? Math.max(...state.events.map(e => e.seq || 0)) + 1 : 1;
    state.events.push({
      id: "ev_" + Date.now() + "_" + seq,
      seq,
      timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      elapsedSec: Math.max(0, Math.floor((Date.now() - state.simStartMs) / 1000)),
      type,
      notes: notes || ""
    });
    persistEvents();
  }

  function calcProgressSummary() {
    const p = getProgress();
    const D = window.KN_CODEROOM2_DATA || { SCENARIOS: [], RHYTHMS: [] };
    const scenDone = Object.keys(p.completedScenarios || {}).length;
    const rQuiz = p.rhythmQuiz || {};
    const rTotal = Object.keys(rQuiz).length;
    const rCorrect = Object.values(rQuiz).filter(Boolean).length;
    const bmCount = Object.keys(p.bookmarkedRhythms || {}).length;
    return {
      scenariosAttempted: Object.keys(p.attemptedScenarios || {}).length,
      scenariosCompleted: scenDone,
      totalScenarios: D.SCENARIOS.length,
      rhythmCorrect: rCorrect,
      rhythmTotal: rTotal,
      bookmarkedRhythms: bmCount
    };
  }

  function renderDashboard() {
    const sum = calcProgressSummary();
    const items = [
      { tab: "metronome", title: "1. CPR Metronome Pro", desc: "Adjustable 80–140 BPM educational cadence (default 110 BPM), audio/haptics, pause/reset & fullscreen." },
      { tab: "simulator", title: "2. Resuscitation Simulator", desc: `8 multi-stage arrest & peri-arrest scenarios (${sum.scenariosCompleted}/${sum.totalScenarios} completed).` },
      { tab: "rhythms", title: "3. Rhythm Recognition Lab", desc: `12 synthetic ECG tracings, rate/PR/QRS breakdown & quizzes (${sum.rhythmCorrect}/${sum.rhythmTotal} quiz correct).` },
      { tab: "logger", title: "4. Structured Event Logger", desc: `Chronological simulation event timeline (${state.events.length} logged), edit/delete & CSV export.` },
      { tab: "roles", title: "5. Team Role Allocation", desc: "Assign Team Leader, Compressor, Airway, Defib, Meds, Recorder + closed-loop checklists." },
      { tab: "debrief", title: "6. Post-Event Debrief & Progress", desc: "Transparent decision audit, missed/correct actions, weak areas & AHA/ERC references." }
    ];
    return `
      <div class="cr2-banner-warn">
        <strong>Educational Simulation Environment (Code Room 2.0):</strong> For resuscitation training only. Does not replace clinical judgement or act as an autonomous clinical decision-support tool. Classic AHA ACLS/PALS/NLS flowcharts remain below.
      </div>
      <div class="cr2-grid">
        ${items.map(it => `
          <article class="cr2-card">
            <h3>${esc(it.title)}</h3>
            <p>${esc(it.desc)}</p>
            <button type="button" class="cr2-btn-primary" data-cr2-tab="${esc(it.tab)}" style="margin-top:auto;">Open Module →</button>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderMetronomePro() {
    return `
      <div class="cr2-card ${state.metFullscreen ? 'cr2-fullscreen' : ''}" id="cr2MetCard">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3>🥁 CPR Metronome Pro (Educational Setting: 100–120 BPM Guidance)</h3>
          <button type="button" class="cr2-btn-ghost" data-cr2-met-fs="1">${state.metFullscreen ? "Exit Fullscreen" : "⛶ Fullscreen"}</button>
        </div>
        <p style="font-size:12px;">AHA 2020/2025 adult compression rate guidance: 100–120/min (training simulation default 110 BPM; distinct from real-time clinical directives).</p>
        <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap; padding:10px 0;">
          <div class="cr2-beat-dot" id="cr2MetBeatDot" aria-label="Visual Beat Indicator"></div>
          <div><strong>Tempo:</strong> <span id="cr2MetBpmLbl">${state.bpm}</span> BPM</div>
          <div><strong>Compressions:</strong> <span id="cr2MetCount">${state.metCount}</span></div>
          <div><strong>Session:</strong> <span id="cr2MetTime">${formatSec(state.metElapsedSec)}</span></div>
        </div>
        <label style="font-size:12.5px; font-weight:700;">Adjust Rate (80–140 BPM):
          <input type="range" id="cr2BpmRange" min="80" max="140" step="2" value="${state.bpm}" style="width:100%;">
        </label>
        <div style="display:flex; gap:12px; flex-wrap:wrap; font-size:12.5px;">
          <label><input type="checkbox" id="cr2MetAudioChk" ${state.metAudio ? 'checked' : ''}> Audio Tick</label>
          <label><input type="checkbox" id="cr2MetHapticChk" ${state.metHaptic ? 'checked' : ''}> Haptic Feedback (where supported)</label>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${!state.metRunning
            ? `<button type="button" class="cr2-btn-danger" data-cr2-met="start">${state.metPaused ? "▶ Resume" : "▶ Start Metronome"}</button>`
            : `<button type="button" class="cr2-btn-ghost" data-cr2-met="pause">⏸ Pause</button>`}
          <button type="button" class="cr2-btn-ghost" data-cr2-met="reset">⏹ Reset</button>
        </div>
      </div>
    `;
  }

  function renderSimulator() {
    const D = window.KN_CODEROOM2_DATA;
    const sc = D.SCENARIOS[state.activeScenarioIdx] || D.SCENARIOS[0];
    const rhy = D.RHYTHMS.find(r => r.id === sc.rhythmId) || D.RHYTHMS[0];
    const stg = sc.stages[state.stageIdx] || sc.stages[0];
    const pickKey = `${sc.id}:${state.stageIdx}`;
    const picked = state.stageChoices[pickKey];

    return `
      <div class="cr2-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3>🚨 Interactive Resuscitation Simulator</h3>
          <select id="cr2ScenSelect" style="padding:6px 10px; border-radius:8px; border:1px solid var(--kn-border); background:var(--kn-surface); color:var(--kn-text-primary); font-weight:700;">
            ${D.SCENARIOS.map((s, i) => `<option value="${i}" ${i === state.activeScenarioIdx ? 'selected' : ''}>${esc(s.title)}</option>`).join("")}
          </select>
        </div>
        <div class="cr2-monitor-box">
          <div><strong>PRESENTATION:</strong> ${esc(sc.presentation)}</div>
          <div><strong>VITALS / CONTEXT:</strong> ${esc(sc.vitals)} · ${esc(sc.context)}</div>
          <div style="margin-top:8px;">${rhy.svg}</div>
        </div>
        <div>
          <strong>Decision Point (${state.stageIdx + 1} of ${sc.stages.length}):</strong> ${esc(stg.prompt)}
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${stg.opts.map((opt, idx) => {
            let sty = "";
            if (picked !== undefined) {
              if (idx === stg.ans) sty = "border-color:#059669; background:rgba(5,150,105,0.12);";
              else if (picked === idx) sty = "border-color:#dc2626; background:rgba(220,38,38,0.12);";
            }
            return `<button type="button" class="cr2-btn-ghost" style="text-align:left; ${sty}" data-cr2-stage-opt="${idx}">${String.fromCharCode(65 + idx)}. ${esc(opt)}</button>`;
          }).join("")}
        </div>
        ${picked !== undefined ? `
          <div style="padding:9px 12px; border-radius:9px; background:rgba(2,132,199,0.10); border:1px solid rgba(2,132,199,0.3); font-size:12.5px;">
            <strong>${picked === stg.ans ? "✓ Appropriate Pathway:" : "⚠ Review Recommended:"}</strong> ${esc(stg.exp)}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${state.stageIdx < sc.stages.length - 1
              ? `<button type="button" class="cr2-btn-primary" data-cr2-stage-next="1">Next Stage →</button>`
              : `<button type="button" class="cr2-btn-primary" data-cr2-tab="debrief">View Post-Simulation Debrief →</button>`}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderRhythmLab() {
    const D = window.KN_CODEROOM2_DATA;
    const p = getProgress();
    const bms = p.bookmarkedRhythms || {};
    const r = D.RHYTHMS.find(x => x.id === state.activeRhythmId) || D.RHYTHMS[0];
    const qPicked = state.rhythmQuizAns[r.id];
    const quizOpts = ["Immediate Unsynchronized Defibrillation + CPR", "Non-Shockable CPR / Bradycardia Atropine-TCP / Rate Control", "Treat Underlying Cause (e.g. Fever / Sepsis / Pain)"];

    return `
      <div class="cr2-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3>📈 Rhythm Recognition Lab (12 Synthetic ECG Tracings)</h3>
          <button type="button" class="cr2-btn-ghost" data-cr2-bm-rhythm="${esc(r.id)}">${bms[r.id] ? "★ Bookmarked" : "☆ Bookmark Rhythm"}</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${D.RHYTHMS.map(item => `
            <button type="button" class="cr2-tab ${item.id === r.id ? 'is-active' : ''}" data-cr2-rhythm="${esc(item.id)}">${esc(item.name)}</button>
          `).join("")}
        </div>
        <div class="cr2-grid">
          <div class="cr2-card">
            ${r.svg}
            <div><strong>Rate:</strong> ${esc(r.rate)} · <strong>Regularity:</strong> ${esc(r.regularity)}</div>
            <div><strong>P Wave:</strong> ${esc(r.pWave)}</div>
            <div><strong>PR / QRS:</strong> PR ${esc(r.pr)} | QRS ${esc(r.qrs)}</div>
          </div>
          <div class="cr2-card">
            <div><strong>Distinguishing Features:</strong> ${esc(r.features)}</div>
            <div><strong>Clinical Significance:</strong> ${esc(r.significance)}</div>
            <div><strong>Resuscitation Context:</strong> ${esc(r.context)}</div>
            <div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--kn-border);">
              <strong>Quick Quiz — Primary Action for ${esc(r.name)}:</strong>
              <div style="display:flex; flex-direction:column; gap:5px; margin-top:6px;">
                ${quizOpts.map((qo, i) => `
                  <button type="button" class="cr2-btn-ghost" style="text-align:left; ${qPicked !== undefined && i === r.quizAns ? 'border-color:#059669; background:rgba(5,150,105,0.12);' : (qPicked === i && i !== r.quizAns ? 'border-color:#dc2626;' : '')}" data-cr2-rquiz="${esc(r.id)}" data-cr2-rqopt="${i}">${esc(qo)}</button>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderEventLogger() {
    const sorted = sortEventsChronological(state.events);
    const types = ["CPR Initiation", "Rhythm Assessment", "Defibrillation", "Medication Administration", "Airway Intervention", "Vascular Access", "ROSC", "Team Handover", "Termination of Simulation"];
    return `
      <div class="cr2-card">
        <div class="cr2-banner-warn"><strong>SIMULATION / TRAINING RECORD ONLY:</strong> Not a validated clinical arrest documentation system.</div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3>📋 Structured Arrest Event Logger</h3>
          <div style="display:flex; gap:8px;">
            <button type="button" class="cr2-btn-ghost" data-cr2-export-csv="1">⬇ Export CSV</button>
            <button type="button" class="cr2-btn-ghost" data-cr2-clear-events="1">Clear Log</button>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <select id="cr2EvType" style="padding:7px 10px; border-radius:9px; border:1px solid var(--kn-border); background:var(--kn-surface); color:var(--kn-text-primary);">
            ${types.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("")}
          </select>
          <input type="text" id="cr2EvNotes" placeholder="Optional dose / energy / note..." style="flex:1; min-width:180px; padding:7px 10px; border-radius:9px; border:1px solid var(--kn-border); background:var(--kn-surface); color:var(--kn-text-primary);">
          <button type="button" class="cr2-btn-primary" data-cr2-add-event="1">+ Record Event</button>
        </div>
        <div style="overflow-x:auto; margin-top:8px;">
          <table style="width:100%; border-collapse:collapse; font-size:12.5px;">
            <thead><tr><th style="text-align:left; padding:6px;">#</th><th style="text-align:left; padding:6px;">Time</th><th style="text-align:left; padding:6px;">Elapsed</th><th style="text-align:left; padding:6px;">Event</th><th style="text-align:left; padding:6px;">Notes</th><th style="text-align:left; padding:6px;">Actions</th></tr></thead>
            <tbody>
              ${sorted.length ? sorted.map(ev => `
                <tr style="border-top:1px solid var(--kn-border);">
                  <td style="padding:6px;">${ev.seq}</td>
                  <td style="padding:6px;">${esc(ev.timestamp)}</td>
                  <td style="padding:6px;">+${formatSec(ev.elapsedSec || 0)}</td>
                  <td style="padding:6px;"><strong>${esc(ev.type)}</strong></td>
                  <td style="padding:6px;">${esc(ev.notes || "—")}</td>
                  <td style="padding:6px;"><button type="button" class="cr2-btn-ghost" data-cr2-del-ev="${esc(ev.id)}">✕</button></td>
                </tr>
              `).join("") : `<tr><td colspan="6" style="padding:12px; text-align:center;">No simulation events logged yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderTeamRoles() {
    const roles = window.KN_CODEROOM2_DATA.TEAM_ROLES;
    return `
      <div class="cr2-card">
        <h3>👥 Team Role Allocation &amp; Closed-Loop Communication</h3>
        <div class="cr2-grid">
          ${roles.map(rl => `
            <article class="cr2-card">
              <div style="font-weight:800; color:var(--kn-accent);">${esc(rl.title)}</div>
              <input type="text" value="${esc(state.roles[rl.id] || '')}" data-cr2-role="${esc(rl.id)}" placeholder="Assign team member..." style="padding:6px 8px; border-radius:8px; border:1px solid var(--kn-border); background:var(--kn-surface); color:var(--kn-text-primary);">
              <p>${esc(rl.duties)}</p>
              <div style="font-size:12px;">
                ${rl.checklist.map((chk, ci) => `
                  <label style="display:flex; gap:6px; align-items:center; margin-top:3px;">
                    <input type="checkbox" data-cr2-rchk="${esc(rl.id)}:${ci}" ${state.roleChecks[`${rl.id}:${ci}`] ? 'checked' : ''}>
                    <span>${esc(chk)}</span>
                  </label>
                `).join("")}
              </div>
            </article>
          `).join("")}
        </div>
        <div style="margin-top:8px; padding:10px 12px; border-radius:10px; background:rgba(2,132,199,0.08); font-size:12.5px;">
          <strong>Closed-Loop Example:</strong> Leader: <em>"Member E, please give Epinephrine 1 mg IV with 20 mL flush."</em> → Med Nurse: <em>"Preparing Epinephrine 1 mg IV now."</em> → Med Nurse: <em>"Epinephrine 1 mg IV given with flush at 02:15."</em> → Recorder: <em>"Logged at 02:15."</em>
        </div>
      </div>
    `;
  }

  function renderDebrief() {
    const D = window.KN_CODEROOM2_DATA;
    const sum = calcProgressSummary();
    const sc = D.SCENARIOS[state.activeScenarioIdx] || D.SCENARIOS[0];
    let correctCount = 0, missedCount = 0;
    sc.stages.forEach((st, idx) => {
      const p = state.stageChoices[`${sc.id}:${idx}`];
      if (p === st.ans) correctCount++;
      else if (p !== undefined) missedCount++;
    });
    return `
      <div class="cr2-card">
        <h3>📊 Post-Simulation Debrief &amp; Authoritative References</h3>
        <div class="cr2-grid">
          <div class="cr2-card">
            <strong>Scenario Performance (${esc(sc.title)})</strong>
            <div>Correct Decisions: <strong>${correctCount}</strong> / ${sc.stages.length}</div>
            <div>Incorrect / Needs Review: <strong>${missedCount}</strong></div>
            <div>Events Logged in Timeline: <strong>${state.events.length}</strong></div>
            <div>Overall Scenarios Completed: <strong>${sum.scenariosCompleted} / ${sum.totalScenarios}</strong></div>
            <div>Rhythm Quiz Accuracy: <strong>${sum.rhythmCorrect} / ${sum.rhythmTotal}</strong></div>
          </div>
          <div class="cr2-card">
            <strong>Authoritative Resuscitation Guidelines</strong>
            ${D.REFERENCES.map(rf => `
              <div style="font-size:12.5px; margin-bottom:6px;">
                <strong>${esc(rf.org)}</strong> (${esc(rf.year)}) — ${esc(rf.title)}<br>
                <span>Reviewed: ${esc(rf.reviewed)} · <a href="${esc(rf.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--kn-accent);">Official Portal ↗</a></span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const mount = document.getElementById("codeRoom2Hub");
    if (!mount) return;
    const tabs = [
      { id: "dashboard", label: "🏠 Code Room 2.0" },
      { id: "metronome", label: "🥁 Metronome Pro" },
      { id: "simulator", label: "🚨 Simulator" },
      { id: "rhythms", label: "📈 Rhythm Lab" },
      { id: "logger", label: "📋 Event Logger" },
      { id: "roles", label: "👥 Team Roles" },
      { id: "debrief", label: "📊 Debrief & Refs" }
    ];
    let body = "";
    if (state.tab === "dashboard") body = renderDashboard();
    else if (state.tab === "metronome") body = renderMetronomePro();
    else if (state.tab === "simulator") body = renderSimulator();
    else if (state.tab === "rhythms") body = renderRhythmLab();
    else if (state.tab === "logger") body = renderEventLogger();
    else if (state.tab === "roles") body = renderTeamRoles();
    else if (state.tab === "debrief") body = renderDebrief();

    mount.innerHTML = `
      <div class="cr2-hub">
        <div class="cr2-tabs" role="tablist">
          ${tabs.map(t => `<button type="button" class="cr2-tab ${state.tab === t.id ? 'is-active' : ''}" data-cr2-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
        ${body}
      </div>
    `;
  }

  function bindEvents() {
    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "cr2BpmRange") {
        state.bpm = Number(e.target.value) || 110;
        const lbl = document.getElementById("cr2MetBpmLbl");
        if (lbl) lbl.textContent = String(state.bpm);
        if (state.metRunning) startMetronomePro();
      } else if (e.target && e.target.getAttribute("data-cr2-role")) {
        state.roles[e.target.getAttribute("data-cr2-role")] = e.target.value;
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target && e.target.id === "cr2ScenSelect") {
        state.activeScenarioIdx = Number(e.target.value) || 0;
        state.stageIdx = 0;
        render();
      } else if (e.target && e.target.id === "cr2MetAudioChk") {
        state.metAudio = e.target.checked;
      } else if (e.target && e.target.id === "cr2MetHapticChk") {
        state.metHaptic = e.target.checked;
      } else if (e.target && e.target.getAttribute("data-cr2-rchk")) {
        state.roleChecks[e.target.getAttribute("data-cr2-rchk")] = e.target.checked;
      }
    });

    document.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-cr2-tab]");
      if (tab) { state.tab = tab.getAttribute("data-cr2-tab"); render(); return; }
      const metAction = e.target.closest("[data-cr2-met]");
      if (metAction) {
        const a = metAction.getAttribute("data-cr2-met");
        if (a === "start") startMetronomePro();
        else if (a === "pause") pauseMetronomePro();
        else if (a === "reset") resetMetronomePro();
        return;
      }
      if (e.target.closest("[data-cr2-met-fs]")) {
        state.metFullscreen = !state.metFullscreen;
        render();
        return;
      }
      const stgOpt = e.target.closest("[data-cr2-stage-opt]");
      if (stgOpt) {
        const D = window.KN_CODEROOM2_DATA;
        const sc = D.SCENARIOS[state.activeScenarioIdx];
        const optIdx = Number(stgOpt.getAttribute("data-cr2-stage-opt"));
        state.stageChoices[`${sc.id}:${state.stageIdx}`] = optIdx;
        const p = getProgress();
        if (!p.attemptedScenarios) p.attemptedScenarios = {};
        p.attemptedScenarios[sc.id] = Date.now();
        if (state.stageIdx === sc.stages.length - 1) {
          if (!p.completedScenarios) p.completedScenarios = {};
          p.completedScenarios[sc.id] = Date.now();
        }
        saveProgress(p);
        render();
        return;
      }
      if (e.target.closest("[data-cr2-stage-next]")) {
        state.stageIdx++;
        render();
        return;
      }
      const rBtn = e.target.closest("[data-cr2-rhythm]");
      if (rBtn) { state.activeRhythmId = rBtn.getAttribute("data-cr2-rhythm"); render(); return; }
      const bmBtn = e.target.closest("[data-cr2-bm-rhythm]");
      if (bmBtn) {
        const rid = bmBtn.getAttribute("data-cr2-bm-rhythm");
        const p = getProgress();
        if (!p.bookmarkedRhythms) p.bookmarkedRhythms = {};
        if (p.bookmarkedRhythms[rid]) delete p.bookmarkedRhythms[rid];
        else p.bookmarkedRhythms[rid] = Date.now();
        saveProgress(p);
        render();
        return;
      }
      const rqBtn = e.target.closest("[data-cr2-rquiz]");
      if (rqBtn) {
        const rid = rqBtn.getAttribute("data-cr2-rquiz");
        const opt = Number(rqBtn.getAttribute("data-cr2-rqopt"));
        state.rhythmQuizAns[rid] = opt;
        const rObj = window.KN_CODEROOM2_DATA.RHYTHMS.find(x => x.id === rid);
        const p = getProgress();
        if (!p.rhythmQuiz) p.rhythmQuiz = {};
        p.rhythmQuiz[rid] = Boolean(rObj && opt === rObj.quizAns);
        saveProgress(p);
        render();
        return;
      }
      if (e.target.closest("[data-cr2-add-event]")) {
        const typ = document.getElementById("cr2EvType")?.value || "CPR Initiation";
        const notes = document.getElementById("cr2EvNotes")?.value || "";
        addSimEvent(typ, notes);
        render();
        return;
      }
      const delEv = e.target.closest("[data-cr2-del-ev]");
      if (delEv) {
        const eid = delEv.getAttribute("data-cr2-del-ev");
        state.events = state.events.filter(x => x.id !== eid);
        persistEvents();
        render();
        return;
      }
      if (e.target.closest("[data-cr2-clear-events]")) {
        state.events = [];
        persistEvents();
        render();
        return;
      }
      if (e.target.closest("[data-cr2-export-csv]")) {
        const csv = exportEventsCSV(state.events);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "knockoutnotes-simulation-log.csv";
        a.click();
      }
    });
  }

  const api = { sortEventsChronological, exportEventsCSV, calcProgressSummary };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.KN_CODEROOM2 = api;
    document.addEventListener("DOMContentLoaded", () => {
      loadEvents();
      bindEvents();
      render();
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
