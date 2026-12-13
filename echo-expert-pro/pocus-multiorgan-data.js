/* ==========================================================================
   ECHO EXPERT PRO — Multiorgan POCUS Curriculum, Video Library & eFAST Data
   Preserves all existing cardiac & POCUS clinical media and links cleanly.
   ========================================================================== */
(function () {
  "use strict";

  const MEDIA = {
    // Cardiac (preserved from clinical-manifest.json)
    plax: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/plax.webm", title: "PLAX — Parasternal Long Axis (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    psax_pm: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/psax-pm.webm", title: "PSAX — Papillary Muscle Level (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    psax_apical: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/psax-apical.webm", title: "PSAX — Apical Level (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    a4c: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a4c.webm", title: "A4C — Apical Four Chamber (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    a2c: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a2c.webm", title: "A2C — Apical Two Chamber (Normal)", source: "CardioNetworks ECGpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    a3c: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a3c.webm", title: "A3C — Apical Three Chamber (Normal)", source: "CardioNetworks ECGpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    a5c: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a5c.webm", title: "A5C — Apical Five Chamber (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    subcostal_4c: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/subcostal-4c.webm", title: "Subcostal Four Chamber (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },
    subcostal_ivc: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/subcostal-ivc.gif", title: "Subcostal IVC Longitudinal Cine", source: "Tinss (Wikimedia Commons)", license: "CC BY-SA 4.0", mimeType: "image/gif" },
    suprasternal_arch: { file: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/suprasternal-arch.webm", title: "Suprasternal Notch — Aortic Arch (Normal)", source: "CardioNetworks ECHOpedia (Vdbilt)", license: "CC BY-SA 3.0", mimeType: "video/webm" },

    // Multiorgan POCUS (verified in echo-expert-pro/assets/pocus-media/)
    lung_ptx_1: { file: "echo-expert-pro/assets/pocus-media/lung-pneumothorax-volpicelli-s1.webm", title: "Pneumothorax — Absent Lung Sliding & Lung Point Cine", source: "Volpicelli G et al., Critical Ultrasound Journal", license: "CC BY 2.0", mimeType: "video/webm" },
    lung_ptx_2: { file: "echo-expert-pro/assets/pocus-media/lung-pneumothorax-volpicelli-s2.webm", title: "Lung Ultrasound — Pleural Interface & Pneumothorax Sign", source: "Volpicelli G et al., Critical Ultrasound Journal", license: "CC BY 2.0", mimeType: "video/webm" },
    lung_effusion: { file: "echo-expert-pro/assets/pocus-media/lung-pleural-effusion.jpg", title: "Pleural Effusion — Anechoic Supradiaphragmatic Collection", source: "Harstonraven (Wikimedia Commons)", license: "CC BY-SA 4.0", mimeType: "image/jpeg" },
    efast_tamponade: { file: "echo-expert-pro/assets/pocus-media/efast-pericardial-tamponade.webm", title: "Pericardial Effusion & Tamponade Physiology Cine", source: "Pizzuti A et al., Cases Journal", license: "CC BY 2.0", mimeType: "video/webm" },
    efast_trauma: { file: "echo-expert-pro/assets/pocus-media/efast-bedside-pocus-gillman.webm", title: "Bedside Resuscitation / Trauma POCUS Cine", source: "Gillman L, Kirkpatrick A", license: "CC BY 2.0", mimeType: "video/webm" },
    liver_free_fluid: { file: "echo-expert-pro/assets/pocus-media/abdominal-free-fluid.jpg", title: "Intraperitoneal Free Fluid / Ascites Ultrasound", source: "Nevit Dilmen (Wikimedia Commons)", license: "CC BY-SA 3.0", mimeType: "image/jpeg" },
    liver_ruq: { file: "echo-expert-pro/assets/pocus-media/liver-ruq-ultrasound.jpg", title: "RUQ Liver & Hepatic Parenchyma Ultrasound", source: "Ptrump16 (Wikimedia Commons)", license: "CC BY-SA 4.0", mimeType: "image/jpeg" },
    renal_hydro_upj: { file: "echo-expert-pro/assets/pocus-media/renal-hydronephrosis-upj.jpg", title: "Hydronephrosis — Pelvicalyceal Dilatation", source: "Hansen KL, Nielsen MB", license: "CC BY 4.0", mimeType: "image/jpeg" },
    renal_hydro_thin: { file: "echo-expert-pro/assets/pocus-media/renal-hydronephrosis-cortical-thinning.jpg", title: "Severe Hydronephrosis with Cortical Thinning", source: "Hansen KL, Nielsen MB", license: "CC BY 4.0", mimeType: "image/jpeg" },
    renal_normal: { file: "echo-expert-pro/assets/pocus-media/renal-ultrasound-nd.jpg", title: "Renal Ultrasound — Cortex & Sinus Reference", source: "Nevit Dilmen (Wikimedia Commons)", license: "CC BY-SA 3.0", mimeType: "image/jpeg" },
    diaphragm_resp: { file: "echo-expert-pro/assets/pocus-media/diaphragm-respiratory-echo.webm", title: "Respiratory Variation & Diaphragmatic Excursion Context Cine", source: "Ginghina C et al., Cardiovascular Ultrasound", license: "CC BY 2.0", mimeType: "video/webm" }
  };

  const LUNG_VIEWS = [
    {
      id: "lung-sliding-normal",
      title: "Normal Lung Sliding, A-Lines & Seashore Sign",
      anatomy: "Visceral and parietal pleura apposed beneath the rib interspace; air-filled alveoli reflect >99% of ultrasound.",
      probePos: "Anterior chest (2nd–4th ICS, midclavicular line) with linear or phased-array transducer.",
      probeOrient: "Sagittal (indicator cephalad / 12 o'clock) spanning two adjacent rib shadows ('Bat Sign').",
      technique: "Minimise depth (6–10 cm), disable compound imaging/harmonics to accentuate pleural sliding shimmer & A-lines.",
      normal: "Hyperechoic pleural line with crisp horizontal sliding ('ants marching'), equidistant A-line reverberations, and M-mode Seashore sign.",
      abnormal: "Absent lung sliding + M-mode Stratosphere/Barcode sign raises suspicion for pneumothorax (or apnoea, mainstem intubation, pleurodesis).",
      clinicalSig: "Presence of lung sliding rules out pneumothorax at that intercostal space with ~100% negative predictive value.",
      errors: "Excessive gain obscuring pleural shimmer, oblique rib shadowing, or misinterpreting subcutaneous emphysema for A-lines.",
      media: null,
      animKind: "lung-sliding",
      labels: ["Pleural Line", "A-Lines", "Rib Shadows (Bat Sign)"],
      quiz: { q: "Which M-mode sign confirms normal lung sliding at the pleural line?", opts: ["Seashore sign", "Barcode / Stratosphere sign", "Sine wave sign", "McConnell sign"], ans: 0, exp: "Normal lung sliding creates granular motion below the pleural line ('sand') contrasted with horizontal chest wall lines ('waves') — the Seashore sign." },
      caseLink: { tab: "efast", label: "Apply in eFAST Thoracic Window →" }
    },
    {
      id: "lung-ptx-video",
      title: "Pneumothorax — Absent Sliding & Lung Point",
      anatomy: "Air in the pleural space separates visceral from parietal pleura; lung point marks the transition zone where lung re-contacts the chest wall.",
      probePos: "Anterior-most chest in supine patient (2nd–4th ICS), then sweep laterally toward mid-axillary line to locate lung point.",
      probeOrient: "Sagittal (indicator cephalad), perpendicular to chest wall.",
      technique: "Confirm absent sliding + absent B-lines + absent lung pulse; sweep laterally until intermittent sliding reappears.",
      normal: "Continuous pleural sliding and lung pulse throughout the respiratory cycle.",
      abnormal: "Absent sliding, absent B-lines, and a pathognomonic Lung Point (~100% specificity for pneumothorax).",
      clinicalSig: "Enables rapid bedside pneumothorax confirmation before tension physiology develops, especially in trauma (eFAST) and post-central line insertion.",
      errors: "Failing to sweep laterally for lung point, or mistaking a massive pneumothorax (no lung point visible) for normal lung.",
      media: MEDIA.lung_ptx_1,
      animKind: "lung-pneumothorax",
      labels: ["Pleural Interface", "Absent Sliding Zone", "Lung Point Transition"],
      quiz: { q: "Which finding has ~100% specificity for pneumothorax on lung ultrasound?", opts: ["A-lines", "Lung point", "Absent B-lines", "Bilateral pleural effusion"], ans: 1, exp: "The lung point (transition between absent sliding and normal sliding/B-lines) is ~100% specific for pneumothorax." },
      caseLink: { tab: "cases", label: "Review Pneumothorax Case →" }
    },
    {
      id: "lung-blines",
      title: "B-Lines, Pulmonary Oedema & ARDS",
      anatomy: "Interlobular septal thickening or alveolar flooding creates vertical ring-down artefacts arising from the visceral pleura.",
      probePos: "8-zone anterolateral and posterolateral thoracic windows.",
      probeOrient: "Sagittal or oblique intercostal (indicator cephalad).",
      technique: "Increase depth to 14–18 cm so B-lines can be tracked all the way to the bottom of the screen.",
      normal: "Fewer than 3 B-lines per intercostal space (isolated B-lines may be seen at dependent bases).",
      abnormal: ">=3 B-lines per space ('B-profile'): homogeneous bilateral B-lines with smooth pleura suggest cardiogenic pulmonary oedema; heterogeneous/spared areas + pleural thickening/subpleural consolidations suggest ARDS/pneumonia.",
      clinicalSig: "Guides BLUE protocol (B-profile) and FALLS protocol fluid-tolerance endpoint.",
      errors: "Mistaking short Z-lines (do not reach bottom of screen or erase A-lines) for true B-lines.",
      media: null,
      animKind: "lung-blines",
      labels: ["Pleural Line", "Vertical B-Lines", "Erased A-Lines"],
      quiz: { q: "True B-lines must meet which criterion?", opts: ["Stop at 4 cm depth", "Arise from pleural line, reach screen bottom, and erase A-lines", "Occur only in pneumothorax", "Appear only in M-mode"], ans: 1, exp: "B-lines are laser-like vertical hyperechoic artefacts arising from the pleural line, extending to the screen edge without fading, and erasing A-lines." },
      caseLink: { tab: "cases", label: "Review Pulmonary Oedema / ARDS Cases →" }
    },
    {
      id: "lung-effusion-consolidation",
      title: "Pleural Effusion & Lung Consolidation",
      anatomy: "Fluid in the costophrenic recess above the diaphragm; consolidated lung loses aeration and becomes 'tissue-like' (hepatisation) with dynamic air bronchograms.",
      probePos: "Posterolateral chest (PLAPS point — intersection of posterior axillary line and subxiphoid horizontal line).",
      probeOrient: "Sagittal (indicator cephalad) to visualise diaphragm, spleen/liver, and supradiaphragmatic thorax.",
      technique: "Use curvilinear or phased-array probe (depth 14–18 cm); identify diaphragm and spine sign.",
      normal: "Mirror-image artefact above diaphragm; thoracic spine disappears above diaphragm (curtain sign).",
      abnormal: "Anechoic supradiaphragmatic fluid ('Quad sign' / M-mode Sinusoid sign) + visible thoracic spine above diaphragm ('Spine sign'). Dynamic branching air bronchograms indicate pneumonia; static air bronchograms suggest resorptive atelectasis.",
      clinicalSig: "Guides safe thoracentesis and differentiates pleural effusion from consolidation/collapse in ICU hypoxaemia.",
      errors: "Confusing subdiaphragmatic ascites with pleural effusion — always trace the echogenic diaphragm line.",
      media: MEDIA.lung_effusion,
      animKind: "morison-fluid",
      labels: ["Anechoic Pleural Effusion", "Diaphragm", "Compressed Lung"],
      quiz: { q: "Which ultrasound finding favours pneumonia over resorptive atelectasis in consolidated lung?", opts: ["Static air bronchograms", "Dynamic branching air bronchograms", "Absent spine sign", "Seashore sign"], ans: 1, exp: "Dynamic air bronchograms moving >1 mm with inspiration indicate patent bronchi and strongly favour pneumonia over obstructive atelectasis." },
      caseLink: { tab: "efast", label: "Check eFAST Hemothorax Window →" }
    }
  ];

  const ABDOMINAL_VIEWS = [
    {
      id: "liver-ruq-morison",
      title: "RUQ Liver & Hepatorenal Recess (Morison's Pouch)",
      anatomy: "Right hepatic lobe, right kidney cortex, echogenic right hemidiaphragm, and the potential space between liver and kidney (Morison's pouch).",
      probePos: "Right mid-axillary to anterior axillary line, 8th–11th intercostal space.",
      probeOrient: "Coronal/longitudinal (indicator cephalad / 12 o'clock).",
      technique: "Use curvilinear or phased-array probe (depth 14–18 cm); fan anteriorly and posteriorly to inspect the caudal liver tip and subphrenic space.",
      normal: "Homogeneous medium-gray hepatic parenchyma tightly apposed to Gerota's fascia of the right kidney without anechoic separation.",
      abnormal: "Anechoic (black) stripe or wedge separating liver and kidney in Morison's pouch (free intraperitoneal fluid / haemoperitoneum / ascites).",
      clinicalSig: "Most sensitive dependent intraperitoneal window in supine trauma/hypotensive patients; liver serves as the subcostal cardiac acoustic window.",
      errors: "Failing to visualise the inferior caudal tip of the liver or confusing perinephric fat/IVC/gallbladder for free fluid.",
      media: MEDIA.liver_ruq,
      animKind: "morison-fluid",
      labels: ["Liver Parenchyma", "Right Kidney", "Morison's Pouch", "Diaphragm"],
      quiz: { q: "In a supine patient, which RUQ recess is the most dependent site for free intraperitoneal fluid?", opts: ["Morison's pouch (hepatorenal recess)", "Lesser sac", "Portal triad", "Hepatic vein"], ans: 0, exp: "Morison's pouch (hepatorenal recess) and the caudal liver tip are the most dependent RUQ spaces for fluid accumulation." },
      caseLink: { tab: "efast", label: "Open eFAST RUQ Window →" }
    },
    {
      id: "liver-ascites-free-fluid",
      title: "Intraperitoneal Free Fluid & Ascites",
      anatomy: "Anechoic fluid surrounding bowel loops, liver edge, and subhepatic/subphrenic spaces.",
      probePos: "RUQ, LUQ, and dependent flanks / suprapubic windows.",
      probeOrient: "Longitudinal and transverse sweeping planes.",
      technique: "Evaluate fluid echogenicity (simple anechoic transudate vs internal echoes/septations in haemoperitoneum/exudate) and depth before paracentesis.",
      normal: "No free anechoic fluid pockets between visceral organs and parietal peritoneum.",
      abnormal: "Floating bowel loops tethered by mesentery within anechoic/hypoechoic ascites; sharp acute angles between organs filled with fluid.",
      clinicalSig: "Differentiates ascites from bowel/bladder and identifies safe paracentesis pocket away from inferior epigastric vessels.",
      errors: "Mistaking fluid-filled stomach/bowel or a distended gallbladder for free peritoneal fluid.",
      media: MEDIA.liver_free_fluid,
      animKind: "morison-fluid",
      labels: ["Free Peritoneal Fluid", "Hepatic Edge", "Floating Bowel"],
      quiz: { q: "Which feature helps confirm true free peritoneal fluid rather than intraluminal fluid?", opts: ["Peristalsis inside a tubular wall", "Fluid tracking into sharp angles around liver tip and Morison's pouch", "Presence of lung sliding", "Thickened myocardium"], ans: 1, exp: "Free peritoneal fluid conforms to sharp inter-organ recesses (Morison's pouch, subphrenic, pelvic) without a surrounding bowel wall." },
      caseLink: { tab: "haemodynamics", label: "Check VExUS & Hepatic Congestion →" }
    },
    {
      id: "liver-hepatic-portal-doppler",
      title: "Hepatic & Portal Vein Doppler (Venous Congestion)",
      anatomy: "Middle/right hepatic veins draining into IVC; main portal vein with bright echogenic walls.",
      probePos: "Right intercostal or subcostal transhepatic window.",
      probeOrient: "Oblique transverse/coronal aligned parallel to hepatic or portal vein flow for <30° Doppler angle.",
      technique: "Apply colour Doppler to locate vessel, then pulsed-wave (PW) Doppler with ECG gating where available.",
      normal: "Hepatic vein: triphasic waveform with systolic (S) > diastolic (D) antegrade flow. Portal vein: continuous monophasic hepatopetal flow (pulsatility <30%).",
      abnormal: "Hepatic S < D or systolic flow reversal (S reversal); Portal vein pulsatility fraction >=30–50% indicating moderate-to-severe systemic venous congestion.",
      clinicalSig: "Core components of VExUS grading; distinguishes venous congestion (fluid intolerance) from hypovolaemia.",
      errors: "Confusing hepatic artery with portal vein, or misinterpreting deep inspiration/tricuspid regurgitation without clinical context.",
      media: MEDIA.subcostal_ivc,
      animKind: "diaphragm",
      labels: ["Liver", "IVC / Hepatic Confluence", "Portal Vein"],
      quiz: { q: "Portal vein pulsatility >= 50% on PW Doppler indicates:", opts: ["Normal portal flow", "Severe systemic venous congestion", "Pneumothorax", "Hypovolaemic shock"], ans: 1, exp: "Normal portal venous flow is continuous (<30% pulsatility); >=50% pulsatility reflects transmitted right atrial pressure and severe venous congestion." },
      caseLink: { tab: "haemodynamics", label: "Open VExUS & Venous Doppler Lab →" }
    }
  ];

  const RENAL_VIEWS = [
    {
      id: "renal-longitudinal-normal",
      title: "Longitudinal & Transverse Renal Views (Single Kidney Reference)",
      anatomy: "Outer hypoechoic renal cortex, medullary pyramids, central hyperechoic renal sinus fat, renal pelvis, and perinephric space. Note: kidney.glb represents a single unilateral kidney model.",
      probePos: "Right or left flank (lower intercostal / subcostal mid-to-posterior axillary line).",
      probeOrient: "Longitudinal (marker cephalad, rotated ~10–15° obliquely along rib interspace), then rotate 90° for transverse upper/mid/lower poles.",
      technique: "Use curvilinear probe (depth 12–16 cm); fan completely through anterior-to-posterior and superior-to-inferior poles.",
      normal: "Smooth renal contour (9–12 cm length), cortex slightly hypoechoic/isoechoic relative to liver/spleen, bright homogeneous central renal sinus without anechoic calyceal splitting.",
      abnormal: "Cortical thinning (<1 cm), loss of corticomedullary differentiation, shadowing calculi, or anechoic collecting system dilatation.",
      clinicalSig: "Rapid bedside screening for post-renal obstruction in acute kidney injury (AKI) and oliguria.",
      errors: "Confusing prominent renal pyramids or parapelvic cysts with hydronephrosis (always apply colour Doppler to exclude vessels!).",
      media: MEDIA.renal_normal,
      animKind: "renal-hydro",
      labels: ["Renal Cortex", "Medullary Pyramids", "Renal Sinus", "Perinephric Space"],
      quiz: { q: "How do you rapidly distinguish hydronephrosis from prominent renal sinus vessels?", opts: ["Increase depth to 30 cm", "Apply Colour Doppler over the anechoic sinus spaces", "Switch to M-mode", "Check lung sliding"], ans: 1, exp: "Colour Doppler reveals flow inside renal vessels/hilar veins, whereas dilated calyces/pelvis in hydronephrosis show no colour flow." },
      caseLink: { tab: "probelab", label: "Inspect kidney.glb in 3D Probe Lab →" }
    },
    {
      id: "renal-hydronephrosis",
      title: "Hydronephrosis & Obstructive Uropathy",
      anatomy: "Dilatation of the renal pelvis and calyces communicating centrally; chronic severe obstruction causes parenchymal cortical thinning.",
      probePos: "Flank longitudinal and transverse views across upper, mid, and lower poles.",
      probeOrient: "Coronal-oblique along renal long axis, followed by transverse hilar plane.",
      technique: "Grade severity (Mild: renal pelvis/calyceal separation; Moderate: blunted/ballooned calyces; Severe: marked dilatation + cortical thinning). Always scan the bladder!",
      normal: "Echogenic central renal sinus with no communicating anechoic calyceal dilatation.",
      abnormal: "Interconnecting anechoic fluid-filled renal pelvis and calyces ('bear-claw' pattern) with or without cortical thinning.",
      clinicalSig: "Identifies reversible post-renal AKI (obstructive uropathy, blocked Foley catheter, bilateral ureteric obstruction) in ICU/ED.",
      errors: "Over-calling mild physiological pelviectasis during aggressive IV hydration or overdistended bladder.",
      media: MEDIA.renal_hydro_upj,
      animKind: "renal-hydro",
      labels: ["Dilated Renal Pelvis", "Ballooned Calyces", "Renal Cortex"],
      quiz: { q: "Which finding distinguishes severe chronic hydronephrosis from acute mild hydronephrosis?", opts: ["Normal cortex thickness", "Marked parenchymal cortical thinning", "Absent bladder", "B-lines"], ans: 1, exp: "Chronic high-grade obstruction leads to progressive atrophy and thinning of the renal cortex." },
      caseLink: { tab: "haemodynamics", label: "Check Intrarenal Venous Doppler (VExUS) →" }
    },
    {
      id: "renal-bladder-retention",
      title: "Bladder Distension & Urinary Retention View",
      anatomy: "Urinary bladder posterior to pubic symphysis, anterior to rectum/uterus; distal ureteric jets.",
      probePos: "Suprapubic midline just superior to the pubic symphysis.",
      probeOrient: "Transverse (marker right) and sagittal longitudinal (marker cephalad).",
      technique: "Angle slightly caudally beneath the pubic symphysis; measure 3 orthogonal diameters (Volume ≈ 0.52 × W × H × D) or verify Foley balloon position.",
      normal: "Smooth thin bladder wall (<3–5 mm when distended), anechoic urine, appropriately deflated post-void or drained via Foley.",
      abnormal: "Markedly distended bladder (>400–500 mL) in oliguric patient despite Foley catheter (indicates catheter obstruction/malposition); posterior pelvic free fluid.",
      clinicalSig: "First-line bedside check in anuria/oliguria before diagnosing intrinsic AKI.",
      errors: "Confusing an ovarian cyst or pelvic free fluid with the urinary bladder — confirm Foley balloon or symmetric midline anatomy.",
      media: MEDIA.renal_hydro_thin,
      animKind: "pelvic-fluid",
      labels: ["Renal / Bladder Acoustic Window", "Cortex / Wall", "Fluid Collection"],
      quiz: { q: "In an oliguric ICU patient with a Foley catheter, suprapubic POCUS shows a 650 mL distended bladder. Next educational conclusion?", opts: ["Intrinsic ATN", "Foley catheter obstruction or malposition", "Normal drainage", "Pneumothorax"], ans: 1, exp: "A distended bladder despite an indwelling catheter indicates mechanical catheter obstruction/kinking or malposition." },
      caseLink: { tab: "efast", label: "Open eFAST Suprapubic Pelvic Window →" }
    }
  ];

  const EFAST_WINDOWS = [
    {
      id: "efast-pericardial",
      stepNum: 1,
      name: "1. Pericardial (Subxiphoid 4-Chamber)",
      probePos: "Subxiphoid / subcostal, angled shallowly (<15°) toward the patient's left shoulder.",
      probeOrient: "Transverse (indicator to patient's right / 9 o'clock for abdominal preset, or left / 3 o'clock for cardiac preset).",
      technique: "Use liver as acoustic window; sweep anteriorly-to-posteriorly through the pericardial sac.",
      normal: "Apposed echogenic pericardium without anechoic pericardial stripe; brisk biventricular contraction.",
      abnormal: "Anechoic pericardial effusion circumferential around heart; diastolic RV free-wall collapse and plethoric IVC suggest tamponade physiology.",
      errors: "Mistaking epicardial fat pad (speckled, moves with myocardium, anterior only) or left pleural effusion (posterior to descending aorta) for pericardial effusion.",
      interpretation: "Rapid detection of haemopericardium / cardiac tamponade in penetrating or blunt chest trauma.",
      media: MEDIA.efast_tamponade,
      animKind: "morison-fluid",
      labels: ["Pericardial Space", "RV / LV", "Liver Window"]
    },
    {
      id: "efast-ruq",
      stepNum: 2,
      name: "2. Right Upper Quadrant (Morison's Pouch)",
      probePos: "Right mid-axillary line, 8th–11th intercostal space.",
      probeOrient: "Coronal/longitudinal (indicator cephalad / 12 o'clock).",
      technique: "Visualise liver, right kidney, Morison's pouch, caudal liver tip, and right subphrenic/supradiaphragmatic space.",
      normal: "Tight apposition of liver and right kidney; mirror-image artefact above diaphragm.",
      abnormal: "Anechoic black fluid stripe in Morison's pouch, caudal liver tip, or supradiaphragmatic hemothorax above diaphragm.",
      errors: "Missing small early fluid collections at the inferior caudal liver tip by not fanning caudally.",
      interpretation: "Most sensitive intraperitoneal window for haemoperitoneum in supine trauma.",
      media: MEDIA.liver_free_fluid,
      animKind: "morison-fluid",
      labels: ["Liver", "Right Kidney", "Morison's Pouch", "Diaphragm"]
    },
    {
      id: "efast-luq",
      stepNum: 3,
      name: "3. Left Upper Quadrant (Splenorenal)",
      probePos: "Left posterior axillary line ('knuckles on the bed'), 7th–10th intercostal space.",
      probeOrient: "Coronal/longitudinal (indicator cephalad / 12 o'clock).",
      technique: "Fan superiorly to inspect the left subphrenic space (between spleen and diaphragm — most common site of LUQ fluid!) and splenorenal recess.",
      normal: "Spleen, left kidney, and diaphragm closely apposed; mirror-image artefact above left hemidiaphragm.",
      abnormal: "Anechoic fluid in the left subphrenic space, splenorenal recess, or supradiaphragmatic left hemothorax.",
      errors: "Placing probe too anteriorly (air-filled stomach/colon obscures view) or forgetting to inspect above the spleen.",
      interpretation: "Evaluates splenic injury haemoperitoneum and left-sided hemothorax.",
      media: MEDIA.efast_trauma,
      animKind: "morison-fluid",
      labels: ["Spleen", "Left Kidney", "Subphrenic Space", "Diaphragm"]
    },
    {
      id: "efast-pelvic",
      stepNum: 4,
      name: "4. Pelvic (Suprapubic Transverse & Longitudinal)",
      probePos: "Midline immediately superior to the pubic symphysis.",
      probeOrient: "Transverse (indicator right) then rotated 90° sagittal (indicator cephalad).",
      technique: "Use full/partially filled bladder as acoustic window; fan inferiorly behind bladder into rectovesical pouch (male) or Pouch of Douglas (female).",
      normal: "Anechoic bladder with smooth posterior wall and no free fluid in the retrovesical/rectouterine space.",
      abnormal: "Triangular or crescentic anechoic free fluid tracking posterior/superior to the bladder.",
      errors: "Mistaking posterior acoustic enhancement behind the bladder for free fluid — adjust far-field gain!",
      interpretation: "High sensitivity for pelvic haemorrhage when scanned in two orthogonal planes.",
      media: null,
      animKind: "pelvic-fluid",
      labels: ["Urinary Bladder", "Retrovesical / Pouch of Douglas", "Free Fluid"]
    },
    {
      id: "efast-thoracic",
      stepNum: 5,
      name: "5. Bilateral Thoracic (Pneumothorax & Hemothorax)",
      probePos: "Anterior chest (2nd–4th ICS midclavicular) for pneumothorax; bilateral PLAPS/bases for hemothorax.",
      probeOrient: "Sagittal (indicator cephalad / 12 o'clock).",
      technique: "Compare right and left hemithoraces for lung sliding, B-lines, lung point, and supradiaphragmatic anechoic blood.",
      normal: "Bilateral pleural sliding (Seashore sign on M-mode) and no supradiaphragmatic fluid.",
      abnormal: "Absent lung sliding + Barcode sign + Lung Point (pneumothorax); anechoic/echoic supradiaphragmatic collection + Spine sign (hemothorax).",
      errors: "Overlooking bilateral pneumothorax by failing to compare both hemithoraces or missing clotted echogenic hemothorax.",
      interpretation: "Significantly higher sensitivity than supine AP chest radiograph for occult pneumothorax.",
      media: MEDIA.lung_ptx_1,
      animKind: "lung-pneumothorax",
      labels: ["Pleural Line", "Lung Sliding / Lung Point", "Hemothorax Base"]
    }
  ];

  const EFAST_SIM_SCENARIO = {
    title: "Simulated Trauma Case: 28M Blunt Thoracoabdominal RTA (BP 82/50, HR 128)",
    findings: {
      "efast-pericardial": "Negative — No pericardial effusion; hyperdynamic ventricles.",
      "efast-ruq": "POSITIVE — 1.8 cm anechoic fluid stripe in Morison's pouch & caudal liver tip.",
      "efast-luq": "Negative — No splenorenal or left subphrenic fluid.",
      "efast-pelvic": "POSITIVE — Moderate retrovesical free fluid.",
      "efast-thoracic": "POSITIVE (Right) — Absent right anterior lung sliding with lung point at 4th ICS anterior axillary line."
    },
    summary: "Combined intra-abdominal haemorrhage (RUQ + Pelvic positive) and right-sided traumatic pneumothorax in an unstable trauma patient."
  };

  window.KN_POCUS_MULTIORGAN = {
    MEDIA,
    LUNG_VIEWS,
    ABDOMINAL_VIEWS,
    RENAL_VIEWS,
    EFAST_WINDOWS,
    EFAST_SIM_SCENARIO
  };
})();
