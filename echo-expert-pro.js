/**
 * ECHO EXPERT PRO — Interactive Workstation Controller (echo-expert-pro.js)
 * Features: Beta Notice (versioned localStorage), Beta Feedback, Alive Dashboard,
 * Cardiac Echo Lab (View Explorer + Interactive Anatomy + Acquisition Stepper),
 * Echo Measurements (Real-time + Copy/Reset + Visual LVEF), Lung POCUS (Zone Selector & Normal/Abnormal),
 * VExUS Waveform Explorer, Diaphragm Interactive Markers, Step-by-Step Case Library,
 * Learning Lab (Real Badges & Streak), and Interactive 2D Probe Simulator.
 */
(function () {
  "use strict";

  const BETA_ACK_KEY = "kn_echo_beta_ack_v1";
  const PROGRESS_KEY = "kn_echo_progress_v1";
  const FEEDBACK_KEY = "kn_echo_feedback_v1";

  const state = {
    tab: "dashboard",
    search: "",
    activeViewId: "plax",
    acqStep: 0,
    anatNote: "",
    activeLungZone: "Anterior Upper",
    lungCompareMode: "normal", // normal | abnormal
    vexusVessel: "hepatic",    // ivc | hepatic | portal | intrarenal
    vexusStep: 1,
    diaphMode: "mmode",        // bmode | mmode
    activeCaseIdx: 0,
    caseStep: 1,
    caseRevealed: {},
    quizFilter: "All",
    quizAnswers: {},
    activeProbeId: "plax",
    probeMarker: "Right Shoulder (10–11 o'clock)",
    probeTilt: "Neutral / Perpendicular",
    lungSubtab: "views",
    activeLungViewId: "lung-sliding-normal",
    abdSubtab: "views",
    activeAbdViewId: "liver-ruq-morison",
    renalSubtab: "views",
    activeRenalViewId: "renal-longitudinal-normal",
    efastSubtab: "map",
    activeEfastId: "efast-pericardial",
    efastChecklist: {},
    efastSimStep: 1,
    pocusQuizAnswers: {}
  };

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

  function recordActivity(kind, id, label) {
    const p = getProgress();
    const today = new Date().toISOString().slice(0, 10);
    if (!p.daily) p.daily = {};
    if (!Array.isArray(p.daily[today])) p.daily[today] = [];
    if (id && !p.daily[today].includes(id)) p.daily[today].push(id);
    if (!p.visitedTabs) p.visitedTabs = {};
    p.visitedTabs[state.tab] = true;
    if (id && label) {
      const rec = Array.isArray(p.recent) ? p.recent.filter(x => x.id !== id) : [];
      rec.unshift({ kind, id, label, tab: state.tab, ts: Date.now() });
      p.recent = rec.slice(0, 8);
    }
    saveProgress(p);
  }

  function recordMeasurementUsed() {
    const p = getProgress();
    p.calcUsedCount = (p.calcUsedCount || 0) + 1;
    saveProgress(p);
  }

  function markCompleted(itemId) {
    const p = getProgress();
    if (!p.completed) p.completed = {};
    if (p.completed[itemId]) delete p.completed[itemId];
    else p.completed[itemId] = Date.now();
    saveProgress(p);
  }

  function isCompleted(itemId) {
    const p = getProgress();
    return Boolean(p.completed && p.completed[itemId]);
  }

  function countCompleted(ids) {
    const p = getProgress();
    if (!p.completed) return 0;
    return ids.filter(id => Boolean(p.completed[id])).length;
  }

  function getUnlockedBadges() {
    const p = getProgress();
    const completedKeys = Object.keys(p.completed || {});
    const viewsDone = completedKeys.filter(k => k.startsWith("view:")).length;
    const visited = p.visitedTabs || {};
    return [
      { label: "🏅 First View Mastered", unlocked: viewsDone >= 1 },
      { label: "🫀 Cardiac Explorer (3+ Views)", unlocked: viewsDone >= 3 },
      { label: "🫁 Lung POCUS Learner", unlocked: Boolean(visited.lung) },
      { label: "🌊 VExUS Explorer", unlocked: Boolean(visited.haemodynamics) },
      { label: "🧮 Echo Measurement Pro", unlocked: (p.calcUsedCount || 0) >= 1 }
    ];
  }

  function getStreakAndDaily() {
    const p = getProgress();
    const daily = p.daily || {};
    const today = new Date().toISOString().slice(0, 10);
    const todayCount = Array.isArray(daily[today]) ? daily[today].length : 0;
    const daysActive = Object.keys(daily).length;
    return { todayCount, daysActive };
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem("kn_theme") || localStorage.getItem("theme");
      if (saved === "dark" || (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
        document.body.classList.add("dark");
      }
    } catch (_) {}
    const btn = document.getElementById("eepThemeToggleBtn");
    if (btn) {
      btn.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
      btn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        const isDark = document.body.classList.contains("dark");
        btn.textContent = isDark ? "☀" : "☾";
        try { localStorage.setItem("kn_theme", isDark ? "dark" : "light"); } catch (_) {}
      });
    }
  }

  function initBetaModal() {
    const modal = document.getElementById("eepBetaModal");
    const acceptBtn = document.getElementById("eepBetaAcceptBtn");
    if (!modal || !acceptBtn) return;

    let acked = false;
    try { acked = localStorage.getItem(BETA_ACK_KEY) === "1"; } catch (_) {}
    if (!acked) {
      modal.hidden = false;
      acceptBtn.focus();
    }

    const dismiss = () => {
      modal.hidden = true;
      try { localStorage.setItem(BETA_ACK_KEY, "1"); } catch (_) {}
    };
    acceptBtn.addEventListener("click", dismiss);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) dismiss();
    });
  }

  function initFeedbackModal() {
    const modal = document.getElementById("eepFeedbackModal");
    const openBtn = document.getElementById("eepFeedbackOpenBtn");
    const closeBtn = document.getElementById("eepFbCloseBtn");
    const form = document.getElementById("eepFeedbackForm");
    const ctxInp = document.getElementById("eepFbContext");
    const statusEl = document.getElementById("eepFbStatus");
    if (!modal || !openBtn || !form) return;

    openBtn.addEventListener("click", () => {
      if (ctxInp) {
        ctxInp.value = `Module: ${state.tab}${state.tab === "cardiac" ? " / View: " + state.activeViewId : ""}`;
      }
      if (statusEl) statusEl.textContent = "";
      modal.hidden = false;
    });

    if (closeBtn) closeBtn.addEventListener("click", () => { modal.hidden = true; });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const entry = {
        context: ctxInp?.value || state.tab,
        category: document.getElementById("eepFbCategory")?.value || "UI suggestions",
        message: (document.getElementById("eepFbMessage")?.value || "").trim(),
        ts: new Date().toISOString()
      };
      if (!entry.message) return;
      try {
        const list = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]");
        list.unshift(entry);
        localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(0, 30)));
      } catch (_) {}
      if (statusEl) statusEl.innerHTML = '<span style="color:#059669;">✓ Feedback recorded locally. Thank you!</span>';
      form.reset();
    });
  }

  function renderBreadcrumbBar() {
    const tabLabels = {
      dashboard: "Dashboard",
      cardiac: "Cardiac Echo Lab",
      measurements: "Echo Measurements",
      lung: "Lung POCUS",
      haemodynamics: "Venous Doppler & VExUS",
      diaphragm: "Diaphragm Ultrasound",
      cases: "Interactive Case Library",
      learning: "Learning & Probe Lab"
    };
    const subCrumb = state.tab === "cardiac" && state.activeViewId ? ` › ${esc(state.activeViewId.toUpperCase())}` : "";
    return `
      <div class="eep-breadcrumb-bar">
        <div class="eep-crumbs">
          <button type="button" class="eep-crumb-btn" data-eep-tab="dashboard">Echo Expert Pro</button>
          <span>› ${esc(tabLabels[state.tab] || state.tab)}${subCrumb}</span>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          ${state.tab !== "dashboard" ? `<button type="button" class="eep-btn-ghost" data-eep-tab="dashboard">← Dashboard</button>` : ""}
          <input type="search" id="eepQuickSearchInput" class="eep-quick-search" placeholder="Filter in Echo Expert Pro..." value="${esc(state.search)}" aria-label="Filter within Echo Expert Pro">
        </div>
      </div>
    `;
  }

  function renderInteractiveCardiacSVG(view) {
    // Interactive anatomical overlay hotspots on top of clean SVG schematic (tappable on mobile)
    return `
      <svg viewBox="0 0 340 205" class="eep-svg-schematic eep-svg-interactive" role="img" aria-label="Interactive Educational Schematic: ${esc(view.name)}">
        <path d="M170 18 L34 172 A185 185 0 0 0 306 172 Z" fill="rgba(15,23,42,0.94)" stroke="#38bdf8" stroke-width="1.6"/>
        <g data-anat-label="LV Cavity / Myocardium" data-anat-desc="Assess global LVEF, wall thickness, and regional wall motion across LAD/LCx/RCA territories.">
          <ellipse cx="148" cy="116" rx="58" ry="25" fill="rgba(56,189,248,0.08)" stroke="#e2e8f0" stroke-width="2.4"/>
          <text x="148" y="120" fill="#f8fafc" font-size="11" font-weight="700" text-anchor="middle">LV (Tap)</text>
        </g>
        <g data-anat-label="RV / Right Heart" data-anat-desc="Evaluate RV size (RV/LV < 0.6–1.0), septal flattening ('D-sign'), and TAPSE/S' longitudinal function.">
          <path d="M110 74 Q165 62 215 76" fill="none" stroke="#38bdf8" stroke-width="4"/>
          <text x="160" y="60" fill="#7dd3fc" font-size="10.5" font-weight="700" text-anchor="middle">RV / RVOT (Tap)</text>
        </g>
        <g data-anat-label="Aortic / Semilunar Valve" data-anat-desc="Inspect cusp excursion, calcification, LVOT diameter, and Doppler gradients.">
          <circle cx="228" cy="106" r="18" fill="rgba(251,191,36,0.14)" stroke="#fbbf24" stroke-width="2"/>
          <text x="228" y="110" fill="#fde68a" font-size="10" font-weight="700" text-anchor="middle">AoV</text>
        </g>
        <g data-anat-label="Left Atrium &amp; Pericardial Interface" data-anat-desc="Pericardial effusion tracks ANTERIOR to the descending thoracic aorta; LA enlargement suggests chronic diastolic load.">
          <ellipse cx="236" cy="144" rx="26" ry="17" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="2"/>
          <text x="236" y="148" fill="#a7f3d0" font-size="10" font-weight="700" text-anchor="middle">LA</text>
        </g>
        <text x="170" y="196" fill="#94a3b8" font-size="8.5" text-anchor="middle">EDUCATIONAL ANATOMICAL SCHEMATIC · TAP STRUCTURES TO INSPECT</text>
      </svg>
    `;
  }

  function renderDashboard() {
    const D = window.KN_ECHO_DATA;
    const p = getProgress();
    const recent = Array.isArray(p.recent) ? p.recent : [];
    const streak = getStreakAndDaily();
    const viewIds = D.CARDIAC_VIEWS.map(v => "view:" + v.id);
    const caseIds = D.CASE_LIBRARY.map(c => "case:" + c.id);
    const viewsPct = Math.round((countCompleted(viewIds) / D.CARDIAC_VIEWS.length) * 100);
    const casesPct = Math.round((countCompleted(caseIds) / D.CASE_LIBRARY.length) * 100);
    const lungCount = D.LUNG_DATA.normalFindings.length + D.LUNG_DATA.abnormalFindings.length + D.LUNG_DATA.protocols.length;

    const cards = [
      { tab: "cardiac", icon: "🫀", title: "1. CARDIAC ECHO LAB", desc: "Interactive 13-view explorer, tappable anatomy, and step-by-step acquisition mode.", count: `${D.CARDIAC_VIEWS.length} views`, pct: viewsPct, prog: `${countCompleted(viewIds)}/${D.CARDIAC_VIEWS.length} reviewed` },
      { tab: "measurements", icon: "🧮", title: "2. ECHO MEASUREMENTS", desc: "Real-time LV, RV, diastolic, valvular, and haemodynamic calculators.", count: "10 calculators", pct: (p.calcUsedCount || 0) > 0 ? 100 : 0, prog: `${p.calcUsedCount || 0} runs logged` },
      { tab: "lung", icon: "🫁", title: "3. LUNG POCUS", desc: "Zone selector, Normal vs Abnormal comparison, BLUE & FALLS protocols.", count: `${lungCount} guides`, pct: (p.visitedTabs && p.visitedTabs.lung) ? 100 : 0, prog: (p.visitedTabs && p.visitedTabs.lung) ? "Explored" : "Not opened" },
      { tab: "haemodynamics", icon: "🌊", title: "4. HAEMODYNAMICS & VENOUS DOPPLER", desc: "Interactive IVC, Hepatic/Portal/Intrarenal Doppler waveforms & VExUS.", count: "4 Doppler modules", pct: (p.visitedTabs && p.visitedTabs.haemodynamics) ? 100 : 0, prog: (p.visitedTabs && p.visitedTabs.haemodynamics) ? "Explored" : "Not opened" },
      { tab: "diaphragm", icon: "🌬️", title: "5. DIAPHRAGM ULTRASOUND", desc: "B-mode/M-mode schematic, live marker sliders, Excursion & DTF.", count: "2 calculators + guide", pct: (p.visitedTabs && p.visitedTabs.diaphragm) ? 100 : 0, prog: (p.visitedTabs && p.visitedTabs.diaphragm) ? "Explored" : "Not opened" },
      { tab: "cases", icon: "🩺", title: "6. CASE LIBRARY", desc: "Step-by-step interactive clinical case workflow with quiz scoring.", count: `${D.CASE_LIBRARY.length} cases`, pct: casesPct, prog: `${countCompleted(caseIds)}/${D.CASE_LIBRARY.length} solved` },
      { tab: "learning", icon: "🎓", title: "7. LEARNING & PROBE LAB", desc: "Interactive 2D chest probe simulator, quizzes & real activity badges.", count: `${D.LEARNING_QUIZZES.length} quizzes · ${D.PROBE_POSITIONS.length} probe windows`, pct: Math.round((Object.keys(state.quizAnswers).length / D.LEARNING_QUIZZES.length) * 100), prog: `${Object.keys(state.quizAnswers).length}/${D.LEARNING_QUIZZES.length} answered` }
    ];

    const continueItem = recent[0] || null;

    return `
      <section class="eep-hero-banner">
        <div class="eep-scan-beam" aria-hidden="true"></div>
        <h1>ECHO EXPERT PRO <span class="eep-beta-pill">BETA</span></h1>
        <p>Advanced Point-of-Care Ultrasound &amp; Critical Care Echocardiography Learning Platform · <em>"See beyond the monitor. Learn. Acquire. Interpret. Integrate."</em></p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
          <button type="button" class="eep-btn-primary" data-eep-tab="cardiac">🫀 Quick Start: Cardiac Echo</button>
          <button type="button" class="eep-btn-ghost" data-eep-tab="lung">🫁 Lung POCUS</button>
          <button type="button" class="eep-btn-ghost" data-eep-tab="haemodynamics">🌊 VExUS Lab</button>
          ${continueItem ? `<button type="button" class="eep-btn-ghost" data-eep-tab="${esc(continueItem.tab)}" ${continueItem.kind === 'view' ? `data-eep-view="${esc(continueItem.id)}"` : ''}>▶ Continue: ${esc(continueItem.label)}</button>` : ""}
        </div>
        <div style="margin-top:10px; font-size:12px; color:var(--kn-text-secondary); display:flex; gap:14px; flex-wrap:wrap;">
          <span>📅 <strong>Daily Activity:</strong> ${streak.todayCount} topic${streak.todayCount === 1 ? "" : "s"} today</span>
          <span>🔥 <strong>Active Days:</strong> ${streak.daysActive} day${streak.daysActive === 1 ? "" : "s"}</span>
          ${recent.length ? `<span>🕘 <strong>Recent:</strong> ${recent.slice(0, 3).map(r => esc(r.label)).join(" · ")}</span>` : ""}
        </div>
      </section>
      <div class="eep-dash-grid">
        ${cards.map(c => `
          <article class="eep-card">
            <div class="eep-card-meta"><span>${c.icon} ${esc(c.count)}</span><span>${esc(c.prog)}</span></div>
            <div class="eep-prog-track"><div class="eep-prog-fill" style="width:${c.pct}%;"></div></div>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.desc)}</p>
            <button type="button" class="eep-btn-primary" data-eep-tab="${esc(c.tab)}" style="margin-top:auto;">Enter Module →</button>
          </article>
        `).join("")}
      </div>
      <h2 style="margin:18px 0 8px; font-size:16px; color:var(--kn-text-primary);">🌐 Multiorgan POCUS &amp; eFAST Modules</h2>
      <div class="eep-multiorgan-grid">
        <article class="eep-card">
          <div class="eep-card-meta"><span>🩺 3 Views + Videos</span><span>Hepatorenal &amp; Doppler</span></div>
          <h3>ABDOMINAL &amp; LIVER POCUS</h3>
          <p>Liver parenchyma, Morison's pouch, free intraperitoneal fluid/ascites, and hepatic/portal venous Doppler.</p>
          <button type="button" class="eep-btn-primary" data-eep-tab="abdominal" style="margin-top:auto;">Open Abdominal POCUS →</button>
        </article>
        <article class="eep-card">
          <div class="eep-card-meta"><span>🫘 3 Views + Videos</span><span>Single Kidney Model</span></div>
          <h3>RENAL &amp; BLADDER POCUS</h3>
          <p>Renal cortex, sinus, pelvicalyceal hydronephrosis grading, cortical thinning, and suprapubic bladder retention.</p>
          <button type="button" class="eep-btn-primary" data-eep-tab="renal" style="margin-top:auto;">Open Renal POCUS →</button>
        </article>
        <article class="eep-card">
          <div class="eep-card-meta"><span>🚨 5 Trauma Windows</span><span>Checklist + Sim</span></div>
          <h3>eFAST EXAMINATION</h3>
          <p>Dedicated 5-window trauma sequence (Pericardial, RUQ, LUQ, Pelvic, Thoracic) with interactive map &amp; checklist.</p>
          <button type="button" class="eep-btn-primary" data-eep-tab="efast" style="margin-top:auto;">Open eFAST Module →</button>
        </article>
        <article class="eep-card">
          <div class="eep-card-meta"><span>🧭 3D GLB + Live Slice</span><span>12 Echo Presets</span></div>
          <h3>3D ULTRASOUND PROBE LAB</h3>
          <p>Interactive 3D GLB thorax, surface-constrained transducer, real-time cross-section &amp; clinical cine library.</p>
          <a href="/echo-expert-pro/probe-lab" class="eep-btn-primary" style="text-decoration:none;text-align:center;margin-top:auto;">Launch 3D Probe Lab →</a>
        </article>
      </div>
    `;
  }

  function renderCardiacEchoLab() {
    const D = window.KN_ECHO_DATA;
    const q = state.search.trim().toLowerCase();
    const views = D.CARDIAC_VIEWS.filter(v => !q || (v.name + " " + v.group + " " + v.purpose).toLowerCase().includes(q));
    const vIdx = Math.max(0, views.findIndex(x => x.id === state.activeViewId));
    const v = views[vIdx] || views[0] || D.CARDIAC_VIEWS[0];
    const done = isCompleted("view:" + v.id);

    const acqSteps = [
      { title: "1. Position Patient", text: v.positioning },
      { title: "2. Probe & Window", text: `${v.probe} at ${v.probePosition}` },
      { title: "3. Orient Marker", text: `Marker: ${v.marker} (${v.orientation})` },
      { title: "4. Probe Angulation", text: v.movements },
      { title: "5. Identify Landmarks", text: `${v.structures} — Landmark: ${v.landmarks}` },
      { title: "6. Optimise Image", text: v.optimisation }
    ];
    const curStep = acqSteps[Math.min(state.acqStep, acqSteps.length - 1)];

    return `
      <section class="eep-hero-banner">
        <h1>🫀 Cardiac Echo Lab — Interactive View Explorer</h1>
        <p>Select any of the 13 standard views below, tap anatomical structures to inspect landmarks, or step through the live Acquisition Guide.</p>
        <div class="eep-chip-row" style="margin-top:10px;">
          ${views.map(vw => `
            <button type="button" class="eep-nav-tab ${vw.id === v.id ? 'is-active' : ''}" data-eep-view="${esc(vw.id)}">${esc(vw.name.replace(/Parasternal Long Axis \(PLAX\)/, 'PLAX').replace(/Apical Four Chamber \(A4C\)/, 'A4C').replace(/Apical Two Chamber \(A2C\)/, 'A2C').replace(/Apical Three Chamber \(A3C.*\)/, 'A3C').replace(/Apical Five Chamber \(A5C\)/, 'A5C'))}</button>
          `).join("")}
        </div>
      </section>

      <article class="eep-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span class="eep-evidence-tag">${esc(v.group)} Window · ${esc(v.evidenceStatus)}</span>
            <h2 style="margin:6px 0 0;">${esc(v.name)}</h2>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="eep-btn-ghost" data-eep-prev-view="1">← Prev View</button>
            <button type="button" class="eep-btn-ghost" data-eep-next-view="1">Next View →</button>
            <button type="button" class="eep-btn-primary" data-eep-complete="view:${esc(v.id)}">${done ? "✓ Reviewed" : "Mark View Reviewed"}</button>
          </div>
        </div>
        <p>${esc(v.purpose)}</p>

        <div class="eep-view-detail-grid">
          <div class="eep-field-box">
            <strong>Interactive Anatomical Schematic</strong>
            ${renderInteractiveCardiacSVG(v)}
            <div class="eep-anat-tooltip" id="eepAnatTooltip">
              ${state.anatNote ? esc(state.anatNote) : "Tap any structure (LV, RV/RVOT, AoV, LA) on the schematic above to inspect its clinical landmark."}
            </div>
          </div>

          <div class="eep-field-box">
            <strong>Step-by-Step Acquisition Mode (Step ${state.acqStep + 1} of ${acqSteps.length})</strong>
            <div class="eep-prog-track" style="margin:6px 0 10px;"><div class="eep-prog-fill" style="width:${Math.round(((state.acqStep + 1) / acqSteps.length) * 100)}%;"></div></div>
            <div class="eep-stepper-box">
              <div style="font-weight:800; color:var(--kn-accent); margin-bottom:4px;">${esc(curStep.title)}</div>
              <div>${esc(curStep.text)}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="eep-btn-ghost" data-eep-acq="-1" ${state.acqStep === 0 ? 'disabled' : ''}>← Prev Step</button>
              <button type="button" class="eep-btn-primary" data-eep-acq="1" ${state.acqStep >= acqSteps.length - 1 ? 'disabled' : ''}>Next Step →</button>
            </div>
          </div>
        </div>

        <div class="eep-view-detail-grid">
          <div class="eep-field-box"><strong>Expected Appearance &amp; Common Errors</strong>${esc(v.appearance)}<br><em>Errors:</em> ${esc(v.errors)}</div>
          <div class="eep-field-box"><strong>Clinical Applications &amp; Pathologies</strong>${esc(v.applications)}<br><em>Pathologies:</em> ${esc(v.pathologies)}</div>
          <div class="eep-field-box"><strong>Related Measurements &amp; References</strong>${esc(v.measurements)}<br><em>Refs:</em> ${esc((v.references || []).join("; "))}</div>
        </div>
      </article>
    `;
  }

  function renderCalcResultHTML(res, extraLvefBar) {
    if (!res) return "";
    if (res.error) return `<div class="eep-calc-result is-alert"><strong>⚠ Validation Error:</strong> ${esc(res.error)}</div>`;
    const barHTML = (extraLvefBar && typeof res.lvefPct === "number") ? `
      <div style="margin:6px 0;">
        <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:700;"><span>LVEF Visual Gauge</span><span>${res.lvefPct}%</span></div>
        <div class="eep-prog-track"><div class="eep-prog-fill" style="width:${Math.min(100, Math.max(0, res.lvefPct))}%;"></div></div>
      </div>
    ` : "";
    return `
      <div class="eep-calc-result is-${res.tone || 'good'}">
        <div style="font-size:11px; font-weight:800; text-transform:uppercase; color:var(--kn-accent);">${esc(res.parameterType || "Derived")}</div>
        ${barHTML}
        <div style="margin:4px 0;"><strong>Result:</strong> ${esc(res.steps)}</div>
        <div><strong>Reference Range:</strong> ${esc(res.referenceRange)}</div>
        <div><strong>Interpretation:</strong> ${esc(res.interpretation)}</div>
        <details style="margin-top:6px; font-size:12px;">
          <summary style="cursor:pointer; font-weight:700; color:var(--kn-accent);">Formula, Assumptions, Limitations &amp; Reference</summary>
          <div style="margin-top:4px;"><code>${esc(res.formula)}</code><br>${esc(res.assumptions)} ${esc(res.limitations)}<br><em>Ref:</em> ${esc(res.reference)}</div>
        </details>
      </div>
    `;
  }

  function renderMeasurements() {
    const cards = [
      { id: "lvef", title: "A1. LVEF (Biplane Simpson's)", inputs: `<label>LVEDV (mL)<input type="number" id="ecEdv" value="120" min="1" max="600"></label><label>LVESV (mL)<input type="number" id="ecEsv" value="48" min="0" max="599"></label>`, out: "ecOutLvef", btn: "Calculate LVEF" },
      { id: "lvot", title: "A2. LVOT Stroke Volume & CO/CI", inputs: `<label>LVOT Diam (cm)<input type="number" id="ecLvotD" value="2.1" step="0.1"></label><label>LVOT VTI (cm)<input type="number" id="ecLvotVti" value="20" step="0.5"></label><label>HR (bpm)<input type="number" id="ecHr" value="75"></label><label>BSA (m²)<input type="number" id="ecBsa" value="1.8" step="0.1"></label>`, out: "ecOutLvot", btn: "Calculate SV & CO" },
      { id: "fsMass", title: "A3. Fractional Shortening & LV Mass", inputs: `<label>LVEDD (mm)<input type="number" id="ecEdd" value="48"></label><label>LVESD (mm)<input type="number" id="ecEsd" value="30"></label><label>IVSd (mm)<input type="number" id="ecIvs" value="10"></label><label>PWd (mm)<input type="number" id="ecPw" value="10"></label>`, out: "ecOutFsMass", btn: "Calculate FS & LV Mass" },
      { id: "rv", title: "B. Right Ventricular Assessment & RVSP", inputs: `<label>TAPSE (mm)<input type="number" id="ecTapse" value="20"></label><label>RV S' (cm/s)<input type="number" id="ecRvS" value="12" step="0.5"></label><label>TR Vmax (m/s)<input type="number" id="ecTrv" value="2.5" step="0.1"></label><label>Est. RAP (mmHg)<input type="number" id="ecRap" value="5"></label>`, out: "ecOutRv", btn: "Evaluate RV" },
      { id: "diast", title: "C. Diastolic Function (E/A & E/e')", inputs: `<label>Mitral E (cm/s)<input type="number" id="ecE" value="80"></label><label>Mitral A (cm/s)<input type="number" id="ecA" value="65"></label><label>Septal e' (cm/s)<input type="number" id="ecESep" value="8" step="0.5"></label><label>Lateral e' (cm/s)<input type="number" id="ecELat" value="11" step="0.5"></label>`, out: "ecOutDiast", btn: "Evaluate Diastolic" },
      { id: "valve", title: "D. Valvular Stenosis (AVA & MVA)", inputs: `<label>LVOT Diam (cm)<input type="number" id="ecAsD" value="2.1" step="0.1"></label><label>LVOT VTI (cm)<input type="number" id="ecAsLvti" value="20"></label><label>AV VTI (cm)<input type="number" id="ecAsAvti" value="95"></label><label>MV PHT (ms)<input type="number" id="ecMvPht" value="160"></label>`, out: "ecOutValve", btn: "Calculate AVA & MVA" },
      { id: "res", title: "E. Resistance (SVR & PVR)", inputs: `<label>MAP (mmHg)<input type="number" id="ecMap" value="75"></label><label>CVP (mmHg)<input type="number" id="ecCvp" value="8"></label><label>mPAP (mmHg)<input type="number" id="ecMpap" value="22"></label><label>PCWP (mmHg)<input type="number" id="ecPcwp" value="12"></label><label>CO (L/min)<input type="number" id="ecCo" value="5.0" step="0.2"></label>`, out: "ecOutRes", btn: "Calculate SVR & PVR" }
    ];
    return `
      <section class="eep-hero-banner">
        <h1>🧮 Echo Measurements &amp; Real-Time Calculators</h1>
        <p>ASE/EACVI-validated formulas. Measured, estimated, and derived values are separated; impossible inputs are rejected immediately.</p>
      </section>
      <div class="eep-dash-grid">
        ${cards.map(c => `
          <article class="eep-card" data-ec-card="${c.id}">
            <h3>${c.title}</h3>
            <div class="eep-calc-inputs">${c.inputs}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="eep-btn-primary" data-ec-run="${c.id}">${c.btn}</button>
              <button type="button" class="eep-btn-ghost" data-ec-copy="${c.out}">📋 Copy</button>
              <button type="button" class="eep-btn-ghost" data-ec-reset="${c.id}">↺ Reset</button>
            </div>
            <div id="${c.out}"></div>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderPocusQuizCard(qObj, qKey) {
    const picked = state.pocusQuizAnswers[qKey];
    return `
      <article class="eep-card" style="margin-top:12px;">
        <div class="eep-card-meta"><span>📝 Quick Knowledge Check</span></div>
        <h3 style="margin:0;">${esc(qObj.q)}</h3>
        <div style="display:grid; gap:6px;">
          ${qObj.opts.map((opt, idx) => {
            let st = "";
            if (picked !== undefined) {
              if (idx === qObj.ans) st = "border-color:#059669; background:rgba(5,150,105,0.14);";
              else if (picked === idx) st = "border-color:#dc2626; background:rgba(220,38,38,0.14);";
            }
            return `<button type="button" class="eep-btn-ghost" style="text-align:left;${st}" data-pocus-quiz="${esc(qKey)}" data-pocus-qopt="${idx}">${String.fromCharCode(65 + idx)}. ${esc(opt)}</button>`;
          }).join("")}
        </div>
        ${picked !== undefined ? `<div class="eep-calc-result is-${picked === qObj.ans ? "good" : "alert"}">${esc(qObj.exp)}</div>` : ""}
      </article>
    `;
  }

  function renderStructuredPocusModule(opts) {
    const { icon, title, subtitle, modKey, views, subtab, activeViewId } = opts;
    const activeView = views.find(v => v.id === activeViewId) || views[0];
    const P = window.KNPocusPlayer;

    return `
      <section class="eep-hero-banner">
        <h1>${icon} ${esc(title)}</h1>
        <p>${esc(subtitle)}</p>
        <div class="eep-subtab-bar" style="margin-top:10px;">
          <button type="button" class="eep-nav-tab ${subtab === 'views' ? 'is-active' : ''}" data-pocus-subtab="${modKey}" data-val="views">📖 Views &amp; Technique</button>
          <button type="button" class="eep-nav-tab ${subtab === 'videos' ? 'is-active' : ''}" data-pocus-subtab="${modKey}" data-val="videos">🎬 Video Library (${views.length})</button>
          <button type="button" class="eep-nav-tab ${subtab === 'quizzes' ? 'is-active' : ''}" data-pocus-subtab="${modKey}" data-val="quizzes">📝 Quizzes</button>
        </div>
      </section>
      ${subtab === "videos" ? `
        <div class="eep-dash-grid">
          ${views.map(v => `
            <article class="eep-card">
              ${P ? P.renderPlayerHTML({ id: `vid-${modKey}-${v.id}`, title: v.title, media: v.media, animKind: v.animKind, labels: v.labels }) : ""}
              <p><strong>Normal:</strong> ${esc(v.normal)}</p>
              <p><strong>Abnormal:</strong> ${esc(v.abnormal)}</p>
            </article>
          `).join("")}
        </div>
      ` : subtab === "quizzes" ? `
        <div class="eep-dash-grid">
          ${views.filter(v => v.quiz).map(v => renderPocusQuizCard(v.quiz, `${modKey}:${v.id}`)).join("")}
        </div>
      ` : `
        <div class="eep-subtab-bar">
          ${views.map(v => `<button type="button" class="eep-nav-tab ${v.id === activeView.id ? 'is-active' : ''}" data-pocus-view="${modKey}" data-val="${esc(v.id)}">${esc(v.title)}</button>`).join("")}
        </div>
        <article class="eep-card" style="margin-bottom:14px;">
          ${P ? P.renderPlayerHTML({ id: `main-${modKey}-${activeView.id}`, title: activeView.title, media: activeView.media, animKind: activeView.animKind, labels: activeView.labels }) : ""}
        </article>
        <div class="eep-structure-grid">
          <article class="eep-card"><h3>1. Anatomy</h3><p>${esc(activeView.anatomy)}</p></article>
          <article class="eep-card"><h3>2. Probe Position &amp; Orientation</h3><p><strong>Position:</strong> ${esc(activeView.probePos)}</p><p><strong>Orientation:</strong> ${esc(activeView.probeOrient)}</p></article>
          <article class="eep-card"><h3>3. Acquisition Technique</h3><p>${esc(activeView.technique)}</p></article>
          <article class="eep-card"><h3>4. Normal vs Abnormal</h3><p><strong>Normal:</strong> ${esc(activeView.normal)}</p><p><strong>Abnormal:</strong> ${esc(activeView.abnormal)}</p></article>
          <article class="eep-card"><h3>5. Clinical Significance</h3><p>${esc(activeView.clinicalSig)}</p></article>
          <article class="eep-card"><h3>6. Common Errors</h3><p>${esc(activeView.errors)}</p>${activeView.caseLink ? `<button type="button" class="eep-btn-ghost" data-eep-tab="${esc(activeView.caseLink.tab)}">${esc(activeView.caseLink.label)}</button>` : ""}</article>
        </div>
        ${activeView.quiz ? renderPocusQuizCard(activeView.quiz, `${modKey}:${activeView.id}`) : ""}
      `}
    `;
  }

  function renderLungPocus() {
    const L = window.KN_ECHO_DATA.LUNG_DATA;
    const M = window.KN_POCUS_MULTIORGAN;
    const zones = ["Anterior Upper", "Anterior Lower", "Lateral", "Posterior / PLAPS"];
    const q = state.search.trim().toLowerCase();
    const abnormals = L.abnormalFindings.filter(a => !q || (a.name + " " + a.definition).toLowerCase().includes(q));
    return `
      ${M ? renderStructuredPocusModule({
        icon: "🫁",
        title: "Lung POCUS — Imaging, Video Library & Protocols",
        subtitle: "Pleural sliding, A-lines, B-lines, consolidation, pleural effusion, pneumothorax, BLUE & FALLS protocols.",
        modKey: "lung",
        views: M.LUNG_VIEWS,
        subtab: state.lungSubtab,
        activeViewId: state.activeLungViewId
      }) : ""}
      <section class="eep-hero-banner" style="margin-top:14px;">
        <h2 style="margin:0 0 6px; font-size:16px;">Interactive Zone &amp; Normal vs Abnormal Explorer</h2>
        <div class="eep-chip-row">
          ${zones.map(z => `<button type="button" class="eep-nav-tab ${state.activeLungZone === z ? 'is-active' : ''}" data-eep-lzone="${esc(z)}">${esc(z)}</button>`).join("")}
        </div>
        <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="eep-btn-${state.lungCompareMode === 'normal' ? 'primary' : 'ghost'}" data-eep-lcomp="normal">Normal A-Profile / Sliding</button>
          <button type="button" class="eep-btn-${state.lungCompareMode === 'abnormal' ? 'primary' : 'ghost'}" data-eep-lcomp="abnormal">Abnormal B-Lines / PTX / Consolidation</button>
        </div>
      </section>
      <article class="eep-card" style="margin-bottom:14px;">
        <div class="eep-card-meta"><span>Zone: ${esc(state.activeLungZone)}</span><span>Comparison Mode: ${esc(state.lungCompareMode.toUpperCase())}</span></div>
        ${state.lungCompareMode === 'normal'
          ? `<p><strong>Normal Finding (${esc(state.activeLungZone)}):</strong> Crisp pleural line 0.5 cm below ribs ('Bat sign') with active to-and-fro lung sliding, horizontal A-lines, and M-mode 'Seashore' pattern. Excludes pneumothorax at this point.</p>`
          : `<p><strong>Abnormal Patterns (${esc(state.activeLungZone)}):</strong> Look for >= 3 vertical B-lines (interstitial syndrome), irregular/thickened pleura (ARDS), absent sliding + A-lines + Lung Point (PTX), or dependent PLAPS consolidation/effusion.</p>`
        }
      </article>
      <div class="eep-dash-grid">
        ${abnormals.map(a => `
          <article class="eep-card">
            <h3>${esc(a.name)}</h3>
            ${a.schematicSvg}
            <p><strong>Definition:</strong> ${esc(a.definition)}</p>
            <p><strong>Interpretation:</strong> ${esc(a.interpretation)} (<em>DDx:</em> ${esc(a.differential)})</p>
            <p><strong>Pitfalls:</strong> ${esc(a.pitfalls)}</p>
          </article>
        `).join("")}
        ${L.protocols.map(p => `<article class="eep-card"><div class="eep-card-meta"><span>Educational Protocol</span></div><h3>${esc(p.name)}</h3><p>${esc(p.context)}</p></article>`).join("")}
      </div>
    `;
  }

  function renderAbdominalPocus() {
    const M = window.KN_POCUS_MULTIORGAN;
    if (!M) return `<div class="eep-card"><p>Abdominal POCUS data unavailable.</p></div>`;
    return `
      ${renderStructuredPocusModule({
        icon: "🩺",
        title: "Liver & Abdominal POCUS Lab",
        subtitle: "Hepatic parenchyma, Morison's pouch, intraperitoneal free fluid/ascites, and hepatic/portal venous Doppler. Uses liver.glb in 3D Probe Lab.",
        modKey: "abd",
        views: M.ABDOMINAL_VIEWS,
        subtab: state.abdSubtab,
        activeViewId: state.activeAbdViewId
      })}
      <div class="eep-card" style="margin-top:12px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
          <span>Explore <strong>liver.glb</strong> in the interactive 3D abdominal/subcostal acoustic window:</span>
          <a href="/echo-expert-pro/probe-lab" class="eep-btn-primary" style="text-decoration:none;">Open liver.glb in 3D Probe Lab →</a>
        </div>
      </div>
    `;
  }

  function renderRenalPocus() {
    const M = window.KN_POCUS_MULTIORGAN;
    if (!M) return `<div class="eep-card"><p>Renal POCUS data unavailable.</p></div>`;
    return `
      ${renderStructuredPocusModule({
        icon: "🫘",
        title: "Renal & Bladder POCUS Lab",
        subtitle: "Longitudinal/transverse renal views, hydronephrosis grading, cortical thinning & bladder retention. Uses single unilateral kidney.glb model.",
        modKey: "renal",
        views: M.RENAL_VIEWS,
        subtab: state.renalSubtab,
        activeViewId: state.activeRenalViewId
      })}
      <div class="eep-card" style="margin-top:12px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
          <span>Note: <strong>kidney.glb</strong> is a single unilateral kidney model (never inferred as bilateral anatomy).</span>
          <a href="/echo-expert-pro/probe-lab" class="eep-btn-primary" style="text-decoration:none;">Inspect kidney.glb in 3D Probe Lab →</a>
        </div>
      </div>
    `;
  }

  function renderEfast() {
    const M = window.KN_POCUS_MULTIORGAN;
    if (!M) return `<div class="eep-card"><p>eFAST module data unavailable.</p></div>`;
    const windows = M.EFAST_WINDOWS;
    const activeW = windows.find(w => w.id === state.activeEfastId) || windows[0];
    const P = window.KNPocusPlayer;
    const sim = M.EFAST_SIM_SCENARIO;
    const statusLabel = (st) => st || "Not performed";
    const statusClass = (st) => st === "Positive finding" ? "is-pos" : st === "Negative finding" ? "is-neg" : st === "Completed" ? "is-done" : "";

    return `
      <section class="eep-hero-banner">
        <h1>🚨 eFAST Examination — Extended Focused Assessment with Sonography in Trauma</h1>
        <p>Interactive 5-window trauma sequence, clinical cine library, educational checklist (simulation only — not patient documentation), and progressive trauma scenario.</p>
        <div class="eep-subtab-bar" style="margin-top:10px;">
          <button type="button" class="eep-nav-tab ${state.efastSubtab === 'map' ? 'is-active' : ''}" data-efast-subtab="map">🗺️ Interactive 5-Window Map</button>
          <button type="button" class="eep-nav-tab ${state.efastSubtab === 'videos' ? 'is-active' : ''}" data-efast-subtab="videos">🎬 eFAST Video Library</button>
          <button type="button" class="eep-nav-tab ${state.efastSubtab === 'sim' ? 'is-active' : ''}" data-efast-subtab="sim">🚑 Trauma Simulation</button>
        </div>
      </section>

      ${state.efastSubtab === "videos" ? `
        <div class="eep-dash-grid">
          ${windows.map(w => `
            <article class="eep-card">
              ${P ? P.renderPlayerHTML({ id: `efast-vid-${w.id}`, title: w.name, media: w.media, animKind: w.animKind, labels: w.labels }) : ""}
              <p><strong>Normal:</strong> ${esc(w.normal)}</p>
              <p><strong>Abnormal:</strong> ${esc(w.abnormal)}</p>
            </article>
          `).join("")}
        </div>
      ` : state.efastSubtab === "sim" ? `
        <article class="eep-card">
          <div class="eep-card-meta"><span>Progressive Trauma Simulation</span><span>Step ${state.efastSimStep} of ${windows.length}</span></div>
          <h3>${esc(sim.title)}</h3>
          <div style="display:grid;gap:8px;margin:8px 0;">
            ${windows.slice(0, state.efastSimStep).map(w => `
              <div class="eep-stepper-box" style="margin:0;">
                <strong>${esc(w.name)}:</strong> ${esc(sim.findings[w.id])}
              </div>
            `).join("")}
          </div>
          ${state.efastSimStep >= windows.length ? `<div class="eep-calc-result is-alert"><strong>Trauma Summary:</strong> ${esc(sim.summary)}</div>` : ""}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="eep-btn-ghost" data-efast-sim="-1" ${state.efastSimStep <= 1 ? 'disabled' : ''}>← Previous Window</button>
            <button type="button" class="eep-btn-primary" data-efast-sim="1" ${state.efastSimStep >= windows.length ? 'disabled' : ''}>Advance to Next Window →</button>
          </div>
        </article>
      ` : `
        <div class="eep-efast-grid">
          ${windows.map(w => {
            const st = state.efastChecklist[w.id] || "Not performed";
            return `
              <button type="button" class="eep-efast-window-btn ${w.id === activeW.id ? 'is-active' : ''}" data-efast-win="${esc(w.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
                  <strong>${esc(w.name)}</strong>
                  <span class="eep-status-pill ${statusClass(st)}">${esc(statusLabel(st))}</span>
                </div>
                <span style="font-size:11.5px;color:var(--kn-text-secondary);">${esc(w.probePos)}</span>
              </button>
            `;
          }).join("")}
        </div>

        <article class="eep-card" style="margin-bottom:14px;">
          <div class="eep-card-meta">
            <span>Window ${activeW.stepNum} of 5 · Educational Checklist (Not Patient Documentation)</span>
            <select id="eepEfastStatusSel" data-efast-status-for="${esc(activeW.id)}" aria-label="Educational window checklist status" style="padding:5px 8px;border-radius:8px;border:1px solid var(--kn-border);background:var(--kn-surface);color:var(--kn-text-primary);font-weight:700;">
              ${["Not performed", "Completed", "Inadequate view", "Positive finding", "Negative finding"].map(opt => `
                <option value="${opt}" ${(state.efastChecklist[activeW.id] || "Not performed") === opt ? 'selected' : ''}>${opt}</option>
              `).join("")}
            </select>
          </div>
          ${P ? P.renderPlayerHTML({ id: `efast-main-${activeW.id}`, title: activeW.name, media: activeW.media, animKind: activeW.animKind, labels: activeW.labels }) : ""}
        </article>

        <div class="eep-structure-grid">
          <article class="eep-card"><h3>Probe Position &amp; Orientation</h3><p><strong>Position:</strong> ${esc(activeW.probePos)}</p><p><strong>Orientation:</strong> ${esc(activeW.probeOrient)}</p></article>
          <article class="eep-card"><h3>Acquisition Technique</h3><p>${esc(activeW.technique)}</p></article>
          <article class="eep-card"><h3>Normal vs Abnormal</h3><p><strong>Normal:</strong> ${esc(activeW.normal)}</p><p><strong>Abnormal:</strong> ${esc(activeW.abnormal)}</p></article>
          <article class="eep-card"><h3>Common Errors &amp; Interpretation</h3><p><strong>Errors:</strong> ${esc(activeW.errors)}</p><p><strong>Interpretation:</strong> ${esc(activeW.interpretation)}</p></article>
        </div>
      `}
    `;
  }

  function renderProbeLabHub() {
    return `
      <section class="eep-hero-banner">
        <h1>🧭 3D Ultrasound Probe Lab &amp; Live Anatomical Cross-Section</h1>
        <p>Launch the full-screen interactive 3D GLB thorax simulator (heart.glb, ribcage.glb, lungs.glb, liver.glb, kidney.glb) with handheld probe surface constraint, real-time cross-sectional imaging, and clinical cine library.</p>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <a href="/echo-expert-pro/probe-lab" class="eep-btn-primary" style="text-decoration:none;">Launch Full 3D Probe Lab →</a>
          <button type="button" class="eep-btn-ghost" data-eep-tab="learning">Open 2D Probe Simulator &amp; Quizzes</button>
        </div>
      </section>
    `;
  }

  function renderVexusWaveformSVG(vessel) {
    const labels = {
      ivc: { title: "IVC Respiratory Variation (Subcostal)", path: "M20 85 L280 85", sub: "Screen for IVC >= 2.0 cm before applying VExUS Doppler!" },
      hepatic: { title: "Hepatic Vein Doppler (ECG-Gated)", path: "M20 60 L60 60 L80 105 L105 60 L130 85 L160 60 L200 60 L220 35 L250 60", sub: "Normal: S > D below baseline | Severe: S-wave reversal ABOVE baseline" },
      portal: { title: "Portal Vein Doppler (Hepatopetal)", path: "M20 75 Q70 70 120 75 T220 75 T290 75", sub: "Normal PF < 30% | Severe: Pulsatility Fraction >= 50% (systolic dips)" },
      intrarenal: { title: "Intrarenal Venous Doppler", path: "M20 90 L290 90", sub: "Normal: Continuous flow | Severe: Diastolic-only monophasic pulses" }
    };
    const cfg = labels[vessel] || labels.hepatic;
    return `
      <svg viewBox="0 0 320 140" class="eep-svg-schematic" role="img" aria-label="Educational Waveform: ${cfg.title}">
        <rect x="8" y="8" width="304" height="124" rx="8" fill="rgba(15,23,42,0.94)" stroke="#38bdf8" stroke-width="1.2"/>
        <line x1="20" y1="60" x2="300" y2="60" stroke="#64748b" stroke-dasharray="4 4"/>
        <path d="${cfg.path}" fill="none" stroke="#34d399" stroke-width="2.8"/>
        <text x="160" y="25" fill="#7dd3fc" font-size="10.5" font-weight="700" text-anchor="middle">${cfg.title}</text>
        <text x="160" y="122" fill="#cbd5e1" font-size="8.5" text-anchor="middle">${cfg.sub}</text>
      </svg>
    `;
  }

  function renderHaemodynamics() {
    const H = window.KN_ECHO_DATA.HAEMODYNAMICS_DATA;
    return `
      <section class="eep-hero-banner">
        <h1>🌊 Haemodynamics &amp; Interactive VExUS Waveform Lab</h1>
        <p><strong>Core Principle:</strong> Venous congestion is NOT synonymous with fluid responsiveness. Never use VExUS alone to decide fluid administration.</p>
        <div class="eep-chip-row" style="margin-top:10px;">
          ${["ivc", "hepatic", "portal", "intrarenal"].map(v => `
            <button type="button" class="eep-nav-tab ${state.vexusVessel === v ? 'is-active' : ''}" data-eep-vexus="${v}">${v.toUpperCase()} Doppler</button>
          `).join("")}
        </div>
      </section>
      <div class="eep-view-detail-grid" style="margin-bottom:14px;">
        <article class="eep-card">
          <h3>Interactive Waveform: ${esc(state.vexusVessel.toUpperCase())}</h3>
          ${renderVexusWaveformSVG(state.vexusVessel)}
          <p>${state.vexusVessel === 'ivc' ? esc(H.ivc.thresholds + " " + H.ivc.pitfalls) : esc((H.venousDoppler.find(x => x.id === state.vexusVessel) || {}).abnormal || "")}</p>
          ${window.KNPocusPlayer && window.KN_POCUS_MULTIORGAN ? window.KNPocusPlayer.renderPlayerHTML({ id: "vexus-ivc-player", title: "Subcostal IVC Longitudinal Cine", media: window.KN_POCUS_MULTIORGAN.MEDIA.subcostal_ivc, labels: ["Liver", "IVC", "Hepatic Vein", "RA"] }) : ""}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
            <button type="button" class="eep-btn-ghost" data-eep-tab="abdominal">Open Liver &amp; Portal Doppler →</button>
            <button type="button" class="eep-btn-ghost" data-eep-tab="renal">Open Renal POCUS →</button>
          </div>
        </article>
        <article class="eep-card">
          <h3>Step-by-Step VExUS Interpretation (Step ${state.vexusStep} of 2)</h3>
          <div class="eep-stepper-box">
            ${state.vexusStep === 1
              ? "<strong>Step 1 — Screen IVC:</strong> Measure IVC diameter 1–2 cm distal to hepatic vein. If IVC &lt; 2.0 cm -> <strong>VExUS Grade 0 (No Congestion)</strong>."
              : "<strong>Step 2 — Grade Venous Doppler (when IVC >= 2.0 cm):</strong> Count severe abnormalities (Hepatic S-reversal, Portal PF >= 50%, Intrarenal diastolic-only): 0 -> Grade 1; 1 -> Grade 2; >= 2 -> Grade 3."}
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="eep-btn-ghost" data-eep-vstep="1">Step 1: IVC</button>
            <button type="button" class="eep-btn-primary" data-eep-vstep="2">Step 2: Doppler Grading</button>
          </div>
          <p style="font-size:12px;"><strong>Confounders:</strong> ${esc(H.vexus.confounders)}</p>
        </article>
      </div>
      <div class="eep-dash-grid">
        <article class="eep-card">
          <h3>Physiological Distinctions</h3>
          <ul style="margin:0; padding-left:18px; font-size:13px;">
            ${H.vexus.keyDistinctions.map(k => `<li><strong>${esc(k.term)}:</strong> ${esc(k.def)}</li>`).join("")}
          </ul>
        </article>
        ${H.shockPhenotypes.map(s => `<article class="eep-card"><div class="eep-card-meta"><span>Shock Phenotype</span></div><h3>${esc(s.type)}</h3><p>${esc(s.echo)}</p></article>`).join("")}
      </div>
    `;
  }

  function renderDiaphragm() {
    const D = window.KN_ECHO_DATA.DIAPHRAGM_DATA;
    return `
      <section class="eep-hero-banner">
        <h1>🌬️ Diaphragm Ultrasound — Interactive B-Mode &amp; M-Mode</h1>
        <p>${esc(D.anatomy)} <em>Simulated educational measurement examples below.</em></p>
        <div style="margin-top:10px; display:flex; gap:8px;">
          <button type="button" class="eep-btn-${state.diaphMode === 'mmode' ? 'primary' : 'ghost'}" data-eep-dmode="mmode">M-Mode Excursion</button>
          <button type="button" class="eep-btn-${state.diaphMode === 'bmode' ? 'primary' : 'ghost'}" data-eep-dmode="bmode">B-Mode ZOA Thickness (DTF)</button>
        </div>
      </section>
      <div class="eep-dash-grid">
        <article class="eep-card">
          <h3>${state.diaphMode === 'mmode' ? "M-Mode Subcostal Excursion" : "B-Mode Zone of Apposition"}</h3>
          <p>${state.diaphMode === 'mmode' ? esc(D.excursion.probe + " " + D.excursion.confounder) : esc(D.thickeningFraction.probe + " " + D.thickeningFraction.normal)}</p>
          <p><strong>Weaning Limitations:</strong> ${esc(D.weaningLimitations)}</p>
          ${window.KNPocusPlayer && window.KN_POCUS_MULTIORGAN ? window.KNPocusPlayer.renderPlayerHTML({ id: "diaph-player", title: "Diaphragm Respiratory Context & M-Mode Excursion", media: state.diaphMode === "mmode" ? null : window.KN_POCUS_MULTIORGAN.MEDIA.diaphragm_resp, animKind: "diaphragm", labels: ["Diaphragm Dome", "Excursion"] }) : ""}
        </article>
        <article class="eep-card">
          <h3>🧮 Interactive Diaphragm Marker Simulator</h3>
          <div class="eep-calc-inputs">
            <label>Excursion (cm, SBT): <span id="ecDiaphExcLbl">1.6</span><input type="range" id="ecDiaphExc" value="1.6" min="0.2" max="4.5" step="0.1" data-ec-live="diaphragm"></label>
            <label>T_insp (mm): <span id="ecDiaphTiLbl">3.0</span><input type="range" id="ecDiaphTi" value="3.0" min="1.0" max="6.0" step="0.1" data-ec-live="diaphragm"></label>
            <label>T_exp (mm): <span id="ecDiaphTeLbl">2.2</span><input type="range" id="ecDiaphTe" value="2.2" min="1.0" max="4.5" step="0.1" data-ec-live="diaphragm"></label>
          </div>
          <div id="ecOutDiaph">${renderCalcResultHTML(window.KN_ECHO_CALC.calcDiaphragmMetrics({ excursionCm: 1.6, tInspMm: 3.0, tExpMm: 2.2 }))}</div>
        </article>
      </div>
    `;
  }

  function renderCases() {
    const cases = window.KN_ECHO_DATA.CASE_LIBRARY;
    const c = cases[state.activeCaseIdx] || cases[0];
    const rev = Boolean(state.caseRevealed[c.id]);
    const done = isCompleted("case:" + c.id);
    const doneCount = countCompleted(cases.map(x => "case:" + x.id));

    return `
      <section class="eep-hero-banner">
        <h1>🩺 Interactive Case Library (Case ${state.activeCaseIdx + 1} of ${cases.length} · ${doneCount} Solved)</h1>
        <p>Fictional educational cases with illustrative anatomical schematics. Step through View → Findings → Interpretation before revealing the explanation.</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
          <button type="button" class="eep-btn-ghost" data-eep-cnav="-1" ${state.activeCaseIdx === 0 ? 'disabled' : ''}>← Prev Case</button>
          <button type="button" class="eep-btn-ghost" data-eep-cnav="1" ${state.activeCaseIdx >= cases.length - 1 ? 'disabled' : ''}>Next Case →</button>
          <select id="eepCaseSelect" style="padding:7px 10px; border-radius:9px; border:1px solid var(--kn-border); background:var(--kn-surface); color:var(--kn-text-primary); font-weight:700;">
            ${cases.map((cs, i) => `<option value="${i}" ${i === state.activeCaseIdx ? 'selected' : ''}>Case ${i + 1}: ${esc(cs.title)}</option>`).join("")}
          </select>
        </div>
      </section>
      <article class="eep-card">
        <div class="eep-card-meta"><span>${esc(c.label)}</span><span class="eep-evidence-tag">${done ? "✓ Completed" : "In Progress"}</span></div>
        <h2 style="margin:0;">${esc(c.title)}</h2>
        <p><strong>Step 1 — Presentation:</strong> ${esc(c.presentation)} (${esc(c.history)})</p>
        <p><strong>Exam &amp; Haemodynamics:</strong> ${esc(c.exam)} | ${esc(c.haemodynamics)}</p>
        ${c.schematicSvg}
        <div class="eep-stepper-box">
          <strong>Steps 2–4 Assessment Prompts:</strong><br>
          • Identify best ultrasound window/view.<br>
          • Identify key abnormal findings.<br>
          • Interpret haemodynamic / pulmonary pathophysiology.
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="eep-btn-primary" data-eep-case-reveal="${esc(c.id)}">${rev ? "Hide Explanation" : "Step 5–7: Reveal Answer & Explanation"}</button>
          <button type="button" class="eep-btn-ghost" data-eep-complete="case:${esc(c.id)}">${done ? "✓ Completed" : "Mark Case Completed"}</button>
        </div>
        ${rev ? `
          <div class="eep-calc-result is-good" style="margin-top:8px;">
            <div><strong>View:</strong> ${esc(c.qView)}</div>
            <div><strong>Findings:</strong> ${esc(c.qFindings)}</div>
            <div><strong>Interpretation:</strong> ${esc(c.qInterpret)}</div>
            <div style="margin-top:4px;"><strong>Explanation:</strong> ${esc(c.explanation)}</div>
            <div><strong>Clinical Correlation:</strong> ${esc(c.correlation)}</div>
            <div><strong>Pitfalls:</strong> ${esc(c.pitfalls)}</div>
            <div style="font-size:11.5px;"><strong>References:</strong> ${esc((c.references || []).join("; "))}</div>
          </div>
        ` : ""}
      </article>
    `;
  }

  function renderLearningAndProbeLab() {
    const D = window.KN_ECHO_DATA;
    const filteredQ = D.LEARNING_QUIZZES.filter(q => state.quizFilter === "All" || q.level === state.quizFilter);
    const activeProbe = D.PROBE_POSITIONS.find(p => p.id === state.activeProbeId) || D.PROBE_POSITIONS[0];
    const targetView = D.CARDIAC_VIEWS.find(v => v.id === activeProbe.viewId) || D.CARDIAC_VIEWS[0];
    const badges = getUnlockedBadges();
    const score = Object.keys(state.quizAnswers).filter(qid => {
      const q = D.LEARNING_QUIZZES.find(x => x.id === qid);
      return q && state.quizAnswers[qid] === q.ans;
    }).length;

    return `
      <section class="eep-hero-banner">
        <h1>🎓 Learning Lab &amp; Interactive 2D Probe Simulator</h1>
        <p>Track authentic learning badges, quiz accuracy (${score}/${Object.keys(state.quizAnswers).length} correct), and explore probe placement.</p>
        <div class="eep-chip-row" style="margin-top:10px;">
          ${badges.map(b => `<span class="${b.unlocked ? 'eep-badge-unlocked' : 'eep-badge-locked'}">${esc(b.label)}</span>`).join("")}
        </div>
      </section>

      <article class="eep-card" style="margin-bottom:16px;">
        <div class="eep-card-meta"><span>🧭 Probe Lab — Interactive 2D Chest Simulator</span><span class="eep-evidence-tag">Educational Simulation – Not Diagnostic Imaging</span></div>
        <div style="margin:10px 0 12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(34,211,238,0.1);border:1px solid rgba(34,211,238,0.28);">
          <div style="font-size:13px;"><strong>NEW: Interactive 3D Thoracic Ultrasound Simulator</strong> — Rotate 3D anatomy, drag the transducer across the chest wall &amp; practice all 12 echo views.</div>
          <a href="/echo-expert-pro/probe-lab" class="eep-btn-primary" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;">Launch 3D Probe Lab →</a>
        </div>
        <div class="eep-chip-row">
          ${D.PROBE_POSITIONS.map(p => `
            <button type="button" class="eep-nav-tab ${p.id === activeProbe.id ? 'is-active' : ''}" data-eep-probe="${esc(p.id)}">${esc(p.label)}</button>
          `).join("")}
          <button type="button" class="eep-btn-ghost" data-eep-probe-reset="1">↺ Reset Position</button>
        </div>
        <div class="eep-calc-inputs" style="margin-top:6px;">
          <label>Marker Direction
            <select id="eepProbeMarkerSel">
              <option value="Right Shoulder (10–11 o'clock)" ${state.probeMarker.includes('Right') ? 'selected' : ''}>Right Shoulder (10–11 o'clock)</option>
              <option value="Left Shoulder (1–2 o'clock)" ${state.probeMarker.includes('Left Shoulder') ? 'selected' : ''}>Left Shoulder (1–2 o'clock)</option>
              <option value="Left Axilla (3 o'clock)" ${state.probeMarker.includes('Axilla') ? 'selected' : ''}>Left Axilla (3 o'clock)</option>
              <option value="Head (12 o'clock)" ${state.probeMarker.includes('Head') ? 'selected' : ''}>Head (12 o'clock)</option>
            </select>
          </label>
          <label>Probe Angulation
            <select id="eepProbeTiltSel">
              <option value="Neutral / Perpendicular" ${state.probeTilt.includes('Neutral') ? 'selected' : ''}>Neutral / Perpendicular</option>
              <option value="Anterior / Base Tilt" ${state.probeTilt.includes('Base') ? 'selected' : ''}>Anterior / Base Tilt</option>
              <option value="Inferior / Apical Fan" ${state.probeTilt.includes('Apical') ? 'selected' : ''}>Inferior / Apical Fan</option>
            </select>
          </label>
        </div>
        <div class="eep-view-detail-grid">
          <div class="eep-field-box">
            <strong>2D Chest Acoustic Window: ${esc(activeProbe.label)}</strong>
            Marker: ${esc(state.probeMarker)}<br>
            Angulation: ${esc(state.probeTilt)}<br>
            Corresponding View: <strong>${esc(targetView.name)}</strong><br>
            Acquisition Guidance: ${esc(activeProbe.hint)}<br>
            Expected Structures: ${esc(targetView.structures)}
          </div>
          <div class="eep-field-box">${targetView.schematicSvg}</div>
        </div>
      </article>

      <div class="eep-chip-row" style="margin-bottom:12px;">
        ${["All", "Beginner", "Intermediate", "Advanced"].map(lvl => `
          <button type="button" class="eep-nav-tab ${state.quizFilter === lvl ? 'is-active' : ''}" data-eep-qfilter="${lvl}">${lvl}</button>
        `).join("")}
      </div>
      <div class="eep-dash-grid">
        ${filteredQ.map(q => {
          const picked = state.quizAnswers[q.id];
          return `
            <article class="eep-card">
              <div class="eep-card-meta"><span>${esc(q.level)}</span></div>
              <h3>${esc(q.q)}</h3>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${q.opts.map((opt, idx) => {
                  const isPicked = picked === idx;
                  const isRight = idx === q.ans;
                  let style = "";
                  if (picked !== undefined) {
                    if (isRight) style = "border-color:#059669; background:rgba(5,150,105,0.12);";
                    else if (isPicked) style = "border-color:#dc2626; background:rgba(220,38,38,0.12);";
                  }
                  return `<button type="button" class="eep-btn-ghost" style="text-align:left; ${style}" data-eep-quiz="${esc(q.id)}" data-eep-qopt="${idx}">${String.fromCharCode(65 + idx)}. ${esc(opt)}</button>`;
                }).join("")}
              </div>
              ${picked !== undefined ? `<div class="eep-calc-result is-${picked === q.ans ? 'good' : 'alert'}">${esc(q.exp)}</div>` : ""}
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function runCalc(kind, logUsage) {
    const C = window.KN_ECHO_CALC;
    if (!C) return;
    const val = id => document.getElementById(id)?.value;
    if (logUsage) recordMeasurementUsed();
    if (kind === "lvef") {
      document.getElementById("ecOutLvef").innerHTML = renderCalcResultHTML(C.calcLVEFSimpson(val("ecEdv"), val("ecEsv")), true);
    } else if (kind === "lvot") {
      document.getElementById("ecOutLvot").innerHTML = renderCalcResultHTML(C.calcLVOTStrokeVolumeAndCO(val("ecLvotD"), val("ecLvotVti"), val("ecHr"), val("ecBsa")));
    } else if (kind === "fsMass") {
      const fs = C.calcFractionalShortening(val("ecEdd"), val("ecEsd"));
      const ms = C.calcLVMass(val("ecEdd"), val("ecIvs"), val("ecPw"), val("ecBsa"));
      document.getElementById("ecOutFsMass").innerHTML = renderCalcResultHTML(fs) + renderCalcResultHTML(ms);
    } else if (kind === "rv") {
      document.getElementById("ecOutRv").innerHTML = renderCalcResultHTML(C.calcRVAssessment({ tapseMm: val("ecTapse"), rvSPrimeCmS: val("ecRvS"), trVelMs: val("ecTrv"), rapMmHg: val("ecRap") }));
    } else if (kind === "diast") {
      document.getElementById("ecOutDiast").innerHTML = renderCalcResultHTML(C.calcDiastolicFunction({ eVelCmS: val("ecE"), aVelCmS: val("ecA"), ePrimeSeptalCmS: val("ecESep"), ePrimeLateralCmS: val("ecELat") }));
    } else if (kind === "valve") {
      const asRes = C.calcAorticStenosis({ lvotDiamCm: val("ecAsD"), lvotVtiCm: val("ecAsLvti"), avVtiCm: val("ecAsAvti") });
      const mvRes = val("ecMvPht") ? C.calcMitralValveAreaPHT(val("ecMvPht")) : null;
      document.getElementById("ecOutValve").innerHTML = renderCalcResultHTML(asRes) + (mvRes ? renderCalcResultHTML(mvRes) : "");
    } else if (kind === "res") {
      document.getElementById("ecOutRes").innerHTML = renderCalcResultHTML(C.calcVascularResistance({ mapMmHg: val("ecMap"), cvpMmHg: val("ecCvp"), mpapMmHg: val("ecMpap"), pcwpMmHg: val("ecPcwp"), coLMin: val("ecCo") }));
    } else if (kind === "diaphragm") {
      const exc = val("ecDiaphExc"), ti = val("ecDiaphTi"), te = val("ecDiaphTe");
      const l1 = document.getElementById("ecDiaphExcLbl"); if (l1) l1.textContent = exc;
      const l2 = document.getElementById("ecDiaphTiLbl"); if (l2) l2.textContent = ti;
      const l3 = document.getElementById("ecDiaphTeLbl"); if (l3) l3.textContent = te;
      document.getElementById("ecOutDiaph").innerHTML = renderCalcResultHTML(C.calcDiaphragmMetrics({ excursionCm: exc, tInspMm: ti, tExpMm: te }));
    }
  }

  function render() {
    const stage = document.getElementById("eepMainStage");
    if (!stage) return;

    if (window.KNPocusPlayer) window.KNPocusPlayer.stopAllAnimations(stage);

    let activeText = "Menu";
    document.querySelectorAll("#eepModuleNav [data-eep-tab]").forEach(btn => {
      const active = btn.getAttribute("data-eep-tab") === state.tab;
      btn.classList.toggle("is-active", active);
      if (active) activeText = btn.textContent.trim().split(/\s+/).slice(1).join(" ") || btn.textContent.trim();
    });
    const modLbl = document.getElementById("eepActiveModuleLabel");
    if (modLbl) modLbl.textContent = activeText;

    let bodyHTML = "";
    if (state.tab === "dashboard") bodyHTML = renderDashboard();
    else if (state.tab === "cardiac") bodyHTML = renderCardiacEchoLab();
    else if (state.tab === "measurements") bodyHTML = renderMeasurements();
    else if (state.tab === "lung") bodyHTML = renderLungPocus();
    else if (state.tab === "abdominal") bodyHTML = renderAbdominalPocus();
    else if (state.tab === "renal") bodyHTML = renderRenalPocus();
    else if (state.tab === "efast") bodyHTML = renderEfast();
    else if (state.tab === "haemodynamics") bodyHTML = renderHaemodynamics();
    else if (state.tab === "diaphragm") bodyHTML = renderDiaphragm();
    else if (state.tab === "cases") bodyHTML = renderCases();
    else if (state.tab === "probelab") bodyHTML = renderProbeLabHub();
    else if (state.tab === "learning") bodyHTML = renderLearningAndProbeLab();

    stage.innerHTML = renderBreadcrumbBar() + bodyHTML;
    if (window.KNPocusPlayer) window.KNPocusPlayer.hydratePlayers(stage);
  }

  function bindEvents() {
    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "eepQuickSearchInput") {
        state.search = e.target.value || "";
        const pos = e.target.selectionStart;
        render();
        const re = document.getElementById("eepQuickSearchInput");
        if (re) { re.focus(); try { re.setSelectionRange(pos, pos); } catch (_) {} }
        return;
      }
      const liveKind = e.target.getAttribute && e.target.getAttribute("data-ec-live");
      if (liveKind) { runCalc(liveKind, false); return; }
      const card = e.target.closest && e.target.closest("[data-ec-card]");
      if (card) { runCalc(card.getAttribute("data-ec-card"), false); }
    });

    document.addEventListener("change", (e) => {
      if (e.target && e.target.id === "eepCaseSelect") {
        state.activeCaseIdx = Number(e.target.value) || 0;
        render();
      } else if (e.target && e.target.id === "eepProbeMarkerSel") {
        state.probeMarker = e.target.value;
        render();
      } else if (e.target && e.target.id === "eepProbeTiltSel") {
        state.probeTilt = e.target.value;
        render();
      } else if (e.target && e.target.id === "eepEfastStatusSel") {
        const wid = e.target.getAttribute("data-efast-status-for");
        if (wid) {
          state.efastChecklist[wid] = e.target.value;
          render();
        }
      }
    });

    document.addEventListener("click", (e) => {
      const drawerToggle = e.target.closest("#eepMobileNavToggle");
      if (drawerToggle) {
        const nav = document.getElementById("eepModuleNav");
        if (nav) {
          const open = nav.classList.toggle("is-open");
          drawerToggle.setAttribute("aria-expanded", String(open));
        }
        return;
      }
      const anat = e.target.closest("[data-anat-label]");
      if (anat) {
        state.anatNote = `${anat.getAttribute("data-anat-label")}: ${anat.getAttribute("data-anat-desc")}`;
        const tip = document.getElementById("eepAnatTooltip");
        if (tip) tip.textContent = state.anatNote;
        return;
      }
      const tabBtn = e.target.closest("[data-eep-tab]");
      if (tabBtn) {
        state.tab = tabBtn.getAttribute("data-eep-tab") || "dashboard";
        const nav = document.getElementById("eepModuleNav");
        const toggle = document.getElementById("eepMobileNavToggle");
        if (nav) nav.classList.remove("is-open");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
        recordActivity("module", state.tab, state.tab.toUpperCase());
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const pSub = e.target.closest("[data-pocus-subtab]");
      if (pSub) {
        const mod = pSub.getAttribute("data-pocus-subtab");
        const val = pSub.getAttribute("data-val");
        if (mod === "lung") state.lungSubtab = val;
        else if (mod === "abd") state.abdSubtab = val;
        else if (mod === "renal") state.renalSubtab = val;
        render();
        return;
      }
      const pView = e.target.closest("[data-pocus-view]");
      if (pView) {
        const mod = pView.getAttribute("data-pocus-view");
        const val = pView.getAttribute("data-val");
        if (mod === "lung") state.activeLungViewId = val;
        else if (mod === "abd") state.activeAbdViewId = val;
        else if (mod === "renal") state.activeRenalViewId = val;
        render();
        return;
      }
      const pQuiz = e.target.closest("[data-pocus-quiz]");
      if (pQuiz) {
        state.pocusQuizAnswers[pQuiz.getAttribute("data-pocus-quiz")] = Number(pQuiz.getAttribute("data-pocus-qopt"));
        render();
        return;
      }
      const eSub = e.target.closest("[data-efast-subtab]");
      if (eSub) { state.efastSubtab = eSub.getAttribute("data-efast-subtab"); render(); return; }
      const eWin = e.target.closest("[data-efast-win]");
      if (eWin) { state.activeEfastId = eWin.getAttribute("data-efast-win"); render(); return; }
      const eSim = e.target.closest("[data-efast-sim]");
      if (eSim) {
        const max = (window.KN_POCUS_MULTIORGAN?.EFAST_WINDOWS?.length || 5);
        state.efastSimStep = Math.max(1, Math.min(max, state.efastSimStep + Number(eSim.getAttribute("data-efast-sim"))));
        render();
        return;
      }
      const viewBtn = e.target.closest("[data-eep-view]");
      if (viewBtn) {
        state.activeViewId = viewBtn.getAttribute("data-eep-view");
        state.acqStep = 0;
        state.anatNote = "";
        recordActivity("view", state.activeViewId, state.activeViewId.toUpperCase());
        render();
        return;
      }
      if (e.target.closest("[data-eep-prev-view]") || e.target.closest("[data-eep-next-view]")) {
        const list = window.KN_ECHO_DATA.CARDIAC_VIEWS;
        const idx = list.findIndex(v => v.id === state.activeViewId);
        const dir = e.target.closest("[data-eep-next-view]") ? 1 : -1;
        const nextIdx = (idx + dir + list.length) % list.length;
        state.activeViewId = list[nextIdx].id;
        state.acqStep = 0;
        state.anatNote = "";
        render();
        return;
      }
      const acqBtn = e.target.closest("[data-eep-acq]");
      if (acqBtn) {
        state.acqStep = Math.max(0, Math.min(5, state.acqStep + Number(acqBtn.getAttribute("data-eep-acq"))));
        render();
        return;
      }
      const lZone = e.target.closest("[data-eep-lzone]");
      if (lZone) { state.activeLungZone = lZone.getAttribute("data-eep-lzone"); render(); return; }
      const lComp = e.target.closest("[data-eep-lcomp]");
      if (lComp) { state.lungCompareMode = lComp.getAttribute("data-eep-lcomp"); render(); return; }
      const vxBtn = e.target.closest("[data-eep-vexus]");
      if (vxBtn) { state.vexusVessel = vxBtn.getAttribute("data-eep-vexus"); render(); return; }
      const vxStep = e.target.closest("[data-eep-vstep]");
      if (vxStep) { state.vexusStep = Number(vxStep.getAttribute("data-eep-vstep")); render(); return; }
      const dMode = e.target.closest("[data-eep-dmode]");
      if (dMode) { state.diaphMode = dMode.getAttribute("data-eep-dmode"); render(); return; }
      const cNav = e.target.closest("[data-eep-cnav]");
      if (cNav) {
        const cases = window.KN_ECHO_DATA.CASE_LIBRARY;
        state.activeCaseIdx = Math.max(0, Math.min(cases.length - 1, state.activeCaseIdx + Number(cNav.getAttribute("data-eep-cnav"))));
        render();
        return;
      }
      const compBtn = e.target.closest("[data-eep-complete]");
      if (compBtn) { markCompleted(compBtn.getAttribute("data-eep-complete")); render(); return; }
      const caseRev = e.target.closest("[data-eep-case-reveal]");
      if (caseRev) {
        const cid = caseRev.getAttribute("data-eep-case-reveal");
        state.caseRevealed[cid] = !state.caseRevealed[cid];
        render();
        return;
      }
      const qFilter = e.target.closest("[data-eep-qfilter]");
      if (qFilter) { state.quizFilter = qFilter.getAttribute("data-eep-qfilter"); render(); return; }
      const qPick = e.target.closest("[data-eep-quiz]");
      if (qPick) { state.quizAnswers[qPick.getAttribute("data-eep-quiz")] = Number(qPick.getAttribute("data-eep-qopt")); render(); return; }
      const probeBtn = e.target.closest("[data-eep-probe]");
      if (probeBtn) {
        state.activeProbeId = probeBtn.getAttribute("data-eep-probe");
        const pObj = window.KN_ECHO_DATA.PROBE_POSITIONS.find(p => p.id === state.activeProbeId);
        if (pObj) state.probeMarker = pObj.marker;
        render();
        return;
      }
      if (e.target.closest("[data-eep-probe-reset]")) {
        state.activeProbeId = "plax";
        state.probeMarker = "Right Shoulder (10–11 o'clock)";
        state.probeTilt = "Neutral / Perpendicular";
        render();
        return;
      }
      const copyBtn = e.target.closest("[data-ec-copy]");
      if (copyBtn) {
        const outEl = document.getElementById(copyBtn.getAttribute("data-ec-copy"));
        if (outEl && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(outEl.textContent.replace(/\s+/g, " ").trim()).catch(() => {});
        }
        return;
      }
      const resetBtn = e.target.closest("[data-ec-reset]");
      if (resetBtn) {
        const card = document.querySelector(`[data-ec-card="${resetBtn.getAttribute("data-ec-reset")}"]`);
        if (card) {
          card.querySelectorAll("input").forEach(inp => { inp.value = inp.defaultValue || ""; });
          runCalc(resetBtn.getAttribute("data-ec-reset"), false);
        }
        return;
      }
      const calcBtn = e.target.closest("[data-ec-run]");
      if (calcBtn) { runCalc(calcBtn.getAttribute("data-ec-run"), true); }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initBetaModal();
    initFeedbackModal();
    bindEvents();
    render();
  });
})();
