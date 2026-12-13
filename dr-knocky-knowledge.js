/**
 * Dr. Knocky — Unified Medical Knowledge & Citation Engine (dr-knocky-knowledge.js)
 *
 * Reuses existing KnockoutNotes data sources without duplicating medical databases:
 *  - window.KN_STUDY (topics, drugs, categories)
 *  - window.KN_CONTENT_REGISTRY (evidence status normalization & domain crosslinks)
 *  - window.KN_ECHO_DATA (cardiac views, lung, haemodynamics, diaphragm, cases)
 *  - window.KN_GUIDELINES_ENGINE (guidelines & clinical protocols)
 *  - window.KN_ADV_CALC (deterministic vasopressor, TCI, PBW/ARDSNet, MABL engines)
 *  - Built-in static index of calculators, Code Room, Regional blocks, and PYQ topics
 */
(function (root) {
  "use strict";

  const KNOWN_ROUTES = new Set([
    "index.html", "study.html", "drugs.html", "notes.html", "pearls.html", "viva.html",
    "critical-care.html", "calculators.html", "echo-expert-pro.html", "resuscitation-chamber.html",
    "regional-anaesthesia.html", "ventilator.html", "recent-updates.html", "resources.html",
    "workspace.html", "dr-knocky.html", "/dr-knocky"
  ]);

  const MED_SYNONYMS = {
    ards: ["acute respiratory distress syndrome", "lung protective", "driving pressure", "mechanical power", "peep"],
    aki: ["acute kidney injury", "kdigo", "crrt", "renal replacement"],
    last: ["local anaesthetic systemic toxicity", "lipid emulsion", "intralipid", "bupivacaine toxicity"],
    fona: ["cricothyroidotomy", "front of neck airway", "cico", "difficult airway"],
    adrenaline: ["epinephrine"],
    epinephrine: ["adrenaline"],
    noradrenaline: ["norepinephrine", "levophed"],
    norepinephrine: ["noradrenaline", "levophed"],
    lignocaine: ["lidocaine", "xylocaine"],
    lidocaine: ["lignocaine", "xylocaine"],
    suxamethonium: ["succinylcholine", "scoline"],
    succinylcholine: ["suxamethonium", "scoline"],
    ssc: ["surviving sepsis campaign", "sepsis", "septic shock"],
    abg: ["arterial blood gas", "anion gap", "winters", "acid base"],
    plax: ["parasternal long axis", "echocardiography", "echo"],
    psax: ["parasternal short axis", "echocardiography", "echo"],
    a4c: ["apical 4 chamber", "apical four chamber", "tapse", "lvef"],
    vexus: ["venous excess ultrasound", "ivc", "hepatic vein", "portal vein"],
    rsi: ["rapid sequence induction", "cricoid", "rocuronium"],
    dka: ["diabetic ketoacidosis", "insulin", "ketones"]
  };

  const CALCULATOR_CATALOG = [
    { id: "vasopressor-titration", title: "Vasopressor & Inotrope Titration Engine", formula: "Rate (mL/hr) = (Dose [mcg/kg/min] × Weight [kg] × 60) / Concentration [mcg/mL]; Vasopressin uses units/min × 60 / (units/mL)", units: "mcg/kg/min, units/min, mL/hr", assumptions: "Steady-state infusion; verify syringe concentration (4mg/50mL vs 8mg/50mL).", limitations: "Educational reference only; verify institutional pump library.", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "pbw-ardsnet", title: "PBW & ARDSNet Tidal Volume / Mechanical Power Engine", formula: "PBW Male = 50 + 0.91 × (Ht_cm − 152.4); Female = 45.5 + 0.91 × (Ht_cm − 152.4); Vt = 4–8 mL/kg PBW; ΔP = Pplat − PEEP; MP = 0.098 × RR × Vt(L) × (Ppeak − 0.5 × ΔP)", units: "cm, kg, mL, cmH2O, J/min", assumptions: "Adult height-based PBW; static compliance requires zero-flow inspiratory hold.", limitations: "Not validated for extreme short stature or paediatric patients.", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "propofol-tci", title: "Propofol TCI (Marsh & Schnider PK Models)", formula: "3-compartment mammillary PK model (V1, V2, V3, k10, k12, k13, ke0)", units: "mcg/mL, mg/kg/hr", assumptions: "Marsh scales V1 to TBW; Schnider uses age, height, LBM (James formula).", limitations: "James LBM formula diverges at BMI > 42 (men) or > 35 (women).", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "mabl-calc", title: "Maximum Allowable Blood Loss (MABL)", formula: "MABL = EBV × (Hct_initial − Hct_target) / Hct_average", units: "mL, g/dL or %", assumptions: "Normovolaemic haemodilution maintained with crystalloid/colloid.", limitations: "Dynamic bleeding requires serial Hb/Hct checks.", route: "calculators.html#advCalcHub", category: "Calculator" },
    { id: "abg-analyzer", title: "ABG & Acid-Base Analyzer (Winter's, Anion Gap, Delta-Delta)", formula: "AG = Na − (Cl + HCO3); Corrected AG = AG + 2.5 × (4.0 − Albumin); Expected PaCO2 = 1.5 × HCO3 + 8 ± 2", units: "mEq/L, mmHg, g/dL", assumptions: "Normal albumin 4.0 g/dL.", limitations: "Interpret alongside clinical history and lactate.", route: "calculators.html", category: "Calculator" },
    { id: "cockcroft-gault", title: "Cockcroft-Gault Creatinine Clearance", formula: "CrCl = [(140 − Age) × Weight] / (72 × SCr) × (0.85 if Female)", units: "mL/min, mg/dL", assumptions: "Steady-state serum creatinine.", limitations: "Inaccurate in AKI, extremes of muscle mass, or pregnancy.", route: "calculators.html#calcCockcroft", category: "Calculator" },
    { id: "echo-calc", title: "Echo Haemodynamic & VTI Stroke Volume Calculator", formula: "SV = π × (LVOTd / 2)² × LVOT VTI; CO = SV × HR", units: "cm, mL, L/min", assumptions: "Circular LVOT; laminar flow; Doppler beam aligned < 20°.", limitations: "Invalid in moderate-severe aortic regurgitation or SAM.", route: "echo-expert-pro.html", category: "Echo Calculator" }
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
   * Build unified, non-duplicating index from live KnockoutNotes globals.
   */
  function buildKnowledgeIndex() {
    const docs = [];

    // 1. KN_STUDY topics & drugs
    if (root.KN_STUDY) {
      (root.KN_STUDY.topics || []).forEach(t => {
        if (!t) return;
        const bodyText = Array.isArray(t.sections)
          ? t.sections.map(s => `${s.h || s.title || ""}: ${stripHtml(s.b || s.body || "")}`).join(" | ")
          : stripHtml(t.summary || t.body || "");
        docs.push({
          id: `topic:${t.id}`,
          rawId: t.id,
          title: t.title || t.id,
          category: t.cat || "Study Note",
          type: "topic",
          route: `study.html?item=${encodeURIComponent(t.id)}`,
          evidenceStatus: normalizeEvidenceStatus(t.evidenceStatus || t.status || "Verified"),
          reference: Array.isArray(t.references) ? t.references.join("; ") : (t.reference || ""),
          lastReviewed: t.lastReviewed || t.updatedAt || "",
          snippet: bodyText.slice(0, 900),
          searchBlob: norm(`${t.title} ${t.cat} ${t.subtitle || ""} ${bodyText.slice(0, 1500)}`)
        });
      });

      (root.KN_STUDY.drugs || []).forEach(d => {
        if (!d) return;
        const bodyText = [
          d.overview, d.pd, d.pk, d.dosage, d.offlabel, d.complications
        ].filter(Boolean).map(stripHtml).join(" | ");
        docs.push({
          id: `drug:${d.id}`,
          rawId: d.id,
          title: d.name || d.title || d.id,
          category: "Drug Monograph",
          type: "drug",
          route: `study.html?item=${encodeURIComponent(d.id)}`,
          evidenceStatus: normalizeEvidenceStatus(d.evidenceStatus || "Verified"),
          reference: Array.isArray(d.references) ? d.references.join("; ") : (d.references || ""),
          lastReviewed: d.lastReviewed || "",
          snippet: bodyText.slice(0, 900),
          searchBlob: norm(`${d.name || d.title} ${d.class || ""} ${d.generic || ""} ${bodyText.slice(0, 1500)}`)
        });
      });
    }

    // 2. Echo Expert Pro
    if (root.KN_ECHO_DATA) {
      (root.KN_ECHO_DATA.CARDIAC_VIEWS || []).forEach(v => {
        const text = `${v.probePosition || ""} ${v.orientation || ""} ${v.structures || ""} ${v.clinicalUtility || ""} ${v.movements || ""}`;
        docs.push({
          id: `echo:${v.id || v.name}`,
          rawId: v.id || v.name,
          title: v.name || v.title,
          category: "Echo Expert Pro",
          type: "echo",
          route: `echo-expert-pro.html#${encodeURIComponent(v.id || "")}`,
          evidenceStatus: "Verified",
          reference: "KnockoutNotes Echo Expert Pro",
          lastReviewed: "",
          snippet: stripHtml(text).slice(0, 700),
          searchBlob: norm(`${v.name} ${v.shortName || ""} ${text}`)
        });
      });
      (root.KN_ECHO_DATA.CASE_LIBRARY || []).forEach(c => {
        docs.push({
          id: `echo-case:${c.id || c.title}`,
          rawId: c.id,
          title: c.title || "Echo Case",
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

    // 3. Guidelines & Protocols
    if (root.KN_GUIDELINES_ENGINE) {
      (root.KN_GUIDELINES_ENGINE.GUIDELINES || []).forEach(g => {
        docs.push({
          id: `guideline:${g.id}`,
          rawId: g.id,
          title: `${g.title} (${g.year || ""})`.trim(),
          category: "Guideline",
          type: "guideline",
          route: `critical-care.html#${encodeURIComponent(g.id)}`,
          evidenceStatus: normalizeEvidenceStatus(g.status || "Verified"),
          reference: `${g.society || ""} ${g.year || ""}`.trim(),
          lastReviewed: g.year ? String(g.year) : "",
          snippet: stripHtml(`${g.summary || ""} ${(g.keyPoints || []).join("; ")}`).slice(0, 800),
          searchBlob: norm(`${g.title} ${g.society || ""} ${g.specialty || ""} ${g.summary || ""} ${(g.keyPoints || []).join(" ")}`)
        });
      });
      (root.KN_GUIDELINES_ENGINE.PROTOCOLS || []).forEach(p => {
        docs.push({
          id: `protocol:${p.id}`,
          rawId: p.id,
          title: p.title,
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

    // 4. Calculators
    CALCULATOR_CATALOG.forEach(c => {
      docs.push({
        id: `calc:${c.id}`,
        rawId: c.id,
        title: c.title,
        category: c.category,
        type: "calculator",
        route: c.route,
        evidenceStatus: "Verified",
        reference: "KnockoutNotes Deterministic Calculator Engine",
        lastReviewed: "",
        snippet: `Formula: ${c.formula}. Units: ${c.units}. Assumptions: ${c.assumptions}. Limitations: ${c.limitations}.`,
        searchBlob: norm(`${c.title} ${c.formula} ${c.units} ${c.assumptions}`)
      });
    });

    return docs;
  }

  /**
   * Expand query with medical synonyms & abbreviations.
   */
  function expandQueryTokens(query) {
    const clean = norm(query);
    const baseTokens = clean.split(/\s+/).filter(t => t.length >= 2);
    const expanded = new Set(baseTokens);

    baseTokens.forEach(tok => {
      if (MED_SYNONYMS[tok]) {
        MED_SYNONYMS[tok].forEach(syn => {
          norm(syn).split(/\s+/).forEach(st => { if (st.length >= 2) expanded.add(st); });
        });
      }
    });

    return { clean, baseTokens, expandedTokens: Array.from(expanded) };
  }

  /**
   * Identify primary intent from query text.
   */
  function identifyIntent(query, currentMode) {
    const q = norm(query);
    if (/\b(compare|versus|vs|difference between)\b/.test(q)) return "comparison";
    if (/\b(dose|dosage|infusion|dilution|side effect|contraindication|interaction|pk|pd)\b/.test(q)) return "drug";
    if (/\b(calculate|formula|pbw|tidal volume|anion gap|mabl|creatinine clearance|winters)\b/.test(q)) return "calculator";
    if (/\b(plax|psax|a4c|a2c|vexus|tapse|lvot|vti|echo|ultrasound|pocus|ivc)\b/.test(q)) return "echo";
    if (/\b(guideline|ssc|das|asa|esicm|kdigo|recommendation|2021|2023|2024)\b/.test(q)) return "guideline";
    if (/\b(mcq|pyq|quiz|question|test me|exam)\b/.test(q)) return "exam";
    if (/\b(pico|study design|sample size|bias|rct|cohort|statistics)\b/.test(q)) return "research";
    return currentMode || "tutor";
  }

  /**
   * Retrieve ranked, citation-validated KnockoutNotes sources.
   */
  function retrieveKnowledge(query, options = {}) {
    const docs = buildKnowledgeIndex();
    const { clean, baseTokens, expandedTokens } = expandQueryTokens(query);
    const intent = identifyIntent(query, options.mode);
    const categoryFilter = options.categoryFilter || "all";

    const scored = [];
    for (const doc of docs) {
      if (categoryFilter !== "all" && doc.type !== categoryFilter) continue;
      let score = 0;
      const titleNorm = norm(doc.title);

      // Exact phrase match
      if (clean.length >= 3 && doc.searchBlob.includes(clean)) score += 45;
      if (clean.length >= 3 && titleNorm.includes(clean)) score += 60;

      // Token & synonym matching
      for (const tok of baseTokens) {
        if (titleNorm.includes(tok)) score += 22;
        else if (doc.searchBlob.includes(tok)) score += 10;
        else if (tok.length >= 5) {
          // Typo tolerance check against title words
          const titleWords = titleNorm.split(/\s+/);
          if (titleWords.some(w => editDistance(tok, w) <= 1)) score += 12;
        }
      }
      for (const exp of expandedTokens) {
        if (!baseTokens.includes(exp) && doc.searchBlob.includes(exp)) score += 5;
      }

      // Intent boost
      if (intent === "drug" && doc.type === "drug") score += 10;
      if (intent === "calculator" && doc.type === "calculator") score += 12;
      if (intent === "echo" && (doc.type === "echo" || doc.type === "echo_case")) score += 12;
      if (intent === "guideline" && (doc.type === "guideline" || doc.type === "protocol")) score += 12;

      if (score > 0) {
        scored.push({
          ...doc,
          score,
          validRoute: validateRoute(doc.route)
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, options.limit || 7);

    // Cross-module links via KN_CONTENT_REGISTRY
    let crosslinks = null;
    if (root.KN_CONTENT_REGISTRY && typeof root.KN_CONTENT_REGISTRY.getCrosslinks === "function") {
      try { crosslinks = root.KN_CONTENT_REGISTRY.getCrosslinks(query); } catch (_) {}
    }

    // Conflict / outdated detection
    const hasOutdated = top.some(r => r.evidenceStatus === "Outdated");
    const hasUnreviewed = top.some(r => r.evidenceStatus === "Unreviewed" || r.evidenceStatus === "Pending review");

    return {
      query,
      intent,
      totalIndexed: docs.length,
      results: top,
      crosslinks,
      hasOutdated,
      hasUnreviewed
    };
  }

  /**
   * Extract explicit, privacy-safe page context metadata.
   */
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
        summary = stripHtml(drug.overview || "").slice(0, 320);
        suggestedPrompts = [
          `Summarise ${title} mechanism, dosing & ICU pearls`,
          `What are key contraindications and adverse effects of ${title}?`,
          `Generate 3 exam MCQs on ${title}`
        ];
      } else if (topic) {
        title = topic.title || itemSlug;
        type = "study_topic";
        summary = stripHtml((topic.sections && topic.sections[0] && (topic.sections[0].b || topic.sections[0].body)) || "").slice(0, 320);
        suggestedPrompts = [
          `Explain ${title} at postgraduate level`,
          `Create high-yield flashcards from ${title}`,
          `What are the common exam pitfalls in ${title}?`
        ];
      }
    } else if (path.includes("calculators")) {
      type = "calculator";
      title = "Clinical Calculators Suite";
      suggestedPrompts = [
        "Explain the PBW & ARDSNet driving pressure formula",
        "How does Schnider vs Marsh Propofol TCI differ?",
        "Explain Vasopressin vs Norepinephrine infusion units"
      ];
    } else if (path.includes("echo-expert-pro")) {
      type = "echo";
      title = "Echo Expert Pro";
      suggestedPrompts = [
        "Explain PLAX anatomy and probe orientation",
        "How do I measure TAPSE and LVOT VTI?",
        "Explain VExUS venous congestion grading"
      ];
    } else if (path.includes("critical-care")) {
      type = "critical_care";
      title = "Critical Care & PYQ Hub";
      suggestedPrompts = [
        "Summarise Surviving Sepsis Campaign 2021 key recommendations",
        "Start a Night Duty septic shock simulation",
        "Quiz me on Mechanical Ventilation PYQs"
      ];
    } else if (path.includes("resuscitation")) {
      type = "resuscitation";
      title = "Code Room / Resuscitation Chamber";
      suggestedPrompts = [
        "Walk through reversible causes (4Hs & 4Ts) in cardiac arrest",
        "Compare Amiodarone vs Lidocaine in VF/pVT",
        "Run a Night Duty cardiac arrest drill"
      ];
    } else {
      suggestedPrompts = [
        "Explain mechanical power in ventilation",
        "Compare norepinephrine and vasopressin in septic shock",
        "Start a Night Duty ARDS case simulation"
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

  /**
   * Deterministic Calculator Delegation (never lets LLM invent clinical math).
   */
  function runDeterministicCalculation(kind, inputs) {
    const adv = root.KN_ADV_CALC;
    if (kind === "pbw" && adv && typeof adv.computePBW === "function") {
      return adv.computePBW(inputs);
    }
    if (kind === "vasopressor" && adv && adv.VasopressorEngine && typeof adv.VasopressorEngine.computeForward === "function") {
      return adv.VasopressorEngine.computeForward(inputs);
    }
    return null;
  }

  /**
   * Validate citations before display: ensures every citation corresponds to a
   * retrieved source, verifies title & route, and never upgrades unreviewed status.
   */
  function validateCitations(citations, retrievedResults) {
    const retrievedById = new Map((retrievedResults || []).map(r => [r.title, r]));
    return (citations || []).filter(c => {
      if (!c || !c.title) return false;
      const match = retrievedById.get(c.title);
      if (!match) return false;
      return true;
    }).map(c => ({
      ...c,
      evidenceStatus: normalizeEvidenceStatus(c.evidenceStatus),
      route: c.route && validateRoute(c.route) ? c.route : null
    }));
  }

  /**
   * Deduplicate references across retrieved documents by normalized title & reference key.
   */
  function deduplicateReferences(results) {
    const seen = new Set();
    const deduped = [];
    for (const r of (results || [])) {
      if (!r || !r.title) continue;
      const key = norm(r.title) + "|" + norm(r.reference || "");
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(r);
    }
    return deduped;
  }

  /**
   * Extract 1-3 crisp sentences from snippet for Quick Answer mode, preserving safety sentences.
   */
  function extractConciseSummary(snippet, maxSentences = 2) {
    const clean = String(snippet || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sentences.length <= maxSentences) return clean;
    const primary = sentences.slice(0, maxSentences);
    // Retain any safety/contraindication/dose sentence if omitted
    const safetySentence = sentences.slice(maxSentences).find(s =>
      /\b(contraindicat|warning|avoid|never|monitor|toxic|dose|mcg|mg|units|ml\/kg)\b/i.test(s)
    );
    if (safetySentence) primary.push(safetySentence);
    return primary.join(" ");
  }

  /**
   * Format compact References section (max 2-4 by default, deduplicated).
   */
  function formatReferencesSection(results, opts = {}) {
    const maxRefs = opts.maxRefs || 3;
    const deduped = deduplicateReferences(results);
    const shown = deduped.slice(0, maxRefs);
    const out = ["", "### References"];
    if (!shown.length) {
      out.push("- No verified reference was retrieved for this statement.");
      return out.join("\n");
    }

    shown.forEach((r) => {
      const linkPart = r.validRoute ? `[${r.title}](${r.route})` : r.title;
      const refSrc = r.reference && r.reference !== "KnockoutNotes Knowledge Base" ? r.reference : r.category;
      const yr = r.lastReviewed ? `, ${r.lastReviewed}` : "";
      out.push(`- ${refSrc}${yr} — **${linkPart}** (\`${r.evidenceStatus}\`)`);
    });
    if (deduped.some(r => r.evidenceStatus === "Outdated")) {
      out.push("- ⚠️ *Outdated source flagged — verify against current guidelines.*");
    }
    return out.join("\n");
  }

  /**
   * Group related KnockoutNotes links cleanly by type without repeating page content.
   */
  function formatRelatedLinks(results) {
    if (!results || !results.length) return [];
    const valid = results.filter(r => r.validRoute);
    if (!valid.length) return [];
    const lines = ["", "**Related KnockoutNotes resources**"];
    valid.slice(0, 5).forEach(r => {
      lines.push(`- [${r.title}](${r.route}) *(${r.category})*`);
    });
    return lines;
  }

  /**
   * Local Knowledge Synthesis (Mock / Offline Mode)
   * Supports 'quick' (default concise), 'detailed', and 'exam' response lengths.
   */
  function synthesizeLocalResponse({ query, mode = "tutor", level = "postgraduate", detail = "quick", retrieval, pageContext }) {
    const results = (retrieval && retrieval.results) || [];
    const deduped = deduplicateReferences(results);
    const lines = [];

    lines.push(`> **Local Knowledge Mode** (${retrieval?.totalIndexed || 0} indexed sources · no live LLM key).`);
    lines.push("");

    if (mode === "night_duty") {
      lines.push("### Night Duty Simulator *(Simulated Educational Case)*");
      lines.push("**Scenario:** 58M (70 kg), ICU Day 2 post-laparotomy: SpO₂ 84% (FiO₂ 0.60), RR 30/min, BP 88/52 mmHg, HR 118 bpm, Temp 38.6°C.");
      lines.push("");
      lines.push("**Your next step:**");
      lines.push("- Immediate ABCDE assessment & bedside investigations (ABG, POCUS/Echo, CXR, lactate)?");
      lines.push("- Top differential (ARDS vs septic shock vs PE vs pneumothorax)?");
    } else if (mode === "knowledge_navigator") {
      lines.push(`### KnockoutNotes Resources for "${query}"`);
      if (results.length) {
        results.slice(0, 6).forEach((r, i) => {
          lines.push(`${i + 1}. **[${r.title}](${r.route})** — *${r.category}* (\`${r.evidenceStatus}\`)`);
        });
      } else {
        lines.push("No matching KnockoutNotes resource found. Try `ARDS`, `norepinephrine`, `PLAX`, or `anion gap`.");
      }
    } else if (results.length) {
      const primary = results[0];
      lines.push(`### ${primary.title}`);

      if (detail === "detailed") {
        lines.push(`*${primary.category} · ${primary.evidenceStatus} · Level: ${level}*`);
        lines.push("");
        lines.push(primary.snippet);
      } else if (detail === "exam") {
        lines.push(`**Exam High-Yield (${level})**`);
        lines.push("");
        lines.push(extractConciseSummary(primary.snippet, 3));
        lines.push("");
        lines.push("**Exam Pitfalls & Thresholds**");
        lines.push("- Verify exact units (mcg/kg/min vs units/min, mL/kg PBW) and contraindications before selecting options.");
        if (primary.reference) lines.push(`- Core source: *${primary.reference}*`);
      } else {
        // Quick Answer (Default): 80-180 words, direct answer + key points
        lines.push(extractConciseSummary(primary.snippet, 2));
        if (results.length > 1) {
          lines.push("");
          lines.push("**Key points**");
          results.slice(0, 3).forEach(r => {
            const pt = extractConciseSummary(r.snippet, 1);
            if (pt) lines.push(`- **${r.title}:** ${pt.slice(0, 160)}${pt.length > 160 ? "…" : ""}`);
          });
        }
      }

      const relLinks = formatRelatedLinks(results.slice(0, 5));
      if (relLinks.length) lines.push(...relLinks);
    } else {
      lines.push(`No verified KnockoutNotes source matched **"${query}"**.`);
      if (pageContext && pageContext.title) {
        lines.push(`- Current context: [${pageContext.title}](${pageContext.route})`);
      }
    }

    const maxRefs = detail === "detailed" ? 6 : 3;
    lines.push(formatReferencesSection(deduped, { maxRefs }));

    const rawCitations = deduped.map(r => ({
      title: r.title,
      category: r.category,
      evidenceStatus: r.evidenceStatus,
      reference: r.reference || "KnockoutNotes Knowledge Base",
      lastReviewed: r.lastReviewed || "",
      route: r.validRoute ? r.route : null
    }));

    return {
      content: lines.join("\n"),
      citations: validateCitations(rawCitations, deduped),
      allReferencesCount: deduped.length,
      shownReferencesCount: Math.min(deduped.length, maxRefs)
    };
  }

  root.KN_DR_KNOCKY_KNOWLEDGE = {
    retrieveKnowledge,
    extractPageContext,
    synthesizeLocalResponse,
    validateCitations,
    deduplicateReferences,
    formatReferencesSection,
    runDeterministicCalculation,
    validateRoute,
    normalizeEvidenceStatus,
    CALCULATOR_CATALOG
  };
})(typeof window !== "undefined" ? window : globalThis);
