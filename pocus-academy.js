/* ==========================================================================
   KnockoutNotes — Critical Care Ultrasound (POCUS) Academy Interactive Engine
   - Integrates 10 Modules / 80 Chapters natively into window.KN_STUDY.topics
   - Dedicated Landing Page under Study Mode -> Critical Care -> First Tab
   - Exact Validated VExUS Grading Trainer (Beaubien-Souligny et al. 2020)
   - Validated Ultrasound Calculators (PPF, DTF, LVOT VTI/SV/CO, IVC CI/DI)
   - Image Interpretation Quiz & 8-Scenario Clinical Case Simulator
   ========================================================================== */
(function (root) {
  "use strict";

  const LAST_CHAPTER_KEY = "kn_pocus_last_chapter_v1";
  const PROGRESS_KEY = "kn_study_progress_v1";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Merge all 3 curriculum parts as underlying knowledge base
  const p1 = root.KN_POCUS_PART1 || { modules: [], chapters: [] };
  const p2 = root.KN_POCUS_PART2 || { modules: [], chapters: [] };
  const p3 = root.KN_POCUS_PART3 || { modules: [], chapters: [] };

  const MODULES = [...p1.modules, ...p2.modules, ...p3.modules].sort((a, b) => a.num - b.num);
  const SUBCHAPTERS = [...p1.chapters, ...p2.chapters, ...p3.chapters];
  const SUBCHAPTER_MAP = new Map(SUBCHAPTERS.map((c) => [c.id, c]));

  const TEN_CHAPTER_GUIDES = [
    {
      id: "pocus-m01", modId: "m01", num: 1,
      name: "Module 01 — Basics of Ultrasound & Knobology",
      short: "Module 01: Basics & Knobology",
      tagline: "Learn POCUS from scratch: how ultrasound waves form images, which probe to pick, how to optimize Depth/Gain/Focus, and how to read artifacts.",
      whenToDo: [
        "Before performing any bedside lung, cardiac, vascular, or abdominal scan — knobology and probe orientation determine whether your image is diagnostic or misleading.",
        "Whenever switching between organ presets (Cardiac vs Lung vs Abdomen vs Vascular), because screen orientation markers and artifact suppression settings flip automatically.",
        "During every sterile procedure (CVC, arterial line, thoracentesis) to enforce ALARA safety and proper probe disinfection."
      ],
      keyConcept: "Ultrasound is a pulse-echo radar: soft tissue conducts sound at ~1,540 m/s. Air reflects >99% of the beam (requiring gel on skin), while fluid lets sound pass cleanly (appearing black/anechoic with bright posterior enhancement).",
      setupTable: {
        headers: ["Probe", "Frequency", "Shape on Screen", "Best Used For (When to Pick)"],
        rows: [
          ["Linear Array", "7–15 MHz", "Flat rectangle", "Superficial targets (<6 cm): IJV/radial lines, DVT, anterior pleura, airway, diaphragm thickness"],
          ["Phased Array", "1–5 MHz", "Narrow triangle (point top)", "Between ribs: Focused Echo (PLAX/PSAX/A4C/SC), CW/PW Doppler, rapid lung/eFAST"],
          ["Curvilinear", "2–5 MHz", "Wide curved fan", "Deep wide targets: Abdomen, eFAST, renal/bladder, aorta, VExUS (HV/PV/IRV), paracentesis"]
        ]
      },
      howToSteps: [
        "1. Position the bed at waist height and place the ultrasound machine across from you so your probe hand and screen gaze align naturally.",
        "2. Apply generous coupling gel to eliminate skin-to-probe air gaps, and rest your ulnar pinky/ring finger lightly on the patient's skin as an anchor so the probe never drifts.",
        "3. Check the screen indicator dot: in General/Lung/Abdomen/Vascular presets, the dot is TOP-LEFT (probe marker points to patient's head or right). In Cardiac preset, the dot is TOP-RIGHT.",
        "4. Optimize 4 knobs in order: Preset → Depth (target fills 75% of screen) → Overall Gain/TGC (fluid stays black, tissue mid-gray) → Focal Zone (align marker at target depth).",
        "5. Use the 5 micro-movements intentionally — Slide, Fan/Sweep, Rock (heel-toe), Rotate 90°, and Compress — moving one axis at a time."
      ],
      pearl: "A-lines and B-lines are diagnostic artifacts! Always use a dedicated Lung preset (which turns OFF tissue harmonics and spatial compounding) so lung artifacts are not accidentally erased.",
      compareTable: {
        headers: ["Imaging Mode", "How It Works", "When to Use It"],
        rows: [
          ["B-mode (2D)", "Grayscale brightness cross-section", "Every scan: anatomy, effusions, needle guidance, compression"],
          ["M-mode", "Single scan line plotted over time", "High-speed motion: lung seashore/barcode, TAPSE, EPSS, IVC"],
          ["Colour Doppler", "Color-coded flow direction (BART: Blue Away, Red Toward)", "Check vessel patency, regurgitation, and locate arteries before puncture"],
          ["PW Doppler", "Samples exact gate depth; aliases at high speed", "LVOT VTI, hepatic/portal/intrarenal venous VExUS waveforms"],
          ["CW Doppler", "Measures unlimited speed along whole line", "High-velocity tricuspid regurgitation (TR) or aortic stenosis jets"]
        ]
      },
      pitfall: "Never measure Doppler velocity at an insonation angle >60° (cosine error causes massive underestimation; at 90° flow disappears completely). Always inspect probe faces for vertical dark crystal-dropout bands.",
      example: "A beginner scanning a femoral vein sees zero Colour Doppler signal despite a patent vessel. By rocking the probe 30° so blood flows toward the probe rather than perpendicular (90°) and lowering Colour PRF scale to 20 cm/s, crisp color flow immediately appears.",
      media: ["aorta_normal", "lung_b_lines", "ijv_neck"],
      diagrams: ["physics-probes"],
      videoGroup: "fundamentals",
      interactiveTool: null
    },
    {
      id: "pocus-m02", modId: "m02", num: 2,
      name: "Module 02 — Lung Ultrasound (POCUS)",
      short: "Module 02: Lung Ultrasound",
      tagline: "Step-by-step bedside lung scanning: lung sliding, A-lines vs B-lines, pneumothorax (lung point), pleural effusion, consolidation, ARDS vs oedema, and LUS scoring.",
      whenToDo: [
        "Immediate evaluation of acute hypoxia, tachypnea, ventilator desaturation, or post-intubation/post-CVC tube and pneumothorax check.",
        "Differentiating cardiogenic pulmonary oedema, ARDS, pneumonia, pleural effusion, and COPD/asthma in <3 minutes at the bedside.",
        "Monitoring PEEP recruitment, prone positioning, and spontaneous breathing trial (SBT) derecruitment."
      ],
      keyConcept: "Normal air-filled lung blocks sound waves, so lung POCUS reads pleural artifacts: crisp sliding + horizontal A-lines = aerated lung; ≥3 vertical laser-like B-lines = interstitial fluid; absent sliding + barcode + lung point = pneumothorax.",
      setupTable: {
        headers: ["Scanning Zone", "Probe Choice", "What You Are Looking For"],
        rows: [
          ["Anterior Chest (Supine 2nd–4th ICS MCL)", "Linear (7–15 MHz) or Phased/Curvilinear", "Lung sliding & A-lines (pneumothorax rises anteriorly when supine!)"],
          ["Lateral / Axillary Zones", "Curvilinear or Phased (2–5 MHz)", "B-lines, subpleural consolidations, lateral lung point"],
          ["PLAPS (Posterolateral Base)", "Curvilinear or Phased (14–18 cm depth)", "Dependent pleural effusion (spine sign), consolidation (hepatization)"]
        ]
      },
      howToSteps: [
        "1. Select the Lung preset (harmonics & compounding OFF). Hold the probe longitudinally (marker toward head) over the 2nd–3rd anterior intercostal space.",
        "2. Find the 'Bat Sign': two dark rib shadows flanking a bright horizontal white line ~0.5 cm deeper (the pleural line).",
        "3. Look for 'Lung Sliding' (shimmering/ants marching along the pleural line). Activate M-mode: normal sliding creates 'Waves above, Sand below' (Seashore Sign).",
        "4. Check for A-lines (equidistant horizontal echoes = air) vs B-lines (vertical laser beams from pleura to bottom of screen erasing A-lines; ≥3 per space = B+ interstitial syndrome).",
        "5. Slide to the posterolateral base (PLAPS) above the liver/spleen to screen for anechoic pleural effusion (Balik volume mL ≈ 20 × max separation in mm) or tissue-like consolidation."
      ],
      pearl: "Seeing lung sliding, a single true B-line, OR a cardiac-synchronous 'lung pulse' rules OUT pneumothorax at that exact intercostal space with ~100% negative predictive value.",
      compareTable: {
        headers: ["Condition", "Pleural Sliding", "M-mode / Key Sign", "Parenchymal Pattern"],
        rows: [
          ["Normal / COPD / PE", "Present", "Seashore sign", "A-lines (<3 B-lines)"],
          ["Pneumothorax", "Absent", "Barcode / Stratosphere + Lung Point (100% specific)", "A-lines only; zero B-lines"],
          ["Cardiogenic Oedema", "Present", "Seashore sign", "Symmetric bilateral B-lines, smooth thin pleura"],
          ["ARDS", "Often reduced", "Patchy + spared areas", "Heterogeneous B-lines, thick irregular pleura, subpleural consolidations"],
          ["Pneumonia", "Variable", "Shred sign + Dynamic air bronchograms", "Tissue-like ('hepatization') + branching moving air"],
          ["Pleural Effusion", "Lung floats", "Sinusoid sign + Thoracic Spine Sign", "Anechoic dependent space (Quad sign)"]
        ]
      },
      pitfall: "In a patient with ARDS or mainstem intubation, lung sliding may be absent WITHOUT pneumothorax. Always search laterally for a 'Lung Point' (transition from barcode to seashore) before needle decompression in stable patients.",
      example: "Post-right IJV cannulation, a patient becomes hypoxic. Anterior right chest shows absent sliding, A-lines, and M-mode barcode sign. Sliding laterally to the mid-axillary line reveals an alternating seashore/barcode Lung Point — confirming iatrogenic pneumothorax.",
      media: ["lung_seashore", "lung_b_lines", "lung_effusion", "lung_ptx_s1", "lung_ptx_s2"],
      diagrams: ["lung-normal-vs-ptx", "lung-b-vs-consol"],
      videoGroup: "lung",
      interactiveTool: null
    },
    {
      id: "pocus-m03", modId: "m03", num: 3,
      name: "Module 03 — Critical Care Echocardiography (FoCUS)",
      short: "Module 03: Critical Care Echo",
      tagline: "Master the 5 core FoCUS views (PLAX, PSAX, A4C, A5C, Subcostal) to evaluate LV EF, RV strain (TAPSE/D-sign), tamponade, and LVOT VTI stroke volume.",
      whenToDo: [
        "Undifferentiated shock, unexplained hypotension, or low cardiac output state to separate pump failure, tamponade, massive PE, and hypovolemia.",
        "Before escalating catecholamines in hyperdynamic shock (screen for dynamic LVOT obstruction / SAM) or giving large fluid boluses.",
        "During cardiac arrest pulse checks (<10s subcostal CASA view) and acute post-MI decompensation."
      ],
      keyConcept: "Focused Cardiac Ultrasound (FoCUS) answers five urgent bedside questions ('5 Es'): Effusion/Tamponade, Ejection (LV EF), Equality (RV/LV size & D-sign), Exit (IVC), and Entrance/Outflow (LVOT VTI).",
      setupTable: {
        headers: ["Core View", "Probe Position & Marker", "Key Structures & Clinical Questions"],
        rows: [
          ["PLAX", "3rd–4th left ICS; marker → right shoulder (10 o'clock)", "LV EF (EPSS <7 mm), pericardial vs pleural effusion (descending Ao landmark)"],
          ["PSAX", "Rotate 90° CW from PLAX (marker → left shoulder 2 o'clock)", "Circular LV EF, regional wall motion, septal D-sign (RV strain)"],
          ["Apical 4C / 5C", "Apex (PMI), marker → patient's left (3 o'clock); tilt ant. for A5C", "RV/LV ratio (<0.6), TAPSE (≥17 mm), McConnell sign; A5C for LVOT VTI"],
          ["Subcostal 4C", "Flat (<15°) below xiphoid; marker → left (3 o'clock)", "Pericardial effusion, COPD rescue view, CPR pulse-check view"]
        ]
      },
      howToSteps: [
        "1. Select the Phased-Array probe and Cardiac preset (screen dot TOP-RIGHT). Place patient supine or slight left lateral decubitus.",
        "2. Start at PLAX (left sternal border, 3rd–4th ICS, marker to right shoulder). Check the descending thoracic aorta behind the LA: pericardial fluid tracks ANTERIOR to it; pleural fluid tracks POSTERIOR.",
        "3. Rotate 90° clockwise to PSAX at the papillary muscle level. Confirm circular LV symmetry (no oval foreshortening) and look for septal flattening ('D-sign').",
        "4. Slide to the cardiac apex for A4C (marker to 3 o'clock). Compare RV to LV basal width (normal RV <2/3 LV) and place M-mode on the lateral tricuspid annulus for TAPSE (normal ≥17 mm).",
        "5. Tilt the probe tail down (anterior sweep) into A5C, place the PW Doppler gate 0.5 cm proximal to the aortic valve, and trace LVOT VTI (normal 18–22 cm; SV = 0.785 × D² × VTI)."
      ],
      pearl: "Before adding epinephrine to a hyperdynamic 'septic' heart with worsening hypotension, check A5C/A3C CW Doppler for a late-peaking 'dagger-shaped' jet and systolic anterior motion (SAM) — dynamic LVOTO worsens with inotropes!",
      compareTable: {
        headers: ["Echo Parameter", "Normal Reference", "Abnormal / ICU Action Threshold"],
        rows: [
          ["Visual LVEF / EPSS", "EF 55–65%; EPSS <7 mm", "EPSS >10 mm = reduced EF; 'kissing papillary muscles' = hyperdynamic/empty"],
          ["RV/LV Basal Ratio (A4C)", "< 0.6", "≥ 1.0 = RV dilation (check RV wall >5 mm for chronicity vs acute PE)"],
          ["TAPSE (M-mode)", "≥ 17 mm", "< 17 mm = longitudinal RV systolic dysfunction"],
          ["Tamponade Signs", "No collapse", "RA systolic collapse (>1/3 cycle) + RV diastolic collapse + plethoric IVC"],
          ["LVOT VTI (A5C)", "18–22 cm", "< 14 cm = low stroke volume; ΔVTI ≥10–12% on PLR = fluid responsive"]
        ]
      },
      pitfall: "Cardiogenic tamponade is a hemodynamic diagnosis: an effusion with RV diastolic collapse needs urgent drainage, whereas severe pulmonary hypertension can mask RV collapse. Conversely, an anterior epicardial fat pad does NOT track behind the LA.",
      example: "A post-op patient has BP 74/48 and high CVP. PLAX shows a 1.8 cm anechoic space anterior to the descending aorta with inward diastolic collapse of the RV free wall — confirming tamponade and prompting immediate drainage.",
      media: ["plax_cine", "psax_pm_cine", "a4c_cine", "a5c_cine", "subcostal_4c_cine", "tamponade_cine"],
      diagrams: ["cardiac-focus-views"],
      videoGroup: "cardiac",
      interactiveTool: "calc-lvot"
    },
    {
      id: "pocus-m04", modId: "m04", num: 4,
      name: "Module 04 — IVC & Haemodynamic Ultrasound",
      short: "Module 04: IVC & Haemodynamics",
      tagline: "How to scan the IVC and IJV accurately, calculate collapsibility vs distensibility, perform Passive Leg Raising (PLR), and separate fluid responsiveness from fluid tolerance.",
      whenToDo: [
        "Estimating right atrial pressure (RAP) and screening the IVC ≥2.0 cm entry gate for systemic venous congestion (VExUS).",
        "Testing fluid responsiveness dynamically via Passive Leg Raising (PLR + ΔLVOT VTI) before committing to an irreversible crystalloid bolus.",
        "Assessing fluid tolerance before giving fluids in sepsis, ARDS, or AKI."
      ],
      keyConcept: "Fluid Responsiveness (PLR ΔVTI ≥10–12%) does NOT mean Fluid Tolerance! A healthy heart is always fluid-responsive, yet giving fluid to a patient with bilateral B-lines or VExUS ≥2 worsens organ oedema.",
      setupTable: {
        headers: ["Patient State", "Index & Formula", "Validated Cutoff & Caveats"],
        rows: [
          ["Spontaneous Breathing", "Collapsibility CI = (Dmax − Dmin)/Dmax × 100", "ASE RAP: ≤2.1 cm & >50% = 3 mmHg; >2.1 cm & <50% = 15 mmHg. Invalid in labored breathing!"],
          ["Controlled Ventilation (Vt ≥8 mL/kg, sinus)", "Distensibility dIVC = (Dmax − Dmin)/Dmin × 100", "≥ 18% (Barbier) or ΔIVC ≥12% (Feissel) predicts fluid responsiveness. Blunted in ARDS low Vt!"],
          ["Any Ventilation / Arrhythmia", "Passive Leg Raising (PLR) + ΔLVOT VTI", "≥ 10–12% rise in VTI at 30–60 s predicts fluid responsiveness reversibly"]
        ]
      },
      howToSteps: [
        "1. Place a Phased-Array or Curvilinear probe in the subcostal midline, marker pointing cephalad (12 o'clock).",
        "2. Find the IVC entering the right atrium and hepatic vein confluence. Measure max/min diameter 1–2 cm caudal to the hepatic vein junction (avoiding diaphragmatic tethering).",
        "3. Rotate 90° into short-axis to verify you are slicing the true center of the IVC (avoiding 'cylinder-tangent' off-axis underestimation).",
        "4. If abdominal dressings block subcostal views, use the right mid-axillary transhepatic window or scan the Internal Jugular Vein (IJV) at 30°–45° head-of-bed elevation floating the linear probe on thick gel.",
        "5. For PLR: start from 45° semi-recumbent, measure baseline LVOT VTI, tilt bed to 0° trunk + 45° legs without touching the patient, and re-measure VTI at 30–60 seconds."
      ],
      pearl: "Use B-mode cine tracking rather than stationary M-mode when measuring IVC variation — during inspiration the diaphragm shifts the IVC laterally out of a fixed M-mode line, creating false collapse.",
      compareTable: {
        headers: ["IVC Trap / Confounder", "False Direction", "How to Avoid Error"],
        rows: [
          ["Cylinder-tangent off-axis scan", "Falsely small IVC", "Confirm circular lumen in short-axis"],
          ["Labored spontaneous inspiration (COPD/asthma)", "False >50% collapse despite high CVP", "Do not use IVC CI; check Echo/PLR/Lung"],
          ["High PEEP / Endurance athlete", "Large IVC (>2.1 cm) without overload", "Check VExUS Doppler before diagnosing congestion"],
          ["Intra-abdominal hypertension (ACS)", "Collapsed IVC & false-negative PLR", "Integrate IJV, Echo, and clinical IAP"]
        ]
      },
      pitfall: "Never give a fluid bolus solely because the IVC is <2.0 cm in a tachypneic, air-hungry patient, and never withhold needed preload solely because high PEEP keeps the IVC >2.1 cm without checking VExUS.",
      example: "A septic ARDS patient has a 14% rise in LVOT VTI on PLR (fluid-responsive), but already shows diffuse B-lines and E/e' = 17. Because fluid tolerance is exhausted, norepinephrine is titrated rather than giving more crystalloid.",
      media: ["subcostal_ivc_gif", "ijv_neck", "a5c_cine", "aorta_normal"],
      diagrams: ["ivc-hemodynamics"],
      videoGroup: "ivc",
      interactiveTool: "calc-ivc"
    },
    {
      id: "pocus-m05", modId: "m05", num: 5,
      name: "Module 05 — VExUS: Venous Excess Ultrasound",
      short: "Module 05: VExUS Academy",
      tagline: "Flagship VExUS guide: systemic venous congestion physiology, HV/PV/IRV Doppler waveforms, PPF formula, and the exact Beaubien-Souligny (2020) grading algorithm.",
      whenToDo: [
        "Evaluating acute kidney injury (AKI), cardiorenal syndrome, or oliguria in patients with elevated CVP or positive fluid balance.",
        "Deciding when to stop fluid resuscitation or actively initiate de-resuscitation (diuretics/ultrafiltration) once vasopressors stabilize.",
        "Whenever IVC diameter is ≥2.0 cm and you need objective proof of whether central venous pressure is transmitting backward into solid organs."
      ],
      keyConcept: "Organ perfusion pressure = MAP − CVP. When venous compliance is exhausted, right atrial pressure pulses shoot backward into the hepatic, portal, and encapsulated renal veins ('renal tamponade'). Beaubien-Souligny (2020) VExUS-C requires IVC ≥2.0 cm as the mandatory entry gate, then counts SEVERE Doppler beds.",
      setupTable: {
        headers: ["VExUS Step", "Window & Probe", "Normal", "Mild Abnormality", "Severe Abnormality (Counts for Grade 2/3)"],
        rows: [
          ["0. IVC Gate", "Subcostal / RUQ (Curvilinear)", "< 2.0 cm → Stops at Grade 0", "≥ 2.0 cm → Enter Doppler", "≥ 2.0 cm required for Grades 1–3"],
          ["1. Hepatic Vein (HV)", "RUQ / Subcostal + ECG", "S > D (both below baseline)", "S < D (both below baseline)", "S-wave reversal ABOVE baseline"],
          ["2. Portal Vein (PV)", "RUQ transhepatic (thick bright wall)", "PPF < 30% (continuous)", "PPF 30% – 49%", "PPF ≥ 50% (or biphasic Vmin ≤ 0)"],
          ["3. Intrarenal Vein (IRV)", "Flank corticomedullary junction", "Continuous flow below baseline", "Biphasic (S + D peaks)", "Monophasic (diastolic D-only)"]
        ]
      },
      howToSteps: [
        "1. Select a Curvilinear (2–5 MHz) Abdominal preset and attach 3-lead ECG cables so you can reliably separate ventricular systole (S) from diastole (D).",
        "2. Measure IVC maximum diameter 1–2 cm caudal to the hepatic veins: if IVC <2.0 cm, formal VExUS Grade = 0 (stop here!). If IVC ≥2.0 cm, proceed to the 3 Doppler beds.",
        "3. Hepatic Vein PW Doppler: drop Colour PRF to 15–25 cm/s, place gate 1–2 cm proximal to IVC junction. Grade Normal (|S|>|D|), Mild (|S|<|D|), or Severe (S flips above baseline).",
        "4. Portal Vein PW Doppler: locate the bright-walled main/right portal vein (hepatopetal red flow toward probe). Measure Vmax and Vmin; calculate PPF = (Vmax − Vmin) / Vmax × 100.",
        "5. Intrarenal Venous PW Doppler: place Colour/Power box over renal cortex/corticomedullary junction (PRF 10–15 cm/s), ask for brief end-expiratory hold if able, and sample interlobar vessels (artery above, vein below baseline)."
      ],
      pearl: "Formal VExUS-C Scoring: IVC <2.0 cm = Grade 0. IVC ≥2.0 cm + 0 severe = Grade 1 (even if all 3 beds are mild!). IVC ≥2.0 cm + 1 severe = Grade 2. IVC ≥2.0 cm + ≥2 severe = Grade 3.",
      compareTable: {
        headers: ["Confounder", "What It Mimics", "How to Interpret Safely"],
        rows: [
          ["Severe Tricuspid Regurgitation", "HV S-wave reversal even without volume overload", "Check PV & IRV; trend serial change rather than targeting Grade 0"],
          ["Cirrhosis / AV Shunts / Low BMI", "Portal pulsatility PPF >30–50% with normal CVP", "If IVC <2.0 cm, formal VExUS stays Grade 0"],
          ["Hepatic Artery Contamination", "Tall systolic spikes inflating portal Vmax & PPF", "Narrow PW gate (2–4 mm) strictly inside portal lumen"],
          ["Hydronephrosis / Severe CKD", "Biphasic/monophasic IRV independent of CVP", "Exclude obstruction on B-mode first"]
        ]
      },
      pitfall: "Never prescribe aggressive diuresis from VExUS alone without checking forward cardiac output (LVOT VTI) — cardiac tamponade or severe RV infarction can show VExUS Grade 3 alongside critically low forward flow.",
      example: "A post-CABG patient with AKI has IVC 2.4 cm, HV S-reversal (Severe), PV PPF 62% (Severe), and IRV monophasic (Severe) → VExUS Grade 3. Guided diuresis reduces PPF to 22% over 36 hours as urine output recovers.",
      media: ["portal_vein_doppler", "subcostal_ivc_gif", "liver_ruq", "renal_normal"],
      diagrams: ["vexus-algorithm", "vexus-hv-doppler", "vexus-pv-doppler", "vexus-irv-doppler"],
      videoGroup: "vexus",
      interactiveTool: "vexus-trainer"
    },
    {
      id: "pocus-m06", modId: "m06", num: 6,
      name: "Module 06 — Abdominal & Renal POCUS",
      short: "Module 06: Abdominal & Renal",
      tagline: "How to perform eFAST in trauma, scan kidneys for hydronephrosis, calculate bladder volume, screen for AAA (outer-to-outer), and map safe paracentesis.",
      whenToDo: [
        "Blunt or penetrating trauma (eFAST) to rapidly detect hemoperitoneum, hemothorax, or pericardial blood in <3 minutes.",
        "Sudden oliguria or 'anuria' in the ICU (scan bladder for obstructed Foley + kidneys for hydronephrosis BEFORE labeling intrinsic ATN).",
        "Abdominal/flank pain with hypotension in older smokers (screen for AAA) or cirrhotic sepsis/ascites mapping."
      ],
      keyConcept: "In supine trauma, RUQ fluid pools in Morison's pouch AND the caudal liver tip, while LUQ fluid collects FIRST superiorly in the left subphrenic space. Always measure AAA outer-wall to outer-wall (≥3.0 cm) to avoid missing mural thrombus.",
      setupTable: {
        headers: ["Exam", "Window / Landmarks", "Key Threshold / Formula"],
        rows: [
          ["eFAST", "RUQ (Morison + caudal liver tip), LUQ (subphrenic), Pelvis, Cardiac, Ant. Chest", "Detects ~200–500 mL fluid; negative FAST does NOT rule out retroperitoneal bleed"],
          ["Renal", "Mid/posterior-axillary coronal ('knuckles to bed' on left)", "Apply Colour Doppler so renal vessels/parapelvic cysts are not misread as hydronephrosis"],
          ["Bladder", "Suprapubic transverse (W, H) & sagittal (L)", "Volume (mL) ≈ 0.75 × W × H × L; confirm Foley balloon inside lumen"],
          ["Aorta (AAA)", "Epigastrium to iliac bifurcation (left of spine)", "Outer-to-outer ≥3.0 cm = AAA (iliac ≥1.5 cm); ruptured AAA bleeds retroperitoneally"],
          ["Biliary", "RUQ subcostal / Main Lobar Fissure", "Ant. GB wall <3 mm, CBD ≤6 mm; ICU hypoalbuminemia/ascites thickens wall without cholecystitis"]
        ]
      },
      howToSteps: [
        "1. Select the Curvilinear (2–5 MHz) Abdominal probe (depth 16–22 cm, marker cephalad for sagittal, patient's right for transverse).",
        "2. For eFAST: sweep RUQ (liver tip + hepatorenal recess + R costophrenic angle), LUQ (subphrenic space above spleen + splenorenal + L costophrenic), subcostal cardiac, and suprapubic pelvis before Foley drains.",
        "3. For Kidneys & Bladder: scan both kidneys in two planes with Colour Doppler over the renal sinus; then scan suprapubically for bladder W × H × L and Foley balloon position.",
        "4. For Abdominal Aorta: anchor the bright curved vertebral body shadow, locate the pulsatile aorta just left of midline, and measure outer-to-outer at proximal, mid, distal, and iliac bifurcation levels.",
        "5. For Ascites: map a ≥3–5 cm bowel-free pocket, then switch to Linear + Colour Doppler over the abdominal wall to clear the inferior epigastric artery before paracentesis."
      ],
      pearl: "Anuric ICU patient? Always scan the bladder FIRST — a kinked or clot-occluded Foley catheter showing 600 mL around a visible Foley balloon solves 'anuria' in 30 seconds.",
      compareTable: {
        headers: ["Structure / Finding", "True Pathology", "Common Mimic to Exclude"],
        rows: [
          ["Free Peritoneal Fluid", "Sharp concave anechoic triangles", "Fluid-filled peristalsing bowel loops"],
          ["Hydronephrosis", "Branching communicating anechoic calyces", "Prominent renal veins (Colour Doppler!) or parapelvic cysts"],
          ["AAA", "Outer-to-outer ≥3.0 cm including mural thrombus", "Measuring only patent inner lumen inside thrombus"],
          ["Acute Cholecystitis", "Stones + wall >3 mm + pericholecystic fluid + Murphy", "Hypoalbuminemia / CHF / ascites wall thickening"]
        ]
      },
      pitfall: "A negative FAST exam in a hypotensive patient with a 6.5 cm AAA does NOT rule out rupture — ruptured AAAs bleed into the retroperitoneum, not the peritoneal cavity.",
      example: "An elderly smoker presents with hypotension, flank pain, and a negative FAST. Epigastric transverse POCUS reveals a 6.4 cm outer-to-outer AAA with thick mural thrombus, prompting immediate vascular surgery activation.",
      media: ["efast_trauma_cine", "abdominal_free_fluid", "liver_ruq", "renal_normal", "renal_hydro_upj", "renal_hydro_thin", "aorta_normal", "aaa_axial", "aaa_thrombus"],
      diagrams: ["efast-zones"],
      videoGroup: "abdomen",
      interactiveTool: null
    },
    {
      id: "pocus-m07", modId: "m07", num: 7,
      name: "Module 07 — Diaphragm & Airway Ultrasound",
      short: "Module 07: Diaphragm & Airway",
      tagline: "EXODUS 2022 diaphragm excursion & thickening fraction (DTF), weaning failure prediction (WIPO vs diaphragm weakness), ETT confirmation, and cricothyroid membrane mapping.",
      whenToDo: [
        "During a Spontaneous Breathing Trial (SBT) to diagnose why a patient fails weaning: diaphragm weakness (DTF <20%, DE <1.0 cm) vs weaning-induced pulmonary oedema (rising B-lines + E/e').",
        "Serial ICU monitoring for Ventilator-Induced Diaphragmatic Dysfunction (VIDD) or post-op phrenic palsy.",
        "Real-time airway management: pre-induction cricothyroid membrane marking, confirming ETT vs esophageal intubation ('double-tract sign'), and gastric aspiration risk."
      ],
      keyConcept: "EXODUS (2022) DTF = (Tdi − Tde) / Tde × 100. Active muscle contraction thickens the diaphragm (normal DTF ≥20–30%), whereas passive positive-pressure ventilator breaths push the diaphragm downward (excursion) WITHOUT thickening.",
      setupTable: {
        headers: ["Parameter / View", "Probe & Window", "Normal / Weaning Threshold"],
        rows: [
          ["Diaphragm Excursion (DE)", "Curvilinear/Phased; Right subcostal hepatic window (M-mode angle <30°)", "≥ 1.0–1.1 cm during unassisted spontaneous breathing"],
          ["Diaphragm Thickness & DTF", "Linear (7–15 MHz); Right 8th–10th ICS ant-mid axillary (ZOA)", "Tde 1.5–2.5 mm (<1.5 mm atrophy); DTF ≥ 20–30% predicts SBT success"],
          ["Airway / ETT Confirmation", "Linear (7–15 MHz); Transverse suprasternal notch", "Single air-mucosa interface; 'Double-tract sign' = esophageal intubation"]
        ]
      },
      howToSteps: [
        "1. Start on the RIGHT side (the liver gives a >90% reliable window; gastric gas often blocks the left). For Excursion: place a curvilinear/phased probe subcostally aiming cephalad/dorsally, pass M-mode perpendicular (<30°) to the dome, and average 3 unassisted breaths.",
        "2. For Thickness & DTF (Zone of Apposition): place a linear probe at the right 8th–10th ICS (anterior-mid axillary line). Confirm the lung curtain sliding down at the top of the screen.",
        "3. Identify the trilaminar diaphragm (bright pleura – dark muscle – bright peritoneum). Freeze in M-mode or B-mode and measure inner-edge to inner-edge at end-expiration (Tde) and peak inspiration (Tdi).",
        "4. For Airway: place the linear probe transversely just above the suprasternal notch. Identify the bright tracheal air-mucosa curve; a second air-filled lumen lateral/posterior ('double-tract sign') means esophageal intubation.",
        "5. Use longitudinal neck scanning ('string of pearls' tracheal rings leading up to the cricoid 'bullet') to mark the cricothyroid membrane before difficult airway induction."
      ],
      pearl: "Pair Lung + Heart + Diaphragm during an SBT: preserved DTF (≥30%) with surging B-lines and E/e' >14 diagnoses Weaning-Induced Pulmonary Oedema (WIPO), whereas A-profile lungs with DTF <20% diagnoses diaphragm pump failure.",
      compareTable: {
        headers: ["Measurement", "What It Reflects", "Key Limitation"],
        rows: [
          ["Diaphragmatic Excursion (DE)", "Dome displacement (cm)", "Invalid on controlled/high-PS ventilation (passive ventilator push!)"],
          ["Thickening Fraction (DTF %)", "Active inspiratory muscle contraction", "Requires careful caliper placement at ZOA (8th–10th ICS)"],
          ["Airway Tracheal US", "Direct ETT vs esophageal visualization", "Works even in cardiac arrest when capnography fails"]
        ]
      },
      pitfall: "Never measure diaphragmatic excursion during mandatory or high-pressure-support breaths to judge muscle strength — positive airway pressure passively pushes even a paralyzed diaphragm downward.",
      example: "A patient fails an SBT at 20 minutes with tachypnea. Lung US shows A-lines, E/e' is 7, and right ZOA DTF is only 11% (Tde 1.8 mm → Tdi 2.0 mm) with DE 0.7 cm — pinpointing ventilator-induced diaphragmatic dysfunction.",
      media: ["diaphragm_cine", "lung_seashore"],
      diagrams: ["diaphragm-za"],
      videoGroup: "diaphragm",
      interactiveTool: "calc-diaphragm"
    },
    {
      id: "pocus-m08", modId: "m08", num: 8,
      name: "Module 08 — Vascular Ultrasound & Guided Procedures",
      short: "Module 08: Vascular & Procedures",
      tagline: "PERSEUS-guided vascular access (IJV, axillary/subclavian, femoral, radial A-line, DIVA), 2-region DVT compression scan, and safe thoracentesis/paracentesis.",
      whenToDo: [
        "Every central venous catheter (IJV, subclavian/axillary, femoral), difficult peripheral IV (DIVA), and radial/femoral arterial line placement.",
        "Rapid bedside screening for proximal lower-extremity DVT in hypoxemia, unilateral leg swelling, or suspected PE.",
        "Before every bedside thoracentesis or paracentesis to confirm fluid depth, avoid organs/arteries, and cut pneumothorax/bleeding risk."
      ],
      keyConcept: "PERSEUS (2020) rule: pre-scan BOTH sides for patency/overlap, track the needle tip continuously (dynamic walk-down in short-axis or full shaft in-plane), and ALWAYS confirm the guidewire inside the vein in TWO planes (short + long axis) before dilating.",
      setupTable: {
        headers: ["Procedure", "Probe & Key Landmarks", "Mandatory Safety Rule"],
        rows: [
          ["IJV Cannulation", "Linear (7–15 MHz); head neutral or ≤15–30°", "Keep head near-neutral (sharp turn overlaps IJV over carotid); confirm wire in 2 planes"],
          ["Axillary / Subclavian", "Linear infraclavicular; vein anterior/inferior to artery", "In-plane tracking protects bright pleural line directly underneath"],
          ["Femoral Access", "Linear at inguinal crease; NAVEL lateral→medial", "Puncture BELOW inguinal ligament (avoid retroperitoneal external iliac bleed)"],
          ["2-Region DVT Scan", "Linear; CFV (SFJ) + Popliteal vein", "Complete wall coaptation under pressure = no clot; stop pressing if clot seen!"],
          ["Thoracentesis / Paracentesis", "Curvilinear (pocket) + Linear Colour (wall)", "Thoracentesis: ≥10–15 mm depth, superior rib edge. Paracentesis: avoid inf. epigastric artery"]
        ]
      },
      howToSteps: [
        "1. Select the Linear (7–15 MHz) Vascular preset (depth 3–5 cm for neck/groin, 2–2.5 cm for radial artery). Apply light downward compression: normal veins collapse completely while arteries stay round and pulsatile.",
        "2. Pre-scan BOTH left and right target veins before opening sterile kits to rule out occult thrombosis or severe arterial overlap.",
        "3. Don sterile gown/gloves, full-length sterile probe sheath, and sterile single-use gel. Align the screen center line with the probe center.",
        "4. Advance needle using Dynamic Needle Tip Positioning (short-axis: advance slightly, slide/tilt probe until tip disappears, advance until tip reappears inside lumen) or strict In-Plane (long-axis) visualization.",
        "5. Thread the guidewire and scan it in BOTH short-axis and long-axis inside the vein before advancing the dilator. Afterward, check anterior chest for preserved lung sliding."
      ],
      pearl: "For deep peripheral IVs (vein >1.0–1.2 cm deep), use an extended-dwell catheter (4.5–6.4 cm) so at least two-thirds of the catheter sits inside the vein lumen — standard short IVs infiltrate within hours.",
      compareTable: {
        headers: ["Structure on Short-Axis", "Compressibility", "Doppler / Appearance"],
        rows: [
          ["Patent Vein", "Collapses completely under light pressure", "Thin wall, respiratory caliber change, phasic venous flow"],
          ["Thrombosed Vein (DVT)", "Non-compressible (even as adjacent artery deforms)", "Echogenic clot or absent Colour fill"],
          ["Artery", "Non-compressible / pulsatile", "Thick circular wall, systolic pulsatile Colour/PW signal"],
          ["Peripheral Nerve", "Non-compressible", "Speckled 'honeycomb' fascicular pattern, zero Doppler flow"]
        ]
      },
      pitfall: "In short-axis (out-of-plane), mistaking the bright needle shaft for the needle tip ('slice-thickness error') causes accidental posterior wall and carotid/pleural puncture — always walk the probe tip-by-tip.",
      example: "Pre-scanning a patient for a right femoral dialysis line reveals a non-compressible common femoral vein filled with thrombus. Redirecting to the left IJV prevents clot embolization and catheter failure.",
      media: ["ijv_neck", "dvt_femoral", "dvt_cfv_gsj", "lung_effusion", "abdominal_free_fluid"],
      diagrams: ["vascular-access"],
      videoGroup: "vascular",
      interactiveTool: null
    },
    {
      id: "pocus-m09", modId: "m09", num: 9,
      name: "Module 09 — Integrated ICU POCUS Protocols (RUSH, BLUE, FALLS, CASA)",
      short: "Module 09: ICU Protocols",
      tagline: "Combine Heart, Lung, IVC, VExUS, eFAST, and DVT into rapid bedside resuscitation algorithms for shock, respiratory failure, cardiac arrest, and trauma.",
      whenToDo: [
        "Undifferentiated shock on ICU admission or sudden ward decompensation (RUSH: Pump, Tank, Pipes; FALLS for fluid limit).",
        "Acute respiratory failure requiring rapid <3-minute differentiation (BLUE protocol).",
        "Pulseless Electrical Activity (PEA) / Asystole cardiac arrest pulse checks (CASA <10s rule) and major trauma (eFAST)."
      ],
      keyConcept: "Protocols prevent cognitive tunnel vision: never stop scanning after finding the first abnormality (e.g., a small IVC) — systematically integrate Pump, Tank, Pipes, and Lungs with clinical pre-test probability.",
      setupTable: {
        headers: ["Protocol", "Clinical Target", "Core Sequence & Key Rule"],
        rows: [
          ["RUSH", "Undifferentiated Shock", "Pump (EF/RV/tamponade) → Tank (IVC/eFAST/lung) → Pipes (Aorta/DVT)"],
          ["BLUE", "Acute Respiratory Failure (<3 min)", "A-profile + DVT = PE (99% spec); B-profile = Oedema; A'-profile + lung point = PTX"],
          ["FALLS", "Shock Fluid Titration", "Rule out obstructive/cardiogenic shock → give fluids until A-lines turn into B-lines (stop signal!)"],
          ["CASA", "PEA / Cardiac Arrest", "Strictly <10s per pause: Pause 1 Tamponade → Pause 2 RV Strain → Pause 3 Standstill (PTX during CPR)"]
        ]
      },
      howToSteps: [
        "1. In Shock (RUSH): keep a Phased-Array probe in hand first to assess the Pump (PLAX/PSAX/A4C/Subcostal for EF, RV strain, tamponade) and Tank (IVC + anterior lung B-lines/PTX + eFAST), then switch to Linear/Curvilinear for Pipes (Aorta + DVT).",
        "2. In Respiratory Failure (BLUE): scan Upper/Lower BLUE points for sliding + A/B lines. If A-profile, scan proximal veins for DVT (PE?) and PLAPS for consolidation/effusion (pneumonia?).",
        "3. In Cardiac Arrest (CASA): assign a timer! Pre-position the phased-array probe subcostally 5 seconds before the pulse check; record a <10s clip and resume compressions immediately. Screen for PTX during active CPR.",
        "4. In Fluid Stewardship: integrate Need (low LVOT VTI) + Responsiveness (PLR ΔVTI ≥10–12%) + Tolerance (Lung A-profile + VExUS ≤1)."
      ],
      pearl: "In the FALLS protocol, the transition from A-lines to B-lines is your physiological 'red light' for fluid loading — if shock persists after B-lines appear, pivot immediately to vasopressors for distributive/septic shock.",
      compareTable: {
        headers: ["Shock Phenotype", "Pump (Heart)", "Tank (IVC / Lung / eFAST)", "Pipes (Aorta / DVT)"],
        rows: [
          ["Hypovolemic", "Hyperdynamic small LV", "Small collapsing IVC / A-profile / ± positive eFAST", "Normal (or ruptured AAA)"],
          ["Cardiogenic", "Severely reduced EF / acute MR", "Dilated IVC / diffuse B-lines / VExUS 2–3", "Normal"],
          ["Obstructive (Tamponade / PE / PTX)", "RV diastolic collapse OR RV strain + D-sign", "Plethoric IVC / A-profile (or absent sliding + lung point)", "± Proximal DVT (if PE)"],
          ["Distributive (Sepsis)", "Hyperdynamic (or septic cardiomyopathy)", "Variable IVC / focal consolidation or source", "Normal"]
        ]
      },
      pitfall: "During cardiac arrest, prolonged >10-second ultrasound pauses cut coronary perfusion pressure and worsen survival. Pre-position the probe, record a 5–8s subcostal clip, and interpret it AFTER compressions resume.",
      example: "A patient in PEA arrest undergoes a 7-second subcostal CASA check showing massive RV dilation with septal flattening; compressions resume immediately while bilateral leg compression reveals a right femoral DVT — guiding systemic thrombolysis.",
      media: ["efast_trauma_cine", "tamponade_cine", "lung_b_lines", "dvt_femoral", "subcostal_ivc_gif"],
      diagrams: ["protocols-matrix"],
      videoGroup: "protocols",
      interactiveTool: null
    },
    {
      id: "pocus-m10", modId: "m10", num: 10,
      name: "Module 10 — Clinical Case Synthesis & Image Mastery",
      short: "Module 10: Cases & Mastery",
      tagline: "Apply your POCUS skills across real-world ICU shock, respiratory, cardiac, VExUS, ventilator, and procedural cases plus interactive image quizzes.",
      whenToDo: [
        "Once you have learned individual organ windows (Modules 01–09) and want to sharpen rapid multi-organ pattern recognition.",
        "To practice integrating conflicting bedside clues (e.g., fluid-responsive PLR vs fluid-intolerant B-lines/VExUS, or severe TR confounding hepatic Doppler).",
        "Self-assessment before postgraduate ICU/anaesthesiology examinations (DM, FNB, IDCCM, EDIC)."
      ],
      keyConcept: "Mastery is not memorizing single signs — it is synthesizing clinical pre-test probability, image quality/artifacts, quantitative calculations (LVOT SV, PPF, DTF), and serial reassessment after every intervention.",
      setupTable: {
        headers: ["Formula / Criterion", "Exact Calculation", "Clinical Action Threshold"],
        rows: [
          ["Portal Pulsatility Fraction (PPF)", "(Vmax − Vmin) / Vmax × 100", "≥ 50% = Severe VExUS PV criterion; 30–49% = Mild"],
          ["Diaphragmatic Thickening (DTF)", "(Tdi − Tde) / Tde × 100", "≥ 20–30% predicts SBT weaning success"],
          ["Stroke Volume (LVOT)", "0.785 × (LVOT_D)² × LVOT_VTI", "VTI <14 cm = low SV; ΔVTI ≥10–12% on PLR = fluid responsive"],
          ["Balik Pleural Effusion", "20 × Max separation (mm) at end-exp.", "≥ 10–15 mm depth required for safe thoracentesis"]
        ]
      },
      howToSteps: [
        "1. Read each clinical scenario below and form a differential diagnosis BEFORE looking at the answer.",
        "2. Anchor every ultrasound image by naming: (a) Probe & View, (b) Normal landmarks, (c) Key abnormal sign/artifact, and (d) Potential confounders.",
        "3. Practice the interactive Image Interpretation Quiz and Case Simulator embedded below.",
        "4. Complete the multi-domain Final Assessment MCQs to benchmark ≥80% readiness."
      ],
      pearl: "Always repeat your focused POCUS scan 15–30 minutes after major interventions (fluid bolus, diuresis, PEEP change, or pericardiocentesis) to verify physiological response.",
      compareTable: {
        headers: ["High-Yield Case Trap", "Wrong Instinct", "Correct POCUS-Guided Action"],
        rows: [
          ["Hyperdynamic LV + SAM + 4.2 m/s LVOT jet", "Escalate epinephrine", "Stop β-agonists, give cautious volume + phenylephrine/vasopressin"],
          ["IVC 1.5 cm + Cirrhotic PV PPF 55%", "Diagnose VExUS Grade 2", "IVC <2.0 cm → Formal VExUS Grade 0 (cirrhosis/AV shunt confounder)"],
          ["High PEEP 16 + A-profile + hypotension", "Increase PEEP further", "Check driving pressure & LVOT VTI (A-lines hide overdistension!)"],
          ["Failed SBT: A-profile + E/e' 7 + DTF 11%", "Give IV furosemide for WIPO", "Treat diaphragmatic weakness/atrophy, not pulmonary oedema"]
        ]
      },
      pitfall: "Never let a single ultrasound finding override clinical judgment in isolation — always check for chronic pre-existing disease (chronic PH, cirrhosis, CKD) and technical off-axis errors.",
      example: "A 68-year-old post-op sepsis patient worsens on escalating norepinephrine and epinephrine. A5C shows systolic anterior motion (SAM) and a 68 mmHg late-peaking LVOT gradient; stopping epinephrine and giving 500 mL balanced crystalloid restores MAP to 72 mmHg.",
      media: ["lung_ptx_s1", "tamponade_cine", "portal_vein_doppler", "aaa_thrombus", "dvt_femoral", "renal_hydro_upj"],
      diagrams: ["vexus-algorithm", "cardiac-focus-views"],
      videoGroup: "cases",
      interactiveTool: "image-quiz"
    }
  ];

  function buildTenChapters() {
    return TEN_CHAPTER_GUIDES.map((g) => {
      const mod = MODULES.find((m) => m.id === g.modId);
      const subChs = mod ? mod.chapterIds.map((id) => SUBCHAPTER_MAP.get(id)).filter(Boolean) : [];

      // Collect sub-topic clinical summaries cleanly
      const subtopicBullets = subChs.map((sc) => `**${sc.name}:** ${sc.tagline}`);

      // Collect unique high-yield points (capped cleanly so it's readable)
      const hyPoints = [];
      subChs.forEach((sc) => {
        const qr = sc.quickReview || {};
        (qr.examPoints || []).slice(0, 2).forEach((pt) => {
          if (hyPoints.length < 10 && !hyPoints.includes(pt)) hyPoints.push(pt);
        });
      });

      // Collect curated MCQs (take first MCQ from each sub-chapter, up to 8-10 high-yield MCQs)
      const mcqs = [];
      const seenQ = new Set();
      if (g.id === "pocus-m10") {
        // For Module 10, prioritize the comprehensive Final Assessment MCQs from pocus-m10-c08 + image quiz MCQs
        const finalCh = SUBCHAPTER_MAP.get("pocus-m10-c08");
        const imgCh = SUBCHAPTER_MAP.get("pocus-m10-c07");
        [...(finalCh && finalCh.sections ? (finalCh.sections.find((s) => s.pocusMcqs)?.pocusMcqs || []) : []),
         ...(imgCh && imgCh.sections ? (imgCh.sections.find((s) => s.pocusMcqs)?.pocusMcqs || []) : [])]
          .forEach((q) => {
            if (mcqs.length < 10 && !seenQ.has(q.q)) {
              seenQ.add(q.q);
              mcqs.push(q);
            }
          });
      } else {
        subChs.forEach((sc) => {
          const mcqSec = (sc.sections || []).find((s) => Array.isArray(s.pocusMcqs));
          const list = mcqSec ? mcqSec.pocusMcqs : [];
          if (list.length > 0 && mcqs.length < 8) {
            const pick = list[0];
            if (!seenQ.has(pick.q)) {
              seenQ.add(pick.q);
              mcqs.push(pick);
            }
          }
        });
        // Top up to at least 6 MCQs if a module has fewer than 6 subchapters
        subChs.forEach((sc) => {
          const mcqSec = (sc.sections || []).find((s) => Array.isArray(s.pocusMcqs));
          const list = mcqSec ? mcqSec.pocusMcqs : [];
          list.slice(1).forEach((q) => {
            if (mcqs.length < 6 && !seenQ.has(q.q)) {
              seenQ.add(q.q);
              mcqs.push(q);
            }
          });
        });
      }

      // Collect unique references
      const refs = [];
      subChs.forEach((sc) => {
        (sc.references || []).forEach((r) => {
          if (!refs.includes(r)) refs.push(r);
        });
      });

      // Build Quick Review object
      const qr = {
        keyConcepts: subChs.slice(0, 4).map((sc) => `${sc.short}: ${sc.tagline}`),
        signs: g.compareTable ? g.compareTable.rows.slice(0, 4).map((r) => `${r[0]} — ${r[1]}`) : [],
        thresholds: g.setupTable ? g.setupTable.rows.slice(0, 4).map((r) => `${r[0]}: ${r[2]}`) : [],
        criteria: [g.keyConcept],
        pearls: [g.pearl],
        examPoints: hyPoints
      };

      const sections = [
        {
          h: "1. Why & When It Is Done (Clinical Indications)",
          b: g.whenToDo,
          callout: { type: "key-concept", title: "🔑 Core Principle", text: g.keyConcept }
        },
        {
          h: "2. Equipment, Probe Choice & Machine Setup",
          b: "Use the probe, preset, and orientation settings below before placing the transducer on the patient:",
          table: g.setupTable
        },
        {
          h: "3. How It Is Done: Step-by-Step Bedside Technique",
          b: g.howToSteps,
          callout: { type: "pearl", title: "💡 Bedside Pearl", text: g.pearl }
        },
        {
          h: "4. Normal vs. Abnormal Findings & Key Diagnostic Criteria",
          b: "Compare normal sonoanatomy against high-yield bedside abnormalities using the reference table below:",
          table: g.compareTable
        },
        {
          h: "5. Core Sub-Topics Covered in This Module",
          b: subtopicBullets
        },
        {
          h: "6. Real Clinical Ultrasound Images & Reference Diagrams",
          b: "Study the real CC-licensed bedside ultrasound images/cines and schematic diagrams below. Click 'Show Anatomical Labels & Significance' on any image to inspect landmarks.",
          pocusMedia: g.media,
          pocusDiagrams: g.diagrams
        },
        {
          h: "7. Step-by-Step Video Demonstrations",
          b: "Watch these verified bedside ultrasound walkthroughs demonstrating probe handling, image acquisition, and interpretation:",
          pocusVideoGroup: g.videoGroup
        },
        {
          h: "8. Common Pitfalls, Limitations & Clinical Vignette",
          b: hyPoints,
          callout: { type: "pitfall", title: "⚠️ Pitfall & Safety Warning", text: g.pitfall },
          example: g.example
        },
        {
          h: "9. Chapter Self-Assessment (MCQs)",
          b: "Test your bedside scanning judgment and image interpretation with these clinical MCQs:",
          pocusMcqs: mcqs
        }
      ];

      return {
        id: g.id,
        cat: "cc_pocus",
        isPocus: true,
        moduleId: g.modId,
        moduleNum: g.num,
        chapterNum: g.num,
        name: g.name,
        short: g.short,
        tagline: g.tagline,
        aliases: subChs.flatMap((sc) => sc.aliases || []),
        tags: ["POCUS", "Critical Care Ultrasound", g.short],
        source: refs[0] || "SCCM / ISCCM / ASE / POCUS 101",
        lastReviewed: "2026-12-31",
        status: "published",
        interactiveTool: g.interactiveTool,
        quickReview: qr,
        sections,
        references: refs
      };
    });
  }

  const CHAPTERS = buildTenChapters();
  const CHAPTER_MAP = new Map(CHAPTERS.map((c) => [c.id, c]));

  // Register idempotently into window.KN_STUDY.topics (preserves all existing topics & drugs!)
  function registerIntoStudyData() {
    if (!root.KN_STUDY || !Array.isArray(root.KN_STUDY.topics)) return false;
    const existingIds = new Set(root.KN_STUDY.topics.map((t) => t && t.id));
    let added = 0;
    if (Array.isArray(root.KN_STUDY.categories) && !root.KN_STUDY.categories.some((c) => c && c.id === "cc_pocus")) {
      root.KN_STUDY.categories.unshift({
        id: "cc_pocus",
        label: "Critical Care Ultrasound",
        icon: "📡",
        desc: "10 comprehensive bedside ultrasound chapters — from physics & probe basics to Lung, Echo, IVC, VExUS, Abdomen, Diaphragm, Vascular & ICU Protocols"
      });
    }
    CHAPTERS.forEach((ch) => {
      if (!existingIds.has(ch.id)) {
        root.KN_STUDY.topics.push(ch);
        existingIds.add(ch.id);
        added++;
      }
    });
    if (added > 0 && typeof root.dispatchEvent === "function") {
      try {
        root.dispatchEvent(new CustomEvent("kn:pocus-academy-ready", { detail: { modules: MODULES.length, chapters: CHAPTERS.length, added } }));
      } catch (_) {}
    }
    return true;
  }

  // ==========================================================================
  // PURE VALIDATED CALCULATION ENGINES (Unit-tested in tests/pocus_academy_tests.py)
  // ==========================================================================

  /**
   * Exact original Beaubien-Souligny et al. (2020) VExUS-C Grading Algorithm.
   * Inputs:
   *   ivcGe2: boolean (true if IVC >= 2.0 cm)
   *   hv: "normal" | "mild" | "severe"   (S>D | S<D | S-wave reversal)
   *   pv: "normal" | "mild" | "severe"   (PPF <30% | 30-49% | >=50%)
   *   irv: "normal" | "mild" | "severe"  (Continuous | Biphasic | Monophasic)
   */
  function computeVExUS({ ivcGe2, hv, pv, irv }) {
    const valid = new Set(["normal", "mild", "severe"]);
    if (!valid.has(hv) || !valid.has(pv) || !valid.has(irv)) {
      return { error: "Invalid Doppler severity selection." };
    }
    const labels = {
      hv: { normal: "Normal (S > D)", mild: "Mildly abnormal (S < D blunting)", severe: "Severely abnormal (S-wave reversal)" },
      pv: { normal: "Normal (PPF < 30%)", mild: "Mildly abnormal (PPF 30–49%)", severe: "Severely abnormal (PPF ≥ 50%)" },
      irv: { normal: "Normal (Continuous)", mild: "Mildly abnormal (Biphasic S+D)", severe: "Severely abnormal (Monophasic D-only)" }
    };
    const severeList = [];
    const mildList = [];
    if (hv === "severe") severeList.push("Hepatic Vein (S-wave reversal)");
    else if (hv === "mild") mildList.push("Hepatic Vein (S < D)");
    if (pv === "severe") severeList.push("Portal Vein (PPF ≥ 50%)");
    else if (pv === "mild") mildList.push("Portal Vein (PPF 30–49%)");
    if (irv === "severe") severeList.push("Intrarenal Vein (Monophasic)");
    else if (irv === "mild") mildList.push("Intrarenal Vein (Biphasic)");

    const severeCount = severeList.length;
    const mildCount = mildList.length;

    // Formal Gate: IVC < 2.0 cm => ALWAYS Grade 0 (original Beaubien-Souligny 2020 algorithm)
    if (!ivcGe2) {
      const hasIsolated = severeCount > 0 || mildCount > 0;
      return {
        grade: 0,
        severity: "No Significant Congestion (Grade 0)",
        severeCount,
        mildCount,
        severeList,
        mildList,
        isolatedWarning: hasIsolated
          ? `Note: Formal VExUS grade is 0 because IVC is < 2.0 cm (original validated gate). However, you entered isolated abnormal individual Doppler finding(s): ${[...severeList, ...mildList].join(", ")}. Document these separately and evaluate confounders (e.g., cirrhosis/AV fistula for PV, severe TR/AF for HV, CKD/obstruction for IRV, or intra-abdominal hypertension compressing IVC).`
          : null,
        explanation: "Per Beaubien-Souligny et al. (2020), an IVC diameter < 2.0 cm stops the formal grading algorithm at Grade 0 (no significant systemic venous congestion).",
        clinicalNote: "Consider left-sided congestion (Lung Ultrasound B-lines, E/e') separately — VExUS Grade 0 does NOT rule out cardiogenic pulmonary oedema.",
        breakdown: { hv: labels.hv[hv], pv: labels.pv[pv], irv: labels.irv[irv] }
      };
    }

    let grade = 1;
    let severity = "Mild Congestion (Grade 1)";
    let explanation = "";
    let clinicalNote = "";

    if (severeCount === 0) {
      grade = 1;
      severity = "Mild Congestion (Grade 1)";
      explanation = mildCount > 0
        ? `IVC ≥ 2.0 cm with ${mildCount} mildly abnormal pattern(s) and 0 severely abnormal patterns. Per the original 2020 framework, mild abnormalities do NOT combine to create Grade 2 or 3 — formal score remains Grade 1.`
        : "IVC ≥ 2.0 cm with normal hepatic, portal, and intrarenal venous Doppler patterns → formal VExUS Grade 1 (mild).";
      clinicalNote = "A dilated IVC with normal/mild Dopplers may reflect well-compensated elevated CVP, chronic athletic adaptation, or mild congestion. Integrate with FoCUS & LUS.";
    } else if (severeCount === 1) {
      grade = 2;
      severity = "Moderate Congestion (Grade 2)";
      explanation = `IVC ≥ 2.0 cm with EXACTLY 1 severely abnormal venous pattern: ${severeList[0]}.`;
      clinicalNote = "Moderate systemic venous congestion warrants caution with additional fluid boluses (evaluate fluid tolerance!). First identify the underlying cause (RV failure, TR, tamponade, PEEP, volume overload) before considering de-resuscitation.";
    } else {
      grade = 3;
      severity = "Severe Congestion (Grade 3)";
      explanation = `IVC ≥ 2.0 cm with ${severeCount} severely abnormal venous patterns: ${severeList.join(" + ")}.`;
      clinicalNote = "Severe systemic venous congestion is associated with markedly higher risk of congestive AKI (e.g., HR 3.69 in cardiac surgery derivation cohort, Beaubien-Souligny 2020). Rule out obstructive shock/tamponade/massive PE/severe TR before initiating diuretics or ultrafiltration; monitor serial PV PPF/VExUS.";
    }

    return {
      grade,
      severity,
      severeCount,
      mildCount,
      severeList,
      mildList,
      isolatedWarning: null,
      explanation,
      clinicalNote,
      breakdown: { hv: labels.hv[hv], pv: labels.pv[pv], irv: labels.irv[irv] }
    };
  }

  function calcPPF(vmax, vmin) {
    const mx = Number(vmax);
    const mn = Number(vmin);
    if (!Number.isFinite(mx) || !Number.isFinite(mn) || mx <= 0) {
      return { error: "Vmax must be a positive number (> 0 cm/s)." };
    }
    if (mn > mx) {
      return { error: "Vmin cannot exceed Vmax." };
    }
    const ppf = ((mx - mn) / mx) * 100;
    let grade = "normal";
    let label = "Normal (< 30% — continuous hepatopetal flow)";
    if (ppf >= 50) {
      grade = "severe";
      label = mn < 0 ? "Severely Abnormal (≥ 50%, flow reverses below baseline!)" : "Severely Abnormal (≥ 50% pulsatile)";
    } else if (ppf >= 30) {
      grade = "mild";
      label = "Mildly Abnormal (30–49% pulsatile)";
    }
    return { ppf: Number(ppf.toFixed(1)), grade, label };
  }

  function calcDTF(tdi, tde) {
    const i = Number(tdi);
    const e = Number(tde);
    if (!Number.isFinite(i) || !Number.isFinite(e) || e <= 0 || i <= 0) {
      return { error: "Tdi and Tde must both be positive values (mm)." };
    }
    if (i < e) {
      return { error: "End-inspiratory thickness (Tdi) is usually ≥ end-expiratory thickness (Tde). Re-check measurements (or suspect paradoxical thinning)." };
    }
    const dtf = ((i - e) / e) * 100;
    let interp = "Reduced thickening (< 20%) — suggests diaphragmatic dysfunction / weaning failure risk (integrate with RSBI, LUS & FoCUS).";
    if (dtf >= 30) interp = "Preserved / robust thickening (≥ 30%) — reassuring diaphragmatic contractility.";
    else if (dtf >= 20) interp = "Borderline / moderate thickening (20–29%) — interpret carefully alongside clinical work of breathing & ventilator assist level.";
    return { dtf: Number(dtf.toFixed(1)), interp };
  }

  function calcLVOT(lvotD, vti, hr) {
    const d = Number(lvotD);
    const v = Number(vti);
    const h = hr === "" || hr == null ? null : Number(hr);
    if (!Number.isFinite(d) || d <= 0.8 || d >= 4.0) {
      return { error: "Enter a physiologically valid LVOT diameter between 0.8 and 4.0 cm (typical adult 1.8–2.2 cm)." };
    }
    if (!Number.isFinite(v) || v <= 0 || v > 60) {
      return { error: "Enter a valid LVOT VTI between 0.1 and 60 cm (normal adult 18–22 cm)." };
    }
    const csa = Math.PI * Math.pow(d / 2, 2);
    const sv = csa * v;
    const out = { csa: Number(csa.toFixed(2)), sv: Number(sv.toFixed(1)), co: null };
    if (h !== null && Number.isFinite(h) && h >= 20 && h <= 250) {
      out.co = Number(((sv * h) / 1000).toFixed(2));
    }
    out.vtiNote = v < 14 ? "Low forward flow (VTI < 14 cm — evaluate cardiogenic, hypovolemic, or obstructive shock)."
      : v > 24 ? "Hyperdynamic flow (VTI > 24 cm — consider sepsis/vasoplegia, anemia, high-output state, or severe AR)."
      : "Normal-range LVOT VTI (18–22 cm typical).";
    return out;
  }

  function calcIVC(dmax, dmin, mode) {
    const mx = Number(dmax);
    const mn = Number(dmin);
    if (!Number.isFinite(mx) || !Number.isFinite(mn) || mx <= 0 || mn <= 0) {
      return { error: "Dmax and Dmin must both be positive numbers (cm)." };
    }
    if (mn > mx) {
      return { error: "Dmin cannot exceed Dmax." };
    }
    if (mode === "cmv") {
      const di = ((mx - mn) / mn) * 100;
      const feissel = ((mx - mn) / ((mx + mn) / 2)) * 100;
      return {
        mode: "cmv",
        primaryLabel: "Barbier Distensibility Index (DI)",
        primaryVal: Number(di.toFixed(1)),
        secondaryLabel: "Feissel ΔIVC (mean denominator)",
        secondaryVal: Number(feissel.toFixed(1)),
        interp: di > 18
          ? "DI > 18% (and Feissel ΔIVC > 12%) suggests potential fluid responsiveness ONLY IF passive CMV, Vt ≥ 8 mL/kg, sinus rhythm, normal IAP, and no RV failure."
          : "DI ≤ 18% — does NOT exclude fluid responsiveness if patient is on low Vt (6 mL/kg ARDS), spontaneous triggered breaths, or high PEEP; pivot to PLR + ΔVTI."
      };
    }
    const ci = ((mx - mn) / mx) * 100;
    let rap = "8 mmHg (range 5–10 mmHg — indeterminate)";
    if (mx <= 2.1 && ci > 50) rap = "3 mmHg (range 0–5 mmHg)";
    else if (mx > 2.1 && ci < 50) rap = "15 mmHg (range 10–20 mmHg)";
    return {
      mode: "spont",
      primaryLabel: "Collapsibility Index (CI)",
      primaryVal: Number(ci.toFixed(1)),
      rapEstimate: rap,
      vexusGate: mx >= 2.0 ? "IVC ≥ 2.0 cm → Unlocks VExUS Step 2 (HV, PV, IRV Dopplers)" : "IVC < 2.0 cm → Formal VExUS Grade 0",
      interp: "Spontaneous IVC CI has poor standalone accuracy for predicting fluid responsiveness (especially in tachypnea/dyspnea). Combine with PLR + ΔVTI and clinical context."
    };
  }

  // Image Interpretation Quiz Bank (uses verified local CC-licensed media & original SVGs)
  const IMAGE_QUIZ = [
    {
      id: "iq1",
      title: "Anterior Chest Lung Ultrasound Clip",
      mediaKey: "lung_ptx_s1",
      svgKey: null,
      question: "This anterior thoracic ultrasound clip shows intermittent reappearance of shimmering lung sliding next to a static pleural interface. What is this pathognomonic sign?",
      opts: ["Quad sign (pleural effusion)", "Lung point (pneumothorax)", "Shred sign (consolidation)", "Seashore sign (normal lung)"],
      ans: 1,
      exp: "The alternating transition zone between absent sliding/barcode and re-apposing lung sliding is the Lung Point — nearly 100% specific for pneumothorax (Volpicelli et al., CC BY 2.0)."
    },
    {
      id: "iq2",
      title: "Posterolateral Thoracic Scan (PLAPS)",
      mediaKey: "lung_effusion",
      svgKey: null,
      question: "Which finding is demonstrated in this supradiaphragmatic view above the liver/diaphragm?",
      opts: ["Normal mirror-image artifact", "Anechoic pleural effusion", "Subcutaneous emphysema E-lines", "Pericardial tamponade"],
      ans: 1,
      exp: "Simple anechoic fluid sits above the diaphragm at the PLAPS point. Confirm positive Spine Sign and M-mode Sinusoid Sign before thoracentesis (Harstonraven, CC BY-SA 4.0)."
    },
    {
      id: "iq3",
      title: "Subcostal Cardiac Window",
      mediaKey: "tamponade_cine",
      svgKey: null,
      question: "An unstable hypotensive patient displays this circumferential pericardial fluid collection. Which chamber-collapse timing is MOST SPECIFIC for tamponade physiology?",
      opts: ["LA systolic collapse", "RV free-wall diastolic collapse", "LV systolic collapse", "RA diastolic collapse"],
      ans: 1,
      exp: "RA systolic collapse is earliest/sensitive, while RV free-wall collapse during DIASTOLE (confirmed with M-mode against MV opening) is highly specific for tamponade (Pizzuti et al., CC BY 2.0)."
    },
    {
      id: "iq4",
      title: "Renal Ultrasound (Acute Kidney Injury)",
      mediaKey: "renal_hydro_upj",
      svgKey: null,
      question: "In a septic patient with AKI and rising creatinine, this renal ultrasound reveals branching anechoic dilatation of the renal pelvis and calyces. What is your immediate next clinical consideration?",
      opts: ["Diagnose VExUS Grade 3 and start furosemide", "Evaluate for obstructive uropathy (hydronephrosis) and urgent decompression", "Start high-dose norepinephrine", "Normal renal sinus fat"],
      ans: 1,
      exp: "Anechoic branching pelvicalyceal dilatation indicates obstructive hydronephrosis. Always exclude obstruction in B-mode BEFORE performing intrarenal Doppler or prescribing diuretics (Hansen & Nielsen, CC BY 4.0)."
    },
    {
      id: "iq5",
      title: "Intravenous Congestion Waveform (Panel 3)",
      mediaKey: null,
      svgKey: "vexus-hv-doppler",
      question: "In the right-hand hepatic vein PW-Doppler panel, the S-wave flips ABOVE the baseline (toward the liver). How is this graded inside VExUS?",
      opts: ["Normal", "Mildly abnormal", "Severely abnormal (check severe TR confounder!)", "Uninterpretable artifact"],
      ans: 2,
      exp: "Systolic flow reversal (S-wave above baseline on ECG-gated PW Doppler) is a SEVERELY abnormal hepatic vein pattern in VExUS. Always check for severe tricuspid regurgitation (TR) as a confounder!"
    },
    {
      id: "iq6",
      title: "Abdominal Free Fluid Window",
      mediaKey: "abdominal_free_fluid",
      svgKey: null,
      question: "This abdominal ultrasound demonstrates free anechoic fluid surrounding floating bowel loops. Before performing paracentesis, what Doppler check improves safety?",
      opts: ["CW Doppler of mitral valve", "Linear Colour Doppler along abdominal wall entry tract for inferior epigastric artery/varices", "Portal vein PPF", "Carotid Doppler"],
      ans: 1,
      exp: "Scanning the chosen puncture site with linear Colour Doppler prevents catastrophic laceration of the inferior epigastric artery or abdominal wall varices (Nevit Dilmen, CC BY-SA 3.0)."
    }
  ];

  // 8-Scenario Clinical Case Simulator (non-prescriptive physiological reasoning)
  const CASES = [
    {
      id: "cs1", tag: "Septic Shock", title: "1. Hyperdynamic Septic Shock with Rising Lactate",
      stem: "64M, urosepsis, MAP 58 mmHg on norepinephrine 0.2 mcg/kg/min, lactate 4.8 mmol/L, HR 118/min.",
      findings: "PLAX: hyperdynamic LV, no effusion. A5C: LVOT VTI 19 cm, no SAM. LUS: bilateral A-profile. IVC: 1.4 cm (CI 55%). Renal: moderate hydronephrosis right kidney! PLR ΔVTI = +15%.",
      question: "Which integrated consideration is MOST appropriate?",
      opts: [
        "Assume fluid intolerance and start furosemide",
        "Address urgent source control (obstructive pyonephrosis decompression), continue norepinephrine, and consider cautious fluid bolus with reassessment (responsive + tolerant)",
        "Add dobutamine immediately for hyperdynamic LV",
        "Ignore right kidney hydronephrosis until day 3"
      ],
      ans: 1,
      exp: "Integrated POCUS reveals BOTH obstructive infectious source (pyonephrosis requiring urgent decompression) AND preserved fluid tolerance (A-profile, IVC <2 cm) with positive PLR (+15%). Reassess VTI/LUS after any small bolus."
    },
    {
      id: "cs2", tag: "Cardiogenic Shock", title: "2. Acute Anterior MI & Shock",
      stem: "58M, chest pain 6 hours, BP 78/50 mmHg, SpO2 88%, cool mottled extremities.",
      findings: "PLAX/PSAX: severely reduced LV EF (~20%), anterior wall akinesia. A5C: LVOT VTI 9.5 cm. LUS: diffuse symmetric B-lines with smooth pleura. IVC: 2.5 cm fixed. VExUS: Grade 3.",
      question: "What is the safest immediate assessment/direction?",
      opts: [
        "Give 2 L crystalloid bolus rapidly",
        "Cardiogenic shock (low VTI, severe LV failure) with BOTH left-sided (B-lines) and right-sided (VExUS 3) intolerance — avoid excess fluids, screen Colour Doppler for acute MR/VSD, urgent revascularization/inotrope-MCS evaluation",
        "Diagnose pure distributive septic shock",
        "Administer beta-blocker bolus"
      ],
      ans: 1,
      exp: "LVOT VTI <10 cm with severely reduced EF, diffuse B-lines, and VExUS 3 points to profound cardiogenic shock with dual-sided fluid intolerance. Always run Colour Doppler to exclude acute mechanical complications (MR/VSD)."
    },
    {
      id: "cs3", tag: "RV Failure / PE", title: "3. Post-Op Hypotension & Acute Hypoxemia",
      stem: "46F, day 5 post-orthopaedic surgery, sudden SpO2 84%, BP 82/48 mmHg, tachycardia 126/min.",
      findings: "A4C: RV:LV = 1.2, thin RV wall (3.5 mm), McConnell sign. PSAX: systolic D-sign. LUS: bilateral A-profile + sliding. Lower extremity CUS: non-compressible right common femoral vein!",
      question: "Which intervention could cause catastrophic deterioration here?",
      opts: [
        "Initiating systemic anticoagulation / evaluating thrombolysis for massive PE",
        "Administering aggressive repeated IV crystalloid boluses (e.g., 2–3 L)",
        "Supporting MAP with norepinephrine to preserve RV coronary perfusion",
        "Escalating promptly for PE team review"
      ],
      ans: 1,
      exp: "Acute cor pulmonale (thin dilated RV + systolic D-sign + DVT) creates perilous ventricular interdependence: aggressive fluids over-distend the RV, flatten the septum further into the LV, and can trigger cardiovascular collapse!"
    },
    {
      id: "cs4", tag: "ARDS", title: "4. Severe ARDS on Mechanical Ventilation",
      stem: "52M, pancreatitis-induced ARDS, Vt 6 mL/kg, PEEP 14 cmH2O, ΔP 14 cmH2O, P/F 110.",
      findings: "LUS 12-zone: heterogeneous patchy B-lines with spared A-line islands, irregular fragmented pleura, bilateral posterior consolidations (LUS score 24). FoCUS: mild RV dilation, normal LV.",
      question: "How should serial PEEP adjustments be evaluated safely?",
      opts: [
        "Increase PEEP solely until all A-lines reappear",
        "Pair serial LUS re-aeration scoring with driving pressure, plateau pressure, compliance & RV echo (because LUS cannot detect overdistension!)",
        "Stop checking driving pressure since LUS score replaces mechanics",
        "Diagnose pure cardiogenic pulmonary oedema from B-lines alone"
      ],
      ans: 1,
      exp: "Hyperinflated alveoli still generate A-lines! Combine LUS re-aeration with respiratory mechanics (ΔP <15 cmH2O) and RV echo (avoiding acute cor pulmonale from excessive PEEP)."
    },
    {
      id: "cs5", tag: "Pulmonary Oedema", title: "5. Flash Pulmonary Oedema with VExUS 0",
      stem: "72F, sudden severe dyspnoea, BP 190/105 mmHg, SpO2 85%.",
      findings: "LUS: symmetric diffuse coalescent B-lines bilaterally, smooth thin pleura. Echo: severe eccentric MR, E/e' 19. IVC: 1.5 cm (CI 52%). Formal VExUS Grade: 0.",
      question: "How do you explain VExUS Grade 0 alongside severe pulmonary oedema?",
      opts: [
        "The B-lines must be a machine artifact",
        "VExUS measures RIGHT-sided systemic venous congestion and does NOT capture isolated acute LEFT-sided pulmonary venous congestion — treat using clinical + LUS + Echo context!",
        "The patient is dehydrated and needs 2 L saline",
        "Repeat VExUS with a linear probe"
      ],
      ans: 1,
      exp: "Acute left-heart failure/MR raises LA and pulmonary capillary pressure rapidly before right-sided IVC plethora develops. Always pair VExUS with LUS (B-lines) and Echo (E/e')!"
    },
    {
      id: "cs6", tag: "AKI & Congestion", title: "6. Cardiorenal Syndrome & Rising Creatinine",
      stem: "68M, day 3 post-CABG, positive fluid balance +4.5 L, Cr rose 1.1 → 2.6 mg/dL, MAP 72 mmHg, CVP 19 mmHg.",
      findings: "IVC 2.4 cm. HV: S-wave reversal (ECG-confirmed). PV: Vmax 24, Vmin 6 cm/s (PPF 75%). IRV: monophasic diastole-only. Echo: no tamponade, stable EF 40%.",
      question: "What is the formal VExUS grade and core physiological driver?",
      opts: [
        "VExUS Grade 1 — administer IV fluid challenge for rising creatinine",
        "VExUS Grade 3 (3 severely abnormal patterns) — severe venous congestion reducing renal perfusion gradient (MAP − CVP); evaluate de-resuscitation strategy with serial PPF/VExUS tracking",
        "VExUS Grade 2 — ignore hepatic vein",
        "VExUS Grade 0 — stop monitoring"
      ],
      ans: 1,
      exp: "IVC ≥2.0 cm + HV S-rev + PV PPF 75% (≥50%) + IRV monophasic = VExUS Grade 3. After excluding tamponade/obstructive causes, decongesting renal venous pressure can actually restore transrenal perfusion!"
    },
    {
      id: "cs7", tag: "Fluid Overload / SAM", title: "7. Deteriorating 'Septic Shock' on Epinephrine",
      stem: "70F, severe LVH, worsening hypotension (MAP 54) after adding high-dose epinephrine for suspected sepsis.",
      findings: "A5C/A3C: small hyperdynamic LV, systolic anterior motion (SAM) of anterior mitral leaflet, Colour aliasing across LVOT, late-peaking dagger-shaped CW jet (4.5 m/s ≈ 81 mmHg gradient!).",
      question: "Which bedside consideration is MOST critical?",
      opts: [
        "Double the epinephrine infusion immediately",
        "Recognize dynamic LVOT obstruction worsened by beta-agonists — de-escalate inotropes, support preload cautiously, and consider pure vasoconstrictor (e.g., vasopressin/phenylephrine) & heart-rate control",
        "Give high-dose furosemide",
        "Ignore CW jet shape"
      ],
      ans: 1,
      exp: "Hyperdynamic LV + SAM + dagger-shaped CW jet = severe dynamic LVOT obstruction. Beta-agonists and hypovolemia worsen obstruction; stopping inotropes and supporting afterload/preload can be lifesaving."
    },
    {
      id: "cs8", tag: "Vascular Access", title: "8. Pre-Procedural Central Line Mapping",
      stem: "55M, ESRD needing urgent dialysis catheter in right groin. Pre-scan with linear probe.",
      findings: "Right common femoral vein is non-compressible with echogenic intraluminal material. Right IJV is patent, compressible, lateral to carotid. Left CFV is fully compressible.",
      question: "What is the safest next step?",
      opts: [
        "Cannulate right CFV rapidly anyway",
        "Do NOT cannulate the thrombosed right CFV — select an alternative patent site (left CFV or right IJV per clinical priority) using real-time ultrasound guidance",
        "Use landmark technique blind",
        "Apply Colour Doppler until it looks blue and proceed"
      ],
      ans: 1,
      exp: "Non-compressibility proves DVT/thrombosis. Pre-procedural mapping (PERSEUS/ESA 2020) prevents embolization, access failure, and vessel injury — redirect immediately to a patent site."
    }
  ];

  // ==========================================================================
  // PROGRESS HELPERS (Synced natively with KnockoutNotes Study Mode!)
  // ==========================================================================
  function getProgressMap() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
      if (raw && typeof raw === "object") return raw;
    } catch (_) {}
    return { mastered: {}, revision: {} };
  }

  function isChapterMastered(id) {
    const p = getProgressMap();
    return !!(p.mastered && p.mastered[id]);
  }

  function getLastChapterId() {
    try { return localStorage.getItem(LAST_CHAPTER_KEY) || ""; } catch (_) { return ""; }
  }

  function recordLastChapter(id) {
    if (!CHAPTER_MAP.has(id)) return;
    try { localStorage.setItem(LAST_CHAPTER_KEY, id); } catch (_) {}
  }

  function getModuleProgress(mod) {
    const total = mod.chapterIds.length;
    const done = mod.chapterIds.filter((id) => isChapterMastered(id)).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function getOverallProgress() {
    const total = CHAPTERS.length;
    const done = CHAPTERS.filter((c) => isChapterMastered(c.id)).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  // ==========================================================================
  // REUSABLE UI RENDERERS
  // ==========================================================================
  function renderMediaGalleryHTML(mediaKeys, diagramKeys) {
    const M = root.KN_POCUS_MEDIA;
    if (!M) return "";
    const cards = [];
    (mediaKeys || []).forEach((k) => {
      const item = M.getLocal(k);
      if (!item) return;
      const stage = item.type === "video"
        ? `<video src="${esc(item.src)}" controls loop muted playsinline preload="metadata" aria-label="${esc(item.title)}"></video>`
        : `<img src="${esc(item.src)}" alt="${esc(item.title)}" loading="lazy">`;
      const hasAnnot = (Array.isArray(item.annotations) && item.annotations.length > 0) || item.significance;
      const annotId = `pocus-annot-${esc(k)}-${Math.random().toString(36).slice(2, 7)}`;
      cards.push(`
        <figure class="pocus-media-card">
          <div class="pocus-media-stage">
            <span class="pocus-media-type-tag">CLINICAL ULTRASOUND</span>
            ${stage}
          </div>
          <figcaption class="pocus-media-cap">
            <strong>${esc(item.title)}</strong>
            <span>${esc(item.caption)}</span>
            ${hasAnnot ? `
              <button type="button" class="pocus-annot-toggle" aria-expanded="false" aria-controls="${annotId}">
                🏷️ Show Anatomical Labels &amp; Significance
              </button>
              <div class="pocus-annot-box" id="${annotId}" hidden>
                ${Array.isArray(item.annotations) && item.annotations.length ? `
                  <ul>${item.annotations.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
                ` : ""}
                ${item.significance ? `<p class="pocus-annot-sig"><strong>Clinical Significance:</strong> ${esc(item.significance)}</p>` : ""}
              </div>
            ` : ""}
            <span class="pocus-media-attr">${esc(item.attribution || `Source: ${item.source} • License: ${item.license}`)}</span>
          </figcaption>
        </figure>
      `);
    });
    (diagramKeys || []).forEach((k) => {
      const svg = M.getSVG(k);
      if (!svg) return;
      cards.push(`
        <figure class="pocus-media-card">
          <div class="pocus-media-stage">
            <span class="pocus-media-type-tag is-schematic">SCHEMATIC ILLUSTRATION</span>
            ${svg}
          </div>
          <figcaption class="pocus-media-cap">
            <strong>Annotated Sonoanatomy &amp; Waveform Diagram</strong>
            <span>Schematic teaching illustration showing probe/beam orientation, key anatomical landmarks, and Doppler waveform morphology.</span>
            <span class="pocus-media-attr">Original vector diagram • KnockoutNotes POCUS Academy (CC BY-SA 4.0)</span>
          </figcaption>
        </figure>
      `);
    });
    if (!cards.length) return "";
    return `<div class="pocus-media-grid">${cards.join("")}</div>`;
  }

  function renderVideoLinksHTML(groupKey) {
    const M = root.KN_POCUS_MEDIA;
    const links = M ? M.getVideos(groupKey) : [];
    if (!links.length) return "";
    return `
      <div class="pocus-video-grid">
        ${links.map((v) => `
          <article class="pocus-video-embed-card">
            <div class="pocus-video-frame-wrap">
              <iframe
                src="https://www.youtube-nocookie.com/embed/${esc(v.ytId)}?rel=0"
                title="${esc(v.title)}"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen></iframe>
            </div>
            <div class="pocus-video-meta">
              <div class="pocus-video-meta-top">
                <span class="pocus-video-publisher">${esc(v.publisher || v.provider || "Medical Education")}</span>
                ${v.duration ? `<span class="pocus-video-dur">${esc(v.duration)}</span>` : ""}
              </div>
              <h4 class="pocus-video-title">${esc(v.title)}</h4>
              ${v.desc || v.note ? `<p class="pocus-video-desc">${esc(v.desc || v.note)}</p>` : ""}
              <div class="pocus-video-foot">
                ${v.objective ? `<span class="pocus-video-obj">🎯 ${esc(v.objective)}</span>` : "<span></span>"}
                <a class="pocus-video-ext" href="https://www.youtube.com/watch?v=${esc(v.ytId)}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
              </div>
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderMcqBlockHTML(mcqs, prefix) {
    if (!Array.isArray(mcqs) || !mcqs.length) return "";
    return mcqs.map((m, qi) => `
      <div class="pocus-mcq-item" data-pocus-mcq="${esc(prefix)}-${qi}" data-ans="${m.ans}">
        <p class="pocus-mcq-q">${esc(m.q)}</p>
        <div class="pocus-mcq-opts">
          ${m.opts.map((opt, oi) => `<button type="button" class="pocus-mcq-opt" data-pocus-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`).join("")}
        </div>
        <div class="pocus-mcq-exp" hidden><strong>Explanation:</strong> ${esc(m.exp)}</div>
      </div>
    `).join("");
  }

  function renderQuickReviewHTML(item) {
    const qr = item.quickReview || {};
    const rows = [
      { k: "Key Concepts", v: (qr.keyConcepts || []).join(" • ") },
      { k: "Diagnostic Signs", v: (qr.signs || []).join(" • ") },
      { k: "Thresholds / Formulas", v: (qr.thresholds || []).join(" • ") },
      { k: "Criteria / Guidelines", v: (qr.criteria || []).join(" • ") },
      { k: "Clinical Pearls", v: (qr.pearls || []).join(" • ") },
      { k: "High-Yield Exam Points", v: (qr.examPoints || []).join(" • ") }
    ].filter((r) => r.v);
    return `
      <div class="ron-card ron-notes-card" id="sec-quick-review">
        <div class="ron-card-header">
          <h3 class="ron-card-title" style="text-transform:uppercase; font-size:15px; letter-spacing:0.04em; color:var(--ron-accent); margin:0;">
            ⚡ Quick Review — ${esc(item.name)}
          </h3>
          <button type="button" class="kn-drug-mode-btn" data-kn-drug-mode="detailed">Switch to Full 18-Section Chapter →</button>
        </div>
        <div class="kn-quick-review-grid">
          ${rows.map((r) => `<div class="kn-qr-row"><div class="kn-qr-key">${esc(r.k)}</div><div class="kn-qr-val">${esc(r.v)}</div></div>`).join("")}
        </div>
        <div class="pocus-review-meta">
          <span class="pocus-pill-tag">Module ${String(item.moduleNum).padStart(2, "0")} • Ch ${item.chapterNum}</span>
          <span class="pocus-pill-tag">Last clinical review: ${esc(item.lastReviewed)}</span>
        </div>
      </div>
    `;
  }

  function renderVExUSTrainerHTML() {
    const initial = computeVExUS({ ivcGe2: true, hv: "mild", pv: "severe", irv: "mild" });
    return `
      <div class="pocus-tool-card" id="pocusVExUSTrainer">
        <h3 class="pocus-tool-title">🫀 Interactive VExUS Grading Trainer &amp; PPF Calculator</h3>
        <p class="pocus-tool-sub">Exact validated <strong>Beaubien-Souligny et al. (2020)</strong> VExUS-C grading framework. Select findings below or load a real ICU case preset.</p>
        <div class="pocus-preset-row">
          <button type="button" class="pocus-chip-btn" data-vexus-preset="grade0">Preset: Normal (Grade 0)</button>
          <button type="button" class="pocus-chip-btn" data-vexus-preset="grade0_trap">Preset: IVC &lt;2 cm + Severe PV Trap</button>
          <button type="button" class="pocus-chip-btn" data-vexus-preset="grade1_trap">Preset: 3 Mild Patterns (Grade 1!)</button>
          <button type="button" class="pocus-chip-btn" data-vexus-preset="grade3_aki">Preset: Post-CABG AKI (Grade 3)</button>
        </div>
        <div class="pocus-vexus-grid">
          <div class="pocus-field">
            <label for="vxIvc">1. IVC Diameter (Entry Gate)</label>
            <select id="vxIvc">
              <option value="lt2">&lt; 2.0 cm (stops at Grade 0)</option>
              <option value="ge2" selected>≥ 2.0 cm (plethoric — score Dopplers)</option>
            </select>
          </div>
          <div class="pocus-field">
            <label for="vxHv">2. Hepatic Vein Doppler (ECG-gated)</label>
            <select id="vxHv">
              <option value="normal">Normal (S &gt; D)</option>
              <option value="mild" selected>Mildly abnormal (S &lt; D blunting)</option>
              <option value="severe">Severely abnormal (S-wave reversal)</option>
            </select>
          </div>
          <div class="pocus-field">
            <label for="vxPv">3. Portal Vein Doppler (PPF)</label>
            <select id="vxPv">
              <option value="normal">Normal (PPF &lt; 30%)</option>
              <option value="mild">Mildly abnormal (PPF 30–49%)</option>
              <option value="severe" selected>Severely abnormal (PPF ≥ 50%)</option>
            </select>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px;">
              <input type="number" id="vxPvMax" placeholder="Vmax cm/s" step="0.5" value="26" aria-label="Portal vein Vmax">
              <input type="number" id="vxPvMin" placeholder="Vmin cm/s" step="0.5" value="10" aria-label="Portal vein Vmin">
            </div>
            <button type="button" class="pocus-chip-btn" id="vxCalcPpfBtn" style="margin-top:2px;">Compute PPF → Apply</button>
            <small id="vxPpfLive" style="font-size:11px;color:var(--ron-accent);font-weight:700;">PPF = 61.5% (Severe ≥50%)</small>
          </div>
          <div class="pocus-field">
            <label for="vxIrv">4. Intrarenal Venous Doppler</label>
            <select id="vxIrv">
              <option value="normal">Normal (Continuous)</option>
              <option value="mild" selected>Mildly abnormal (Biphasic S+D)</option>
              <option value="severe">Severely abnormal (Monophasic D-only)</option>
            </select>
          </div>
        </div>
        <div id="vxResultBox" class="pocus-vexus-result grade-${initial.grade}" aria-live="polite">
          ${formatVExUSResultHTML(initial)}
        </div>
        <div class="pocus-warning-note">
          <strong>Clinical Limitation:</strong> VExUS assesses <em>right-sided systemic venous congestion</em> and does NOT exclude left-sided cardiogenic pulmonary oedema. Do NOT prescribe diuretics automatically from a grade without ruling out obstructive shock (tamponade, massive PE), RV MI, severe TR, or cirrhosis/CKD confounders.
        </div>
      </div>
    `;
  }

  function formatVExUSResultHTML(r) {
    if (r.error) return `<strong style="color:#ef4444;">${esc(r.error)}</strong>`;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <span class="pocus-grade-badge">VExUS ${esc(r.severity)}</span>
        <span style="font-size:12px;font-weight:700;">Severe patterns: ${r.severeCount} / 3 • Mild patterns: ${r.mildCount} / 3</span>
      </div>
      <p style="margin:6px 0;font-size:13px;line-height:1.55;"><strong>Why this grade was assigned:</strong> ${esc(r.explanation)}</p>
      <p style="margin:6px 0;font-size:12.5px;line-height:1.5;"><strong>Clinical context:</strong> ${esc(r.clinicalNote)}</p>
      ${r.isolatedWarning ? `<div class="pocus-warning-note" style="margin-top:8px;">${esc(r.isolatedWarning)}</div>` : ""}
    `;
  }

  function renderCalculatorsHTML(activeCalc) {
    const mode = activeCalc || "ppf";
    return `
      <div class="pocus-tool-card" id="pocusCalcSuite">
        <h3 class="pocus-tool-title">🧮 Validated Critical Care Ultrasound Calculators</h3>
        <p class="pocus-tool-sub">Input validation, explicit units, and built-in clinical limitation warnings.</p>
        <div class="pocus-calc-tabs">
          <button type="button" class="pocus-vtab ${mode === "ppf" ? "is-active" : ""}" data-pcalc-tab="ppf">Portal Vein PPF</button>
          <button type="button" class="pocus-vtab ${mode === "dtf" ? "is-active" : ""}" data-pcalc-tab="dtf">Diaphragm DTF</button>
          <button type="button" class="pocus-vtab ${mode === "lvot" ? "is-active" : ""}" data-pcalc-tab="lvot">LVOT VTI / SV / CO</button>
          <button type="button" class="pocus-vtab ${mode === "ivc" ? "is-active" : ""}" data-pcalc-tab="ivc">IVC CI / DI</button>
        </div>
        <div id="pocusCalcBody">${renderCalcTabInner(mode)}</div>
      </div>
    `;
  }

  function renderCalcTabInner(mode) {
    if (mode === "dtf") {
      return `
        <div class="pocus-vexus-grid">
          <div class="pocus-field"><label for="pcTdi">End-Inspiratory Thickness Tdi (mm)</label><input id="pcTdi" type="number" step="0.1" value="3.0"></div>
          <div class="pocus-field"><label for="pcTde">End-Expiratory Thickness Tde (mm)</label><input id="pcTde" type="number" step="0.1" value="2.1"></div>
        </div>
        <button type="button" class="pocus-mod-btn" style="max-width:260px;margin-top:12px;" data-pcalc-run="dtf">Calculate DTF</button>
        <div id="pocusCalcOut" class="pocus-calc-out">Formula: <strong>DTF = (Tdi − Tde) / Tde × 100</strong> (EXODUS 2022). Click Calculate to evaluate.</div>
      `;
    }
    if (mode === "lvot") {
      return `
        <div class="pocus-vexus-grid">
          <div class="pocus-field"><label for="pcLvotD">LVOT Diameter (cm)</label><input id="pcLvotD" type="number" step="0.1" value="2.0"></div>
          <div class="pocus-field"><label for="pcVti">LVOT VTI (cm)</label><input id="pcVti" type="number" step="0.5" value="18.0"></div>
          <div class="pocus-field"><label for="pcHr">Heart Rate (bpm, optional)</label><input id="pcHr" type="number" step="1" value="80"></div>
        </div>
        <button type="button" class="pocus-mod-btn" style="max-width:260px;margin-top:12px;" data-pcalc-run="lvot">Calculate SV &amp; CO</button>
        <div id="pocusCalcOut" class="pocus-calc-out">Formula: <strong>SV = π × (LVOTd/2)² × VTI</strong> | <strong>CO = SV × HR / 1000</strong>. Warning: LVOTd errors are squared!</div>
      `;
    }
    if (mode === "ivc") {
      return `
        <div class="pocus-vexus-grid">
          <div class="pocus-field"><label for="pcIvcMode">Breathing Mode</label>
            <select id="pcIvcMode"><option value="spont">Spontaneous Breathing (CI)</option><option value="cmv">Passive Mechanical Ventilation (DI)</option></select>
          </div>
          <div class="pocus-field"><label for="pcDmax">IVC Dmax (cm)</label><input id="pcDmax" type="number" step="0.1" value="2.2"></div>
          <div class="pocus-field"><label for="pcDmin">IVC Dmin (cm)</label><input id="pcDmin" type="number" step="0.1" value="1.6"></div>
        </div>
        <button type="button" class="pocus-mod-btn" style="max-width:260px;margin-top:12px;" data-pcalc-run="ivc">Calculate Index</button>
        <div id="pocusCalcOut" class="pocus-calc-out"><strong>CI</strong> = (Dmax−Dmin)/Dmax × 100 | <strong>DI</strong> = (Dmax−Dmin)/Dmin × 100 | <strong>Feissel ΔIVC</strong> = (Dmax−Dmin)/Dmean × 100.</div>
      `;
    }
    return `
      <div class="pocus-vexus-grid">
        <div class="pocus-field"><label for="pcVmax">Portal Vein Vmax (cm/s)</label><input id="pcVmax" type="number" step="0.5" value="26"></div>
        <div class="pocus-field"><label for="pcVmin">Portal Vein Vmin (cm/s — negative if reversed)</label><input id="pcVmin" type="number" step="0.5" value="12"></div>
      </div>
      <button type="button" class="pocus-mod-btn" style="max-width:260px;margin-top:12px;" data-pcalc-run="ppf">Calculate PPF</button>
      <div id="pocusCalcOut" class="pocus-calc-out">Formula: <strong>PPF = (Vmax − Vmin) / Vmax × 100</strong>. Normal &lt;30% • Mild 30–49% • Severe ≥50%.</div>
    `;
  }

  function renderImageQuizHTML() {
    const M = root.KN_POCUS_MEDIA;
    return `
      <div class="pocus-tool-card" id="pocusImageQuiz">
        <h3 class="pocus-tool-title">🖼️ Ultrasound Image Interpretation Practice</h3>
        <p class="pocus-tool-sub">Practice identifying real CC-licensed bedside cines/images and annotated Doppler waveforms. Explanations reveal anatomical landmarks and attribution.</p>
        <div style="display:grid;gap:16px;">
          ${IMAGE_QUIZ.map((item) => {
            let mediaHTML = "";
            if (item.mediaKey && M && M.getLocal(item.mediaKey)) {
              const m = M.getLocal(item.mediaKey);
              mediaHTML = m.type === "video"
                ? `<div class="pocus-media-stage" style="max-height:260px;border-radius:12px;"><video src="${esc(m.src)}" controls loop muted playsinline preload="metadata"></video></div>`
                : `<div class="pocus-media-stage" style="max-height:260px;border-radius:12px;"><img src="${esc(m.src)}" alt="${esc(m.title)}" loading="lazy"></div>`;
            } else if (item.svgKey && M && M.getSVG(item.svgKey)) {
              mediaHTML = `<div class="pocus-media-stage" style="max-height:240px;border-radius:12px;">${M.getSVG(item.svgKey)}</div>`;
            }
            return `
              <div class="pocus-mcq-item" data-pocus-mcq="${esc(item.id)}" data-ans="${item.ans}">
                <strong style="display:block;font-size:12px;text-transform:uppercase;color:var(--ron-accent);margin-bottom:6px;">${esc(item.title)}</strong>
                ${mediaHTML}
                <p class="pocus-mcq-q" style="margin-top:10px;">${esc(item.question)}</p>
                <div class="pocus-mcq-opts">
                  ${item.opts.map((opt, oi) => `<button type="button" class="pocus-mcq-opt" data-pocus-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`).join("")}
                </div>
                <div class="pocus-mcq-exp" hidden><strong>Rationale:</strong> ${esc(item.exp)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  let _activeCaseId = CASES[0].id;
  function renderCaseSimulatorHTML() {
    const cur = CASES.find((c) => c.id === _activeCaseId) || CASES[0];
    return `
      <div class="pocus-tool-card" id="pocusCaseSimulator">
        <h3 class="pocus-tool-title">🩺 Critical Care POCUS Clinical Case Simulator</h3>
        <p class="pocus-tool-sub">Select an ICU scenario, integrate clinical history with ultrasound findings, and choose the safest next consideration (ultrasound informs reasoning — never replaces clinical judgment).</p>
        <div class="pocus-case-grid" style="margin-bottom:16px;">
          ${CASES.map((c) => `
            <button type="button" class="pocus-case-btn ${c.id === cur.id ? "is-active" : ""}" data-pcase-id="${esc(c.id)}">
              <span class="pocus-pill-tag">${esc(c.tag)}</span>
              <strong style="display:block;font-size:13px;margin-top:5px;">${esc(c.title)}</strong>
            </button>
          `).join("")}
        </div>
        <div class="pocus-mcq-item" data-pocus-mcq="sim-${esc(cur.id)}" data-ans="${cur.ans}">
          <p style="margin:0 0 6px;font-size:13px;"><strong>Clinical Presentation:</strong> ${esc(cur.stem)}</p>
          <p style="margin:0 0 10px;font-size:13px;color:var(--ron-accent);"><strong>Bedside POCUS Findings:</strong> ${esc(cur.findings)}</p>
          <p class="pocus-mcq-q">${esc(cur.question)}</p>
          <div class="pocus-mcq-opts">
            ${cur.opts.map((opt, oi) => `<button type="button" class="pocus-mcq-opt" data-pocus-opt="${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`).join("")}
          </div>
          <div class="pocus-mcq-exp" hidden><strong>Clinical Synthesis:</strong> ${esc(cur.exp)}</div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // ACADEMY LANDING PAGE STATE & RENDERER
  // ==========================================================================
  let _activeTab = "modules"; // modules | vexus | calculators | quiz | cases
  let _expandedModuleId = null;
  let _academyQuery = "";

  const MODULE_THUMB_MEDIA = {
    "m01": "aorta_normal",
    "m02": "lung_seashore",
    "m03": "a4c_cine",
    "m04": "subcostal_ivc_gif",
    "m05": "portal_vein_doppler",
    "m06": "renal_normal",
    "m07": "diaphragm_cine",
    "m08": "ijv_neck",
    "m09": "efast_trauma_cine",
    "m10": "tamponade_cine"
  };

  function renderChapterCardHTML(ch, numLabel) {
    const mastered = isChapterMastered(ch.id);
    const mediaCount = Array.isArray(ch.media) ? ch.media.length : 0;
    const mcqCount = Array.isArray(ch.mcqs) ? ch.mcqs.length : 0;
    const readTime = ch.readTime || "12 min";
    return `
      <article class="pocus-ch-card ${mastered ? "is-mastered" : ""}" data-pocus-open-ch="${esc(ch.id)}" role="button" tabindex="0" aria-label="Open chapter ${esc(numLabel)}: ${esc(ch.name)}">
        <div class="pocus-ch-top">
          <span class="pocus-ch-num">${mastered ? "✓ " : ""}${esc(numLabel)}</span>
          <span class="pocus-ch-time">${esc(readTime)}</span>
          <span class="pocus-ch-status ${mastered ? "is-done" : ""}">${mastered ? "Completed" : "Unread"}</span>
        </div>
        <h4 class="pocus-ch-title">${esc(ch.name)}</h4>
        <p class="pocus-ch-desc">${esc(ch.tagline)}</p>
        <div class="pocus-ch-bottom">
          <span class="pocus-ch-badges">
            ${mediaCount ? `<span>🖼️ ${mediaCount} media</span>` : ""}
            ${mcqCount ? `<span>📝 ${mcqCount} MCQs</span>` : ""}
          </span>
          <span class="pocus-ch-cta">Read Chapter →</span>
        </div>
      </article>
    `;
  }

  function renderModuleListInner() {
    const M = root.KN_POCUS_MEDIA;
    const q = _academyQuery.trim().toLowerCase();

    if (q) {
      const matched = CHAPTERS.filter((c) => {
        const hay = `${c.name} ${c.tagline} ${(c.aliases || []).join(" ")} ${(c.tags || []).join(" ")}`.toLowerCase();
        return q.split(/\s+/).every((tok) => hay.includes(tok));
      });
      if (!matched.length) {
        return `<div class="pocus-chapter-list-panel"><p style="margin:0;color:var(--ron-text-muted);">No POCUS chapters matching "<strong>${esc(_academyQuery)}</strong>". Try <em>VExUS</em>, <em>B-lines</em>, <em>TAPSE</em>, <em>PPF</em>, or <em>BLUE</em>.</p></div>`;
      }
      return `
        <div class="pocus-chapter-list-panel">
          <div class="pocus-chapter-list-head">
            <div>
              <span class="pocus-pill-tag">SEARCH RESULTS</span>
              <h3 style="margin:4px 0 0;font-size:16px;">${matched.length} matching chapter${matched.length === 1 ? "" : "s"}</h3>
            </div>
          </div>
          <div class="pocus-ch-row-grid">
            ${matched.map((ch) => renderChapterCardHTML(ch, `${String(ch.moduleNum).padStart(2, "0")}.${String(ch.chapterNum).padStart(2, "0")}`)).join("")}
          </div>
        </div>
      `;
    }

    const cardsHTML = MODULES.map((mod) => {
      const prog = getModuleProgress(mod);
      const isOpen = _expandedModuleId === mod.id;
      const thumbKey = MODULE_THUMB_MEDIA[mod.id];
      const thumbItem = M && thumbKey ? M.getLocal(thumbKey) : null;
      let thumbHTML = "";
      if (thumbItem) {
        thumbHTML = thumbItem.type === "video"
          ? `<div class="pocus-mod-thumb-mini"><video src="${esc(thumbItem.src)}" muted playsinline preload="metadata" aria-hidden="true"></video></div>`
          : `<div class="pocus-mod-thumb-mini"><img src="${esc(thumbItem.src)}" alt="" loading="lazy"></div>`;
      }
      return `
        <article class="pocus-mod-card ${mod.featured ? "is-featured" : ""}">
          <div class="pocus-mod-head">
            <div class="pocus-mod-head-left">
              <span class="pocus-mod-num">MODULE ${String(mod.num).padStart(2, "0")}</span>
              ${mod.featured ? '<span class="pocus-mod-vexus-badge">FLAGSHIP</span>' : ""}
            </div>
            ${thumbHTML}
          </div>
          <h3 class="pocus-mod-title">${esc(mod.title)}</h3>
          <p class="pocus-mod-desc">${esc(mod.desc)}</p>
          <div class="pocus-mod-foot">
            <div class="pocus-mod-meta">
              <span>${mod.chapterIds.length} chapters</span>
              <span>${prog.done}/${prog.total} (${prog.pct}%)</span>
            </div>
            <div class="pocus-progress-track"><div class="pocus-progress-fill" style="width:${prog.pct}%;"></div></div>
            <button type="button" class="pocus-mod-btn ${isOpen ? "is-open" : ""}" data-pocus-toggle-mod="${esc(mod.id)}">
              ${isOpen ? "Hide Chapters ▴" : (prog.done > 0 ? "Continue Learning →" : "Explore Module →")}
            </button>
          </div>
        </article>
      `;
    }).join("");

    let drawerHTML = "";
    if (_expandedModuleId) {
      const mod = MODULES.find((m) => m.id === _expandedModuleId);
      if (mod) {
        const chs = mod.chapterIds.map((id) => CHAPTER_MAP.get(id)).filter(Boolean);
        drawerHTML = `
          <div class="pocus-chapter-list-panel" id="pocusExpandedDrawer">
            <div class="pocus-chapter-list-head">
              <div>
                <span class="pocus-pill-tag">MODULE ${String(mod.num).padStart(2, "0")} • ${chs.length} CHAPTERS</span>
                <h3 style="margin:6px 0 3px;font-size:18px;">${esc(mod.title)}</h3>
                <p style="margin:0;font-size:13px;color:var(--ron-text-muted);line-height:1.45;">${esc(mod.desc)}</p>
              </div>
              <button type="button" class="pocus-chip-btn" data-pocus-toggle-mod="${esc(mod.id)}">Close ✕</button>
            </div>
            <div class="pocus-ch-row-grid">
              ${chs.map((ch) => renderChapterCardHTML(ch, String(ch.chapterNum).padStart(2, "0"))).join("")}
            </div>
          </div>
        `;
      }
    }

    return `${drawerHTML}<div class="pocus-module-grid">${cardsHTML}</div>`;
  }

  function renderLandingHTML() {
    const overall = getOverallProgress();
    const lastId = getLastChapterId();
    const lastCh = lastId ? CHAPTER_MAP.get(lastId) : CHAPTERS[0];

    let tabContent = "";
    if (_activeTab === "vexus") tabContent = renderVExUSTrainerHTML();
    else if (_activeTab === "calculators") tabContent = renderCalculatorsHTML("ppf");
    else if (_activeTab === "quiz") tabContent = renderImageQuizHTML();
    else if (_activeTab === "cases") tabContent = renderCaseSimulatorHTML();
    else tabContent = renderModuleListInner();

    return `
      <div class="pocus-academy-root" id="pocusAcademyRoot">
        <section class="pocus-hero" aria-labelledby="pocusHeroTitle">
          <div class="pocus-hero-top">
            <div class="pocus-hero-title-wrap">
              <span class="pocus-hero-kicker">STUDY MODE → CRITICAL CARE • ULTRASOUND ACADEMY</span>
              <h2 class="pocus-hero-title" id="pocusHeroTitle">Critical Care Ultrasound (POCUS)</h2>
              <p class="pocus-hero-lead">Postgraduate bedside sonography textbook covering Physics, Lung POCUS, Focused Echocardiography, IVC &amp; Fluid Tolerance, VExUS Academy, Abdominal/Renal, Diaphragm/Airway, Vascular Access, and Integrated ICU Protocols.</p>
            </div>
            <div class="pocus-hero-stats">
              <div class="pocus-stat-pill"><strong>${MODULES.length}</strong><span>Modules</span></div>
              <div class="pocus-stat-pill"><strong>${CHAPTERS.length}</strong><span>Chapters</span></div>
              <div class="pocus-stat-pill"><strong>${overall.pct}%</strong><span>Mastered</span></div>
            </div>
          </div>
          <div class="pocus-overall-bar">
            <div class="pocus-progress-track"><div class="pocus-progress-fill" style="width:${overall.pct}%;"></div></div>
            <span class="pocus-overall-pct">${overall.done}/${overall.total} chapters</span>
          </div>
        </section>

        <div class="pocus-toolbar-row" role="tablist" aria-label="POCUS Academy views">
          <button type="button" class="pocus-continue-btn" data-pocus-open-ch="${esc(lastCh ? lastCh.id : "pocus-m01-c01")}">
            ▶ ${lastId ? `Resume: ${esc(lastCh ? lastCh.short : "Chapter")}` : "Start Module 01"}
          </button>
          <button type="button" class="pocus-vtab ${_activeTab === "modules" ? "is-active" : ""}" data-pocus-tab="modules">📚 Modules (${MODULES.length})</button>
          <button type="button" class="pocus-vtab ${_activeTab === "vexus" ? "is-active" : ""}" data-pocus-tab="vexus">🫀 VExUS Trainer</button>
          <button type="button" class="pocus-vtab ${_activeTab === "calculators" ? "is-active" : ""}" data-pocus-tab="calculators">🧮 Calculators</button>
          <button type="button" class="pocus-vtab ${_activeTab === "quiz" ? "is-active" : ""}" data-pocus-tab="quiz">🖼️ Image Practice</button>
          <button type="button" class="pocus-vtab ${_activeTab === "cases" ? "is-active" : ""}" data-pocus-tab="cases">🩺 Case Simulator</button>
        </div>

        ${_activeTab === "modules" ? `
          <div class="pocus-search-bar">
            <span aria-hidden="true">🔍</span>
            <input type="search" id="pocusAcademySearch" placeholder="Search chapters, signs, or protocols (e.g. VExUS, PPF, B-lines, TAPSE, BLUE, RUSH, DTF)..." value="${esc(_academyQuery)}" autocomplete="off" aria-label="Search POCUS Academy">
          </div>
        ` : ""}

        <div id="pocusAcademyContent">${tabContent}</div>
      </div>
    `;
  }

  function renderInteractiveToolForChapter(toolKey) {
    if (toolKey === "vexus-trainer") return renderVExUSTrainerHTML();
    if (toolKey === "calc-lvot") return renderCalculatorsHTML("lvot");
    if (toolKey === "calc-ivc") return renderCalculatorsHTML("ivc");
    if (toolKey === "calc-diaphragm") return renderCalculatorsHTML("dtf");
    if (toolKey === "image-quiz") return renderImageQuizHTML();
    if (toolKey === "case-sim") return renderCaseSimulatorHTML();
    return "";
  }

  // Event delegation for all POCUS Academy controls
  function refreshVExUSUI() {
    const ivcEl = document.getElementById("vxIvc");
    const hvEl = document.getElementById("vxHv");
    const pvEl = document.getElementById("vxPv");
    const irvEl = document.getElementById("vxIrv");
    const out = document.getElementById("vxResultBox");
    if (!ivcEl || !hvEl || !pvEl || !irvEl || !out) return;
    const res = computeVExUS({
      ivcGe2: ivcEl.value === "ge2",
      hv: hvEl.value,
      pv: pvEl.value,
      irv: irvEl.value
    });
    out.className = `pocus-vexus-result grade-${res.grade != null ? res.grade : 0}`;
    out.innerHTML = formatVExUSResultHTML(res);
  }

  function bindGlobalEvents() {
    if (root.__KN_POCUS_BOUND) return;
    root.__KN_POCUS_BOUND = true;

    document.addEventListener("change", (e) => {
      if (["vxIvc", "vxHv", "vxPv", "vxIrv"].includes(e.target && e.target.id)) {
        refreshVExUSUI();
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "pocusAcademySearch") {
        _academyQuery = e.target.value;
        const box = document.getElementById("pocusAcademyContent");
        if (box) box.innerHTML = renderModuleListInner();
      }
    });

    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      // Switch Academy tab
      const tabBtn = target.closest("[data-pocus-tab]");
      if (tabBtn) {
        _activeTab = tabBtn.getAttribute("data-pocus-tab") || "modules";
        const rootEl = document.getElementById("pocusAcademyRoot");
        if (rootEl) rootEl.outerHTML = renderLandingHTML();
        return;
      }

      // Toggle module chapter drawer
      const modBtn = target.closest("[data-pocus-toggle-mod]");
      if (modBtn) {
        const modId = modBtn.getAttribute("data-pocus-toggle-mod");
        _expandedModuleId = _expandedModuleId === modId ? null : modId;
        const box = document.getElementById("pocusAcademyContent");
        if (box) {
          box.innerHTML = renderModuleListInner();
          const drawer = document.getElementById("pocusExpandedDrawer");
          if (drawer) drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        return;
      }

      // Open specific POCUS chapter natively inside Study Mode
      const chBtn = target.closest("[data-pocus-open-ch]");
      if (chBtn) {
        const id = chBtn.getAttribute("data-pocus-open-ch");
        if (id) {
          recordLastChapter(id);
          if (typeof root.KN_OPEN_STUDY_TOPIC === "function") {
            root.KN_OPEN_STUDY_TOPIC(id);
          } else {
            window.location.href = `study.html?domain=critical&cat=cc_pocus&item=${encodeURIComponent(id)}`;
          }
        }
        return;
      }

      // VExUS clinical presets
      const presetBtn = target.closest("[data-vexus-preset]");
      if (presetBtn) {
        const p = presetBtn.getAttribute("data-vexus-preset");
        const presets = {
          grade0: { ivc: "lt2", hv: "normal", pv: "normal", irv: "normal", mx: 24, mn: 20 },
          grade0_trap: { ivc: "lt2", hv: "normal", pv: "severe", irv: "normal", mx: 26, mn: 10 },
          grade1_trap: { ivc: "ge2", hv: "mild", pv: "mild", irv: "mild", mx: 25, mn: 15 },
          grade3_aki: { ivc: "ge2", hv: "severe", pv: "severe", irv: "severe", mx: 24, mn: 4 }
        };
        const cfg = presets[p];
        if (cfg) {
          const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
          set("vxIvc", cfg.ivc); set("vxHv", cfg.hv); set("vxPv", cfg.pv); set("vxIrv", cfg.irv);
          set("vxPvMax", cfg.mx); set("vxPvMin", cfg.mn);
          const ppf = calcPPF(cfg.mx, cfg.mn);
          const live = document.getElementById("vxPpfLive");
          if (live && !ppf.error) live.textContent = `PPF = ${ppf.ppf}% (${ppf.grade.toUpperCase()})`;
          refreshVExUSUI();
        }
        return;
      }

      // Compute PPF inside VExUS Trainer
      if (target.closest("#vxCalcPpfBtn")) {
        const mx = document.getElementById("vxPvMax")?.value;
        const mn = document.getElementById("vxPvMin")?.value;
        const res = calcPPF(mx, mn);
        const live = document.getElementById("vxPpfLive");
        if (res.error) {
          if (live) live.textContent = res.error;
        } else {
          if (live) live.textContent = `PPF = ${res.ppf}% — ${res.label}`;
          const pvSel = document.getElementById("vxPv");
          if (pvSel) pvSel.value = res.grade;
          refreshVExUSUI();
        }
        return;
      }

      // Calculator suite tab switcher
      const cTab = target.closest("[data-pcalc-tab]");
      if (cTab) {
        const mode = cTab.getAttribute("data-pcalc-tab");
        document.querySelectorAll("[data-pcalc-tab]").forEach((b) => b.classList.toggle("is-active", b === cTab));
        const body = document.getElementById("pocusCalcBody");
        if (body) body.innerHTML = renderCalcTabInner(mode);
        return;
      }

      // Calculator runners
      const cRun = target.closest("[data-pcalc-run]");
      if (cRun) {
        const mode = cRun.getAttribute("data-pcalc-run");
        const out = document.getElementById("pocusCalcOut");
        if (!out) return;
        if (mode === "ppf") {
          const r = calcPPF(document.getElementById("pcVmax")?.value, document.getElementById("pcVmin")?.value);
          out.innerHTML = r.error ? `<strong style="color:#ef4444;">${esc(r.error)}</strong>`
            : `<strong>PPF = ${r.ppf}%</strong> — ${esc(r.label)}.<br><small>Formula: (Vmax − Vmin) / Vmax × 100. Exclude hepatic artery spikes &amp; cirrhosis confounders.</small>`;
        } else if (mode === "dtf") {
          const r = calcDTF(document.getElementById("pcTdi")?.value, document.getElementById("pcTde")?.value);
          out.innerHTML = r.error ? `<strong style="color:#ef4444;">${esc(r.error)}</strong>`
            : `<strong>DTF = ${r.dtf}%</strong> — ${esc(r.interp)}<br><small>Formula: (Tdi − Tde) / Tde × 100 (EXODUS 2022).</small>`;
        } else if (mode === "lvot") {
          const r = calcLVOT(document.getElementById("pcLvotD")?.value, document.getElementById("pcVti")?.value, document.getElementById("pcHr")?.value);
          out.innerHTML = r.error ? `<strong style="color:#ef4444;">${esc(r.error)}</strong>`
            : `<strong>CSA:</strong> ${r.csa} cm² &nbsp;|&nbsp; <strong>Stroke Volume:</strong> ${r.sv} mL ${r.co != null ? `&nbsp;|&nbsp; <strong>Cardiac Output:</strong> ${r.co} L/min` : ""}<br><span>${esc(r.vtiNote)}</span>`;
        } else if (mode === "ivc") {
          const r = calcIVC(document.getElementById("pcDmax")?.value, document.getElementById("pcDmin")?.value, document.getElementById("pcIvcMode")?.value);
          out.innerHTML = r.error ? `<strong style="color:#ef4444;">${esc(r.error)}</strong>`
            : r.mode === "cmv"
              ? `<strong>${esc(r.primaryLabel)}:</strong> ${r.primaryVal}% &nbsp;|&nbsp; <strong>${esc(r.secondaryLabel)}:</strong> ${r.secondaryVal}%<br><span>${esc(r.interp)}</span>`
              : `<strong>${esc(r.primaryLabel)}:</strong> ${r.primaryVal}% &nbsp;|&nbsp; <strong>ASE RAP Est:</strong> ${esc(r.rapEstimate)}<br><strong>${esc(r.vexusGate)}</strong><br><span>${esc(r.interp)}</span>`;
        }
        return;
      }

      // Case simulator selector
      const caseBtn = target.closest("[data-pcase-id]");
      if (caseBtn) {
        _activeCaseId = caseBtn.getAttribute("data-pcase-id");
        const el = document.getElementById("pocusCaseSimulator");
        if (el) el.outerHTML = renderCaseSimulatorHTML();
        return;
      }

      // MCQ option click handler
      const optBtn = target.closest(".pocus-mcq-opt");
      if (optBtn) {
        const box = optBtn.closest("[data-pocus-mcq]");
        if (!box) return;
        const ans = Number(box.getAttribute("data-ans"));
        const chosen = Number(optBtn.getAttribute("data-pocus-opt"));
        box.querySelectorAll(".pocus-mcq-opt").forEach((b, idx) => {
          b.disabled = true;
          if (idx === ans) b.classList.add("is-correct");
          else if (idx === chosen && chosen !== ans) b.classList.add("is-wrong");
        });
        const exp = box.querySelector(".pocus-mcq-exp");
        if (exp) exp.hidden = false;
        return;
      }

      // Expandable image annotation toggle
      const annotBtn = target.closest(".pocus-annot-toggle");
      if (annotBtn) {
        const targetId = annotBtn.getAttribute("aria-controls");
        const box = targetId ? document.getElementById(targetId) : annotBtn.nextElementSibling;
        if (box) {
          const willOpen = box.hidden;
          box.hidden = !willOpen;
          annotBtn.setAttribute("aria-expanded", String(willOpen));
          annotBtn.innerHTML = willOpen
            ? "🏷️ Hide Anatomical Labels &amp; Significance"
            : "🏷️ Show Anatomical Labels &amp; Significance";
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const chCard = e.target && e.target.closest ? e.target.closest(".pocus-ch-card[data-pocus-open-ch]") : null;
      if (chCard) {
        e.preventDefault();
        chCard.click();
      }
    });
  }

  // Register immediately and also on kn:study-data-ready fallback
  registerIntoStudyData();
  if (typeof root.addEventListener === "function") {
    root.addEventListener("kn:study-data-ready", registerIntoStudyData);
  }
  if (typeof document !== "undefined") {
    bindGlobalEvents();
  }

  root.KN_POCUS_ACADEMY = {
    MODULES,
    CHAPTERS,
    CASES,
    IMAGE_QUIZ,
    computeVExUS,
    calcPPF,
    calcDTF,
    calcLVOT,
    calcIVC,
    registerIntoStudyData,
    recordLastChapter,
    getChapter: (id) => CHAPTER_MAP.get(id) || null,
    getModule: (id) => MODULES.find((m) => m.id === id) || null,
    renderLandingHTML,
    renderMediaGalleryHTML,
    renderVideoLinksHTML,
    renderMcqBlockHTML,
    renderQuickReviewHTML,
    renderInteractiveToolForChapter,
    renderVExUSTrainerHTML,
    renderCalculatorsHTML,
    renderImageQuizHTML,
    renderCaseSimulatorHTML
  };
})(typeof window !== "undefined" ? window : globalThis);
