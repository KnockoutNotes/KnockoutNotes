/**
 * ECHO EXPERT PRO — Comprehensive Clinical Curriculum & Reference Database (echo-expert-pro-data.js)
 * Covers: Cardiac Echo Lab (13 Views), Lung POCUS, Haemodynamics & VExUS,
 * Diaphragm Ultrasound, Interactive Case Library (11 Cases), Learning Lab, and Probe Lab.
 *
 * Clearly labels all SVG visuals as "Educational Anatomical Schematic / Simulated Ultrasound View".
 * Authoritative references: ASE, EACVI, SCCM, ESICM, Lichtenstein BLUE/FALLS, Beaubien-Souligny VExUS.
 */
(function (root) {
  "use strict";

  // Lightweight SVG educational schematic builder (clearly labeled Educational Schematic)
  function buildEchoSvg(type, title) {
    const label = String(title || "Educational Schematic").replace(/[<>&"]/g, "");
    let shapes = "";
    if (type === "plax") {
      shapes = `
        <path d="M160 22 L40 165 A175 175 0 0 0 280 165 Z" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <ellipse cx="145" cy="112" rx="68" ry="26" fill="none" stroke="#94a3b8" stroke-width="2.5"/>
        <text x="145" y="116" fill="#e2e8f0" font-size="11" text-anchor="middle">LV</text>
        <path d="M115 74 Q165 65 215 78" fill="none" stroke="#38bdf8" stroke-width="3"/>
        <text x="165" y="62" fill="#7dd3fc" font-size="10" text-anchor="middle">RVOT</text>
        <circle cx="222" cy="108" r="18" fill="none" stroke="#fbbf24" stroke-width="2"/>
        <text x="222" y="112" fill="#fde68a" font-size="10" text-anchor="middle">AoV</text>
        <ellipse cx="228" cy="144" rx="26" ry="18" fill="none" stroke="#34d399" stroke-width="2"/>
        <text x="228" y="148" fill="#a7f3d0" font-size="10" text-anchor="middle">LA</text>
      `;
    } else if (type === "psax") {
      shapes = `
        <path d="M160 22 L40 165 A175 175 0 0 0 280 165 Z" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <circle cx="172" cy="118" r="36" fill="none" stroke="#e2e8f0" stroke-width="3"/>
        <text x="172" y="122" fill="#e2e8f0" font-size="11" text-anchor="middle">LV</text>
        <path d="M132 95 Q102 118 134 142" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
        <text x="108" y="122" fill="#7dd3fc" font-size="10" text-anchor="middle">RV</text>
      `;
    } else if (type === "apical") {
      shapes = `
        <path d="M160 22 L40 165 A175 175 0 0 0 280 165 Z" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <path d="M160 46 L124 115 L154 120 L160 46 Z" fill="none" stroke="#38bdf8" stroke-width="2"/>
        <text x="142" y="102" fill="#7dd3fc" font-size="10" text-anchor="middle">RV</text>
        <path d="M164 46 L202 115 L168 120 L164 46 Z" fill="none" stroke="#e2e8f0" stroke-width="2.5"/>
        <text x="182" y="102" fill="#e2e8f0" font-size="10" text-anchor="middle">LV</text>
        <rect x="122" y="124" width="32" height="32" rx="10" fill="none" stroke="#94a3b8" stroke-width="1.8"/>
        <text x="138" y="144" fill="#cbd5e1" font-size="9.5" text-anchor="middle">RA</text>
        <rect x="168" y="124" width="36" height="32" rx="10" fill="none" stroke="#34d399" stroke-width="1.8"/>
        <text x="186" y="144" fill="#a7f3d0" font-size="9.5" text-anchor="middle">LA</text>
      `;
    } else if (type === "ivc" || type === "subcostal") {
      shapes = `
        <path d="M160 22 L40 165 A175 175 0 0 0 280 165 Z" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <rect x="75" y="96" width="165" height="24" rx="8" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/>
        <text x="155" y="112" fill="#e2e8f0" font-size="10.5" text-anchor="middle">${type === "ivc" ? "IVC -> RA Junction" : "Liver -> Subcostal 4C"}</text>
      `;
    } else if (type === "lung") {
      shapes = `
        <rect x="40" y="26" width="240" height="145" rx="8" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <line x1="50" y1="62" x2="270" y2="62" stroke="#f8fafc" stroke-width="3"/>
        <text x="160" y="54" fill="#7dd3fc" font-size="10" text-anchor="middle">Pleural Line (Rib Shadows Left/Right)</text>
        <line x1="65" y1="100" x2="255" y2="100" stroke="#94a3b8" stroke-dasharray="6 4" stroke-width="1.5"/>
        <line x1="160" y1="62" x2="160" y2="160" stroke="#34d399" stroke-width="2"/>
        <text x="160" y="150" fill="#a7f3d0" font-size="9.5" text-anchor="middle">A-lines / B-line Artefact Plane</text>
      `;
    } else {
      shapes = `
        <rect x="40" y="26" width="240" height="145" rx="8" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
        <path d="M55 110 Q110 70 160 110 T265 110" fill="none" stroke="#34d399" stroke-width="2.5"/>
        <line x1="55" y1="110" x2="265" y2="110" stroke="#64748b" stroke-dasharray="4 4"/>
        <text x="160" y="152" fill="#cbd5e1" font-size="10" text-anchor="middle">${label}</text>
      `;
    }
    return `<svg viewBox="0 0 320 190" class="eep-svg-schematic" role="img" aria-label="Educational Schematic: ${label}">
      ${shapes}
      <text x="160" y="183" fill="#94a3b8" font-size="8.5" text-anchor="middle">EDUCATIONAL ANATOMICAL SCHEMATIC · NOT A REAL CLINICAL SCAN</text>
    </svg>`;
  }

  const CARDIAC_VIEWS = [
    {
      id: "plax",
      group: "Parasternal",
      name: "Parasternal Long Axis (PLAX)",
      purpose: "Primary overview of LV systolic function, LVOT/aortic root, mitral valve, LA, descending aorta, and pericardial/pleural effusions.",
      positioning: "Left lateral decubitus (30–45°) with left arm raised; supine if mechanically ventilated.",
      probe: "Phased-array cardiac transducer (1–5 MHz).",
      probePosition: "Left 3rd–4th intercostal space, immediately lateral to the sternum.",
      orientation: "Long-axis sagittal-oblique plane along the heart's major axis.",
      marker: "Toward patient's RIGHT shoulder (10–11 o'clock in cardiac preset).",
      movements: "Slide 1 ICS up/down to center mitral & aortic valves; rotate slightly to elongate LV without foreshortening.",
      steps: ["Place probe at L 3rd–4th ICS parasternally with marker to right shoulder.", "Identify RVOT anteriorly, IVS, LV cavity, mitral leaflets, AoV, and LA.", "Adjust depth (14–16 cm) to visualize descending thoracic aorta posterior to LA."],
      structures: "RVOT, Interventricular Septum, LV cavity, Posterior LV wall, Anterior/Posterior Mitral Leaflets, LVOT, Aortic Valve, Aortic Root, Left Atrium, Descending Thoracic Aorta.",
      landmarks: "Pericardial effusion tracks ANTERIOR to the descending thoracic aorta; left pleural effusion tracks POSTERIOR to it.",
      appearance: "Aortic root & LA on screen right; LV apex pointing toward screen left; MV opens like a fish-mouth in diastole.",
      errors: "Foreshortening the LV apex, oblique 'teardrop' LV, or placing probe too low/lateral.",
      optimisation: "Decrease depth just below descending aorta; narrow sector width; optimize gain & TGC.",
      applications: "Visual LVEF/EPSS, LVOT diameter for SV/CO, tamponade/effusion differentiation, acute AR/MR, aortic root dissection.",
      pathologies: "Dilated cardiomyopathy, LVH, tamponade, pericardial vs pleural effusion, aortic root dilation, mitral stenosis ('hockey stick').",
      measurements: "LVOT diameter (mid-systole), LVEDD, LVESD, IVSd, PWd, EPSS.",
      cases: ["lv-systolic-dysfunction", "cardiac-tamponade"],
      references: ["Mitchell C et al. ASE Guidelines for Performing a Comprehensive Transthoracic Echocardiographic Examination, JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "psax-av",
      group: "Parasternal",
      name: "PSAX – Aortic Valve Level",
      purpose: "Evaluate aortic valve cusp morphology (tricuspid vs bicuspid), RVOT, pulmonary valve, tricuspid valve, and LA/IAS.",
      positioning: "Left lateral decubitus or supine.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Left 3rd–4th ICS parasternally (same window as PLAX).",
      orientation: "Rotate 90° clockwise from PLAX.",
      marker: "Toward patient's LEFT shoulder (1–2 o'clock).",
      movements: "Tilt transducer superiorly/toward right shoulder ('base tilt') from mitral plane.",
      steps: ["Obtain PLAX first.", "Rotate probe 90° clockwise so marker points to left shoulder.", "Tilt superiorly until aortic valve 'Mercedes-Benz' tri-leaflet view appears."],
      structures: "Aortic Valve (RCC, LCC, NCC), LA, Interatrial Septum, RA, Tricuspid Valve, RVOT, Pulmonary Valve, Main PA.",
      landmarks: "NCC lies adjacent to the interatrial septum; RCC is anterior adjacent to RVOT.",
      appearance: "Central circular AoV with 'Mercedes-Benz' closure line surrounded by RA/TV/RVOT/PV ('wrapping around').",
      errors: "Oblique aortic root or failure to tilt high enough (remaining at MV level).",
      optimisation: "Use color Doppler over TV/PV/AoV; optimize Nyquist limit (50–60 cm/s).",
      applications: "Bicuspid AoV, AS severity, TR jet for RVSP, RVOT VTI, ASD/PFO color screening.",
      pathologies: "Calcific AS, endocarditis vegetations, dilated PA, RVOT clot-in-transit.",
      measurements: "RVOT VTI, TRV, Pulmonary acceleration time.",
      cases: ["massive-pe"],
      references: ["Mitchell C et al. JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "psax-mv",
      group: "Parasternal",
      name: "PSAX – Mitral Valve Level",
      purpose: "Assess anterior & posterior mitral leaflet tips ('fish-mouth' appearance) and basal LV wall motion.",
      positioning: "Left lateral decubitus or supine.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Left 3rd–4th ICS parasternally.",
      orientation: "Rotate 90° clockwise from PLAX.",
      marker: "Toward patient's LEFT shoulder (1–2 o'clock).",
      movements: "From AoV level, fan/tilt slightly inferiorly toward the left hip.",
      steps: ["Rotate 90° clockwise from PLAX.", "Fan slightly inferiorly until both mitral leaflets appear in diastole."],
      structures: "Anterior & Posterior Mitral Leaflets, Basal LV walls, Crescentic RV.",
      landmarks: "Circular LV cross-section with symmetric diastolic opening ('fish-mouth').",
      appearance: "Elliptical/fish-mouth mitral orifice inside circular LV.",
      errors: "Oblique slicing producing oval LV cavity.",
      optimisation: "Keep ultrasound beam perpendicular to LV long axis.",
      applications: "Mitral stenosis planimetry, anterior/posterior commissural fusion, basal RWMA.",
      pathologies: "Rheumatic MS, SAM of MV, basal septal flattening.",
      measurements: "2D MVA by planimetry.",
      cases: ["lv-systolic-dysfunction"],
      references: ["Mitchell C et al. JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "psax-pm",
      group: "Parasternal",
      name: "PSAX – Papillary Muscle Level",
      purpose: "Gold-standard mid-ventricular view for global LV contractility, regional wall motion, LV filling, and septal 'D-sign'.",
      positioning: "Left lateral decubitus or supine.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Left 3rd–4th ICS parasternally.",
      orientation: "90° clockwise from PLAX.",
      marker: "Toward patient's LEFT shoulder.",
      movements: "Fan/tilt further inferiorly/apically past mitral tips until anterolateral & posteromedial papillary muscles appear.",
      structures: "Mid-LV myocardium (all 3 coronary territories: LAD, LCx, RCA), Anterolateral & Posteromedial Papillary Muscles, RV.",
      landmarks: "D-shaped septum in systole = RV pressure overload; D-shaped in diastole = RV volume overload.",
      appearance: "Circular LV 'doughnut' with two papillary muscles at ~4 and ~8 o'clock.",
      errors: "Oblique section making septum look falsely flat.",
      optimisation: "Ensure circular LV; adjust gain to define endocardial border.",
      applications: "Qualitative EF, 'kissing papillary muscles' (hypovolaemia), RWMA, RV pressure/volume overload ('D-sign').",
      pathologies: "Hypovolaemic shock, acute cor pulmonale / massive PE, acute MI RWMA, pericardial tamponade.",
      measurements: "Eccentricity index, Fractional Area Change.",
      cases: ["hypovolaemia", "massive-pe", "rv-failure"],
      references: ["Via G et al. International Evidence-Based Recommendations for Focused Cardiac Ultrasound, JASE 2014."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "psax-apical",
      group: "Parasternal",
      name: "PSAX – Apical Level",
      purpose: "Inspect LV apex for apical akinesia, Takotsubo pattern, apical thrombus, or apical hypertrophy.",
      positioning: "Left lateral decubitus or supine.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Left 4th–5th ICS slightly more lateral/inferior.",
      orientation: "90° clockwise from PLAX.",
      marker: "Toward patient's LEFT shoulder.",
      movements: "Fan steeply toward the cardiac apex below papillary muscles.",
      structures: "True LV apex (LAD territory), Apical RV cap.",
      landmarks: "Smaller circular LV cavity without papillary muscles.",
      appearance: "Symmetric concentric apical obliteration/contraction in systole.",
      errors: "Losing acoustic window over ribs; use intercostal sliding.",
      optimisation: "Higher frequency (if available) & focal zone near apex to exclude thrombus.",
      applications: "Apical thrombus screening, Takotsubo cardiomyopathy, apical MI.",
      pathologies: "Apical ballooning, mural thrombus.",
      measurements: "Qualitative apical wall thickening.",
      cases: ["lv-systolic-dysfunction"],
      references: ["Mitchell C et al. JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "a4c",
      group: "Apical",
      name: "Apical Four Chamber (A4C)",
      purpose: "Simultaneous comparison of all 4 chambers (LV/RV size & function), TAPSE, RV S', mitral/tricuspid Doppler, and E/e'.",
      positioning: "Steep left lateral decubitus (or supine with slight left tilt in ICU).",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Point of maximal apical impulse (usually 5th ICS, mid-clavicular to anterior axillary line).",
      orientation: "Coronal plane from apex toward base.",
      marker: "Toward patient's LEFT axilla / bed (3 o'clock).",
      movements: "Tilt tail down/up to open all 4 chambers without foreshortening LV or showing aortic root.",
      steps: ["Locate apex impulse in 5th ICS.", "Point marker toward left axilla (3 o'clock) aiming beam toward right scapula.", "Ensure interventricular septum is vertical and LV apex is not rounded/foreshortened."],
      structures: "LV, RV, LA, RA, Mitral Valve, Tricuspid Valve, Interventricular & Interatrial Septum.",
      landmarks: "Tricuspid valve inserts slightly MORE APICALLY than the mitral valve; RV should be < 2/3 LV width.",
      appearance: "LV & LA on screen right; RV & RA on screen left (standard cardiac orientation).",
      errors: "Foreshortening LV (makes EF look falsely hyperdynamic or apex rounded), tilting anteriorly into A5C.",
      optimisation: "Slide 1 ICS lower/more lateral if foreshortened; align Doppler parallel (< 20°) to flow.",
      applications: "Biplane Simpson's LVEF, TAPSE, RV S', RV/LV ratio, E/A, E/e', TRV for RVSP.",
      pathologies: "RV dilation/McConnell's sign (PE), LV systolic/diastolic failure, severe MR/TR, tamponade chamber collapse.",
      measurements: "LVEDV, LVESV, LVEF, TAPSE, RV S', E/A, E/e', RV/LV ratio, TRV.",
      cases: ["rv-failure", "massive-pe", "lv-systolic-dysfunction"],
      references: ["Lang RM et al. JASE 2015; Mitchell C et al. JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "a2c",
      group: "Apical",
      name: "Apical Two Chamber (A2C)",
      purpose: "Assess anterior & inferior LV walls and obtain orthogonal plane for Biplane Simpson's LVEF and LA volume.",
      positioning: "Left lateral decubitus.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Apical window (same as A4C).",
      orientation: "Rotate 60° counter-clockwise from A4C.",
      marker: "Toward patient's LEFT shoulder / suprasternal direction (~1 o'clock).",
      movements: "Keep apex centered while rotating counter-clockwise 60° until RV disappears.",
      steps: ["Acquire clean A4C.", "Rotate probe 60° counter-clockwise until only LV & LA remain (no RV, no AoV)."],
      structures: "LV (Anterior wall on right, Inferior wall on left), LA, LA appendage, Mitral Valve.",
      landmarks: "True A2C shows NO RV and NO LVOT/aortic valve.",
      appearance: "Vertical LV & LA with anterior (right) and inferior (left) walls.",
      errors: "Over-rotating into A3C (aortic root appears) or under-rotating (RV visible).",
      optimisation: "Trace endocardium excluding papillary muscles for Biplane Simpson's.",
      applications: "Biplane Simpson's LVEF, inferior/anterior MI RWMA, LA volume index.",
      pathologies: "Inferior/anterior wall hypokinesia, ischaemic MR.",
      measurements: "A2C LVEDV/LVESV, A2C LA volume.",
      cases: ["lv-systolic-dysfunction"],
      references: ["Lang RM et al. JASE 2015."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "a3c",
      group: "Apical",
      name: "Apical Three Chamber (A3C / Apical Long Axis)",
      purpose: "Visualize anteroseptal & inferolateral LV walls alongside LVOT, aortic valve, and mitral valve (ideal for AR/MR jets).",
      positioning: "Left lateral decubitus.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Apical window.",
      orientation: "Rotate ~120° counter-clockwise from A4C (or ~60° further from A2C).",
      marker: "Toward patient's RIGHT shoulder (~10–11 o'clock).",
      movements: "Rotate further counter-clockwise from A2C until LVOT & aortic valve open on screen right.",
      steps: ["From A2C, rotate counter-clockwise another 60°.", "Align LVOT and aortic valve smoothly."],
      structures: "Anteroseptal & Inferolateral LV walls, LVOT, Aortic Valve, Mitral Valve, LA.",
      landmarks: "Mirrors PLAX anatomy from an apical perspective.",
      appearance: "LV cavity leading into LVOT/AoV; parallel Doppler alignment for AoV.",
      errors: "Poor endocardial definition of anteroseptum; use harmonic imaging.",
      optimisation: "Steer color/CW Doppler parallel to LVOT/AoV.",
      applications: "Aortic stenosis CW Doppler, SAM/LVOT obstruction, AR jet assessment, inferolateral RWMA.",
      pathologies: "Dynamic LVOT obstruction, aortic stenosis, posterolateral MI.",
      measurements: "AV Vmax, AV VTI, LVOT VTI (alternative to A5C).",
      cases: ["septic-shock"],
      references: ["Mitchell C et al. JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "a5c",
      group: "Apical",
      name: "Apical Five Chamber (A5C)",
      purpose: "Primary critical care window for LVOT VTI (Stroke Volume & Cardiac Output) and Aortic Valve CW Doppler.",
      positioning: "Left lateral decubitus or supine.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Apical window.",
      orientation: "Coronal-anterior tilt from A4C.",
      marker: "Toward patient's LEFT axilla (3 o'clock).",
      movements: "From A4C, tilt probe tail slightly downward (aiming beam anteriorly/superiorly) until LVOT & AoV ('5th chamber') open.",
      steps: ["Obtain A4C.", "Tilt beam anteriorly ('drop tail') to bring LVOT and aortic valve into center.", "Place PW Doppler sample volume 0.5–1 cm proximal to AoV leaflets for LVOT VTI."],
      structures: "LV, RV, LA, RA + LVOT & Aortic Valve (5th chamber).",
      landmarks: "Distinct aortic valve closing click on PW spectral tracing indicates optimal LVOT sample placement.",
      appearance: "A4C with central aortic root/LVOT emerging between LV and RV.",
      errors: "Placing PW gate too close to AoV (accelerating flow overestimates VTI) or > 20° Doppler angle.",
      optimisation: "Minimize sample gate (2–4 mm), align ultrasound beam parallel to LVOT flow.",
      applications: "LVOT VTI for Stroke Volume/CO, PLR fluid responsiveness (> 10–12% VTI rise), AS severity.",
      pathologies: "Low cardiac output states, cardiogenic shock, aortic stenosis, dynamic LVOT obstruction (dagger-shaped CW).",
      measurements: "LVOT VTI, AV VTI, AV Vmax.",
      cases: ["septic-shock", "hypovolaemia"],
      references: ["Porter TR et al. JASE 2015; Cecconi M et al. ESICM Shock Consensus."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "subcostal-4c",
      group: "Subcostal",
      name: "Subcostal Four Chamber",
      purpose: "Essential ICU rescue view when parasternal/apical windows fail (COPD, hyperinflation, dressings, CPR) & best for pericardial effusion.",
      positioning: "Supine, knees slightly flexed to relax abdominal wall.",
      probe: "Phased-array (1–5 MHz).",
      probePosition: "Subxiphoid midline, 1–2 cm below xiphoid process.",
      orientation: "Coronal plane through liver acoustic window.",
      marker: "Toward patient's LEFT side (3 o'clock).",
      movements: "Flatten probe nearly parallel to abdomen (15–30° angle), aim toward left shoulder/clavicle.",
      steps: ["Place probe subxiphoid with marker to patient's left.", "Press gently and flatten probe tail toward abdomen aiming at left shoulder.", "Increase depth (18–22 cm) initially to locate heart behind liver."],
      structures: "Liver (near field), RV free wall, RA, LV, LA, Interatrial Septum, Pericardium.",
      landmarks: "Pericardial effusion appears cleanly between liver and RV free wall.",
      appearance: "Horizontal orientation of all 4 chambers beneath liver parenchyma.",
      errors: "Probe angle too steep (aiming into stomach/bowel gas instead of heart).",
      optimisation: "Ask awake patient to take a slow breath/hold or use liver window slightly to patient's right.",
      applications: "Cardiac arrest pulse/tamponade check (FEEL/ACLS < 10 s), pericardial effusion, ASD Doppler.",
      pathologies: "Cardiac tamponade (diastolic RV/RA collapse), cardiac standstill, massive PE, ASD.",
      measurements: "Pericardial effusion depth, qualitative biventricular function.",
      cases: ["cardiac-tamponade"],
      references: ["Via G et al. JASE 2014; AHA/ERC CPR Guidelines."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "subcostal-ivc",
      group: "Subcostal",
      name: "Subcostal IVC View",
      purpose: "Measure IVC diameter and respiratory variation to estimate RAP (and screen for severe hypovolaemia or venous congestion).",
      positioning: "Supine.",
      probe: "Phased-array or curvilinear.",
      probePosition: "Subxiphoid, slightly to patient's right of midline.",
      orientation: "Sagittal long-axis plane.",
      marker: "Toward patient's HEAD (12 o'clock).",
      movements: "From Subcostal 4C, rotate 90° counter-clockwise aiming toward spine/right atrium.",
      steps: ["Center RA in Subcostal 4C.", "Rotate 90° counter-clockwise (marker to head).", "Visualize IVC entering RA with hepatic vein tributary."],
      structures: "Liver, IVC entering Right Atrium, Hepatic Vein confluence.",
      landmarks: "Measure IVC diameter 1–2 cm (up to 2–3 cm) caudal to RA junction / just distal to hepatic vein.",
      appearance: "Tubular anechoic vessel coursing through liver into RA (do NOT confuse with pulsatile thick-walled Aorta!).",
      errors: "Cylinder/tangent effect (off-axis longitudinal cut underestimates diameter), confusing Aorta with IVC.",
      optimisation: "Verify IVC enters RA and has thin walls + hepatic vein junction; use M-mode perpendicular to vessel.",
      applications: "Estimate RAP (ASE: <= 2.1 cm & > 50% collapse -> 3 mmHg; > 2.1 cm & < 50% -> 15 mmHg), VExUS entry criterion (>= 2.0 cm).",
      pathologies: "Plethoric non-collapsing IVC (tamponade, RV failure, tension PTX, congestion), collapsed 'kissing' IVC (hypovolaemia).",
      measurements: "IVC max/min diameter, Collapsibility / Distensibility Index.",
      cases: ["venous-congestion", "hypovolaemia", "cardiac-tamponade"],
      references: ["Lang RM et al. JASE 2015; Rudski LG et al. JASE 2010."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "suprasternal-arch",
      group: "Suprasternal",
      name: "Suprasternal Notch – Aortic Arch",
      purpose: "Assess aortic arch, head/neck vessels, coarctation, aortic dissection flap, and descending aortic diastolic flow reversal.",
      positioning: "Supine with shoulder roll/neck extended, head turned slightly left.",
      probe: "Phased-array (small footprint).",
      probePosition: "Suprasternal notch.",
      orientation: "Oblique sagittal plane along aortic arch.",
      marker: "Toward patient's LEFT jaw/ear or left nipple (~1–2 o'clock).",
      movements: "Angle inferiorly into superior mediastinum; rotate slightly until 'candy-cane' arch appears.",
      steps: ["Apply gel in suprasternal notch.", "Aim beam inferiorly toward mediastinum with marker toward left jaw.", "Identify ascending arch, brachiocephalic/LCCA/LSA branches, and descending thoracic aorta."],
      structures: "Ascending Aorta, Aortic Arch, Brachiocephalic/Left Common Carotid/Left Subclavian arteries, Right PA below arch.",
      landmarks: "Right Pulmonary Artery (circular) sits directly underneath the 'candy-cane' arch.",
      appearance: "Curved 'candy-cane' arterial arch with 3 superior branches.",
      errors: "Tracheal air interference or patient neck discomfort.",
      optimisation: "Reduce depth (10–12 cm); apply color & PW Doppler in proximal descending aorta.",
      applications: "Holodiastolic flow reversal in descending aorta (severe AR), Type A/B dissection flap screening, coarctation.",
      pathologies: "Thoracic aortic dissection, coarctation of aorta, severe AR.",
      measurements: "Descending aorta CW gradient, diastolic reversal VTI.",
      cases: [],
      references: ["Mitchell C et al. JASE 2019."],
      evidenceStatus: "Evidence supported"
    },
    {
      id: "suprasternal-desc",
      group: "Suprasternal",
      name: "Suprasternal Descending Aorta & Coarctation Doppler",
      purpose: "Align CW/PW Doppler parallel to proximal descending thoracic aorta for coarctation gradients & severe AR holodiastolic reversal.",
      positioning: "Supine, neck gently extended.",
      probe: "Phased-array.",
      probePosition: "Suprasternal notch.",
      orientation: "Rotated slightly leftward/posteriorly from main arch.",
      marker: "Toward patient's LEFT shoulder/ear.",
      movements: "Sweep slightly posteriorly from arch view to elongate proximal descending thoracic aorta.",
      steps: ["Acquire Suprasternal Arch.", "Sweep slightly leftward to trace descending aorta.", "Apply color & CW/PW Doppler distal to left subclavian origin."],
      structures: "Distal Arch, Left Subclavian Artery, Proximal Descending Thoracic Aorta.",
      landmarks: "Flow moves away from transducer (below baseline) in systole.",
      appearance: "Straight descending tubular lumen ideal for parallel Doppler.",
      errors: "Confusing PA flow or venous flow with descending aorta.",
      optimisation: "Lower baseline & check systolic-diastolic envelope.",
      applications: "Severity confirmation of AR (holodiastolic reversal > 20 cm/s end-diastolic), aortic coarctation.",
      pathologies: "Coarctation ('sawtooth' diastolic tail), severe AR.",
      measurements: "End-diastolic reversal velocity, peak systolic gradient.",
      cases: [],
      references: ["Zoghbi WA et al. ASE Native Valvular Regurgitation Guidelines, JASE 2017."],
      evidenceStatus: "Evidence supported"
    }
  ].map(v => ({
    ...v,
    schematicSvg: buildEchoSvg(
      v.id.startsWith("plax") ? "plax" :
        (v.id.startsWith("psax") ? "psax" :
          (v.id.startsWith("a") ? "apical" :
            (v.id === "subcostal-ivc" ? "ivc" : (v.id.startsWith("subcostal") ? "subcostal" : "arch")))),
      v.name
    )
  }));

  const LUNG_DATA = {
    fundamentals: [
      { title: "Physics & Acoustic Impedance", body: "Air reflects > 99% of ultrasound waves at the pleura-lung interface, making normal lung ultrasound an artefact-based modality rather than direct parenchymal imaging." },
      { title: "Probe Selection", body: "Linear (7–12 MHz) for high-resolution pleural line, sliding, & pneumothorax; Curvilinear (2–5 MHz) or Phased-array for deeper effusions, consolidations, and B-lines." },
      { title: "Probe Orientation & Zones", body: "Sagittal/longitudinal perpendicular to ribs ('Bat sign': two rib shadows + bright pleural line 0.5 cm deeper). Standard 6-zone/8-zone anterior-lateral-posterior BLUE/ICU scanning." },
      { title: "Image Optimisation", body: "Turn OFF compound imaging & speckle reduction when evaluating B-lines/sliding (artefacts rely on clean reverberation); set focal zone at the pleural line." }
    ],
    normalFindings: [
      { id: "lung-sliding", name: "Pleural Sliding", summary: "To-and-fro shimmering movement of visceral against parietal pleura synchronized with respiration; rules out pneumothorax at that exact intercostal point." },
      { id: "a-lines", name: "A-Lines", summary: "Horizontal, equidistant hyperechoic reverberation artefacts below the pleural line reflecting aerated lung (normal or pneumothorax if sliding absent)." },
      { id: "lung-pulse", name: "Lung Pulse", summary: "Subtle cardiac-synchronous vibration of the visceral pleura when lung sliding is absent (e.g., apnoea, mainstem intubation) — rules out pneumothorax." },
      { id: "normal-pleura", name: "Normal Pleural Appearance", summary: "Thin (< 2 mm), smooth, brightly echogenic horizontal line ~0.5 cm deep to the rib periosteum ('Bat sign')." },
      { id: "seashore-sign", name: "M-Mode 'Seashore' Sign", summary: "Laminar horizontal 'waves' (chest wall) above the pleural line and granular 'sandy beach' below — confirms intact lung sliding." }
    ],
    abnormalFindings: [
      { id: "b-lines", name: "B-Lines (>= 3 per interspace)", definition: "Vertical hyperechoic laser-like reverberation artefacts arising from the pleural line, erasing A-lines, reaching bottom of screen, moving with sliding.", acquisition: "Curvilinear/phased-array perpendicular to pleura.", appearance: "Bright vertical 'comet-tail' rays extending to screen edge without fading.", interpretation: "Interstitial syndrome (pulmonary oedema, ARDS, interstitial pneumonia).", differential: "Cardiogenic pulmonary oedema vs ARDS/pneumonia vs pulmonary fibrosis.", pitfalls: "Single isolated B-lines (< 3 per zone) can be normal in dependent bases; Z-lines fade early and do NOT erase A-lines.", relevance: "Detects extravascular lung water earlier than CXR.", references: ["Volpicelli G et al. Intensive Care Med 2012."] },
      { id: "confluent-b", name: "Confluent B-Lines ('White Lung')", definition: "Coalescent B-lines filling the entire intercostal space.", acquisition: "Standard thoracic zones.", appearance: "Continuous hyperechoic curtain obscuring A-lines.", interpretation: "Severe alveolar-interstitial oedema or focal ARDS.", differential: "Acute cardiogenic pulmonary oedema, severe ARDS, contusion.", pitfalls: "Symmetric homogeneous distribution favors cardiogenic oedema; heterogeneous/spared areas + pleural thickening favor ARDS.", relevance: "Guides diuresis, PEEP, and fluid tolerance.", references: ["Volpicelli G et al. ICM 2012."] },
      { id: "pleural-thickening", name: "Pleural Thickening / Irregularity", definition: "Fragmented, thickened (> 2–3 mm), uneven pleural line.", acquisition: "Linear probe at pleural depth.", appearance: "Coarse, interrupted pleural interface with subpleural micro-consolidations.", interpretation: "Inflammatory/infectious alveolar injury (ARDS, COVID-19/viral pneumonia, fibrosis).", differential: "ARDS vs cardiogenic pulmonary oedema (smooth pleura).", pitfalls: "Over-gain can mimic thickening.", relevance: "Helps differentiate ARDS from pure hydrostatic oedema.", references: ["Lichtenstein D et al. Chest 2008."] },
      { id: "absent-sliding", name: "Absent Lung Sliding ('Barcode / Stratosphere' Sign)", definition: "Complete absence of visceral-parietal movement.", acquisition: "Linear probe at most anterior-superior chest point in supine patient.", appearance: "Static pleural line; M-mode shows uniform horizontal lines ('Barcode').", interpretation: "Pneumothorax, apnoea, mainstem intubation, severe hyperinflation, or pleurodesis.", differential: "MUST check for lung pulse, B-lines, or lung point — never diagnose PTX from absent sliding alone!", pitfalls: "Mainstem intubation & apnoea abolish sliding without pneumothorax.", relevance: "High sensitivity for PTX (~95%), low specificity alone.", references: ["Lichtenstein D. Ann Intensive Care 2014."] },
      { id: "lung-point", name: "Lung Point", definition: "Transition point where normal lung sliding intermittently touches collapsed pneumothorax air space.", acquisition: "Sweep laterally from anterior absent-sliding zone.", appearance: "Alternating seashore/sliding and barcode/absent sliding within one view.", interpretation: "100% specific for pneumothorax (when present).", differential: "Rules in PTX; absent in massive/total lung collapse.", pitfalls: "Massive tension PTX with complete collapse may have NO lung point — treat clinically!", relevance: "Estimates PTX size and confirms diagnosis.", references: ["Lichtenstein D et al. Intensive Care Med 2000."] },
      { id: "subpleural-consol", name: "Subpleural Consolidation", definition: "Small (< 1 cm) hypoechoic wedge-shaped subpleural defects ('Shred sign').", acquisition: "Linear/curvilinear over painful or B-line zones.", appearance: "Irregular serrated ('shredded') boundary with aerated lung.", interpretation: "Inflammatory pneumonia, ARDS, or peripheral pulmonary infarction.", differential: "Pneumonia, ARDS, PE infarction.", pitfalls: "Needs clinical/D-dimer/echo correlation for PE.", relevance: "Supports infectious/inflammatory over pure cardiogenic cause.", references: ["Volpicelli G et al. ICM 2012."] },
      { id: "tissue-sign", name: "Tissue-Like Sign (Hepatisation)", definition: "Fluid-filled, non-aerated lung parenchyma resembling liver/spleen echotexture.", acquisition: "Posterolateral alveolar/pleural syndrome (PLAPS) point.", appearance: "Solid organ-like wedge without A-lines.", interpretation: "Lobar consolidation or severe compressive atelectasis.", differential: "Pneumonia vs resorption/compressive atelectasis.", pitfalls: "Look at air bronchograms (dynamic vs static) to distinguish pneumonia vs atelectasis.", relevance: "Rapid bedside diagnosis of lobar pneumonia.", references: ["Lichtenstein D. Chest 2015."] },
      { id: "dyn-air-broncho", name: "Dynamic Air Bronchograms", definition: "Punctate/linear hyperechoic air spots inside consolidated lung moving > 1 mm centrifugally with inspiration.", acquisition: "PLAPS / consolidated region.", appearance: "Sparkling white branching lines advancing during inspiration.", interpretation: "Patent airways -> strongly supports infectious pneumonia over obstructive atelectasis.", differential: "Pneumonia vs compressive atelectasis.", pitfalls: "Requires inspiratory effort or mechanical breath.", relevance: "High specificity for pneumonia (~94%).", references: ["Lichtenstein D et al. Intensive Care Med 2009."] },
      { id: "static-air-broncho", name: "Static Air Bronchograms", definition: "Trapped air columns within consolidated lung that do NOT move with respiration.", acquisition: "PLAPS zone.", appearance: "Stationary bright dots/lines inside hepatised lung.", interpretation: "Non-patent/obstructed airway -> favours atelectasis (can also occur in some pneumonias).", differential: "Mucus plug / obstructive atelectasis vs pneumonia.", pitfalls: "Does not definitively rule out pneumonia.", relevance: "Prompts bronchoscopy/physiotherapy if mucus plugging suspected.", references: ["Lichtenstein D et al. ICM 2009."] },
      { id: "pleural-effusion", name: "Simple Pleural Effusion", definition: "Anechoic fluid collection in dependent pleural space ('Quad sign' & 'Sinusoid sign' on M-mode).", acquisition: "Posterolateral chest above diaphragm ('curtain sign' replaced by spine sign).", appearance: "Anechoic space bounded by chest wall, lung, and visceral pleura.", interpretation: "Transudate or uncomplicated exudate.", differential: "Heart failure, hypoalbuminaemia, parapneumonic effusion.", pitfalls: "Confirm diaphragm & liver/spleen BEFORE thoracentesis; look for thoracic 'Spine sign'.", relevance: "Guides safe ultrasound-guided thoracentesis.", references: ["Lichtenstein D. Chest 2015."] },
      { id: "complex-effusion", name: "Complex / Septated Pleural Effusion", definition: "Pleural fluid containing swirling echogenic debris ('plankton sign'), septations, or fibrin loculations.", acquisition: "PLAPS / posterior chest.", appearance: "Strands, loculi, or homogeneous echogenicity (haemothorax/empyema).", interpretation: "Exudate, empyema, or haemothorax.", differential: "Empyema, haemothorax, malignant effusion.", pitfalls: "Simple anechoic fluid does NOT exclude exudate.", relevance: "Guides early chest tube / surgical / fibrinolytic planning.", references: ["BTS Pleural Disease Guideline 2023."] }
    ].map(f => ({ ...f, schematicSvg: buildEchoSvg("lung", f.name) })),
    protocols: [
      { id: "blue", name: "BLUE Protocol (Bedside Lung Ultrasound in Emergency)", context: "Rapid (< 3 min) diagnostic decision tree for acute respiratory failure (A-profile, B-profile, A/B, C-profile + DVT + PLAPS). Limitations: Designed for acute dyspnoea presentation; does not replace CT/echocardiography in complex ICU patients." },
      { id: "falls", name: "FALLS Protocol (Fluid Administration Limited by Lung Sonography)", context: "Uses sequential lung B-line emergence as an endpoint for fluid therapy in undifferentiated shock after ruling out obstructive/cardiogenic shock. Limitations: Assumes normal baseline A-profile; ARDS/pneumonia B-lines confound fluid tolerance." },
      { id: "ards-lung", name: "ARDS Lung Ultrasound Assessment", context: "Heterogeneous bilateral B-lines, spared areas, irregular/thickened pleura, subpleural consolidations, and posterior PLAPS. Limitations: Cannot distinguish ARDS from multifocal pneumonia without clinical/PaO2:FiO2 criteria." },
      { id: "pulm-oedema", name: "Cardiogenic Pulmonary Oedema", context: "Symmetric bilateral >= 3 B-lines (B-profile) with smooth thin pleura and preserved sliding + cardiac LV/diastolic dysfunction. Limitations: Dialysis/fluid overload mimics cardiogenic B-profile." },
      { id: "ptx-proto", name: "Pneumothorax Exclusion / Confirmation", context: "Presence of lung sliding OR B-lines OR lung pulse excludes PTX at that site. Absent sliding + A-lines + Lung Point confirms PTX. Limitations: Pleural adhesions, bullae, and apnoea mimic absent sliding." },
      { id: "effusion-proto", name: "Pleural Effusion & Safe Drainage", context: "Identify diaphragm, liver/spleen, lung edge, 'Spine sign', and intercostal pocket >= 15 mm before needle entry." },
      { id: "consol-proto", name: "Consolidation & Pneumonia vs Atelectasis", context: "Tissue-like hepatisation + Shred sign + Dynamic air bronchograms support pneumonia; Static bronchograms + volume loss support atelectasis." }
    ]
  };

  const HAEMODYNAMICS_DATA = {
    ivc: {
      anatomy: "Retroperitoneal, thin-walled venous conduit draining into the right atrium; enters posteromedial RA after traversing liver.",
      acquisition: "Subcostal sagittal long-axis view, marker to head (12 o'clock), measure 1–2 cm distal to hepatic vein / RA junction.",
      thresholds: "ASE RAP Estimation: <= 2.1 cm & > 50% sniff collapse -> ~3 mmHg; > 2.1 cm & < 50% collapse -> ~15 mmHg; intermediate -> ~8 mmHg.",
      spontaneousVsPpv: "Spontaneous breathing: negative intrathoracic pressure collapses IVC in inspiration (Collapsibility Index = (Max-Min)/Max). Positive-pressure ventilation: positive intrathoracic pressure distends IVC in inspiration (Distensibility Index = (Max-Min)/Min, cutoff ~12–18% in passive CMV >= 8 mL/kg).",
      pitfalls: "1) Confusing IVC with pulsatile aorta. 2) Lateral cylinder/tangent underestimation. 3) High PEEP, RV failure, severe TR, tamponade, and intra-abdominal hypertension cause a fixed dilated IVC regardless of intravascular volume! 4) Extreme inspiratory effort in dyspnoea causes false collapse."
    },
    venousDoppler: [
      { id: "hepatic", name: "Hepatic Vein Doppler", acquisition: "Subcostal or right intercostal window, PW Doppler in middle/right hepatic vein (~2–4 cm from IVC) + simultaneous ECG.", normal: "Triphasic waveform: large antegrade Systolic (S) wave > Diastolic (D) wave (both below baseline), small retrograde A-wave.", abnormal: "Mild: S < D (systolic blunting). Severe: S-wave reversal (above baseline) during ventricular systole." },
      { id: "portal", name: "Portal Vein Doppler", acquisition: "Right mid-axillary intercostal window, PW Doppler in main portal vein; lower Nyquist scale (20–30 cm/s).", normal: "Continuous monophasic hepatopetal flow above baseline; Pulsatility Fraction (PF = (Vmax-Vmin)/Vmax) < 30%.", abnormal: "Mild: PF 30–49%. Severe: PF >= 50% (marked pulsatility or systolic flow reversal)." },
      { id: "intrarenal", name: "Intrarenal Venous Doppler", acquisition: "Right/left flank coronal view, color Doppler on interlobar/arcuate vessels at corticomedullary junction; PW at low scale (15–20 cm/s).", normal: "Continuous monophasic venous flow below baseline throughout cardiac cycle.", abnormal: "Mild: Biphasic (distinct S and D waves). Severe: Monophasic diastolic-only flow (S-wave completely absent)." }
    ],
    vexus: {
      concept: "Venous Excess Ultrasound Score (VExUS) quantifies systemic venous hypertension transmitted to end-organs (liver, gut, kidneys) when right atrial pressure rises beyond venous compliance.",
      grading: [
        "Grade 0 (No Congestion): IVC < 2.0 cm.",
        "Grade 1 (Mild Congestion): IVC >= 2.0 cm AND normal/only mild abnormalities (no severe venous waveform).",
        "Grade 2 (Moderate Congestion): IVC >= 2.0 cm AND EXACTLY ONE severe venous Doppler abnormality (Hepatic S-reversal OR Portal PF >= 50% OR Intrarenal diastolic-only).",
        "Grade 3 (Severe Congestion): IVC >= 2.0 cm AND >= TWO severe venous Doppler abnormalities."
      ],
      keyDistinctions: [
        { term: "Venous Congestion", def: "Elevated downstream venous/organ pressure (VExUS >= 2) causing tissue oedema and AKI risk — NOT synonymous with fluid responsiveness!" },
        { term: "Fluid Responsiveness", def: "Stroke volume / LVOT VTI increases >= 10–15% after a preload challenge (PLR or fluid bolus). A congested patient CAN still be fluid-responsive on the Starling curve, yet fluid may worsen organ oedema!" },
        { term: "Fluid Tolerance", def: "The degree to which lungs (B-lines) and systemic organs (VExUS) can accommodate additional fluid without developing pulmonary or venous congestion." },
        { term: "Cardiac Preload", def: "End-diastolic myocardial sarcomere stretch / LVEDV (static pressure/volume, not equal to responsiveness)." },
        { term: "Cardiac Output", def: "Total blood flow (SV x HR L/min) perfusing tissues." }
      ],
      confounders: "Chronic cirrhosis/portal hypertension (false-abnormal portal pulsatility or dampened hepatic vein), severe TR (systolic hepatic reversal even without volume overload), CKD/renal parenchymal disease, high PEEP.",
      reference: "Beaubien-Souligny W et al. Ultrasound J 2020;12:16."
    },
    shockPhenotypes: [
      { type: "Hypovolaemic Shock", echo: "Hyperdynamic small LV ('kissing' papillary muscles in PSAX), small collapsing IVC, low LVOT VTI, A-profile lungs." },
      { type: "Cardiogenic Shock", echo: "Severely reduced LVEF (or acute severe MR/VSR), dilated LV, low LVOT VTI, elevated E/e', B-profile lungs, plethoric IVC." },
      { type: "Obstructive Shock", echo: "Tamponade: pericardial effusion + diastolic RV/RA collapse + plethoric IVC. Massive PE: dilated RV (RV/LV >= 1), septal D-sign, McConnell's sign, low TAPSE. Tension PTX: absent lung sliding + lung point." },
      { type: "Distributive / Vasoplegic Shock", echo: "Normal or hyperdynamic LV (early sepsis), normal/high CO with low SVR, or sepsis-induced cardiomyopathy (reversible biventricular dysfunction)." }
    ]
  };

  const DIAPHRAGM_DATA = {
    anatomy: "Dome-shaped musculotendinous partition innervated by C3–C5 phrenic nerves; inspected at the Zone of Apposition (ZOA) where it abuts the lower rib cage (8th–10th ICS, anterior-mid axillary line) and subcostal hemidiaphragm domes.",
    excursion: {
      probe: "Phased-array or curvilinear (2–5 MHz) at right/left subcostal margin (liver/spleen window), angled cranially/medially.",
      mode: "B-mode to locate posterior hemidiaphragm, then M-mode cursor perpendicular to diaphragmatic dome.",
      normal: "Quiet/SBT breathing: >= 1.0–1.5 cm (deep breathing > 4 cm). Dysfunction threshold typically < 1.0 cm during unassisted SBT.",
      confounder: "CRITICAL: Excursion CANNOT assess intrinsic diaphragm strength during Positive Pressure Ventilation (PSV/CMV) because ventilator pressure passively pushes the diaphragm downward!"
    },
    thickeningFraction: {
      probe: "High-frequency Linear probe (7–12 MHz) at Zone of Apposition (8th–10th ICS, mid-axillary line).",
      appearance: "Three-layer structure (hyperechoic pleura, hypoechoic diaphragm muscle, hyperechoic peritoneum) between ribs.",
      formula: "DTF (%) = [(T_insp - T_exp) / T_exp] x 100",
      normal: "Resting T_exp ~ 1.5–2.5 mm; normal SBT DTF >= 20–30%. Values < 20% suggest diaphragmatic dysfunction/atrophy."
    },
    weaningLimitations: "Diaphragm ultrasound is an adjunct only — NEVER use excursion or DTF as a standalone predictor of extubation success. Extubation outcome depends on airway patency/cuff-leak, cough strength, secretion burden, cardiac weaning-induced pulmonary oedema (E/e', B-lines), and gas exchange."
  };

  const CASE_LIBRARY = [
    {
      id: "lv-systolic-dysfunction",
      title: "Acute Decompensated LV Systolic Failure",
      label: "Simulated Educational Case",
      presentation: "64-year-old male with dyspnoea, diaphoresis, and hypotension (BP 82/54 mmHg) 48 hours after anterior STEMI.",
      history: "Hypertension, diabetes; delayed PCI.",
      exam: "Bibasal crackles, S3 gallop, cool extremities, SpO2 88% on 6 L/min O2.",
      haemodynamics: "HR 112 bpm, BP 82/54 mmHg, Lactate 4.1 mmol/L.",
      viewType: "plax",
      viewName: "Parasternal Long Axis (PLAX) & A4C",
      qView: "Parasternal Long Axis (PLAX)",
      qFindings: "Dilated, globally hypokinetic LV with anterior/apical akinesia, wide E-point septal separation (EPSS > 15 mm), and reduced aortic valve excursion.",
      qInterpret: "Severe LV systolic dysfunction / Cardiogenic Shock (SCAI Stage C); avoid aggressive fluid boluses.",
      explanation: "Reduced forward LVOT VTI (< 12 cm) and elevated E/e' confirm low-output cardiogenic shock with elevated filling pressures. Bilateral B-lines indicate pulmonary venous congestion.",
      correlation: "Initiate inotropic support (dobutamine/milrinone +/- norepinephrine for MAP), gentle diuresis once perfused, and urgent cardiology/MCS evaluation.",
      pitfalls: "Giving empirical 30 mL/kg sepsis fluid bolus without echo would precipitate flash pulmonary oedema.",
      references: ["van Diepen S et al. AHA Cardiogenic Shock Statement, Circulation 2017."]
    },
    {
      id: "rv-failure",
      title: "Acute Right Ventricular Failure in ARDS",
      label: "Simulated Educational Case",
      presentation: "52-year-old female on CMV (PEEP 16 cmH2O, Pplat 32 cmH2O) develops sudden hypotension and rising CVP (19 mmHg).",
      history: "Severe bacterial pneumonia / ARDS day 3.",
      exam: "Elevated JVP, clear heart sounds, oliguria.",
      haemodynamics: "HR 118 bpm, BP 78/48 mmHg, CVP 19 mmHg.",
      viewType: "psax",
      viewName: "PSAX Papillary Level & A4C",
      qView: "Parasternal Short Axis (PSAX) – Papillary Muscle Level",
      qFindings: "RV basal dilatation (RV/LV >= 1.0), interventricular septal flattening ('D-sign') throughout systole, and reduced TAPSE (11 mm).",
      qInterpret: "Acute Cor Pulmonale / RV Pressure Overload exacerbated by high airway pressures.",
      explanation: "High PEEP & driving pressure increase pulmonary vascular resistance (PVR), causing RV afterload mismatch and septal shift impairing LV filling.",
      correlation: "Reduce driving pressure/PEEP if feasible, correct hypercapnia/acidosis/hypoxia, prone positioning, and support MAP with norepinephrine +/- inhaled pulmonary vasodilators.",
      pitfalls: "Aggressive fluid loading further over-distends the RV and worsens LV compression via ventricular interdependence.",
      references: ["Mekontso Dessap A et al. Intensive Care Med 2016."]
    },
    {
      id: "cardiac-tamponade",
      title: "Post-Cardiac Surgery Tamponade",
      label: "Simulated Educational Case",
      presentation: "58-year-old male 12 hours post-AVR with sudden chest drain cessation, tachycardia, and refractory hypotension.",
      history: "Aortic valve replacement on CPB.",
      exam: "Distended neck veins, muffled heart sounds, pulsus paradoxus 18 mmHg.",
      haemodynamics: "HR 126 bpm, BP 70/50 mmHg, CVP 22 mmHg.",
      viewType: "subcostal",
      viewName: "Subcostal Four Chamber",
      qView: "Subcostal Four Chamber View",
      qFindings: "Circumferential pericardial effusion/clot anterior to descending aorta with diastolic RV free-wall collapse and plethoric non-collapsing IVC.",
      qInterpret: "Cardiac Tamponade — obstructive shock physiology requiring immediate decompression.",
      explanation: "Pericardial pressure exceeds intracardiac diastolic pressures, impairing RA/RV filling and reducing stroke volume.",
      correlation: "Urgent surgical re-exploration / pericardiocentesis; maintain preload & heart rate and avoid positive-pressure over-ventilation before drainage.",
      pitfalls: "Mistaking left pleural effusion (posterior to descending aorta) for pericardial effusion, or localized post-op clot behind LA.",
      references: ["Klein AL et al. ASE Pericardial Disease Guidelines, JASE 2013."]
    },
    {
      id: "massive-pe",
      title: "High-Risk Massive Pulmonary Embolism",
      label: "Simulated Educational Case",
      presentation: "44-year-old post-orthopaedic female develops acute dyspnoea, syncope, and shock on day 5.",
      history: "Femoral fracture fixation, missed DVT prophylaxis.",
      exam: "Tachypnoea (RR 32/min), SpO2 84%, clear lungs.",
      haemodynamics: "HR 132 bpm, BP 76/52 mmHg.",
      viewType: "apical",
      viewName: "Apical Four Chamber (A4C) & PSAX",
      qView: "Apical Four Chamber (A4C)",
      qFindings: "Severely dilated RV (RV/LV > 1.0), McConnell's sign (RV free-wall akinesia with preserved apical contraction), septal flattening, and A-profile lungs.",
      qInterpret: "Obstructive shock consistent with High-Risk Pulmonary Embolism (correlate with CTPA / DVT compression ultrasound).",
      explanation: "Abrupt pulmonary arterial obstruction spikes RV afterload while LV appears small and underfilled.",
      correlation: "Immediate anticoagulation, systemic thrombolysis / PERT mechanical thrombectomy per ESC PE guidelines, cautious norepinephrine.",
      pitfalls: "McConnell's sign can also occur in RV myocardial infarction — integrate with clinical/ECG context.",
      references: ["Konstantinides SV et al. ESC Acute PE Guidelines, Eur Heart J 2020."]
    },
    {
      id: "septic-shock",
      title: "Hyperdynamic Distributive Septic Shock",
      label: "Simulated Educational Case",
      presentation: "67-year-old female with perforated diverticulitis, fever (39.1°C), warm peripheries, and MAP 54 mmHg.",
      history: "Faecal peritonitis post-laparotomy.",
      exam: "Bounding pulses, warm skin, CRT 4 seconds.",
      haemodynamics: "HR 116 bpm, BP 82/40 mmHg (MAP 54), Lactate 3.8 mmol/L.",
      viewType: "apical",
      viewName: "Apical Five Chamber (A5C) & PLAX",
      qView: "Apical Five Chamber (A5C)",
      qFindings: "Hyperdynamic LV (EF ~70%), high LVOT VTI (24 cm -> CO ~7.8 L/min), low calculated SVR, and clear A-lines.",
      qInterpret: "Hyperdynamic vasoplegic/distributive septic shock; vasopressor-dependent afterload deficit.",
      explanation: "Profound systemic vasodilation lowers afterload, producing high forward CO despite low MAP.",
      correlation: "Early norepinephrine titration to MAP >= 65 mmHg + source control + antimicrobials; test PLR before extra fluid boluses.",
      pitfalls: "Up to 30–50% of septic shock patients later develop sepsis-induced cardiomyopathy — perform serial echo reassessment.",
      references: ["Evans L et al. Surviving Sepsis Campaign 2021."]
    },
    {
      id: "cardiogenic-oedema",
      title: "Flash Cardiogenic Pulmonary Oedema",
      label: "Simulated Educational Case",
      presentation: "72-year-old hypertensive male presents with acute orthopnoea, pink frothy sputum, and BP 210/115 mmHg.",
      history: "CKD stage 3, missed antihypertensives.",
      exam: "Diffuse crackles bilaterally, RR 34/min, SpO2 82%.",
      haemodynamics: "HR 110 bpm, BP 210/115 mmHg.",
      viewType: "lung",
      viewName: "Anterior/Lateral Lung Zones + A4C",
      qView: "Anterior Thoracic Lung Ultrasound + A4C",
      qFindings: "Diffuse bilateral confluent B-lines with smooth thin pleural line, preserved lung sliding, concentric LVH, and E/e' = 19.",
      qInterpret: "Acute hypertensive cardiogenic pulmonary oedema (sympathetic crashing acute pulmonary oedema).",
      explanation: "Acute afterload surge impairs LV diastolic relaxation, spiking LA pressure and alveolar fluid extravasation.",
      correlation: "Immediate NIV (CPAP/BiPAP), IV nitroglycerin afterload reduction, and IV loop diuretic.",
      pitfalls: "Smooth pleural line & homogeneous B-lines distinguish this from irregular-pleura ARDS.",
      references: ["Volpicelli G et al. ICM 2012; McDonagh TA et al. ESC HF 2021."]
    },
    {
      id: "hypovolaemia",
      title: "Severe Haemorrhagic Hypovolaemia",
      label: "Simulated Educational Case",
      presentation: "29-year-old polytrauma male post-splenic injury with tachycardia and falling blood pressure.",
      history: "Blunt abdominal trauma.",
      exam: "Pale, diaphoretic, flat neck veins, cold extremities.",
      haemodynamics: "HR 134 bpm, BP 78/48 mmHg, Hb 6.8 g/dL.",
      viewType: "ivc",
      viewName: "Subcostal IVC & PSAX",
      qView: "Subcostal IVC & PSAX Papillary Level",
      qFindings: "Small collapsed IVC (< 0.8 cm) with > 70% collapse, 'kissing' papillary muscles in PSAX, low LVOT VTI (11 cm), and positive FAST free fluid.",
      qInterpret: "Severe hypovolaemic / haemorrhagic shock requiring blood-product resuscitation and surgical haemostasis.",
      explanation: "Markedly diminished venous return empties LV end-diastolic volume and collapses IVC.",
      correlation: "Activate MTP (1:1:1 PRBC:FFP:Platelets), tranexamic acid, and immediate surgical/IR bleeding control.",
      pitfalls: "Do not confuse hyperdynamic 'empty' LV with adequate cardiac output — LVOT VTI is actually very low!",
      references: ["Cecconi M et al. Intensive Care Med 2014."]
    },
    {
      id: "venous-congestion",
      title: "Severe Venous Congestion (VExUS Grade 3) & AKI",
      label: "Simulated Educational Case",
      presentation: "66-year-old post-cardiac surgery patient with rising creatinine (2.8 mg/dL) and oliguria despite MAP 72 mmHg.",
      history: "Positive cumulative fluid balance +6.5 L over 4 days.",
      exam: "Peripheral oedema, JVP 14 cm, CVP 18 mmHg.",
      haemodynamics: "HR 88 bpm, MAP 72 mmHg, CVP 18 mmHg.",
      viewType: "doppler",
      viewName: "Subcostal IVC + Hepatic/Portal/Intrarenal Doppler",
      qView: "VExUS Multi-Organ Venous Doppler",
      qFindings: "IVC 2.5 cm (< 20% variation), Hepatic vein systolic S-wave reversal, Portal vein pulsatility fraction 65%, and Intrarenal diastolic-only flow.",
      qInterpret: "VExUS Grade 3 (Severe Systemic Venous Congestion) driving congestive AKI.",
      explanation: "Elevated right atrial pressure is transmitted backward to hepatic, splanchnic, and encapsulated renal parenchyma, reducing renal perfusion gradient (MAP - CVP).",
      correlation: "Stop further fluid boluses; initiate active de-resuscitation (loop diuretics +/- ultrafiltration/CRRT) while maintaining MAP.",
      pitfalls: "Treating oliguria with repeated fluid boluses worsens renal capsule oedema and AKI.",
      references: ["Beaubien-Souligny W et al. Ultrasound J 2020."]
    },
    {
      id: "ards-case",
      title: "Severe ARDS with Heterogeneous Lung POCUS",
      label: "Simulated Educational Case",
      presentation: "38-year-old male with severe influenza pneumonia, PaO2/FiO2 95 mmHg on FiO2 0.85, PEEP 14 cmH2O.",
      history: "5 days of progressive fever and hypoxaemia.",
      exam: "Bilateral coarse crepitations, intubated & sedated.",
      haemodynamics: "HR 102 bpm, MAP 68 mmHg on low-dose norepinephrine.",
      viewType: "lung",
      viewName: "Multi-Zone Thoracic Ultrasound",
      qView: "Anterior/Lateral/PLAPS Lung Ultrasound",
      qFindings: "Non-homogeneous B-lines with spared normal zones, fragmented/thickened pleural line, subpleural consolidations, and bilateral posterior PLAPS.",
      qInterpret: "ARDS lung ultrasound pattern (differentiates from smooth-pleura cardiogenic oedema).",
      explanation: "Inflammatory alveolar-capillary injury produces patchy consolidation and pleural irregularity.",
      correlation: "Lung-protective ventilation (4–8 mL/kg PBW, Pplat <= 30, Delta P < 15), prone positioning >= 12–16 h/day, and serial RV echo screening.",
      pitfalls: "Monitor for acute cor pulmonale as PEEP rises.",
      references: ["ESICM ARDS Guidelines 2023; Volpicelli G et al. ICM 2012."]
    },
    {
      id: "pneumothorax-case",
      title: "Post-Central Line Iatrogenic Pneumothorax",
      label: "Simulated Educational Case",
      presentation: "49-year-old ventilated patient develops sudden peak airway pressure rise (42 cmH2O), SpO2 85%, and hypotension 10 min after right IJ CVC attempt.",
      history: "Difficult right internal jugular cannulation.",
      exam: "Decreased right breath sounds, hyperresonance.",
      haemodynamics: "HR 128 bpm, BP 74/48 mmHg.",
      viewType: "lung",
      viewName: "Right Anterior Thoracic Window (Linear Probe)",
      qView: "Anterior Lung Ultrasound + M-Mode",
      qFindings: "Absent lung sliding on right anterior chest, exclusive A-lines, absent lung pulse, 'Barcode/Stratosphere' M-mode sign, and Lung Point at mid-axillary line.",
      qInterpret: "Right-sided Pneumothorax with haemodynamic compromise (tension physiology suspected).",
      explanation: "Intrapleural air separates visceral and parietal pleura, abolishing sliding and B-lines; Lung Point confirms the air-lung boundary.",
      correlation: "Immediate needle/finger thoracostomy decompression followed by intercostal chest drain without waiting for CXR if unstable.",
      pitfalls: "In extremis tension PTX, do NOT delay decompression to hunt for a Lung Point.",
      references: ["Lichtenstein D. Ann Intensive Care 2014."]
    },
    {
      id: "pleural-effusion-case",
      title: "Large Simple Pleural Effusion Impending Weaning Failure",
      label: "Simulated Educational Case",
      presentation: "61-year-old post-abdominal surgery patient fails two spontaneous breathing trials with hypoxaemia and dullness at right base.",
      history: "Post-op day 7, persistent basal opacity on supine CXR.",
      exam: "Absent breath sounds right lower zone.",
      haemodynamics: "HR 92 bpm, BP 128/76 mmHg.",
      viewType: "lung",
      viewName: "Right PLAPS Window",
      qView: "Right Posterolateral (PLAPS) Thoracic View",
      qFindings: "Large anechoic pleural effusion (> 4.5 cm depth), compressive atelectatic lung floating ('jellyfish sign'), positive thoracic 'Spine sign', and M-mode 'Sinusoid sign'.",
      qInterpret: "Large simple pleural effusion causing compressive basal atelectasis and impaired oxygenation.",
      explanation: "Fluid creates an acoustic window revealing thoracic vertebral bodies above the diaphragm ('Spine sign').",
      correlation: "Ultrasound-guided thoracentesis/pigtail drainage after marking diaphragm/liver depth.",
      pitfalls: "Always confirm liver/diaphragm position in expiration before needle insertion to prevent subdiaphragmatic injury.",
      references: ["BTS Pleural Disease Guideline 2023."]
    }
  ].map(c => ({ ...c, schematicSvg: buildEchoSvg(c.viewType, c.viewName) }));

  const LEARNING_QUIZZES = [
    { id: "q-plax-eff", level: "Beginner", q: "In PLAX, how is a pericardial effusion reliably distinguished from a left pleural effusion?", opts: ["Pericardial effusion tracks ANTERIOR to the descending thoracic aorta", "Pericardial effusion tracks POSTERIOR to the descending thoracic aorta", "Left pleural effusion always causes RV systolic collapse", "Both always surround the IVC"], ans: 0, exp: "The descending thoracic aorta lies posterior to the left atrium outside the pericardial sac; pericardial fluid tracks anterior to it, whereas left pleural fluid tracks posterior to it." },
    { id: "q-tapse", level: "Beginner", q: "Which M-mode TAPSE value indicates impaired RV longitudinal systolic function per ASE 2015 guidelines?", opts: ["< 24 mm", "< 17 mm", "> 20 mm", "< 30 mm"], ans: 1, exp: "ASE/EACVI 2015 defines TAPSE < 17 mm (measured at the lateral tricuspid annulus in A4C) as abnormal RV longitudinal systolic function." },
    { id: "q-vexus", level: "Intermediate", q: "A patient has an IVC of 2.4 cm (< 15% variation), hepatic vein systolic S-wave reversal, and portal vein pulsatility fraction of 62%. What is the VExUS grade?", opts: ["Grade 0", "Grade 1", "Grade 2", "Grade 3 (Severe Congestion)"], ans: 3, exp: "IVC >= 2.0 cm PLUS >= 2 severe venous Doppler abnormalities (hepatic S-reversal + portal PF >= 50%) defines VExUS Grade 3 (Severe Venous Congestion)." },
    { id: "q-diaph", level: "Advanced", q: "Why is diaphragmatic excursion unreliable for assessing intrinsic diaphragm strength during Pressure Support Ventilation (PSV 14 cmH2O)?", opts: ["PSV causes false B-lines", "Positive inspiratory ventilator pressure passively pushes the diaphragm downward", "M-mode cannot detect excursion on PSV", "Linear probes cannot penetrate liver"], ans: 1, exp: "During assisted/controlled mechanical ventilation, positive airway pressure passively displaces the diaphragm caudally regardless of patient inspiratory muscle strength." }
  ];

  const PROBE_POSITIONS = [
    { id: "plax", label: "PLAX (L 3rd–4th ICS)", marker: "Right Shoulder (10–11 o'clock)", tilt: "Perpendicular to chest wall", viewId: "plax", hint: "Opens LVOT, AoV, MV, LA, and Descending Aorta." },
    { id: "psax", label: "PSAX (L 3rd–4th ICS)", marker: "Left Shoulder (1–2 o'clock)", tilt: "Fan base-to-apex (AoV -> MV -> Papillary)", viewId: "psax-pm", hint: "Circular LV 'doughnut' + crescentic RV ('D-sign' check)." },
    { id: "apical", label: "Apical (5th ICS MCL/AAL)", marker: "Left Axilla (3 o'clock)", tilt: "Aim toward right scapula; drop tail for A5C", viewId: "a4c", hint: "4-chamber comparison, TAPSE, E/e', and A5C LVOT VTI." },
    { id: "subcostal", label: "Subcostal (Subxiphoid)", marker: "Left (3 o'clock) / Head (12 o'clock for IVC)", tilt: "Flatten 15–30° under xiphoid through liver", viewId: "subcostal-4c", hint: "ICU rescue window, tamponade, and IVC assessment." },
    { id: "suprasternal", label: "Suprasternal Notch", marker: "Left Jaw/Ear (1–2 o'clock)", tilt: "Aim inferiorly into superior mediastinum", viewId: "suprasternal-arch", hint: "Candy-cane aortic arch & descending aorta flow reversal." }
  ];

  const api = {
    CARDIAC_VIEWS,
    LUNG_DATA,
    HAEMODYNAMICS_DATA,
    DIAPHRAGM_DATA,
    CASE_LIBRARY,
    LEARNING_QUIZZES,
    PROBE_POSITIONS,
    buildEchoSvg
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (root) {
    root.KN_ECHO_DATA = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
