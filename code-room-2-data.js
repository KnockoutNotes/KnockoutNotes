/**
 * KNOCKOUTNOTES CODE ROOM 2.0 — Clinical Simulation Data (code-room-2-data.js)
 * Educational Simulation Scenarios, Synthetic ECG Rhythm Lab, Team Roles & AHA/ERC References.
 * Strictly educational/training data — never represented as real patient ECGs or clinical decision support.
 */
(function (root) {
  "use strict";

  function buildSyntheticEcgSvg(pattern, label) {
    const clean = String(label || "ECG Rhythm").replace(/[<>&"]/g, "");
    let path = "M10 60 L35 60 L40 54 L45 60 L55 60 L58 64 L62 24 L66 72 L70 60 L82 60 Q90 50 98 60 L130 60 L135 54 L140 60 L150 60 L153 64 L157 24 L161 72 L165 60 L177 60 Q185 50 193 60 L230 60 L235 54 L240 60 L250 60 L253 64 L257 24 L261 72 L265 60 L277 60 Q285 50 293 60 L310 60";
    if (pattern === "vf") {
      path = "M10 60 Q20 30 30 65 T50 55 T70 75 T90 40 T110 70 T130 35 T150 80 T170 45 T190 70 T210 38 T230 78 T250 42 T270 68 T290 48 L310 60";
    } else if (pattern === "vt" || pattern === "torsades") {
      path = "M10 60 L22 24 L34 92 L46 24 L58 92 L70 24 L82 92 L94 24 L106 92 L118 24 L130 92 L142 24 L154 92 L166 24 L178 92 L190 24 L202 92 L214 24 L226 92 L238 24 L250 92 L262 24 L274 92 L286 24 L298 92 L310 60";
    } else if (pattern === "asystole") {
      path = "M10 62 Q90 60 160 63 T310 61";
    } else if (pattern === "afib") {
      path = "M10 61 Q20 58 30 62 L34 25 L38 70 L42 60 Q55 58 68 62 Q78 57 88 61 L92 25 L96 70 L100 60 Q120 59 145 61 L149 25 L153 70 L157 60 Q175 58 190 62 L194 25 L198 70 L202 60 Q230 58 258 61 L262 25 L266 70 L270 60 L310 60";
    } else if (pattern === "flutter") {
      path = "M10 65 L25 48 L35 65 L50 48 L60 65 L64 24 L68 72 L72 65 L87 48 L97 65 L112 48 L122 65 L126 24 L130 72 L134 65 L149 48 L159 65 L174 48 L184 65 L188 24 L192 72 L196 65 L211 48 L221 65 L236 48 L246 65 L250 24 L254 72 L258 65 L310 60";
    } else if (pattern === "svt") {
      path = "M10 60 L20 24 L24 70 L28 60 L44 60 L54 24 L58 70 L62 60 L78 60 L88 24 L92 70 L96 60 L112 60 L122 24 L126 70 L130 60 L146 60 L156 24 L160 70 L164 60 L180 60 L190 24 L194 70 L198 60 L214 60 L224 24 L228 70 L232 60 L248 60 L258 24 L262 70 L266 60 L310 60";
    } else if (pattern === "brady") {
      path = "M10 60 L40 60 L45 54 L50 60 L60 60 L63 64 L67 24 L71 72 L75 60 Q87 50 97 60 L190 60 L195 54 L200 60 L210 60 L213 64 L217 24 L221 72 L225 60 Q237 50 247 60 L310 60";
    }
    return `<svg viewBox="0 0 320 115" class="cr2-ecg-svg" role="img" aria-label="Synthetic Educational ECG Tracing: ${clean}">
      <rect x="4" y="4" width="312" height="107" rx="8" fill="#050b14" stroke="#1e293b" stroke-width="1.2"/>
      <path d="${path}" fill="none" stroke="#22c55e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="160" y="103" fill="#94a3b8" font-size="8" text-anchor="middle">SYNTHETIC EDUCATIONAL ECG TRACING · NOT A REAL PATIENT RECORDING</text>
    </svg>`;
  }

  const RHYTHMS = [
    { id: "nsr", name: "Normal Sinus Rhythm (NSR)", pattern: "nsr", rate: "60–100 bpm", regularity: "Regular", pWave: "Upright in I, II, aVF; inverted in aVR; 1:1 before QRS", pr: "120–200 ms", qrs: "< 120 ms", features: "Consistent P-QRS-T morphology and constant R-R intervals.", significance: "Normal physiological cardiac rhythm.", context: "Target rhythm during ROSC stabilization; evaluate for PEA if pulseless!", quizAns: 0 },
    { id: "sinus-brady", name: "Sinus Bradycardia", pattern: "brady", rate: "< 60 bpm", regularity: "Regular", pWave: "Normal upright P wave before every QRS", pr: "120–200 ms", qrs: "< 120 ms", features: "Slow sinus node discharge; check for symptoms (hypotension, altered mentation, shock).", significance: "May be benign in athletes or critical (vagal surge, hypoxia, beta-blocker/CCB toxicity, inferior MI).", context: "AHA Bradycardia Algorithm: Atropine 1 mg IV bolus q3–5 min (max 3 mg) if symptomatic; TCP / dopamine / epinephrine if refractory.", quizAns: 1 },
    { id: "sinus-tachy", name: "Sinus Tachycardia", pattern: "svt", rate: "> 100 bpm (typically 100–160)", regularity: "Regular", pWave: "Normal upright P wave before each QRS (may merge with T wave at high rates)", pr: "120–200 ms", qrs: "< 120 ms", features: "Gradual onset/offset; P-wave axis remains normal.", significance: "Compensatory response to fever, hypovolaemia, sepsis, pain, hypoxia, PE, or anxiety.", context: "Treat underlying cause — do NOT cardiovert sinus tachycardia!", quizAns: 2 },
    { id: "afib", name: "Atrial Fibrillation (AF)", pattern: "afib", rate: "Variable (atrial > 350 bpm)", regularity: "Irregularly irregular", pWave: "Absent discrete P waves; chaotic fibrillatory baseline", pr: "Not measurable", qrs: "< 120 ms (unless aberrancy/BBB)", features: "Irregularly irregular R-R intervals with no distinct P waves.", significance: "Loss of atrial kick reduces CO (critical in AS/diastolic failure) and predisposes to thromboembolism.", context: "Unstable -> Synchronized cardioversion; Stable -> Rate vs rhythm control + anticoagulation assessment.", quizAns: 0 },
    { id: "aflutter", name: "Atrial Flutter", pattern: "flutter", rate: "Atrial ~300 bpm; Ventricular ~150 bpm (2:1 block)", regularity: "Regular (if fixed block) or variable", pWave: "'Sawtooth' flutter waves (best in II, III, aVF)", pr: "Variable / absent", qrs: "< 120 ms", features: "Classic sawtooth baseline at ~300/min.", significance: "Consider whenever narrow-complex tachycardia sits near 150 bpm.", context: "Unstable -> Synchronized cardioversion (often lower energy 50–100 J); Stable -> Rate control / vagal/adenosine unmasks flutter waves.", quizAns: 1 },
    { id: "svt", name: "Supraventricular Tachycardia (SVT / AVNRT)", pattern: "svt", rate: "150–250 bpm", regularity: "Strictly regular", pWave: "Buried in QRS or retrograde pseudo-r'/S", pr: "Not measurable", qrs: "< 120 ms (narrow)", features: "Abrupt onset/termination, regular narrow-complex tachycardia.", significance: "Rapid rate impairs diastolic ventricular filling.", context: "Unstable -> Synchronized cardioversion; Stable -> Vagal maneuvers -> Adenosine 6 mg rapid IV push -> 12 mg if needed.", quizAns: 0 },
    { id: "vtach", name: "Monomorphic Ventricular Tachycardia (VT)", pattern: "vt", rate: "150–250 bpm", regularity: "Usually regular", pWave: "AV dissociation (independent P waves, fusion/capture beats)", pr: "Dissociated", qrs: ">= 120 ms (wide, uniform)", features: "Wide-complex regular tachycardia; assume VT until proven otherwise in structural heart disease.", significance: "High risk of degeneration into VF or pulseless arrest.", context: "Pulseless VT -> Immediate unsynchronized defibrillation + CPR! Unstable w/ pulse -> Synchronized cardioversion; Stable -> Amiodarone 150 mg IV over 10 min.", quizAns: 0 },
    { id: "vfib", name: "Ventricular Fibrillation (VF)", pattern: "vf", rate: "Chaotic (> 300/min disorganized)", regularity: "Completely irregular", pWave: "None", pr: "None", qrs: "Absent — coarse or fine fibrillatory undulations", features: "Disorganized electrical chaos with zero mechanical cardiac output.", significance: "Immediately lethal shockable cardiac arrest rhythm.", context: "Immediate high-quality CPR + unsynchronized defibrillation + Epinephrine 1 mg IV q3–5 min after 2nd shock + Amiodarone 300 mg after 3rd shock.", quizAns: 0 },
    { id: "asystole", name: "Asystole ('Flatline')", pattern: "asystole", rate: "0 bpm", regularity: "None", pWave: "Absent (isolated P waves = ventricular standstill)", pr: "None", qrs: "Absent", features: "Confirm in >= 2 leads & check cable connections/gain so fine VF is not missed!", significance: "Non-shockable arrest rhythm with guarded prognosis.", context: "DO NOT SHOCK! High-quality CPR, Epinephrine 1 mg IV/IO as soon as feasible q3–5 min, aggressively treat 5H/5T.", quizAns: 1 },
    { id: "pea", name: "Pulseless Electrical Activity (PEA)", pattern: "nsr", rate: "Variable (organized electrical activity)", regularity: "Variable", pWave: "May be present", pr: "Variable", qrs: "Narrow or wide", features: "Organized ECG rhythm on monitor WITHOUT a palpable central pulse!", significance: "Indicates mechanical-electrical dissociation from reversible causes (hypovolaemia, hypoxia, tamponade, tension PTX, massive PE, hyperkalemia).", context: "Non-shockable pathway: CPR + early Epinephrine + bedside POCUS/5H-5T hunt.", quizAns: 1 },
    { id: "av-block", name: "Third-Degree (Complete) AV Block", pattern: "brady", rate: "Atrial 60–100 bpm; Ventricular escape 20–45 bpm", regularity: "P-P regular, R-R regular, ZERO relationship", pWave: "Present and regular", pr: "Completely variable (AV dissociation)", qrs: "Narrow (junctional) or Wide (ventricular escape)", features: "P waves march through QRS complexes independently.", significance: "Unstable escape rhythm; atropine often ineffective for infranodal wide-QRS block.", context: "Prepare Transcutaneous Pacing (TCP) + Dopamine/Epinephrine infusion immediately -> urgent transvenous pacing.", quizAns: 1 },
    { id: "torsades", name: "Polymorphic VT / Torsades de Pointes", pattern: "torsades", rate: "150–300 bpm", regularity: "Irregular", pWave: "None", pr: "None", qrs: "Wide, twisting amplitude around isoelectric axis", features: "Associated with prolonged QTc (hypokalaemia, hypomagnesaemia, sotalol/haloperidol/ondansetron).", significance: "Rapidly causes syncope or VF arrest.", context: "Pulseless/Unstable -> Unsynchronized defibrillation! Prevent recurrence: Magnesium Sulfate 1–2 g IV + correct K+ + overdrive pacing / isoproterenol (NOT amiodarone!).", quizAns: 0 }
  ].map(r => ({ ...r, svg: buildSyntheticEcgSvg(r.pattern, r.name) }));

  const SCENARIOS = [
    {
      id: "vf-arrest",
      title: "1. Witnessed Ventricular Fibrillation (Shockable)",
      rhythmId: "vfib",
      presentation: "59-year-old male collapses clutching chest in recovery bay. Unresponsive, apnoeic, no carotid pulse.",
      vitals: "HR: Chaotic | BP: Unrecordable | SpO2: — | ETCO2: 14 mmHg (during CPR)",
      context: "Immediate witnessed arrest; crash cart & defibrillator at bedside.",
      stages: [
        { prompt: "Stage 1: Monitor shows chaotic undulating baseline with no pulse. Identify rhythm & immediate priority.", opts: ["Ventricular Fibrillation — Start CPR & deliver immediate unsynchronized shock", "Asystole — Give Atropine 1 mg IV", "PEA — Wait 2 min before CPR"], ans: 0, exp: "VF is a shockable arrest rhythm; immediate CPR + unsynchronized defibrillation maximizes survival." },
        { prompt: "Stage 2: After 2nd shock & 2 minutes of CPR, VF persists. Which vasopressor is indicated?", opts: ["Epinephrine 1 mg IV/IO every 3–5 min", "Atropine 1 mg IV", "Adenosine 6 mg IV"], ans: 0, exp: "AHA ACLS recommends Epinephrine 1 mg IV/IO every 3–5 min after the 2nd shock in persistent VF/pVT." },
        { prompt: "Stage 3: VF persists after 3rd shock. Which antiarrhythmic is recommended?", opts: ["Amiodarone 300 mg IV/IO bolus (or Lidocaine 1–1.5 mg/kg)", "Magnesium 10 g rapid push", "Verapamil 5 mg IV"], ans: 0, exp: "Amiodarone 300 mg IV/IO (first dose) or Lidocaine is indicated for shock-refractory VF/pVT." }
      ]
    },
    {
      id: "pvt-arrest",
      title: "2. Pulseless Ventricular Tachycardia",
      rhythmId: "vtach",
      presentation: "68-year-old post-CABG patient becomes unresponsive; monitor shows wide-complex regular tachycardia at 190 bpm, no pulse.",
      vitals: "HR: 190 bpm (no pulse) | BP: 0/0 | ETCO2: 16 mmHg",
      context: "ICU bedside arrest.",
      stages: [
        { prompt: "Stage 1: Wide-complex tachycardia at 190 bpm WITHOUT a pulse. Correct electrical therapy?", opts: ["Unsynchronized Defibrillation + High-Quality CPR", "Synchronized Cardioversion at 50 J", "Vagal maneuvers"], ans: 0, exp: "Pulseless VT is treated identically to VF: immediate unsynchronized defibrillation!" },
        { prompt: "Stage 2: During CPR, ETCO2 jumps abruptly from 16 to 42 mmHg. What does this suggest?", opts: ["Possible Return of Spontaneous Circulation (ROSC) — finish cycle / check pulse at rhythm check", "Tube dislodgement", "Hyperventilation"], ans: 0, exp: "Sudden sustained rise in ETCO2 (>= 35–40 mmHg) is an early physiological indicator of ROSC." }
      ]
    },
    {
      id: "pea-arrest",
      title: "3. Pulseless Electrical Activity (PEA — Non-Shockable)",
      rhythmId: "pea",
      presentation: "46-year-old female with massive DVT suddenly becomes unresponsive; monitor shows sinus tachycardia 124 bpm, no pulse.",
      vitals: "HR: 124 bpm (no pulse) | BP: Unrecordable | SpO2: —",
      context: "Post-operative pelvic surgery day 4.",
      stages: [
        { prompt: "Stage 1: Monitor shows organized narrow QRS at 124 bpm, but patient is pulseless. First actions?", opts: ["High-quality CPR + Epinephrine 1 mg IV/IO as soon as feasible (DO NOT shock)", "Defibrillate at 200 J", "Give Amiodarone 300 mg IV"], ans: 0, exp: "PEA is non-shockable: never shock organized pulseless rhythms; start CPR + early Epinephrine." },
        { prompt: "Stage 2: Bedside Subcostal POCUS shows massively dilated RV and collapsed LV. Most likely reversible cause?", opts: ["Massive Pulmonary Embolism (Thrombosis — Pulmonary)", "Hypothermia", "Hyperkalaemia"], ans: 0, exp: "Acute RV dilation in PEA strongly points to Massive PE (consider systemic thrombolysis)." }
      ]
    },
    {
      id: "asystole-arrest",
      title: "4. Asystole (Non-Shockable)",
      rhythmId: "asystole",
      presentation: "74-year-old septic patient found unresponsive on ward; flatline on Lead II.",
      vitals: "HR: 0 | BP: 0/0 | ETCO2: 11 mmHg",
      context: "Ward emergency team arrival.",
      stages: [
        { prompt: "Stage 1: Flatline appears on monitor. Before finalizing Asystole, what must you verify while starting CPR?", opts: ["Check lead connections, gain, and confirm in a 2nd perpendicular lead (to rule out fine VF)", "Deliver immediate 360 J shock", "Give Atropine 3 mg"], ans: 0, exp: "Always confirm true asystole in 2 leads/check cables while continuing CPR; never shock true asystole." },
        { prompt: "Stage 2: True asystole confirmed. Next medication step?", opts: ["Epinephrine 1 mg IV/IO as soon as feasible, then q3–5 min", "Sodium bicarbonate routinely", "Amiodarone 300 mg"], ans: 0, exp: "Early Epinephrine 1 mg IV/IO + high-quality CPR + 5H/5T correction is standard AHA non-shockable care." }
      ]
    },
    {
      id: "shockable-pathway",
      title: "5. Refractory Shockable Pathway (5H/5T Integration)",
      rhythmId: "vfib",
      presentation: "55-year-old dialysis patient with missed session collapses in VF refractory to 3 shocks.",
      vitals: "HR: VF | K+ (pre-arrest): 7.4 mEq/L",
      context: "Renal unit arrest.",
      stages: [
        { prompt: "Stage 1: Refractory VF with known hyperkalaemia (7.4 mEq/L). Essential targeted 5H/5T therapy?", opts: ["IV Calcium Chloride/Gluconate + Insulin/D50 +/- Sodium Bicarbonate", "Stop CPR to draw repeat K+", "Fluid restriction only"], ans: 0, exp: "Hyperkalaemia requires immediate membrane stabilization (IV Calcium) and intracellular shift (Insulin/Dextrose)." }
      ]
    },
    {
      id: "nonshockable-pathway",
      title: "6. Non-Shockable Hypovolaemic PEA",
      rhythmId: "pea",
      presentation: "33-year-old trauma patient in haemorrhagic shock loses central pulses; narrow QRS at 138 bpm.",
      vitals: "HR: 138 bpm (pulseless) | Hb: 5.9 g/dL",
      context: "Trauma resuscitation bay.",
      stages: [
        { prompt: "Stage 1: Key 5H intervention alongside CPR & Epinephrine?", opts: ["Massive Transfusion / Blood products + Surgical haemorrhage control", "Furosemide 40 mg IV", "Defibrillation"], ans: 0, exp: "Traumatic PEA from hypovolaemia requires rapid blood volume restoration and source control." }
      ]
    },
    {
      id: "peri-arrest",
      title: "7. Peri-Arrest Unstable Bradycardia (Complete AV Block)",
      rhythmId: "av-block",
      presentation: "71-year-old male with acute inferior STEMI develops dizziness, diaphoresis, BP 68/40 mmHg, HR 32 bpm.",
      vitals: "HR: 32 bpm | BP: 68/40 mmHg | SpO2: 91%",
      context: "CCU / PACU peri-arrest deterioration.",
      stages: [
        { prompt: "Stage 1: Unstable symptomatic 3rd-degree AV block. Immediate action?", opts: ["Atropine 1 mg IV + immediate Transcutaneous Pacing (TCP) pads +/- Epinephrine/Dopamine infusion", "Observe and repeat ECG in 30 min", "Give Metoprolol 5 mg IV"], ans: 0, exp: "Unstable bradycardia with hypotension requires immediate Atropine and rapid TCP / chronotropic infusion without delay." }
      ]
    },
    {
      id: "rosc-care",
      title: "8. Post-ROSC Stabilization & Targeted Temperature Control",
      rhythmId: "nsr",
      presentation: "62-year-old achieves ROSC after 14 min of VF arrest; remains comatose, intubated.",
      vitals: "HR: 96 bpm | BP: 84/50 mmHg | SpO2: 100% (FiO2 1.0) | Temp: 36.8°C",
      context: "Post-cardiac arrest ICU bundle.",
      stages: [
        { prompt: "Stage 1: Immediate oxygenation, ventilation & haemodynamic targets post-ROSC?", opts: ["Titrate FiO2 for SpO2 92–98%, normocapnia (PaCO2 35–45 mmHg), MAP >= 65 mmHg, 12-lead ECG", "Keep SpO2 100% on FiO2 1.0 indefinitely & hyperventilate PaCO2 < 25", "Keep SBP < 80 mmHg"], ans: 0, exp: "AHA 2020/2025 Post-ROSC targets avoid hyperoxia (titrate SpO2 92–98%), maintain normocapnia, support MAP >= 65 mmHg, obtain 12-lead ECG for STEMI/PCI, and maintain temperature control (32–37.5°C)." }
      ]
    }
  ];

  const TEAM_ROLES = [
    { id: "leader", title: "Team Leader", duties: "Coordinates algorithm, assigns roles, ensures 2-min rhythm checks, synthesizes 5H/5T, calls closed-loop orders.", checklist: ["Announce role & patient summary", "Track 2-min cycles & pulse checks", "Solicit 5H/5T input from team"] },
    { id: "compressor", title: "Compressor", duties: "Delivers high-quality chest compressions (5–6 cm depth, 100–120/min, full recoil, < 10 s pauses); swaps q2 min.", checklist: ["Follow 100–120/min cadence", "Ensure full chest recoil", "Rotate every 2 minutes"] },
    { id: "airway", title: "Airway Operator", duties: "Opens airway, bag-mask 30:2 or advanced airway + waveform capnography (ETCO2), avoids excessive ventilation (~10 breaths/min).", checklist: ["Confirm ETCO2 waveform", "Deliver 1 breath q6s once intubated", "Avoid hyperventilation"] },
    { id: "defib", title: "Defibrillator Operator", duties: "Applies pads, charges defibrillator during compressions, clears team loudly before shock, resumes CPR immediately.", checklist: ["Apply pads AP or AL", "Clear all team & O2 before shock", "Minimize peri-shock pause < 5 s"] },
    { id: "meds", title: "Medication Nurse", duties: "Establishes IV/IO access, prepares & administers Epinephrine 1 mg / Amiodarone 300 mg with 20 mL flush & closed-loop readback.", checklist: ["Confirm IV/IO patency", "Read back drug + dose aloud", "Announce 'Medication given' with time"] },
    { id: "recorder", title: "Recorder / Timekeeper", duties: "Logs exact timestamps for CPR, shocks, medications, airway, and ROSC; prompts Team Leader at 2-min intervals.", checklist: ["Log every rhythm check & shock", "Alert leader at 1:45 & 2:00", "Document ROSC & handover"] }
  ];

  const REFERENCES = [
    { org: "American Heart Association (AHA)", title: "Guidelines for CPR and Emergency Cardiovascular Care (Adult/Paediatric/Post-Arrest)", year: "2020 / 2023–2025 Focused Updates", reviewed: "2026-12-12", url: "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines" },
    { org: "European Resuscitation Council (ERC)", title: "ERC Guidelines 2021: Adult Advanced Life Support & Post-Resuscitation Care", year: "2021", reviewed: "2026-12-12", url: "https://www.erc.edu/" }
  ];

  const api = { RHYTHMS, SCENARIOS, TEAM_ROLES, REFERENCES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else if (root) root.KN_CODEROOM2_DATA = api;
})(typeof window !== "undefined" ? window : globalThis);
