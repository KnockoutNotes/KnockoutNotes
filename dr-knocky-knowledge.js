/**
 * Dr. Knocky 2.0 — Clinical Answer Engine & Unified Knowledge Pipeline (dr-knocky-knowledge.js)
 *
 * 9-Stage Clinical Pipeline:
 *   1. Intent classification & clinical topic identification
 *   2. Query normalization & medical synonym/abbreviation expansion
 *   3. Multi-source knowledge indexing (KN_STUDY topics/drugs, KN_ECHO_DATA, KN_GUIDELINES_ENGINE, calculators)
 *   4. Strict relevance filtering (stopword removal, intent-aware calculator suppression, minimum score threshold)
 *   5. Intent-structured clinical answer generation (Local Knowledge Mode)
 *   6. Source verification & provenance tracking (optional View Source Details)
 *   7. Related internal resource pill matching (human-readable titles, valid routes only)
 *   8. Verified external reference extraction (never internal records, never fabricated DOIs)
 */
(function (root) {
  "use strict";

  const KNOWN_ROUTES = new Set([
    "index.html", "study.html", "drugs.html", "notes.html", "pearls.html", "viva.html",
    "critical-care.html", "calculators.html", "echo-expert-pro.html", "resuscitation-chamber.html",
    "regional-anaesthesia.html", "ventilator.html", "recent-updates.html", "resources.html",
    "workspace.html", "dr-knocky.html", "/dr-knocky"
  ]);

  // Generic words that must NOT drive false-positive calculator/topic matches
  const STOPWORDS = new Set([
    "a", "an", "the", "in", "on", "of", "for", "to", "with", "and", "or", "is", "are",
    "how", "what", "when", "why", "which", "who", "plan", "patient", "patients",
    "explain", "summarise", "summarize", "describe", "tell", "me", "about", "latest",
    "relevant", "answer", "question", "clinical", "management", "considerations",
    "anaesthesia", "anesthesia", "anaesthetic", "anesthetic", "perioperative", "icu"
  ]);

  const MED_SYNONYMS = {
    ckd: ["chronic kidney disease", "renal failure", "esrd", "renal transplant", "kdigo"],
    esrd: ["chronic kidney disease", "ckd", "renal failure", "hemodialysis"],
    hyperkalaemia: ["hyperkalemia", "potassium", "ecg hyperkalemia"],
    hyperkalemia: ["hyperkalaemia", "potassium", "ecg hyperkalemia"],
    ards: ["acute respiratory distress syndrome", "lung protective", "prone", "peep"],
    aki: ["acute kidney injury", "kdigo", "crrt", "renal replacement"],
    last: ["local anaesthetic systemic toxicity", "lipid emulsion", "intralipid"],
    fona: ["cricothyroidotomy", "front of neck airway", "cico"],
    adrenaline: ["epinephrine"],
    epinephrine: ["adrenaline"],
    noradrenaline: ["norepinephrine", "levophed"],
    norepinephrine: ["noradrenaline", "levophed"],
    lignocaine: ["lidocaine", "xylocaine"],
    lidocaine: ["lignocaine", "xylocaine"],
    suxamethonium: ["succinylcholine", "scoline"],
    succinylcholine: ["suxamethonium", "scoline"],
    ssc: ["surviving sepsis campaign", "sepsis", "septic shock"],
    abg: ["arterial blood gas", "metabolic acidosis", "anion gap", "winters"],
    plax: ["parasternal long axis", "echocardiography"],
    psax: ["parasternal short axis", "echocardiography"],
    a4c: ["apical 4 chamber", "apical four chamber", "tapse", "lvef"],
    tapse: ["tricuspid annular plane systolic excursion", "right ventricular", "rv", "a4c"],
    vexus: ["venous excess ultrasound", "ivc", "hepatic vein", "portal vein", "renal vein"],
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
   * Stage 1: Clinical Intent Classification & Topic Identification
   */
  function classifyClinicalQuery(query, currentMode = "tutor") {
    const q = norm(query);
    let intent = "concept_explanation";
    let specialty = "Anaesthesiology & Critical Care";

    if (currentMode === "night_duty" || /\b(night duty|case simulation|simulate)\b/.test(q)) {
      intent = "case_sim";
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

    // Extract clean core topic terms (stripping stopwords)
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
   * Stage 3: Build unified, non-duplicating index from live KnockoutNotes globals.
   * Uses actual schema fields: KN_STUDY.topics uses t.name, t.short, t.tags, t.sections[{h,b}].
   */
  function buildKnowledgeIndex() {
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
          category: t.cat || "Study Note",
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
          category: "Drug Monograph",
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
          category: "Echo Expert Pro",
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
          category: "Echo Haemodynamics",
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

      (root.KN_ECHO_DATA.CASE_LIBRARY || []).forEach(c => {
        docs.push({
          id: `echo-case:${c.id || c.title}`,
          rawId: c.id,
          title: c.title || "Echo Case",
          shortTitle: c.title || "Echo Case",
          category: "Echo Case",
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
          category: "Guideline",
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
          category: "Clinical Protocol",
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
        category: c.category,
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

  /**
   * Stage 4: Relevance-filtered retrieval (suppresses unrelated calculators & low-score noise).
   */
  function retrieveKnowledge(query, options = {}) {
    const docs = buildKnowledgeIndex();
    const classification = classifyClinicalQuery(query, options.mode);
    const { cleanTopic, baseTokens, expandedTokens } = expandQueryTokens(query, classification);
    const categoryFilter = options.categoryFilter || "all";

    const scored = [];
    for (const doc of docs) {
      if (categoryFilter !== "all" && doc.type !== categoryFilter) continue;

      // Intent-aware calculator gating: only include calculators if intent is calculator/drug_dosing OR a core token matches calculator title/keywords directly
      if (doc.type === "calculator" && classification.intent !== "calculator" && classification.intent !== "drug_dosing") {
        const calcTitleNorm = norm(doc.title + " " + (doc.calcRecord?.keywords || ""));
        const directCalcHit = baseTokens.some(tok => tok.length >= 3 && calcTitleNorm.includes(tok));
        if (!directCalcHit) continue;
      }

      let score = 0;
      const titleNorm = norm(doc.title);
      const idNorm = norm(doc.rawId);

      if (cleanTopic.length >= 3 && titleNorm.includes(cleanTopic)) score += 75;
      if (cleanTopic.length >= 3 && doc.searchBlob.includes(cleanTopic)) score += 45;

      let directTokenHits = 0;
      for (const tok of baseTokens) {
        if (titleNorm.includes(tok) || idNorm.includes(tok)) {
          score += 32;
          directTokenHits++;
        } else if (doc.searchBlob.includes(tok)) {
          score += 12;
          directTokenHits++;
        } else if (tok.length >= 5) {
          const titleWords = titleNorm.split(/\s+/);
          if (titleWords.some(w => editDistance(tok, w) <= 1)) {
            score += 16;
            directTokenHits++;
          }
        }
      }

      for (const exp of expandedTokens) {
        if (!baseTokens.includes(exp)) {
          if (titleNorm.includes(exp)) score += 16;
          else if (doc.searchBlob.includes(exp)) score += 6;
        }
      }

      // Require at least 1 meaningful token or synonym hit
      if (score < 24 || (baseTokens.length > 0 && directTokenHits === 0 && score < 30)) continue;

      // Intent boosts
      if ((classification.intent === "drug_info" || classification.intent === "drug_dosing") && doc.type === "drug") score += 18;
      if (classification.intent === "calculator" && doc.type === "calculator") score += 24;
      if (classification.intent === "echo_pocus" && doc.type === "echo") score += 22;
      if (classification.intent === "guideline_summary" && (doc.type === "guideline" || doc.type === "protocol")) score += 20;
      if (classification.intent === "management_plan" && doc.type === "topic") score += 14;

      scored.push({
        ...doc,
        score,
        validRoute: validateRoute(doc.route)
      });
    }

    scored.sort((a, b) => b.score - a.score);
    const maxScore = scored.length ? scored[0].score : 0;
    const minThreshold = Math.max(24, Math.round(maxScore * 0.5));
    const filtered = scored.filter(item => item.score >= minThreshold);

    // Duplicate suppression by normalized title
    const seenTitles = new Set();
    const deduped = [];
    for (const item of filtered) {
      const k = norm(item.title);
      if (seenTitles.has(k)) continue;
      seenTitles.add(k);
      deduped.push(item);
    }

    const top = deduped.slice(0, options.limit || 6);
    const hasOutdated = top.some(r => r.evidenceStatus === "Outdated");
    const hasUnreviewed = top.some(r => r.evidenceStatus === "Unreviewed" || r.evidenceStatus === "Pending review");

    return {
      query,
      classification,
      intent: classification.intent,
      totalIndexed: docs.length,
      results: top,
      hasOutdated,
      hasUnreviewed
    };
  }

  /**
   * Verified External Authoritative References (Real DOIs & Official Society URLs only)
   */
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
    { match: /\b(vexus|venous excess)\b/i, citation: "Beaubien-Souligny W et al. Quantifying systemic congestion with POCUS (VExUS). Ultrasound J, 2020.", url: "https://doi.org/10.1186/s13089-020-00163-w", year: 2020 }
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

  /**
   * Helper: Extract concise bullets from a matched topic's sections by heading keywords.
   */
  function extractSectionBullets(sections, headingRegex, maxBullets = 3) {
    if (!Array.isArray(sections)) return [];
    const bullets = [];
    for (const s of sections) {
      const h = String(s.h || s.title || "");
      if (headingRegex && !headingRegex.test(h)) continue;
      const rawLines = stripHtml(s.b || s.body || "").split(/[•\n]|(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length > 15);
      for (const rawLine of rawLines) {
        const line = rawLine.replace(/^[-•–]\s*/, "").trim();
        if (line.length > 15) bullets.push(line.slice(0, 175) + (line.length > 175 ? "…" : ""));
        if (bullets.length >= maxBullets) return bullets;
      }
    }
    return bullets;
  }

  /**
   * Stage 5: Intent-Structured Local Knowledge Synthesis
   * Never dumps raw database records or combines unrelated calculators.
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
    } else if (!results.length) {
      lines.push(`No matching verified entry was found in the local KnockoutNotes index for **"${query}"**.`);
      if (pageContext && pageContext.title) {
        lines.push(`Try asking about a specific topic, drug, or echo view (e.g. *CKD anaesthesia*, *hyperkalaemia*, *mechanical power*, *TAPSE*, or *VExUS*).`);
      }
    } else {
      const primary = results[0];

      if (intent === "management_plan" && primary.sections && primary.sections.length) {
        // Structured perioperative / clinical management plan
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
          lines.push("- *Missing patient variables:* Provide weight (kg), target dose (mcg/kg/min or units/min), and syringe concentration (e.g., 4 mg/50 mL) to compute exact mL/hr via the Vasopressor Calculator.");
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
        // Concise direct answer from top matched source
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
        "Explain mechanical power in ventilation",
        "Compare norepinephrine and vasopressin in septic shock"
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

  function runDeterministicCalculation(kind, inputs) {
    const adv = root.KN_ADV_CALC;
    if (kind === "pbw" && adv && typeof adv.computePBW === "function") return adv.computePBW(inputs);
    if (kind === "vasopressor" && adv && adv.VasopressorEngine && typeof adv.VasopressorEngine.computeForward === "function") {
      return adv.VasopressorEngine.computeForward(inputs);
    }
    return null;
  }

  root.KN_DR_KNOCKY_KNOWLEDGE = {
    classifyClinicalQuery,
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
