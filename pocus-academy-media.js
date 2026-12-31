/* ==========================================================================
   KnockoutNotes — Critical Care Ultrasound (POCUS) Academy Media & SVG Library
   - Original annotated vector diagrams (CC-free, owned by KnockoutNotes)
   - Verified local open-licensed clinical ultrasound images & WebM/GIF cines
   - Curated external university/educator video resources (no unverified iframes)
   ========================================================================== */
(function (root) {
  "use strict";

  // Verified local clinical ultrasound assets already bundled in repo (echo-expert-pro/)
  const LOCAL_MEDIA = {
    plax_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/plax.webm",
      title: "PLAX — Parasternal Long Axis (Normal)",
      caption: "Standard PLAX showing RVOT, interventricular septum, LV cavity, mitral valve, left atrium, and aortic root/LVOT.",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    psax_pm_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/psax-pm.webm",
      title: "PSAX — Papillary Muscle Level (Normal)",
      caption: "Circular LV cross-section with symmetric thickening and crescentic RV; reference for evaluating D-sign (septal flattening).",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    psax_apical_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/psax-apical.webm",
      title: "PSAX — Apical Level (Normal)",
      caption: "Apical short-axis window for distal LV regional wall motion assessment.",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    a4c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a4c.webm",
      title: "A4C — Apical Four Chamber (Normal)",
      caption: "Standard apical four-chamber view comparing RV/LV basal dimensions and lateral tricuspid annular motion (TAPSE).",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    a2c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a2c.webm",
      title: "A2C — Apical Two Chamber (Normal)",
      caption: "LV anterior and inferior walls with LA; paired with A4C for biplane Simpson ejection fraction.",
      source: "CardioNetworks ECGpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    a3c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a3c.webm",
      title: "A3C — Apical Three Chamber (Normal)",
      caption: "Apical long-axis view evaluating LVOT, aortic valve, anteroseptal, and inferolateral walls.",
      source: "CardioNetworks ECGpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    a5c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a5c.webm",
      title: "A5C — Apical Five Chamber (Normal)",
      caption: "Primary PW-Doppler window for LVOT velocity-time integral (VTI) acquisition aligned parallel to outflow.",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    subcostal_4c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/subcostal-4c.webm",
      title: "Subcostal Four Chamber (Normal)",
      caption: "Preferred window during CPR, hyperinflated lungs (COPD/ARDS), and tamponade assessment using liver acoustic window.",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    subcostal_ivc_gif: {
      type: "image",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/subcostal-ivc.gif",
      title: "Subcostal IVC Longitudinal Cine",
      caption: "Long-axis inferior vena cava entering right atrium; measure 1–2 cm distal to hepatic vein junction or 2–3 cm from RA junction.",
      source: "Tinss (Wikimedia Commons)",
      license: "CC BY-SA 4.0"
    },
    suprasternal_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/suprasternal-arch.webm",
      title: "Suprasternal Notch — Aortic Arch (Normal)",
      caption: "Suprasternal view demonstrating aortic arch and brachiocephalic branches; adjunct for dissection/coarctation screening.",
      source: "CardioNetworks ECHOpedia (Vdbilt)",
      license: "CC BY-SA 3.0"
    },
    lung_ptx_s1: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/lung-pneumothorax-volpicelli-s1.webm",
      title: "Pneumothorax — Absent Lung Sliding & Lung Point",
      caption: "Transition point where intermittently re-apposing lung meets parietal pleura — highly specific sign confirming pneumothorax.",
      source: "Volpicelli G et al., Critical Ultrasound Journal",
      license: "CC BY 2.0"
    },
    lung_ptx_s2: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/lung-pneumothorax-volpicelli-s2.webm",
      title: "Lung Ultrasound — Pleural Interface & Pneumothorax Sign",
      caption: "Loss of visceral-parietal pleural shimmer with static horizontal reverberations.",
      source: "Volpicelli G et al., Critical Ultrasound Journal",
      license: "CC BY 2.0"
    },
    lung_effusion: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/lung-pleural-effusion.jpg",
      title: "Pleural Effusion — Supradiaphragmatic Anechoic Fluid",
      caption: "Dependent anechoic pleural fluid collection above the diaphragm at the posterolateral alveolar and/or pleural syndrome (PLAPS) point.",
      source: "Harstonraven (Wikimedia Commons)",
      license: "CC BY-SA 4.0"
    },
    tamponade_cine: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/efast-pericardial-tamponade.webm",
      title: "Pericardial Effusion & Tamponade Physiology",
      caption: "Circumferential pericardial fluid with impaired chamber filling — evaluate RA systolic and RV diastolic collapse.",
      source: "Pizzuti A et al., Cases Journal",
      license: "CC BY 2.0"
    },
    efast_trauma_cine: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/efast-bedside-pocus-gillman.webm",
      title: "Bedside Resuscitation / Trauma POCUS Cine",
      caption: "Rapid bedside trauma window assessing for free fluid and hemodynamic compromise.",
      source: "Gillman L, Kirkpatrick A",
      license: "CC BY 2.0"
    },
    abdominal_free_fluid: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/abdominal-free-fluid.jpg",
      title: "Intraperitoneal Free Fluid / Ascites",
      caption: "Anechoic peritoneal fluid outlining bowel loops and solid organs; assess before paracentesis or in shock/trauma.",
      source: "Nevit Dilmen (Wikimedia Commons)",
      license: "CC BY-SA 3.0"
    },
    liver_ruq: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/liver-ruq-ultrasound.jpg",
      title: "RUQ Liver & Hepatic Parenchyma",
      caption: "Right upper quadrant acoustic window used for Morison's pouch (FAST), hepatic veins, and portal vein access.",
      source: "Ptrump16 (Wikimedia Commons)",
      license: "CC BY-SA 4.0"
    },
    renal_hydro_upj: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/renal-hydronephrosis-upj.jpg",
      title: "Hydronephrosis — Pelvicalyceal Dilatation",
      caption: "Anechoic branching dilatation of the renal pelvis and calyces indicating obstructive uropathy.",
      source: "Hansen KL, Nielsen MB",
      license: "CC BY 4.0"
    },
    renal_hydro_thin: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/renal-hydronephrosis-cortical-thinning.jpg",
      title: "Severe Hydronephrosis with Cortical Thinning",
      caption: "Markedly dilated collecting system with parenchymal cortical atrophy.",
      source: "Hansen KL, Nielsen MB",
      license: "CC BY 4.0"
    },
    renal_normal: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/renal-ultrasound-nd.jpg",
      title: "Normal Renal Ultrasound Reference",
      caption: "Hypoechoic renal cortex surrounding echogenic renal sinus fat without pelvicalyceal dilatation.",
      source: "Nevit Dilmen (Wikimedia Commons)",
      license: "CC BY-SA 3.0"
    },
    diaphragm_cine: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/diaphragm-respiratory-echo.webm",
      title: "Respiratory Variation & Diaphragmatic Context Cine",
      caption: "Dynamic respiratory interaction demonstrating thoracoabdominal motion during spontaneous/assisted breathing.",
      source: "Ginghina C et al., Cardiovascular Ultrasound",
      license: "CC BY 2.0"
    }
  };

  // Curated verified external educational portals (no unverified/broken video IDs)
  const VIDEO_PORTALS = {
    fundamentals: [
      { title: "POCUS 101 — Ultrasound Basics & Knobology", provider: "POCUS 101", url: "https://www.pocus101.com/ultrasound-basics-how-to-optimize-images/", note: "Probe selection, depth, gain, orientation & image optimization." },
      { title: "Stanford Medicine 25 — Ultrasound Orientation", provider: "Stanford Medicine 25", url: "https://stanfordmedicine25.stanford.edu/the25/bedsideultrasound.html", note: "Bedside transducer handling & clinical exam integration." }
    ],
    lung: [
      { title: "POCUS 101 — Lung Ultrasound Made Easy", provider: "POCUS 101", url: "https://www.pocus101.com/lung-ultrasound-made-easy-step-by-step-guide/", note: "A-lines, B-lines, pneumothorax, effusion, consolidation & BLUE protocol." },
      { title: "Toronto POCUS — Lung Ultrasound Library", provider: "University of Toronto", url: "https://www.torontopocus.com/", note: "Normal and pathological lung ultrasound clips." }
    ],
    cardiac: [
      { title: "POCUS 101 — Cardiac Ultrasound (Echo) Guide", provider: "POCUS 101", url: "https://www.pocus101.com/cardiac-ultrasound-made-easy-step-by-step-guide/", note: "PLAX, PSAX, A4C, Subcostal views, LV/RV & tamponade." },
      { title: "KnockoutNotes 3D Echo Probe Lab", provider: "KnockoutNotes Interactive", url: "echo-expert-pro.html", note: "Interactive 3D transducer positioning & clinical cardiac cine viewer." }
    ],
    ivc: [
      { title: "POCUS 101 — IVC Ultrasound & Fluid Responsiveness", provider: "POCUS 101", url: "https://www.pocus101.com/ivc-ultrasound-made-easy-step-by-step-guide/", note: "Scanning technique, M-mode measurement & pitfalls." },
      { title: "UBC Point of Care Ultrasound", provider: "University of British Columbia", url: "https://pocus.med.ubc.ca/", note: "Academic POCUS curriculum & haemodynamic guides." }
    ],
    vexus: [
      { title: "POCUS 101 — VExUS Made Easy Step-by-Step", provider: "POCUS 101", url: "https://www.pocus101.com/vexus-ultrasound-score-made-easy-step-by-step-guide/", note: "Hepatic, portal & intrarenal venous Doppler acquisition and grading." },
      { title: "Beaubien-Souligny et al. (2020) — Open Access PMC", provider: "The Ultrasound Journal (CC BY 4.0)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7142196/", note: "Original VExUS grading system derivation paper." }
    ],
    abdomen: [
      { title: "POCUS 101 — eFAST Exam Guide", provider: "POCUS 101", url: "https://www.pocus101.com/efast-exam-made-easy-step-by-step-guide/", note: "RUQ, LUQ, pelvis, pericardial & thoracic windows." },
      { title: "Penn POCUS Educational Resources", provider: "University of Pennsylvania", url: "https://www.pennmedicine.org/departments-and-centers/department-of-emergency-medicine/education-and-training/emergency-ultrasound", note: "Academic abdominal & renal ultrasound reference." }
    ],
    diaphragm: [
      { title: "EXODUS Consensus (2022) — Open Access PMC", provider: "Critical Care (CC BY 4.0)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8991486/", note: "Delphi consensus on diaphragm excursion & thickening fraction." },
      { title: "POCUS 101 — Airway & Procedure Guides", provider: "POCUS 101", url: "https://www.pocus101.com/", note: "Bedside airway & procedural ultrasound tutorials." }
    ],
    vascular: [
      { title: "POCUS 101 — Ultrasound-Guided Vascular Access", provider: "POCUS 101", url: "https://www.pocus101.com/ultrasound-guided-central-line-placement-made-easy/", note: "IJV, subclavian, femoral, peripheral IV & arterial line guides." },
      { title: "PERSEUS Vascular Access Guideline (ESA 2020)", provider: "Eur J Anaesthesiol", url: "https://pubmed.ncbi.nlm.nih.gov/32265391/", note: "Evidence-based perioperative vascular ultrasound recommendations." }
    ],
    protocols: [
      { title: "POCUS 101 — RUSH Exam Protocol", provider: "POCUS 101", url: "https://www.pocus101.com/rush-exam-made-easy-step-by-step-guide/", note: "Pump, Tank, Pipes framework for undifferentiated shock." },
      { title: "BLUE Protocol (Lichtenstein 2008) — PubMed", provider: "Chest 2008", url: "https://pubmed.ncbi.nlm.nih.gov/18403664/", note: "Original bedside lung ultrasound in acute respiratory failure." }
    ],
    cases: [
      { title: "POCUS 101 — Case Library & Image Quiz", provider: "POCUS 101", url: "https://www.pocus101.com/", note: "Case-based ultrasound learning across shock & respiratory failure." },
      { title: "KnockoutNotes 3D Echo & eFAST Lab", provider: "KnockoutNotes Interactive", url: "echo-expert-pro.html", note: "Interactive multiorgan POCUS & echo cine explorer." }
    ]
  };

  // Original annotated SVG diagrams owned by KnockoutNotes
  const SVG_DIAGRAMS = {
    "physics-probes": `<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ultrasound probes frequency versus penetration diagram">
      <rect width="640" height="240" rx="12" fill="#07111f"/>
      <text x="20" y="28" fill="#7dd3fc" font-size="13" font-weight="800">TRANSDUCER SELECTION: FREQUENCY vs PENETRATION &amp; RESOLUTION</text>
      <!-- Linear -->
      <rect x="24" y="48" width="184" height="168" rx="10" fill="#0e1e36" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="66" y="64" width="100" height="16" rx="3" fill="#38bdf8"/>
      <rect x="66" y="84" width="100" height="54" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-dasharray="4 3"/>
      <text x="116" y="158" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800">LINEAR</text>
      <text x="116" y="176" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">7–15 MHz • High Freq</text>
      <text x="116" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10">Shallow (2–6 cm) • Best Detail</text>
      <text x="116" y="206" text-anchor="middle" fill="#94a3b8" font-size="9.5">Vascular, Pleura, Airway, DVT</text>
      <!-- Phased Array -->
      <rect x="228" y="48" width="184" height="168" rx="10" fill="#0e1e36" stroke="#10b981" stroke-width="1.5"/>
      <rect x="298" y="64" width="44" height="16" rx="4" fill="#10b981"/>
      <polygon points="300,82 340,82 385,142 255,142" fill="rgba(16,185,129,0.2)" stroke="#10b981" stroke-dasharray="4 3"/>
      <text x="320" y="158" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800">PHASED ARRAY</text>
      <text x="320" y="176" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">1–5 MHz • Small Footprint</text>
      <text x="320" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10">Deep (12–24 cm) • Intercostal</text>
      <text x="320" y="206" text-anchor="middle" fill="#94a3b8" font-size="9.5">Echo, CW/PW Doppler, Lung, FAST</text>
      <!-- Curvilinear -->
      <rect x="432" y="48" width="184" height="168" rx="10" fill="#0e1e36" stroke="#f59e0b" stroke-width="1.5"/>
      <path d="M482,70 Q524,90 566,70 L560,60 Q524,78 488,60 Z" fill="#f59e0b"/>
      <polygon points="484,74 564,74 596,142 452,142" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-dasharray="4 3"/>
      <text x="524" y="158" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800">CURVILINEAR</text>
      <text x="524" y="176" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">2–5 MHz • Wide Sector</text>
      <text x="524" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10">Deep (14–30 cm) • Broad Field</text>
      <text x="524" y="206" text-anchor="middle" fill="#94a3b8" font-size="9.5">Abdomen, Renal, VExUS, eFAST</text>
    </svg>`,

    "lung-normal-vs-ptx": `<svg viewBox="0 0 640 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Normal lung ultrasound seashore sign versus pneumothorax barcode sign">
      <rect width="640" height="250" rx="12" fill="#06101e"/>
      <text x="20" y="26" fill="#7dd3fc" font-size="12.5" font-weight="800">LUNG ULTRASOUND: NORMAL (SEASHORE) vs PNEUMOTHORAX (BARCODE / LUNG POINT)</text>
      <!-- Left: Normal -->
      <rect x="20" y="42" width="286" height="190" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <text x="163" y="62" text-anchor="middle" fill="#34d399" font-size="12" font-weight="800">NORMAL: SLIDING + A-LINES + SEASHORE</text>
      <!-- Ribs + Bat Sign -->
      <rect x="52" y="76" width="38" height="18" rx="9" fill="#94a3b8"/><rect x="54" y="94" width="34" height="52" fill="#020617"/>
      <rect x="236" y="76" width="38" height="18" rx="9" fill="#94a3b8"/><rect x="238" y="94" width="34" height="52" fill="#020617"/>
      <line x1="92" y1="90" x2="234" y2="90" stroke="#f8fafc" stroke-width="3.5"/>
      <line x1="92" y1="115" x2="234" y2="115" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="6 4"/>
      <line x1="92" y1="140" x2="234" y2="140" stroke="#64748b" stroke-width="1.2" stroke-dasharray="6 4"/>
      <text x="163" y="84" text-anchor="middle" fill="#34d399" font-size="9" font-weight="700">Pleural Line (Shimmering)</text>
      <text x="163" y="111" text-anchor="middle" fill="#cbd5e1" font-size="8.5">A-Line (Reverberation)</text>
      <!-- M-mode Seashore -->
      <rect x="38" y="156" width="250" height="56" rx="4" fill="#020617" stroke="#334155"/>
      <line x1="38" y1="170" x2="288" y2="170" stroke="#e2e8f0" stroke-width="1"/>
      <line x1="38" y1="178" x2="288" y2="178" stroke="#94a3b8" stroke-width="1"/>
      <line x1="38" y1="184" x2="288" y2="184" stroke="#f8fafc" stroke-width="2.5"/>
      <rect x="38" y="186" width="250" height="26" fill="url(#sandPat)" opacity="0.8"/>
      <defs><pattern id="sandPat" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r="0.9" fill="#94a3b8"/><circle cx="4" cy="5" r="0.8" fill="#cbd5e1"/><circle cx="5" cy="1" r="0.6" fill="#64748b"/></pattern></defs>
      <text x="163" y="224" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">M-mode: Waves (Static) / Sand (Sliding) = Seashore</text>
      <!-- Right: Pneumothorax -->
      <rect x="334" y="42" width="286" height="190" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.5"/>
      <text x="477" y="62" text-anchor="middle" fill="#f87171" font-size="12" font-weight="800">PNEUMOTHORAX: STRATOSPHERE / BARCODE</text>
      <rect x="352" y="80" width="250" height="62" rx="4" fill="#020617" stroke="#334155"/>
      <g stroke="#cbd5e1" stroke-width="1.2">
        <line x1="352" y1="90" x2="602" y2="90"/><line x1="352" y1="98" x2="602" y2="98"/>
        <line x1="352" y1="108" x2="602" y2="108" stroke="#f8fafc" stroke-width="2.4"/>
        <line x1="352" y1="118" x2="602" y2="118"/><line x1="352" y1="126" x2="602" y2="126"/><line x1="352" y1="134" x2="602" y2="134"/>
      </g>
      <text x="477" y="156" text-anchor="middle" fill="#fca5a5" font-size="9.5" font-weight="700">M-mode: Only horizontal lines ("Barcode")</text>
      <!-- Lung point strip -->
      <rect x="352" y="166" width="125" height="46" fill="#020617" stroke="#ef4444"/>
      <rect x="477" y="166" width="125" height="46" fill="url(#sandPat)" stroke="#10b981"/>
      <line x1="352" y1="178" x2="477" y2="178" stroke="#e2e8f0" stroke-width="1.2"/>
      <line x1="352" y1="190" x2="477" y2="190" stroke="#e2e8f0" stroke-width="1.2"/>
      <line x1="352" y1="202" x2="477" y2="202" stroke="#e2e8f0" stroke-width="1.2"/>
      <line x1="477" y1="164" x2="477" y2="214" stroke="#facc15" stroke-width="2"/>
      <text x="477" y="224" text-anchor="middle" fill="#facc15" font-size="10" font-weight="800">LUNG POINT (≈100% Specific for PTX)</text>
    </svg>`,

    "lung-b-vs-consol": `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="B-lines, consolidation shred sign, and pleural effusion diagram">
      <rect width="640" height="230" rx="12" fill="#06101e"/>
      <text x="20" y="26" fill="#7dd3fc" font-size="12.5" font-weight="800">PATHOLOGICAL LUNG PATTERNS: B-LINES · CONSOLIDATION · EFFUSION</text>
      <!-- Panel 1: B-lines -->
      <rect x="18" y="42" width="192" height="170" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.4"/>
      <line x1="34" y1="74" x2="194" y2="74" stroke="#f8fafc" stroke-width="3"/>
      <polygon points="74,74 82,74 66,184 52,184" fill="rgba(226,232,240,0.65)"/>
      <polygon points="112,74 120,74 122,184 108,184" fill="rgba(226,232,240,0.75)"/>
      <polygon points="148,74 156,74 176,184 162,184" fill="rgba(226,232,240,0.65)"/>
      <text x="114" y="198" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="800">≥3 B-Lines / Interspace</text>
      <text x="114" y="209" text-anchor="middle" fill="#94a3b8" font-size="9">Laser-like, erase A-lines, move w/ lung</text>
      <!-- Panel 2: Consolidation -->
      <rect x="224" y="42" width="192" height="170" rx="10" fill="#0b1729" stroke="#f59e0b" stroke-width="1.4"/>
      <path d="M240,74 L400,74 L400,130 Q375,148 355,134 Q330,154 300,138 Q270,152 240,136 Z" fill="#475569" stroke="#fbbf24" stroke-width="1.8"/>
      <ellipse cx="290" cy="108" rx="9" ry="3.5" fill="#f8fafc"/><ellipse cx="348" cy="102" rx="11" ry="3.5" fill="#f8fafc"/>
      <text x="320" y="166" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="700">Irregular "Shred Sign"</text>
      <text x="320" y="182" text-anchor="middle" fill="#e2e8f0" font-size="9.5">Tissue-like ("Hepatisation")</text>
      <text x="320" y="198" text-anchor="middle" fill="#f59e0b" font-size="10.5" font-weight="800">Dynamic Air Bronchograms</text>
      <text x="320" y="209" text-anchor="middle" fill="#94a3b8" font-size="9">Suggests pneumonia over atelectasis</text>
      <!-- Panel 3: Effusion -->
      <rect x="430" y="42" width="192" height="170" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.4"/>
      <rect x="448" y="72" width="156" height="90" rx="6" fill="#020617" stroke="#34d399" stroke-width="1.5"/>
      <path d="M448,136 Q526,118 604,136 L604,162 L448,162 Z" fill="#334155"/>
      <text x="526" y="106" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">ANECHOIC FLUID</text>
      <text x="526" y="152" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Collapsed Lung (Jellyfish)</text>
      <text x="526" y="182" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="800">Quad Sign / Sinusoid Sign</text>
      <text x="526" y="198" text-anchor="middle" fill="#94a3b8" font-size="9">Spine sign visible above diaphragm</text>
    </svg>`,

    "cardiac-focus-views": `<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Focused cardiac ultrasound views PLAX, PSAX D-sign, A4C, Subcostal">
      <rect width="640" height="240" rx="12" fill="#06101e"/>
      <text x="20" y="26" fill="#7dd3fc" font-size="12.5" font-weight="800">FOCUSED CARDIAC ULTRASOUND (FoCUS): 4 CORE WINDOWS &amp; KEY SIGNS</text>
      <!-- PLAX -->
      <rect x="16" y="42" width="146" height="182" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="89" y="60" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="800">PLAX</text>
      <polygon points="32,126 112,86 144,126 112,172 32,150" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <text x="72" y="138" fill="#f8fafc" font-size="10" font-weight="700">LV</text>
      <text x="115" y="114" fill="#38bdf8" font-size="9">Ao</text>
      <text x="116" y="150" fill="#cbd5e1" font-size="9">LA</text>
      <text x="72" y="102" fill="#34d399" font-size="9">RV</text>
      <text x="89" y="196" text-anchor="middle" fill="#cbd5e1" font-size="9">Marker → Right Shoulder</text>
      <text x="89" y="211" text-anchor="middle" fill="#94a3b8" font-size="8.5">EPSS, EF, Effusion vs Desc Ao</text>
      <!-- PSAX -->
      <rect x="170" y="42" width="146" height="182" rx="10" fill="#0b1729" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="243" y="60" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">PSAX (D-Sign)</text>
      <path d="M235,96 A34,34 0 1,1 235,164 L235,96 Z" fill="rgba(245,158,11,0.16)" stroke="#fbbf24" stroke-width="2.5"/>
      <path d="M233,96 Q196,130 233,164" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2"/>
      <text x="253" y="134" fill="#f8fafc" font-size="10" font-weight="700">LV</text>
      <text x="208" y="134" fill="#38bdf8" font-size="9">RV</text>
      <text x="243" y="196" text-anchor="middle" fill="#cbd5e1" font-size="9">Marker → Left Shoulder</text>
      <text x="243" y="211" text-anchor="middle" fill="#94a3b8" font-size="8.5">Septal Flattening ("D-Sign")</text>
      <!-- A4C -->
      <rect x="324" y="42" width="146" height="182" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.4"/>
      <text x="397" y="60" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">A4C</text>
      <polygon points="397,78 352,168 442,168" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <line x1="397" y1="78" x2="397" y2="168" stroke="#cbd5e1" stroke-width="1.8"/>
      <line x1="364" y1="138" x2="430" y2="138" stroke="#94a3b8" stroke-width="1.5"/>
      <text x="378" y="124" fill="#38bdf8" font-size="9.5">RV</text><text x="410" y="124" fill="#f8fafc" font-size="9.5">LV</text>
      <text x="378" y="158" fill="#94a3b8" font-size="8.5">RA</text><text x="410" y="158" fill="#94a3b8" font-size="8.5">LA</text>
      <text x="397" y="196" text-anchor="middle" fill="#cbd5e1" font-size="9">RV:LV &gt; 0.6–1.0 dilated</text>
      <text x="397" y="211" text-anchor="middle" fill="#94a3b8" font-size="8.5">TAPSE &lt;17 mm • McConnell</text>
      <!-- Subcostal -->
      <rect x="478" y="42" width="146" height="182" rx="10" fill="#0b1729" stroke="#ec4899" stroke-width="1.4"/>
      <text x="551" y="60" text-anchor="middle" fill="#f472b6" font-size="11" font-weight="800">SUBCOSTAL 4C</text>
      <polygon points="496,90 606,90 590,118 512,118" fill="rgba(236,72,153,0.16)" stroke="#f472b6" stroke-width="1.2"/>
      <text x="551" y="108" text-anchor="middle" fill="#fbcfe8" font-size="9" font-weight="700">LIVER WINDOW</text>
      <ellipse cx="551" cy="146" rx="46" ry="22" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <text x="530" y="150" fill="#38bdf8" font-size="9">RV</text><text x="564" y="150" fill="#f8fafc" font-size="9">LV</text>
      <text x="551" y="196" text-anchor="middle" fill="#cbd5e1" font-size="9">Best in CPR / COPD / ARDS</text>
      <text x="551" y="211" text-anchor="middle" fill="#94a3b8" font-size="8.5">Pericardial Effusion / Tamponade</text>
    </svg>`,

    "ivc-hemodynamics": `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="IVC collapsibility versus distensibility indices diagram">
      <rect width="640" height="220" rx="12" fill="#06101e"/>
      <text x="20" y="26" fill="#7dd3fc" font-size="12.5" font-weight="800">IVC ASSESSMENT: SPONTANEOUS COLLAPSIBILITY vs VENTILATED DISTENSIBILITY</text>
      <rect x="20" y="42" width="290" height="162" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="165" y="64" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="800">SPONTANEOUS BREATHING</text>
      <text x="165" y="84" text-anchor="middle" fill="#cbd5e1" font-size="10.5">Negative intrathoracic pressure → IVC collapses</text>
      <rect x="44" y="98" width="242" height="44" rx="8" fill="#020617" stroke="#334155"/>
      <text x="165" y="116" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">CI = (Dmax − Dmin) / Dmax × 100</text>
      <text x="165" y="133" text-anchor="middle" fill="#94a3b8" font-size="9.5">Dmax (expiration) • Dmin (inspiration)</text>
      <text x="165" y="164" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">RAP Est (ASE): ≤2.1 cm &amp; &gt;50% → ~3 mmHg</text>
      <text x="165" y="182" text-anchor="middle" fill="#fbbf24" font-size="10">Caution: unreliable alone for fluid responsiveness!</text>
      <rect x="330" y="42" width="290" height="162" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.4"/>
      <text x="475" y="64" text-anchor="middle" fill="#34d399" font-size="12" font-weight="800">PASSIVELY VENTILATED (CMV)</text>
      <text x="475" y="84" text-anchor="middle" fill="#cbd5e1" font-size="10.5">Positive pressure breath → IVC distends</text>
      <rect x="354" y="98" width="242" height="44" rx="8" fill="#020617" stroke="#334155"/>
      <text x="475" y="116" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800">DI = (Dmax − Dmin) / Dmin × 100</text>
      <text x="475" y="133" text-anchor="middle" fill="#94a3b8" font-size="9.5">Threshold ≈ &gt;18% (Barbier) | Feissel ΔIVC &gt;12%</text>
      <text x="475" y="164" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">Requires Vt ≥8 mL/kg, no spontaneous effort</text>
      <text x="475" y="182" text-anchor="middle" fill="#fbbf24" font-size="10">Fluid Responsiveness ≠ Fluid Tolerance!</text>
    </svg>`,

    "vexus-algorithm": `<svg viewBox="0 0 660 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Original VExUS grading flowchart Beaubien-Souligny 2020">
      <rect width="660" height="270" rx="12" fill="#06101e"/>
      <text x="20" y="26" fill="#34d399" font-size="12.5" font-weight="800">ORIGINAL VExUS GRADING SYSTEM (BEAUBIEN-SOULIGNY ET AL., 2020)</text>
      <!-- Gate: IVC -->
      <rect x="215" y="42" width="230" height="44" rx="10" fill="#0f2544" stroke="#38bdf8" stroke-width="2"/>
      <text x="330" y="61" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800">STEP 1: IVC DIAMETER</text>
      <text x="330" y="77" text-anchor="middle" fill="#7dd3fc" font-size="10.5">Measure 2 cm distal to Hepatic Vein / RA</text>
      <!-- Branch Left: <2cm -->
      <line x1="215" y1="64" x2="108" y2="64" stroke="#10b981" stroke-width="2"/>
      <line x1="108" y1="64" x2="108" y2="104" stroke="#10b981" stroke-width="2"/>
      <text x="160" y="57" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">&lt; 2.0 cm</text>
      <rect x="30" y="106" width="156" height="58" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
      <text x="108" y="128" text-anchor="middle" fill="#ecfdf5" font-size="14" font-weight="800">VExUS GRADE 0</text>
      <text x="108" y="146" text-anchor="middle" fill="#6ee7b7" font-size="10">No significant congestion</text>
      <text x="108" y="158" text-anchor="middle" fill="#a7f3d0" font-size="8.5">(Stop — even if Dopplers vary)</text>
      <!-- Branch Right: >=2cm -->
      <line x1="445" y1="64" x2="540" y2="64" stroke="#f59e0b" stroke-width="2"/>
      <line x1="540" y1="64" x2="540" y2="104" stroke="#f59e0b" stroke-width="2"/>
      <text x="492" y="57" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">≥ 2.0 cm</text>
      <rect x="370" y="106" width="270" height="52" rx="10" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>
      <text x="505" y="126" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">STEP 2: SCORE 3 VENOUS DOPPLERS</text>
      <text x="505" y="144" text-anchor="middle" fill="#cbd5e1" font-size="10">Hepatic Vein • Portal Vein • Intrarenal Vein</text>
      <!-- Lines to Grades 1, 2, 3 -->
      <line x1="420" y1="158" x2="155" y2="196" stroke="#eab308" stroke-width="1.8"/>
      <line x1="505" y1="158" x2="365" y2="196" stroke="#f97316" stroke-width="1.8"/>
      <line x1="575" y1="158" x2="555" y2="196" stroke="#ef4444" stroke-width="1.8"/>
      <!-- Grade 1 -->
      <rect x="44" y="196" width="184" height="58" rx="10" fill="#422006" stroke="#eab308" stroke-width="1.8"/>
      <text x="136" y="218" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="800">GRADE 1 (Mild)</text>
      <text x="136" y="234" text-anchor="middle" fill="#fde047" font-size="9.5">Normal or ONLY mild abnormalities</text>
      <text x="136" y="246" text-anchor="middle" fill="#fef9c3" font-size="9">(0 severely abnormal patterns)</text>
      <!-- Grade 2 -->
      <rect x="250" y="196" width="184" height="58" rx="10" fill="#431407" stroke="#f97316" stroke-width="1.8"/>
      <text x="342" y="218" text-anchor="middle" fill="#fed7aa" font-size="13" font-weight="800">GRADE 2 (Moderate)</text>
      <text x="342" y="234" text-anchor="middle" fill="#fdba74" font-size="9.5">EXACTLY 1 severely abnormal</text>
      <text x="342" y="246" text-anchor="middle" fill="#ffedd5" font-size="9">pattern (+ any mild/normal)</text>
      <!-- Grade 3 -->
      <rect x="456" y="196" width="184" height="58" rx="10" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
      <text x="548" y="218" text-anchor="middle" fill="#fecaca" font-size="13" font-weight="800">GRADE 3 (Severe)</text>
      <text x="548" y="234" text-anchor="middle" fill="#fca5a5" font-size="9.5">≥ 2 severely abnormal</text>
      <text x="548" y="246" text-anchor="middle" fill="#fee2e2" font-size="9">venous Doppler patterns</text>
    </svg>`,

    "vexus-hv-doppler": `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hepatic vein Doppler normal, mild S less than D, severe S reversal">
      <rect width="640" height="210" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">HEPATIC VEIN PW-DOPPLER (BASELINE = 0 • BELOW = FLOW TOWARD HEART)</text>
      <!-- Normal -->
      <rect x="18" y="38" width="192" height="156" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <line x1="28" y1="100" x2="200" y2="100" stroke="#475569" stroke-width="1.2"/>
      <polyline points="32,100 44,86 52,100 68,154 88,100 98,92 106,100 120,136 140,100 156,86 164,100 180,154 196,100" fill="none" stroke="#34d399" stroke-width="2.5"/>
      <text x="44" y="80" fill="#cbd5e1" font-size="8.5">A</text><text x="68" y="166" fill="#34d399" font-size="9.5" font-weight="800">S</text><text x="120" y="148" fill="#cbd5e1" font-size="9">D</text>
      <text x="114" y="182" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">NORMAL: S &gt; D</text>
      <!-- Mild -->
      <rect x="224" y="38" width="192" height="156" rx="10" fill="#0b1729" stroke="#eab308" stroke-width="1.5"/>
      <line x1="234" y1="100" x2="406" y2="100" stroke="#475569" stroke-width="1.2"/>
      <polyline points="238,100 250,82 258,100 274,126 294,100 304,90 312,100 326,154 346,100 362,82 370,100 386,126 402,100" fill="none" stroke="#facc15" stroke-width="2.5"/>
      <text x="274" y="138" fill="#facc15" font-size="9.5" font-weight="800">S</text><text x="326" y="166" fill="#cbd5e1" font-size="9">D</text>
      <text x="320" y="182" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">MILD: S &lt; D (Blunted)</text>
      <!-- Severe -->
      <rect x="430" y="38" width="192" height="156" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.5"/>
      <line x1="440" y1="100" x2="612" y2="100" stroke="#475569" stroke-width="1.2"/>
      <polyline points="444,100 456,82 466,100 482,60 502,100 512,92 520,100 536,156 556,100 572,82 582,100 598,60 610,100" fill="none" stroke="#f87171" stroke-width="2.5"/>
      <text x="482" y="54" fill="#f87171" font-size="9.5" font-weight="800">S (REV)</text><text x="536" y="168" fill="#cbd5e1" font-size="9">D</text>
      <text x="526" y="182" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SEVERE: S-Wave Reversal</text>
    </svg>`,

    "vexus-pv-doppler": `<svg viewBox="0 0 640 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Portal vein Doppler pulsatility fraction waveforms">
      <rect width="640" height="205" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">PORTAL VEIN PW-DOPPLER — PPF = (Vmax − Vmin) / Vmax × 100</text>
      <!-- Normal <30% -->
      <rect x="18" y="38" width="192" height="150" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <line x1="28" y1="148" x2="200" y2="148" stroke="#475569" stroke-width="1.2"/>
      <path d="M28,88 Q50,76 72,88 T116,88 T160,88 T200,88" fill="none" stroke="#34d399" stroke-width="2.8"/>
      <text x="114" y="170" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">NORMAL: PPF &lt; 30%</text>
      <text x="114" y="183" text-anchor="middle" fill="#94a3b8" font-size="9">Continuous hepatopetal flow</text>
      <!-- Mild 30-49% -->
      <rect x="224" y="38" width="192" height="150" rx="10" fill="#0b1729" stroke="#eab308" stroke-width="1.5"/>
      <line x1="234" y1="148" x2="406" y2="148" stroke="#475569" stroke-width="1.2"/>
      <path d="M234,106 Q256,66 278,106 T322,106 T366,106 T406,106" fill="none" stroke="#facc15" stroke-width="2.8"/>
      <text x="320" y="170" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">MILD: PPF 30–49%</text>
      <text x="320" y="183" text-anchor="middle" fill="#94a3b8" font-size="9">Mildly pulsatile phasicity</text>
      <!-- Severe >=50% -->
      <rect x="430" y="38" width="192" height="150" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.5"/>
      <line x1="440" y1="148" x2="612" y2="148" stroke="#475569" stroke-width="1.2"/>
      <path d="M440,148 Q462,56 484,148 Q506,56 528,148 Q550,56 572,148 Q594,56 612,148" fill="none" stroke="#f87171" stroke-width="2.8"/>
      <text x="526" y="170" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SEVERE: PPF ≥ 50%</text>
      <text x="526" y="183" text-anchor="middle" fill="#94a3b8" font-size="9">Includes baseline/reversed troughs</text>
    </svg>`,

    "vexus-irv-doppler": `<svg viewBox="0 0 640 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Intrarenal venous Doppler continuous, biphasic, monophasic patterns">
      <rect width="640" height="205" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">INTRARENAL (INTERLOBAR) VENOUS PW-DOPPLER — BELOW BASELINE</text>
      <!-- Normal Continuous -->
      <rect x="18" y="38" width="192" height="150" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <line x1="28" y1="68" x2="200" y2="68" stroke="#475569" stroke-width="1.2"/>
      <path d="M28,118 Q50,126 72,118 T116,118 T160,118 T200,118" fill="none" stroke="#34d399" stroke-width="2.8"/>
      <text x="114" y="168" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">NORMAL: CONTINUOUS</text>
      <text x="114" y="181" text-anchor="middle" fill="#94a3b8" font-size="9">Uninterrupted venous outflow</text>
      <!-- Mild Biphasic -->
      <rect x="224" y="38" width="192" height="150" rx="10" fill="#0b1729" stroke="#eab308" stroke-width="1.5"/>
      <line x1="234" y1="68" x2="406" y2="68" stroke="#475569" stroke-width="1.2"/>
      <polyline points="234,68 250,120 268,68 282,120 298,68 318,68 334,120 352,68 366,120 382,68 406,68" fill="none" stroke="#facc15" stroke-width="2.6"/>
      <text x="320" y="168" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">MILD: BIPHASIC</text>
      <text x="320" y="181" text-anchor="middle" fill="#94a3b8" font-size="9">Discontinuous S + D phases</text>
      <!-- Severe Monophasic -->
      <rect x="430" y="38" width="192" height="150" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.5"/>
      <line x1="440" y1="68" x2="612" y2="68" stroke="#475569" stroke-width="1.2"/>
      <polyline points="440,68 456,68 474,132 492,68 524,68 542,132 560,68 592,68 610,128" fill="none" stroke="#f87171" stroke-width="2.6"/>
      <text x="526" y="168" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SEVERE: MONOPHASIC</text>
      <text x="526" y="181" text-anchor="middle" fill="#94a3b8" font-size="9">Diastole-only discontinuous flow</text>
    </svg>`,

    "efast-zones": `<svg viewBox="0 0 640 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="eFAST 4+2 scanning zones diagram">
      <rect width="640" height="215" rx="12" fill="#06101e"/>
      <text x="20" y="25" fill="#7dd3fc" font-size="12.5" font-weight="800">eFAST: 4 ABDOMINAL/CARDIAC + 2 ANTERIOR THORACIC WINDOWS</text>
      <rect x="20" y="42" width="190" height="72" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="115" y="64" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="800">1. RUQ (Morison's Pouch)</text>
      <text x="115" y="82" text-anchor="middle" fill="#cbd5e1" font-size="10">Most sensitive supine zone</text>
      <text x="115" y="98" text-anchor="middle" fill="#94a3b8" font-size="9">Include caudal tip &amp; R pleural recess</text>
      <rect x="225" y="42" width="190" height="72" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.4"/>
      <text x="320" y="64" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="800">2. LUQ (Splenorenal)</text>
      <text x="320" y="82" text-anchor="middle" fill="#cbd5e1" font-size="10">Check subphrenic space</text>
      <text x="320" y="98" text-anchor="middle" fill="#94a3b8" font-size="9">Posterior/superior + L pleural recess</text>
      <rect x="430" y="42" width="190" height="72" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.4"/>
      <text x="525" y="64" text-anchor="middle" fill="#34d399" font-size="12" font-weight="800">3. Subxiphoid / Cardiac</text>
      <text x="525" y="82" text-anchor="middle" fill="#cbd5e1" font-size="10">Pericardial effusion / tamponade</text>
      <text x="525" y="98" text-anchor="middle" fill="#94a3b8" font-size="9">Use PLAX if window limited</text>
      <rect x="118" y="128" width="190" height="72" rx="10" fill="#0b1729" stroke="#f59e0b" stroke-width="1.4"/>
      <text x="213" y="150" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="800">4. Suprapubic (Pelvis)</text>
      <text x="213" y="168" text-anchor="middle" fill="#cbd5e1" font-size="10">Pouch of Douglas / Rectovesical</text>
      <text x="213" y="184" text-anchor="middle" fill="#94a3b8" font-size="9">Transverse + Sagittal before Foley</text>
      <rect x="332" y="128" width="190" height="72" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.4"/>
      <text x="427" y="150" text-anchor="middle" fill="#f87171" font-size="12" font-weight="800">5–6. Bilat. Ant. Chest</text>
      <text x="427" y="168" text-anchor="middle" fill="#cbd5e1" font-size="10">2nd–4th ICS midclavicular</text>
      <text x="427" y="184" text-anchor="middle" fill="#94a3b8" font-size="9">Rule out pneumothorax / haemothorax</text>
    </svg>`,

    "diaphragm-za": `<svg viewBox="0 0 640 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diaphragm zone of apposition thickening fraction diagram">
      <rect width="640" height="205" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">DIAPHRAGM ULTRASOUND: EXCURSION &amp; THICKENING FRACTION (EXODUS 2022)</text>
      <rect x="20" y="38" width="290" height="150" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="165" y="58" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="800">ZONE OF APPOSITION (Linear 7–15 MHz)</text>
      <line x1="40" y1="84" x2="290" y2="84" stroke="#cbd5e1" stroke-width="2"/><text x="44" y="79" fill="#94a3b8" font-size="9">Pleural Layer (outer)</text>
      <rect x="40" y="84" width="250" height="26" fill="rgba(56,189,248,0.18)"/>
      <line x1="40" y1="110" x2="290" y2="110" stroke="#cbd5e1" stroke-width="2"/><text x="44" y="122" fill="#94a3b8" font-size="9">Peritoneal Layer (inner)</text>
      <text x="165" y="101" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="800">Hypoechoic Muscle (Tdi − Tde)</text>
      <text x="165" y="150" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">DTF = (Tdi − Tde) / Tde × 100</text>
      <text x="165" y="168" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Normal DTF ≥ 20–30% • Dysfunction &lt; 20%</text>
      <rect x="330" y="38" width="290" height="150" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <text x="475" y="58" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">EXCURSION (Subcostal Curvilinear/Phased)</text>
      <path d="M354,126 Q390,126 410,80 Q435,126 475,126 Q515,126 535,80 Q560,126 596,126" fill="none" stroke="#34d399" stroke-width="2.6"/>
      <line x1="410" y1="80" x2="410" y2="126" stroke="#facc15" stroke-width="1.8" stroke-dasharray="3 2"/>
      <text x="475" y="150" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800">Quiet breathing normal: ≈ 1.0–2.0 cm</text>
      <text x="475" y="168" text-anchor="middle" fill="#fbbf24" font-size="9.5">Excursion &lt;1.0–1.1 cm predicts weaning risk</text>
    </svg>`,

    "airway-usg": `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Airway ultrasound tracheal vs esophageal intubation double-tract sign">
      <rect width="640" height="190" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">AIRWAY POCUS: TRACHEAL INTUBATION (BULLET) vs OESOPHAGEAL (DOUBLE-TRACT)</text>
      <rect x="20" y="38" width="286" height="136" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <ellipse cx="163" cy="96" rx="44" ry="26" fill="#020617" stroke="#f8fafc" stroke-width="2.5"/>
      <path d="M126,102 Q163,124 200,102" fill="none" stroke="#34d399" stroke-width="2"/>
      <text x="163" y="148" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">TRACHEAL ("Bullet Sign")</text>
      <text x="163" y="164" text-anchor="middle" fill="#94a3b8" font-size="9.5">Single midline air-mucosa interface + ring</text>
      <rect x="334" y="38" width="286" height="136" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.5"/>
      <ellipse cx="445" cy="96" rx="38" ry="24" fill="#020617" stroke="#f8fafc" stroke-width="2.5"/>
      <ellipse cx="520" cy="108" rx="28" ry="18" fill="#020617" stroke="#f87171" stroke-width="2.5"/>
      <text x="477" y="148" text-anchor="middle" fill="#f87171" font-size="11.5" font-weight="800">OESOPHAGEAL ("Double-Tract")</text>
      <text x="477" y="164" text-anchor="middle" fill="#94a3b8" font-size="9.5">Second air-filled lumen posterolateral (left)</text>
    </svg>`,

    "vascular-access": `<svg viewBox="0 0 640 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vascular ultrasound out-of-plane versus in-plane needle tracking">
      <rect width="640" height="205" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">ULTRASOUND-GUIDED VASCULAR ACCESS: OUT-OF-PLANE vs IN-PLANE</text>
      <rect x="20" y="38" width="288" height="150" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="164" y="58" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="800">SHORT-AXIS (Out-of-Plane)</text>
      <ellipse cx="136" cy="112" rx="32" ry="22" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/>
      <circle cx="198" cy="116" r="16" fill="rgba(239,68,68,0.22)" stroke="#f87171" stroke-width="2"/>
      <circle cx="136" cy="108" r="4" fill="#facc15"/>
      <text x="136" y="150" text-anchor="middle" fill="#38bdf8" font-size="9.5">IJV (Compressible)</text>
      <text x="198" y="150" text-anchor="middle" fill="#f87171" font-size="9.5">Carotid (Pulsatile)</text>
      <text x="164" y="172" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Dynamic needle-tip sweep ("creep") essential</text>
      <rect x="332" y="38" width="288" height="150" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <text x="476" y="58" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">LONG-AXIS (In-Plane)</text>
      <rect x="366" y="106" width="222" height="32" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/>
      <line x1="364" y1="68" x2="482" y2="122" stroke="#facc15" stroke-width="3"/>
      <circle cx="482" cy="122" r="4" fill="#facc15"/>
      <text x="476" y="160" text-anchor="middle" fill="#34d399" font-size="9.5">Full needle shaft &amp; tip continuously visible</text>
      <text x="476" y="174" text-anchor="middle" fill="#94a3b8" font-size="9">Confirm wire in lumen before dilating!</text>
    </svg>`,

    "protocols-matrix": `<svg viewBox="0 0 640 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Integrated POCUS protocols BLUE, RUSH, FALLS, CASA summary">
      <rect width="640" height="205" rx="12" fill="#06101e"/>
      <text x="20" y="24" fill="#7dd3fc" font-size="12" font-weight="800">INTEGRATED CRITICAL CARE POCUS PROTOCOLS AT A GLANCE</text>
      <rect x="16" y="40" width="146" height="148" rx="10" fill="#0b1729" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="89" y="62" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="800">BLUE</text>
      <text x="89" y="80" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Acute Resp Failure</text>
      <text x="26" y="106" fill="#94a3b8" font-size="9">• A-profile + DVT → PE</text>
      <text x="26" y="122" fill="#94a3b8" font-size="9">• B-profile → Pulm Oedema</text>
      <text x="26" y="138" fill="#94a3b8" font-size="9">• A' + Lung Pt → PTX</text>
      <text x="26" y="154" fill="#94a3b8" font-size="9">• C / A-B → Pneumonia</text>
      <rect x="170" y="40" width="146" height="148" rx="10" fill="#0b1729" stroke="#10b981" stroke-width="1.5"/>
      <text x="243" y="62" text-anchor="middle" fill="#34d399" font-size="13" font-weight="800">RUSH</text>
      <text x="243" y="80" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Undifferentiated Shock</text>
      <text x="180" y="106" fill="#94a3b8" font-size="9">• PUMP: Effusion, EF, RV</text>
      <text x="180" y="122" fill="#94a3b8" font-size="9">• TANK: IVC, FAST, PTX</text>
      <text x="180" y="138" fill="#94a3b8" font-size="9">• PIPES: Aorta &amp; DVT</text>
      <rect x="324" y="40" width="146" height="148" rx="10" fill="#0b1729" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="397" y="62" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="800">FALLS</text>
      <text x="397" y="80" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Fluid Limitation</text>
      <text x="334" y="106" fill="#94a3b8" font-size="9">• Exclude obstructive</text>
      <text x="334" y="122" fill="#94a3b8" font-size="9">• Exclude cardiogenic</text>
      <text x="334" y="138" fill="#94a3b8" font-size="9">• Titrate fluid till B-lines</text>
      <text x="334" y="154" fill="#94a3b8" font-size="9">• Remaining = distributive</text>
      <rect x="478" y="40" width="146" height="148" rx="10" fill="#0b1729" stroke="#ef4444" stroke-width="1.5"/>
      <text x="551" y="62" text-anchor="middle" fill="#f87171" font-size="13" font-weight="800">CASA</text>
      <text x="551" y="80" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Cardiac Arrest (PEA)</text>
      <text x="488" y="106" fill="#94a3b8" font-size="9">• Pause 1: Tamponade</text>
      <text x="488" y="122" fill="#94a3b8" font-size="9">• Pause 2: RV strain (PE)</text>
      <text x="488" y="138" fill="#94a3b8" font-size="9">• Pause 3: Cardiac activity</text>
      <text x="488" y="154" fill="#fca5a5" font-size="9" font-weight="700">Max 10 s per pulse check!</text>
    </svg>`
  };

  root.KN_POCUS_MEDIA = {
    LOCAL_MEDIA,
    VIDEO_PORTALS,
    SVG_DIAGRAMS,
    getLocal(key) { return LOCAL_MEDIA[key] || null; },
    getSVG(key) { return SVG_DIAGRAMS[key] || ""; },
    getVideos(group) { return VIDEO_PORTALS[group] || []; }
  };
})(typeof window !== "undefined" ? window : globalThis);
