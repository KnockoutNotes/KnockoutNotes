export const ECHO_3D_PRESETS = [
  {
    id: 'plax',
    group: 'Parasternal',
    name: 'Parasternal Long Axis (PLAX)',
    pos: [0.11, 0.22, 0.34],
    rotDeg: { rx: -6, ry: 8, rz: -45 },
    markerText: "Right shoulder (10–11 o'clock)",
    windowLabel: 'Left 3rd–4th ICS',
    highlights: ['heart', 'ribcage'],
    structures: ['RVOT', 'Interventricular Septum', 'LV Cavity', 'Mitral Valve', 'Aortic Root / AV', 'Left Atrium'],
    steps: [
      'Position patient in left lateral decubitus (or supine with slight left tilt).',
      'Place phased-array probe in the left 3rd–4th intercostal space immediately lateral to the sternum.',
      "Orient the probe indicator toward the patient's right shoulder (10–11 o'clock).",
      'Angle slightly medially and posteriorly to align the ultrasound fan along the LV long axis.',
      'Optimise depth so the descending thoracic aorta appears posterior to the LA.'
    ],
    explanation: 'Long-axis sagittal-oblique slice from base to apex showing RVOT anteriorly, LV cavity, mitral leaflets, aortic root, and left atrium.'
  },
  {
    id: 'psax-av',
    group: 'Parasternal',
    name: 'PSAX — Aortic Valve Level',
    pos: [0.11, 0.26, 0.34],
    rotDeg: { rx: 10, ry: 8, rz: 45 },
    markerText: "Left shoulder (1–2 o'clock)",
    windowLabel: 'Left 3rd ICS (Base)',
    highlights: ['heart', 'ribcage'],
    structures: ['Aortic Valve (3 cusps)', 'Left Atrium', 'Right Atrium', 'Tricuspid Valve', 'RVOT', 'Pulmonic Valve'],
    steps: [
      'Start from an optimised PLAX window at the left 3rd–4th intercostal space.',
      "Rotate the probe 90° clockwise so the marker points toward the left shoulder (1–2 o'clock).",
      'Tilt the ultrasound beam slightly superiorly/cephalad toward the base of the heart.',
      'Visualise the central tri-leaflet aortic valve surrounded by RA, LA, and wrapping RVOT.'
    ],
    explanation: 'Short-axis basal plane demonstrating the central aortic valve ("Mercedes-Benz" cusp configuration) and surrounding right-heart outflow.'
  },
  {
    id: 'psax-mv',
    group: 'Parasternal',
    name: 'PSAX — Mitral Valve Level',
    pos: [0.12, 0.18, 0.34],
    rotDeg: { rx: -2, ry: 8, rz: 45 },
    markerText: "Left shoulder (1–2 o'clock)",
    windowLabel: 'Left 3rd–4th ICS (MV)',
    highlights: ['heart', 'ribcage'],
    structures: ['Anterior Mitral Leaflet', 'Posterior Mitral Leaflet', 'LV Cavity', 'RV Crescent'],
    steps: [
      'Maintain the parasternal short-axis probe rotation (marker at 1–2 o’clock).',
      'Fan the probe slightly inferiorly/caudad from the aortic valve level.',
      'Confirm the characteristic "fish-mouth" opening of the anterior and posterior mitral leaflets.'
    ],
    explanation: 'Short-axis plane at the mitral leaflet tips used for planimetry and basal LV wall motion evaluation.'
  },
  {
    id: 'psax-pm',
    group: 'Parasternal',
    name: 'PSAX — Papillary Muscle Level',
    pos: [0.13, 0.10, 0.33],
    rotDeg: { rx: -14, ry: 8, rz: 45 },
    markerText: "Left shoulder (1–2 o'clock)",
    windowLabel: 'Left 4th ICS (Mid-LV)',
    highlights: ['heart', 'ribcage'],
    structures: ['Mid-LV Myocardium', 'Anterolateral Papillary Muscle', 'Posteromedial Papillary Muscle', 'RV Crescent'],
    steps: [
      'Keep marker oriented toward the left shoulder (1–2 o’clock).',
      'Tilt further inferiorly/apically until the mitral leaflets disappear.',
      'Confirm circular LV geometry with both anterolateral and posteromedial papillary muscles.'
    ],
    explanation: 'Mid-ventricular short-axis reference view for global LV systolic function, regional wall motion, and septal flattening.'
  },
  {
    id: 'psax-apical',
    group: 'Parasternal',
    name: 'PSAX — Apical Level',
    pos: [0.15, 0.02, 0.32],
    rotDeg: { rx: -24, ry: 10, rz: 45 },
    markerText: "Left shoulder (1–2 o'clock)",
    windowLabel: 'Left 4th–5th ICS (Apex)',
    highlights: ['heart', 'ribcage'],
    structures: ['LV Apex', 'Apical Septal/Lateral/Anterior/Inferior Segments'],
    steps: [
      'Maintain short-axis marker orientation (1–2 o’clock).',
      'Fan steeply toward the cardiac apex (or slide one intercostal space inferiorly).',
      'Visualise the circumferential apical LV myocardium below the papillary muscles.'
    ],
    explanation: 'Distal short-axis slice assessing apical contractility, apical thrombus, or hypertrophic apical variants.'
  },
  {
    id: 'a4c',
    group: 'Apical',
    name: 'Apical Four Chamber (A4C)',
    pos: [0.32, -0.06, 0.25],
    rotDeg: { rx: 22, ry: -32, rz: 90 },
    markerText: "Left axilla / bed (3 o'clock)",
    windowLabel: 'Left 5th ICS Midclavicular',
    highlights: ['heart'],
    structures: ['LV', 'RV', 'LA', 'RA', 'Mitral Valve', 'Tricuspid Valve', 'Interventricular Septum'],
    steps: [
      'Palpate the point of maximal impulse (left 5th intercostal space, midclavicular to anterior axillary line).',
      "Orient the probe indicator toward the left axilla (3 o'clock).",
      'Aim the ultrasound beam superiorly and medially toward the right shoulder/scapula.',
      'Align the interventricular septum vertically in the centre of the sector without foreshortening.'
    ],
    explanation: 'Demonstrates all four cardiac chambers simultaneously for biventricular size/function, TAPSE, and mitral/tricuspid Doppler alignment.'
  },
  {
    id: 'a2c',
    group: 'Apical',
    name: 'Apical Two Chamber (A2C)',
    pos: [0.32, -0.06, 0.25],
    rotDeg: { rx: 22, ry: -32, rz: 30 },
    markerText: "Rotate 60° CCW from A4C (~12–1 o'clock)",
    windowLabel: 'Left 5th ICS (Apical)',
    highlights: ['heart'],
    structures: ['LV Anterior Wall', 'LV Inferior Wall', 'Left Atrium', 'Mitral Valve', 'LAA'],
    steps: [
      'Obtain a true, non-foreshortened Apical Four Chamber view first.',
      'Keep the transducer footprint stationary at the apex.',
      'Rotate 60° counter-clockwise until the RV disappears from the sector.',
      'Confirm the inferior wall (screen left) and anterior wall (screen right) with LA below.'
    ],
    explanation: 'Isolated LV and LA view orthogonal to A4C, used for biplane Simpson LVEF and anterior/inferior wall motion.'
  },
  {
    id: 'a3c',
    group: 'Apical',
    name: 'Apical Three Chamber (A3C)',
    pos: [0.32, -0.06, 0.25],
    rotDeg: { rx: 22, ry: -32, rz: -15 },
    markerText: "Rotate 120° CCW from A4C (~10–11 o'clock)",
    windowLabel: 'Left 5th ICS (Apical LAX)',
    highlights: ['heart'],
    structures: ['LV Inferolateral & Anteroseptal Walls', 'LA', 'Mitral Valve', 'LVOT', 'Aortic Valve'],
    steps: [
      'From the A2C view, rotate an additional 60° counter-clockwise (120° total from A4C).',
      'Confirm the LVOT and aortic valve open into view alongside the mitral valve and LA.',
      'Verify alignment with the anteroseptal and inferolateral walls.'
    ],
    explanation: 'Apical long-axis equivalent displaying LV inflow and LVOT/aortic outflow in one plane.'
  },
  {
    id: 'a5c',
    group: 'Apical',
    name: 'Apical Five Chamber (A5C)',
    pos: [0.32, -0.06, 0.25],
    rotDeg: { rx: 34, ry: -28, rz: 90 },
    markerText: "Left axilla (3 o'clock) + Anterior Tilt",
    windowLabel: 'Left 5th ICS (Anterior Tilt)',
    highlights: ['heart'],
    structures: ['LV', 'RV', 'LA', 'RA', 'LVOT & Aortic Valve (5th Chamber)'],
    steps: [
      'Start from an optimised Apical Four Chamber (A4C) view.',
      'Drop the probe tail slightly toward the bed to tilt the beam anteriorly.',
      'Bring the LVOT and aortic valve into view centrally between the LV and RA.'
    ],
    explanation: 'Optimal Doppler alignment window for LVOT VTI, stroke volume, and aortic valve velocity/gradient measurement.'
  },
  {
    id: 'subcostal-4c',
    group: 'Subcostal',
    name: 'Subcostal Four Chamber',
    pos: [0.02, -0.34, 0.30],
    rotDeg: { rx: 46, ry: 4, rz: 90 },
    markerText: "Patient's left (3 o'clock)",
    windowLabel: 'Subxiphoid Window',
    highlights: ['heart', 'liver'],
    structures: ['Liver (Acoustic Window)', 'RV', 'RA', 'LV', 'LA', 'Pericardium'],
    steps: [
      'Position patient supine (flexing knees slightly relaxes abdominal wall musculature).',
      'Place probe flat just inferior to the xiphoid process with marker to the left (3 o’clock).',
      'Aim shallowly toward the left shoulder, using the left hepatic lobe as an acoustic window.',
      'Assess pericardial space, RV free wall, and interatrial septum.'
    ],
    explanation: 'Essential resuscitation and ICU window using the liver as an acoustic window when parasternal/apical lung interference exists.'
  },
  {
    id: 'subcostal-ivc',
    group: 'Subcostal',
    name: 'Subcostal IVC Longitudinal',
    pos: [-0.04, -0.36, 0.29],
    rotDeg: { rx: 42, ry: -6, rz: 0 },
    markerText: "Cephalad / Head (12 o'clock)",
    windowLabel: 'Subxiphoid (Rightward Tilt)',
    highlights: ['liver', 'heart'],
    structures: ['Liver Parenchyma', 'IVC Long Axis', 'Hepatic Vein Confluence', 'RA Junction'],
    steps: [
      'Start from the Subcostal Four Chamber window.',
      'Rotate probe 90° counter-clockwise so the marker points cephalad (12 o’clock).',
      'Angle slightly rightward toward the liver until the IVC enters the right atrium.',
      'Measure IVC diameter 1–2 cm caudal to the hepatic vein confluence.'
    ],
    explanation: 'Longitudinal hepatic-window view of the IVC entering the RA for RAP estimation and VExUS assessment.'
  },
  {
    id: 'suprasternal-arch',
    group: 'Suprasternal',
    name: 'Suprasternal Notch — Aortic Arch',
    pos: [0.0, 0.66, 0.14],
    rotDeg: { rx: -58, ry: 6, rz: 130 },
    markerText: "Left neck / posterior (1–2 o'clock)",
    windowLabel: 'Suprasternal Notch',
    highlights: ['heart'],
    structures: ['Ascending Aorta', 'Aortic Arch', 'Descending Thoracic Aorta', 'Arch Branches', 'Right PA'],
    steps: [
      'Extend the patient’s neck gently (optional shoulder roll) in supine position.',
      'Place the probe in the suprasternal notch above the manubrium.',
      'Orient marker toward the left posterior shoulder (1–2 o’clock) and aim inferiorly.',
      'Visualise the "candy-cane" aortic arch and arch branch vessels.'
    ],
    explanation: 'Superior mediastinal window evaluating the aortic arch, coarctation, dissection flap, and descending aortic flow.'
  }
];
