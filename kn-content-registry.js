/**
 * KnockoutNotes — Unified Medical Content Registry (kn-content-registry.js)
 * Phase 2: Common metadata & cross-linking layer across:
 *   Notes | Drugs | Guidelines | Protocols | PYQs | MCQs | Calculators | Case Discussions
 *
 * Preserves existing stable IDs and avoids unnecessary database migrations.
 */
(function (root) {
  "use strict";

  const EVIDENCE_STATUSES = [
    "Verified",
    "Verified with clarification",
    "Outdated",
    "Pending review",
    "Unreviewed"
  ];

  function normalizeEvidenceStatus(raw) {
    const s = String(raw || "").trim().toLowerCase();
    if (s === "verified") return "Verified";
    if (s === "verified with clarification" || s === "verified_with_clarification") return "Verified with clarification";
    if (s === "outdated") return "Outdated";
    if (s === "pending review" || s === "pending_review") return "Pending review";
    return "Unreviewed";
  }

  // Curated cross-module clinical links by canonical topic domain keywords
  const DOMAIN_CROSSLINKS = [
    {
      match: /ards|ventilation|ventilator|peep|driving pressure|hypoxemia|respiratory failure/i,
      label: "ARDS & Mechanical Ventilation",
      pyqTopic: "Mechanical Ventilation",
      calculators: [
        { id: "pbw-ardsnet", title: "PBW & ARDSNet Tidal Volume Engine", url: "calculators.html#advCalcHub" },
        { id: "pft-calc", title: "PFT & Post-Op Lung Resection", url: "calculators.html#calcPft" }
      ],
      drugs: ["rocuronium", "cisatracurium", "propofol", "dexmedetomidine", "norepinephrine"],
      guidelines: ["ssc-2021-sepsis", "esicm-2023-ards", "ats-ers-ards-2024"],
      protocols: ["proto-ards-low-vt", "proto-prone-ventilation"],
      cases: ["case-ards-refractory-hypoxemia", "case-one-lung-ventilation"]
    },
    {
      match: /sepsis|septic|shock|vasopressor|norepinephrine|vasopressin|lactate|qsofa|sofa/i,
      label: "Sepsis & Circulatory Shock",
      pyqTopic: "Sepsis",
      calculators: [
        { id: "vasopressor-titration", title: "Vasopressor & Inotrope Titration Engine", url: "calculators.html#advCalcHub" },
        { id: "news2-calc", title: "NEWS2 / MEWS / qSOFA Early Warning", url: "calculators.html#calcNews2" }
      ],
      drugs: ["norepinephrine", "vasopressin", "epinephrine", "dobutamine", "hydrocortisone"],
      guidelines: ["ssc-2021-sepsis", "esicm-fluid-rose-2022"],
      protocols: ["proto-sepsis-hour1", "proto-shock-resuscitation"],
      cases: ["case-septic-shock-refractory", "case-cardiogenic-shock"]
    },
    {
      match: /airway|intubation|macocha|cricothyroid|tracheostomy|laryngospasm|difficult airway/i,
      label: "Difficult Airway & FONA",
      pyqTopic: "ICU Procedures & Monitoring",
      calculators: [
        { id: "wilson-calc", title: "Wilson Airway Risk Score", url: "calculators.html#calcWilson" },
        { id: "stopbang-calc", title: "STOP-BANG OSA Screening", url: "calculators.html#calcStopBang" }
      ],
      drugs: ["suxamethonium", "rocuronium", "sugammadex", "propofol", "ketamine", "etomidate"],
      guidelines: ["das-2015-airway", "asa-2022-difficult-airway"],
      protocols: ["proto-difficult-airway-vortex", "proto-last-crisis"],
      cases: ["case-anticipated-difficult-airway", "case-can-t-intubate-can-t-oxygenate"]
    },
    {
      match: /aki|renal|kidney|crrt|dialysis|cockcroft|meld|electrolyte|sodium|calcium|potassium/i,
      label: "Renal Critical Care & Electrolytes",
      pyqTopic: "Renal Critical Care",
      calculators: [
        { id: "cockcroft-gault", title: "Cockcroft-Gault Creatinine Clearance", url: "calculators.html#calcCockcroft" },
        { id: "corrected-sodium", title: "Corrected Sodium & Osmolality", url: "calculators.html#calcCorrNa" },
        { id: "meld-na", title: "MELD-Na Score", url: "calculators.html#calcMeldNa" }
      ],
      drugs: ["furosemide", "vancomycin", "meropenem", "norepinephrine"],
      guidelines: ["kdigo-aki-2012"],
      protocols: ["proto-aki-crrt-dosing", "proto-hyperkalemia-emergency"],
      cases: ["case-aki-sepsis-crrt"]
    },
    {
      match: /abg|acid|alkalosis|anion gap|winter|delta|metabolic/i,
      label: "Acid-Base & ABG Interpretation",
      pyqTopic: "Acid-Base Disorders",
      calculators: [
        { id: "anion-gap", title: "Serum Anion Gap & Albumin Correction", url: "calculators.html#calcAnionGap" },
        { id: "winters-formula", title: "Winter's Compensation Formula", url: "calculators.html#calcWinters" },
        { id: "delta-gap", title: "Delta-Delta Ratio", url: "calculators.html#calcDeltaGap" }
      ],
      drugs: ["sodium-bicarbonate", "insulin", "fomepizole"],
      guidelines: ["ada-dka-hhs-2024"],
      protocols: ["proto-abg-stepwise", "proto-dka-icu"],
      cases: ["case-high-anion-gap-acidosis"]
    },
    {
      match: /trauma|hemorrhage|bleed|massive transfusion|mtp|rotem|teg|mabl|burn|parkland/i,
      label: "Trauma, MTP & Burns",
      pyqTopic: "Trauma & Burns",
      calculators: [
        { id: "mabl-calc", title: "Maximum Allowable Blood Loss (MABL)", url: "calculators.html#advCalcHub" },
        { id: "parkland-calc", title: "Parkland Burn Resuscitation", url: "calculators.html#calcParkland" },
        { id: "rts-calc", title: "Revised Trauma Score (RTS)", url: "calculators.html#calcRts" }
      ],
      drugs: ["tranexamic-acid", "norepinephrine", "calcium-chloride", "fibrinogen"],
      guidelines: ["european-trauma-bleeding-2023"],
      protocols: ["proto-mtp-1-1-1", "proto-burn-resuscitation"],
      cases: ["case-polytrauma-damage-control"]
    },
    {
      match: /neuro|brain|icp|tbi|stroke|gcs|subarachnoid|seizure|status epilepticus/i,
      label: "Neurocritical Care",
      pyqTopic: "Neurocritical Care",
      calculators: [
        { id: "gcs-calc", title: "Glasgow Coma Scale (GCS)", url: "calculators.html#calcGcs" }
      ],
      drugs: ["mannitol", "hypertonic-saline", "propofol", "levetiracetam", "nimodipine"],
      guidelines: ["btf-tbi-2016", "aan-brain-death-2023"],
      protocols: ["proto-raised-icp-tiered", "proto-status-epilepticus"],
      cases: ["case-severe-tbi-icp"]
    }
  ];

  function buildRegistryRecord(raw, type) {
    const id = String((raw && (raw.content_id || raw.id)) || "").trim();
    const title = String((raw && (raw.title || raw.name)) || id).trim();
    const cat = String((raw && (raw.category || raw.cat)) || type).trim();
    const src = raw && (raw.source || (Array.isArray(raw.references) && raw.references[0] && (raw.references[0].title || raw.references[0].author)) || "KnockoutNotes Editorial");
    return {
      content_id: id,
      content_type: type,
      title: title,
      category: cat,
      source: src,
      publication_date: (raw && (raw.publication_date || raw.year)) || null,
      last_reviewed: (raw && (raw.last_reviewed || raw.validation_date)) || null,
      next_review: (raw && raw.next_review) || null,
      evidence_status: normalizeEvidenceStatus(raw && (raw.evidence_status || raw.validation_status)),
      version: (raw && (raw.version || raw.validation_version)) || "1.0",
      reviewer: (raw && (raw.reviewer || raw.reviewer_status)) || "Pending Editorial Audit",
      related_content: (raw && raw.related_content) || []
    };
  }

  function findCrossLinksForText(text, studyTopics, studyDrugs) {
    const query = String(text || "");
    const matched = DOMAIN_CROSSLINKS.filter(d => d.match.test(query));
    const drugs = [];
    const calculators = [];
    const guidelines = [];
    const protocols = [];
    const cases = [];
    let pyqTopic = "";

    matched.forEach(m => {
      if (!pyqTopic && m.pyqTopic) pyqTopic = m.pyqTopic;
      (m.calculators || []).forEach(c => {
        if (!calculators.some(x => x.id === c.id)) calculators.push(c);
      });
      (m.drugs || []).forEach(dId => {
        const found = (studyDrugs || []).find(d => d.id === dId || d.name.toLowerCase().includes(dId.replace(/-/g, " ")));
        if (found && !drugs.some(x => x.id === found.id)) {
          drugs.push({ id: found.id, title: found.name, url: "study.html?domain=drugs&topic=" + encodeURIComponent(found.id) });
        }
      });
      (m.guidelines || []).forEach(g => { if (!guidelines.includes(g)) guidelines.push(g); });
      (m.protocols || []).forEach(p => { if (!protocols.includes(p)) protocols.push(p); });
      (m.cases || []).forEach(cs => { if (!cases.includes(cs)) cases.push(cs); });
    });

    const relatedTopics = (studyTopics || []).filter(t => {
      if (!t || !t.cat) return false;
      return String(t.cat).startsWith("case_") && matched.some(m => m.match.test(t.name + " " + (t.tagline || "")));
    }).slice(0, 3).map(t => ({ id: t.id, title: t.name, url: "study.html?topic=" + encodeURIComponent(t.id) }));

    return {
      pyqTopic,
      pyqUrl: pyqTopic ? ("study.html?view=pyq&topic=" + encodeURIComponent(pyqTopic)) : "study.html?view=pyq",
      mcqUrl: "study.html?view=practice",
      drugs,
      calculators,
      guidelines,
      protocols,
      cases: relatedTopics.length ? relatedTopics : cases.map(c => ({ id: c, title: c.replace(/^case-/, "").replace(/-/g, " "), url: "study.html?domain=cases" }))
    };
  }

  const api = {
    EVIDENCE_STATUSES,
    normalizeEvidenceStatus,
    buildRegistryRecord,
    findCrossLinksForText,
    DOMAIN_CROSSLINKS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (root) {
    root.KN_CONTENT_REGISTRY = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
