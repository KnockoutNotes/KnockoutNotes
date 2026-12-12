/**
 * ECHO EXPERT PRO — Main Controller (echo-expert-pro.js)
 * Manages: Beta Notice (versioned localStorage), Beta Feedback, 7-Card Dashboard,
 * Cardiac Echo Lab (13 Views), Echo Measurements, Lung POCUS, Venous Doppler & VExUS,
 * Diaphragm Ultrasound, Interactive Case Library, Learning Lab, and Probe Lab.
 */
(function () {
  "use strict";

  const BETA_ACK_KEY = "kn_echo_beta_ack_v1";
  const PROGRESS_KEY = "kn_echo_progress_v1";
  const FEEDBACK_KEY = "kn_echo_feedback_v1";

  const state = {
    tab: "dashboard", // dashboard | cardiac | measurements | lung | haemodynamics | diaphragm | cases | learning
    activeViewId: "",
    activeCaseId: "",
    caseRevealed: {},
    quizFilter: "All",
    quizAnswers: {},
    activeProbeId: "plax"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}"); } catch (_) { return {}; }
  }

  function markCompleted(itemId) {
    const p = getProgress();
    if (!p.completed) p.completed = {};
    if (p.completed[itemId]) delete p.completed[itemId];
    else p.completed[itemId] = Date.now();
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (_) {}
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

  // Theme initialization & toggle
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

  // Versioned First-Entry Beta Notice Modal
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

  // Beta Feedback Modal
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
        ctxInp.value = `Module: ${state.tab}${state.activeViewId ? " / View: " + state.activeViewId : ""}${state.activeCaseId ? " / Case: " + state.activeCaseId : ""}`;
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
      if (statusEl) statusEl.innerHTML = '<span style="color:#059669;">✓ Feedback recorded locally. Thank you for helping validate Echo Expert Pro!</span>';
      form.reset();
    });
  }

  function renderDashboard() {
    const D = window.KN_ECHO_DATA;
    const viewIds = D.CARDIAC_VIEWS.map(v => "view:" + v.id);
    const caseIds = D.CASE_LIBRARY.map(c => "case:" + c.id);
    const lungCount = D.LUNG_DATA.normalFindings.length + D.LUNG_DATA.abnormalFindings.length + D.LUNG_DATA.protocols.length;
    const cards = [
      { tab: "cardiac", icon: "🫀", title: "1. CARDIAC ECHO LAB", desc: "Comprehensive critical care echocardiography learning across 13 standard views.", count: `${D.CARDIAC_VIEWS.length} views`, prog: `${countCompleted(viewIds)}/${D.CARDIAC_VIEWS.length} reviewed` },
      { tab: "measurements", icon: "🧮", title: "2. ECHO MEASUREMENTS", desc: "LV, RV, diastolic, valvular, and haemodynamic calculators with formula validation.", count: "10 validated calculators", prog: "ASE/EACVI bounds" },
      { tab: "lung", icon: "🫁", title: "3. LUNG POCUS", desc: "Lung ultrasound physics, normal & abnormal signs, BLUE & FALLS protocols.", count: `${lungCount} guides & protocols`, prog: "Evidence-graded" },
      { tab: "haemodynamics", icon: "🌊", title: "4. HAEMODYNAMICS & VENOUS DOPPLER", desc: "IVC, hepatic/portal/intrarenal Doppler, VExUS grading, and shock phenotypes.", count: "4 core sections", prog: "Congestion vs FR" },
      { tab: "diaphragm", icon: "🌬️", title: "5. DIAPHRAGM ULTRASOUND", desc: "Diaphragm anatomy, ZOA, excursion & thickening fraction assessment.", count: "2 calculators + guide", prog: "SBT limitations" },
      { tab: "cases", icon: "🩺", title: "6. CASE LIBRARY", desc: "Interactive simulated clinical cases with step-by-step ultrasound interpretation.", count: `${D.CASE_LIBRARY.length} clinical cases`, prog: `${countCompleted(caseIds)}/${D.CASE_LIBRARY.length} solved` },
      { tab: "learning", icon: "🎓", title: "7. LEARNING & PROBE LAB", desc: "Progressive quizzes (Beginner–Advanced) & interactive 2D probe simulator.", count: `${D.LEARNING_QUIZZES.length} quizzes · ${D.PROBE_POSITIONS.length} probe zones`, prog: "Interactive lab" }
    ];

    return `
      <section class="eep-hero-banner">
        <h1>ECHO EXPERT PRO <span class="eep-beta-pill">BETA</span></h1>
        <p>Advanced Point-of-Care Ultrasound &amp; Critical Care Echocardiography Learning Platform · <em>"See beyond the monitor. Learn. Acquire. Interpret. Integrate."</em></p>
      </section>
      <div class="eep-dash-grid">
        ${cards.map(c => `
          <article class="eep-card">
            <div class="eep-card-meta"><span>${c.icon} ${esc(c.count)}</span><span>${esc(c.prog)}</span></div>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.desc)}</p>
            <button type="button" class="eep-btn-primary" data-eep-tab="${esc(c.tab)}" style="margin-top:auto;">Enter Module →</button>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderCardiacEchoLab() {
    const D = window.KN_ECHO_DATA;
    if (state.activeViewId) {
      const v = D.CARDIAC_VIEWS.find(x => x.id === state.activeViewId);
      if (v) {
        const done = isCompleted("view:" + v.id);
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
            <button type="button" class="eep-btn-ghost" data-eep-back-views="1">← Back to All 13 Views</button>
            <div style="display:flex; gap:8px; align-items:center;">
              <span class="eep-evidence-tag">${esc(v.evidenceStatus)}</span>
              <button type="button" class="eep-btn-primary" data-eep-complete="view:${esc(v.id)}">${done ? "✓ Reviewed" : "Mark View Reviewed"}</button>
            </div>
          </div>
          <article class="eep-card">
            <div class="eep-card-meta"><span>${esc(v.group)} Window</span><span>Probe: ${esc(v.probe)}</span></div>
            <h2 style="margin:0;">${esc(v.name)}</h2>
            <p>${esc(v.purpose)}</p>
            <div>${v.schematicSvg}</div>
            <div class="eep-view-detail-grid">
              <div class="eep-field-box"><strong>Patient Positioning</strong>${esc(v.positioning)}</div>
              <div class="eep-field-box"><strong>Probe Position &amp; Orientation</strong>${esc(v.probePosition)} · ${esc(v.orientation)}</div>
              <div class="eep-field-box"><strong>Indicator / Marker Direction</strong>${esc(v.marker)}</div>
              <div class="eep-field-box"><strong>Probe Movements &amp; Angulation</strong>${esc(v.movements)}</div>
              <div class="eep-field-box"><strong>Image Acquisition Steps</strong><ol style="margin:4px 0 0; padding-left:18px;">${v.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>
              <div class="eep-field-box"><strong>Normal Anatomical Structures &amp; Landmarks</strong>${esc(v.structures)}<br><em>Landmark:</em> ${esc(v.landmarks)}</div>
              <div class="eep-field-box"><strong>Expected Appearance &amp; Optimisation</strong>${esc(v.appearance)}<br><em>Optimisation:</em> ${esc(v.optimisation)}</div>
              <div class="eep-field-box"><strong>Common Acquisition Errors</strong>${esc(v.errors)}</div>
              <div class="eep-field-box"><strong>Clinical Applications &amp; Pathologies</strong>${esc(v.applications)}<br><em>Pathologies:</em> ${esc(v.pathologies)}</div>
              <div class="eep-field-box"><strong>Related Measurements &amp; References</strong>${esc(v.measurements)}<br><em>Refs:</em> ${esc((v.references || []).join("; "))}</div>
            </div>
          </article>
        `;
      }
    }

    const groups = ["Parasternal", "Apical", "Subcostal", "Suprasternal"];
    return `
      <section class="eep-hero-banner">
        <h1>🫀 Cardiac Echo Lab (13 Standard Views)</h1>
        <p>Focused &amp; Critical Care Echocardiography windows with anatomical schematics (educational illustrations, not patient scans), acquisition checklists, and ASE/EACVI references.</p>
      </section>
      ${groups.map(grp => `
        <h2 style="margin:16px 0 10px; font-size:17px;">${esc(grp)} Views</h2>
        <div class="eep-dash-grid">
          ${D.CARDIAC_VIEWS.filter(v => v.group === grp).map(v => `
            <article class="eep-card">
              <div class="eep-card-meta"><span>${esc(v.group)}</span><span class="eep-evidence-tag">${isCompleted("view:" + v.id) ? "✓ Reviewed" : esc(v.evidenceStatus)}</span></div>
              <h3>${esc(v.name)}</h3>
              <p>${esc(v.purpose)}</p>
              <button type="button" class="eep-btn-primary" data-eep-view="${esc(v.id)}" style="margin-top:auto;">Open View Guide →</button>
            </article>
          `).join("")}
        </div>
      `).join("")}
    `;
  }

  function renderCalcResultHTML(res) {
    if (!res) return "";
    if (res.error) return `<div class="eep-calc-result is-alert"><strong>⚠ Validation Error:</strong> ${esc(res.error)}</div>`;
    return `
      <div class="eep-calc-result is-${res.tone || 'good'}">
        <div style="font-size:11px; font-weight:800; text-transform:uppercase; color:var(--kn-accent);">${esc(res.parameterType || "Derived")}</div>
        <div style="margin:4px 0;"><strong>Calculation:</strong> ${esc(res.steps)}</div>
        <div><strong>Formula:</strong> <code>${esc(res.formula)}</code></div>
        <div><strong>Reference Range:</strong> ${esc(res.referenceRange)}</div>
        <div><strong>Clinical Interpretation:</strong> ${esc(res.interpretation)}</div>
        <div style="font-size:12px; color:var(--kn-text-secondary); margin-top:4px;"><strong>Assumptions &amp; Limitations:</strong> ${esc(res.assumptions)} ${esc(res.limitations)}</div>
        <div style="font-size:11.5px; color:var(--kn-text-secondary); margin-top:3px;"><strong>Reference:</strong> ${esc(res.reference)}</div>
      </div>
    `;
  }

  function renderMeasurements() {
    return `
      <section class="eep-hero-banner">
        <h1>🧮 Echo Measurements &amp; Haemodynamic Calculators</h1>
        <p>ASE/EACVI-validated calculations. Measured, estimated, and derived parameters are explicitly distinguished. Calculated values never constitute a standalone diagnosis.</p>
      </section>
      <div class="eep-dash-grid">
        <article class="eep-card">
          <h3>A1. LVEF (Biplane Simpson's)</h3>
          <div class="eep-calc-inputs">
            <label>LVEDV (mL)<input type="number" id="ecEdv" value="120" min="1" max="600"></label>
            <label>LVESV (mL)<input type="number" id="ecEsv" value="48" min="0" max="599"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="lvef">Calculate LVEF</button>
          <div id="ecOutLvef"></div>
        </article>

        <article class="eep-card">
          <h3>A2. LVOT Stroke Volume &amp; CO/CI</h3>
          <div class="eep-calc-inputs">
            <label>LVOT Diam (cm)<input type="number" id="ecLvotD" value="2.1" step="0.1"></label>
            <label>LVOT VTI (cm)<input type="number" id="ecLvotVti" value="20" step="0.5"></label>
            <label>HR (bpm)<input type="number" id="ecHr" value="75"></label>
            <label>BSA (m², opt)<input type="number" id="ecBsa" value="1.8" step="0.1"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="lvot">Calculate SV &amp; CO</button>
          <div id="ecOutLvot"></div>
        </article>

        <article class="eep-card">
          <h3>A3. Fractional Shortening &amp; LV Mass</h3>
          <div class="eep-calc-inputs">
            <label>LVEDD (mm)<input type="number" id="ecEdd" value="48"></label>
            <label>LVESD (mm)<input type="number" id="ecEsd" value="30"></label>
            <label>IVSd (mm)<input type="number" id="ecIvs" value="10"></label>
            <label>PWd (mm)<input type="number" id="ecPw" value="10"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="fsMass">Calculate FS &amp; LV Mass</button>
          <div id="ecOutFsMass"></div>
        </article>

        <article class="eep-card">
          <h3>B. Right Ventricular Assessment &amp; RVSP</h3>
          <div class="eep-calc-inputs">
            <label>TAPSE (mm)<input type="number" id="ecTapse" value="20"></label>
            <label>RV S' (cm/s)<input type="number" id="ecRvS" value="12" step="0.5"></label>
            <label>TR Vmax (m/s)<input type="number" id="ecTrv" value="2.5" step="0.1"></label>
            <label>Est. RAP (mmHg)<input type="number" id="ecRap" value="5"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="rv">Evaluate RV</button>
          <div id="ecOutRv"></div>
        </article>

        <article class="eep-card">
          <h3>C. Diastolic Function (E/A &amp; E/e')</h3>
          <div class="eep-calc-inputs">
            <label>Mitral E (cm/s)<input type="number" id="ecE" value="80"></label>
            <label>Mitral A (cm/s)<input type="number" id="ecA" value="65"></label>
            <label>Septal e' (cm/s)<input type="number" id="ecESep" value="8" step="0.5"></label>
            <label>Lateral e' (cm/s)<input type="number" id="ecELat" value="11" step="0.5"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="diast">Evaluate Diastolic</button>
          <div id="ecOutDiast"></div>
        </article>

        <article class="eep-card">
          <h3>D. Valvular Stenosis (AVA Continuity &amp; PHT)</h3>
          <div class="eep-calc-inputs">
            <label>LVOT Diam (cm)<input type="number" id="ecAsD" value="2.1" step="0.1"></label>
            <label>LVOT VTI (cm)<input type="number" id="ecAsLvti" value="20"></label>
            <label>AV VTI (cm)<input type="number" id="ecAsAvti" value="95"></label>
            <label>MV PHT (ms, opt)<input type="number" id="ecMvPht" value="160"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="valve">Calculate AVA &amp; MVA</button>
          <div id="ecOutValve"></div>
        </article>

        <article class="eep-card">
          <h3>E. Haemodynamic Resistance (SVR &amp; PVR)</h3>
          <div class="eep-calc-inputs">
            <label>MAP (mmHg)<input type="number" id="ecMap" value="75"></label>
            <label>CVP (mmHg)<input type="number" id="ecCvp" value="8"></label>
            <label>mPAP (mmHg)<input type="number" id="ecMpap" value="22"></label>
            <label>PCWP (mmHg)<input type="number" id="ecPcwp" value="12"></label>
            <label>CO (L/min)<input type="number" id="ecCo" value="5.0" step="0.2"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="res">Calculate SVR &amp; PVR</button>
          <div id="ecOutRes"></div>
        </article>
      </div>
    `;
  }

  function renderLungPocus() {
    const L = window.KN_ECHO_DATA.LUNG_DATA;
    return `
      <section class="eep-hero-banner">
        <h1>🫁 Lung POCUS</h1>
        <p>Physics, 6/8-zone scanning, normal &amp; abnormal artefacts, and clinical protocols (BLUE, FALLS, ARDS, Pulmonary Oedema, Pneumothorax). Never infer a diagnosis from a single isolated sign.</p>
      </section>
      <h2 style="font-size:17px;">A. Fundamentals &amp; B. Normal Lung Ultrasound</h2>
      <div class="eep-dash-grid">
        ${L.fundamentals.map(f => `<article class="eep-card"><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></article>`).join("")}
        ${L.normalFindings.map(n => `<article class="eep-card"><div class="eep-card-meta"><span>Normal Sign</span></div><h3>${esc(n.name)}</h3><p>${esc(n.summary)}</p></article>`).join("")}
      </div>
      <h2 style="font-size:17px; margin-top:18px;">C. Abnormal Findings</h2>
      <div class="eep-dash-grid">
        ${L.abnormalFindings.map(a => `
          <article class="eep-card">
            <h3>${esc(a.name)}</h3>
            ${a.schematicSvg}
            <p><strong>Definition:</strong> ${esc(a.definition)}</p>
            <p><strong>Appearance:</strong> ${esc(a.appearance)}</p>
            <p><strong>Interpretation:</strong> ${esc(a.interpretation)} (<em>DDx:</em> ${esc(a.differential)})</p>
            <p><strong>Pitfalls:</strong> ${esc(a.pitfalls)}</p>
          </article>
        `).join("")}
      </div>
      <h2 style="font-size:17px; margin-top:18px;">D. Educational Protocols &amp; Limitations</h2>
      <div class="eep-dash-grid">
        ${L.protocols.map(p => `<article class="eep-card"><div class="eep-card-meta"><span>Educational Summary</span></div><h3>${esc(p.name)}</h3><p>${esc(p.context)}</p></article>`).join("")}
      </div>
    `;
  }

  function renderHaemodynamics() {
    const H = window.KN_ECHO_DATA.HAEMODYNAMICS_DATA;
    return `
      <section class="eep-hero-banner">
        <h1>🌊 Haemodynamics, Venous Doppler &amp; VExUS</h1>
        <p><strong>Core Principle:</strong> Venous congestion is NOT synonymous with fluid responsiveness. Integrate IVC, Hepatic/Portal/Intrarenal Doppler, and LVOT VTI.</p>
      </section>
      <div class="eep-dash-grid">
        <article class="eep-card">
          <h3>A. Subcostal IVC Assessment</h3>
          <p><strong>Anatomy &amp; Acquisition:</strong> ${esc(H.ivc.anatomy)} ${esc(H.ivc.acquisition)}</p>
          <p><strong>ASE RAP Thresholds:</strong> ${esc(H.ivc.thresholds)}</p>
          <p><strong>Spontaneous vs PPV:</strong> ${esc(H.ivc.spontaneousVsPpv)}</p>
          <p><strong>Pitfalls:</strong> ${esc(H.ivc.pitfalls)}</p>
        </article>
        ${H.venousDoppler.map(v => `
          <article class="eep-card">
            <h3>B. ${esc(v.name)}</h3>
            <p><strong>Acquisition:</strong> ${esc(v.acquisition)}</p>
            <p><strong>Normal:</strong> ${esc(v.normal)}</p>
            <p><strong>Abnormal:</strong> ${esc(v.abnormal)}</p>
          </article>
        `).join("")}
        <article class="eep-card">
          <h3>C. VExUS Grading Methodology</h3>
          <p>${esc(H.vexus.concept)}</p>
          <ul style="margin:0; padding-left:18px; font-size:13px;">${H.vexus.grading.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
          <p><strong>Confounders:</strong> ${esc(H.vexus.confounders)}</p>
          <p style="font-size:11.5px;"><em>Ref: ${esc(H.vexus.reference)}</em></p>
        </article>
        <article class="eep-card">
          <h3>Key Physiological Distinctions</h3>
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
        <h1>🌬️ Diaphragm Ultrasound</h1>
        <p>${esc(D.anatomy)}</p>
      </section>
      <div class="eep-dash-grid">
        <article class="eep-card">
          <h3>Excursion (M-Mode Subcostal)</h3>
          <p><strong>Probe &amp; Mode:</strong> ${esc(D.excursion.probe)} ${esc(D.excursion.mode)}</p>
          <p><strong>Normal:</strong> ${esc(D.excursion.normal)}</p>
          <p><strong>Ventilator Confounder:</strong> ${esc(D.excursion.confounder)}</p>
        </article>
        <article class="eep-card">
          <h3>Thickening Fraction (ZOA Linear)</h3>
          <p><strong>Probe &amp; Appearance:</strong> ${esc(D.thickeningFraction.probe)} ${esc(D.thickeningFraction.appearance)}</p>
          <p><strong>Normal:</strong> ${esc(D.thickeningFraction.normal)}</p>
          <p><strong>Weaning Limitations:</strong> ${esc(D.weaningLimitations)}</p>
        </article>
        <article class="eep-card">
          <h3>🧮 Diaphragm Excursion &amp; DTF Calculator</h3>
          <div class="eep-calc-inputs">
            <label>Excursion (cm, SBT)<input type="number" id="ecDiaphExc" value="1.6" step="0.1"></label>
            <label>T_insp (mm)<input type="number" id="ecDiaphTi" value="3.0" step="0.1"></label>
            <label>T_exp (mm)<input type="number" id="ecDiaphTe" value="2.2" step="0.1"></label>
          </div>
          <button type="button" class="eep-btn-primary" data-ec-run="diaphragm">Calculate Diaphragm Metrics</button>
          <div id="ecOutDiaph"></div>
        </article>
      </div>
    `;
  }

  function renderCases() {
    const cases = window.KN_ECHO_DATA.CASE_LIBRARY;
    return `
      <section class="eep-hero-banner">
        <h1>🩺 Interactive Clinical Case Library (${cases.length} Educational Cases)</h1>
        <p>All cases below are fictional educational scenarios paired with illustrative anatomical schematics (not real patient records).</p>
      </section>
      <div class="eep-dash-grid">
        ${cases.map(c => {
          const rev = Boolean(state.caseRevealed[c.id]);
          const done = isCompleted("case:" + c.id);
          return `
            <article class="eep-card">
              <div class="eep-card-meta"><span>${esc(c.label)}</span><span class="eep-evidence-tag">${done ? "✓ Completed" : "Interactive Case"}</span></div>
              <h3>${esc(c.title)}</h3>
              <p><strong>Presentation:</strong> ${esc(c.presentation)}</p>
              <p><strong>Exam &amp; Vitals:</strong> ${esc(c.exam)} | ${esc(c.haemodynamics)}</p>
              ${c.schematicSvg}
              <p><strong>Questions:</strong> 1) Identify view 2) Identify findings 3) Interpret &amp; correlate</p>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="eep-btn-primary" data-eep-case-reveal="${esc(c.id)}">${rev ? "Hide Answer" : "Reveal Answer & Explanation"}</button>
                <button type="button" class="eep-btn-ghost" data-eep-complete="case:${esc(c.id)}">${done ? "✓ Completed" : "Mark Solved"}</button>
              </div>
              ${rev ? `
                <div class="eep-calc-result is-good" style="margin-top:6px;">
                  <div><strong>View:</strong> ${esc(c.qView)}</div>
                  <div><strong>Findings:</strong> ${esc(c.qFindings)}</div>
                  <div><strong>Interpretation:</strong> ${esc(c.qInterpret)}</div>
                  <div style="margin-top:4px;"><strong>Explanation:</strong> ${esc(c.explanation)}</div>
                  <div><strong>Clinical Correlation:</strong> ${esc(c.correlation)}</div>
                  <div><strong>Pitfalls:</strong> ${esc(c.pitfalls)}</div>
                  <div style="font-size:11.5px;"><strong>Ref:</strong> ${esc((c.references || []).join("; "))}</div>
                </div>
              ` : ""}
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderLearningAndProbeLab() {
    const D = window.KN_ECHO_DATA;
    const filteredQ = D.LEARNING_QUIZZES.filter(q => state.quizFilter === "All" || q.level === state.quizFilter);
    const activeProbe = D.PROBE_POSITIONS.find(p => p.id === state.activeProbeId) || D.PROBE_POSITIONS[0];
    const targetView = D.CARDIAC_VIEWS.find(v => v.id === activeProbe.viewId) || D.CARDIAC_VIEWS[0];

    return `
      <section class="eep-hero-banner">
        <h1>🎓 Learning Lab &amp; 2D Probe Simulator</h1>
        <p>Progressive echocardiography drills (Beginner / Intermediate / Advanced) and lightweight 2D chest probe simulation (Educational Simulation — Not Diagnostic Imaging).</p>
      </section>

      <article class="eep-card" style="margin-bottom:16px;">
        <div class="eep-card-meta"><span>🧭 Probe Lab (Interactive 2D Chest Simulator)</span><span class="eep-evidence-tag">Educational Simulation</span></div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${D.PROBE_POSITIONS.map(p => `
            <button type="button" class="eep-nav-tab ${p.id === activeProbe.id ? 'is-active' : ''}" data-eep-probe="${esc(p.id)}">${esc(p.label)}</button>
          `).join("")}
        </div>
        <div class="eep-view-detail-grid">
          <div class="eep-field-box">
            <strong>Probe Placement &amp; Indicator</strong>
            Position: ${esc(activeProbe.label)}<br>
            Marker Direction: ${esc(activeProbe.marker)}<br>
            Angulation / Fanning: ${esc(activeProbe.tilt)}<br>
            Key Yield: ${esc(activeProbe.hint)}<br>
            <em>Landmarks:</em> ${esc(targetView.structures)}
          </div>
          <div class="eep-field-box">${targetView.schematicSvg}</div>
        </div>
      </article>

      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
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

  function render() {
    const stage = document.getElementById("eepMainStage");
    if (!stage) return;

    document.querySelectorAll("#eepModuleNav [data-eep-tab]").forEach(btn => {
      btn.classList.toggle("is-active", btn.getAttribute("data-eep-tab") === state.tab);
    });

    if (state.tab === "dashboard") stage.innerHTML = renderDashboard();
    else if (state.tab === "cardiac") stage.innerHTML = renderCardiacEchoLab();
    else if (state.tab === "measurements") stage.innerHTML = renderMeasurements();
    else if (state.tab === "lung") stage.innerHTML = renderLungPocus();
    else if (state.tab === "haemodynamics") stage.innerHTML = renderHaemodynamics();
    else if (state.tab === "diaphragm") stage.innerHTML = renderDiaphragm();
    else if (state.tab === "cases") stage.innerHTML = renderCases();
    else if (state.tab === "learning") stage.innerHTML = renderLearningAndProbeLab();
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-eep-tab]");
      if (tabBtn) {
        state.tab = tabBtn.getAttribute("data-eep-tab") || "dashboard";
        state.activeViewId = "";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const viewBtn = e.target.closest("[data-eep-view]");
      if (viewBtn) {
        state.activeViewId = viewBtn.getAttribute("data-eep-view");
        render();
        return;
      }
      if (e.target.closest("[data-eep-back-views]")) {
        state.activeViewId = "";
        render();
        return;
      }
      const compBtn = e.target.closest("[data-eep-complete]");
      if (compBtn) {
        markCompleted(compBtn.getAttribute("data-eep-complete"));
        render();
        return;
      }
      const caseRev = e.target.closest("[data-eep-case-reveal]");
      if (caseRev) {
        const cid = caseRev.getAttribute("data-eep-case-reveal");
        state.caseRevealed[cid] = !state.caseRevealed[cid];
        render();
        return;
      }
      const qFilter = e.target.closest("[data-eep-qfilter]");
      if (qFilter) {
        state.quizFilter = qFilter.getAttribute("data-eep-qfilter");
        render();
        return;
      }
      const qPick = e.target.closest("[data-eep-quiz]");
      if (qPick) {
        state.quizAnswers[qPick.getAttribute("data-eep-quiz")] = Number(qPick.getAttribute("data-eep-qopt"));
        render();
        return;
      }
      const probeBtn = e.target.closest("[data-eep-probe]");
      if (probeBtn) {
        state.activeProbeId = probeBtn.getAttribute("data-eep-probe");
        render();
        return;
      }
      const calcBtn = e.target.closest("[data-ec-run]");
      if (calcBtn && window.KN_ECHO_CALC) {
        const C = window.KN_ECHO_CALC;
        const kind = calcBtn.getAttribute("data-ec-run");
        const val = id => document.getElementById(id)?.value;
        if (kind === "lvef") {
          document.getElementById("ecOutLvef").innerHTML = renderCalcResultHTML(C.calcLVEFSimpson(val("ecEdv"), val("ecEsv")));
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
          document.getElementById("ecOutDiaph").innerHTML = renderCalcResultHTML(C.calcDiaphragmMetrics({ excursionCm: val("ecDiaphExc"), tInspMm: val("ecDiaphTi"), tExpMm: val("ecDiaphTe") }));
        }
      }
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
