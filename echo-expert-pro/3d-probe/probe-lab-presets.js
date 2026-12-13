/**
 * Curated Cardiac Echo Presets & Local Ultrasound Library Metadata (probe-lab-presets.js)
 * All 12 standard echocardiographic presets with anatomically plausible 3D chest coordinates,
 * probe orientation angles, target structures, and 7-step guided acquisition instructions.
 */
export const ECHO_3D_PRESETS = [
  {
    id: "plax",
    group: "Parasternal",
    name: "Parasternal Long Axis (PLAX)",
    pos: [-0.24, 0.24, 0.84],
    rotDeg: { rx: -8, ry: 12, rz: -38 },
    markerText: "Right Shoulder (10–11 o'clock)",
    windowLabel: "Left 3rd–4th ICS Parasternally",
    highlights: ["heart", "aorta", "lv"],
    structures: ["RVOT", "Interventricular Septum", "LV Cavity", "Mitral Valve", "LVOT & Aortic Valve", "Left Atrium", "Descending Thoracic Aorta"],
    steps: [
      "Position patient left lateral decubitus (30–45°) or supine if ventilated.",
      "Identify the left parasternal 3rd–4th intercostal space.",
      "Place phased-array probe gently on the chest wall.",
      "Orient indicator marker toward patient's RIGHT shoulder (10–11 o'clock).",
      "Adjust tilt slightly medially/inferiorly to elongate LV without foreshortening.",
      "Identify RVOT anteriorly, MV, AoV, LA, and descending aorta.",
      "Review PLAX educational view & pericardial vs pleural landmark."
    ],
    explanation: "Primary overview of LV systolic function, LVOT diameter, aortic root, mitral valve, and pericardial effusion (anterior to descending aorta)."
  },
  {
    id: "psax-av",
    group: "Parasternal",
    name: "PSAX – Aortic Valve Level",
    pos: [-0.22, 0.28, 0.84],
    rotDeg: { rx: -18, ry: 10, rz: 48 },
    markerText: "Left Shoulder (1–2 o'clock)",
    windowLabel: "Left 3rd–4th ICS (Base Tilt)",
    highlights: ["heart", "aorta"],
    structures: ["Aortic Valve (RCC/LCC/NCC)", "LA", "Interatrial Septum", "RA", "Tricuspid Valve", "RVOT", "Pulmonary Valve"],
    steps: [
      "Acquire PLAX baseline window at L 3rd–4th ICS.",
      "Rotate probe 90° clockwise so marker points to LEFT shoulder (1–2 o'clock).",
      "Tilt beam superiorly toward base until tri-leaflet 'Mercedes-Benz' AoV appears.",
      "Verify RA, TV, RVOT, and PV wrapping around central AoV."
    ],
    explanation: "Evaluates aortic valve cusps (tricuspid vs bicuspid), RVOT, pulmonary valve, and TR jet."
  },
  {
    id: "psax-mv",
    group: "Parasternal",
    name: "PSAX – Mitral Valve Level",
    pos: [-0.24, 0.22, 0.84],
    rotDeg: { rx: -4, ry: 12, rz: 48 },
    markerText: "Left Shoulder (1–2 o'clock)",
    windowLabel: "Left 3rd–4th ICS (Mitral Plane)",
    highlights: ["heart", "lv"],
    structures: ["Anterior Mitral Leaflet", "Posterior Mitral Leaflet", "Basal LV", "Crescentic RV"],
    steps: [
      "Rotate probe 90° clockwise from PLAX (marker to left shoulder).",
      "Fan slightly inferiorly from AoV until mitral leaflets open in 'fish-mouth' view."
    ],
    explanation: "Evaluates mitral leaflet mobility, commissural fusion, and basal LV segments."
  },
  {
    id: "psax-pm",
    group: "Parasternal",
    name: "PSAX – Papillary Muscle Level",
    pos: [-0.26, 0.14, 0.85],
    rotDeg: { rx: 8, ry: 14, rz: 48 },
    markerText: "Left Shoulder (1–2 o'clock)",
    windowLabel: "Left 4th ICS (Mid-Ventricular)",
    highlights: ["heart", "lv", "rv"],
    structures: ["Circular Mid-LV", "Anterolateral Papillary Muscle", "Posteromedial Papillary Muscle", "Interventricular Septum", "RV"],
    steps: [
      "From PSAX Mitral level, fan inferiorly toward cardiac apex.",
      "Confirm circular LV 'doughnut' with both papillary muscles at ~4 and ~8 o'clock.",
      "Inspect septum for systolic/diastolic flattening ('D-sign')."
    ],
    explanation: "Gold-standard mid-ventricular view for global LV contractility, volume status ('kissing' walls), and RV pressure/volume overload."
  },
  {
    id: "psax-apical",
    group: "Parasternal",
    name: "PSAX – Apical Level",
    pos: [-0.30, 0.04, 0.84],
    rotDeg: { rx: 18, ry: 16, rz: 48 },
    markerText: "Left Shoulder (1–2 o'clock)",
    windowLabel: "Left 4th–5th ICS (Apical Tilt)",
    highlights: ["heart", "lv"],
    structures: ["True LV Apex", "Apical Cap"],
    steps: [
      "From Papillary level, tilt steeply inferiorly/laterally toward apex.",
      "Confirm smaller circular LV cavity without papillary muscles."
    ],
    explanation: "Inspects LV apex for apical akinesia, Takotsubo ballooning, or mural thrombus."
  },
  {
    id: "a4c",
    group: "Apical",
    name: "Apical Four Chamber (A4C)",
    pos: [-0.56, -0.14, 0.72],
    rotDeg: { rx: -22, ry: 28, rz: 86 },
    markerText: "Left Axilla (3 o'clock)",
    windowLabel: "5th ICS Mid-Clavicular / Anterior Axillary",
    highlights: ["heart", "lv", "rv"],
    structures: ["LV", "RV", "LA", "RA", "Mitral Valve", "Tricuspid Valve", "Interventricular Septum"],
    steps: [
      "Position patient left lateral decubitus if feasible.",
      "Palpate apical impulse (5th ICS MCL/AAL).",
      "Place probe with marker pointing toward LEFT axilla (3 o'clock).",
      "Aim beam toward right scapula; avoid foreshortening LV apex.",
      "Ensure RV (< 2/3 LV width) and LV/LA/RA are simultaneously open."
    ],
    explanation: "Simultaneous 4-chamber comparison, Biplane Simpson's LVEF, TAPSE, RV S', E/A, E/e', and RV/LV ratio."
  },
  {
    id: "a2c",
    group: "Apical",
    name: "Apical Two Chamber (A2C)",
    pos: [-0.56, -0.14, 0.72],
    rotDeg: { rx: -22, ry: 28, rz: 26 },
    markerText: "Left Shoulder / Suprasternal (~1 o'clock)",
    windowLabel: "Apical Window (60° CCW from A4C)",
    highlights: ["heart", "lv"],
    structures: ["LV Anterior Wall", "LV Inferior Wall", "Left Atrium", "Mitral Valve"],
    steps: [
      "Start with clean A4C.",
      "Rotate 60° counter-clockwise while keeping apex centered until RV disappears."
    ],
    explanation: "Assesses anterior & inferior LV walls and provides orthogonal plane for Biplane Simpson's LVEF."
  },
  {
    id: "a3c",
    group: "Apical",
    name: "Apical Three Chamber (A3C)",
    pos: [-0.56, -0.14, 0.72],
    rotDeg: { rx: -22, ry: 28, rz: -34 },
    markerText: "Right Shoulder (10–11 o'clock)",
    windowLabel: "Apical Window (120° CCW from A4C)",
    highlights: ["heart", "lv", "aorta"],
    structures: ["Anteroseptal LV", "Inferolateral LV", "LVOT", "Aortic Valve", "Mitral Valve", "LA"],
    steps: [
      "From A2C, rotate another 60° counter-clockwise until LVOT and AoV open."
    ],
    explanation: "Mirrors PLAX from apex; ideal for parallel CW Doppler of AoV and SAM/LVOT obstruction."
  },
  {
    id: "a5c",
    group: "Apical",
    name: "Apical Five Chamber (A5C)",
    pos: [-0.56, -0.16, 0.72],
    rotDeg: { rx: -32, ry: 26, rz: 86 },
    markerText: "Left Axilla (3 o'clock)",
    windowLabel: "Apical Window (Anterior Tilt)",
    highlights: ["heart", "lv", "aorta"],
    structures: ["LV", "RV", "LA", "RA", "LVOT & Aortic Valve (5th Chamber)"],
    steps: [
      "Acquire A4C.",
      "Drop probe tail slightly to tilt beam anteriorly until LVOT & AoV open centrally."
    ],
    explanation: "Primary critical care window for LVOT VTI (Stroke Volume & Cardiac Output) and AoV CW Doppler."
  },
  {
    id: "subcostal-4c",
    group: "Subcostal",
    name: "Subcostal Four Chamber",
    pos: [0.02, -0.44, 0.80],
    rotDeg: { rx: -54, ry: 0, rz: 88 },
    markerText: "Left Side (3 o'clock)",
    windowLabel: "Subxiphoid Midline (Liver Window)",
    highlights: ["heart", "liver", "diaphragm"],
    structures: ["Liver", "RV Free Wall", "RA", "LV", "LA", "Pericardium"],
    steps: [
      "Place patient supine with knees gently flexed.",
      "Place probe 1–2 cm below xiphoid with marker to patient's LEFT.",
      "Flatten probe tail (15–30° to abdomen) aiming toward left shoulder."
    ],
    explanation: "Rescue ICU window (COPD, CPR, dressings) and gold-standard view for pericardial tamponade."
  },
  {
    id: "subcostal-ivc",
    group: "Subcostal",
    name: "Subcostal IVC View",
    pos: [0.08, -0.44, 0.80],
    rotDeg: { rx: -48, ry: -8, rz: 0 },
    markerText: "Head / Cephalad (12 o'clock)",
    windowLabel: "Subxiphoid Right of Midline",
    highlights: ["liver", "heart"],
    structures: ["Liver", "IVC", "Right Atrium Junction", "Hepatic Vein Confluence"],
    steps: [
      "From Subcostal 4C, center RA and rotate 90° counter-clockwise (marker to head).",
      "Confirm IVC enters RA and measure 1–2 cm distal to hepatic vein."
    ],
    explanation: "Estimates RAP and provides VExUS entry screening (IVC >= 2.0 cm)."
  },
  {
    id: "suprasternal-arch",
    group: "Suprasternal",
    name: "Suprasternal Notch – Aortic Arch",
    pos: [0.0, 0.82, 0.34],
    rotDeg: { rx: 52, ry: 0, rz: 24 },
    markerText: "Left Jaw / Ear (1–2 o'clock)",
    windowLabel: "Suprasternal Notch",
    highlights: ["aorta"],
    structures: ["Ascending Aorta", "Aortic Arch", "Head & Neck Branches", "Descending Thoracic Aorta", "Right PA"],
    steps: [
      "Extend neck gently with shoulder roll.",
      "Place small-footprint probe in suprasternal notch aiming inferiorly into mediastinum.",
      "Orient marker toward left jaw/ear to reveal 'candy-cane' arch."
    ],
    explanation: "Assesses aortic arch, dissection flap, coarctation, and descending aortic diastolic flow reversal."
  }
];
