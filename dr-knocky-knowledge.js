/**
 * Dr. Knocky 3.0 — Hybrid Clinical Intelligence, Universal Site-Wide Search & Planning Engine
 *
 * Capabilities:
 *  - Universal lazy-loading of all KnockoutNotes datasets (Study topics, Drugs, Echo, Lung/Diaphragm POCUS, Guidelines, PYQs/MCQs, Code Room, Calculators)
 *  - Layered search pipeline: Exact Title -> Phrase -> Keyword -> Synonym/Abbreviation -> Fuzzy Typo -> Multi-Stage Fallback
 *  - Conversational context resolution for follow-up questions
 *  - Intelligent Planning Agent (7/14/30/60-day Study Plans, Clinical Learning Pathways, Research PICO/CTRI Plans, Checklists)
 *  - Strict separation of Internal Resource Pills vs Verified External References
 */
(function (root) {
  "use strict";

  const KNOWN_ROUTES = new Set([
    "index.html", "study.html", "drugs.html", "notes.html", "pearls.html", "viva.html",
    "critical-care.html", "calculators.html", "echo-expert-pro.html", "resuscitation-chamber.html",
    "regional-anaesthesia.html", "ventilator.html", "recent-updates.html", "resources.html",
    "workspace.html", "dr-knocky.html", "/dr-knocky"
  ]);

  const STOPWORDS = new Set([
    "a", "an", "the", "in", "on", "of", "for", "to", "with", "and", "or", "is", "are", "was",
    "how", "what", "when", "why", "which", "who", "plan", "prepare", "make", "create", "build",
    "organise", "organize", "schedule", "patient", "patients", "explain", "summarise", "summarize",
    "describe", "tell", "me", "about", "latest", "relevant", "answer", "question", "clinical",
    "management", "considerations", "anaesthesia", "anesthesia", "anaesthetic", "anesthetic",
    "perioperative", "icu", "severe", "mild", "moderate", "should", "i", "day", "days"
  ]);

  const MED_SYNONYMS = {
    ckd: ["chronic kidney disease", "chronic renal disease", "renal failure", "esrd", "renal transplant", "kdigo"],
    kidney: ["renal", "ckd", "aki", "nephro"],
    renal: ["kidney", "ckd", "aki", "nephro"],
    esrd: ["chronic kidney disease", "ckd", "renal failure", "hemodialysis"],
    aki: ["acute kidney injury", "kdigo", "crrt", "renal replacement"],
    hyperkalaemia: ["hyperkalemia", "potassium", "ecg hyperkalemia"],
    hyperkalemia: ["hyperkalaemia", "potassium", "ecg hyperkalemia"],
    ards: ["acute respiratory distress syndrome", "lung protective", "prone", "peep"],
    pe: ["pulmonary embolism", "wells", "pesi"],
    lv: ["left ventricle", "lvef", "lvot"],
    rv: ["right ventricle", "tapse", "rv fac"],
    lvef: ["ejection fraction", "left ventricle", "echo"],
    tapse: ["tricuspid annular plane systolic excursion", "right ventricular", "rv", "a4c"],
    vexus: ["venous excess ultrasound", "ivc", "hepatic vein", "portal vein", "renal vein"],
    peep: ["positive end expiratory pressure", "ards", "recruitment", "ventilation"],
    pbw: ["predicted body weight", "tidal volume", "ardsnet"],
    etco2: ["end tidal carbon dioxide", "capnography"],
    abg: ["arterial blood gas", "metabolic acidosis", "anion gap", "winters"],
    adrenaline: ["epinephrine"],
    epinephrine: ["adrenaline"],
    noradrenaline: ["norepinephrine", "levophed"],
    norepinephrine: ["noradrenaline", "levophed"],
    lignocaine: ["lidocaine", "xylocaine"],
    lidocaine: ["lignocaine", "xylocaine"],
    suxamethonium: ["succinylcholine", "scoline"],
    succinylcholine: ["suxamethonium", "scoline"],
    ssc: ["surviving sepsis campaign", "sepsis", "septic shock"],
    plax: ["parasternal long axis", "echocardiography"],
    psax: ["parasternal short axis", "echocardiography"],
    a4c: ["apical 4 chamber", "apical four chamber", "tapse", "lvef"],
    last: ["local anaesthetic systemic toxicity", "lipid emulsion", "intralipid"],
    fona: ["cricothyroidotomy", "front of neck airway", "cico"],
    rsi: ["rapid sequence induction", "cricoid", "rocuronium"],
    dka: ["diabetic ketoacidosis", "insulin", "ketones"],
    pyq: ["previous year question", "mcq", "exam"]
  };

  const CALCULATOR_CATALOG = [
    { id: "vasopressor-titration", title: "Vasopressor & Inotrope Titration", keywords: "norepinephrine noradrenaline vasopressin dobutamine infusion rate mcg kg min", formula: "Rate (mL/hr) = (Dose [mcg/kg/min] × Weight [kg] × 60) / Concentration [mcg/mL]; Vasopressin: units/min × 60 / (units/mL)", units: "mcg/kg/min, units/min, mL/hr", assumptions: "Steady-state central/dedicated infusion; verify syringe concentration (e.g., 4 mg/50 mL = 80 mcg/mL).", limitations: "Educational reference only; verify institutional smart-pump library.", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "pbw-ardsnet", title: "PBW, ARDSNet & Mechanical Power", keywords: "pbw predicted body weight tidal volume ardsnet mechanical power driving pressure", formula: "PBW Male = 50 + 0.91 × (Ht_cm − 152.4); Female = 45.5 + 0.91 × (Ht_cm − 152.4); MP = 0.098 × RR × Vt(L) × (Ppeak − 0.5 × ΔP)", units: "cm, kg, mL, cmH₂O, J/min", assumptions: "Volume-controlled constant flow (Gattinoni surrogate); static compliance requires inspiratory hold.", limitations: "Not validated in paediatric patients or extreme short stature.", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "propofol-tci", title: "Propofol TCI (Marsh & Schnider)", keywords: "propofol tci marsh schnider target controlled infusion", formula: "3-compartment mammillary PK model (V1, V2, V3, k10, k12, k13, ke0)", units: "mcg/mL, mg/kg/hr", assumptions: "Marsh scales V1 to TBW; Schnider uses age, height, LBM (James formula).", limitations: "James LBM formula diverges at BMI > 42 (men) or > 35 (women).", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "mabl-calc", title: "Maximum Allowable Blood Loss (MABL)", keywords: "mabl allowable blood loss transfusion hematocrit", formula: "MABL = EBV × (Hct_initial − Hct_target) / Hct_average", units: "mL, g/dL or %", assumptions: "Normovolaemic haemodilution maintained.", limitations: "Dynamic bleeding requires serial Hb/Hct.", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "abg-analyzer", title: "ABG & Acid-Base Analyzer", keywords: "abg arterial blood gas anion gap winters delta metabolic acidosis", formula: "AG = Na − (Cl + HCO₃); Corrected AG = AG + 2.5 × (4.0 − Albumin); Expected PaCO₂ = 1.5 × HCO₃ + 8 ± 2", units: "mEq/L, mmHg, g/dL", assumptions: "Normal albumin 4.0 g/dL.", limitations: "Interpret alongside clinical history and lactate.", route: "calculators.html", category: "Calculator" },
    { id: "cockcroft-gault", title: "Cockcroft-Gault Creatinine Clearance", keywords: "cockcroft gault creatinine clearance crcl egfr", formula: "CrCl = [(140 − Age) × Weight] / (72 × SCr) × (0.85 if Female)", units: "mL/min, mg/dL", assumptions: "Steady-state serum creatinine.", limitations: "Inaccurate in AKI, extremes of muscle mass, or pregnancy.", route: "calculators.html#calcCockcroft", category: "Calculator" },
    { id: "echo-calc", title: "Echo Haemodynamic & VTI Calculator", keywords: "echo stroke volume lvot vti cardiac output", formula: "SV = π × (LVOTd / 2)² × LVOT VTI; CO = SV × HR", units: "cm, mL, L/min", assumptions: "Circular LVOT; Doppler beam aligned < 20°.", limitations: "Invalid in moderate-severe AR or SAM.", route: "echo-expert-pro.html", category: "Echo Calculator" }
  ];

  let _loadPromise = null;
  let _cachedDocs = null;
  let _extraMcqs = [];
  let _extraPyqs = [];

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[₁]/g, "1").replace(/[₂]/g, "2").replace(/[₃]/g, "3").replace(/[₄]/g, "4")
      .replace(/[\-–—_]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }
    return dp[a.length][b.length];
  }

  function stripHtml(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalizeEvidenceStatus(raw) {
    if (root.KN_CONTENT_REGISTRY && typeof root.KN_CONTENT_REGISTRY.normalizeEvidenceStatus === "function") {
      return root.KN_CONTENT_REGISTRY.normalizeEvidenceStatus(raw);
    }
    const s = String(raw || "").trim().toLowerCase();
    if (s === "verified") return "Verified";
    if (s === "verified with clarification" || s === "verified_with_clarification") return "Verified with clarification";
    if (s === "outdated") return "Outdated";
    if (s === "pending review" || s === "pending_review") return "Pending review";
    return "Unreviewed";
  }

  function validateRoute(route) {
    if (!route || typeof route !== "string") return false;
    const base = route.split("?")[0].split("#")[0].replace(/^\//, "");
    return KNOWN_ROUTES.has(base) || KNOWN_ROUTES.has("/" + base);
  }

  /**
   * Universal Lazy Loader: ensures study-data.js, echo-expert-pro-data.js, guidelines-engine.js,
   * code-room-2-data.js, and PYQ/MCQ JSONs are available on ANY page (homepage, calculators, notes, etc.).
   */
  function ensureKnowledgeLoaded() {
    if (_loadPromise) return _loadPromise;
    if (typeof document === "undefined" || typeof fetch !== "function") {
      return Promise.resolve();
    }

    const loadScriptOnce = (src, checkFn) => new Promise((resolve) => {
      try {
        if (checkFn()) return resolve();
        if (document.querySelector(`script[src*="${src}"]`)) {
          setTimeout(resolve, 350);
          return;
        }
        const s = document.createElement("script");
        s.src = "/" + src;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.appendChild(s);
      } catch (_) { resolve(); }
    });

    const fetchJsonSafe = (url) => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);

    _loadPromise = Promise.all([
      loadScriptOnce("study-data.js", () => Boolean(root.KN_STUDY)),
      loadScriptOnce("echo-expert-pro-data.js", () => Boolean(root.KN_ECHO_DATA)),
      loadScriptOnce("guidelines-engine.js", () => Boolean(root.KN_GUIDELINES_ENGINE)),
      loadScriptOnce("code-room-2-data.js", () => Boolean(root.KN_CODE_ROOM_2_DATA)),
      fetchJsonSafe("/criticalCare/mcqs.json").then(d => { if (Array.isArray(d)) _extraMcqs = d; }),
      fetchJsonSafe("/INI_CET_SS_2026_Critical_Care_PYQs.json").then(d => {
        if (d && Array.isArray(d.questions)) _extraPyqs = d.questions;
        else if (Array.isArray(d)) _extraPyqs = d;
      })
    ]).then(() => {
      _cachedDocs = null; // force index rebuild with newly loaded datasets
    });

    return _loadPromise;
  }

  /**
   * Conversational Follow-Up Resolver
   * Resolves short follow-ups ("What about severe ARDS?", "When should I prone?", "Its side effects?")
   * using recent user/assistant messages without losing context.
   */
  function resolveFollowUpQuery(query, history = []) {
    const clean = String(query || "").trim();
    const qNorm = norm(clean);
    const words = qNorm.split(/\s+/).filter(w => w.length >= 2 && !STOPWORDS.has(w));
    const isShortFollowUp = words.length <= 3 || /\b(it|its|that|this|them|those|same|what about|when should|dose of it)\b/i.test(clean);

    if (!isShortFollowUp || !Array.isArray(history) || !history.length) {
      return { effectiveQuery: clean, inheritedTopic: "" };
    }

    // Find most recent user message with substantial clinical topic
    const prevUsers = history.filter(m => m && m.role === "user" && m.content && norm(m.content) !== qNorm).reverse();
    for (const pm of prevUsers.slice(0, 4)) {
      const pWords = norm(pm.content).split(/\s+/).filter(w => w.length >= 3 && !STOPWORDS.has(w));
      if (pWords.length >= 1) {
        const inherited = pWords.slice(0, 4).join(" ");
        // Avoid duplicating if already present
        const missing = pWords.filter(w => !qNorm.includes(w));
        if (missing.length) {
          return { effectiveQuery: `${clean} (${missing.slice(0, 3).join(" ")})`, inheritedTopic: inherited };
        }
      }
    }
    return { effectiveQuery: clean, inheritedTopic: "" };
  }

  /**
   * Stage 1: Clinical & Planning Intent Classification
   */
  function classifyClinicalQuery(query, currentMode = "tutor") {
    const q = norm(query);
    let intent = "concept_explanation";
    let specialty = "Anaesthesiology & Critical Care";

    if (currentMode === "night_duty" || /\b(night duty|case simulation|simulate)\b/.test(q)) {
      intent = "case_sim";
    } else if (/\b(\d+\s*day|\d+d|study plan|timetable|revision plan|schedule|teach me|help me revise|learning pathway)\b/.test(q) || (currentMode === "study_planner" && /\b(plan|prepare|organise|organize|schedule|revise)\b/.test(q))) {
      intent = "study_plan";
    } else if (/\b(research|pico|study design|sample size|ctri|ethics|protocol outline|literature search)\b/.test(q) || currentMode === "research_assistant") {
      intent = "research_plan";
    } else if (/\b(checklist|build a protocol|protocol for)\b/.test(q)) {
      intent = "checklist";
    } else if (currentMode === "exam_attack" || /\b(pyq|mcq|quiz|previous year|exam trap)\b/.test(q)) {
      intent = "exam_pyq";
    } else if (/\b(compare|versus|vs|difference between)\b/.test(q)) {
      intent = "comparison";
    } else if (/\b(calculate|infusion rate|formula|pbw|cockcroft|mabl|score)\b/.test(q)) {
      intent = "calculator";
    } else if (/\b(plan|preop|preoperative|intraop|perioperative|anaesthetic considerations|anesthetic considerations|approach to|manage|management of)\b/.test(q)) {
      intent = "management_plan";
      specialty = /\b(icu|sepsis|ards|shock|ventilat)\b/.test(q) ? "Critical Care" : "Anaesthesiology";
    } else if (/\b(interpret|abg|acidosis|alkalosis|anion gap|ecg)\b/.test(q)) {
      intent = "investigation_interp";
    } else if (/\b(tapse|vexus|plax|psax|a4c|ivc|lvot|vti|echo|ultrasound|pocus|diaphragm)\b/.test(q)) {
      intent = "echo_pocus";
      specialty = "Echocardiography & POCUS";
    } else if (/\b(guideline|latest|ssc|esicm|das|asa|kdigo|recommendation)\b/.test(q)) {
      intent = "guideline_summary";
    } else if (/\b(dose|dosing|dilution|infusion|contraindication|side effect|pharmacology|mechanism)\b/.test(q)) {
      intent = "drug_dosing";
    } else if (currentMode === "drug_assistant") {
      intent = "drug_info";
    } else if (currentMode === "calculator_assistant") {
      intent = "calculator";
    } else if (currentMode === "guideline_assistant") {
      intent = "guideline_summary";
    } else if (currentMode === "echo_companion") {
      intent = "echo_pocus";
    }

    const topicTokens = q.split(/\s+/).filter(t => t.length >= 2 && !STOPWORDS.has(t));
    const topicLabel = topicTokens.join(" ") || q;

    return {
      intent,
      specialty,
      topic: topicLabel,
      topicTokens,
      context: intent === "management_plan" ? "Perioperative / clinical management" : specialty
    };
  }

  /**
   * Build Universal Knowledge Index across all KnockoutNotes modules.
   */
  function buildKnowledgeIndex(forceRebuild = false) {
    if (_cachedDocs && !forceRebuild) return _cachedDocs;
    const docs = [];

    if (root.KN_STUDY) {
      (root.KN_STUDY.topics || []).forEach(t => {
        if (!t) return;
        const title = t.name || t.title || t.id;
        const tagsStr = Array.isArray(t.tags) ? t.tags.join(" ") : (t.tags || "");
        const secList = Array.isArray(t.sections) ? t.sections : [];
        const bodyText = secList.length
          ? secList.map(s => `${s.h || s.title || ""}: ${stripHtml(s.b || s.body || "")}`).join(" | ")
          : stripHtml(t.summary || t.body || t.short || "");

        docs.push({
          id: `topic:${t.id}`,
          rawId: t.id,
          title,
          shortTitle: t.short || title,
          category: t.cat || "Notes",
          group: "Notes",
          type: "topic",
          route: `study.html?item=${encodeURIComponent(t.id)}`,
          evidenceStatus: normalizeEvidenceStatus(t.evidenceStatus || t.status || "Verified"),
          reference: Array.isArray(t.references) ? t.references.join("; ") : (t.source || t.reference || ""),
          lastReviewed: t.lastReviewed || t.updatedAt || "",
          sections: secList,
          snippet: bodyText.slice(0, 1200),
          searchBlob: norm(`${title} ${t.short || ""} ${tagsStr} ${t.tagline || ""} ${bodyText.slice(0, 1800)}`)
        });
      });

      (root.KN_STUDY.drugs || []).forEach(d => {
        if (!d) return;
        const title = d.name || d.title || d.id;
        const bodyText = [d.overview, d.pd, d.pk, d.dosage, d.offlabel, d.complications]
          .filter(Boolean).map(stripHtml).join(" | ");
        docs.push({
          id: `drug:${d.id}`,
          rawId: d.id,
          title,
          shortTitle: title,
          category: "Drugs",
          group: "Drugs",
          type: "drug",
          route: `study.html?item=${encodeURIComponent(d.id)}`,
          evidenceStatus: normalizeEvidenceStatus(d.evidenceStatus || "Verified"),
          reference: Array.isArray(d.references) ? d.references.join("; ") : (d.references || ""),
          lastReviewed: d.lastReviewed || "",
          drugRecord: d,
          snippet: bodyText.slice(0, 1200),
          searchBlob: norm(`${title} ${d.class || ""} ${d.generic || ""} ${bodyText.slice(0, 1800)}`)
        });
      });
    }

    if (root.KN_ECHO_DATA) {
      (root.KN_ECHO_DATA.CARDIAC_VIEWS || []).forEach(v => {
        const text = `${v.purpose || ""} ${v.probePosition || ""} ${v.orientation || ""} ${v.structures || ""} ${v.measurements || ""} ${v.errors || ""}`;
        docs.push({
          id: `echo:${v.id || v.name}`,
          rawId: v.id || v.name,
          title: v.name || v.title,
          shortTitle: v.name || v.title,
          category: "POCUS",
          group: "POCUS",
          type: "echo",
          route: `echo-expert-pro.html#${encodeURIComponent(v.id || "")}`,
          evidenceStatus: normalizeEvidenceStatus(v.evidenceStatus || "Verified"),
          reference: Array.isArray(v.references) ? v.references.join("; ") : "KnockoutNotes Echo Expert Pro",
          lastReviewed: "",
          echoRecord: v,
          snippet: stripHtml(text).slice(0, 900),
          searchBlob: norm(`${v.name} ${v.id || ""} ${text}`)
        });
      });

      const haemo = root.KN_ECHO_DATA.HAEMODYNAMICS_DATA || {};
      Object.entries(haemo).forEach(([key, val]) => {
        if (!val || typeof val !== "object") return;
        const text = `${val.anatomy || ""} ${val.acquisition || ""} ${val.thresholds || ""} ${val.pitfalls || ""} ${val.grading || ""}`;
        const label = key.toUpperCase() === "IVC" ? "IVC & Fluid Responsiveness"
          : key.toUpperCase() === "VEXUS" ? "VExUS Venous Congestion Grading"
          : `${key.toUpperCase()} Echo Haemodynamics`;
        docs.push({
          id: `echo-haemo:${key}`,
          rawId: key,
          title: label,
          shortTitle: label,
          category: "POCUS",
          group: "POCUS",
          type: "echo",
          route: `echo-expert-pro.html#${encodeURIComponent(key)}`,
          evidenceStatus: "Verified",
          reference: "KnockoutNotes Echo Expert Pro",
          lastReviewed: "",
          echoRecord: val,
          snippet: stripHtml(text).slice(0, 900),
          searchBlob: norm(`${key} ${label} ${text}`)
        });
      });

      if (root.KN_ECHO_DATA.LUNG_DATA) {
        const ld = root.KN_ECHO_DATA.LUNG_DATA;
        docs.push({
          id: "echo-lung",
          rawId: "lung-pocus",
          title: "Lung POCUS & BLUE Protocol",
          shortTitle: "Lung POCUS",
          category: "POCUS",
          group: "POCUS",
          type: "echo",
          route: "echo-expert-pro.html#lung",
          evidenceStatus: "Verified",
          reference: "Echo Expert Pro Lung Ultrasound",
          lastReviewed: "",
          echoRecord: ld,
          snippet: stripHtml(JSON.stringify(ld)).slice(0, 700),
          searchBlob: norm("lung pocus blue protocol b lines pneumothorax effusion consolidation")
        });
      }

      if (root.KN_ECHO_DATA.DIAPHRAGM_DATA) {
        const dd = root.KN_ECHO_DATA.DIAPHRAGM_DATA;
        docs.push({
          id: "echo-diaphragm",
          rawId: "diaphragm-pocus",
          title: "Diaphragm Ultrasound & Weaning",
          shortTitle: "Diaphragm POCUS",
          category: "POCUS",
          group: "POCUS",
          type: "echo",
          route: "echo-expert-pro.html#diaphragm",
          evidenceStatus: "Verified",
          reference: "Echo Expert Pro Diaphragm Ultrasound",
          lastReviewed: "",
          echoRecord: dd,
          snippet: stripHtml(JSON.stringify(dd)).slice(0, 700),
          searchBlob: norm("diaphragm ultrasound excursion thickening fraction weaning")
        });
      }

      (root.KN_ECHO_DATA.CASE_LIBRARY || []).forEach(c => {
        docs.push({
          id: `echo-case:${c.id || c.title}`,
          rawId: c.id,
          title: c.title || "Echo Case",
          shortTitle: c.title || "Echo Case",
          category: "Cases",
          group: "Cases",
          type: "echo_case",
          route: "echo-expert-pro.html#cases",
          evidenceStatus: "Verified",
          reference: "Echo Expert Pro Case Library",
          lastReviewed: "",
          snippet: stripHtml(`${c.presentation || ""} ${c.findings || ""} ${c.pearl || ""}`).slice(0, 700),
          searchBlob: norm(`${c.title} ${c.presentation || ""} ${c.findings || ""}`)
        });
      });
    }

    if (root.KN_GUIDELINES_ENGINE) {
      (root.KN_GUIDELINES_ENGINE.GUIDELINES || []).forEach(g => {
        docs.push({
          id: `guideline:${g.id}`,
          rawId: g.id,
          title: `${g.title} (${g.year || ""})`.trim(),
          shortTitle: g.title,
          category: "Guidelines",
          group: "Guidelines",
          type: "guideline",
          route: `critical-care.html#${encodeURIComponent(g.id)}`,
          evidenceStatus: normalizeEvidenceStatus(g.status || "Verified"),
          reference: `${g.organization || g.society || ""} ${g.year || ""}`.trim(),
          externalUrl: g.url || "",
          lastReviewed: g.year ? String(g.year) : "",
          guidelineRecord: g,
          snippet: stripHtml(`${g.summary || ""} ${(g.keyPoints || []).join("; ")}`).slice(0, 900),
          searchBlob: norm(`${g.title} ${g.organization || g.society || ""} ${g.specialty || ""} ${g.summary || ""} ${(g.keyPoints || []).join(" ")}`)
        });
      });
      (root.KN_GUIDELINES_ENGINE.PROTOCOLS || []).forEach(p => {
        docs.push({
          id: `protocol:${p.id}`,
          rawId: p.id,
          title: p.title,
          shortTitle: p.title,
          category: "Guidelines",
          group: "Guidelines",
          type: "protocol",
          route: `critical-care.html#${encodeURIComponent(p.id)}`,
          evidenceStatus: normalizeEvidenceStatus(p.status || "Verified"),
          reference: p.source || "KnockoutNotes ICU Protocols",
          lastReviewed: "",
          snippet: stripHtml(`${p.summary || ""} ${(p.steps || []).join(" -> ")}`).slice(0, 800),
          searchBlob: norm(`${p.title} ${p.summary || ""} ${(p.steps || []).join(" ")}`)
        });
      });
    }

    CALCULATOR_CATALOG.forEach(c => {
      docs.push({
        id: `calc:${c.id}`,
        rawId: c.id,
        title: c.title,
        shortTitle: c.title,
        category: "Calculators",
        group: "Calculators",
        type: "calculator",
        route: c.route,
        evidenceStatus: "Verified",
        reference: "KnockoutNotes Deterministic Calculator Engine",
        lastReviewed: "",
        calcRecord: c,
        snippet: `Formula: ${c.formula}. Units: ${c.units}. Assumptions: ${c.assumptions}. Limitations: ${c.limitations}.`,
        searchBlob: norm(`${c.title} ${c.keywords || ""}`)
      });
    });

    // PYQs & MCQs (if fetched or preloaded)
    const allQ = [..._extraPyqs, ..._extraMcqs];
    allQ.slice(0, 350).forEach((q, idx) => {
      if (!q || !q.question) return;
      const qTitle = stripHtml(q.question).slice(0, 95);
      docs.push({
        id: `pyq:${q.id || idx}`,
        rawId: q.id || `q${idx}`,
        title: qTitle,
        shortTitle: q.topic ? `${q.topic} (PYQ/MCQ)` : qTitle,
        category: "PYQs/MCQs",
        group: "PYQs/MCQs",
        type: "pyq",
        route: "study.html?view=pyq",
        evidenceStatus: normalizeEvidenceStatus(q.evidenceStatus || "Verified"),
        reference: q.exam || q.source || "KnockoutNotes Question Bank",
        lastReviewed: q.year ? String(q.year) : "",
        pyqRecord: q,
        snippet: stripHtml(`${q.question} Answer: ${q.answer || ""} ${q.explanation || ""}`).slice(0, 700),
        searchBlob: norm(`${q.topic || ""} ${q.exam || ""} ${q.question} ${q.explanation || ""}`)
      });
    });

    // Code Room 2.0 Scenarios
    if (root.KN_CODE_ROOM_2_DATA && Array.isArray(root.KN_CODE_ROOM_2_DATA.SCENARIOS)) {
      root.KN_CODE_ROOM_2_DATA.SCENARIOS.forEach(sc => {
        docs.push({
          id: `coderoom:${sc.id || sc.title}`,
          rawId: sc.id || sc.title,
          title: sc.title || "Resuscitation Scenario",
          shortTitle: sc.title || "Resuscitation",
          category: "Cases",
          group: "Cases",
          type: "coderoom",
          route: "resuscitation-chamber.html",
          evidenceStatus: "Verified",
          reference: "Code Room 2.0 ACLS/PALS",
          lastReviewed: "",
          snippet: stripHtml(`${sc.summary || ""} ${sc.initialRhythm || ""}`).slice(0, 500),
          searchBlob: norm(`${sc.title || ""} ${sc.summary || ""} ${sc.initialRhythm || ""} acls pals code`)
        });
      });
    }

    _cachedDocs = docs;
    return docs;
  }

  function expandQueryTokens(query, classification) {
    const baseTokens = classification.topicTokens.length
      ? classification.topicTokens
      : norm(query).split(/\s+/).filter(t => t.length >= 2);
    const expanded = new Set(baseTokens);

    baseTokens.forEach(tok => {
      if (MED_SYNONYMS[tok]) {
        MED_SYNONYMS[tok].forEach(syn => {
          norm(syn).split(/\s+/).forEach(st => {
            if (st.length >= 2 && !STOPWORDS.has(st)) expanded.add(st);
          });
        });
      }
    });

    return { cleanTopic: baseTokens.join(" "), baseTokens, expandedTokens: Array.from(expanded) };
  }

  function scoreDocument(doc, { cleanTopic, baseTokens, expandedTokens, classification, relaxed = false }) {
    // Intent-aware calculator gating in strict mode
    if (!relaxed && doc.type === "calculator" && classification.intent !== "calculator" && classification.intent !== "drug_dosing") {
      const calcTitleNorm = norm(doc.title + " " + (doc.calcRecord?.keywords || ""));
      const directCalcHit = baseTokens.some(tok => tok.length >= 3 && calcTitleNorm.includes(tok));
      if (!directCalcHit) return 0;
    }

    let score = 0;
    const titleNorm = norm(doc.title);
    const idNorm = norm(doc.rawId);

    if (cleanTopic.length >= 3 && titleNorm.includes(cleanTopic)) score += 75;
    if (cleanTopic.length >= 3 && doc.searchBlob.includes(cleanTopic)) score += 45;
    for (let i = 0; i < baseTokens.length - 1; i++) {
      const bigram = `${baseTokens[i]} ${baseTokens[i + 1]}`;
      if (bigram.length >= 6) {
        if (titleNorm.includes(bigram)) score += 30;
        else if (doc.searchBlob.includes(bigram)) score += 20;
      }
    }

    let directTokenHits = 0;
    for (const tok of baseTokens) {
      if (titleNorm.includes(tok) || idNorm.includes(tok)) {
        score += 32;
        directTokenHits++;
      } else if (doc.searchBlob.includes(tok)) {
        score += 12;
        directTokenHits++;
      } else if (tok.length >= 4) {
        const titleWords = titleNorm.split(/\s+/);
        if (titleWords.some(w => editDistance(tok, w) <= (tok.length >= 6 ? 2 : 1))) {
          score += 18;
          directTokenHits++;
        } else if (relaxed) {
          const blobWords = doc.searchBlob.split(/\s+/).slice(0, 80);
          if (blobWords.some(w => w.length >= 4 && editDistance(tok, w) <= 1)) {
            score += 10;
            directTokenHits++;
          }
        }
      }
    }

    for (const exp of expandedTokens) {
      if (!baseTokens.includes(exp)) {
        if (titleNorm.includes(exp)) score += 18;
        else if (doc.searchBlob.includes(exp)) score += 7;
      }
    }

    const minScore = relaxed ? 10 : 24;
    if (score < minScore) return 0;
    if (!relaxed && baseTokens.length > 0 && directTokenHits === 0 && score < 28) return 0;

    if ((classification.intent === "drug_info" || classification.intent === "drug_dosing") && doc.type === "drug") score += 18;
    if (classification.intent === "calculator" && doc.type === "calculator") score += 24;
    if (classification.intent === "echo_pocus" && doc.type === "echo") score += 22;
    if (classification.intent === "guideline_summary" && (doc.type === "guideline" || doc.type === "protocol")) score += 20;
    if (classification.intent === "management_plan" && doc.type === "topic") score += 14;
    if (classification.intent === "exam_pyq" && doc.type === "pyq") score += 18;

    return score;
  }

  /**
   * Layered Search with Multi-Stage Fallback:
   *  Stage 1: Strict ranked retrieval (with category filter & intent gating)
   *  Stage 2: Fallback without category filter & relaxed synonym/fuzzy threshold
   */
  function retrieveKnowledge(query, options = {}) {
    const docs = buildKnowledgeIndex();
    const classification = classifyClinicalQuery(query, options.mode);
    const tokens = expandQueryTokens(query, classification);
    const categoryFilter = options.categoryFilter || "all";

    const runPass = (useFilter, relaxed) => {
      const scored = [];
      for (const doc of docs) {
        if (useFilter && categoryFilter !== "all" && doc.type !== categoryFilter) continue;
        const score = scoreDocument(doc, { ...tokens, classification, relaxed });
        if (score > 0) scored.push({ ...doc, score, validRoute: validateRoute(doc.route) });
      }
      scored.sort((a, b) => b.score - a.score);
      const maxScore = scored.length ? scored[0].score : 0;
      const minThreshold = relaxed ? 10 : Math.max(24, Math.round(maxScore * 0.5));
      return scored.filter(item => item.score >= minThreshold);
    };

    let fallbackUsed = null;
    let filtered = runPass(true, false);

    if (!filtered.length) {
      filtered = runPass(false, true);
      if (filtered.length) fallbackUsed = "synonym_fuzzy_relaxed";
    }

    const seenTitles = new Set();
    const deduped = [];
    for (const item of filtered) {
      const k = norm(item.title);
      if (seenTitles.has(k)) continue;
      seenTitles.add(k);
      deduped.push(item);
    }

    const top = deduped.slice(0, options.limit || 6);
    const grouped = {};
    top.forEach(item => {
      const g = item.group || "Notes";
      if (!grouped[g]) grouped[g] = [];
      grouped[g].push(item);
    });

    return {
      query,
      classification,
      intent: classification.intent,
      totalIndexed: docs.length,
      fallbackUsed,
      results: top,
      grouped,
      hasOutdated: top.some(r => r.evidenceStatus === "Outdated"),
      hasUnreviewed: top.some(r => r.evidenceStatus === "Unreviewed" || r.evidenceStatus === "Pending review")
    };
  }

  const VERIFIED_EXTERNAL_REFERENCES = [
    { match: /\b(ckd|chronic kidney|renal transplant|esrd|kdigo)\b/i, citation: "KDIGO CKD Work Group. Clinical Practice Guideline for Chronic Kidney Disease. Kidney Int, 2024.", url: "https://kdigo.org/guidelines/ckd-evaluation-and-management/", year: 2024 },
    { match: /\b(hyperkalaemia|hyperkalemia|potassium)\b/i, citation: "Clase CM et al. Potassium homeostasis and management of dyskalemia in kidney diseases (KDIGO). Kidney Int, 2020.", url: "https://doi.org/10.1016/j.kint.2019.09.018", year: 2020 },
    { match: /\b(prone|proseva|ards)\b/i, citation: "Guérin C et al. Prone Positioning in Severe ARDS (PROSEVA). NEJM, 2013.", url: "https://doi.org/10.1056/NEJMoa1214103", year: 2013 },
    { match: /\b(ards|berlin|global definition|matthay)\b/i, citation: "Matthay MA et al. A New Global Definition of ARDS. AJRCCM, 2024.", url: "https://doi.org/10.1164/rccm.202303-0558WS", year: 2024 },
    { match: /\b(ards|esicm|ventilation|peep)\b/i, citation: "Grasselli G et al. ESICM Guidelines on ARDS. Intensive Care Med, 2023.", url: "https://doi.org/10.1007/s00134-023-07050-7", year: 2023 },
    { match: /\b(mechanical power|gattinoni|driving pressure)\b/i, citation: "Gattinoni L et al. Ventilator-related causes of lung injury: the mechanical power. Intensive Care Med, 2016.", url: "https://doi.org/10.1007/s00134-016-4505-2", year: 2016 },
    { match: /\b(sepsis|septic shock|norepinephrine|ssc)\b/i, citation: "Evans L et al. Surviving Sepsis Campaign Guidelines 2021. Intensive Care Med, 2021.", url: "https://doi.org/10.1007/s00134-021-06506-y", year: 2021 },
    { match: /\b(vasopressin|vasst|septic shock)\b/i, citation: "Russell JA et al. Vasopressin vs Norepinephrine in Septic Shock (VASST). NEJM, 2008.", url: "https://doi.org/10.1056/NEJMoa067373", year: 2008 },
    { match: /\b(abg|anion gap|winters|metabolic acidosis)\b/i, citation: "Kraut JA, Madias NE. Serum Anion Gap: Its Uses and Limitations. CJASN, 2007.", url: "https://doi.org/10.2215/CJN.03020906", year: 2007 },
    { match: /\b(echo|plax|psax|a4c|lvef|tapse|lvot|vti)\b/i, citation: "Lang RM et al. Cardiac Chamber Quantification by Echocardiography in Adults (ASE/EACVI). JASE, 2015.", url: "https://doi.org/10.1016/j.echo.2014.10.003", year: 2015 },
    { match: /\b(vexus|venous excess)\b/i, citation: "Beaubien-Souligny W et al. Quantifying systemic congestion with POCUS (VExUS). Ultrasound J, 2020.", url: "https://doi.org/10.1186/s13089-020-00163-w", year: 2020 },
    { match: /\b(airway|das|intubation|fona|cico)\b/i, citation: "Frerk C et al. Difficult Airway Society 2015 guidelines for unanticipated difficult intubation. BJA, 2015.", url: "https://doi.org/10.1093/bja/aev371", year: 2015 }
  ];

  function extractExternalReferences(query, internalResults) {
    const seen = new Set();
    const ext = [];
    const combinedText = `${query || ""} ${(internalResults || []).slice(0, 2).map(r => r.title).join(" ")}`;

    (internalResults || []).forEach(r => {
      if (r.type === "guideline" && r.externalUrl && /^https?:\/\//i.test(r.externalUrl)) {
        const key = norm(r.externalUrl);
        if (!seen.has(key)) {
          seen.add(key);
          ext.push({ citation: `${r.reference || "Guideline"} — ${r.shortTitle || r.title}.`, url: r.externalUrl, year: r.lastReviewed || "" });
        }
      }
    });

    VERIFIED_EXTERNAL_REFERENCES.forEach(ref => {
      if (ref.match.test(combinedText)) {
        const key = norm(ref.url);
        if (!seen.has(key)) {
          seen.add(key);
          ext.push({ citation: ref.citation, url: ref.url, year: ref.year || "" });
        }
      }
    });

    return ext;
  }

  function validateInternalResources(results) {
    const seen = new Set();
    return (results || []).filter(r => {
      if (!r || !r.title || !r.validRoute) return false;
      const key = norm(r.route) + "|" + norm(r.title);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(r => ({
      title: r.shortTitle || r.title,
      fullTitle: r.title,
      category: r.category,
      group: r.group || r.category,
      type: r.type,
      route: r.route,
      evidenceStatus: normalizeEvidenceStatus(r.evidenceStatus)
    }));
  }

  function validateCitations(citations, retrievedResults) {
    const retrievedById = new Map((retrievedResults || []).map(r => [r.title, r]));
    return (citations || []).filter(c => c && c.title && (retrievedById.has(c.title) || retrievedById.has(c.fullTitle))).map(c => ({
      ...c,
      evidenceStatus: normalizeEvidenceStatus(c.evidenceStatus),
      route: c.route && validateRoute(c.route) ? c.route : null
    }));
  }

  function extractSectionBullets(sections, headingRegex, maxBullets = 3, matchBody = false) {
    if (!Array.isArray(sections)) return [];
    const bullets = [];
    for (const s of sections) {
      const h = String(s.h || s.title || "");
      const bText = stripHtml(s.b || s.body || "");
      if (headingRegex && !headingRegex.test(h) && !(matchBody && headingRegex.test(bText))) continue;
      const rawLines = bText.split(/[•\n]|(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length > 15);
      const preferred = (matchBody && headingRegex && !headingRegex.test(h))
        ? rawLines.filter(l => headingRegex.test(l))
        : rawLines;
      for (const rawLine of (preferred.length ? preferred : rawLines)) {
        const line = rawLine.replace(/^[-•–]\s*/, "").trim();
        if (line.length > 15) bullets.push(line.slice(0, 175) + (line.length > 175 ? "…" : ""));
        if (bullets.length >= maxBullets) return bullets;
      }
    }
    return bullets;
  }

  /**
   * Phase 5: Intelligent Planning Generator (Study Plan, Research Plan, Checklist)
   */
  function generatePlanResponse(query, classification, results) {
    const q = norm(query);
    const lines = [];

    if (classification.intent === "study_plan") {
      const daysMatch = q.match(/\b(7|14|30|60)\b/);
      const days = daysMatch ? parseInt(daysMatch[1], 10) : 30;
      const exam = /\bneet\b/.test(q) ? "NEET SS" : (/\bini\b/.test(q) ? "INI SS" : "Postgraduate Exam");
      const subject = /\bcritical care|icu\b/.test(q) ? "Critical Care" : "Anaesthesiology & Critical Care";
      const allTopics = (root.KN_STUDY && Array.isArray(root.KN_STUDY.topics)) ? root.KN_STUDY.topics : [];
      const matchingTopics = results.filter(r => r.type === "topic").map(r => r.shortTitle);
      const sampleTopics = matchingTopics.length ? matchingTopics.slice(0, 4) : allTopics.slice(0, 4).map(t => t.short || t.name);

      lines.push(`**Objective:** ${days}-Day ${exam} ${subject} Structured Study Plan`);
      lines.push("");
      lines.push("**Timeline & Weekly Milestones**");
      if (days <= 14) {
        lines.push(`- **Days 1–${Math.ceil(days * 0.6)}:** Core high-yield topics (${sampleTopics.join(", ") || "Respiratory, Haemodynamics, Sepsis, Renal"}) + 40 PYQs/day.`);
        lines.push(`- **Days ${Math.ceil(days * 0.6) + 1}–${days}:** Timed mock blocks, weak-topic revision, and drug/calculator drills.`);
      } else {
        const w1 = Math.round(days * 0.35);
        const w2 = Math.round(days * 0.7);
        lines.push(`- **Phase 1 (Days 1–${w1}):** Foundation mastery — ${sampleTopics.slice(0, 2).join(", ") || "Ventilation & Shock"} + Drug Monographs + 30 MCQs/day.`);
        lines.push(`- **Phase 2 (Days ${w1 + 1}–${w2}):** Subspecialty & POCUS — Echo Expert Pro, ABG/Acid-Base, Guidelines + 50 PYQs/day.`);
        lines.push(`- **Phase 3 (Days ${w2 + 1}–${days}):** Spaced-repetition consolidation, full-length timed mocks, and error-log remediation.`);
      }
      lines.push("");
      lines.push("**Daily Target:** 2 core topics + 1 drug/calculator drill + 30–50 PYQs with explanation review.");
      lines.push("*Note: Tell me your weak topics or daily hours to customise this schedule.*");
      return lines.join("\n");
    }

    if (classification.intent === "research_plan") {
      lines.push(`**Objective:** Structured Research Protocol Outline (${classification.topic || "Clinical Study"})`);
      lines.push("");
      lines.push("**Steps & Deliverables**");
      lines.push("- **1. PICO Formulation:** Define Population (ICU/perioperative cohort), Intervention, Comparator, and Primary/Secondary Outcomes (e.g., 28-day mortality, ventilator-free days).");
      lines.push("- **2. Study Design & Eligibility:** Select RCT, prospective cohort, or observational design with explicit inclusion/exclusion criteria.");
      lines.push("- **3. Sample Size & Statistical Plan:** Specify α (0.05), power (80–90%), expected effect size, and primary test (chi-square/Cox/linear mixed model).");
      lines.push("- **4. Ethics & Registry:** Institutional Ethics Committee (IEC) approval, informed consent, and CTRI/ClinicalTrials.gov registration prior to enrolment.");
      lines.push("*Educational planning template only — confirm formal sample size and biostatistics with an institutional statistician.*");
      return lines.join("\n");
    }

    // Checklist / Protocol
    lines.push(`**Checklist: ${results[0]?.shortTitle || classification.topic}**`);
    const bullets = results[0]?.sections ? extractSectionBullets(results[0].sections, null, 5) : [];
    if (bullets.length) {
      bullets.forEach((b, i) => lines.push(`- [ ] **Step ${i + 1}:** ${b}`));
    } else {
      lines.push("- [ ] **Pre-procedure:** Verify patient identity, airway/haemodynamic backup, monitors, and emergency drugs.");
      lines.push("- [ ] **Execution:** Follow Plan A → Plan B/C → Plan D escalation without delay; confirm end-points objectively.");
      lines.push("- [ ] **Post-procedure:** Document complications, handover plan, and monitoring targets.");
    }
    return lines.join("\n");
  }

  /**
   * Intent-Structured Local Knowledge Synthesis
   */
  function synthesizeLocalResponse({ query, mode = "tutor", level = "postgraduate", detail = "quick", retrieval, pageContext }) {
    const results = (retrieval && retrieval.results) || [];
    const classification = (retrieval && retrieval.classification) || classifyClinicalQuery(query, mode);
    const intent = classification.intent;
    const lines = [];

    if (intent === "case_sim" || mode === "night_duty") {
      lines.push("**Simulated Night Duty Case:** 58M (70 kg), ICU Day 2 post-laparotomy develops SpO₂ 84% (FiO₂ 0.60), RR 30/min, BP 88/52 mmHg, HR 118 bpm, Temp 38.6°C.");
      lines.push("");
      lines.push("**Your next step:**");
      lines.push("- Immediate ABCDE assessment and bedside tests (ABG, POCUS/Echo, CXR, lactate)?");
      lines.push("- Leading differential diagnosis?");
    } else if (intent === "study_plan" || intent === "research_plan" || intent === "checklist") {
      lines.push(generatePlanResponse(query, classification, results));
    } else if (!results.length) {
      lines.push(`No matching verified entry was found in the local index (${retrieval?.totalIndexed || 0} indexed items) for **"${query}"**.`);
      lines.push("- Try a broader clinical term (e.g., *CKD anaesthesia*, *ARDS*, *norepinephrine*, *TAPSE*, *VExUS*) or ask me to build a study/research plan.");
    } else {
      const primary = results[0];

      if (intent === "management_plan" && primary.sections && primary.sections.length) {
        const preop = extractSectionBullets(primary.sections, /preop|definition|staging|dialysis|assessment|optimis|electrolyte|anemia|coagul/i, 3);
        const intraop = extractSectionBullets(primary.sections, /intraop|induction|volatile|relaxant|fluid|monitoring|hemodynamic|regional|neuraxial/i, 3);
        const postop = extractSectionBullets(primary.sections, /postop|analgesia|pain|recovery|disposition|monitoring/i, 2);

        if (preop.length) {
          lines.push("**Preoperative assessment & optimisation**");
          preop.forEach(b => lines.push(`- ${b}`));
        }
        if (intraop.length) {
          lines.push("");
          lines.push("**Intraoperative management**");
          intraop.forEach(b => lines.push(`- ${b}`));
        }
        if (postop.length) {
          lines.push("");
          lines.push("**Postoperative & safety considerations**");
          postop.forEach(b => lines.push(`- ${b}`));
        }
        if (!preop.length && !intraop.length) {
          extractSectionBullets(primary.sections, null, 5).forEach(b => lines.push(`- ${b}`));
        }
      } else if ((intent === "drug_info" || intent === "drug_dosing") && primary.drugRecord) {
        const d = primary.drugRecord;
        lines.push(`**${primary.title}**`);
        if (d.overview) lines.push(stripHtml(d.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(" "));
        if (d.dosage) {
          lines.push("");
          lines.push("**Dose, route & preparation**");
          lines.push(`- ${stripHtml(d.dosage).slice(0, 260)}`);
        }
        if (d.complications) {
          lines.push("");
          lines.push("**Contraindications, adverse effects & monitoring**");
          lines.push(`- ${stripHtml(d.complications).slice(0, 240)}`);
        }
        if (/\b(calculate|rate|ml\/hr)\b/i.test(query)) {
          lines.push("- *Missing patient variables:* Provide weight (kg), target dose (mcg/kg/min or units/min), and syringe concentration to compute mL/hr.");
        }
      } else if (intent === "comparison" && results.length >= 2) {
        lines.push(`**Comparison: ${results[0].shortTitle} vs ${results[1].shortTitle}**`);
        lines.push("");
        results.slice(0, 2).forEach(r => {
          const sum = stripHtml(r.snippet).split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
          lines.push(`- **${r.shortTitle}:** ${sum.slice(0, 220)}`);
        });
      } else if (intent === "calculator" && (primary.calcRecord || results.some(r => r.calcRecord))) {
        const c = primary.calcRecord || results.find(r => r.calcRecord).calcRecord;
        lines.push(`**${c.title}**`);
        lines.push(`- **Formula:** \`${c.formula}\``);
        lines.push(`- **Units:** ${c.units}`);
        lines.push(`- **Assumptions & limitations:** ${c.assumptions} ${c.limitations}`);
        lines.push(`- *Required inputs:* Provide patient weight (kg), target dose, and concentration to compute exact values.`);
      } else if (intent === "echo_pocus" && primary.echoRecord) {
        const e = primary.echoRecord;
        lines.push(`**${primary.title}**`);
        if (e.purpose || e.anatomy) lines.push(`- **Overview:** ${stripHtml(e.purpose || e.anatomy).slice(0, 220)}`);
        if (e.acquisition || e.probePosition) lines.push(`- **Acquisition:** ${stripHtml(e.acquisition || e.probePosition).slice(0, 200)}`);
        if (e.thresholds || e.measurements || e.grading) lines.push(`- **Thresholds / Grading:** ${stripHtml(e.thresholds || e.measurements || e.grading).slice(0, 240)}`);
        if (e.pitfalls || e.errors) lines.push(`- **Limitations & pitfalls:** ${stripHtml(e.pitfalls || e.errors).slice(0, 200)}`);
      } else if (intent === "guideline_summary" && primary.guidelineRecord) {
        const g = primary.guidelineRecord;
        lines.push(`**${g.title} (${g.year || ""})**`);
        if (g.summary) lines.push(stripHtml(g.summary));
        if (Array.isArray(g.keyPoints) && g.keyPoints.length) {
          lines.push("");
          lines.push("**Key recommendations**");
          g.keyPoints.slice(0, detail === "detailed" ? 6 : 4).forEach(kp => lines.push(`- ${stripHtml(kp)}`));
        }
      } else if (intent === "exam_pyq") {
        lines.push(`**High-Yield Exam Summary: ${primary.shortTitle}**`);
        const bullets = primary.sections ? extractSectionBullets(primary.sections, null, 4) : [primary.snippet.slice(0, 280)];
        bullets.forEach(b => lines.push(`- ${b}`));
      } else {
        const topicRx = classification.topicTokens.length
          ? new RegExp(classification.topicTokens.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i")
          : null;
        const topicBullets = (primary.sections && topicRx)
          ? extractSectionBullets(primary.sections, topicRx, detail === "detailed" ? 5 : 3, true)
          : [];
        if (topicBullets.length) {
          lines.push(`**${primary.shortTitle}**`);
          topicBullets.forEach(b => lines.push(`- ${b}`));
        } else {
          const sentences = stripHtml(primary.snippet).split(/(?<=[.!?])\s+/).filter(Boolean);
          lines.push(sentences.slice(0, detail === "detailed" ? 5 : 3).join(" ").slice(0, detail === "detailed" ? 700 : 380));
          if (primary.sections && primary.sections.length > 1) {
            const extra = extractSectionBullets(primary.sections.slice(1), null, detail === "detailed" ? 5 : 3);
            if (extra.length) {
              lines.push("");
              extra.forEach(b => lines.push(`- ${b}`));
            }
          }
        }
      }

      if (retrieval.hasOutdated) {
        lines.push("");
        lines.push("⚠️ *Note: A retrieved local source is marked outdated; verify against current society guidelines.*");
      }
    }

    const internalResources = validateInternalResources(results).slice(0, 5);
    const externalReferences = extractExternalReferences(query, results);

    return {
      content: lines.join("\n"),
      classification,
      internalResources,
      externalReferences,
      citations: internalResources,
      sourceDetails: results.map(r => ({
        title: r.title,
        category: r.category,
        evidenceStatus: r.evidenceStatus,
        score: r.score,
        route: r.route
      }))
    };
  }

  function extractPageContext() {
    const path = (root.location && root.location.pathname) || "/";
    const search = (root.location && root.location.search) || "";
    const hash = (root.location && root.location.hash) || "";
    const params = new URLSearchParams(search);
    const pageType = (document.body && document.body.dataset && document.body.dataset.contentPage) || "general";
    const itemSlug = params.get("item") || params.get("topic") || "";
    const catSlug = params.get("cat") || "";

    let title = document.title || "KnockoutNotes";
    let type = pageType;
    let summary = "";
    let suggestedPrompts = [];

    if (itemSlug && root.KN_STUDY) {
      const drug = (root.KN_STUDY.drugs || []).find(d => d && d.id === itemSlug);
      const topic = (root.KN_STUDY.topics || []).find(t => t && t.id === itemSlug);
      if (drug) {
        title = drug.name || drug.title || itemSlug;
        type = "drug_monograph";
        summary = stripHtml(drug.overview || "").slice(0, 260);
        suggestedPrompts = [
          `Summarise ${title} dosing & ICU pearls`,
          `Contraindications & adverse effects of ${title}`,
          `Compare ${title} with alternatives`
        ];
      } else if (topic) {
        title = topic.name || topic.title || itemSlug;
        type = "study_topic";
        summary = stripHtml((topic.sections && topic.sections[0] && (topic.sections[0].b || topic.sections[0].body)) || "").slice(0, 260);
        suggestedPrompts = [
          `Plan perioperative management for ${title}`,
          `High-yield exam pitfalls in ${title}`,
          `Summarise ${title}`
        ];
      }
    } else if (path.includes("calculators")) {
      type = "calculator";
      title = "Clinical Calculators";
      suggestedPrompts = [
        "Explain mechanical power in ventilation",
        "Calculate norepinephrine infusion rate",
        "Interpret an ABG with metabolic acidosis"
      ];
    } else if (path.includes("echo-expert-pro")) {
      type = "echo";
      title = "Echo Expert Pro";
      suggestedPrompts = [
        "Explain TAPSE and its limitations",
        "Explain VExUS grading",
        "Explain PLAX echo view"
      ];
    } else {
      suggestedPrompts = [
        "Plan CKD in anaesthesia",
        "Prepare a 30-day NEET SS Critical Care study plan",
        "Compare noradrenaline and vasopressin in septic shock"
      ];
    }

    return {
      title,
      type,
      route: `${path}${search}${hash}`.slice(0, 140),
      itemId: itemSlug || catSlug || "",
      summary,
      suggestedPrompts
    };
  }

  function getPlatformCatalogSummary() {
    const docs = buildKnowledgeIndex();
    const counts = {};
    const samples = {};
    docs.forEach(d => {
      const cat = d.category || "Other";
      counts[cat] = (counts[cat] || 0) + 1;
      if (!samples[cat]) samples[cat] = [];
      if (samples[cat].length < 5 && d.shortTitle) samples[cat].push(d.shortTitle);
    });
    return {
      totalIndexed: docs.length,
      modules: [
        "Study Mode (/study.html)",
        "Drug Monographs (/drugs.html)",
        "Clinical Calculators (/calculators.html)",
        "Critical Care & PYQs (/critical-care.html)",
        "Echo Expert Pro & POCUS (/echo-expert-pro.html)",
        "Guidelines & Protocols (/notes.html)",
        "Code Room 2.0 (/resuscitation-chamber.html)"
      ],
      counts,
      samples
    };
  }

  function runDeterministicCalculation(kind, inputs) {
    const adv = root.KN_ADV_CALC;
    if (kind === "pbw" && adv && typeof adv.computePBW === "function") return adv.computePBW(inputs);
    if (kind === "vasopressor" && adv && adv.VasopressorEngine && typeof adv.VasopressorEngine.computeForward === "function") {
      return adv.VasopressorEngine.computeForward(inputs);
    }
    return null;
  }

  root.KN_DR_KNOCKY_KNOWLEDGE = {
    ensureKnowledgeLoaded,
    resolveFollowUpQuery,
    classifyClinicalQuery,
    buildKnowledgeIndex,
    getPlatformCatalogSummary,
    retrieveKnowledge,
    extractPageContext,
    synthesizeLocalResponse,
    validateCitations,
    validateInternalResources,
    extractExternalReferences,
    runDeterministicCalculation,
    validateRoute,
    normalizeEvidenceStatus,
    CALCULATOR_CATALOG
  };
})(typeof window !== "undefined" ? window : globalThis);
