/* ==========================================================================
   KNOCKOUTNOTES — Interactive Critical Care POCUS & Doppler Simulator
   Zero-dependency <canvas> & SVG visual modules for DM Critical Care USG:
     - Lung Ultrasound (B-mode + M-mode: Normal, Pneumothorax, B-lines, Consolidation)
     - VExUS Venous Excess Doppler (ECG-gated Hepatic, Portal & Intrarenal waveforms)
     - FOCUS Echocardiography (PLAX, PSAX D-sign, A4C RV/LV, Subcostal IVC)
     - eFAST Morison's Pouch & Hemothorax Spine Sign
   ========================================================================== */
(function () {
  "use strict";

  const STYLE_ID = "kn-cc-pocus-sim-styles";

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .kn-pocus-sim-card {
        margin: 22px 0;
        padding: 18px;
        border-radius: 16px;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.94), rgba(10, 15, 30, 0.98));
        border: 1px solid rgba(56, 189, 248, 0.35);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
        color: #f8fafc;
        font-family: inherit;
      }
      body:not(.dark) .kn-pocus-sim-card {
        background: linear-gradient(180deg, #0f172a, #1e293b);
        color: #f8fafc;
      }
      .kn-pocus-sim-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 14px;
      }
      .kn-pocus-sim-title {
        font-size: 14.5px;
        font-weight: 800;
        color: #38bdf8;
        letter-spacing: 0.02em;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .kn-pocus-sim-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .kn-pocus-tab-btn {
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: rgba(30, 41, 59, 0.8);
        color: #cbd5e1;
        cursor: pointer;
        transition: all 0.18s ease;
        min-height: 32px;
      }
      .kn-pocus-tab-btn:hover {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .kn-pocus-tab-btn.active {
        background: #0284c7;
        border-color: #38bdf8;
        color: #ffffff;
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.35);
      }
      .kn-pocus-canvas-wrap {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 14px;
        align-items: stretch;
      }
      .kn-pocus-pane {
        background: #020617;
        border: 1px solid rgba(56, 189, 248, 0.22);
        border-radius: 12px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .kn-pocus-pane-label {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #94a3b8;
        display: flex;
        justify-content: space-between;
      }
      .kn-pocus-pane canvas,
      .kn-pocus-pane svg {
        width: 100%;
        height: auto;
        border-radius: 8px;
        display: block;
        background: #000000;
      }
      .kn-pocus-caption {
        margin-top: 12px;
        padding: 10px 14px;
        border-radius: 10px;
        background: rgba(56, 189, 248, 0.1);
        border-left: 3px solid #38bdf8;
        font-size: 12.5px;
        line-height: 1.5;
        color: #e2e8f0;
      }
      .kn-pocus-caption strong {
        color: #7dd3fc;
      }
    `;
    document.head.appendChild(style);
  }

  /* ----------------------- 1. LUNG ULTRASOUND B-MODE + M-MODE ----------------------- */
  function drawLungSim(bCanvas, mCanvas, mode) {
    const bw = bCanvas.width, bh = bCanvas.height;
    const bctx = bCanvas.getContext("2d");
    bctx.fillStyle = "#04070d";
    bctx.fillRect(0, 0, bw, bh);

    // Speckle noise backdrop
    for (let i = 0; i < 1600; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * bw;
      const y = (Math.sin(i * 78.233) * 43758.5453 % 1 + 1) % 1 * bh;
      bctx.fillStyle = `rgba(180,200,220,${0.04 + (i % 7) * 0.01})`;
      bctx.fillRect(x, y, 2, 2);
    }

    // Chest wall muscle striations
    bctx.fillStyle = "rgba(148,163,184,0.18)";
    bctx.fillRect(0, 12, bw, 28);

    // Two Rib Shadows (Bat Sign)
    const drawRib = (cx) => {
      bctx.fillStyle = "#e2e8f0";
      bctx.beginPath();
      bctx.ellipse(cx, 54, 24, 9, 0, Math.PI, Math.PI * 2);
      bctx.fill();
      const grad = bctx.createLinearGradient(cx, 54, cx, bh);
      grad.addColorStop(0, "rgba(0,0,0,0.96)");
      grad.addColorStop(1, "rgba(0,0,0,0.98)");
      bctx.fillStyle = grad;
      bctx.fillRect(cx - 24, 54, 48, bh - 54);
    };
    drawRib(70);
    drawRib(bw - 70);

    // Pleural line
    bctx.strokeStyle = "#f8fafc";
    bctx.lineWidth = 3.5;
    bctx.beginPath();
    bctx.moveTo(92, 62);
    bctx.lineTo(bw - 92, 62);
    bctx.stroke();

    if (mode === "normal" || mode === "ptx") {
      // Equidistant horizontal A-lines
      for (let row = 1; row <= 3; row++) {
        const y = 62 + row * 48;
        bctx.strokeStyle = `rgba(226,232,240,${0.55 - row * 0.14})`;
        bctx.lineWidth = 2.2;
        bctx.beginPath();
        bctx.moveTo(94, y);
        bctx.lineTo(bw - 94, y);
        bctx.stroke();
      }
      if (mode === "ptx") {
        bctx.fillStyle = "#f87171";
        bctx.font = "bold 11px sans-serif";
        bctx.fillText("Absent sliding", 118, 52);
      } else {
        bctx.fillStyle = "#34d399";
        bctx.font = "bold 11px sans-serif";
        bctx.fillText("↔ Sliding", 132, 52);
      }
    } else if (mode === "blines") {
      // Vertical laser-like B-lines erasing A-lines
      const xs = [115, 148, 178, 210, 240];
      xs.forEach((x) => {
        const g = bctx.createLinearGradient(x, 62, x, bh);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(1, "rgba(224,242,254,0.65)");
        bctx.strokeStyle = g;
        bctx.lineWidth = 4;
        bctx.beginPath();
        bctx.moveTo(x, 62);
        bctx.lineTo(x + (x - bw / 2) * 0.12, bh);
        bctx.stroke();
      });
    } else if (mode === "consol") {
      // Tissue-like hepatization + irregular shred sign + air bronchograms
      bctx.fillStyle = "rgba(148,163,184,0.42)";
      bctx.beginPath();
      bctx.moveTo(94, 62);
      bctx.lineTo(bw - 94, 62);
      bctx.lineTo(bw - 96, 146);
      bctx.lineTo(222, 162);
      bctx.lineTo(192, 142);
      bctx.lineTo(160, 166);
      bctx.lineTo(128, 144);
      bctx.lineTo(96, 158);
      bctx.closePath();
      bctx.fill();
      bctx.strokeStyle = "#facc15";
      bctx.lineWidth = 2;
      bctx.stroke();
      [[135, 96], [178, 114], [218, 92], [195, 130]].forEach(([x, y]) => {
        bctx.fillStyle = "#ffffff";
        bctx.beginPath();
        bctx.arc(x, y, 2.5, 0, Math.PI * 2);
        bctx.fill();
      });
    }

    // Annotations
    bctx.fillStyle = "#7dd3fc";
    bctx.font = "bold 10px monospace";
    bctx.fillText("Rib", 60, 40);
    bctx.fillText("Rib", bw - 78, 40);
    bctx.fillText("Pleura", bw / 2 - 18, 76);

    // M-Mode canvas
    const mw = mCanvas.width, mh = mCanvas.height;
    const mctx = mCanvas.getContext("2d");
    mctx.fillStyle = "#04070d";
    mctx.fillRect(0, 0, mw, mh);

    // Horizontal lines above pleura ("sky/waves")
    for (let y = 10; y < 62; y += 6) {
      mctx.strokeStyle = `rgba(226,232,240,${0.25 + (y % 12 === 0 ? 0.25 : 0)})`;
      mctx.lineWidth = 1.5;
      mctx.beginPath();
      mctx.moveTo(0, y);
      mctx.lineTo(mw, y);
      mctx.stroke();
    }
    // Bright pleural line
    mctx.strokeStyle = "#ffffff";
    mctx.lineWidth = 3;
    mctx.beginPath();
    mctx.moveTo(0, 62);
    mctx.lineTo(mw, 62);
    mctx.stroke();

    if (mode === "ptx") {
      // Stratosphere / Barcode sign across entire width (or lung point on left half)
      for (let y = 70; y < mh; y += 6) {
        mctx.strokeStyle = "rgba(248,113,113,0.45)";
        mctx.lineWidth = 1.5;
        mctx.beginPath();
        mctx.moveTo(0, y);
        mctx.lineTo(mw, y);
        mctx.stroke();
      }
      mctx.fillStyle = "#fca5a5";
      mctx.font = "bold 11px monospace";
      mctx.fillText("BARCODE / STRATOSPHERE SIGN", 14, mh - 14);
    } else {
      // Granular Seashore "sand"
      for (let i = 0; i < 2400; i++) {
        const x = (Math.sin(i * 45.164) * 19341.2 % 1 + 1) % 1 * mw;
        const y = 66 + ((Math.sin(i * 19.312) * 31921.7 % 1 + 1) % 1) * (mh - 66);
        mctx.fillStyle = `rgba(186,230,253,${0.18 + (i % 5) * 0.1})`;
        mctx.fillRect(x, y, 2, 2);
      }
      mctx.fillStyle = "#6ee7b7";
      mctx.font = "bold 11px monospace";
      mctx.fillText(mode === "blines" ? "B-LINES ON M-MODE (SLIDING +)" : "SEASHORE SIGN (NORMAL SLIDING)", 14, mh - 14);
    }
  }

  /* ----------------------- 2. VExUS ECG-GATED DOPPLER PANEL ----------------------- */
  function drawVexusSim(canvas, grade) {
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#04070d";
    ctx.fillRect(0, 0, w, h);

    // Three rows: Hepatic, Portal, Intrarenal
    const bands = [
      { label: "Hepatic Vein (ECG-Gated)", yBase: 68, color: "#38bdf8" },
      { label: "Portal Vein", yBase: 146, color: "#34d399" },
      { label: "Intrarenal Vein", yBase: 222, color: "#fbbf24" }
    ];

    bands.forEach((b) => {
      ctx.strokeStyle = "rgba(148,163,184,0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, b.yBase);
      ctx.lineTo(w, b.yBase);
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(b.label, 8, b.yBase - 34);
    });

    // ECG reference strip at top
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const p = (x % 140) / 140;
      let y = 20;
      if (p > 0.14 && p < 0.2) y = 16;
      else if (p >= 0.25 && p < 0.28) y = 26;
      else if (p >= 0.28 && p < 0.31) y = 5;
      else if (p >= 0.31 && p < 0.34) y = 29;
      else if (p > 0.5 && p < 0.62) y = 14;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 9px monospace";
    ctx.fillText("ECG LEAD II", w - 74, 14);

    // 1. Hepatic Vein Doppler
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const p = (x % 140) / 140;
      let dy = 0;
      if (grade === "0") {
        // Normal: small retrograde A, large below-baseline S > D
        if (p < 0.18) dy = -10 * Math.sin(p / 0.18 * Math.PI);
        else if (p < 0.55) dy = 34 * Math.sin((p - 0.18) / 0.37 * Math.PI);
        else dy = 20 * Math.sin((p - 0.55) / 0.45 * Math.PI);
      } else if (grade === "1-2") {
        // Mild/Mod: S < D
        if (p < 0.18) dy = -12 * Math.sin(p / 0.18 * Math.PI);
        else if (p < 0.55) dy = 14 * Math.sin((p - 0.18) / 0.37 * Math.PI);
        else dy = 30 * Math.sin((p - 0.55) / 0.45 * Math.PI);
      } else {
        // Severe: Reversed S-wave ABOVE baseline!
        if (p < 0.18) dy = -14 * Math.sin(p / 0.18 * Math.PI);
        else if (p < 0.55) dy = -26 * Math.sin((p - 0.18) / 0.37 * Math.PI);
        else dy = 30 * Math.sin((p - 0.55) / 0.45 * Math.PI);
      }
      const y = 68 + dy;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 2. Portal Vein Doppler (always above baseline)
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const p = (x % 140) / 140;
      let val = 24;
      if (grade === "0") val = 24 + 3 * Math.sin(p * Math.PI * 2);
      else if (grade === "1-2") val = 22 + 10 * Math.sin(p * Math.PI * 2);
      else val = 18 + 20 * Math.sin(p * Math.PI * 2); // >=50% pulsatile
      const y = 146 - Math.max(0, val);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 3. Intrarenal Vein Doppler (below baseline)
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const p = (x % 140) / 140;
      let dy = 0;
      if (grade === "0") dy = 20 + 3 * Math.sin(p * Math.PI * 2);
      else if (grade === "1-2") {
        // Biphasic discontinuous
        if (p > 0.15 && p < 0.48) dy = 22 * Math.sin((p - 0.15) / 0.33 * Math.PI);
        else if (p > 0.58 && p < 0.92) dy = 22 * Math.sin((p - 0.58) / 0.34 * Math.PI);
        else dy = 0;
      } else {
        // Monophasic diastolic-only
        if (p > 0.58 && p < 0.92) dy = 26 * Math.sin((p - 0.58) / 0.34 * Math.PI);
        else dy = 0;
      }
      const y = 222 + dy;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  /* ----------------------- MOUNT HELPERS ----------------------- */
  function mountLungSim(container) {
    const captions = {
      normal: "<strong>Normal Lung (A-Profile):</strong> Equidistant horizontal A-lines with active lung sliding and <em>Seashore Sign</em> on M-mode (100% NPV for pneumothorax at this intercostal space).",
      ptx: "<strong>Pneumothorax (A'-Profile):</strong> Absent lung sliding, A-lines only, and <em>Stratosphere / Barcode Sign</em> on M-mode. Search laterally for the <strong>Lung Point</strong> (100% specific).",
      blines: "<strong>Interstitial Syndrome (B-Profile):</strong> ≥ 3 vertical, laser-like B-lines erasing A-lines to bottom of screen. Bilateral diffuse B-profile = acute cardiogenic pulmonary edema (95% spec, 97% sens; Chest 2008).",
      consol: "<strong>Consolidation (C-Profile):</strong> Tissue-like hepatization bounded by irregular <em>Shred Sign</em> (yellow). Dynamic air bronchograms (> 1 mm movement) differentiate pneumonia from resorptive atelectasis."
    };

    const card = document.createElement("div");
    card.className = "kn-pocus-sim-card";
    card.setAttribute("data-pocus-sim", "lung");
    card.innerHTML = `
      <div class="kn-pocus-sim-head">
        <h4 class="kn-pocus-sim-title">🫁 Interactive Lung Ultrasound Simulator (B-Mode &amp; M-Mode)</h4>
        <div class="kn-pocus-sim-tabs" role="tablist">
          <button type="button" class="kn-pocus-tab-btn active" data-mode="normal">Normal (A-Lines)</button>
          <button type="button" class="kn-pocus-tab-btn" data-mode="ptx">Pneumothorax (Barcode)</button>
          <button type="button" class="kn-pocus-tab-btn" data-mode="blines">Edema (B-Lines)</button>
          <button type="button" class="kn-pocus-tab-btn" data-mode="consol">Consolidation (Shred)</button>
        </div>
      </div>
      <div class="kn-pocus-canvas-wrap">
        <div class="kn-pocus-pane">
          <div class="kn-pocus-pane-label"><span>B-Mode (Linear Probe)</span><span>Bat Sign</span></div>
          <canvas width="340" height="210" data-canvas="b"></canvas>
        </div>
        <div class="kn-pocus-pane">
          <div class="kn-pocus-pane-label"><span>M-Mode Trace</span><span>Time →</span></div>
          <canvas width="340" height="210" data-canvas="m"></canvas>
        </div>
      </div>
      <div class="kn-pocus-caption" data-caption>${captions.normal}</div>
    `;
    container.prepend(card);
    const bCanvas = card.querySelector('[data-canvas="b"]');
    const mCanvas = card.querySelector('[data-canvas="m"]');
    const capEl = card.querySelector('[data-caption]');
    drawLungSim(bCanvas, mCanvas, "normal");

    card.querySelectorAll(".kn-pocus-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        card.querySelectorAll(".kn-pocus-tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const mode = btn.getAttribute("data-mode");
        drawLungSim(bCanvas, mCanvas, mode);
        capEl.innerHTML = captions[mode] || "";
      });
    });
  }

  function mountVexusSim(container) {
    const captions = {
      "0": "<strong>VExUS Grade 0 (No Congestion):</strong> IVC &lt; 2.0 cm. Normal Hepatic (<strong>S &gt; D</strong>), continuous Portal (pulsatility &lt; 30%), continuous Intrarenal flow. Safe to give fluids if volume-responsive.",
      "1-2": "<strong>VExUS Grade 1–2 (Mild–Moderate Congestion):</strong> IVC ≥ 2.0 cm. Blunted Hepatic (<strong>S &lt; D</strong>), pulsatile Portal (30–49%), biphasic discontinuous Intrarenal flow. Caution — limit further fluid boluses.",
      "3": "<strong>VExUS Grade 3 (Severe Venous Congestion):</strong> IVC ≥ 2.0 cm + ≥ 2 severe abnormalities: <strong>Reversed Hepatic S-wave</strong> (above baseline), Portal pulsatility ≥ 50%, <strong>Monophasic Diastolic-Only</strong> Intrarenal flow. <strong>Always verify S-wave with ECG gating!</strong>"
    };

    const card = document.createElement("div");
    card.className = "kn-pocus-sim-card";
    card.setAttribute("data-pocus-sim", "vexus");
    card.innerHTML = `
      <div class="kn-pocus-sim-head">
        <h4 class="kn-pocus-sim-title">🫀 Interactive VExUS Venous Congestion Doppler (ECG-Gated)</h4>
        <div class="kn-pocus-sim-tabs" role="tablist">
          <button type="button" class="kn-pocus-tab-btn active" data-grade="0">Grade 0 (Normal)</button>
          <button type="button" class="kn-pocus-tab-btn" data-grade="1-2">Grade 1–2 (Moderate)</button>
          <button type="button" class="kn-pocus-tab-btn" data-grade="3">Grade 3 (Severe)</button>
        </div>
      </div>
      <div class="kn-pocus-pane">
        <div class="kn-pocus-pane-label"><span>Pulsed-Wave Doppler Waveforms</span><span>Simultaneous ECG</span></div>
        <canvas width="640" height="256" data-canvas="vexus"></canvas>
      </div>
      <div class="kn-pocus-caption" data-caption>${captions["0"]}</div>
    `;
    container.prepend(card);
    const canvas = card.querySelector('[data-canvas="vexus"]');
    const capEl = card.querySelector('[data-caption]');
    drawVexusSim(canvas, "0");

    card.querySelectorAll(".kn-pocus-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        card.querySelectorAll(".kn-pocus-tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const grade = btn.getAttribute("data-grade");
        drawVexusSim(canvas, grade);
        capEl.innerHTML = captions[grade] || "";
      });
    });
  }

  function mountFocusSvg(container) {
    const views = {
      plax: {
        label: "PLAX (3rd–4th L ICS)",
        note: "<strong>PLAX:</strong> Assess LV function, <strong>EPSS (&lt; 7 mm)</strong>, LA/Ao/RV 'rule of thirds', and pericardial (<strong>anterior</strong> to Desc Ao) vs pleural effusion (<strong>posterior</strong> to Desc Ao).",
        svg: `<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="200" fill="#04070d"/><path d="M180 12 L25 185 L335 185 Z" fill="#0b1324" stroke="#334155" stroke-width="1.5"/><ellipse cx="180" cy="70" rx="58" ry="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="166" y="74" fill="#7dd3fc" font-size="11" font-weight="bold">RV</text><ellipse cx="150" cy="112" rx="68" ry="26" fill="#0f172a" stroke="#f87171" stroke-width="2.5"/><text x="132" y="116" fill="#fca5a5" font-size="12" font-weight="bold">LV</text><ellipse cx="235" cy="122" rx="30" ry="22" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/><text x="225" y="126" fill="#fde68a" font-size="11" font-weight="bold">LA</text><rect x="215" y="88" width="46" height="18" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="2"/><text x="228" y="101" fill="#6ee7b7" font-size="10" font-weight="bold">Ao</text><circle cx="242" cy="162" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><text x="225" y="182" fill="#cbd5e1" font-size="9">Desc Ao</text></svg>`
      },
      psax: {
        label: "PSAX (D-Sign)",
        note: "<strong>PSAX (Papillary Level):</strong> Normal LV is circular ('O'). Acute RV pressure overload (massive PE / severe PH) flattens the septum → <strong>'D-sign'</strong>.",
        svg: `<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="200" fill="#04070d"/><path d="M180 12 L25 185 L335 185 Z" fill="#0b1324" stroke="#334155" stroke-width="1.5"/><path d="M140 66 C110 86 110 132 140 150 C168 158 182 144 182 108 C182 72 168 58 140 66 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><text x="134" y="112" fill="#7dd3fc" font-size="12" font-weight="bold">RV</text><path d="M190 66 C235 66 254 88 254 108 C254 132 235 152 190 152 Z" fill="#0f172a" stroke="#f87171" stroke-width="3"/><text x="206" y="112" fill="#fca5a5" font-size="12" font-weight="bold">LV ('D')</text><line x1="186" y1="64" x2="186" y2="154" stroke="#facc15" stroke-width="2.5" stroke-dasharray="4 3"/><text x="136" y="176" fill="#fde047" font-size="10" font-weight="bold">Flattened Septum</text></svg>`
      },
      a4c: {
        label: "A4C (RV/LV & TAPSE)",
        note: "<strong>Apical 4-Chamber:</strong> Measure basal <strong>RV/LV ratio (&gt; 1.0 = severe RV dilatation)</strong>, <strong>TAPSE (&lt; 17 mm)</strong> at lateral tricuspid annulus, and E/e' (&gt; 14).",
        svg: `<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="200" fill="#04070d"/><path d="M180 12 L30 185 L330 185 Z" fill="#0b1324" stroke="#334155" stroke-width="1.5"/><path d="M178 36 L120 112 L176 112 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="148" y="96" fill="#7dd3fc" font-size="11" font-weight="bold">RV</text><path d="M184 36 L242 112 L184 112 Z" fill="#0f172a" stroke="#f87171" stroke-width="2"/><text x="196" y="96" fill="#fca5a5" font-size="11" font-weight="bold">LV</text><rect x="122" y="116" width="54" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/><text x="140" y="142" fill="#7dd3fc" font-size="11" font-weight="bold">RA</text><rect x="184" y="116" width="56" height="44" rx="10" fill="#0f172a" stroke="#fbbf24" stroke-width="1.5"/><text x="204" y="142" fill="#fde68a" font-size="11" font-weight="bold">LA</text><text x="120" y="178" fill="#6ee7b7" font-size="10" font-weight="bold">TAPSE ≥ 17 mm | RV/LV &lt; 0.6</text></svg>`
      }
    };

    const card = document.createElement("div");
    card.className = "kn-pocus-sim-card";
    card.setAttribute("data-pocus-sim", "focus");
    card.innerHTML = `
      <div class="kn-pocus-sim-head">
        <h4 class="kn-pocus-sim-title">🫀 Interactive FOCUS Echocardiography Views</h4>
        <div class="kn-pocus-sim-tabs" role="tablist">
          <button type="button" class="kn-pocus-tab-btn active" data-view="plax">PLAX</button>
          <button type="button" class="kn-pocus-tab-btn" data-view="psax">PSAX (D-Sign)</button>
          <button type="button" class="kn-pocus-tab-btn" data-view="a4c">Apical 4C</button>
        </div>
      </div>
      <div class="kn-pocus-pane">
        <div data-svg>${views.plax.svg}</div>
      </div>
      <div class="kn-pocus-caption" data-caption>${views.plax.note}</div>
    `;
    container.prepend(card);
    const svgWrap = card.querySelector("[data-svg]");
    const capEl = card.querySelector("[data-caption]");

    card.querySelectorAll(".kn-pocus-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        card.querySelectorAll(".kn-pocus-tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const v = views[btn.getAttribute("data-view")];
        svgWrap.innerHTML = v.svg;
        capEl.innerHTML = v.note;
      });
    });
  }

  function tryMount() {
    const descBox = document.getElementById("ronActiveDescriptionBox");
    if (!descBox) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("item") || params.get("topic") || "";
    if (!id) return;

    if (id === "pocus-critical-care-vexus-blue-rush" && !descBox.querySelector('[data-pocus-sim="vexus"]')) {
      ensureStyles();
      mountVexusSim(descBox);
    } else if (id === "cc-lung-ultrasound-blue-lus" && !descBox.querySelector('[data-pocus-sim="lung"]')) {
      ensureStyles();
      mountLungSim(descBox);
    } else if (id === "cc-echo-focus-advanced-cce" && !descBox.querySelector('[data-pocus-sim="focus"]')) {
      ensureStyles();
      mountFocusSvg(descBox);
    }
  }

  // Observe Study Mode content renders
  let timer = null;
  const obs = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(tryMount, 120);
  });

  function init() {
    const stage = document.getElementById("stStage") || document.body;
    obs.observe(stage, { childList: true, subtree: true });
    tryMount();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
