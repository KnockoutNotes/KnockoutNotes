/* ==========================================================================
   KNOCKOUTNOTES — NEET-SS / INI-SS Dedicated Full-Page MCQ Engine
   File: mcq-engine.js
   Architecture & Capabilities:
   1. Dedicated Full-Page Experience: Replaces tiny popup with full page UI
      with Chapter Directory, Custom Test Builder, Timed Exam Interface,
      Interactive Palette Drawer, High-Performance Results, Post-Test Review,
      and Study Links back to Knockout Notes study modules.
   2. Data-Driven & Extensible: Loads from master criticalCare/mcqs.json and
      chapter chunks (ch01-08, ch09-16, ch17-24, ch25-31).
   3. Offline-First & PWA: Standard cache-compatible fetch; localStorage persistence.
   4. Quality & Metadata: Strict 4-option schema, why-wrong rationale, exam pearls,
      verified citations, difficulty & exam filters.
   5. Mobile-Optimized: Touch targets >= 48px, one-handed bottom nav bar,
      sticky score & timer HUD, responsive palette drawer.
   ========================================================================== */

(function () {
  "use strict";

  if (window.KN_MCQ && window.KN_MCQ._ready) return;

  var STORAGE_PROGRESS_KEY = "kn_cc_mcq_progress_v2";
  var STORAGE_BOOKMARKS_KEY = "kn_cc_mcq_bookmarks_v2";
  var STORAGE_TEST_KEY = "kn_cc_mcq_active_test_v1";
  var STORAGE_PYQ_POS_KEY = "kn_pyq_position_v1";

  // Data URLs
  var MASTER_MCQ_FILE = "criticalCare/mcqs.json";
  var CHAPTERS_FILE = "criticalCare/chapters.json";
  var TOPICS_FILE = "criticalCare/topics.json";
  var CHUNK_FILES = [
    "criticalCare/chunks/mcqs_ch01_to_ch08.json",
    "criticalCare/chunks/mcqs_ch09_to_ch16.json",
    "criticalCare/chunks/mcqs_ch17_to_ch24.json",
    "criticalCare/chunks/mcqs_ch25_to_ch31.json"
  ];

  // Topic mapping to KnockoutNotes Study Mode (covers all 95 topicIds in question bank)
  var TOPIC_TO_STUDY = {
    // Chapter 1: Fundamentals of Critical Care & ICU Systems
    "cc-management-of-brain-dead-organ-donors": "brain-death-organ-donation",
    "cc-end-of-life-care-in-the-icu": "brain-death-organ-donation",
    "cc-important-clinical-trials-in-critical-care": "icu-organization-scoring-ethics",
    "cc-scoring-systems-in-the-icu": "icu-organization-scoring-ethics",
    "cc-catheter-related-blood-stream-infection": "central-venous-pulmonary-artery-catheters",

    // Chapter 2: Applied Physiology of Critical Illness
    "cc-assessing-adequacy-of-oxygen-delivery": "venturi-oxygen-devices",

    // Chapter 3: Advanced Hemodynamic Monitoring & Echocardiography
    "cc-shock-pathophysiology-and-classification": "hemodynamics-shock-approach",
    "cc-haemodynamic-monitoring-i": "asa-monitoring",
    "cc-central-venous-line-and-cvp-measurement": "central-venous-pulmonary-artery-catheters",
    "cc-cardiac-output-monitoring": "hemodynamics-shock-approach",
    "cc-pa-catheter": "central-venous-pulmonary-artery-catheters",
    "cc-assessing-fluid-responsiveness-in-the-icu": "fluid-responsiveness-dynamic-indices",

    // Chapter 4: Shock Syndromes & Vasoactive Therapeutics
    "cc-cardiogenic-shock-i": "cardiogenic-shock-scai",
    "cc-cardiogenic-shock-ii": "cardiogenic-shock-scai",
    "cc-anaphylactic-shock": "anaphylactic-neurogenic-endocrine-shock",

    // Chapter 5: Sepsis, Septic Shock & Host Response (2026 SSC)
    "cc-sepsis-and-septic-shock-evaluation-management": "septic-shock-resuscitation",
    "cc-organ-dysfunction-in-sepsis": "sepsis3-hour1-bundle-resuscitation",
    "cc-sepsis-2026-clinical-guidelines": "sepsis3-hour1-bundle-resuscitation",
    "cc-extracorporeal-therapies-in-sepsis": "haemodialysis-crrt-dialysis-circuit",

    // Chapter 6: Acute Respiratory Failure & Mechanics
    "cc-respiratory-management-in-specific-clinical-scenarios-i": "acute-respiratory-failure-types",
    "cc-respiratory-management-in-specific-clinical-scenarios-ii": "acute-respiratory-failure-types",

    // Chapter 7: Non-Invasive Respiratory Support (HFNC & NIV)
    "cc-hfnc-mechanics-rox-index": "thrive-hfno-apneic-oxygenation",
    "cc-niv-failure-predictors-hacor-score": "thrive-hfno-apneic-oxygenation",

    // Chapter 8: Invasive Mechanical Ventilation & Graphics
    "cc-basics-of-mechanical-ventilation": "ventilators-classification",
    "cc-advanced-modes-of-mechanical-ventilation": "ventilators-classification",
    "cc-ventilator-graphics-and-basic-modes-of-mechanical-ventilation": "ventilator-modes-waveforms-asynchrony",
    "cc-patient-ventilator-asynchrony": "ventilator-modes-waveforms-asynchrony",
    "cc-weaning-from-mechanical-ventilation": "ventilator-liberation-weaning-failure",

    // Chapter 9: Acute Respiratory Distress Syndrome (ARDS)
    "cc-acute-respiratory-distress-syndrome-i": "ards-berlin-lung-protective",
    "cc-acute-respiratory-distress-syndrome-ii": "ards-refractory-rescue-ecmo",

    // Chapter 10: Obstructive Airway Emergencies in ICU (Asthma & COPD)
    "cc-copd-and-asthma": "status-asthmaticus-copd-icu",

    // Chapter 11: Cardiac Critical Care & Acute Coronary Syndromes
    "cc-pulmonary-embolism": "massive-pe-cor-pulmonale",
    "cc-mi-acs": "acute-coronary-syndromes-cardiogenic-shock",
    "cc-icu-management-of-acs-i": "acute-coronary-syndromes-cardiogenic-shock",
    "cc-icu-management-of-acs-ii": "acute-coronary-syndromes-cardiogenic-shock",
    "cc-right-ventricular-failure-in-the-icu": "rv-failure-pulmonary-hypertension-icu",
    "cc-aortic-dissection": "acute-aortic-syndromes-hypertensive-crises",
    "cc-pericarditis-and-myocarditis": "cardiac-arrhythmias-tamponade-pocus",
    "cc-malignant-arrhythmias-in-the-icu": "cardiac-arrhythmias-tamponade-pocus",

    // Chapter 12: Resuscitation, Cardiac Arrest & Post-ROSC Care
    "cc-post-cardiac-arrest-management-prognostication": "hypoxic-ischemic-encephalopathy-ttm-postarrest",
    "cc-2025-acc-aha-cpr-guidelines-updates": "hypoxic-ischemic-encephalopathy-ttm-postarrest",

    // Chapter 13: Acute Kidney Injury & Renal Replacement Therapy
    "cc-acute-kidney-injury-i": "aki-kdigo-crrt-modalities",
    "cc-acute-kidney-injury-ii": "aki-kdigo-crrt-modalities",
    "cc-renal-replacement-therapy-i": "aki-kdigo-crrt-modalities",
    "cc-renal-replacement-therapy-ii": "citrate-anticoagulation-crrt-protocols",
    "cc-sodium-disorders-in-the-icu": "severe-electrolyte-disturbances-icu",
    "cc-potassium-disorders-in-the-icu": "severe-electrolyte-disturbances-icu",

    // Chapter 14: Complex Acid-Base Disorders & Blood Gas Analysis
    "cc-interpreting-abg": "abg-interpretation",
    "cc-disorders-of-calcium-magnesium-phosphorus-metabolism": "severe-electrolyte-disturbances-icu",

    // Chapter 15: Neurocritical Care & Raised ICP Management
    "cc-traumatic-brain-injury": "tbi-neuromonitoring-raised-icp",
    "cc-icu-management-of-traumatic-brain-injury": "tbi-neuromonitoring-raised-icp",
    "cc-icp-monitoring": "tbi-neuromonitoring-raised-icp",
    "cc-intracranial-haemorrhage": "subarachnoid-intracerebral-hemorrhage-icu",
    "cc-subarachnoid-haemorrhage": "subarachnoid-intracerebral-hemorrhage-icu",
    "cc-status-epilepticus": "status-epilepticus-rse-srse",

    // Chapter 16: Sedation, Analgesia, Delirium & Neuromuscular Blockade
    "cc-neuromuscular-disorders-in-icu-i": "neuromuscular-weakness-gbs-myasthenia-icu",
    "cc-neuromuscular-disorders-in-icu-ii": "neuromuscular-blockade-train-of-four-icu",
    "cc-delirium-in-icu-padis-guidelines": "icu-sedation-analgesia-delirium-padis",

    // Chapter 17: Critical Care Applied Pharmacology & Pharmacokinetics
    "cc-pharmacokinetics": "pkpd-organ-support-crrt-ecmo-vasodilators",

    // Chapter 18: Severe ICU Infections & Antimicrobial Stewardship
    "cc-ventilator-associated-pneumonia": "severe-pneumonia-cap-hap-vap",
    "cc-community-acquired-pneumonia": "severe-pneumonia-cap-hap-vap",
    "cc-managing-mdr-gram-negative-infections-i": "multidrug-resistant-pathogens-icu",
    "cc-managing-mdr-gram-negative-infections-ii": "multidrug-resistant-pathogens-icu",
    "cc-interpreting-antibiogram-and-mic": "empiric-sepsis-mdr-bundles",
    "cc-cns-infections-in-icu": "cns-infections-meningitis-encephalitis-icu",
    "cc-leptospirosis-rickettsial-diseases": "empiric-sepsis-mdr-bundles",
    "cc-dengue-fever": "empiric-sepsis-mdr-bundles",
    "cc-clostridioides-difficile-colitis": "fungal-infections-clostridioides-oncology-icu",

    // Chapter 19: Gastrointestinal, Hepatic & Abdominal Catastrophes
    "cc-acute-liver-failure": "acute-liver-failure-nutrition-icu",
    "cc-decompensated-cld": "acute-liver-failure-nutrition-icu",
    "cc-acute-pancreatitis": "acute-gi-bleeding-pancreatitis-icu",
    "cc-acute-mesenteric-ischemia": "abdominal-compartment-syndrome-mesenteric-ischemia",
    "cc-intra-abdominal-hypertension-and-abdominal-compartment-syndrome": "abdominal-compartment-syndrome-mesenteric-ischemia",

    // Chapter 20: Endocrine & Metabolic Crises
    "cc-glucose-control-in-icu": "rhabdomyolysis-endocrine-emergencies-icu",
    "cc-endocrine-emergencies": "rhabdomyolysis-endocrine-emergencies-icu",

    // Chapter 21: Critical Care Clinical Nutrition & Metabolism
    "cc-nutrition-in-the-icu": "nutrition-in-the-icu",

    // Chapter 22: ICU Hematology, Hemostasis & Transfusion Medicine
    "cc-hematological-emergencies-in-critical-illness": "massive-transfusion-rotem-teg-coagulopathy",
    "cc-thrombocytopenia-in-the-icu": "dic-hit-thrombotic-microangiopathies",

    // Chapter 23: Clinical Toxicology & Toxidromes
    "cc-general-approach-to-poisoning": "toxidromes-general-approach",
    "cc-acetaminophen-toxicity": "toxicology-antidotes-extracorporeal-elimination",
    "cc-pesticides": "organophosphates-carbamates",
    "cc-management-of-snake-bites": "toxicology-antidotes-extracorporeal-elimination",
    "cc-recreational-drug-toxicity": "toxicology-antidotes-extracorporeal-elimination",

    // Chapter 24: Polytrauma & Damage Control Resuscitation
    "cc-haemodynamic-management-pharmacotherapy-in-acute-polytrauma": "trauma-resuscitation-damage-control",

    // Chapter 25: Major Burns & Inhalational Injuries
    "cc-management-of-burn-patient-in-icu": "burn-resuscitation-inhalation-injury",

    // Chapter 26: Obstetric Critical Care & Maternal Emergencies
    "cc-obstetric-critical-care-general-considerations": "preeclampsia-eclampsia-hellp-syndrome",
    "cc-obstetric-critical-care-pregnancy-specific": "preeclampsia-eclampsia-hellp-syndrome",

    // Chapter 27: Paediatric & Neonatal Emergencies in Adult ICU
    "cc-paediatric-shock-sepsis-formulas": "pediatric-septic-shock-resuscitation",
    "cc-paediatric-status-asthmaticus-dka": "pediatric-status-asthmaticus-epilepticus",

    // Chapter 28: Critical Care Bedside Procedures & Invasive Devices
    "cc-pleural-disorders-in-icu": "icu-bronchoscopy-tracheostomy-complications",

    // Chapter 29: Critical Care Ultrasound & Echocardiography (POCUS)
    "cc-basic-echocardiography": "pocus-critical-care-vexus-blue-rush",

    // Chapter 30: Extracorporeal Membrane Oxygenation (ECMO) & ECPR
    "cc-ecmo-basics": "ecmo-vv-va-principles-cannulation",
    "cc-managing-a-patient-on-ecmo": "ecmo-vv-va-principles-cannulation",

    // Chapter 31: Special ICU Populations, Oncology & Environmental Crises
    "cc-infections-in-the-immunocompromised-host": "antifungals-icu",
    "cc-novel-chemo-and-toxicity-in-icu": "antifungals-icu"
  };

  var STUDY_TO_TOPIC = {};
  for (var tk in TOPIC_TO_STUDY) {
    if (Object.prototype.hasOwnProperty.call(TOPIC_TO_STUDY, tk)) {
      var sKey = TOPIC_TO_STUDY[tk];
      if (!STUDY_TO_TOPIC[sKey]) {
        STUDY_TO_TOPIC[sKey] = [];
      }
      STUDY_TO_TOPIC[sKey].push(tk);
    }
  }

  // PYQ Helper Functions
  // PYQ Helper Functions
  function isPYQ(m) {
    if (!m) return false;
    if (m.sourceType === "neet-ss-2025-recall" || m.sourceType === "neet-ss-2024-recall" || m.sourceType === "ini-ss-nov2025-recall" || m.sourceType === "ini-cet-ss-2026-recall") return true;
    if (m.tags && (m.tags.indexOf("NEET SS CC 2025") !== -1 || m.tags.indexOf("NEET SS CC 2024") !== -1 || m.tags.indexOf("INI SS CC Nov 2025") !== -1 || m.tags.indexOf("INI SS CC April 2026") !== -1 || m.tags.indexOf("INI-CET SS 2026") !== -1 || m.tags.indexOf("Recall Nov 2025") !== -1 || m.tags.indexOf("Recall 2026") !== -1 || m.tags.indexOf("Recall 2025") !== -1 || m.tags.indexOf("Recall 2024") !== -1)) return true;
    return false;
  }

  function getPYQExam(m) {
    if (!m) return "NEET-SS";
    if (m.exam === "INI-CET SS" || m.sourceType === "ini-cet-ss-2026-recall") return "INI-CET-SS-2026";
    if (m.tags && (m.tags.indexOf("INI-CET SS 2026") !== -1 || m.tags.indexOf("INI SS CC April 2026") !== -1)) return "INI-CET-SS-2026";
    if (m.exam === "INI-SS" || m.sourceType === "ini-ss-nov2025-recall") return "INI-SS";
    if (m.tags && (m.tags.indexOf("INI-SS") !== -1 || m.tags.indexOf("INI SS CC Nov 2025") !== -1)) return "INI-SS";
    return "NEET-SS";
  }

  function getPYQYear(m) {
    if (!m) return 2025;
    if (m.year) return Number(m.year);
    if (m.sourceType === "ini-cet-ss-2026-recall" || (m.tags && (m.tags.indexOf("INI-CET SS 2026") !== -1 || m.tags.indexOf("Recall 2026") !== -1))) return 2026;
    if (m.sourceType === "neet-ss-2024-recall" || (m.tags && m.tags.indexOf("NEET SS CC 2024") !== -1)) return 2024;
    return 2025;
  }

  function getPYQTopic(m) {
    var raw = "";
    if (m.tags && m.tags.length > 3 && m.tags[3]) {
      raw = m.tags[3];
    } else if (m.topic) {
      raw = m.topic;
    } else if (m.subject) {
      raw = m.subject;
    }
    var s = String(raw).trim().toLowerCase();
    if (s.indexOf("ventilat") !== -1 || s.indexOf("respirat") !== -1) return "Mechanical Ventilation";
    if (s.indexOf("hemodynam") !== -1 || s.indexOf("cardio") !== -1) return "Hemodynamics";
    if (s.indexOf("sepsis") !== -1 || s.indexOf("septic") !== -1) return "Sepsis";
    if (s.indexOf("neuro") !== -1 || s.indexOf("tbi") !== -1 || s.indexOf("icp") !== -1) return "Neurocritical Care";
    if (s.indexOf("acid") !== -1 || s.indexOf("abg") !== -1) return "Acid-Base Disorders";
    if (s.indexOf("renal") !== -1 || s.indexOf("kidney") !== -1) return "Renal Critical Care";
    if (s.indexOf("cpr") !== -1 || s.indexOf("acls") !== -1 || s.indexOf("resuscit") !== -1) return "ACLS / CPR";
    if (s.indexOf("infect") !== -1 || s.indexOf("antibi") !== -1 || s.indexOf("pneumon") !== -1) return "Infectious Diseases";
    if (s.indexOf("toxico") !== -1 || s.indexOf("poison") !== -1) return "Toxicology";
    if (s.indexOf("trauma") !== -1 || s.indexOf("burn") !== -1) return "Trauma & Burns";
    if (s.indexOf("nutrit") !== -1 || s.indexOf("gastro") !== -1 || s.indexOf("gi") !== -1) return "Nutrition & GI";
    if (s.indexOf("obstetric") !== -1 || s.indexOf("pregnan") !== -1 || s.indexOf("maternal") !== -1) return "Obstetric Critical Care";
    if (s.indexOf("electrolyt") !== -1 || s.indexOf("sodium") !== -1 || s.indexOf("potassium") !== -1 || s.indexOf("calcium") !== -1) return "Electrolytes & Metabolic";
    if (s.indexOf("hematol") !== -1 || s.indexOf("thromb") !== -1 || s.indexOf("platelet") !== -1) return "Hematology & Transfusion";
    if (s.indexOf("procedur") !== -1 || s.indexOf("monitor") !== -1 || s.indexOf("catheter") !== -1) return "ICU Procedures & Monitoring";
    if (s.indexOf("pharm") !== -1 || s.indexOf("drug") !== -1 || s.indexOf("chemo") !== -1) return "Pharmacology & Oncology";
    return raw || "Miscellaneous";
  }

  function getSanitizedReference(refObj) {
    if (!refObj) return { url: "", label: "" };
    var rawUrl = (refObj.url || "").trim();
    var rawLabel = (refObj.label || "").trim();
    var lowerUrl = rawUrl.toLowerCase();
    var lowerLabel = rawLabel.toLowerCase();

    var isPromoUrl = lowerUrl.indexOf("youtu") !== -1 || lowerUrl.indexOf("doctutorials") !== -1;
    var isPromoLabel = lowerLabel.indexOf("doctutorials") !== -1 || lowerLabel.indexOf("youtube") !== -1;

    var validUrl = isPromoUrl ? "" : rawUrl;
    var validLabel = isPromoLabel ? "" : rawLabel;

    return { url: validUrl, label: validLabel };
  }

  // State
  var state = {
    mcqs: [],             // All loaded MCQs
    chapters: [],         // All chapters
    topics: [],           // All topics
    viewMode: "directory",// "directory" | "practice" | "builder" | "exam" | "results" | "review" | "pyq"
    practiceFilter: {
      chapterId: "",
      topicId: "",
      exam: "all",
      difficulty: "all",
      view: "all",        // "all" | "bookmarks" | "incorrect" | "pyq" | "recall2025"
      search: ""
    },
    pyq: {
      exam: "NEET-SS",    // "NEET-SS" | "INI-SS" | "INI-CET-SS-2026" | "all"
      year: "all",        // "all" | "2025" | "2024"
      mode: "topic",      // "topic" | "all" | "frequent"
      topic: "all",       // "all" | normalized topic string
      statusFilter: "all",// "all" | "unattempted" | "correct" | "incorrect" | "revealed" | "bookmarked"
      search: "",
      currentIndex: 0,    // One-question-per-page active index
      targetQid: "",      // Deep-linked or restored question ID
      navigatorOpen: false,
      filtersOpen: false, // Collapsible filter drawer on mobile
      answerRevealed: {}, // questionId -> boolean (INDEPENDENT from explanationExpanded)
      explanationExpanded: {}, // questionId -> boolean (INDEPENDENT from answerRevealed)
      evidenceOpen: {},   // questionId -> boolean (Evidence Details panel)
      expanded: {},       // Legacy compatibility map
      faqExamFilter: "all", // "all" | "NEET-SS" | "INI-SS" | "INI-CET-SS-2026"
      faqSort: "freq",      // "freq" | "name"
      faqSearch: ""
    },
    practiceIndex: 0,
    practiceList: [],
    // Active Exam / Custom Test Session
    exam: {
      id: null,
      title: "Custom Mock Test",
      questions: [],
      currentIndex: 0,
      userAnswers: {},    // questionId -> selectedOption (0, 1, 2, 3)
      markedForReview: {},// questionId -> true
      startTime: null,
      timerDuration: 0,   // seconds, 0 = untimed
      timerRemaining: 0,
      timerInterval: null,
      isSubmitted: false,
      results: null
    },
    answers: {},          // Overall question practice answers { qId: { selected, correct, revealed, completed, updatedAt } }
    bookmarks: {},        // questionId -> true
    syncStatus: {
      syncing: false,
      lastSyncedAt: null,
      error: null
    },
    loading: true,
    error: null,
    paletteOpen: false
  };

  var loadPromise = null;
  var container = null;
  var hasWiredKeydown = false;
  var hasWiredWorkspaceEvents = false;
  var pyqSearchDebounceTimer = null;
  var faqSearchDebounceTimer = null;

  // Restore LocalStorage
  try {
    var savedAnswers = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (savedAnswers) state.answers = JSON.parse(savedAnswers) || {};
  } catch (_) { state.answers = {}; }

  try {
    var savedBookmarks = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    if (savedBookmarks) state.bookmarks = JSON.parse(savedBookmarks) || {};
  } catch (_) { state.bookmarks = {}; }

  try {
    var savedPyqPos = localStorage.getItem(STORAGE_PYQ_POS_KEY);
    if (savedPyqPos) {
      var parsedPos = JSON.parse(savedPyqPos);
      if (parsedPos && typeof parsedPos === "object") {
        if (parsedPos.exam) state.pyq.exam = parsedPos.exam;
        if (parsedPos.year) state.pyq.year = parsedPos.year;
        if (parsedPos.topic) state.pyq.topic = parsedPos.topic;
        if (parsedPos.statusFilter) state.pyq.statusFilter = parsedPos.statusFilter;
        if (typeof parsedPos.currentIndex === "number" && parsedPos.currentIndex >= 0) {
          state.pyq.currentIndex = parsedPos.currentIndex;
        }
        if (parsedPos.targetQid) state.pyq.targetQid = parsedPos.targetQid;
      }
    }
  } catch (_) {}

  // Hydrate revealed state from persisted progress without ever expanding explanations automatically
  Object.keys(state.answers).forEach(function (qId) {
    var rec = state.answers[qId];
    if (rec && (rec.revealed || typeof rec.selected === "number")) {
      state.pyq.answerRevealed[qId] = true;
    }
  });

  // Check if incomplete exam was saved
  try {
    var savedTest = localStorage.getItem(STORAGE_TEST_KEY);
    if (savedTest) {
      var parsedTest = JSON.parse(savedTest);
      if (parsedTest && parsedTest.questions && parsedTest.questions.length && !parsedTest.isSubmitted) {
        state.exam = parsedTest;
        // Don't auto-launch exam, but keep state available
      }
    }
  } catch (_) {}

  function persistProgress() {
    try { localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(state.answers)); } catch (_) {}
  }
  function persistBookmarks() {
    try { localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(state.bookmarks)); } catch (_) {}
  }
  function persistPyqPosition(activeQid) {
    try {
      localStorage.setItem(STORAGE_PYQ_POS_KEY, JSON.stringify({
        exam: state.pyq.exam,
        year: state.pyq.year,
        topic: state.pyq.topic,
        statusFilter: state.pyq.statusFilter,
        currentIndex: state.pyq.currentIndex,
        targetQid: activeQid || state.pyq.targetQid || ""
      }));
    } catch (_) {}
  }
  function persistExam() {
    try {
      if (state.exam && state.exam.questions && state.exam.questions.length) {
        localStorage.setItem(STORAGE_TEST_KEY, JSON.stringify(state.exam));
      } else {
        localStorage.removeItem(STORAGE_TEST_KEY);
      }
    } catch (_) {}
  }

  // Independent Question State Helpers
  function getQuestionRecord(qId) {
    return (qId && state.answers[qId]) ? state.answers[qId] : null;
  }

  function isQuestionAttempted(qId) {
    var rec = getQuestionRecord(qId);
    return !!(rec && typeof rec.selected === "number" && rec.selected >= 0);
  }

  function isQuestionRevealed(qId) {
    var rec = getQuestionRecord(qId);
    return !!(state.pyq.answerRevealed[qId] || (rec && rec.revealed) || isQuestionAttempted(qId));
  }

  function isQuestionCompleted(qId) {
    var rec = getQuestionRecord(qId);
    return !!(state.pyq.answerRevealed[qId] || (rec && (rec.completed || rec.revealed || isQuestionAttempted(qId))));
  }

  function isExplanationExpanded(qId) {
    return Boolean(state.pyq.explanationExpanded[qId]);
  }

  function getQuestionStatus(qId) {
    var rec = getQuestionRecord(qId);
    if (rec && typeof rec.selected === "number" && rec.selected >= 0) {
      return rec.correct ? "correct" : "incorrect";
    }
    if (isQuestionRevealed(qId)) return "revealed";
    return "unattempted";
  }

  // Authenticated Account Progress & Bookmark Sync
  function isUserAuthenticated() {
    return !!(window.KN_WORKSPACE && typeof window.KN_WORKSPACE.isLoggedIn === "function" && window.KN_WORKSPACE.isLoggedIn());
  }

  function getAuthHeaders() {
    var headers = { "Content-Type": "application/json" };
    if (window.KN_WORKSPACE && typeof window.KN_WORKSPACE.getToken === "function") {
      var tok = window.KN_WORKSPACE.getToken();
      if (tok) headers["Authorization"] = "Bearer " + tok;
    }
    return headers;
  }

  function syncQuestionProgressToServer(items) {
    if (!isUserAuthenticated() || (typeof navigator !== "undefined" && navigator.onLine === false)) return Promise.resolve(false);
    var payload = Array.isArray(items) ? { items: items } : items;
    state.syncStatus.syncing = true;
    return fetch("/api/user/pyq-progress", {
      method: "POST",
      headers: getAuthHeaders(),
      credentials: "include",
      body: JSON.stringify(payload)
    }).then(function (res) {
      state.syncStatus.syncing = false;
      if (res.ok) {
        state.syncStatus.lastSyncedAt = new Date().toISOString();
        state.syncStatus.error = null;
        return true;
      }
      return false;
    }).catch(function () {
      state.syncStatus.syncing = false;
      return false;
    });
  }

  function syncQuestionBookmarkToServer(qObj, isNowBookmarked) {
    if (!isUserAuthenticated() || !qObj || !qObj.id) return;
    var normId = "question:" + qObj.id;
    var headers = getAuthHeaders();
    if (isNowBookmarked) {
      fetch("/api/user/bookmarks/toggle", {
        method: "POST",
        headers: headers,
        credentials: "include",
        body: JSON.stringify({
          content_id: normId,
          content_type: "question",
          title: (qObj.question || "").slice(0, 90) || qObj.id,
          route: "study.html?view=pyq&qid=" + encodeURIComponent(qObj.id),
          category: getPYQTopic(qObj),
          metadata: { exam: getPYQExam(qObj), year: getPYQYear(qObj), qid: qObj.id }
        })
      }).then(function (r) { return r.json().catch(function () { return null; }); }).then(function (data) {
        // Ensure idempotency if server previously had it and toggled it off
        if (data && data.success && data.bookmarked === false) {
          return fetch("/api/user/bookmarks/toggle", {
            method: "POST",
            headers: headers,
            credentials: "include",
            body: JSON.stringify({
              content_id: normId,
              content_type: "question",
              title: (qObj.question || "").slice(0, 90) || qObj.id,
              route: "study.html?view=pyq&qid=" + encodeURIComponent(qObj.id),
              category: getPYQTopic(qObj),
              metadata: { exam: getPYQExam(qObj), year: getPYQYear(qObj), qid: qObj.id }
            })
          });
        }
      }).catch(function () {});
    } else {
      fetch("/api/user/bookmarks/" + encodeURIComponent(normId), {
        method: "DELETE",
        headers: headers,
        credentials: "include"
      }).catch(function () {});
    }
  }

  function pullAuthenticatedProgress() {
    if (!isUserAuthenticated() || (typeof navigator !== "undefined" && navigator.onLine === false)) return Promise.resolve();
    state.syncStatus.syncing = true;
    var headers = getAuthHeaders();
    return Promise.all([
      fetch("/api/user/pyq-progress", { method: "GET", headers: headers, credentials: "include" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; }),
      fetch("/api/user/bookmarks?type=question", { method: "GET", headers: headers, credentials: "include" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ]).then(function (results) {
      state.syncStatus.syncing = false;
      var progData = results[0];
      var bmData = results[1];
      var changed = false;
      var localOnlyToPush = [];

      if (progData && progData.success && progData.progress) {
        var serverProg = progData.progress;
        Object.keys(serverProg).forEach(function (qId) {
          var srv = serverProg[qId];
          var loc = state.answers[qId];
          if (!loc || (srv && typeof srv.selected === "number" && typeof loc.selected !== "number")) {
            state.answers[qId] = {
              selected: srv.selected,
              correct: srv.correct,
              revealed: Boolean(srv.revealed),
              completed: Boolean(srv.completed),
              updatedAt: srv.updatedAt || Date.now()
            };
            if (srv.revealed || typeof srv.selected === "number") {
              state.pyq.answerRevealed[qId] = true;
            }
            changed = true;
          }
        });

        // Push local records missing on server
        Object.keys(state.answers).forEach(function (qId) {
          var loc = state.answers[qId];
          var srv = serverProg[qId];
          if (loc && (!srv || (typeof loc.selected === "number" && typeof srv.selected !== "number"))) {
            localOnlyToPush.push({
              questionId: qId,
              selected: typeof loc.selected === "number" ? loc.selected : null,
              correct: typeof loc.correct === "boolean" ? loc.correct : null,
              revealed: Boolean(loc.revealed || state.pyq.answerRevealed[qId]),
              completed: Boolean(loc.completed || loc.revealed || typeof loc.selected === "number")
            });
          }
        });
      }

      if (bmData && bmData.success && Array.isArray(bmData.bookmarks)) {
        bmData.bookmarks.forEach(function (b) {
          if (b && b.content_id && b.content_id.indexOf("question:") === 0) {
            var qId = b.content_id.slice("question:".length);
            if (!state.bookmarks[qId]) {
              state.bookmarks[qId] = true;
              changed = true;
            }
          }
        });
      }

      if (localOnlyToPush.length) {
        syncQuestionProgressToServer(localOnlyToPush.slice(0, 200));
      }
      if (changed) {
        persistProgress();
        persistBookmarks();
        state.syncStatus.lastSyncedAt = new Date().toISOString();
        if (container) render();
      } else if (progData && progData.success) {
        state.syncStatus.lastSyncedAt = new Date().toISOString();
        if (container && state.viewMode === "pyq") {
          var syncBadge = container.querySelector("#knPyqSyncStatus");
          if (syncBadge) syncBadge.textContent = "Synced";
        }
      }
    }).catch(function () {
      state.syncStatus.syncing = false;
    });
  }

  // Helpers
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function letterAt(i) {
    if (typeof i !== "number" || i < 0 || i > 25) return "?";
    return String.fromCharCode(65 + i);
  }

  function correctIndex(m) {
    var a = String(m.answer || "").trim().toUpperCase();
    var code = a.charCodeAt(0) - 65;
    return (code >= 0 && m.options && code < m.options.length) ? code : -1;
  }

  function chapterObj(id) {
    return state.chapters.find(function (c) { return String(c.id) === String(id); }) || null;
  }

  function chapterTitle(id) {
    var ch = chapterObj(id);
    return ch ? ch.title : "Chapter " + id;
  }

  function topicObj(id) {
    return state.topics.find(function (t) { return t.id === id; }) || null;
  }

  function topicTitle(id) {
    var tp = topicObj(id);
    return tp ? tp.title : id;
  }

  function getStudyLink(topicId, chapterId) {
    if (topicId && TOPIC_TO_STUDY[topicId]) {
      return "study.html?topic=" + encodeURIComponent(TOPIC_TO_STUDY[topicId]);
    }
    return "study.html?domain=critical";
  }

  function triggerHaptic() {
    try {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      if (navigator.vibrate) navigator.vibrate(8);
    } catch (_) {}
  }

  // ── Data Loader ──────────────────────────────────────────────────────────
  function mergeMcqs(arrays) {
    var seen = {};
    var out = [];
    arrays.forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (m) {
        if (!m || !m.id || seen[m.id]) return;
        seen[m.id] = true;
        out.push(m);
      });
    });
    out.sort(function (a, b) {
      if (a.chapterId !== b.chapterId) return (a.chapterId || 0) - (b.chapterId || 0);
      return String(a.id).localeCompare(String(b.id));
    });
    return out;
  }

  function loadData() {
    if (loadPromise) return loadPromise;

    state.loading = true;
    var fetchJson = function (url) {
      return fetch(url).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status + " fetching " + url);
        return res.json();
      });
    };

    loadPromise = Promise.all([
      fetchJson(CHAPTERS_FILE).catch(function () { return []; }),
      fetchJson(TOPICS_FILE).catch(function () { return []; }),
      fetchJson(MASTER_MCQ_FILE).catch(function () {
        // Fallback to chunks only if master file fails
        return Promise.all(CHUNK_FILES.map(function (c) {
          return fetchJson(c).catch(function () { return []; });
        })).then(function (chunkResults) {
          return [].concat.apply([], chunkResults);
        });
      })
    ]).then(function (results) {
      var chaps = results[0] || [];
      var topics = results[1] || [];
      var rawMcqs = results[2] || [];

      var merged = mergeMcqs([rawMcqs]);
      state.mcqs = merged;
      state.chapters = Array.isArray(chaps) ? chaps : [];
      state.topics = Array.isArray(topics) ? topics : [];
      state.loading = false;
      state.error = merged.length ? null : new Error("No MCQ data found.");

      filterPracticeList();
      return merged;
    }).catch(function (err) {
      state.loading = false;
      state.error = err || new Error("Failed to load MCQs");
      return [];
    });

    return loadPromise;
  }

  // ── Practice List Filtering ──────────────────────────────────────────────
  function filterPracticeList() {
    var f = state.practiceFilter;
    var ch = f.chapterId;
    var tp = f.topicId;
    var ex = f.exam;
    var df = f.difficulty;
    var vf = f.view;
    var sq = (f.search || "").trim().toLowerCase();

    state.practiceList = state.mcqs.filter(function (m) {
      if (vf === "recall2025") {
        if (m.sourceType !== "neet-ss-2025-recall" && (!m.tags || m.tags.indexOf("NEET SS CC 2025") === -1)) return false;
      } else if (vf === "recall2024") {
        if (m.sourceType !== "neet-ss-2024-recall" && (!m.tags || m.tags.indexOf("NEET SS CC 2024") === -1)) return false;
      } else if (vf === "pyq") {
        if (!isPYQ(m)) return false;
        var pExam = state.pyq.exam || "NEET-SS";
        if (pExam !== "all" && getPYQExam(m) !== pExam) return false;
        if (pExam === "NEET-SS") {
          if (state.pyq.year === "2025" && getPYQYear(m) !== 2025) return false;
          if (state.pyq.year === "2024" && getPYQYear(m) !== 2024) return false;
        }
        if (state.pyq.topic && state.pyq.topic !== "all" && getPYQTopic(m) !== state.pyq.topic) return false;
      }
      if (!tp && ch && String(m.chapterId) !== String(ch)) return false;
      if (tp) {
        if (Array.isArray(tp)) {
          if (tp.indexOf(m.topicId) === -1) return false;
        } else if (m.topicId !== tp) {
          return false;
        }
      }
      if (ex === "NEET-SS-2025-RECALL") {
        if (m.sourceType !== "neet-ss-2025-recall" && (!m.tags || m.tags.indexOf("NEET SS CC 2025") === -1)) return false;
      } else if (ex === "NEET-SS-2024-RECALL") {
        if (m.sourceType !== "neet-ss-2024-recall" && (!m.tags || m.tags.indexOf("NEET SS CC 2024") === -1)) return false;
      } else if (ex === "INI-SS-2025-RECALL" || ex === "INI-SS-NOV2025-RECALL") {
        if (m.sourceType !== "ini-ss-nov2025-recall" && (!m.tags || m.tags.indexOf("INI SS CC Nov 2025") === -1)) return false;
      } else if (ex === "INI-CET-SS-2026-RECALL" || ex === "INICET-SS-2026-RECALL") {
        if (m.sourceType !== "ini-cet-ss-2026-recall" && (!m.tags || m.tags.indexOf("INI-CET SS 2026") === -1)) return false;
      } else if (ex === "NEET-SS-PYQ") {
        if (!isPYQ(m) || getPYQExam(m) !== "NEET-SS") return false;
      } else if (ex === "INI-SS-PYQ") {
        if (!isPYQ(m) || getPYQExam(m) !== "INI-SS") return false;
      } else if (ex === "INI-CET-SS-2026-PYQ") {
        if (!isPYQ(m) || getPYQExam(m) !== "INI-CET-SS-2026") return false;
      } else if (ex !== "all" && m.exam !== ex) {
        return false;
      }
      if (df !== "all" && m.difficulty !== df) return false;
      if (vf === "bookmarks" && !state.bookmarks[m.id]) return false;
      if (vf === "incorrect") {
        if (!isQuestionAttempted(m.id)) return false;
        var ans = state.answers[m.id];
        if (!ans || ans.correct) return false;
      }
      if (sq) {
        var tagStr = (m.tags || []).join(" ");
        var qText = (m.question + " " + (m.options || []).join(" ") + " " + (m.explanation || "") + " " + tagStr + " " + (m.concept_tested || "")).toLowerCase();
        if (qText.indexOf(sq) === -1) return false;
      }
      return true;
    });

    if (state.practiceIndex < 0 || state.practiceIndex >= state.practiceList.length) {
      state.practiceIndex = 0;
    }
  }

  function getPyqExamCounts() {
    var neetAll = 0, neet2025 = 0, neet2024 = 0, iniAll = 0, iniCet2026 = 0;
    state.mcqs.forEach(function (m) {
      if (!isPYQ(m)) return;
      var ex = getPYQExam(m);
      if (ex === "INI-CET-SS-2026") {
        iniCet2026++;
      } else if (ex === "INI-SS") {
        iniAll++;
      } else {
        neetAll++;
        var yr = getPYQYear(m);
        if (yr === 2025) neet2025++;
        if (yr === 2024) neet2024++;
      }
    });
    return {
      neetAll: neetAll,
      neet2025: neet2025,
      neet2024: neet2024,
      iniAll: iniAll,
      iniCet2026: iniCet2026,
      total: neetAll + iniAll + iniCet2026
    };
  }

  function isDarkThemeActive() {
    try {
      return !!(document.body && document.body.classList && document.body.classList.contains("dark"));
    } catch (_) {
      return true;
    }
  }

  function toggleGlobalTheme() {
    try {
      var currentlyDark = isDarkThemeActive();
      var nextTheme = currentlyDark ? "light" : "dark";
      if (document.body && document.body.classList) document.body.classList.toggle("dark", nextTheme === "dark");
      if (document.documentElement && document.documentElement.classList) document.documentElement.classList.toggle("dark", nextTheme === "dark");
      var viewer = document.getElementById("knSpatialViewer");
      if (viewer && viewer.classList) viewer.classList.toggle("dark", nextTheme === "dark");
      try { localStorage.setItem("kn-theme", nextTheme); } catch (_) {}
      if (document.querySelectorAll) {
        document.querySelectorAll("#themeBtn, #themeBtn3d, .theme-btn, [data-theme-btn]").forEach(function (b) {
          b.textContent = nextTheme === "dark" ? "☀" : "☾";
          b.setAttribute("aria-label", nextTheme === "dark" ? "Switch to light mode" : "Switch to dark mode");
        });
      }
    } catch (_) {}
  }

  function renderPyqTopBarHTML() {
    var isDark = isDarkThemeActive();
    var isLoggedIn = isUserAuthenticated();
    var user = isLoggedIn && window.KN_WORKSPACE && typeof window.KN_WORKSPACE.getUser === "function"
      ? window.KN_WORKSPACE.getUser()
      : null;

    var examLabel = "NEET-SS";
    if (state.pyq.exam === "INI-SS") examLabel = "INI-SS";
    else if (state.pyq.exam === "INI-CET-SS-2026") examLabel = "INI-CET SS";
    else if (state.pyq.exam === "all") examLabel = "All Exams";

    var subjectCrumb = (state.pyq.topic && state.pyq.topic !== "all")
      ? state.pyq.topic
      : "Critical Care";
    if (state.pyq.mode === "frequent") {
      subjectCrumb = "High-Yield Topics";
    }

    var profileBtnHTML = "";
    if (isLoggedIn && user) {
      var displayName = (user.name || user.email || "Doctor").split(" ")[0];
      var initials = displayName.slice(0, 2).toUpperCase();
      profileBtnHTML = (
        '<button type="button" class="kn-pyq-profile-pill is-authed" data-action="pyq-auth" title="Account &amp; Sync Status">' +
          '<span class="kn-pyq-avatar">' + esc(initials) + '</span>' +
          '<span class="kn-pyq-profile-name">' + esc(displayName) + '</span>' +
          '<span class="kn-pyq-sync-dot" id="knPyqSyncStatus" aria-label="Synced">' +
            (state.syncStatus.syncing ? 'Syncing' : 'Synced') +
          '</span>' +
        '</button>'
      );
    } else {
      profileBtnHTML = (
        '<button type="button" class="kn-pyq-profile-pill" data-action="pyq-auth" title="Sign in to sync your PYQ progress across devices">' +
          '<span class="kn-pyq-avatar">👤</span>' +
          '<span class="kn-pyq-profile-name">Sign In</span>' +
        '</button>'
      );
    }

    return (
      '<header class="kn-pyq-topbar" role="banner">' +
        '<div class="kn-pyq-topbar-left">' +
          '<a href="index.html" class="kn-pyq-brand-link" aria-label="KnockoutNotes Home">' +
            '<img src="knockoutnotes_icon.png" alt="KnockoutNotes" class="kn-pyq-brand-logo" width="32" height="32" decoding="sync">' +
          '</a>' +
          '<div class="kn-pyq-breadcrumb-wrap">' +
            '<nav class="kn-pyq-breadcrumb" aria-label="Breadcrumb">' +
              '<span class="kn-pyq-crumb-root">PYQ</span>' +
              '<span class="kn-pyq-crumb-sep" aria-hidden="true">/</span>' +
              '<span class="kn-pyq-crumb-mid">' + esc(examLabel) + '</span>' +
              '<span class="kn-pyq-crumb-sep" aria-hidden="true">/</span>' +
              '<span class="kn-pyq-crumb-active">' + esc(subjectCrumb) + '</span>' +
            '</nav>' +
            '<h1 class="kn-pyq-topbar-title">' + esc(examLabel) + ' Critical Care PYQs</h1>' +
          '</div>' +
        '</div>' +
        '<div class="kn-pyq-topbar-actions">' +
          '<button type="button" class="kn-pyq-icon-pill kn-pyq-freq-mini ' + (state.pyq.mode === "frequent" ? "is-active" : "") + '" data-action="pyq-set-mode" data-mode="' + (state.pyq.mode === "frequent" ? "topic" : "frequent") + '" title="Frequently Asked Topics Analysis">' +
            '<span>🔥</span><span class="kn-pyq-hide-xs">High-Yield</span>' +
          '</button>' +
          '<button type="button" class="kn-pyq-icon-pill" data-action="go-builder" title="Create Custom Mock Test">' +
            '<span>⚡</span><span class="kn-pyq-hide-sm">Mock Test</span>' +
          '</button>' +
          '<button type="button" class="kn-pyq-icon-pill" data-action="toggle-theme" aria-label="' + (isDark ? 'Switch to light mode' : 'Switch to dark mode') + '" title="Toggle Light / Dark Mode">' +
            '<span id="knPyqThemeIcon">' + (isDark ? '☀' : '☾') + '</span>' +
          '</button>' +
          profileBtnHTML +
          '<button type="button" class="kn-pyq-icon-pill kn-pyq-exit-pill" data-action="exit-to-study" title="Return to Study Mode">' +
            '<span>←</span><span class="kn-pyq-hide-xs">Study</span>' +
          '</button>' +
        '</div>' +
      '</header>'
    );
  }

  // ── UI: Top Bar & Navigation ──────────────────────────────────
  function renderTopBar() {
    var isExam = state.viewMode === "exam";
    var isResults = state.viewMode === "results";
    var isReview = state.viewMode === "review";
    var isPyq = state.viewMode === "pyq";

    if (isPyq) {
      return renderPyqTopBarHTML();
    }

    var title = "NEET-SS / INI-SS Critical Care MCQ Master Engine";
    var totalCount = state.mcqs.length || 505;
    var sub = totalCount + " Verified Examination Questions & Landmark Trials";

    if (isExam) {
      title = state.exam.title || "Custom Examination";
      sub = "Live Test Mode · Q " + (state.exam.currentIndex + 1) + " of " + state.exam.questions.length;
    } else if (isResults) {
      title = "Examination Performance Analytics";
      sub = "Scorecard & Clinical Topic Diagnostic";
    } else if (isReview) {
      title = "Post-Test In-Depth Review";
      sub = "Rationales, Why-Wrong & Study Links";
    }

    var actions = '';
    if (isExam) {
      actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--danger kn-mcq-btn--sm" data-action="submit-exam">Finish &amp; Submit Test</button>';
    } else if (isResults) {
      actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="go-directory">Directory</button>';
      actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent kn-mcq-btn--sm" data-action="go-builder">New Custom Test</button>';
    } else {
      actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent kn-mcq-btn--sm" data-action="go-pyq">🎯 PYQs</button>';
      actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary kn-mcq-btn--sm" data-action="go-builder">⚡ Create Custom Test</button>';
      if (state.viewMode !== "directory") {
        actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="go-directory">All Chapters</button>';
      }
    }
    actions += '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm kn-mcq-btn--study-exit" data-action="exit-to-study" title="Return to Study Mode">← Study Mode</button>';

    return (
      '<header class="kn-mcq-topbar">' +
        '<div class="kn-mcq-brand-wrap">' +
          '<div class="kn-mcq-brand-icon">📝</div>' +
          '<div>' +
            '<h1 class="kn-mcq-topbar-title">' + esc(title) + '</h1>' +
            '<div class="kn-mcq-topbar-sub">' + esc(sub) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="kn-mcq-topbar-actions">' + actions + '</div>' +
      '</header>'
    );
  }

  // ── UI: Chapter Directory View ──────────────────────────────────────────
  function renderDirectoryView() {
    var totalQuestions = state.mcqs.length;
    var answeredCount = 0;
    var correctCount = 0;

    state.mcqs.forEach(function (m) {
      if (isQuestionAttempted(m.id)) {
        answeredCount++;
        if (state.answers[m.id].correct) correctCount++;
      }
    });

    var accuracy = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;
    var bookmarkedCount = Object.keys(state.bookmarks).length;

    // In-progress test banner for interrupted/resumable exams
    var resumeBannerHTML = "";
    if (state.exam && state.exam.questions && state.exam.questions.length && !state.exam.isSubmitted) {
      var examAnsCount = Object.keys(state.exam.userAnswers || {}).length;
      var examTotalQ = state.exam.questions.length;
      resumeBannerHTML = (
        '<div class="kn-mcq-resume-banner" style="margin-bottom:20px; padding:16px 20px; background:linear-gradient(135deg, rgba(2,132,199,0.12), rgba(14,165,233,0.06)); border:1.5px solid rgba(2,132,199,0.3); border-radius:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">' +
          '<div style="display:flex; align-items:center; gap:12px;">' +
            '<span style="font-size:24px;">⏱️</span>' +
            '<div>' +
              '<div style="font-weight:800; font-size:15px; color:var(--text-primary,#0f172a);">In-Progress Mock Test Detected</div>' +
              '<div style="font-size:13px; color:var(--text-secondary,#475569);">' + esc(state.exam.title) + ' · ' + examAnsCount + ' of ' + examTotalQ + ' answered</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; gap:8px;">' +
            '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="resume-exam" style="font-weight:700;">Resume Test →</button>' +
            '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="discard-exam" style="color:var(--mcq-danger,#ef4444); background:transparent; border-color:rgba(239,68,68,0.3);">Discard</button>' +
          '</div>' +
        '</div>'
      );
    }

    // Hero & Stats
    var html = (
      resumeBannerHTML +
      '<section class="kn-mcq-hero">' +
        '<div class="kn-mcq-hero-badges">' +
          '<span class="kn-mcq-badge kn-mcq-badge--ch">🏥 CRITICAL CARE</span>' +
          '<span class="kn-mcq-badge kn-mcq-badge--exam">NEET-SS &amp; INI-SS</span>' +
          '<span class="kn-mcq-badge">2026 EVIDENCE REVISED</span>' +
        '</div>' +
        '<h2 class="kn-mcq-hero-title">Dedicated <span>NEET-SS / INI-SS</span> Question Platform</h2>' +
        '<p class="kn-mcq-hero-desc">' +
          'Comprehensive multi-chapter practice engine for MD/DNB Anaesthesia and Critical Care subspecialty aspirants. ' +
          'Solve chapter-wise authentic questions with why-wrong options, clinical pearls, and landmark citations, ' +
          'or configure timed custom tests tailored to your weak areas.' +
        '</p>' +
        '<div class="kn-mcq-hero-actions">' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="practice-all">Solve All ' + totalQuestions + ' MCQs</button>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent" data-action="go-pyq" style="background: linear-gradient(135deg, #0284c7, #0369a1); box-shadow: 0 4px 14px rgba(2, 132, 199, 0.35); font-weight:800;">🎯 NEET SS Critical Care PYQs (' + (state.mcqs.filter(isPYQ).length || 190) + ')</button>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent" data-action="go-builder">⚡ Build Custom Mock Test</button>' +
          '<button type="button" class="kn-mcq-btn" data-action="practice-filter-view" data-view="bookmarks">⭐ Starred (' + bookmarkedCount + ')</button>' +
          '<button type="button" class="kn-mcq-btn" data-action="practice-filter-view" data-view="incorrect">❌ Mistakes (' + (answeredCount - correctCount) + ')</button>' +
        '</div>' +
      '</section>' +

      '<section class="kn-mcq-stats-strip">' +
        '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val">' + totalQuestions + '</span><span class="kn-mcq-stat-label">Total Questions</span></div>' +
        '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val" style="color:#0284c7;">' + (state.mcqs.filter(isPYQ).length || 190) + '</span><span class="kn-mcq-stat-label">PYQ Bank</span></div>' +
        '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val">' + answeredCount + '</span><span class="kn-mcq-stat-label">Solved</span></div>' +
        '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val" style="color:var(--mcq-success);">' + correctCount + '</span><span class="kn-mcq-stat-label">Correct</span></div>' +
        '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val">' + accuracy + '%</span><span class="kn-mcq-stat-label">Accuracy</span></div>' +
        '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val" style="color:#f59e0b;">' + bookmarkedCount + '</span><span class="kn-mcq-stat-label">Bookmarks</span></div>' +
      '</section>'
    );

    // Search and Filters Bar
    html += (
      '<div class="kn-mcq-filter-bar">' +
        '<div class="kn-mcq-filter-group" style="flex:1;">' +
          '<div class="kn-mcq-search-box">' +
            '<span class="kn-mcq-search-icon">🔍</span>' +
            '<input type="search" placeholder="Search chapters, topics, formulas..." id="knMcqDirSearch" value="' + esc(state.practiceFilter.search) + '">' +
          '</div>' +
        '</div>' +
        '<div class="kn-mcq-filter-group">' +
          '<select class="kn-mcq-select" id="knMcqDirExamFilter">' +
            '<option value="all">All Exams (NEET-SS &amp; INI-SS)</option>' +
            '<option value="NEET-SS-PYQ"' + (state.practiceFilter.exam === "NEET-SS-PYQ" ? " selected" : "") + '>🎯 NEET-SS PYQs (190 MCQs)</option>' +
            '<option value="NEET-SS-2025-RECALL"' + (state.practiceFilter.exam === "NEET-SS-2025-RECALL" ? " selected" : "") + '>🎯 NEET-SS 2025 Recall (76 MCQs)</option>' +
            '<option value="NEET-SS-2024-RECALL"' + (state.practiceFilter.exam === "NEET-SS-2024-RECALL" ? " selected" : "") + '>🎯 NEET-SS 2024 Recall (114 MCQs)</option>' +
            '<option value="NEET-SS"' + (state.practiceFilter.exam === "NEET-SS" ? " selected" : "") + '>NEET-SS Only</option>' +
            '<option value="INI-SS"' + (state.practiceFilter.exam === "INI-SS" ? " selected" : "") + '>INI-SS Only</option>' +
          '</select>' +
          '<select class="kn-mcq-select" id="knMcqDirDiffFilter">' +
            '<option value="all">All Difficulties</option>' +
            '<option value="easy"' + (state.practiceFilter.difficulty === "easy" ? " selected" : "") + '>Easy</option>' +
            '<option value="moderate"' + (state.practiceFilter.difficulty === "moderate" ? " selected" : "") + '>Moderate</option>' +
            '<option value="difficult"' + (state.practiceFilter.difficulty === "difficult" ? " selected" : "") + '>Difficult</option>' +
          '</select>' +
        '</div>' +
      '</div>'
    );

    // Chapter Cards Grid
    var chapterCounts = {};
    var chapterCorrect = {};
    state.mcqs.forEach(function (m) {
      var cid = m.chapterId;
      chapterCounts[cid] = (chapterCounts[cid] || 0) + 1;
      if (isQuestionAttempted(m.id) && state.answers[m.id].correct) {
        chapterCorrect[cid] = (chapterCorrect[cid] || 0) + 1;
      }
    });

    var sq = (state.practiceFilter.search || "").toLowerCase().trim();
    var filteredChapters = state.chapters.filter(function (c) {
      if (!chapterCounts[c.id]) return false;
      if (!sq) return true;
      var txt = (c.title + " " + c.description + " chapter " + c.id).toLowerCase();
      return txt.indexOf(sq) !== -1;
    });

    html += '<div class="kn-mcq-chapter-grid">';
    filteredChapters.forEach(function (c) {
      var count = chapterCounts[c.id] || 0;
      var corr = chapterCorrect[c.id] || 0;
      var chPct = count ? Math.round((corr / count) * 100) : 0;

      html += (
        '<div class="kn-mcq-chapter-card" data-action="open-chapter" data-chapter-id="' + c.id + '">' +
          '<div class="kn-mcq-chapter-card-head">' +
            '<div class="kn-mcq-chapter-icon">' + (c.icon || "📖") + '</div>' +
            '<div class="kn-mcq-chapter-info">' +
              '<div class="kn-mcq-ch-num">Chapter ' + String(c.id).padStart(2, "0") + '</div>' +
              '<h3 class="kn-mcq-ch-title">' + esc(c.title) + '</h3>' +
            '</div>' +
          '</div>' +
          '<p class="kn-mcq-chapter-desc">' + esc(c.description || "") + '</p>' +
          '<div class="kn-mcq-chapter-footer">' +
            '<div class="kn-mcq-ch-pill">' + count + ' MCQs ' + (corr > 0 ? '· ' + corr + ' Solved (' + chPct + '%)' : '') + '</div>' +
            '<span class="kn-mcq-ch-action-arrow">Solve Chapter →</span>' +
          '</div>' +
        '</div>'
      );
    });
    html += '</div>';

    return html;
  }

  // ── UI: Custom Test Builder ──
  function renderBuilderView() {
    var chaptersList = state.chapters.filter(function (c) {
      return state.mcqs.some(function (m) { return m.chapterId === c.id; });
    });

    var html = (
      '<div class="kn-mcq-builder-card">' +
        '<div class="kn-mcq-builder-header">' +
          '<h2 class="kn-mcq-builder-title">⚡ Configure Custom NEET-SS / INI-SS Mock Test</h2>' +
          '<p class="kn-mcq-builder-sub">Select your target exam, chapters, question count, and time limits. Questions are randomized without repetition.</p>' +
        '</div>' +
        (state.exam && state.exam.questions && state.exam.questions.length && !state.exam.isSubmitted ?
          '<div style="margin-bottom:16px; padding:12px 16px; background:rgba(2,132,199,0.08); border:1px solid rgba(2,132,199,0.25); border-radius:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<span style="font-size:13px; font-weight:700;">Notice: You have an in-progress test (' + esc(state.exam.title) + '). Creating a new test will replace it.</span>' +
            '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm kn-mcq-btn--primary" data-action="resume-exam">Resume Current Test →</button>' +
          '</div>' : '') +

        '<div class="kn-mcq-builder-grid">' +
          // 1. Target Exam
          '<div class="kn-mcq-builder-field">' +
            '<label class="kn-mcq-builder-label">Target Examination</label>' +
            '<div class="kn-mcq-chips-row" id="builderExamGroup">' +
              '<div class="kn-mcq-chip is-selected" data-val="all">Both (NEET-SS + INI-SS)</div>' +
              '<div class="kn-mcq-chip" data-val="NEET-SS">NEET-SS Only</div>' +
              '<div class="kn-mcq-chip" data-val="INI-SS">INI-SS Only</div>' +
            '</div>' +
          '</div>' +

          // 2. Question Count
          '<div class="kn-mcq-builder-field">' +
            '<label class="kn-mcq-builder-label">Question Count</label>' +
            '<div class="kn-mcq-chips-row" id="builderCountGroup">' +
              '<div class="kn-mcq-chip" data-val="10">10 Questions</div>' +
              '<div class="kn-mcq-chip is-selected" data-val="25">25 Questions</div>' +
              '<div class="kn-mcq-chip" data-val="50">50 Questions</div>' +
              '<div class="kn-mcq-chip" data-val="100">100 Questions</div>' +
            '</div>' +
          '</div>' +

          // 3. Difficulty
          '<div class="kn-mcq-builder-field">' +
            '<label class="kn-mcq-builder-label">Difficulty Filter</label>' +
            '<div class="kn-mcq-chips-row" id="builderDiffGroup">' +
              '<div class="kn-mcq-chip is-selected" data-val="all">All Difficulties</div>' +
              '<div class="kn-mcq-chip" data-val="easy">Easy</div>' +
              '<div class="kn-mcq-chip" data-val="moderate">Moderate</div>' +
              '<div class="kn-mcq-chip" data-val="difficult">Difficult</div>' +
            '</div>' +
          '</div>' +

          // 4. Timer
          '<div class="kn-mcq-builder-field">' +
            '<label class="kn-mcq-builder-label">Examination Timer</label>' +
            '<div class="kn-mcq-chips-row" id="builderTimerGroup">' +
              '<div class="kn-mcq-chip is-selected" data-val="0">No Timer (Untimed)</div>' +
              '<div class="kn-mcq-chip" data-val="60">1 Min / Question</div>' +
              '<div class="kn-mcq-chip" data-val="90">1.5 Min / Question</div>' +
              '<div class="kn-mcq-chip" data-val="120">2 Min / Question</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // 5. Chapter Selection Multi-select
        '<div class="kn-mcq-builder-field" style="margin-bottom:24px;">' +
          '<div class="kn-mcq-builder-label">' +
            '<span>Included Chapters (31 Core Disciplines)</span>' +
            '<div style="display:flex; gap:8px;">' +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" id="btnSelectAllChaps">Select All</button>' +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" id="btnClearAllChaps">Clear</button>' +
            '</div>' +
          '</div>' +
          '<div class="kn-mcq-multiselect-box" id="builderChapsBox">'
    );

    chaptersList.forEach(function (c) {
      var qCount = state.mcqs.filter(function (m) { return m.chapterId === c.id; }).length;
      html += (
        '<label class="kn-mcq-check-row">' +
          '<input type="checkbox" name="builder_chapter" value="' + c.id + '" checked>' +
          '<span>Ch ' + String(c.id).padStart(2, "0") + ' · ' + esc(c.title) + ' (' + qCount + ' MCQs)</span>' +
        '</label>'
      );
    });

    html += (
          '</div>' +
        '</div>' +

        '<div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" id="btnLaunchCustomTest" style="font-size:15px; padding:12px 28px;">🚀 Launch Examination Now</button>' +
          '<button type="button" class="kn-mcq-btn" data-action="go-directory">Cancel</button>' +
        '</div>' +
      '</div>'
    );

    return html;
  }

  // ── UI: Single Practice Card View (Immediate Learning Feedback) ──
  function renderPracticeView() {
    var list = state.practiceList;
    var total = list.length;

    if (!total) {
      var isTopicFiltered = !!state.practiceFilter.topicId;
      var chId = state.practiceFilter.chapterId;
      var chCount = 0;
      if (chId) {
        chCount = state.mcqs.filter(function (m) {
          return String(m.chapterId) === String(chId);
        }).length;
      }

      var emptyTitle = isTopicFiltered
        ? "No topic-specific MCQs yet"
        : "No questions match your current filters";
      var emptyMsg = isTopicFiltered
        ? "Questions for this topic have not been added to the question bank yet. You can practice related questions from this chapter or explore the full question directory."
        : "Try clearing filters, switching chapters, or resetting search to view available MCQs.";

      var chapterBtnHTML = "";
      if (chId && chCount > 0) {
        chapterBtnHTML = (
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="practice-chapter" data-chapter-id="' + esc(chId) + '">' +
            'Practice Chapter ' + esc(chId) + ' MCQs (' + chCount + ' questions)' +
          '</button>'
        );
      }

      return (
        '<div class="kn-mcq-empty-box">' +
          '<div class="kn-mcq-empty-icon">📝</div>' +
          '<h3 class="kn-mcq-empty-title">' + esc(emptyTitle) + '</h3>' +
          '<p class="kn-mcq-empty-desc">' + esc(emptyMsg) + '</p>' +
          '<div class="kn-mcq-empty-actions">' +
            chapterBtnHTML +
            '<button type="button" class="kn-mcq-btn" data-action="go-directory">Browse All Chapters</button>' +
            '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent" data-action="go-builder">⚡ Build Custom Mock Test</button>' +
            '<button type="button" class="kn-mcq-btn" data-action="exit-to-study">← Return to Study Mode</button>' +
          '</div>' +
        '</div>'
      );
    }

    var m = list[state.practiceIndex];
    var isStarred = !!state.bookmarks[m.id];
    var ans = isQuestionAttempted(m.id) ? state.answers[m.id] : null;
    var cIdx = correctIndex(m);
    var pyqCnts = getPyqExamCounts();
    var countIniCet2026 = pyqCnts.iniCet2026;
    var countIniAll = pyqCnts.iniAll;
    var countNeetAll = pyqCnts.neetAll;
    var countNeet2025 = pyqCnts.neet2025;
    var countNeet2024 = pyqCnts.neet2024;

    // Filter controls
    var chapterSelectOpts = '<option value="">All Chapters (' + state.mcqs.length + ' MCQs)</option>';
    state.chapters.forEach(function (c) {
      var cnt = state.mcqs.filter(function (x) { return x.chapterId === c.id; }).length;
      if (!cnt) return;
      var sel = String(state.practiceFilter.chapterId) === String(c.id) ? " selected" : "";
      chapterSelectOpts += '<option value="' + c.id + '"' + sel + '>Ch ' + c.id + ' · ' + esc(c.title) + ' (' + cnt + ')</option>';
    });

    var topicBadgeHTML = "";
    if (state.practiceFilter.topicId) {
      var tpVal = state.practiceFilter.topicId;
      var tpName = Array.isArray(tpVal) ? (tpVal.length === 1 ? topicTitle(tpVal[0]) : tpVal.length + " Subtopics") : topicTitle(tpVal);
      topicBadgeHTML = (
        '<span class="kn-mcq-badge kn-mcq-badge--topic" style="font-size:12px; padding:6px 12px; font-weight:700;">' +
          'Topic Filter: ' + esc(tpName) + ' (' + total + ' MCQs)' +
        '</span>' +
        (state.practiceFilter.chapterId ? '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="practice-chapter" data-chapter-id="' + esc(state.practiceFilter.chapterId) + '" title="View all questions in this chapter">All Chapter MCQs</button>' : '')
      );
    }

    var pyqBanner = '';
    if (state.practiceFilter.view === "pyq") {
      var pExam = state.pyq.exam || "NEET-SS";
      var pyqYearLabel = "";
      if (pExam === "INI-CET-SS-2026") {
        pyqYearLabel = "April 2026 Session";
      } else if (pExam === "INI-SS") {
        pyqYearLabel = "November 2025 Session";
      } else {
        pyqYearLabel = state.pyq.year === "all" ? "All Years (2024 & 2025)" : ("Year " + state.pyq.year);
      }
      var bannerExamIcon = pExam === "INI-CET-SS-2026" ? "⭐ INI-CET SS" : (pExam === "INI-SS" ? "🏛️ INI-SS" : "🎯 NEET-SS");
      pyqBanner = (
        '<div class="kn-pyq-banner-bar">' +
          '<span>' + bannerExamIcon + ' Critical Care PYQs · ' + esc(pyqYearLabel) + ' (' + total + ' Questions)</span>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="pyq-return-to-explorer">🗂️ Switch to Topic Explorer</button>' +
        '</div>'
      );
    }

    var html = (
      pyqBanner +
      '<div class="kn-mcq-filter-bar">' +
        '<div class="kn-mcq-filter-group" style="flex:1; flex-wrap:wrap; gap:8px;">' +
          '<select class="kn-mcq-select" id="knPracticeChapSelect">' + chapterSelectOpts + '</select>' +
          (state.practiceFilter.chapterId || state.practiceFilter.topicId ? '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="practice-all" title="View all questions across all chapters">View All MCQs (' + state.mcqs.length + ')</button>' : '') +
          topicBadgeHTML +
          '<select class="kn-mcq-select" id="knPracticeViewSelect">' +
            '<option value="all"' + (state.practiceFilter.view === "all" ? " selected" : "") + '>All Questions (' + state.mcqs.length + ')</option>' +
            '<option value="pyq"' + (state.practiceFilter.view === "pyq" ? " selected" : "") + '>' +
              (state.pyq.exam === 'INI-CET-SS-2026' ? '⭐ INI-CET SS PYQs (April 2026 · ' + countIniCet2026 + ')' :
                (state.pyq.exam === 'INI-SS' ? '🏛️ INI-SS PYQs (Nov 2025 · ' + countIniAll + ')' :
                  ('🎯 NEET-SS PYQs (' + (state.pyq.year === 'all' ? 'All Years · ' + countNeetAll : (state.pyq.year === '2025' ? '2025 · ' + countNeet2025 : '2024 · ' + countNeet2024)) + ')')
                )
              ) +
            '</option>' +
            '<option value="bookmarks"' + (state.practiceFilter.view === "bookmarks" ? " selected" : "") + '>⭐ Bookmarked (' + Object.keys(state.bookmarks).length + ')</option>' +
            '<option value="incorrect"' + (state.practiceFilter.view === "incorrect" ? " selected" : "") + '>❌ Mistakes</option>' +
          '</select>' +
        '</div>' +
        '<div class="kn-mcq-filter-group">' +
          '<span style="font-size:13px; font-weight:750; color:var(--text-secondary);">' +
            'Question ' + (state.practiceIndex + 1) + ' of ' + total +
          '</span>' +
        '</div>' +
      '</div>' +

      '<article class="kn-mcq-qcard">' +
        '<div class="kn-mcq-qhead">' +
          '<div class="kn-mcq-badges">' +
            '<span class="kn-mcq-badge kn-mcq-badge--ch">Ch ' + m.chapterId + ' · ' + esc(chapterTitle(m.chapterId)) + '</span>' +
            '<span class="kn-mcq-badge kn-mcq-badge--topic">' + esc(topicTitle(m.topicId)) + '</span>' +
            '<span class="kn-mcq-badge kn-mcq-badge--diff" data-diff="' + esc(m.difficulty) + '">' + esc(m.difficulty) + '</span>' +
            (isPYQ(m) ?
              (getPYQExam(m) === "INI-CET-SS-2026" ?
                '<span class="kn-mcq-badge kn-mcq-badge--recall" style="background:#0d9488; color:#fff; font-weight:800; border-color:#14b8a6;">INI-CET SS April 2026</span>' :
                (getPYQExam(m) === "INI-SS" ?
                  '<span class="kn-mcq-badge kn-mcq-badge--recall" style="background:#4338ca; color:#fff; font-weight:800; border-color:#6366f1;">INI-SS CC Nov 2025</span>' :
                  '<span class="kn-mcq-badge kn-mcq-badge--recall" style="background:#0284c7; color:#fff; font-weight:800; border-color:#38bdf8;">' + (m.year === 2024 ? 'NEET SS CC 2024' : 'NEET SS CC 2025') + '</span>'
                )
              ) +
              '<span class="kn-mcq-badge" style="background:rgba(56,189,248,0.12); color:#0284c7; font-weight:700;">' + (m.question_status === 'exact_recall' ? '🎯 Exact Recall' : '🔬 Reconstructed') + '</span>' +
              '<span class="kn-mcq-badge" style="background:rgba(16,185,129,0.12); color:#059669; font-weight:700;">✓ Verified</span>' +
              '<span class="kn-mcq-badge" style="color:var(--text-secondary); font-size:10.5px;">' + (m.recall_confidence ? esc(m.recall_confidence) : 'Verified') + '</span>'
              : '<span class="kn-mcq-badge kn-mcq-badge--exam">' + esc(m.exam) + (m.year ? ' ' + m.year : '') + '</span>'
            ) +
          '</div>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="toggle-bookmark" data-id="' + m.id + '">' +
            (isStarred ? '★ Bookmarked' : '☆ Bookmark') +
          '</button>' +
        '</div>' +

        '<p class="kn-mcq-stem">' + esc(m.question) + '</p>' +

        '<div class="kn-mcq-options" role="group" aria-label="Options">'
    );

    m.options.forEach(function (opt, i) {
      var cls = "kn-mcq-opt";
      var mark = "";
      if (ans) {
        if (i === cIdx) {
          cls += " is-correct";
          mark = '<span class="kn-mcq-opt-mark" style="color:var(--mcq-success);">✓</span>';
        } else if (i === ans.selected) {
          cls += " is-wrong";
          mark = '<span class="kn-mcq-opt-mark" style="color:var(--mcq-danger);">✗</span>';
        }
      }

      html += (
        '<button type="button" class="' + cls + '" data-action="select-practice-option" data-idx="' + i + '"' + (ans ? ' disabled' : '') + '>' +
          '<span class="kn-mcq-opt-letter">' + letterAt(i) + '</span>' +
          '<span class="kn-mcq-opt-text">' + esc(opt) + '</span>' +
          mark +
        '</button>'
      );
    });

    html += '</div>';

    // Rationale section once answered
    if (ans) {
      var correctText = (cIdx >= 0 && m.options && m.options[cIdx])
        ? letterAt(cIdx) + ". " + m.options[cIdx]
        : (m.answer || "(Unspecified)");
      var bannerClass = ans.correct ? "is-correct" : "is-wrong";
      var bannerIcon = ans.correct ? "✓" : "✗";
      var bannerMsg = ans.correct
        ? "<strong>Correct!</strong> Well done."
        : "<strong>Incorrect.</strong> You chose " + letterAt(ans.selected) + ". Correct: <strong>" + esc(correctText) + "</strong>";

      html += (
        '<div class="kn-mcq-feedback">' +
          '<div class="kn-mcq-banner-result ' + bannerClass + '">' +
            '<span style="font-size:18px; font-weight:800;">' + bannerIcon + '</span>' +
            '<div>' + bannerMsg + '</div>' +
          '</div>' +

          '<div class="kn-mcq-sec-box">' +
            '<div class="kn-mcq-sec-title">📖 Comprehensive Clinical Explanation</div>' +
            '<p>' + esc(m.explanation) + '</p>' +
          '</div>'
      );

      // Answer verification note for recall questions
      if (m.answer_verification_note) {
        html += (
          '<div class="kn-mcq-verification-box" style="margin-top:14px; padding:12px 16px; border-radius:12px; background:rgba(2,132,199,0.06); border-left:4px solid #0284c7; font-size:13px; color:var(--text-main, #1e293b); line-height:1.5;">' +
            '<strong style="color:#0284c7;">✓ Answer Verification:</strong> ' + esc(m.answer_verification_note) +
            (m.speaker_answer && m.speaker_answer !== m.verified_answer ? '<div style="margin-top:4px; font-size:12px; color:var(--text-muted);"><em>Speaker recall draft: ' + esc(m.speaker_answer) + '</em></div>' : '') +
          '</div>'
        );
      }

      // Why Wrong
      var wrongKeys = Object.keys(m.whyWrong || {}).sort();
      if (wrongKeys.length) {
        html += (
          '<div class="kn-mcq-sec-box">' +
            '<div class="kn-mcq-sec-title">❌ Why Other Options Are Wrong</div>' +
            '<ul class="kn-mcq-why-list">'
        );
        wrongKeys.forEach(function (k) {
          var optIdx = k.charCodeAt(0) - 65;
          var isUserPick = ans.selected === optIdx;
          html += (
            '<li class="' + (isUserPick ? 'is-user-pick' : '') + '">' +
              '<strong>Option ' + esc(k) + (isUserPick ? ' (Your Pick)' : '') + ':</strong> ' +
              esc(m.whyWrong[k]) +
            '</li>'
          );
        });
        html += '</ul></div>';
      }

      // Exam Pearl
      if (m.examPearl) {
        html += (
          '<div class="kn-mcq-pearl-box">' +
            '<span class="kn-mcq-pearl-label">💡 NEET-SS Examination Pearl</span>' +
            '<p style="white-space:pre-line;">' + esc(m.examPearl) + '</p>' +
          '</div>'
        );
      }

      // Links: Study This Topic + External Citation
      html += (
        '<div class="kn-mcq-links-row">' +
          '<a href="' + esc(getStudyLink(m.topicId, m.chapterId)) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-study-link">' +
            '📚 Study This Topic in Knockout Notes ↗' +
          '</a>'
      );

      var refClean = getSanitizedReference(m.hyperlinkedReference);
      var validRefUrl = refClean.url;
      var validRefLabel = refClean.label;

      if (validRefUrl && validRefLabel) {
        html += (
          '<a href="' + esc(validRefUrl) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-ref-link">' +
            '📄 Reference: ' + esc(validRefLabel) + ' ↗' +
          '</a>'
        );
      } else if (validRefLabel) {
        var isGuideline = validRefLabel.toLowerCase().indexOf("guideline") !== -1 || validRefLabel.toLowerCase().indexOf("surviving sepsis") !== -1 || validRefLabel.toLowerCase().indexOf("consensus") !== -1;
        var badgePrefix = isGuideline ? "📄 Guideline: " : "📄 Reference: ";
        html += '<span class="kn-mcq-badge" style="padding:6px 12px; font-size:12px;">' + badgePrefix + esc(validRefLabel) + '</span>';
      }
      html += '</div></div>';
    }

    html += '</article>';

    // Bottom Navigation Bar
    html += (
      '<div class="kn-mcq-bottombar">' +
        '<button type="button" class="kn-mcq-btn" data-action="prev-practice"' + (state.practiceIndex <= 0 ? ' disabled' : '') + '>← Previous</button>' +
        '<div style="display:flex; gap:8px;">' +
          '<button type="button" class="kn-mcq-btn" data-action="go-directory">Directory</button>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent" data-action="go-builder">⚡ Mock Test</button>' +
        '</div>' +
        '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="next-practice"' + (state.practiceIndex >= total - 1 ? ' disabled' : '') + '>Next →</button>' +
      '</div>'
    );

    return html;
  }

  // ── UI: Live Examination Interface ──
  function renderExamView() {
    var exam = state.exam;
    var total = exam.questions.length;
    var currentQ = exam.questions[exam.currentIndex];
    var isMarked = !!exam.markedForReview[currentQ.id];
    var currentAnswer = exam.userAnswers[currentQ.id];

    // Format timer
    var timerStr = "Untimed";
    if (exam.timerDuration > 0) {
      var mins = Math.floor(exam.timerRemaining / 60);
      var secs = exam.timerRemaining % 60;
      timerStr = (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
    }

    var answeredCount = Object.keys(exam.userAnswers).length;

    var html = (
      '<div class="kn-mcq-exam-header">' +
        '<div style="display:flex; align-items:center; gap:12px;">' +
          '<span style="font-weight:800; font-size:15px;">' + esc(exam.title) + '</span>' +
          '<span class="kn-mcq-badge">' + (exam.currentIndex + 1) + ' / ' + total + '</span>' +
          '<span class="kn-mcq-badge" style="background:var(--mcq-success-bg); color:var(--mcq-success);">' + answeredCount + ' Answered</span>' +
          (exam.insufficientNotice ? '<span class="kn-mcq-badge" style="background:rgba(245,158,11,0.12); color:#d97706; font-size:11px;">' + esc(exam.insufficientNotice) + '</span>' : '') +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:10px;">' +
          '<div class="kn-mcq-timer-badge">⏱ ' + timerStr + '</div>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" id="btnTogglePalette">' +
            (state.paletteOpen ? 'Hide Grid ▲' : 'Question Grid ▼') +
          '</button>' +
        '</div>' +
      '</div>'
    );

    // Question Grid / Palette Drawer
    if (state.paletteOpen) {
      html += (
        '<div class="kn-mcq-palette-drawer">' +
          '<div class="kn-mcq-palette-grid">'
      );
      exam.questions.forEach(function (q, idx) {
        var cls = "kn-mcq-palette-btn";
        if (idx === exam.currentIndex) cls += " is-active";
        if (exam.markedForReview[q.id]) cls += " is-review";
        else if (exam.userAnswers[q.id] !== undefined) cls += " is-answered";

        html += '<button type="button" class="' + cls + '" data-action="jump-exam-q" data-idx="' + idx + '">' + (idx + 1) + '</button>';
      });
      html += (
          '</div>' +
          '<div class="kn-mcq-palette-legend">' +
            '<span><span class="kn-mcq-legend-dot" style="background:var(--mcq-success);"></span>Answered</span>' +
            '<span><span class="kn-mcq-legend-dot" style="background:#f59e0b;"></span>Marked for Review</span>' +
            '<span><span class="kn-mcq-legend-dot" style="background:var(--bg-surface); border:1px solid #94a3b8;"></span>Not Answered</span>' +
          '</div>' +
        '</div>'
      );
    }

    // Active Question Card
    html += (
      '<article class="kn-mcq-qcard">' +
        '<div class="kn-mcq-qhead">' +
          '<div class="kn-mcq-badges">' +
            '<span class="kn-mcq-badge kn-mcq-badge--ch">Ch ' + currentQ.chapterId + ' · ' + esc(chapterTitle(currentQ.chapterId)) + '</span>' +
            '<span class="kn-mcq-badge kn-mcq-badge--diff" data-diff="' + esc(currentQ.difficulty) + '">' + esc(currentQ.difficulty) + '</span>' +
            (currentQ.sourceType === "neet-ss-2025-recall" || (currentQ.id && currentQ.id.indexOf("NEETSS-CC-2025-") !== -1) ?
              '<span class="kn-mcq-badge kn-mcq-badge--recall" style="background:#0284c7; color:#fff; font-weight:800; border-color:#38bdf8;">NEET SS CC 2025</span>'
              : '<span class="kn-mcq-badge kn-mcq-badge--exam">' + esc(currentQ.exam) + '</span>'
            ) +
          '</div>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="toggle-exam-review">' +
            (isMarked ? '🚩 Marked for Review' : '⚐ Mark for Review') +
          '</button>' +
        '</div>' +

        '<p class="kn-mcq-stem">' + esc(currentQ.question) + '</p>' +

        '<div class="kn-mcq-options" role="group" aria-label="Options">'
    );

    currentQ.options.forEach(function (opt, i) {
      var isPicked = currentAnswer === i;
      var cls = "kn-mcq-opt" + (isPicked ? " is-selected" : "");
      html += (
        '<button type="button" class="' + cls + '" data-action="select-exam-option" data-idx="' + i + '">' +
          '<span class="kn-mcq-opt-letter">' + letterAt(i) + '</span>' +
          '<span class="kn-mcq-opt-text">' + esc(opt) + '</span>' +
          (isPicked ? '<span class="kn-mcq-opt-mark" style="color:var(--accent-cyan);">●</span>' : '') +
        '</button>'
      );
    });

    html += (
        '</div>' +
      '</article>' +

      '<div class="kn-mcq-bottombar">' +
        '<button type="button" class="kn-mcq-btn" data-action="prev-exam-q"' + (exam.currentIndex <= 0 ? ' disabled' : '') + '>← Previous</button>' +
        '<button type="button" class="kn-mcq-btn kn-mcq-btn--danger" data-action="submit-exam">Submit Test</button>' +
        '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="next-exam-q"' + (exam.currentIndex >= total - 1 ? ' disabled' : '') + '>Next →</button>' +
      '</div>'
    );

    return html;
  }

  // ── UI: Test Results Scorecard & Diagnostic ──
  function renderResultsView() {
    var exam = state.exam;
    var res = exam.results;
    if (!res) return '<div class="kn-mcq-qcard">No results available.</div>';

    var html = (
      '<div class="kn-mcq-result-card">' +
        '<div class="kn-mcq-result-hero">' +
          '<div class="kn-mcq-score-dial">' +
            '<span class="kn-mcq-score-pct">' + res.percent + '%</span>' +
            '<span class="kn-mcq-score-sub">Accuracy</span>' +
          '</div>' +
          '<div class="kn-mcq-result-meta">' +
            '<h3>' + esc(res.headline) + '</h3>' +
            '<p>' + esc(res.feedback) + '</p>' +
            '<div style="display:flex; gap:10px; margin-top:14px; flex-wrap:wrap;">' +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="review-all">Review All (' + res.total + ')</button>' +
              (res.incorrect > 0 ? '<button type="button" class="kn-mcq-btn kn-mcq-btn--danger" data-action="review-incorrect">Review ' + res.incorrect + ' Mistakes</button>' : '') +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--accent" data-action="go-builder">⚡ Re-test</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="kn-mcq-stats-strip">' +
          '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val">' + res.total + '</span><span class="kn-mcq-stat-label">Total Questions</span></div>' +
          '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val" style="color:var(--mcq-success);">' + res.correct + '</span><span class="kn-mcq-stat-label">Correct</span></div>' +
          '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val" style="color:var(--mcq-danger);">' + res.incorrect + '</span><span class="kn-mcq-stat-label">Incorrect</span></div>' +
          '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val" style="color:#64748b;">' + res.unanswered + '</span><span class="kn-mcq-stat-label">Unanswered</span></div>' +
          '<div class="kn-mcq-stat-card"><span class="kn-mcq-stat-val">' + res.score + ' / ' + res.total + '</span><span class="kn-mcq-stat-label">Raw Score</span></div>' +
        '</div>'
    );

    // Chapter-wise Performance Breakdown
    if (res.chapterBreakdown && res.chapterBreakdown.length) {
      html += (
        '<h3 style="margin:24px 0 12px 0; font-size:17px; font-weight:800;">Chapter-wise Performance Breakdown</h3>' +
        '<div class="kn-mcq-table-wrap">' +
          '<table class="kn-mcq-table">' +
            '<thead>' +
              '<tr>' +
                '<th>Chapter</th>' +
                '<th>Questions</th>' +
                '<th>Correct</th>' +
                '<th>Accuracy</th>' +
                '<th>Action</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>'
      );

      res.chapterBreakdown.forEach(function (row) {
        var pct = row.total ? Math.round((row.correct / row.total) * 100) : 0;
        var color = pct >= 75 ? "var(--mcq-success)" : pct >= 50 ? "var(--accent-cyan)" : "var(--mcq-danger)";
        html += (
          '<tr>' +
            '<td><strong>Ch ' + row.chapterId + '</strong> · ' + esc(row.title) + '</td>' +
            '<td>' + row.total + '</td>' +
            '<td>' + row.correct + '</td>' +
            '<td><strong style="color:' + color + ';">' + pct + '%</strong></td>' +
            '<td><button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="practice-chapter" data-chapter-id="' + row.chapterId + '">Practice Chapter</button></td>' +
          '</tr>'
        );
      });
      html += '</tbody></table></div>';
    }

    // Weak Topics Diagnosed
    if (res.weakTopics && res.weakTopics.length) {
      html += (
        '<h3 style="margin:24px 0 12px 0; font-size:17px; font-weight:800; color:var(--mcq-danger);">⚠️ Weak Areas Diagnosed (Study Recommended)</h3>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">'
      );
      res.weakTopics.forEach(function (wt) {
        html += (
          '<div style="display:flex; align-items:center; justify-content:space-between; padding:12px 16px; border-radius:12px; background:var(--bg-surface); border:1px solid var(--border-subtle); flex-wrap:wrap; gap:8px;">' +
            '<div>' +
              '<strong>' + esc(wt.title) + '</strong> ' +
              '<span style="font-size:12px; color:var(--text-muted);">(Ch ' + wt.chapterId + ')</span>' +
            '</div>' +
            '<a href="' + esc(getStudyLink(wt.topicId, wt.chapterId)) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-btn kn-mcq-btn--sm kn-mcq-btn--primary">📖 Study Topic in Knockout Notes ↗</a>' +
          '</div>'
        );
      });
      html += '</div>';
    }

    html += '</div>';
    return html;
  }

  // ── UI: Post-Test Review Mode ──
  function renderReviewView() {
    var exam = state.exam;
    var list = exam.reviewList || exam.questions;
    var total = list ? list.length : 0;
    if (!total) {
      return (
        '<div class="kn-mcq-empty-box" style="margin:40px auto; max-width:540px;">' +
          '<div class="kn-mcq-empty-icon">✅</div>' +
          '<h3 class="kn-mcq-empty-title">No Questions in this Review Category</h3>' +
          '<p class="kn-mcq-empty-desc">You answered all questions correctly in this section.</p>' +
          '<div class="kn-mcq-empty-actions">' +
            '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="go-results">← Back to Scorecard</button>' +
            '<button type="button" class="kn-mcq-btn" data-action="review-all">Review All Questions</button>' +
          '</div>' +
        '</div>'
      );
    }
    var idx = exam.reviewIndex || 0;
    if (idx >= total) idx = 0;
    var m = list[idx];
    var userPick = exam.userAnswers[m.id];
    var cIdx = correctIndex(m);

    var html = (
      '<div class="kn-mcq-filter-bar">' +
        '<div class="kn-mcq-filter-group">' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="go-results">← Back to Scorecard</button>' +
          '<span style="font-size:13px; font-weight:800;">Reviewing ' + (idx + 1) + ' of ' + total + '</span>' +
        '</div>' +
        '<div class="kn-mcq-filter-group">' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm" data-action="review-all">All</button>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--danger kn-mcq-btn--sm" data-action="review-incorrect">Mistakes</button>' +
        '</div>' +
      '</div>' +

      '<article class="kn-mcq-qcard">' +
        '<div class="kn-mcq-qhead">' +
          '<div class="kn-mcq-badges">' +
            '<span class="kn-mcq-badge kn-mcq-badge--ch">Ch ' + m.chapterId + ' · ' + esc(chapterTitle(m.chapterId)) + '</span>' +
            '<span class="kn-mcq-badge kn-mcq-badge--topic">' + esc(topicTitle(m.topicId)) + '</span>' +
            '<span class="kn-mcq-badge kn-mcq-badge--diff" data-diff="' + esc(m.difficulty) + '">' + esc(m.difficulty) + '</span>' +
            (m.sourceType === "neet-ss-2025-recall" || (m.id && m.id.indexOf("NEETSS-CC-2025-") !== -1) ?
              '<span class="kn-mcq-badge kn-mcq-badge--recall" style="background:#0284c7; color:#fff; font-weight:800; border-color:#38bdf8;">NEET SS CC 2025</span>'
              : '<span class="kn-mcq-badge kn-mcq-badge--exam">' + esc(m.exam) + '</span>'
            ) +
          '</div>' +
        '</div>' +

        '<p class="kn-mcq-stem">' + esc(m.question) + '</p>' +

        '<div class="kn-mcq-options">'
    );

    m.options.forEach(function (opt, i) {
      var cls = "kn-mcq-opt";
      var mark = "";
      if (i === cIdx) {
        cls += " is-correct";
        mark = '<span class="kn-mcq-opt-mark" style="color:var(--mcq-success);">✓ (Correct)</span>';
      } else if (userPick === i) {
        cls += " is-wrong";
        mark = '<span class="kn-mcq-opt-mark" style="color:var(--mcq-danger);">✗ (Your Answer)</span>';
      }

      html += (
        '<div class="' + cls + '" style="cursor:default;">' +
          '<span class="kn-mcq-opt-letter">' + letterAt(i) + '</span>' +
          '<span class="kn-mcq-opt-text">' + esc(opt) + '</span>' +
          mark +
        '</div>'
      );
    });

    html += '</div>';

    // Rationale
    html += (
      '<div class="kn-mcq-feedback">' +
        '<div class="kn-mcq-sec-box">' +
          '<div class="kn-mcq-sec-title">📖 Comprehensive Clinical Explanation</div>' +
          '<p>' + esc(m.explanation) + '</p>' +
        '</div>'
    );

    var wrongKeys = Object.keys(m.whyWrong || {}).sort();
    if (wrongKeys.length) {
      html += (
        '<div class="kn-mcq-sec-box">' +
          '<div class="kn-mcq-sec-title">❌ Why Other Options Are Wrong</div>' +
          '<ul class="kn-mcq-why-list">'
      );
      wrongKeys.forEach(function (k) {
        var optIdx = k.charCodeAt(0) - 65;
        var isUserPick = userPick === optIdx;
        html += (
          '<li class="' + (isUserPick ? 'is-user-pick' : '') + '">' +
            '<strong>Option ' + esc(k) + (isUserPick ? ' (Your Pick)' : '') + ':</strong> ' +
            esc(m.whyWrong[k]) +
          '</li>'
        );
      });
      html += '</ul></div>';
    }

    if (m.examPearl) {
      html += (
        '<div class="kn-mcq-pearl-box">' +
          '<span class="kn-mcq-pearl-label">💡 NEET-SS Examination Pearl</span>' +
          '<p>' + esc(m.examPearl) + '</p>' +
        '</div>'
      );
    }

    html += (
      '<div class="kn-mcq-links-row">' +
        '<a href="' + esc(getStudyLink(m.topicId, m.chapterId)) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-study-link">' +
          '📚 Study This Topic in Knockout Notes ↗' +
        '</a>'
    );
    var refCleanReview = getSanitizedReference(m.hyperlinkedReference);
    var validRefUrlReview = refCleanReview.url;
    var validRefLabelReview = refCleanReview.label;

    if (validRefUrlReview && validRefLabelReview) {
      html += (
        '<a href="' + esc(validRefUrlReview) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-ref-link">' +
          '📄 Reference: ' + esc(validRefLabelReview) + ' ↗' +
        '</a>'
      );
    } else if (validRefLabelReview) {
      var isGuidelineRev = validRefLabelReview.toLowerCase().indexOf("guideline") !== -1 || validRefLabelReview.toLowerCase().indexOf("surviving sepsis") !== -1 || validRefLabelReview.toLowerCase().indexOf("consensus") !== -1;
      var badgePrefixRev = isGuidelineRev ? "📄 Guideline: " : "📄 Reference: ";
      html += '<span class="kn-mcq-badge" style="padding:6px 12px; font-size:12px;">' + badgePrefixRev + esc(validRefLabelReview) + '</span>';
    }
    html += '</div></div></article>';

    // Bottom Navigation
    html += (
      '<div class="kn-mcq-bottombar">' +
        '<button type="button" class="kn-mcq-btn" data-action="prev-review"' + (idx <= 0 ? ' disabled' : '') + '>← Previous</button>' +
        '<button type="button" class="kn-mcq-btn" data-action="go-results">Back to Results</button>' +
        '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="next-review"' + (idx >= total - 1 ? ' disabled' : '') + '>Next →</button>' +
      '</div>'
    );

    return html;
  }


  // ── UI: PYQ One-Question-Per-Page Glassmorphism Solver ─────────────────────
  function getPyqBaseList() {
    var exam = state.pyq.exam || "NEET-SS";
    var yr = state.pyq.year;
    var sq = (state.pyq.search || "").trim().toLowerCase();
    var tp = state.pyq.topic;

    return state.mcqs.filter(function (m) {
      if (!isPYQ(m)) return false;
      var qExam = getPYQExam(m);
      if (exam !== "all" && qExam !== exam) return false;

      var qYr = getPYQYear(m);
      if (exam === "NEET-SS") {
        if (yr === "2025" && qYr !== 2025) return false;
        if (yr === "2024" && qYr !== 2024) return false;
      }
      if (tp && tp !== "all" && getPYQTopic(m) !== tp) return false;
      if (sq) {
        var tagStr = (m.tags || []).join(" ");
        var qText = (m.question + " " + (m.options || []).join(" ") + " " + (m.explanation || "") + " " + tagStr + " " + (m.concept_tested || "") + " " + (m.examPearl || "") + " " + (m.subtopic || "")).toLowerCase();
        if (qText.indexOf(sq) === -1) return false;
      }
      return true;
    });
  }

  function getFilteredPYQs() {
    var base = getPyqBaseList();
    var sf = state.pyq.statusFilter || "all";
    if (sf === "all") return base;

    return base.filter(function (m) {
      var st = getQuestionStatus(m.id);
      if (sf === "unattempted") return st === "unattempted";
      if (sf === "correct") return st === "correct";
      if (sf === "incorrect") return st === "incorrect";
      if (sf === "revealed") return st === "revealed";
      if (sf === "bookmarked") return !!state.bookmarks[m.id];
      return true;
    });
  }

  function getPYQTopicCounts() {
    var exam = state.pyq.exam || "NEET-SS";
    var yr = state.pyq.year;
    var counts = { "all": 0 };
    state.mcqs.forEach(function (m) {
      if (!isPYQ(m)) return;
      var qExam = getPYQExam(m);
      if (exam !== "all" && qExam !== exam) return;

      var qYr = getPYQYear(m);
      if (exam === "NEET-SS") {
        if (yr === "2025" && qYr !== 2025) return;
        if (yr === "2024" && qYr !== 2024) return;
      }
      counts["all"]++;
      var t = getPYQTopic(m);
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }

  function getPyqProgressSummary(list) {
    var total = list.length;
    var completed = 0;
    var correct = 0;
    var incorrect = 0;
    var revealed = 0;
    var bookmarked = 0;
    list.forEach(function (m) {
      var st = getQuestionStatus(m.id);
      if (st === "correct") {
        correct++;
        completed++;
      } else if (st === "incorrect") {
        incorrect++;
        completed++;
      } else if (st === "revealed") {
        revealed++;
        completed++;
      }
      if (state.bookmarks[m.id]) bookmarked++;
    });
    return {
      total: total,
      completed: completed,
      correct: correct,
      incorrect: incorrect,
      revealed: revealed,
      remaining: Math.max(0, total - completed),
      bookmarked: bookmarked,
      percent: total ? Math.round((completed / total) * 100) : 0
    };
  }

  function resolveActivePyqIndex(filtered) {
    if (!filtered.length) {
      state.pyq.currentIndex = 0;
      return 0;
    }
    if (state.pyq.targetQid) {
      var targetIdx = filtered.findIndex(function (q) { return q.id === state.pyq.targetQid; });
      if (targetIdx !== -1) {
        state.pyq.currentIndex = targetIdx;
      }
      state.pyq.targetQid = "";
    }
    if (typeof state.pyq.currentIndex !== "number" || isNaN(state.pyq.currentIndex) || state.pyq.currentIndex < 0) {
      state.pyq.currentIndex = 0;
    }
    if (state.pyq.currentIndex >= filtered.length) {
      state.pyq.currentIndex = filtered.length - 1;
    }
    return state.pyq.currentIndex;
  }

  function getEvidenceStatusMeta(m) {
    var raw = String((m && m.validation_status) || "").trim().toUpperCase();
    if (raw === "VERIFIED") {
      return { code: "VERIFIED", label: "Verified", icon: "✓", cls: "is-verified" };
    }
    if (raw === "VERIFIED WITH CLARIFICATION") {
      return { code: "VERIFIED WITH CLARIFICATION", label: "Verified w/ Clarification", icon: "ℹ", cls: "is-clarification" };
    }
    if (raw === "OUTDATED") {
      return { code: "OUTDATED", label: "Outdated", icon: "⚠", cls: "is-outdated" };
    }
    if (raw === "AMBIGUOUS") {
      return { code: "AMBIGUOUS", label: "Ambiguous", icon: "⚠", cls: "is-ambiguous" };
    }
    if (raw === "INCORRECT ANSWER KEY") {
      return { code: "INCORRECT ANSWER KEY", label: "Incorrect Key", icon: "⚑", cls: "is-incorrect-key" };
    }
    if (raw === "INSUFFICIENT EVIDENCE") {
      return { code: "INSUFFICIENT EVIDENCE", label: "Insufficient Evidence", icon: "?", cls: "is-insufficient" };
    }
    return { code: "UNREVIEWED", label: "Unreviewed", icon: "○", cls: "is-unreviewed" };
  }

  function renderPyqEvidencePanelHTML(m, evMeta, ansLetter) {
    var refs = Array.isArray(m && m.references) ? m.references : [];
    var validatedAns = (m && (m.validated_answer || m.verified_answer)) || (evMeta.code !== "UNREVIEWED" ? ansLetter : "Pending validation");
    var origAns = (m && (m.original_answer || m.speaker_answer)) || "";
    var showOrigDiff = origAns && validatedAns && String(origAns).trim().toUpperCase() !== String(validatedAns).trim().toUpperCase();
    var valDate = (m && m.validation_date) ? m.validation_date : "Not yet audited";
    var reviewNotes = (m && (m.review_notes || m.answer_verification_note)) || "";
    var reviewerStatus = (m && m.reviewer_status) || (evMeta.code === "UNREVIEWED" ? "Awaiting independent clinical audit" : "Editorial Medical Review");

    var refsHTML = "";
    if (refs.length) {
      refsHTML = '<ul class="kn-pyq-ev-ref-list">';
      refs.forEach(function (r) {
        if (!r) return;
        var title = r.title || r.name || "Untitled Reference";
        var org = r.author || r.organization || "";
        var yr = r.year || r.publication_year || "";
        var ed = r.edition ? (", " + r.edition) : "";
        var doi = r.doi ? ("DOI: " + r.doi) : "";
        var safeUrl = (r.url && /^https?:\/\//i.test(String(r.url))) ? String(r.url) : "";
        var sec = r.section || r.recommendation || "";
        var supports = r.supports || "";
        refsHTML += (
          '<li>' +
            '<div class="kn-pyq-ev-ref-title">' +
              (safeUrl ? '<a href="' + esc(safeUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(title) + ' ↗</a>' : esc(title)) +
            '</div>' +
            '<div class="kn-pyq-ev-ref-meta">' +
              [org, yr ? (yr + ed) : "", r.source_type || "", doi].filter(Boolean).map(esc).join(" · ") +
            '</div>' +
            (sec ? '<div class="kn-pyq-ev-ref-sec"><strong>Section:</strong> ' + esc(sec) + '</div>' : '') +
            (supports ? '<div class="kn-pyq-ev-ref-sup"><strong>Supports:</strong> ' + esc(supports) + '</div>' : '') +
          '</li>'
        );
      });
      refsHTML += '</ul>';
    } else {
      refsHTML = '<p class="kn-pyq-ev-empty">No structured guideline or textbook references attached yet. Use the Admin Medical Audit dashboard to attach verified references.</p>';
    }

    return (
      '<aside class="kn-pyq-evidence-panel" id="knPyqEvidencePanel-' + esc(m.id) + '" aria-label="Evidence Verification Details">' +
        '<div class="kn-pyq-ev-head">' +
          '<div class="kn-pyq-ev-title-row">' +
            '<span class="kn-pyq-ev-pill ' + evMeta.cls + '">' + esc(evMeta.icon + ' ' + evMeta.label) + '</span>' +
            '<span class="kn-pyq-ev-meta-text">Audit Date: <strong>' + esc(valDate) + '</strong></span>' +
            (m.validation_version ? '<span class="kn-pyq-ev-meta-text">v' + esc(m.validation_version) + '</span>' : '') +
          '</div>' +
          '<button type="button" class="kn-pyq-ev-close" data-action="pyq-toggle-evidence" data-id="' + esc(m.id) + '" aria-label="Close Evidence Details">✕</button>' +
        '</div>' +
        '<div class="kn-pyq-ev-grid">' +
          '<div><span class="kn-pyq-ev-k">Verified Answer</span><strong>' + esc(validatedAns) + '</strong></div>' +
          (showOrigDiff ? '<div><span class="kn-pyq-ev-k">Original Recall Key</span><strong>' + esc(origAns) + '</strong></div>' : '') +
          '<div><span class="kn-pyq-ev-k">Audit Status</span><span>' + esc(reviewerStatus) + '</span></div>' +
        '</div>' +
        (reviewNotes ? '<div class="kn-pyq-ev-note"><strong>Clarification / Review Note:</strong> ' + esc(reviewNotes) + '</div>' : '') +
        '<div class="kn-pyq-ev-refs">' +
          '<div class="kn-pyq-ev-refs-label">Authoritative References (' + refs.length + ')</div>' +
          refsHTML +
        '</div>' +
      '</aside>'
    );
  }

  function stripHtmlTags(str) {
    return String(str || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function getStudyTopicContext(m) {
    var studySlug = (m && m.topicId && TOPIC_TO_STUDY[m.topicId]) ? TOPIC_TO_STUDY[m.topicId] : "";
    var studyObj = null;
    if (studySlug && typeof window !== "undefined" && window.KN_STUDY && Array.isArray(window.KN_STUDY.topics)) {
      for (var i = 0; i < window.KN_STUDY.topics.length; i++) {
        if (window.KN_STUDY.topics[i] && window.KN_STUDY.topics[i].id === studySlug) {
          studyObj = window.KN_STUDY.topics[i];
          break;
        }
      }
    }
    var chapterTitle = (studyObj && studyObj.name) ? studyObj.name : getPYQTopic(m);
    var overview = "";
    if (m && m.structuredExplanation && m.structuredExplanation.topicOverview) {
      overview = String(m.structuredExplanation.topicOverview).trim();
    } else if (m && m.topicOverview) {
      overview = String(m.topicOverview).trim();
    }
    if (!overview && studyObj) {
      var parts = [];
      if (studyObj.tagline) parts.push(stripHtmlTags(studyObj.tagline) + ".");
      if (Array.isArray(studyObj.sections) && studyObj.sections.length) {
        var headings = studyObj.sections.map(function (s) { return s && s.h ? stripHtmlTags(s.h) : ""; }).filter(Boolean);
        if (headings.length) {
          parts.push("Core curriculum pillars covered in this chapter include: " + headings.slice(0, 6).join("; ") + ".");
        }
        for (var sIdx = 0; sIdx < Math.min(2, studyObj.sections.length); sIdx++) {
          var sec = studyObj.sections[sIdx];
          if (sec && Array.isArray(sec.b) && sec.b.length) {
            var bText = stripHtmlTags(sec.b.slice(0, 2).join(" "));
            if (bText) parts.push(bText);
          } else if (sec && typeof sec.b === "string" && sec.b.trim()) {
            parts.push(stripHtmlTags(sec.b).slice(0, 320));
          }
        }
      }
      overview = parts.join(" ");
    }
    return {
      studySlug: studySlug,
      chapterTitle: chapterTitle,
      overview: overview
    };
  }

  function renderPyqExplanationHTML(m, ans, isAttempted, isRevealed) {
    var cIdx = correctIndex(m);
    var ansLetter = cIdx >= 0 ? letterAt(cIdx) : (m.answer ? String(m.answer).trim().toUpperCase() : "");
    var topicName = getPYQTopic(m);
    var se = (m && typeof m.structuredExplanation === "object" && m.structuredExplanation) ? m.structuredExplanation : {};
    var studyLinkUrl = getStudyLink(m.topicId, m.chapterId);
    var topicCtx = getStudyTopicContext(m);

    // A. Correct Answer & Fundamental Reasoning
    var correctRationale = se.correctAnswer || ((m.whyWrong && ansLetter && m.whyWrong[ansLetter]) ? m.whyWrong[ansLetter] : "");
    // B. Detailed Conceptual Explanation
    var explanationText = se.conceptualExplanation || m.explanation || "";

    var html = '<div class="kn-pyq-expl-drawer" id="knPyqExplanationDrawer">';

    html += (
      '<section class="kn-pyq-expl-section">' +
        '<div class="kn-pyq-expl-sec-head">' +
          '<span class="kn-pyq-expl-sec-icon">A</span>' +
          '<h4>Correct Answer &amp; Fundamental Reasoning</h4>' +
          (isRevealed && ansLetter ? '<span class="kn-pyq-expl-key-pill">Option ' + esc(ansLetter) + '</span>' : '') +
        '</div>' +
        (correctRationale ? '<p class="kn-pyq-expl-lead">' + esc(correctRationale) + '</p>' : '<p class="kn-pyq-expl-lead">Verified answer key: Option ' + esc(ansLetter) + '.</p>') +
      '</section>'
    );

    if (explanationText || topicCtx.overview) {
      html += (
        '<section class="kn-pyq-expl-section">' +
          '<div class="kn-pyq-expl-sec-head">' +
            '<span class="kn-pyq-expl-sec-icon">B</span>' +
            '<h4>Detailed Conceptual Explanation &amp; Topic Review</h4>' +
          '</div>' +
          (explanationText ? '<div class="kn-pyq-expl-body">' + esc(explanationText).replace(/\n\n+/g, '</p><p class="kn-pyq-expl-body">').replace(/\n/g, '<br>') + '</div>' : '') +
          (topicCtx.overview
            ? '<div class="kn-pyq-topic-deepdive">' +
                '<div class="kn-pyq-topic-deepdive-label">📚 Comprehensive Topic Review — ' + esc(topicCtx.chapterTitle) + '</div>' +
                '<p class="kn-pyq-expl-body">' + esc(topicCtx.overview) + '</p>' +
                (studyLinkUrl
                  ? '<div class="kn-pyq-study-cta-row"><a href="' + esc(studyLinkUrl) + '" target="_blank" rel="noopener noreferrer" class="kn-pyq-study-cta">📖 Open Full Chapter in Study Mode: ' + esc(topicCtx.chapterTitle) + ' ↗</a></div>'
                  : '') +
              '</div>'
            : (studyLinkUrl ? '<div class="kn-pyq-study-cta-row" style="margin-top:10px;"><a href="' + esc(studyLinkUrl) + '" target="_blank" rel="noopener noreferrer" class="kn-pyq-study-cta">📖 Open Full Chapter in Study Mode: ' + esc(topicCtx.chapterTitle) + ' ↗</a></div>' : '')
          ) +
        '</section>'
      );
    }

    // C. Option-by-Option Analysis
    var wrongKeys = Object.keys(m.whyWrong || {}).sort();
    if (wrongKeys.length) {
      html += (
        '<section class="kn-pyq-expl-section">' +
          '<div class="kn-pyq-expl-sec-head">' +
            '<span class="kn-pyq-expl-sec-icon">C</span>' +
            '<h4>Option-by-Option Analysis</h4>' +
          '</div>' +
          '<ul class="kn-pyq-why-list">'
      );
      wrongKeys.forEach(function (k) {
        var optIdx = k.charCodeAt(0) - 65;
        var isRightKey = (k === ansLetter);
        var isUserPick = isAttempted && ans && ans.selected === optIdx;
        var itemCls = isRightKey ? "is-right-key" : (isUserPick ? "is-user-pick" : "");
        var roleTag = "";
        if (isRightKey && isRevealed) roleTag = ' <span class="kn-pyq-opt-tag is-correct">Correct</span>';
        else if (isUserPick) roleTag = ' <span class="kn-pyq-opt-tag is-wrong">Your Pick</span>';

        html += (
          '<li class="' + itemCls + '">' +
            '<span class="kn-pyq-why-letter">' + esc(k) + '</span>' +
            '<div class="kn-pyq-why-copy">' +
              '<div class="kn-pyq-why-title">Option ' + esc(k) + roleTag + '</div>' +
              '<div>' + esc(m.whyWrong[k]) + '</div>' +
            '</div>' +
          '</li>'
        );
      });
      html += '</ul></section>';
    }

    // D. Clinical Application
    var clinicalApp = se.clinicalApplication || m.clinicalApplication || "";
    var studyLinkUrl = getStudyLink(m.topicId, m.chapterId);
    if (clinicalApp || studyLinkUrl) {
      html += (
        '<section class="kn-pyq-expl-section">' +
          '<div class="kn-pyq-expl-sec-head">' +
            '<span class="kn-pyq-expl-sec-icon">D</span>' +
            '<h4>Clinical Application (ICU &amp; Perioperative)</h4>' +
          '</div>' +
          (clinicalApp ? '<p class="kn-pyq-expl-body">' + esc(clinicalApp) + '</p>' : '') +
          (studyLinkUrl ? '<div class="kn-mcq-links-row" style="margin-top:8px;"><a href="' + esc(studyLinkUrl) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-study-link">📚 Study ' + esc(topicName) + ' in KnockoutNotes ↗</a></div>' : '') +
        '</section>'
      );
    }

    // E. Examination Pearls (deduplicated)
    var pearlRaw = (se.examPearls || m.examPearl || "").trim();
    var takeaways = Array.isArray(m.high_yield_takeaway) ? m.high_yield_takeaway : [];
    var trapText = (m.potential_exam_trap || "").trim();
    var conceptText = (m.concept_tested || "").trim();

    if (conceptText || pearlRaw || takeaways.length || trapText) {
      var pearlTitle = getPYQExam(m) === "INI-CET-SS-2026" ? "INI-CET SS 2026 Exam Pearls" :
        (getPYQExam(m) === "INI-SS" ? "INI-SS Exam Pearls" : "Examination Pearls");

      html += (
        '<section class="kn-pyq-expl-section kn-pyq-expl-section--pearl">' +
          '<div class="kn-pyq-expl-sec-head">' +
            '<span class="kn-pyq-expl-sec-icon">E</span>' +
            '<h4>' + esc(pearlTitle) + '</h4>' +
          '</div>'
      );

      if (conceptText) {
        html += (
          '<div class="kn-pyq-concept-box">' +
            '<strong>Core Concept Tested:</strong> ' + esc(conceptText) +
          '</div>'
        );
      }

      if (pearlRaw) {
        html += '<div class="kn-pyq-pearl-copy">' + esc(pearlRaw) + '</div>';
      } else if (takeaways.length) {
        html += '<ul class="kn-pyq-takeaway-list">';
        takeaways.forEach(function (tk) {
          html += '<li>' + esc(tk) + '</li>';
        });
        html += '</ul>';
      }

      if (trapText && (!pearlRaw || pearlRaw.indexOf(trapText) === -1)) {
        html += (
          '<div class="kn-pyq-trap-box">' +
            '<strong>⚠ Common Exam Trap:</strong> ' + esc(trapText) +
          '</div>'
        );
      }

      html += '</section>';
    }

    // F. Related Concepts
    var relatedConcepts = se.relatedConcepts || m.relatedConcepts || "";
    if (relatedConcepts && (Array.isArray(relatedConcepts) ? relatedConcepts.length : String(relatedConcepts).trim())) {
      html += (
        '<section class="kn-pyq-expl-section">' +
          '<div class="kn-pyq-expl-sec-head">' +
            '<span class="kn-pyq-expl-sec-icon">F</span>' +
            '<h4>Related Concepts</h4>' +
          '</div>' +
          (Array.isArray(relatedConcepts)
            ? '<ul class="kn-pyq-takeaway-list">' + relatedConcepts.map(function (rc) { return '<li>' + esc(rc) + '</li>'; }).join('') + '</ul>'
            : '<p class="kn-pyq-expl-body">' + esc(relatedConcepts) + '</p>') +
        '</section>'
      );
    }

    // G. Authoritative References & Traceability
    var structuredRefs = Array.isArray(m.references) ? m.references : [];
    var refClean = getSanitizedReference(m.hyperlinkedReference);
    var validRefUrl = refClean.url;
    var validRefLabel = refClean.label;
    var cleanSources = Array.isArray(m.sources) ? m.sources.filter(function (s) {
      var sl = String(s || "").toLowerCase();
      return s && sl.indexOf("youtube") === -1 && sl.indexOf("youtu.be") === -1 && sl.indexOf("doctutorials") === -1;
    }) : [];

    var structuredRefsHTML = "";
    if (structuredRefs.length) {
      structuredRefsHTML = '<ul class="kn-pyq-ev-ref-list" style="margin-bottom:10px;">';
      structuredRefs.forEach(function (r) {
        if (!r) return;
        var title = r.title || r.name || "Reference";
        var org = r.author || r.organization || "";
        var yr = r.year || r.publication_year || "";
        var ed = r.edition ? (", " + r.edition) : "";
        var doi = r.doi ? ("DOI: " + r.doi) : "";
        var safeUrl = (r.url && /^https?:\/\//i.test(String(r.url))) ? String(r.url) : "";
        structuredRefsHTML += (
          '<li>' +
            '<div class="kn-pyq-ev-ref-title">' +
              (safeUrl ? '<a href="' + esc(safeUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(title) + ' ↗</a>' : esc(title)) +
            '</div>' +
            '<div class="kn-pyq-ev-ref-meta">' + [org, yr ? (yr + ed) : "", r.source_type || "", doi].filter(Boolean).map(esc).join(" · ") + '</div>' +
            (r.section ? '<div class="kn-pyq-ev-ref-sec"><strong>Section:</strong> ' + esc(r.section) + '</div>' : '') +
          '</li>'
        );
      });
      structuredRefsHTML += '</ul>';
    }

    html += (
      '<section class="kn-pyq-expl-section kn-pyq-expl-section--refs">' +
        '<div class="kn-pyq-expl-sec-head">' +
          '<span class="kn-pyq-expl-sec-icon">G</span>' +
          '<h4>References &amp; Provenance</h4>' +
        '</div>' +
        structuredRefsHTML +
        '<div class="kn-mcq-links-row">' +
          (validRefUrl && validRefLabel ? '<a href="' + esc(validRefUrl) + '" target="_blank" rel="noopener noreferrer" class="kn-mcq-ref-link">📄 ' + esc(validRefLabel) + ' ↗</a>' :
            (validRefLabel ? '<span class="kn-mcq-badge" style="padding:6px 12px; font-size:12px;">📄 ' + esc(validRefLabel) + '</span>' : '')) +
        '</div>' +
        (cleanSources.length ? '<div class="kn-pyq-sources-list"><strong>Sources:</strong> ' + cleanSources.map(esc).join(" · ") + '</div>' : '') +
        '<div class="kn-pyq-meta-footer">' +
          '<span>Chapter ' + esc(m.chapterId) + ' · Subtopic: ' + esc(m.subtopic || topicName) + '</span>' +
          '<span>Provenance: ' + esc(m.provenanceCategory || "Faculty Verified Recall") + '</span>' +
        '</div>' +
      '</section>'
    );

    html += '</div>';
    return html;
  }

  function renderPyqNavigatorHTML(baseList, filtered) {
    if (!state.pyq.navigatorOpen) return '';
    var navList = baseList && baseList.length ? baseList : filtered;
    var summary = getPyqProgressSummary(navList);
    var activeQ = filtered[state.pyq.currentIndex] || null;
    var navFilter = state.pyq.statusFilter || "all";

    var gridHTML = "";
    navList.forEach(function (q, idx) {
      var st = getQuestionStatus(q.id);
      var isBm = !!state.bookmarks[q.id];
      var isCurrent = activeQ && activeQ.id === q.id;
      var matchesFilter = true;
      if (navFilter === "unattempted") matchesFilter = (st === "unattempted");
      else if (navFilter === "correct") matchesFilter = (st === "correct");
      else if (navFilter === "incorrect") matchesFilter = (st === "incorrect");
      else if (navFilter === "revealed") matchesFilter = (st === "revealed");
      else if (navFilter === "bookmarked") matchesFilter = isBm;

      if (!matchesFilter) return;

      var cls = "kn-pyq-nav-cell is-" + st;
      if (isBm) cls += " is-bookmarked";
      if (isCurrent) cls += " is-current";

      var qLabel = idx + 1;
      gridHTML += (
        '<button type="button" class="' + cls + '" data-action="pyq-jump-qid" data-qid="' + esc(q.id) + '" title="Question ' + qLabel + ' (' + st + (isBm ? ', bookmarked' : '') + ')" aria-label="Jump to Question ' + qLabel + '">' +
          '<span>' + qLabel + '</span>' +
          (isBm ? '<span class="kn-pyq-nav-bm-dot" aria-hidden="true"></span>' : '') +
        '</button>'
      );
    });

    if (!gridHTML) {
      gridHTML = '<div class="kn-pyq-nav-empty">No questions match this status filter.</div>';
    }

    return (
      '<div class="kn-pyq-nav-overlay" id="knPyqNavigatorModal" role="dialog" aria-modal="true" aria-label="Question Navigator">' +
        '<div class="kn-pyq-nav-backdrop" data-action="pyq-close-navigator"></div>' +
        '<div class="kn-pyq-nav-sheet">' +
          '<div class="kn-pyq-nav-head">' +
            '<div>' +
              '<h3 class="kn-pyq-nav-title">Question Navigator</h3>' +
              '<p class="kn-pyq-nav-sub">Completed: <strong>' + summary.completed + ' / ' + summary.total + '</strong> · Correct: <strong class="is-green">' + summary.correct + '</strong> · Incorrect: <strong class="is-red">' + summary.incorrect + '</strong> · Remaining: <strong>' + summary.remaining + '</strong></p>' +
            '</div>' +
            '<button type="button" class="kn-pyq-nav-close" data-action="pyq-close-navigator" aria-label="Close Navigator">✕</button>' +
          '</div>' +

          '<div class="kn-pyq-nav-filters" role="tablist" aria-label="Filter Navigator Questions">' +
            '<button type="button" class="kn-pyq-nav-fbtn ' + (navFilter === "all" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="all">All (' + summary.total + ')</button>' +
            '<button type="button" class="kn-pyq-nav-fbtn ' + (navFilter === "unattempted" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="unattempted">Unattempted (' + summary.remaining + ')</button>' +
            '<button type="button" class="kn-pyq-nav-fbtn ' + (navFilter === "correct" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="correct">Correct (' + summary.correct + ')</button>' +
            '<button type="button" class="kn-pyq-nav-fbtn ' + (navFilter === "incorrect" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="incorrect">Incorrect (' + summary.incorrect + ')</button>' +
            '<button type="button" class="kn-pyq-nav-fbtn ' + (navFilter === "bookmarked" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="bookmarked">★ Bookmarked (' + summary.bookmarked + ')</button>' +
          '</div>' +

          '<div class="kn-pyq-nav-quickjumps">' +
            '<button type="button" class="kn-pyq-mini-btn" data-action="pyq-first-q">⏮ First</button>' +
            '<button type="button" class="kn-pyq-mini-btn" data-action="pyq-jump-next-unanswered">Jump to Unanswered →</button>' +
            '<button type="button" class="kn-pyq-mini-btn" data-action="pyq-jump-next-bookmarked">★ Jump to Bookmarked</button>' +
            '<button type="button" class="kn-pyq-mini-btn" data-action="pyq-jump-next-completed">✓ Jump to Completed</button>' +
            '<button type="button" class="kn-pyq-mini-btn" data-action="pyq-last-q">Last ⏭</button>' +
          '</div>' +

          '<div class="kn-pyq-nav-legend">' +
            '<span><i class="kn-pyq-dot is-unattempted"></i>Not Attempted</span>' +
            '<span><i class="kn-pyq-dot is-correct"></i>Correct</span>' +
            '<span><i class="kn-pyq-dot is-incorrect"></i>Incorrect</span>' +
            '<span><i class="kn-pyq-dot is-revealed"></i>Revealed</span>' +
            '<span><i class="kn-pyq-dot is-bookmarked"></i>Bookmarked</span>' +
          '</div>' +

          '<div class="kn-pyq-nav-grid">' + gridHTML + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPyqCardsHTML(filtered, baseList) {
    if (!filtered.length) {
      return (
        '<div class="kn-pyq-stage" id="knPyqCardsContainer">' +
          '<div class="kn-mcq-empty-box kn-pyq-empty-glass">' +
            '<div class="kn-mcq-empty-icon">🔍</div>' +
            '<h3 class="kn-mcq-empty-title">No questions match these filters</h3>' +
            '<p class="kn-mcq-empty-desc">Try resetting your search, status filter, or topic selection to continue solving.</p>' +
            '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="pyq-clear-search">Reset All Filters</button>' +
          '</div>' +
        '</div>'
      );
    }

    var idx = resolveActivePyqIndex(filtered);
    var m = filtered[idx];
    var total = filtered.length;
    var summary = getPyqProgressSummary(baseList && baseList.length ? baseList : filtered);
    persistPyqPosition(m.id);

    var ans = getQuestionRecord(m.id);
    var isAttempted = isQuestionAttempted(m.id);
    var isRevealed = isQuestionRevealed(m.id);
    var isCompleted = isQuestionCompleted(m.id);
    var isExplOpen = isExplanationExpanded(m.id);
    var isEvidenceOpen = Boolean(state.pyq.evidenceOpen[m.id]);
    var isStarred = !!state.bookmarks[m.id];
    var evMeta = getEvidenceStatusMeta(m);
    var cIdx = correctIndex(m);
    var ansLetter = cIdx >= 0 ? letterAt(cIdx) : (m.answer ? String(m.answer).trim().toUpperCase() : "");

    var topicName = getPYQTopic(m);
    var qYear = getPYQYear(m);
    var qExam = getPYQExam(m);
    var examDisplay = qExam === "INI-CET-SS-2026" ? ("INI-CET SS " + qYear) : (qExam + " " + qYear);

    var confRaw = String(m.recall_confidence || "verified").toLowerCase();
    var confText = confRaw === "high" ? "High Recall Confidence" : (confRaw === "moderate" ? "Moderate Recall Confidence" : "Verified Recall");
    var confClass = confRaw === "high" ? "high" : (confRaw === "moderate" ? "moderate" : "verified");

    var qNumLabel = "Q" + (idx + 1);
    if (m.number) qNumLabel = "Q" + m.number;
    else if (m.id && m.id.indexOf("-R") !== -1) qNumLabel = "R" + m.id.split("-R")[1];

    var qStatus = getQuestionStatus(m.id);
    var completionBadgeHTML = "";
    if (qStatus === "correct") {
      completionBadgeHTML = '<span class="kn-pyq-status-pill is-correct">✓ Completed · Correct</span>';
    } else if (qStatus === "incorrect") {
      completionBadgeHTML = '<span class="kn-pyq-status-pill is-incorrect">✓ Completed · Incorrect</span>';
    } else if (qStatus === "revealed") {
      completionBadgeHTML = '<span class="kn-pyq-status-pill is-revealed">✓ Completed · Answer Revealed</span>';
    } else {
      completionBadgeHTML = '<span class="kn-pyq-status-pill is-unattempted">Not Attempted</span>';
    }

    var mediaSrc = m.image || m.imageUrl || m.img || (m.media && m.media.url) || "";
    var mediaHTML = mediaSrc ? (
      '<figure class="kn-pyq-media">' +
        '<img src="' + esc(mediaSrc) + '" alt="' + esc(m.imageAlt || ("Clinical reference image for " + qNumLabel)) + '" loading="lazy" decoding="async">' +
        (m.imageCaption ? '<figcaption>' + esc(m.imageCaption) + '</figcaption>' : '') +
      '</figure>'
    ) : '';

    var optionsHTML = '<div class="kn-pyq-options-grid" role="group" aria-label="Answer Options">';
    (m.options || []).forEach(function (optText, oIdx) {
      var oKey = letterAt(oIdx);
      var displayText = (typeof optText === "object" && optText.text) ? optText.text : optText;
      var optBtnClass = "kn-pyq-opt-btn";
      var stateIcon = "";

      if (isRevealed) {
        if (oIdx === cIdx) {
          optBtnClass += " is-correct";
          stateIcon = '<span class="kn-pyq-opt-state-icon is-correct" aria-label="Correct option">✓</span>';
        } else if (isAttempted && ans && ans.selected === oIdx) {
          optBtnClass += " is-wrong";
          stateIcon = '<span class="kn-pyq-opt-state-icon is-wrong" aria-label="Selected incorrect option">✗</span>';
        } else {
          optBtnClass += " is-neutral";
        }
      }

      optionsHTML += (
        '<button type="button" class="' + optBtnClass + '" data-action="pyq-select-option" data-id="' + esc(m.id) + '" data-idx="' + oIdx + '"' +
          (isAttempted ? ' aria-disabled="true"' : '') +
          ' aria-pressed="' + (isAttempted && ans && ans.selected === oIdx ? 'true' : 'false') + '">' +
          '<span class="kn-pyq-opt-key">' + oKey + '</span>' +
          '<span class="kn-pyq-opt-text">' + esc(displayText) + '</span>' +
          stateIcon +
        '</button>'
      );
    });
    optionsHTML += '</div>';

    // Answer banner (shown when isRevealed, completely independent of explanationExpanded!)
    var answerBannerHTML = "";
    if (isRevealed) {
      var correctOptText = (cIdx >= 0 && m.options && m.options[cIdx])
        ? (typeof m.options[cIdx] === "object" ? m.options[cIdx].text : m.options[cIdx])
        : "";
      if (isAttempted && ans) {
        if (ans.correct) {
          answerBannerHTML = (
            '<div class="kn-pyq-verified-banner is-correct" role="status">' +
              '<span class="kn-pyq-banner-icon">✓</span>' +
              '<div><strong>Correct!</strong> Option ' + esc(ansLetter) + (correctOptText ? ' — ' + esc(correctOptText) : '') + '</div>' +
            '</div>'
          );
        } else {
          answerBannerHTML = (
            '<div class="kn-pyq-verified-banner is-wrong" role="status">' +
              '<span class="kn-pyq-banner-icon">✗</span>' +
              '<div><strong>Incorrect.</strong> You selected Option ' + esc(letterAt(ans.selected)) + '. Correct Answer: <strong>Option ' + esc(ansLetter) + '</strong>' + (correctOptText ? ' — ' + esc(correctOptText) : '') + '</div>' +
            '</div>'
          );
        }
      } else {
        answerBannerHTML = (
          '<div class="kn-pyq-verified-banner is-revealed" role="status">' +
            '<span class="kn-pyq-banner-icon">👁</span>' +
            '<div><strong>Verified Answer: Option ' + esc(ansLetter) + '</strong>' + (correctOptText ? ' — ' + esc(correctOptText) : '') + '</div>' +
          '</div>'
        );
      }

      if (m.answer_verification_note || (m.speaker_answer && m.verified_answer && m.speaker_answer !== m.verified_answer)) {
        var needsReviewFlag = m.speaker_answer && m.verified_answer && m.speaker_answer !== m.verified_answer;
        answerBannerHTML += (
          '<div class="kn-pyq-verification-note">' +
            (m.answer_verification_note ? '<span><strong>Verification Note:</strong> ' + esc(m.answer_verification_note) + '</span>' : '') +
            (needsReviewFlag ? '<span class="kn-pyq-editorial-flag">⚑ Recall variation noted (Faculty verified: ' + esc(m.verified_answer) + ')</span>' : '') +
          '</div>'
        );
      }
    }

    var guestSyncHint = !isUserAuthenticated() ? (
      '<button type="button" class="kn-pyq-sync-hint" data-action="pyq-auth">' +
        '☁ Sign in to sync progress' +
      '</button>'
    ) : '';

    var progressPct = total ? Math.round(((idx + 1) / total) * 100) : 0;

    return (
      '<div class="kn-pyq-stage" id="knPyqCardsContainer">' +
        '<!-- Progress Strip -->' +
        '<div class="kn-pyq-progress-strip">' +
          '<div class="kn-pyq-progress-top">' +
            '<div class="kn-pyq-progress-left">' +
              '<span class="kn-pyq-qcounter">Question <strong>' + (idx + 1) + '</strong> of <strong>' + total + '</strong></span>' +
              '<span class="kn-pyq-badge kn-pyq-badge--year">' + esc(examDisplay) + '</span>' +
              completionBadgeHTML +
            '</div>' +
            '<div class="kn-pyq-progress-right">' +
              guestSyncHint +
              '<button type="button" class="kn-pyq-bookmark-btn ' + (isStarred ? 'is-starred' : '') + '" data-action="toggle-bookmark" data-id="' + esc(m.id) + '" aria-pressed="' + (isStarred ? 'true' : 'false') + '" aria-label="' + (isStarred ? 'Remove bookmark' : 'Bookmark question') + '" title="Bookmark Question (B)">' +
                '<span class="kn-pyq-bm-star">' + (isStarred ? '★' : '☆') + '</span>' +
                '<span class="kn-pyq-hide-xs">' + (isStarred ? 'Bookmarked' : 'Bookmark') + '</span>' +
              '</button>' +
              '<button type="button" class="kn-pyq-nav-trigger" data-action="pyq-toggle-navigator" aria-expanded="' + (state.pyq.navigatorOpen ? 'true' : 'false') + '" title="Open Question Navigator (G)">' +
                '<span>▦</span> <span>Navigator</span> <span class="kn-pyq-nav-ratio">' + summary.completed + '/' + summary.total + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="kn-pyq-progress-track" aria-label="Question progress ' + (idx + 1) + ' of ' + total + '">' +
            '<div class="kn-pyq-progress-fill" style="width:' + progressPct + '%;"></div>' +
          '</div>' +
        '</div>' +

        '<!-- Single Active Question Glass Card -->' +
        '<article class="kn-pyq-card kn-pyq-question-card" data-id="' + esc(m.id) + '">' +
          '<div class="kn-pyq-badges-row">' +
            '<div class="kn-pyq-badges-left">' +
              '<span class="kn-pyq-badge kn-pyq-badge--qnum">' + esc(qNumLabel) + '</span>' +
              '<span class="kn-pyq-badge kn-pyq-badge--topic">' + esc(topicName) + '</span>' +
              '<span class="kn-pyq-badge kn-pyq-badge--chapter">Ch ' + esc(m.chapterId) + '</span>' +
              (isCompleted ? '<span class="kn-pyq-badge kn-pyq-badge--done">✓</span>' : '') +
            '</div>' +
            '<div class="kn-pyq-badges-right">' +
              '<button type="button" class="kn-pyq-evidence-badge ' + evMeta.cls + '" data-action="pyq-toggle-evidence" data-id="' + esc(m.id) + '" aria-expanded="' + (isEvidenceOpen ? 'true' : 'false') + '" aria-controls="knPyqEvidencePanel-' + esc(m.id) + '" title="View Evidence Verification & References">' +
                '<span class="kn-pyq-ev-dot">' + esc(evMeta.icon) + '</span>' +
                '<span>' + esc(evMeta.label) + '</span>' +
              '</button>' +
              '<span class="kn-pyq-badge kn-pyq-badge--conf ' + confClass + '">' + esc(confText) + '</span>' +
            '</div>' +
          '</div>' +
          (isEvidenceOpen ? renderPyqEvidencePanelHTML(m, evMeta, ansLetter) : '') + +

          '<h2 class="kn-pyq-stem">' + esc(m.question) + '</h2>' +
          mediaHTML +
          optionsHTML +

          '<!-- Independent Answer Reveal & Explanation Controls -->' +
          '<div class="kn-pyq-action-row">' +
            (!isRevealed
              ? '<button type="button" class="kn-pyq-action-btn kn-pyq-reveal-btn" data-action="pyq-reveal-answer" data-id="' + esc(m.id) + '" title="Reveal Answer without expanding explanation (R)">' +
                  '<span>👁</span> Reveal Answer' +
                '</button>'
              : ''
            ) +
            '<button type="button" class="kn-pyq-action-btn kn-pyq-expl-toggle-btn ' + (isExplOpen ? 'is-open' : '') + '" data-action="pyq-toggle-explanation" data-id="' + esc(m.id) + '" aria-expanded="' + (isExplOpen ? 'true' : 'false') + '" aria-controls="knPyqExplanationDrawer" title="Toggle Detailed Explanation (E)">' +
              '<span>' + (isExplOpen ? '▲' : '📖') + '</span> ' +
              (isExplOpen ? 'Hide Detailed Explanation' : 'View Detailed Explanation') +
            '</button>' +
          '</div>' +

          answerBannerHTML +
          (isExplOpen ? renderPyqExplanationHTML(m, ans, isAttempted, isRevealed) : '') +
        '</article>' +
      '</div>'
    );
  }

  function renderPyqPaginationHTML(filtered, baseList) {
    if (!filtered.length) return '<div class="kn-pyq-pagination" id="knPyqPaginationContainer"></div>';
    var idx = resolveActivePyqIndex(filtered);
    var total = filtered.length;
    var isFirst = idx <= 0;
    var isLast = idx >= total - 1;
    var summary = getPyqProgressSummary(baseList && baseList.length ? baseList : filtered);

    return (
      '<nav class="kn-pyq-pagination kn-pyq-bottom-dock" id="knPyqPaginationContainer" aria-label="Question Navigation">' +
        '<div class="kn-pyq-dock-group">' +
          '<button type="button" class="kn-pyq-page-btn kn-pyq-page-btn--edge" data-action="pyq-first-q"' + (isFirst ? ' disabled' : '') + ' title="First Question (Home)" aria-label="First Question">⏮</button>' +
          '<button type="button" class="kn-pyq-page-btn" data-action="pyq-prev-page"' + (isFirst ? ' disabled' : '') + ' title="Previous Question (Left Arrow)">← Prev</button>' +
        '</div>' +
        '<div class="kn-pyq-dock-center">' +
          '<button type="button" class="kn-pyq-dock-nav-btn" data-action="pyq-toggle-navigator" aria-label="Open Question Navigator">' +
            '<span>▦</span> <strong>' + (idx + 1) + ' / ' + total + '</strong> <span class="kn-pyq-hide-xs">· ' + summary.completed + ' Done</span>' +
          '</button>' +
          '<button type="button" class="kn-pyq-dock-jump-btn kn-pyq-hide-sm" data-action="pyq-jump-next-unanswered" title="Jump to next unanswered question">Next Unanswered ↷</button>' +
        '</div>' +
        '<div class="kn-pyq-dock-group">' +
          '<button type="button" class="kn-pyq-page-btn kn-pyq-page-btn--primary" data-action="pyq-next-page"' + (isLast ? ' disabled' : '') + ' title="Next Question (Right Arrow)">Next →</button>' +
          '<button type="button" class="kn-pyq-page-btn kn-pyq-page-btn--edge" data-action="pyq-last-q"' + (isLast ? ' disabled' : '') + ' title="Last Question (End)" aria-label="Last Question">⏭</button>' +
        '</div>' +
      '</nav>'
    );
  }

  // ── Canonical Topic to Study Topic Mapping ──────────────────────────────
  var CANONICAL_TOPIC_TO_STUDY = {
    "Mechanical Ventilation": {
      studyId: "ventilator-modes-waveforms-asynchrony",
      title: "Ventilator Modes, Waveforms & Asynchrony"
    },
    "Hemodynamics": {
      studyId: "fluid-responsiveness-dynamic-indices",
      title: "Dynamic Fluid Responsiveness & Resuscitation"
    },
    "ICU Procedures & Monitoring": {
      studyId: "pocus-critical-care-vexus-blue-rush",
      title: "Bedside POCUS, Vascular Imaging & VExUS"
    },
    "Infectious Diseases": {
      studyId: "multidrug-resistant-pathogens-icu",
      title: "Severe ICU Infections & MDR Pathogens"
    },
    "Pharmacology & Oncology": {
      studyId: "vasopressors-inotropes-titration-protocols",
      title: "Vasoactive Therapeutics & ICU Pharmacology"
    },
    "Toxicology": {
      studyId: "toxicology-antidotes-extracorporeal-elimination",
      title: "Clinical Toxicology, Antidotes & EXTRIP"
    },
    "Sepsis": {
      studyId: "sepsis3-hour1-bundle-resuscitation",
      title: "Sepsis-3 Definitions & Hour-1 Bundle"
    },
    "Neurocritical Care": {
      studyId: "tbi-neuromonitoring-raised-icp",
      title: "Traumatic Brain Injury & Raised ICP"
    },
    "Nutrition & GI": {
      studyId: "acute-liver-failure-nutrition-icu",
      title: "ICU Clinical Nutrition & Refeeding"
    },
    "ACLS / CPR": {
      studyId: "hypoxic-ischemic-encephalopathy-ttm-postarrest",
      title: "Post-Cardiac Arrest Care & TTM"
    },
    "Trauma & Burns": {
      studyId: "trauma-resuscitation-damage-control",
      title: "Polytrauma Resuscitation & Damage Control"
    },
    "Electrolytes & Metabolic": {
      studyId: "severe-electrolyte-disturbances-icu",
      title: "Severe Electrolyte Disturbances (Na/K/Ca)"
    },
    "Obstetric Critical Care": {
      studyId: "preeclampsia-eclampsia-hellp-syndrome",
      title: "Obstetric Critical Care & Preeclampsia"
    },
    "Renal Critical Care": {
      studyId: "aki-kdigo-crrt-modalities",
      title: "Acute Kidney Injury & CRRT Modalities"
    },
    "Cardiovascular Critical Care": {
      studyId: "cardiogenic-shock-scai",
      title: "Cardiogenic Shock & Acute Coronary Care"
    },
    "Acid-Base Disorders": {
      studyId: "abg-metabolic-acidosis",
      title: "Complex Acid-Base & ABG Interpretation"
    },
    "Hematology & Transfusion": {
      studyId: "massive-transfusion-rotem-teg-coagulopathy",
      title: "Massive Transfusion (MTP) & ROTEM/TEG"
    },
    "Physiology": {
      studyId: "hemodynamics-shock-approach",
      title: "Applied Physiology & Oxygen Delivery"
    },
    "Pediatric Critical Care": {
      studyId: "pediatric-septic-shock-resuscitation",
      title: "Pediatric Shock & Resuscitation"
    },
    "Radiology": {
      studyId: "pocus-critical-care-vexus-blue-rush",
      title: "Chest Radiography & Critical Care Ultrasound"
    },
    "Scoring Systems & General ICU": {
      studyId: "icu-organization-scoring-ethics",
      title: "ICU Organization & Severity Scores"
    },
    "Miscellaneous": {
      studyId: "icu-organization-scoring-ethics",
      title: "ICU Organization & Quality Bundles"
    }
  };

  function computeFrequentlyAskedTopics(filterExam) {
    filterExam = filterExam || "all";
    var topicMap = {};
    var totalPYQs = 0;

    state.mcqs.forEach(function (m) {
      if (!isPYQ(m)) return;
      var ex = getPYQExam(m);
      if (filterExam !== "all" && ex !== filterExam) return;

      totalPYQs++;
      var tName = getPYQTopic(m);
      if (!topicMap[tName]) {
        topicMap[tName] = {
          name: tName,
          total: 0,
          neet: 0,
          iniSs: 0,
          iniCet: 0,
          concepts: {}
        };
      }
      topicMap[tName].total++;
      if (ex === "INI-CET-SS-2026") {
        topicMap[tName].iniCet++;
      } else if (ex === "INI-SS") {
        topicMap[tName].iniSs++;
      } else {
        topicMap[tName].neet++;
      }

      if (m.tags && Array.isArray(m.tags)) {
        m.tags.forEach(function (tag) {
          if (!tag) return;
          var cleanTag = String(tag).trim();
          if (cleanTag && cleanTag !== tName && cleanTag.length > 2 && cleanTag.length < 35 && cleanTag.indexOf("Recall") === -1 && cleanTag.indexOf("NEET") === -1 && cleanTag.indexOf("INI") === -1) {
            topicMap[tName].concepts[cleanTag] = (topicMap[tName].concepts[cleanTag] || 0) + 1;
          }
        });
      }
    });

    var list = [];
    for (var k in topicMap) {
      if (Object.prototype.hasOwnProperty.call(topicMap, k)) {
        var item = topicMap[k];
        var pct = totalPYQs > 0 ? ((item.total / totalPYQs) * 100) : 0;
        var sortedConcepts = Object.keys(item.concepts).sort(function (a, b) {
          return item.concepts[b] - item.concepts[a];
        }).slice(0, 4);

        var studyInfo = CANONICAL_TOPIC_TO_STUDY[item.name] || {
          studyId: "icu-organization-scoring-ethics",
          title: "Critical Care Curriculum"
        };

        list.push({
          name: item.name,
          total: item.total,
          neet: item.neet,
          iniSs: item.iniSs,
          iniCet: item.iniCet,
          percentage: pct,
          concepts: sortedConcepts,
          studyId: studyInfo.studyId,
          studyTitle: studyInfo.title
        });
      }
    }

    list.sort(function (a, b) {
      if (b.total !== a.total) return b.total - a.total;
      return a.name.localeCompare(b.name);
    });

    list.forEach(function (item, idx) {
      item.rank = idx + 1;
    });

    return {
      totalPYQs: totalPYQs,
      topics: list
    };
  }

  function renderPyqFrequentlyAskedCardsHTML() {
    var examFilter = state.pyq.faqExamFilter || "all";
    var data = computeFrequentlyAskedTopics(examFilter);
    var sortMode = state.pyq.faqSort || "freq";
    var query = (state.pyq.faqSearch || "").trim().toLowerCase();

    var filtered = data.topics.filter(function (t) {
      if (!query) return true;
      if (t.name.toLowerCase().indexOf(query) !== -1) return true;
      if (t.studyTitle.toLowerCase().indexOf(query) !== -1) return true;
      for (var i = 0; i < t.concepts.length; i++) {
        if (t.concepts[i].toLowerCase().indexOf(query) !== -1) return true;
      }
      return false;
    });

    if (sortMode === "name") {
      filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else {
      filtered.sort(function (a, b) { return b.total - a.total; });
    }

    if (!filtered.length) {
      return (
        '<div class="kn-pyq-faq-empty" id="knPyqFaqCardsContainer">' +
          '<div style="font-size:32px; margin-bottom:10px;">🔍</div>' +
          '<h4 style="margin:0 0 6px 0;">No matching high-yield topics found</h4>' +
          '<p style="color:var(--text-muted); margin:0 0 16px 0;">Try adjusting your search terms or exam filter.</p>' +
          '<button type="button" class="kn-pyq-page-btn" data-action="faq-clear-search">Clear Search</button>' +
        '</div>'
      );
    }

    var maxTotal = data.topics.length ? data.topics[0].total : 1;
    var cardsHTML = '';

    filtered.forEach(function (topic) {
      var barPct = Math.round((topic.total / maxTotal) * 100);
      var sharePct = topic.percentage.toFixed(1);

      // Rank Badge
      var rankBadgeHTML = '';
      if (topic.rank === 1) {
        rankBadgeHTML = '<span class="kn-pyq-rank-badge kn-pyq-rank-badge--gold">🥇 Rank #1</span>';
      } else if (topic.rank === 2) {
        rankBadgeHTML = '<span class="kn-pyq-rank-badge kn-pyq-rank-badge--silver">🥈 Rank #2</span>';
      } else if (topic.rank === 3) {
        rankBadgeHTML = '<span class="kn-pyq-rank-badge kn-pyq-rank-badge--bronze">🥉 Rank #3</span>';
      } else {
        rankBadgeHTML = '<span class="kn-pyq-rank-badge">Rank #' + topic.rank + '</span>';
      }

      // Yield Category Badge
      var yieldTagHTML = '';
      if (topic.rank <= 3) {
        yieldTagHTML = '<span class="kn-pyq-yield-tag kn-pyq-yield-tag--must-know">🔥 Must-Know (High Yield)</span>';
      } else if (topic.rank <= 8) {
        yieldTagHTML = '<span class="kn-pyq-yield-tag kn-pyq-yield-tag--core">⚡ Core Exam Priority</span>';
      } else if (topic.rank <= 14) {
        yieldTagHTML = '<span class="kn-pyq-yield-tag kn-pyq-yield-tag--consistent">📈 Regular Exam Yield</span>';
      } else {
        yieldTagHTML = '<span class="kn-pyq-yield-tag kn-pyq-yield-tag--subspec">🎯 Focused Subspecialty</span>';
      }

      // Concept chips
      var conceptsHTML = '';
      if (topic.concepts && topic.concepts.length) {
        conceptsHTML = '<div class="kn-pyq-concepts-row">';
        topic.concepts.forEach(function (c) {
          conceptsHTML += '<span class="kn-pyq-concept-chip">' + esc(c) + '</span>';
        });
        conceptsHTML += '</div>';
      }

      cardsHTML += (
        '<article class="kn-pyq-rank-card">' +
          '<div class="kn-pyq-rank-card-header">' +
            '<div class="kn-pyq-rank-top-row">' +
              '<div class="kn-pyq-rank-badges-wrap">' +
                rankBadgeHTML +
                yieldTagHTML +
              '</div>' +
              '<div class="kn-pyq-rank-stat-pill">' +
                '<strong>' + topic.total + '</strong> Qs &bull; ' + sharePct + '% Share' +
              '</div>' +
            '</div>' +
            '<h3 class="kn-pyq-rank-title">' + esc(topic.name) + '</h3>' +
          '</div>' +

          '<div class="kn-pyq-rank-card-body">' +
            '<!-- Relative Frequency Bar -->' +
            '<div class="kn-pyq-freq-bar-wrap" title="' + sharePct + '% of verified PYQs">' +
              '<div class="kn-pyq-freq-bar-bg">' +
                '<div class="kn-pyq-freq-bar-fill" style="width:' + barPct + '%;"></div>' +
              '</div>' +
            '</div>' +

            '<!-- Exam Breakdown -->' +
            '<div class="kn-pyq-breakdown-row">' +
              '<span class="kn-pyq-breakdown-chip kn-pyq-breakdown-chip--neet" title="NEET-SS Recall Questions">🎯 NEET-SS: <strong>' + topic.neet + '</strong></span>' +
              '<span class="kn-pyq-breakdown-chip kn-pyq-breakdown-chip--ini" title="INI-SS Nov 2025 Recall Questions">🏛️ INI-SS: <strong>' + topic.iniSs + '</strong></span>' +
              '<span class="kn-pyq-breakdown-chip kn-pyq-breakdown-chip--inicet" title="INI-CET SS 2026 Recall Questions">⭐ INI-CET: <strong>' + topic.iniCet + '</strong></span>' +
            '</div>' +

            conceptsHTML +
          '</div>' +

          '<div class="kn-pyq-rank-card-footer">' +
            '<button type="button" class="kn-pyq-faq-btn kn-pyq-faq-btn--study" data-action="faq-study-topic" data-study-id="' + esc(topic.studyId) + '">' +
              '📖 Study Chapter' +
            '</button>' +
            '<button type="button" class="kn-pyq-faq-btn kn-pyq-faq-btn--practise" data-action="faq-practise-topic" data-topic="' + esc(topic.name) + '">' +
              '📝 Practise ' + topic.total + ' PYQs' +
            '</button>' +
          '</div>' +
        '</article>'
      );
    });

    return '<div class="kn-pyq-faq-grid" id="knPyqFaqCardsContainer">' + cardsHTML + '</div>';
  }

  function renderPyqFrequentlyAskedView() {
    var examFilter = state.pyq.faqExamFilter || "all";
    var data = computeFrequentlyAskedTopics(examFilter);
    var sortMode = state.pyq.faqSort || "freq";

    // Calculate totals across all exams for filter pill counts
    var allData = computeFrequentlyAskedTopics("all");
    var neetData = computeFrequentlyAskedTopics("NEET-SS");
    var iniData = computeFrequentlyAskedTopics("INI-SS");
    var iniCetData = computeFrequentlyAskedTopics("INI-CET-SS-2026");

    var topTopic = data.topics.length ? data.topics[0] : null;
    var topTopicStr = topTopic ? (topTopic.name + ' (' + topTopic.percentage.toFixed(1) + '%)') : 'Mechanical Ventilation';

    return (
      '<div class="kn-pyq-explorer-view kn-pyq-faq-view">' +
        '<!-- 1. Header Card (Aligned with Study Section Design Language) -->' +
        '<section class="kn-pyq-header-card kn-pyq-header-card--faq">' +
          '<div class="kn-pyq-header-top">' +
            '<div>' +
              '<div class="kn-pyq-badge-eyebrow">HIGH-YIELD FREQUENCY ENGINE</div>' +
              '<h2 class="kn-pyq-title">🔥 Frequently Asked Topics — Critical Care PYQs</h2>' +
              '<p class="kn-pyq-subtitle">Topic rankings automatically derived from all 312+ verified recall questions (NEET-SS, INI-SS &amp; INI-CET SS). Prioritize high-yield topics with direct links to exam-oriented study chapters and topic question sets.</p>' +
            '</div>' +
            '<div class="kn-pyq-header-actions">' +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm kn-mcq-btn--study-exit" data-action="faq-back-to-pyq" title="Return to Topic Explorer">← PYQ Explorer</button>' +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--sm kn-mcq-btn--study-exit" data-action="exit-to-study" title="Return to Study Mode">← Study Mode</button>' +
              '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary kn-mcq-btn--sm" data-action="go-builder">⚡ Custom Test</button>' +
            '</div>' +
          '</div>' +
          '<div class="kn-pyq-stats-grid">' +
            '<div class="kn-pyq-stat-item">' +
              '<div class="kn-pyq-stat-label">TOTAL PYQS ANALYZED</div>' +
              '<div class="kn-pyq-stat-val">' + data.totalPYQs + '</div>' +
            '</div>' +
            '<div class="kn-pyq-stat-item">' +
              '<div class="kn-pyq-stat-label">EXAM DOMAINS</div>' +
              '<div class="kn-pyq-stat-val">' + data.topics.length + ' Topics</div>' +
            '</div>' +
            '<div class="kn-pyq-stat-item">' +
              '<div class="kn-pyq-stat-label">#1 HIGH-YIELD DOMAIN</div>' +
              '<div class="kn-pyq-stat-val" style="font-size:14.5px;">' + esc(topTopicStr) + '</div>' +
            '</div>' +
            '<div class="kn-pyq-stat-item">' +
              '<div class="kn-pyq-stat-label">TOP 3 TOPICS SHARE</div>' +
              '<div class="kn-pyq-stat-val">33.0% of All Qs</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- 2. Controls Wrap: Exam Scope Switcher, View Mode & Sort -->' +
        '<div class="kn-pyq-controls-wrap">' +
          '<div class="kn-pyq-switchers-row">' +
            '<div class="kn-pyq-pill-group" role="tablist" aria-label="Exam Scope">' +
              '<span class="kn-pyq-group-label">Exam:</span>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (examFilter === "all" ? "active" : "") + '" data-action="faq-set-exam-filter" data-exam="all">All Exams (' + allData.totalPYQs + ')</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (examFilter === "NEET-SS" ? "active" : "") + '" data-action="faq-set-exam-filter" data-exam="NEET-SS">🎯 NEET-SS (' + neetData.totalPYQs + ')</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (examFilter === "INI-SS" ? "active" : "") + '" data-action="faq-set-exam-filter" data-exam="INI-SS">🏛️ INI-SS Nov 25 (' + iniData.totalPYQs + ')</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (examFilter === "INI-CET-SS-2026" ? "active" : "") + '" data-action="faq-set-exam-filter" data-exam="INI-CET-SS-2026">⭐ INI-CET 2026 (' + iniCetData.totalPYQs + ')</button>' +
            '</div>' +

            '<div class="kn-pyq-pill-group" role="tablist" aria-label="Viewing Mode">' +
              '<span class="kn-pyq-group-label">View:</span>' +
              '<button type="button" class="kn-pyq-pill-btn" data-action="pyq-set-mode" data-mode="topic">🗂️ Topic-wise Explorer</button>' +
              '<button type="button" class="kn-pyq-pill-btn" data-action="pyq-set-mode" data-mode="all">📋 All Questions</button>' +
              '<button type="button" class="kn-pyq-pill-btn active kn-pyq-pill-btn--freq" data-action="pyq-set-mode" data-mode="frequent">🔥 Frequently Asked</button>' +
            '</div>' +

            '<div class="kn-pyq-pill-group" role="tablist" aria-label="Sort Frequency">' +
              '<span class="kn-pyq-group-label">Sort:</span>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (sortMode === "freq" ? "active" : "") + '" data-action="faq-set-sort" data-sort="freq">Highest Frequency</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (sortMode === "name" ? "active" : "") + '" data-action="faq-set-sort" data-sort="name">A–Z</button>' +
            '</div>' +
          '</div>' +

          '<div class="kn-pyq-search-wrap">' +
            '<input type="search" class="kn-pyq-search-input" id="knPyqFaqSearchInput"' +
              ' placeholder="Search frequently asked topics or tested concepts (e.g., Ventilation, Sepsis, Driving Pressure, Auto-PEEP)..."' +
              ' value="' + esc(state.pyq.faqSearch) + '" autocomplete="off">' +
            (state.pyq.faqSearch ? '<button type="button" class="kn-pyq-search-clear" data-action="faq-clear-search" aria-label="Clear search">×</button>' : '') +
          '</div>' +
        '</div>' +

        '<!-- 3. Topic Cards Grid -->' +
        renderPyqFrequentlyAskedCardsHTML() +
      '</div>'
    );
  }

  function renderPyqView() {
    if (state.pyq.mode === "frequent" || state.pyq.mode === "frequently-asked" || state.pyq.mode === "faq") {
      return renderPyqFrequentlyAskedView();
    }

    var counts = getPYQTopicCounts();
    var baseList = getPyqBaseList();
    var filtered = getFilteredPYQs();
    var examCnts = getPyqExamCounts();
    var countNeetAll = examCnts.neetAll;
    var countNeet2025 = examCnts.neet2025;
    var countNeet2024 = examCnts.neet2024;
    var countIniAll = examCnts.iniAll;
    var countIniCet2026 = examCnts.iniCet2026;
    var countAllExams = examCnts.total;

    var selectedExam = state.pyq.exam || "NEET-SS";
    var selectedYear = state.pyq.year;
    var activeTopic = state.pyq.topic;
    var activeStatus = state.pyq.statusFilter || "all";

    var topicOrder = [
      "all",
      "Mechanical Ventilation",
      "Hemodynamics",
      "Sepsis",
      "Neurocritical Care",
      "Acid-Base Disorders",
      "Renal Critical Care",
      "ACLS / CPR",
      "Infectious Diseases",
      "Obstetric Critical Care",
      "Cardiovascular Critical Care",
      "Electrolytes & Metabolic",
      "ICU Procedures & Monitoring",
      "Pharmacology & Oncology",
      "Toxicology",
      "Hematology & Transfusion",
      "Trauma & Burns",
      "Nutrition & GI",
      "Physiology",
      "Radiology",
      "Miscellaneous"
    ];

    var topicDisplayMap = {
      "all": "All Topics",
      "Mechanical Ventilation": "Ventilation",
      "Hemodynamics": "Hemodynamics",
      "Sepsis": "Sepsis",
      "Neurocritical Care": "NeuroICU",
      "Acid-Base Disorders": "Acid-Base",
      "Renal Critical Care": "Renal",
      "ACLS / CPR": "ACLS/CPR",
      "Infectious Diseases": "Infections",
      "Obstetric Critical Care": "Obstetrics",
      "Cardiovascular Critical Care": "Cardiology",
      "Electrolytes & Metabolic": "Metabolic",
      "ICU Procedures & Monitoring": "Procedures",
      "Pharmacology & Oncology": "Pharmacology",
      "Toxicology": "Toxicology",
      "Hematology & Transfusion": "Hematology",
      "Trauma & Burns": "Trauma",
      "Nutrition & GI": "Nutrition/GI",
      "Physiology": "Physiology",
      "Radiology": "Radiology",
      "Miscellaneous": "Misc"
    };

    var chipsHTML = "";
    topicOrder.forEach(function (tKey) {
      var cCount = counts[tKey] || 0;
      if (tKey !== "all" && cCount === 0) return;
      var label = topicDisplayMap[tKey] || tKey;
      var isActive = activeTopic === tKey;
      chipsHTML += (
        '<button type="button" class="kn-pyq-chip ' + (isActive ? 'active' : '') + '" data-action="pyq-set-topic" data-topic="' + esc(tKey) + '">' +
          esc(label) + ' <span class="kn-pyq-chip-count">(' + cCount + ')</span>' +
        '</button>'
      );
    });

    var periodSelectorHTML = "";
    if (selectedExam === "INI-CET-SS-2026") {
      periodSelectorHTML = (
        '<div class="kn-pyq-pill-group" role="tablist" aria-label="Examination Session">' +
          '<span class="kn-pyq-group-label">Session:</span>' +
          '<button type="button" class="kn-pyq-pill-btn active" data-action="pyq-set-session" data-session="april2026">April 2026 (' + countIniCet2026 + ')</button>' +
        '</div>'
      );
    } else if (selectedExam === "INI-SS") {
      periodSelectorHTML = (
        '<div class="kn-pyq-pill-group" role="tablist" aria-label="Examination Session">' +
          '<span class="kn-pyq-group-label">Session:</span>' +
          '<button type="button" class="kn-pyq-pill-btn active" data-action="pyq-set-session" data-session="nov2025">Nov 2025 (' + countIniAll + ')</button>' +
        '</div>'
      );
    } else if (selectedExam === "NEET-SS") {
      periodSelectorHTML = (
        '<div class="kn-pyq-pill-group" role="tablist" aria-label="Examination Year">' +
          '<span class="kn-pyq-group-label">Year:</span>' +
          '<button type="button" class="kn-pyq-pill-btn ' + (selectedYear === "all" ? "active" : "") + '" data-action="pyq-set-year" data-year="all">All (' + countNeetAll + ')</button>' +
          '<button type="button" class="kn-pyq-pill-btn ' + (selectedYear === "2025" ? "active" : "") + '" data-action="pyq-set-year" data-year="2025">2025 (' + countNeet2025 + ')</button>' +
          '<button type="button" class="kn-pyq-pill-btn ' + (selectedYear === "2024" ? "active" : "") + '" data-action="pyq-set-year" data-year="2024">2024 (' + countNeet2024 + ')</button>' +
        '</div>'
      );
    }

    var activeFilterBadges = 0;
    if (activeTopic !== "all") activeFilterBadges++;
    if (activeStatus !== "all") activeFilterBadges++;
    if ((state.pyq.search || "").trim()) activeFilterBadges++;

    var summary = getPyqProgressSummary(baseList);

    return (
      '<div class="kn-pyq-explorer-view kn-pyq-single-mode">' +
        '<!-- Compact Glass Controls & Filters -->' +
        '<section class="kn-pyq-controls-wrap ' + (state.pyq.filtersOpen ? 'is-filters-open' : '') + '">' +
          '<div class="kn-pyq-switchers-row">' +
            '<div class="kn-pyq-pill-group" role="tablist" aria-label="Select Examination">' +
              '<span class="kn-pyq-group-label">Exam:</span>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (selectedExam === "NEET-SS" ? "active" : "") + '" data-action="pyq-set-exam" data-exam="NEET-SS">NEET-SS (' + countNeetAll + ')</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (selectedExam === "INI-SS" ? "active" : "") + '" data-action="pyq-set-exam" data-exam="INI-SS">INI-SS (' + countIniAll + ')</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (selectedExam === "INI-CET-SS-2026" ? "active" : "") + '" data-action="pyq-set-exam" data-exam="INI-CET-SS-2026">INI-CET 26 (' + countIniCet2026 + ')</button>' +
              '<button type="button" class="kn-pyq-pill-btn ' + (selectedExam === "all" ? "active" : "") + '" data-action="pyq-set-exam" data-exam="all">All (' + countAllExams + ')</button>' +
            '</div>' +

            periodSelectorHTML +

            '<button type="button" class="kn-pyq-filters-toggle" data-action="pyq-toggle-filters" aria-expanded="' + (state.pyq.filtersOpen ? 'true' : 'false') + '">' +
              '<span>⚙ Topics &amp; Search</span>' +
              (activeFilterBadges > 0 ? '<span class="kn-pyq-filter-dot">' + activeFilterBadges + '</span>' : '') +
              '<span class="kn-pyq-filter-chev">' + (state.pyq.filtersOpen ? '▲' : '▼') + '</span>' +
            '</button>' +
          '</div>' +

          '<div class="kn-pyq-filters-collapsible">' +
            '<div class="kn-pyq-search-status-row">' +
              '<div class="kn-pyq-search-wrap">' +
                '<input type="search" class="kn-pyq-search-input" id="knPyqSearchInput"' +
                  ' placeholder="Search clinical keywords, trials, drugs, or concepts..."' +
                  ' value="' + esc(state.pyq.search) + '" autocomplete="off">' +
                (state.pyq.search ? '<button type="button" class="kn-pyq-search-clear" data-action="pyq-clear-search" aria-label="Clear search">×</button>' : '') +
              '</div>' +

              '<div class="kn-pyq-status-filter-pills" role="tablist" aria-label="Filter by Question Status">' +
                '<button type="button" class="kn-pyq-sfilter ' + (activeStatus === "all" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="all">All (' + summary.total + ')</button>' +
                '<button type="button" class="kn-pyq-sfilter ' + (activeStatus === "unattempted" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="unattempted">Unattempted (' + summary.remaining + ')</button>' +
                '<button type="button" class="kn-pyq-sfilter ' + (activeStatus === "correct" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="correct">Correct (' + summary.correct + ')</button>' +
                '<button type="button" class="kn-pyq-sfilter ' + (activeStatus === "incorrect" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="incorrect">Incorrect (' + summary.incorrect + ')</button>' +
                '<button type="button" class="kn-pyq-sfilter ' + (activeStatus === "bookmarked" ? "is-active" : "") + '" data-action="pyq-set-status-filter" data-status="bookmarked">★ (' + summary.bookmarked + ')</button>' +
              '</div>' +
            '</div>' +

            '<div class="kn-pyq-chips-track">' +
              chipsHTML +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- Single Active Question Stage -->' +
        renderPyqCardsHTML(filtered, baseList) +

        '<!-- Bottom Sticky / Docked Navigation -->' +
        renderPyqPaginationHTML(filtered, baseList) +

        '<!-- Compact Question Navigator Overlay -->' +
        renderPyqNavigatorHTML(baseList, filtered) +
      '</div>'
    );
  }

  // ── Master Render Function ───────────────────────────────────────────────
  function render() {
    if (!container) return;

    if (state.loading) {
      container.innerHTML = (
        renderTopBar() +
        '<div class="kn-mcq-qcard" style="text-align:center; padding:60px 20px;">' +
          '<div style="font-size:28px; margin-bottom:12px;">⏳</div>' +
          '<h3 style="margin:0 0 8px 0;">Loading High Yield MCQ Engine…</h3>' +
          '<p style="color:var(--text-muted); margin:0;">Accessing offline cache and 31 clinical chapter banks.</p>' +
        '</div>'
      );
      return;
    }

    if (state.error) {
      container.innerHTML = (
        renderTopBar() +
        '<div class="kn-mcq-qcard" style="text-align:center; padding:40px 20px;">' +
          '<h3 style="color:var(--mcq-danger);">⚠️ Failed to load questions</h3>' +
          '<p>' + esc(state.error.message) + '</p>' +
          '<button type="button" class="kn-mcq-btn kn-mcq-btn--primary" data-action="retry">Retry</button>' +
        '</div>'
      );
      return;
    }

    var bodyContent = '';
    if (state.viewMode === "directory") {
      bodyContent = renderDirectoryView();
    } else if (state.viewMode === "pyq") {
      bodyContent = renderPyqView();
    } else if (state.viewMode === "builder") {
      bodyContent = renderBuilderView();
    } else if (state.viewMode === "practice") {
      bodyContent = renderPracticeView();
    } else if (state.viewMode === "exam") {
      bodyContent = renderExamView();
    } else if (state.viewMode === "results") {
      bodyContent = renderResultsView();
    } else if (state.viewMode === "review") {
      bodyContent = renderReviewView();
    }

    container.innerHTML = renderTopBar() + bodyContent;
  }

  // ── Actions & Logic ──────────────────────────────────────────────────────
  function startCustomExam(opts) {
    opts = opts || {};
    var examTarget = opts.exam || "all";
    var count = opts.count || 25;
    var difficulty = opts.difficulty || "all";
    var chapterIds = opts.chapterIds || [];
    var timerPerQ = opts.timerPerQ || 0; // seconds

    // Filter candidate pool
    var pool = state.mcqs.filter(function (m) {
      if (examTarget !== "all" && m.exam !== examTarget) return false;
      if (difficulty !== "all" && m.difficulty !== difficulty) return false;
      if (chapterIds.length && chapterIds.indexOf(String(m.chapterId)) === -1 && chapterIds.indexOf(Number(m.chapterId)) === -1) {
        return false;
      }
      return true;
    });

    if (!pool.length) {
      alert("No questions matched your selection. Please broaden your chapter or exam filters.");
      return;
    }

    // Shuffle without repetition
    var shuffled = pool.slice();
    for (var i = shuffled.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }

    var selectedQuestions = shuffled.slice(0, Math.min(count, shuffled.length));
    var totalSeconds = timerPerQ > 0 ? selectedQuestions.length * timerPerQ : 0;

    clearExamTimer();

    var insufficientNotice = (selectedQuestions.length < count)
      ? ("Loaded all " + selectedQuestions.length + " MCQs available in selection (requested " + count + ").")
      : null;

    state.exam = {
      id: "exam-" + Date.now(),
      title: (examTarget === "all" ? "NEET-SS & INI-SS" : examTarget) + " Mock Test (" + selectedQuestions.length + " Qs)",
      questions: selectedQuestions,
      insufficientNotice: insufficientNotice,
      currentIndex: 0,
      userAnswers: {},
      markedForReview: {},
      startTime: Date.now(),
      timerDuration: totalSeconds,
      timerRemaining: totalSeconds,
      timerInterval: null,
      isSubmitted: false,
      results: null
    };

    startExamTimer();

    state.viewMode = "exam";
    state.paletteOpen = false;
    persistExam();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startExamTimer() {
    clearExamTimer();
    if (!state.exam || state.exam.isSubmitted || state.exam.timerRemaining <= 0) return;
    var lastTick = Date.now();
    state.exam.timerInterval = setInterval(function () {
      if (!state.exam || state.exam.isSubmitted) {
        clearExamTimer();
        return;
      }
      var now = Date.now();
      var elapsed = Math.round((now - lastTick) / 1000);
      if (elapsed >= 1) {
        state.exam.timerRemaining = Math.max(0, state.exam.timerRemaining - elapsed);
        lastTick = now;
        var badge = container ? container.querySelector(".kn-mcq-timer-badge") : null;
        if (badge) {
          var mins = Math.floor(state.exam.timerRemaining / 60);
          var secs = state.exam.timerRemaining % 60;
          badge.textContent = "⏱ " + (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
        }
        if (state.exam.timerRemaining <= 0) {
          clearExamTimer();
          submitExam(true);
        }
      }
    }, 1000);
  }

  function clearExamTimer() {
    if (state.exam && state.exam.timerInterval) {
      clearInterval(state.exam.timerInterval);
      state.exam.timerInterval = null;
    }
  }

  function submitExam(auto) {
    if (!state.exam || state.exam.isSubmitted) return;

    var answeredCount = Object.keys(state.exam.userAnswers).length;
    var total = state.exam.questions.length;

    if (!auto) {
      var msg = "Are you sure you want to submit your examination?\n" +
                "You have answered " + answeredCount + " of " + total + " questions.";
      if (!window.confirm(msg)) return;
    }

    clearExamTimer();

    state.exam.isSubmitted = true;

    // Evaluate
    var correct = 0;
    var incorrect = 0;
    var unanswered = 0;
    var chapterStats = {};
    var weakTopicMap = {};

    state.exam.questions.forEach(function (m) {
      var cIdx = correctIndex(m);
      var userPick = state.exam.userAnswers[m.id];
      var chId = m.chapterId;

      if (!chapterStats[chId]) {
        chapterStats[chId] = { chapterId: chId, title: chapterTitle(chId), total: 0, correct: 0 };
      }
      chapterStats[chId].total++;

      if (userPick === undefined) {
        unanswered++;
      } else if (userPick === cIdx) {
        correct++;
        chapterStats[chId].correct++;
      } else {
        incorrect++;
        if (m.topicId) {
          weakTopicMap[m.topicId] = {
            topicId: m.topicId,
            title: topicTitle(m.topicId),
            chapterId: chId
          };
        }
      }

      // Also record into persistent practice answers
      if (userPick !== undefined) {
        state.answers[m.id] = {
          selected: userPick,
          correct: userPick === cIdx,
          revealed: true,
          completed: true,
          updatedAt: Date.now()
        };
      }
    });

    persistProgress();
    var examSyncItems = [];
    state.exam.questions.forEach(function (m) {
      var userPick = state.exam.userAnswers[m.id];
      if (userPick !== undefined) {
        examSyncItems.push({
          questionId: m.id,
          selected: userPick,
          correct: userPick === correctIndex(m),
          revealed: true,
          completed: true
        });
      }
    });
    if (examSyncItems.length) syncQuestionProgressToServer(examSyncItems);

    var pct = total ? Math.round((correct / total) * 100) : 0;
    var headline = pct >= 80 ? "🏆 Excellent! Exam Ready" : pct >= 60 ? "📈 Good Performance — Refine Weak Topics" : "🎯 High Yield Revision Required";
    var feedback = "You scored " + correct + " out of " + total + " (" + pct + "%). " +
      (incorrect > 0 ? "Review your " + incorrect + " incorrect answers and high-yield topics below before testing again." : "Flawless score across all domains!");

    var chapterBreakdown = Object.values(chapterStats).sort(function (a, b) {
      return a.chapterId - b.chapterId;
    });

    state.exam.results = {
      total: total,
      correct: correct,
      incorrect: incorrect,
      unanswered: unanswered,
      score: correct,
      percent: pct,
      headline: headline,
      feedback: feedback,
      chapterBreakdown: chapterBreakdown,
      weakTopics: Object.values(weakTopicMap)
    };

    persistExam();
    state.viewMode = "results";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollPyqToStage() {
    try {
      if (container && container.scrollIntoView) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (_) {}
  }

  function jumpToPredicate(predicate) {
    var filtered = getFilteredPYQs();
    if (!filtered.length) return false;
    var startIdx = resolveActivePyqIndex(filtered);
    for (var offset = 1; offset <= filtered.length; offset++) {
      var candIdx = (startIdx + offset) % filtered.length;
      if (predicate(filtered[candIdx])) {
        state.pyq.currentIndex = candIdx;
        state.pyq.navigatorOpen = false;
        render();
        scrollPyqToStage();
        return true;
      }
    }
    return false;
  }

  function refreshPyqSearchView() {
    if (!container) return;
    var baseList = getPyqBaseList();
    var filtered = getFilteredPYQs();
    var cardsContainer = container.querySelector("#knPyqCardsContainer");
    var paginationContainer = container.querySelector("#knPyqPaginationContainer");
    if (cardsContainer) cardsContainer.outerHTML = renderPyqCardsHTML(filtered, baseList);
    if (paginationContainer) paginationContainer.outerHTML = renderPyqPaginationHTML(filtered, baseList);
  }

  // ── Event Handlers & Delegation ──────────────────────────────────────────
  function wireEvents() {
    if (!container) return;

    container.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;

      var action = btn.getAttribute("data-action");

      if (action === "toggle-theme") {
        triggerHaptic();
        toggleGlobalTheme();
        var tIcon = container.querySelector("#knPyqThemeIcon");
        if (tIcon) tIcon.textContent = isDarkThemeActive() ? "☀" : "☾";
        return;
      }

      if (action === "pyq-auth") {
        triggerHaptic();
        if (isUserAuthenticated()) {
          window.location.href = "workspace.html";
        } else if (window.KN_WORKSPACE && typeof window.KN_WORKSPACE.openAuthModal === "function") {
          window.KN_WORKSPACE.openAuthModal("signin", "Sign in to sync your PYQ progress & bookmarks across devices.");
        } else {
          window.location.href = "workspace.html";
        }
        return;
      }

      if (action === "pyq-toggle-filters") {
        triggerHaptic();
        state.pyq.filtersOpen = !state.pyq.filtersOpen;
        render();
        return;
      }

      if (action === "go-pyq") {
        triggerHaptic();
        clearExamTimer();
        state.viewMode = "pyq";
        state.pyq.mode = "topic";
        if (document.body && document.body.classList) document.body.classList.add("kn-pyq-mode");
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "pyq-set-exam") {
        triggerHaptic();
        state.pyq.exam = btn.getAttribute("data-exam") || "NEET-SS";
        state.pyq.year = "all";
        state.pyq.currentIndex = 0;
        state.pyq.topic = "all";
        try {
          var urlPyq2 = new URL(window.location.href);
          urlPyq2.searchParams.set("view", "pyq");
          urlPyq2.searchParams.set("exam", state.pyq.exam);
          window.history.replaceState({ view: "pyq", exam: state.pyq.exam }, "", urlPyq2.toString());
        } catch (_) {}
        filterPracticeList();
        render();
        return;
      }

      if (action === "pyq-set-session") {
        triggerHaptic();
        state.pyq.currentIndex = 0;
        state.pyq.topic = "all";
        filterPracticeList();
        render();
        return;
      }

      if (action === "pyq-set-year") {
        triggerHaptic();
        state.pyq.year = btn.getAttribute("data-year") || "all";
        state.pyq.currentIndex = 0;
        state.pyq.topic = "all";
        filterPracticeList();
        render();
        return;
      }

      if (action === "pyq-set-mode") {
        triggerHaptic();
        var targetMode = btn.getAttribute("data-mode");
        if (targetMode === "all") {
          state.pyq.mode = "all";
          state.pyq.exam = "all";
          state.pyq.topic = "all";
          state.pyq.currentIndex = 0;
          state.viewMode = "pyq";
        } else if (targetMode === "frequent") {
          state.pyq.mode = "frequent";
          state.viewMode = "pyq";
        } else {
          state.pyq.mode = "topic";
          state.viewMode = "pyq";
        }
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "faq-set-exam-filter") {
        triggerHaptic();
        state.pyq.faqExamFilter = btn.getAttribute("data-exam") || "all";
        render();
        return;
      }

      if (action === "faq-set-sort") {
        triggerHaptic();
        state.pyq.faqSort = btn.getAttribute("data-sort") || "freq";
        render();
        return;
      }

      if (action === "faq-clear-search") {
        triggerHaptic();
        state.pyq.faqSearch = "";
        render();
        return;
      }

      if (action === "faq-practise-topic") {
        triggerHaptic();
        var tName = btn.getAttribute("data-topic");
        state.pyq.mode = "topic";
        state.pyq.topic = tName || "all";
        state.pyq.currentIndex = 0;
        state.viewMode = "pyq";
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "faq-study-topic") {
        triggerHaptic();
        var studyId = btn.getAttribute("data-study-id");
        if (studyId) {
          window.location.href = "study.html?topic=" + encodeURIComponent(studyId);
        }
        return;
      }

      if (action === "faq-back-to-pyq" || action === "pyq-return-to-explorer") {
        triggerHaptic();
        state.pyq.mode = "topic";
        state.viewMode = "pyq";
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "pyq-set-topic") {
        triggerHaptic();
        state.pyq.topic = btn.getAttribute("data-topic") || "all";
        state.pyq.currentIndex = 0;
        render();
        return;
      }

      if (action === "pyq-set-status-filter") {
        triggerHaptic();
        state.pyq.statusFilter = btn.getAttribute("data-status") || "all";
        state.pyq.currentIndex = 0;
        render();
        return;
      }

      if (action === "pyq-select-option") {
        triggerHaptic();
        var qId = btn.getAttribute("data-id");
        var optIdx = parseInt(btn.getAttribute("data-idx"), 10);
        var curQ = state.mcqs.find(function (x) { return x.id === qId; });
        if (curQ && !isQuestionAttempted(qId)) {
          var isCorr = optIdx === correctIndex(curQ);
          state.answers[qId] = {
            selected: optIdx,
            correct: isCorr,
            revealed: true,
            completed: true,
            updatedAt: Date.now()
          };
          state.pyq.answerRevealed[qId] = true;
          // Make explanation available immediately only if user hasn't explicitly collapsed/opened it
          if (state.pyq.explanationExpanded[qId] === undefined) {
            state.pyq.explanationExpanded[qId] = true;
          }
          persistProgress();
          syncQuestionProgressToServer({
            questionId: qId,
            selected: optIdx,
            correct: isCorr,
            revealed: true,
            completed: true
          });
          render();
        }
        return;
      }

      if (action === "pyq-reveal-answer") {
        triggerHaptic();
        var revId = btn.getAttribute("data-id");
        if (revId) {
          state.pyq.answerRevealed[revId] = true;
          var existingRec = getQuestionRecord(revId);
          if (!existingRec) {
            state.answers[revId] = {
              selected: null,
              correct: null,
              revealed: true,
              completed: true,
              updatedAt: Date.now()
            };
          } else {
            existingRec.revealed = true;
            existingRec.completed = true;
            existingRec.updatedAt = Date.now();
          }
          // CRITICAL: Do NOT touch state.pyq.explanationExpanded[revId]!
          persistProgress();
          syncQuestionProgressToServer({
            questionId: revId,
            selected: existingRec && typeof existingRec.selected === "number" ? existingRec.selected : null,
            correct: existingRec && typeof existingRec.correct === "boolean" ? existingRec.correct : null,
            revealed: true,
            completed: true
          });
          render();
        }
        return;
      }

      if (action === "pyq-toggle-explanation") {
        triggerHaptic();
        var expId = btn.getAttribute("data-id");
        if (expId) {
          // CRITICAL: Strictly independent of answerRevealed!
          state.pyq.explanationExpanded[expId] = !Boolean(state.pyq.explanationExpanded[expId]);
          render();
        }
        return;
      }

      if (action === "pyq-toggle-evidence") {
        triggerHaptic();
        var evId = btn.getAttribute("data-id");
        if (evId) {
          state.pyq.evidenceOpen[evId] = !Boolean(state.pyq.evidenceOpen[evId]);
          render();
        }
        return;
      }

      if (action === "pyq-clear-search") {
        triggerHaptic();
        state.pyq.search = "";
        state.pyq.statusFilter = "all";
        state.pyq.topic = "all";
        state.pyq.currentIndex = 0;
        render();
        return;
      }

      if (action === "pyq-first-q") {
        triggerHaptic();
        state.pyq.currentIndex = 0;
        state.pyq.navigatorOpen = false;
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "pyq-last-q") {
        triggerHaptic();
        var fLast = getFilteredPYQs();
        state.pyq.currentIndex = Math.max(0, fLast.length - 1);
        state.pyq.navigatorOpen = false;
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "pyq-prev-page") {
        triggerHaptic();
        if (state.pyq.currentIndex > 0) {
          state.pyq.currentIndex--;
          render();
          scrollPyqToStage();
        }
        return;
      }

      if (action === "pyq-next-page") {
        triggerHaptic();
        var fNext = getFilteredPYQs();
        if (state.pyq.currentIndex < fNext.length - 1) {
          state.pyq.currentIndex++;
          render();
          scrollPyqToStage();
        }
        return;
      }

      if (action === "pyq-toggle-navigator") {
        triggerHaptic();
        state.pyq.navigatorOpen = !state.pyq.navigatorOpen;
        render();
        return;
      }

      if (action === "pyq-close-navigator") {
        triggerHaptic();
        state.pyq.navigatorOpen = false;
        render();
        return;
      }

      if (action === "pyq-jump-qid") {
        triggerHaptic();
        var targetId = btn.getAttribute("data-qid");
        var filteredJump = getFilteredPYQs();
        var foundIdx = filteredJump.findIndex(function (q) { return q.id === targetId; });
        if (foundIdx === -1) {
          state.pyq.statusFilter = "all";
          filteredJump = getFilteredPYQs();
          foundIdx = filteredJump.findIndex(function (q) { return q.id === targetId; });
        }
        if (foundIdx !== -1) {
          state.pyq.currentIndex = foundIdx;
        }
        state.pyq.navigatorOpen = false;
        render();
        scrollPyqToStage();
        return;
      }

      if (action === "pyq-jump-next-unanswered") {
        triggerHaptic();
        if (!jumpToPredicate(function (q) { return getQuestionStatus(q.id) === "unattempted"; })) {
          if (state.pyq.statusFilter !== "all") {
            state.pyq.statusFilter = "all";
            jumpToPredicate(function (q) { return getQuestionStatus(q.id) === "unattempted"; });
          }
        }
        return;
      }

      if (action === "pyq-jump-next-bookmarked") {
        triggerHaptic();
        if (!jumpToPredicate(function (q) { return !!state.bookmarks[q.id]; })) {
          if (state.pyq.statusFilter !== "all") {
            state.pyq.statusFilter = "all";
            jumpToPredicate(function (q) { return !!state.bookmarks[q.id]; });
          }
        }
        return;
      }

      if (action === "pyq-jump-next-completed") {
        triggerHaptic();
        if (!jumpToPredicate(function (q) { return isQuestionCompleted(q.id); })) {
          if (state.pyq.statusFilter !== "all") {
            state.pyq.statusFilter = "all";
            jumpToPredicate(function (q) { return isQuestionCompleted(q.id); });
          }
        }
        return;
      }

      if (action === "exit-to-study") {
        triggerHaptic();
        close();
        return;
      }

      if (action === "go-directory") {
        triggerHaptic();
        clearExamTimer();
        state.viewMode = "directory";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "go-builder") {
        triggerHaptic();
        clearExamTimer();
        state.viewMode = "builder";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "go-results") {
        triggerHaptic();
        state.viewMode = "results";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "resume-exam") {
        triggerHaptic();
        state.viewMode = "exam";
        render();
        startExamTimer();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "discard-exam") {
        triggerHaptic();
        clearExamTimer();
        state.exam = {
          id: null,
          title: "Custom Mock Test",
          questions: [],
          currentIndex: 0,
          userAnswers: {},
          markedForReview: {},
          timerDuration: 0,
          timerRemaining: 0,
          timerInterval: null,
          isSubmitted: false,
          results: null
        };
        persistExam();
        render();
      } else if (action === "practice-all") {
        triggerHaptic();
        clearExamTimer();
        state.practiceFilter.chapterId = "";
        state.practiceFilter.topicId = "";
        state.practiceFilter.view = "all";
        state.practiceIndex = 0;
        filterPracticeList();
        state.viewMode = "practice";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "open-chapter") {
        triggerHaptic();
        clearExamTimer();
        var chId = btn.getAttribute("data-chapter-id");
        state.practiceFilter.chapterId = chId;
        state.practiceFilter.topicId = "";
        state.practiceFilter.view = "all";
        state.practiceIndex = 0;
        filterPracticeList();
        state.viewMode = "practice";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "practice-chapter") {
        triggerHaptic();
        clearExamTimer();
        var chId2 = btn.getAttribute("data-chapter-id");
        state.practiceFilter.chapterId = chId2;
        state.practiceFilter.topicId = "";
        state.practiceIndex = 0;
        filterPracticeList();
        state.viewMode = "practice";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "practice-filter-view") {
        triggerHaptic();
        var targetV = btn.getAttribute("data-view");
        state.practiceFilter.view = targetV;
        if (targetV === "recall2025") {
          state.practiceFilter.chapterId = "";
          state.practiceFilter.topicId = "";
          state.practiceFilter.exam = "all";
          state.practiceFilter.difficulty = "all";
          state.practiceFilter.search = "";
        }
        state.practiceIndex = 0;
        filterPracticeList();
        state.viewMode = "practice";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "clear-filters") {
        triggerHaptic();
        state.practiceFilter = { chapterId: "", topicId: "", exam: "all", difficulty: "all", view: "all", search: "" };
        state.practiceIndex = 0;
        filterPracticeList();
        render();
      } else if (action === "select-practice-option") {
        triggerHaptic();
        var optIdx = parseInt(btn.getAttribute("data-idx"), 10);
        var curQ = state.practiceList[state.practiceIndex];
        if (curQ && !isQuestionAttempted(curQ.id)) {
          var isCorrP = optIdx === correctIndex(curQ);
          state.answers[curQ.id] = {
            selected: optIdx,
            correct: isCorrP,
            revealed: true,
            completed: true,
            updatedAt: Date.now()
          };
          state.pyq.answerRevealed[curQ.id] = true;
          persistProgress();
          syncQuestionProgressToServer({
            questionId: curQ.id,
            selected: optIdx,
            correct: isCorrP,
            revealed: true,
            completed: true
          });
          render();
        }
      } else if (action === "toggle-bookmark") {
        triggerHaptic();
        var qId = btn.getAttribute("data-id");
        var qObj = state.mcqs.find(function (x) { return x.id === qId; });
        var isNowBm = false;
        if (state.bookmarks[qId]) {
          delete state.bookmarks[qId];
          isNowBm = false;
        } else {
          state.bookmarks[qId] = true;
          isNowBm = true;
        }
        persistBookmarks();
        if (qObj) syncQuestionBookmarkToServer(qObj, isNowBm);
        render();
      } else if (action === "prev-practice") {
        triggerHaptic();
        if (state.practiceIndex > 0) {
          state.practiceIndex--;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (action === "next-practice") {
        triggerHaptic();
        if (state.practiceIndex < state.practiceList.length - 1) {
          state.practiceIndex++;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (action === "select-exam-option") {
        triggerHaptic();
        var eOptIdx = parseInt(btn.getAttribute("data-idx"), 10);
        var eq = state.exam.questions[state.exam.currentIndex];
        state.exam.userAnswers[eq.id] = eOptIdx;
        persistExam();
        render();
      } else if (action === "toggle-exam-review") {
        triggerHaptic();
        var req = state.exam.questions[state.exam.currentIndex];
        if (state.exam.markedForReview[req.id]) delete state.exam.markedForReview[req.id];
        else state.exam.markedForReview[req.id] = true;
        persistExam();
        render();
      } else if (action === "prev-exam-q") {
        triggerHaptic();
        if (state.exam.currentIndex > 0) {
          state.exam.currentIndex--;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (action === "next-exam-q") {
        triggerHaptic();
        if (state.exam.currentIndex < state.exam.questions.length - 1) {
          state.exam.currentIndex++;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (action === "jump-exam-q") {
        triggerHaptic();
        var jIdx = parseInt(btn.getAttribute("data-idx"), 10);
        state.exam.currentIndex = jIdx;
        state.paletteOpen = false;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "submit-exam") {
        triggerHaptic();
        submitExam(false);
      } else if (action === "review-all") {
        triggerHaptic();
        state.exam.reviewList = state.exam.questions;
        state.exam.reviewIndex = 0;
        state.viewMode = "review";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "review-incorrect") {
        triggerHaptic();
        var wrongList = state.exam.questions.filter(function (q) {
          return state.exam.userAnswers[q.id] !== correctIndex(q);
        });
        if (!wrongList.length) {
          alert("No mistakes to review!");
          return;
        }
        state.exam.reviewList = wrongList;
        state.exam.reviewIndex = 0;
        state.viewMode = "review";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "prev-review") {
        triggerHaptic();
        if (state.exam.reviewIndex > 0) {
          state.exam.reviewIndex--;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (action === "next-review") {
        triggerHaptic();
        if (state.exam.reviewIndex < state.exam.reviewList.length - 1) {
          state.exam.reviewIndex++;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (action === "retry") {
        loadPromise = null;
        loadData().then(render);
      }
    });

    // Delegated Change / Input Events
    container.addEventListener("input", function (e) {
      if (e.target.id === "knMcqDirSearch") {
        state.practiceFilter.search = e.target.value;
        render();
        var inp = document.getElementById("knMcqDirSearch");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      }
    });

    container.addEventListener("input", function (e) {
      if (e.target && e.target.id === "knPyqSearchInput") {
        state.pyq.search = e.target.value;
        state.pyq.currentIndex = 0;
        clearTimeout(pyqSearchDebounceTimer);
        pyqSearchDebounceTimer = setTimeout(function () {
          refreshPyqSearchView();
        }, 200);
      } else if (e.target && e.target.id === "knPyqFaqSearchInput") {
        state.pyq.faqSearch = e.target.value;
        clearTimeout(faqSearchDebounceTimer);
        faqSearchDebounceTimer = setTimeout(function () {
          var faqCardsContainer = container.querySelector("#knPyqFaqCardsContainer");
          if (faqCardsContainer) {
            faqCardsContainer.outerHTML = renderPyqFrequentlyAskedCardsHTML();
          }
        }, 180);
      }
    });

    container.addEventListener("change", function (e) {
      if (e.target.id === "knMcqDirExamFilter") {
        state.practiceFilter.exam = e.target.value;
        filterPracticeList();
        render();
      } else if (e.target.id === "knMcqDirDiffFilter") {
        state.practiceFilter.difficulty = e.target.value;
        filterPracticeList();
        render();
      } else if (e.target.id === "knPracticeChapSelect") {
        state.practiceFilter.chapterId = e.target.value;
        state.practiceFilter.topicId = "";
        state.practiceIndex = 0;
        filterPracticeList();
        render();
      } else if (e.target.id === "knPracticeViewSelect") {
        state.practiceFilter.view = e.target.value;
        if (e.target.value === "pyq") {
          state.practiceFilter.exam = "all";
        }
        state.practiceIndex = 0;
        filterPracticeList();
        render();
      }
    });

    // Builder Chips and Toggles
    container.addEventListener("click", function (e) {
      var chip = e.target.closest(".kn-mcq-chip");
      if (chip) {
        var group = chip.parentElement;
        group.querySelectorAll(".kn-mcq-chip").forEach(function (c) { c.classList.remove("is-selected"); });
        chip.classList.add("is-selected");
        return;
      }

      if (e.target.id === "btnSelectAllChaps") {
        var box = document.getElementById("builderChapsBox");
        if (box) box.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = true; });
      } else if (e.target.id === "btnClearAllChaps") {
        var box2 = document.getElementById("builderChapsBox");
        if (box2) box2.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
      } else if (e.target.id === "btnTogglePalette") {
        state.paletteOpen = !state.paletteOpen;
        render();
      } else if (e.target.id === "btnLaunchCustomTest") {
        // Collect builder selections
        var eg = document.querySelector("#builderExamGroup .kn-mcq-chip.is-selected");
        var cg = document.querySelector("#builderCountGroup .kn-mcq-chip.is-selected");
        var dg = document.querySelector("#builderDiffGroup .kn-mcq-chip.is-selected");
        var tg = document.querySelector("#builderTimerGroup .kn-mcq-chip.is-selected");

        var examVal = eg ? eg.getAttribute("data-val") : "all";
        var countVal = cg ? parseInt(cg.getAttribute("data-val"), 10) : 25;
        var diffVal = dg ? dg.getAttribute("data-val") : "all";
        var timerVal = tg ? parseInt(tg.getAttribute("data-val"), 10) : 0;

        var selectedChaps = [];
        var chapsBox = document.getElementById("builderChapsBox");
        if (chapsBox) {
          chapsBox.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
            selectedChaps.push(cb.value);
          });
        }

        if (!selectedChaps.length) {
          alert("Please select at least one chapter.");
          return;
        }

        startCustomExam({
          exam: examVal,
          count: countVal,
          difficulty: diffVal,
          timerPerQ: timerVal,
          chapterIds: selectedChaps
        });
      }
    });

    // Keyboard Shortcuts (Arrows, Home/End, 1-4/A-D, R, E, B/M, G, Escape)
    if (!hasWiredKeydown) {
      hasWiredKeydown = true;
      document.addEventListener("keydown", function (e) {
        if (!container || !document.body || !document.body.contains(container)) return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) return;

        if (state.viewMode === "pyq" && state.pyq.mode !== "frequent") {
          var filteredPyq = getFilteredPYQs();
          var curPyq = filteredPyq[resolveActivePyqIndex(filteredPyq)];

          if (e.key === "Escape" && state.pyq.navigatorOpen) {
            state.pyq.navigatorOpen = false;
            render();
            return;
          }
          if (e.key === "ArrowLeft" || e.key === "p" || e.key === "P") {
            if (state.pyq.currentIndex > 0) {
              state.pyq.currentIndex--;
              render();
              scrollPyqToStage();
            }
          } else if (e.key === "ArrowRight" || e.key === "n" || e.key === "N") {
            if (state.pyq.currentIndex < filteredPyq.length - 1) {
              state.pyq.currentIndex++;
              render();
              scrollPyqToStage();
            }
          } else if (e.key === "Home") {
            state.pyq.currentIndex = 0;
            render();
            scrollPyqToStage();
          } else if (e.key === "End") {
            state.pyq.currentIndex = Math.max(0, filteredPyq.length - 1);
            render();
            scrollPyqToStage();
          } else if (["1", "2", "3", "4", "a", "b", "c", "d", "A", "B", "C", "D"].indexOf(e.key) !== -1) {
            var pk = e.key.toUpperCase();
            var pIdx = (pk === "1" || pk === "A") ? 0 : (pk === "2" || pk === "B") ? 1 : (pk === "3" || pk === "C") ? 2 : 3;
            if (curPyq && !isQuestionAttempted(curPyq.id)) {
              var pCorr = pIdx === correctIndex(curPyq);
              state.answers[curPyq.id] = {
                selected: pIdx,
                correct: pCorr,
                revealed: true,
                completed: true,
                updatedAt: Date.now()
              };
              state.pyq.answerRevealed[curPyq.id] = true;
              if (state.pyq.explanationExpanded[curPyq.id] === undefined) {
                state.pyq.explanationExpanded[curPyq.id] = true;
              }
              persistProgress();
              syncQuestionProgressToServer({
                questionId: curPyq.id,
                selected: pIdx,
                correct: pCorr,
                revealed: true,
                completed: true
              });
              render();
            }
          } else if (e.key === "r" || e.key === "R") {
            if (curPyq && !isQuestionRevealed(curPyq.id)) {
              state.pyq.answerRevealed[curPyq.id] = true;
              var exRec = getQuestionRecord(curPyq.id);
              if (!exRec) {
                state.answers[curPyq.id] = { selected: null, correct: null, revealed: true, completed: true, updatedAt: Date.now() };
              } else {
                exRec.revealed = true;
                exRec.completed = true;
              }
              persistProgress();
              syncQuestionProgressToServer({ questionId: curPyq.id, selected: null, correct: null, revealed: true, completed: true });
              render();
            }
          } else if (e.key === "e" || e.key === "E") {
            if (curPyq) {
              state.pyq.explanationExpanded[curPyq.id] = !Boolean(state.pyq.explanationExpanded[curPyq.id]);
              render();
            }
          } else if (e.key === "b" || e.key === "B" || e.key === "m" || e.key === "M") {
            if (curPyq) {
              var bmNow = !state.bookmarks[curPyq.id];
              if (bmNow) state.bookmarks[curPyq.id] = true;
              else delete state.bookmarks[curPyq.id];
              persistBookmarks();
              syncQuestionBookmarkToServer(curPyq, bmNow);
              render();
            }
          } else if (e.key === "g" || e.key === "G") {
            state.pyq.navigatorOpen = !state.pyq.navigatorOpen;
            render();
          }
          return;
        }

        if (state.viewMode === "practice") {
          if (e.key === "ArrowLeft") {
            if (state.practiceIndex > 0) {
              state.practiceIndex--;
              render();
            }
          } else if (e.key === "ArrowRight") {
            if (state.practiceIndex < state.practiceList.length - 1) {
              state.practiceIndex++;
              render();
            }
          } else if (["1", "2", "3", "4", "a", "b", "c", "d", "A", "B", "C", "D"].indexOf(e.key) !== -1) {
            var k = e.key.toUpperCase();
            var idx = (k === "1" || k === "A") ? 0 : (k === "2" || k === "B") ? 1 : (k === "3" || k === "C") ? 2 : 3;
            var curQ = state.practiceList[state.practiceIndex];
            if (curQ && !isQuestionAttempted(curQ.id)) {
              state.answers[curQ.id] = { selected: idx, correct: idx === correctIndex(curQ), revealed: true, completed: true, updatedAt: Date.now() };
              persistProgress();
              render();
            }
          } else if (e.key === "m" || e.key === "M") {
            var curQ2 = state.practiceList[state.practiceIndex];
            if (curQ2) {
              var bmP = !state.bookmarks[curQ2.id];
              if (bmP) state.bookmarks[curQ2.id] = true;
              else delete state.bookmarks[curQ2.id];
              persistBookmarks();
              syncQuestionBookmarkToServer(curQ2, bmP);
              render();
            }
          }
        }
      });
    }
  }

  // ── Public API ────────────────────────────────────────────────────────────
  function open(opts) {
    opts = opts || {};
    var dedicatedSection = document.getElementById("knMcqSection");
    var studyStage = document.getElementById("stStage") || document.querySelector(".st-page");
    var mount = dedicatedSection || studyStage || document.getElementById("ronStudyApp") || document.body;

    if (!container) {
      container = document.createElement("div");
      container.className = "kn-mcq-platform";
      container.id = "knMcqPlatform";

      if (dedicatedSection) {
        dedicatedSection.innerHTML = "";
        dedicatedSection.appendChild(container);
      } else if (mount && mount.id === "ronStudyApp") {
        mount.innerHTML = "";
        mount.appendChild(container);
      } else if (mount) {
        mount.prepend(container);
      }
      wireEvents();
    }

    if (document.body && document.body.classList) {
      document.body.classList.add("kn-mcq-active");
      if (opts.viewMode === "pyq" || opts.view === "pyq") {
        document.body.classList.add("kn-pyq-mode");
      } else {
        document.body.classList.remove("kn-pyq-mode");
      }
    }

    if (!hasWiredWorkspaceEvents && typeof window !== "undefined" && window.addEventListener) {
      hasWiredWorkspaceEvents = true;
      window.addEventListener("kn:auth-change", function (ev) {
        if (ev && ev.detail && ev.detail.user) {
          pullAuthenticatedProgress();
        } else if (container) {
          render();
        }
      });
    }

    // Configure initial view based on options
    if (opts.viewMode === "pyq" || opts.view === "pyq") {
      state.viewMode = "pyq";
      var rawMode = opts.pyqMode || opts.mode || "topic";
      if (rawMode === "frequently-asked" || rawMode === "faq" || rawMode === "frequent") {
        state.pyq.mode = "frequent";
      } else {
        state.pyq.mode = rawMode;
      }
      var targetExam = opts.pyqExam || opts.exam;
      if (targetExam) {
        var teUpper = String(targetExam).trim().toUpperCase();
        if (teUpper.indexOf("2026") !== -1 || teUpper.indexOf("INI-CET") !== -1 || teUpper.indexOf("INICET") !== -1) {
          state.pyq.exam = "INI-CET-SS-2026";
        } else if (teUpper.indexOf("INI") !== -1 || teUpper.indexOf("NOV") !== -1) {
          state.pyq.exam = "INI-SS";
        } else if (teUpper.indexOf("ALL") !== -1) {
          state.pyq.exam = "all";
        } else if (teUpper.indexOf("NEET") !== -1) {
          state.pyq.exam = "NEET-SS";
        }
      }
      if (opts.pyqYear || opts.year) state.pyq.year = opts.pyqYear || opts.year;
      if (opts.pyqTopic || opts.topic) state.pyq.topic = opts.pyqTopic || opts.topic;
      if (opts.pyqQid || opts.qid) {
        state.pyq.targetQid = opts.pyqQid || opts.qid;
        state.pyq.exam = opts.pyqExam || opts.exam || "all";
        state.pyq.topic = opts.pyqTopic || opts.topic || "all";
      }
      if (opts.pyqExam || opts.exam || opts.pyqYear || opts.year || opts.pyqTopic || opts.topic) {
        if (!state.pyq.targetQid) state.pyq.currentIndex = 0;
      }
      state.pyq.search = "";
      state.pyq.navigatorOpen = false;
      try {
        var urlPyq = new URL(window.location.href);
        urlPyq.searchParams.set("view", "pyq");
        if (state.pyq.exam) urlPyq.searchParams.set("exam", state.pyq.exam);
        window.history.replaceState({ view: "pyq", exam: state.pyq.exam }, "", urlPyq.toString());
      } catch (_) {}
    } else if (opts.chapterId !== undefined || opts.topicId !== undefined) {
      state.viewMode = opts.viewMode || "practice";
      var tId = opts.topicId ? String(opts.topicId).trim() : "";
      var mappedTopics = "";
      if (tId) {
        if (STUDY_TO_TOPIC[tId]) {
          mappedTopics = STUDY_TO_TOPIC[tId];
        } else {
          mappedTopics = tId;
        }
      }
      var chId = opts.chapterId ? String(opts.chapterId).trim() : "";
      state.practiceFilter.chapterId = chId;
      state.practiceFilter.topicId = mappedTopics;
      state.practiceFilter.view = opts.view || "all";
      state.practiceIndex = 0;

      // Update URL parameters for clean contextual navigation
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("view", "mcq");
        if (chId) url.searchParams.set("chapter", chId);
        else url.searchParams.delete("chapter");
        if (tId) url.searchParams.set("topic", tId);
        else url.searchParams.delete("topic");
        window.history.replaceState({ view: "mcq", chapter: chId, topic: tId }, "", url.toString());
      } catch (_) {}
    } else if (opts.viewMode) {
      state.viewMode = opts.viewMode;
      if (opts.view) {
        state.practiceFilter.view = opts.view;
        state.practiceFilter.chapterId = "";
        state.practiceFilter.topicId = "";
      }
      try {
        var url2 = new URL(window.location.href);
        url2.searchParams.set("view", "mcq");
        if (opts.view === "recall2025") url2.searchParams.set("recall", "2025");
        window.history.replaceState({ view: "mcq", subview: opts.view }, "", url2.toString());
      } catch (_) {}
    } else {
      if (opts.view) {
        state.practiceFilter.view = opts.view;
      }
      state.viewMode = "directory";
    }

    if (state.mcqs.length) {
      filterPracticeList();
    }
    render();
    loadData().then(function () {
      filterPracticeList();
      render();
      if (isUserAuthenticated()) {
        pullAuthenticatedProgress();
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function close() {
    clearExamTimer();
    if (document.body && document.body.classList) {
      document.body.classList.remove("kn-mcq-active");
      document.body.classList.remove("kn-pyq-mode");
    }
    try {
      var url = new URL(window.location.href);
      url.searchParams.delete("view");
      url.searchParams.delete("mcq");
      url.searchParams.delete("qid");
      url.searchParams.delete("chapter");
      url.searchParams.delete("chapterId");
      // Note: Preserve 'topic' / 'topicId' so Study Mode retains the active topic upon return
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}

    if (container && container.parentElement) {
      container.parentElement.removeChild(container);
      container = null;
    }

    if (typeof window.KN_STUDY_RETURN === "function") {
      window.KN_STUDY_RETURN();
    } else {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "study.html";
      }
    }
  }

  window.KN_MCQ = {
    open: open,
    close: close,
    startTest: startCustomExam,
    _state: state,
    _ready: true
  };

  // Auto-init if on a page with #knMcqSection or query param mcq=true or view=pyq
  function checkUrlAndInit() {
    var urlParams = new URLSearchParams(window.location.search);
    var isPyqParam = urlParams.get("view") === "pyq" || urlParams.get("pyq") === "true";
    if (isPyqParam) {
      var modeParam = urlParams.get("mode") || urlParams.get("pyqMode");
      if (!modeParam && (urlParams.get("faq") === "true" || urlParams.get("frequent") === "true" || urlParams.get("freq") === "true")) {
        modeParam = "frequent";
      }
      open({
        viewMode: "pyq",
        view: "pyq",
        pyqExam: urlParams.get("exam") || urlParams.get("pyqExam"),
        pyqYear: urlParams.get("year") || urlParams.get("pyqYear") || urlParams.get("session"),
        pyqTopic: urlParams.get("topic") || urlParams.get("pyqTopic"),
        pyqQid: urlParams.get("qid"),
        pyqMode: modeParam
      });
      return;
    }
    if (urlParams.get("view") === "mcq" || urlParams.get("mcq") === "true") {
      var chParam = urlParams.get("chapter") || urlParams.get("chapterId");
      var tpParam = urlParams.get("topic") || urlParams.get("topicId");
      var vParam = urlParams.get("recall") === "2025" ? "recall2025" : (urlParams.get("subview") || "all");
      open({ chapterId: chParam, topicId: tpParam, view: vParam });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkUrlAndInit);
  } else {
    checkUrlAndInit();
  }

})();
