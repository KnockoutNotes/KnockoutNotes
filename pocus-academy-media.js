/* ==========================================================================
   KnockoutNotes — Critical Care Ultrasound (POCUS) Academy Media & Video Registry
   - 30 Verified locally bundled CC-licensed clinical ultrasound images & cines
   - 10 Original KnockoutNotes schematic diagrams (explicitly labeled schematic)
   - 15 Verified oEmbed-checked YouTube educational videos (POCUS 101, Stanford 25,
     Core Ultrasound / 5 Minute Sono, Abhilash NephroPOCUS)
   ========================================================================== */
(function (root) {
  "use strict";

  const IMAGE_SOURCE_REGISTRY = {
    // --- LUNG & PLEURAL ULTRASOUND ---
    lung_seashore: {
      type: "image",
      src: "assets/pocus/lung-seashore-sign.jpg",
      title: "Normal M-mode Seashore Sign",
      caption: "M-mode tracing through the pleural line showing static horizontal lines superficially ('waves' = chest wall) and granular speckle deep to pleura ('sand' = normal lung sliding).",
      annotations: "Superficial: subcutaneous tissue & intercostal muscle (horizontal lines). Bright central line: pleural interface. Deep zone: granular 'sand' from moving visceral pleura.",
      significance: "Confirms visceral-parietal pleural apposition and active lung sliding, ruling out pneumothorax at that intercostal space.",
      author: "Tinss",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sea_shore_sign_on_a_lung_ultrasound.jpg",
      license: "CC BY-SA 4.0",
      attribution: "Tinss, Wikimedia Commons (CC BY-SA 4.0)",
      chapters: ["pocus-m01-c05", "pocus-m02-c02", "pocus-m02-c04"]
    },
    lung_b_lines: {
      type: "image",
      src: "assets/pocus/lung-b-lines-fibrosis.jpg",
      title: "Pathological B-Lines (Interstitial Syndrome)",
      caption: "Multiple laser-like hyperechoic vertical B-lines arising directly from the pleural line, erasing horizontal A-lines and extending to the bottom of the screen.",
      annotations: "Top bright line: thickened/irregular pleural line (note chronic fibrosis example). Vertical bright rays: B-lines originating from subpleural interlobular septa.",
      significance: "≥3 B-lines per interspace indicates interstitial syndrome (cardiogenic pulmonary oedema, ARDS, interstitial pneumonia, or chronic fibrosis).",
      author: "Tinss",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:B_lines_on_a_lung_ultrasound_of_a_patient_with_fibrosis.jpg",
      license: "CC BY-SA 4.0",
      attribution: "Tinss, Wikimedia Commons (CC BY-SA 4.0)",
      chapters: ["pocus-m02-c03", "pocus-m02-c07", "pocus-m09-c07"]
    },
    lung_ptx_s1: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/lung-pneumothorax-volpicelli-s1.webm",
      title: "Pneumothorax — Absent Lung Sliding & Lung Point Cine",
      caption: "Dynamic clip demonstrating absent visceral sliding replaced by static A-lines and intermittent lung re-apposition ('lung point').",
      annotations: "Left/stationary region: air-filled pleural space with absent sliding. Transition boundary: Lung Point where aerated lung contacts chest wall with inspiration.",
      significance: "Lung Point confirms pneumothorax with ~99–100% specificity in stable patients.",
      author: "Volpicelli G et al.",
      sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3923561/",
      license: "CC BY 2.0",
      attribution: "Volpicelli G et al., Critical Ultrasound Journal (CC BY 2.0)",
      chapters: ["pocus-m02-c04", "pocus-m09-c02", "pocus-m09-c09", "pocus-m10-c02", "pocus-m10-c07"]
    },
    lung_ptx_s2: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/lung-pneumothorax-volpicelli-s2.webm",
      title: "Pneumothorax — Static Pleural Interface & Lung Pulse Context",
      caption: "Dynamic lung interface loop illustrating loss of normal horizontal pleural sliding.",
      annotations: "Rib shadows flank the intercostal space ('Bat Sign'); horizontal pleural line lacks normal 'ants marching' shimmer.",
      significance: "Absent sliding + absent B-lines + absent lung pulse warrants sweep for Lung Point.",
      author: "Volpicelli G et al.",
      sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3923561/",
      license: "CC BY 2.0",
      attribution: "Volpicelli G et al., Critical Ultrasound Journal (CC BY 2.0)",
      chapters: ["pocus-m02-c04", "pocus-m10-c05"]
    },
    lung_effusion: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/lung-pleural-effusion.jpg",
      title: "Pleural Effusion — Supradiaphragmatic Anechoic Fluid",
      caption: "Dependent anechoic (black) pleural fluid collection sitting superior to the diaphragm at the PLAPS point.",
      annotations: "Curved bright line: hemidiaphragm. Anechoic pocket above diaphragm: pleural effusion. Look for thoracic vertebral bodies continuing above diaphragm (Spine Sign).",
      significance: "Detects as little as 20 mL fluid; Balik volume (mL) ≈ 20 × maximal interpleural separation (mm).",
      author: "Harstonraven",
      sourceUrl: "https://commons.wikimedia.org/wiki/Category:Ultrasound_images_of_lungs",
      license: "CC BY-SA 4.0",
      attribution: "Harstonraven, Wikimedia Commons (CC BY-SA 4.0)",
      chapters: ["pocus-m02-c05", "pocus-m08-c07", "pocus-m09-c02", "pocus-m09-c07", "pocus-m10-c06", "pocus-m10-c07", "pocus-m10-c08"]
    },

    // --- CRITICAL CARE ECHOCARDIOGRAPHY ---
    plax_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/plax.webm",
      title: "Parasternal Long Axis (PLAX) — Normal Cine",
      caption: "Standard PLAX showing RVOT anteriorly, interventricular septum, LV cavity, mitral leaflets, left atrium, and aortic root/LVOT.",
      annotations: "Anterior: RVOT. Center: LV & MV anterior leaflet (check EPSS <7 mm). Right: LA & Ao root (1:1:1 rule). Deep to LA: descending thoracic aorta.",
      significance: "Primary view for qualitative EF, EPSS, LVOT diameter, and distinguishing pericardial (anterior to descending Ao) vs pleural fluid.",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c01", "pocus-m03-c02", "pocus-m03-c06", "pocus-m03-c09", "pocus-m09-c01", "pocus-m09-c06", "pocus-m10-c08"]
    },
    psax_pm_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/psax-pm.webm",
      title: "Parasternal Short Axis (PSAX, Papillary Level) — Normal Cine",
      caption: "Circular LV short-axis cross-section with symmetric radial thickening and crescentic RV.",
      annotations: "Circular chamber: LV with anterolateral & posteromedial papillary muscles. Left/anterior crescent: RV. Septum remains rounded toward RV.",
      significance: "Reference view for detecting septal flattening ('D-sign') and territorial wall-motion abnormalities (LAD/LCx/RCA).",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c03", "pocus-m03-c07", "pocus-m10-c03"]
    },
    psax_apical_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/psax-apical.webm",
      title: "Parasternal Short Axis (Apical Level) — Normal Cine",
      caption: "Distal apical short-axis sweep demonstrating symmetric apical myocardial thickening.",
      annotations: "Symmetric circumferential thickening at apex; rule out apical akinesis (LAD / Takotsubo).",
      significance: "Completes base-to-apex PSAX sweep.",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c03"]
    },
    a4c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a4c.webm",
      title: "Apical Four-Chamber (A4C) — Normal Cine",
      caption: "Non-foreshortened A4C showing balanced RV/LV basal ratio (<0.6) and vigorous longitudinal tricuspid annular motion.",
      annotations: "Top: LV apex (pointy). Left side (Cardiac preset): RV (moderator band) & RA. Right side: LV & LA. Lateral tricuspid annulus = TAPSE M-mode target.",
      significance: "Gold standard window for RV/LV ratio, TAPSE, FAC, McConnell sign, and E/A or E/e' Doppler.",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c01", "pocus-m03-c04", "pocus-m03-c06", "pocus-m03-c07", "pocus-m03-c10", "pocus-m09-c06", "pocus-m10-c03"]
    },
    a2c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a2c.webm",
      title: "Apical Two-Chamber (A2C) — Normal Cine",
      caption: "True 2-chamber view visualizing LV anterior and inferior walls with left atrium.",
      annotations: "Left: inferior wall. Right: anterior wall. Bottom: LA.",
      significance: "Paired with A4C for Biplane Simpson LVEF quantification.",
      author: "CardioNetworks ECGpedia (Vdbilt)",
      sourceUrl: "https://en.ecgpedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECGpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c04", "pocus-m03-c06"]
    },
    a3c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a3c.webm",
      title: "Apical Three-Chamber (A3C / Apical Long Axis) — Normal Cine",
      caption: "Visualizes LVOT, aortic valve, mitral valve, anteroseptal, and inferolateral walls.",
      annotations: "Outflow aligned parallel to beam — ideal for screening SAM and LVOT gradients alongside A5C.",
      significance: "Alternative window to A5C for LVOT VTI and SAM evaluation.",
      author: "CardioNetworks ECGpedia (Vdbilt)",
      sourceUrl: "https://en.ecgpedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECGpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c04", "pocus-m03-c10"]
    },
    a5c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/a5c.webm",
      title: "Apical Five-Chamber (A5C) — Normal Cine",
      caption: "Tilting anteriorly from A4C opens the LVOT and aortic valve centrally for parallel PW-Doppler VTI alignment.",
      annotations: "Central outflow tract (5th chamber): place PW sample gate 0.5–1 cm proximal to aortic valve leaflets.",
      significance: "Primary window for Stroke Volume, Cardiac Output, and Passive Leg Raise ΔVTI (≥10–12%).",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c04", "pocus-m03-c09", "pocus-m04-c06", "pocus-m04-c07", "pocus-m09-c05", "pocus-m09-c10", "pocus-m10-c01"]
    },
    subcostal_4c_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/subcostal-4c.webm",
      title: "Subcostal Four-Chamber (S4C) — Normal Cine",
      caption: "Uses the liver acoustic window to image RA, RV, LA, and LV beneath hyperinflated lungs.",
      annotations: "Near-field triangle: liver. Immediately deep to liver: RA & RV free wall (measure RV wall thickness ≤5 mm here). Deep: LA & LV.",
      significance: "Primary CPR pulse-check view (CASA <10 s), eFAST cardiac view, and COPD/ARDS rescue window.",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c05", "pocus-m03-c08", "pocus-m09-c04", "pocus-m09-c08"]
    },
    tamponade_cine: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/efast-pericardial-tamponade.webm",
      title: "Pericardial Effusion & Tamponade Physiology Cine",
      caption: "Large circumferential pericardial effusion compressing right-sided chambers.",
      annotations: "Dark rim encircling heart: pericardial fluid. Observe RA systolic inversion and RV diastolic free-wall collapse.",
      significance: "Life-threatening obstructive shock — integrate with plethoric IVC and clinical pulsus/hypotension before pericardiocentesis.",
      author: "Pizzuti A et al.",
      sourceUrl: "https://commons.wikimedia.org/",
      license: "CC BY 2.0",
      attribution: "Pizzuti A et al., Cases Journal (CC BY 2.0)",
      chapters: ["pocus-m03-c08", "pocus-m09-c01", "pocus-m09-c04", "pocus-m09-c06", "pocus-m09-c08", "pocus-m10-c01", "pocus-m10-c03", "pocus-m10-c07"]
    },
    suprasternal_cine: {
      type: "video",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/suprasternal-arch.webm",
      title: "Suprasternal Notch — Aortic Arch Cine",
      caption: "Long-axis aortic arch with brachiocephalic, left common carotid, and left subclavian branches.",
      annotations: "Curved tubular arch: ascending → transverse → descending thoracic aorta.",
      significance: "Adjunct screen for proximal thoracic aortic aneurysm or intimal dissection flap.",
      author: "CardioNetworks ECHOpedia (Vdbilt)",
      sourceUrl: "https://www.echopedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "CardioNetworks ECHOpedia (CC BY-SA 3.0)",
      chapters: ["pocus-m03-c01", "pocus-m03-c02"]
    },

    // --- IVC & VExUS ---
    subcostal_ivc_gif: {
      type: "image",
      src: "echo-expert-pro/3d-probe/assets/clinical-ultrasound/subcostal-ivc.gif",
      title: "Subcostal IVC Longitudinal Cine",
      caption: "Long-axis IVC traversing the liver and entering the right atrium with hepatic vein confluence.",
      annotations: "Left/superior: Right Atrium. Mid-vessel branch: hepatic vein entering IVC. Measure AP diameter perpendicular to walls 2 cm distal to RA junction.",
      significance: "Entry gate for VExUS (≥2.0 cm) and ASE RAP brackets (≤2.1 cm & >50% collapse).",
      author: "Tinss",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Inferior_vena_cava_ultrasound.gif",
      license: "CC BY-SA 4.0",
      attribution: "Tinss, Wikimedia Commons (CC BY-SA 4.0)",
      chapters: ["pocus-m03-c05", "pocus-m04-c01", "pocus-m04-c02", "pocus-m04-c03", "pocus-m04-c04", "pocus-m05-c03", "pocus-m09-c10", "pocus-m10-c07"]
    },
    portal_vein_doppler: {
      type: "image",
      src: "assets/pocus/portal-vein-doppler.jpg",
      title: "Portal Vein PW-Doppler Spectral Trace",
      caption: "Real clinical pulsed-wave Doppler of the portal vein showing continuous hepatopetal flow above baseline with mild pulsatility (normal-to-borderline PPF).",
      annotations: "B-mode (top): bright echogenic portal vein wall with Colour Doppler box & PW gate inside lumen. Spectral trace (bottom): velocity envelope above baseline; measure Vmax and Vmin.",
      significance: "Demonstrates real portal vein PW-Doppler acquisition; PPF = (Vmax − Vmin) / Vmax × 100 (<30% normal, 30–49% mild, ≥50% severe).",
      author: "Mikael Häggström, M.D.",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Doppler_ultrasonography_of_the_portal_vein_in_cirrhosis.jpg",
      license: "CC0 (Public Domain)",
      attribution: "Mikael Häggström, M.D., Wikimedia Commons (CC0)",
      chapters: ["pocus-m05-c02", "pocus-m05-c05", "pocus-m05-c07", "pocus-m05-c08", "pocus-m10-c04"]
    },
    liver_ruq: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/liver-ruq-ultrasound.jpg",
      title: "RUQ Liver & Hepatic Window",
      caption: "Right upper quadrant acoustic window displaying homogeneous hepatic parenchyma, portal structures, and diaphragm interface.",
      annotations: "Mid-gray parenchyma: liver. Bright tubular walls: portal branches. Thin-walled vessels draining toward IVC: hepatic veins.",
      significance: "Essential acoustic window for Morison's pouch (FAST), IVC transhepatic rescue, hepatic vein & portal vein VExUS Doppler.",
      author: "Ptrump16",
      sourceUrl: "https://commons.wikimedia.org/",
      license: "CC BY-SA 4.0",
      attribution: "Ptrump16, Wikimedia Commons (CC BY-SA 4.0)",
      chapters: ["pocus-m05-c01", "pocus-m05-c04", "pocus-m06-c01", "pocus-m06-c03", "pocus-m09-c05"]
    },
    renal_normal: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/renal-ultrasound-nd.jpg",
      title: "Normal Kidney Ultrasound Reference",
      caption: "Longitudinal renal view showing hypoechoic cortex surrounding bright echogenic renal sinus fat without hydronephrosis.",
      annotations: "Outer rim: renal cortex. Triangular medullary pyramids between cortical columns (interlobar vessels run here for VExUS!). Central bright zone: renal sinus.",
      significance: "Baseline screen excluding hydronephrosis before intrarenal venous Doppler (VExUS).",
      author: "Nevit Dilmen",
      sourceUrl: "https://commons.wikimedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "Nevit Dilmen, Wikimedia Commons (CC BY-SA 3.0)",
      chapters: ["pocus-m05-c01", "pocus-m05-c06", "pocus-m06-c04", "pocus-m10-c04"]
    },
    renal_hydro_upj: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/renal-hydronephrosis-upj.jpg",
      title: "Hydronephrosis — Pelvicalyceal Dilatation",
      caption: "Moderate-to-severe obstructive hydronephrosis with branching anechoic fluid filling the renal pelvis and calyces.",
      annotations: "Central branching black cavities: dilated calyces communicating with renal pelvis. Verify absence of Colour Doppler signal inside fluid.",
      significance: "Identifies post-renal obstructive AKI / urosepsis requiring urgent decompression (and contraindicates diuretics!).",
      author: "Hansen KL, Nielsen MB",
      sourceUrl: "https://commons.wikimedia.org/",
      license: "CC BY 4.0",
      attribution: "Hansen KL & Nielsen MB (CC BY 4.0)",
      chapters: ["pocus-m05-c06", "pocus-m06-c04", "pocus-m09-c05", "pocus-m10-c07"]
    },
    renal_hydro_thin: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/renal-hydronephrosis-cortical-thinning.jpg",
      title: "Severe Hydronephrosis with Cortical Thinning",
      caption: "Advanced chronic/severe obstruction with ballooned collecting system and thinned renal cortex.",
      annotations: "Markedly thinned outer parenchymal rim surrounding confluent anechoic calyces ('bear-paw' appearance).",
      significance: "Indicates severe/prolonged obstructive uropathy.",
      author: "Hansen KL, Nielsen MB",
      sourceUrl: "https://commons.wikimedia.org/",
      license: "CC BY 4.0",
      attribution: "Hansen KL & Nielsen MB (CC BY 4.0)",
      chapters: ["pocus-m06-c04"]
    },

    // --- ABDOMINAL, AORTA, DIAPHRAGM & VASCULAR ---
    efast_trauma_cine: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/efast-bedside-pocus-gillman.webm",
      title: "Bedside Trauma / Resuscitation POCUS Cine",
      caption: "Real-time trauma ultrasound loop evaluating peritoneal/thoracic recesses.",
      annotations: "Dynamic sweep across interface looking for anechoic free-fluid stripes.",
      significance: "Positive eFAST in an unstable trauma patient expedites operative hemorrhage control.",
      author: "Gillman L, Kirkpatrick A",
      sourceUrl: "https://pmc.ncbi.nlm.nih.gov/",
      license: "CC BY 2.0",
      attribution: "Gillman L & Kirkpatrick A (CC BY 2.0)",
      chapters: ["pocus-m06-c02", "pocus-m09-c09"]
    },
    abdominal_free_fluid: {
      type: "image",
      src: "echo-expert-pro/assets/pocus-media/abdominal-free-fluid.jpg",
      title: "Intraperitoneal Free Fluid / Ascites",
      caption: "Anechoic peritoneal fluid outlining echogenic bowel loops and mesenteric reflections.",
      annotations: "Black surrounding space: ascites/free fluid. Central floating bright structures: gas-filled bowel loops.",
      significance: "Maps safe fluid pocket depth for diagnostic/therapeutic paracentesis.",
      author: "Nevit Dilmen",
      sourceUrl: "https://commons.wikimedia.org/",
      license: "CC BY-SA 3.0",
      attribution: "Nevit Dilmen, Wikimedia Commons (CC BY-SA 3.0)",
      chapters: ["pocus-m06-c02", "pocus-m06-c05", "pocus-m06-c07", "pocus-m08-c08", "pocus-m10-c06", "pocus-m10-c07"]
    },
    aorta_normal: {
      type: "image",
      src: "assets/pocus/aorta-normal.jpg",
      title: "Normal Abdominal Aorta (Axial View)",
      caption: "Normal-caliber abdominal aorta anterior to the vertebral body shadow; note teaching caveat on inner vs outer wall calipers.",
      annotations: "Deep bright arc + shadow: vertebral body. Circular vessel anterior/left of spine: aorta (always measure OUTER-to-OUTER!).",
      significance: "Normal aortic diameter <3.0 cm rules out AAA when proximal, mid, and distal segments are traced completely.",
      author: "Timothy Jang (Medscape / Wikimedia)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:US_normal_abdominal_aorta.JPG",
      license: "CC BY-SA 3.0",
      attribution: "Timothy Jang, Wikimedia Commons (CC BY-SA 3.0)",
      chapters: ["pocus-m06-c06"]
    },
    aaa_axial: {
      type: "image",
      src: "assets/pocus/aaa-axial-annotated.jpg",
      title: "Abdominal Aortic Aneurysm (Axial, Annotated)",
      caption: "Markedly dilated abdominal aorta (>3.0 cm) in axial plane with labeled outer walls.",
      annotations: "Outer-to-outer calipers span true aneurysm wall including any echogenic intramural thrombus.",
      significance: "Diameter ≥3.0 cm defines AAA; >5.0–5.5 cm carries high rupture risk.",
      author: "Mikael Häggström, M.D.",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ultrasonography_of_abdominal_aortic_aneurysm_in_axial_plane,_annotated.jpg",
      license: "CC0 (Public Domain)",
      attribution: "Mikael Häggström, M.D., Wikimedia Commons (CC0)",
      chapters: ["pocus-m06-c06", "pocus-m09-c01"]
    },
    aaa_thrombus: {
      type: "image",
      src: "assets/pocus/aaa-mural-thrombus.jpg",
      title: "Abdominal Aortic Aneurysm with Mural Thrombus",
      caption: "Large AAA containing eccentric echogenic mural thrombus narrowing the central patent lumen.",
      annotations: "Central dark circle: perfused lumen. Surrounding gray crescent: mural thrombus. True outer wall extends far beyond the patent lumen!",
      significance: "Classic pitfall: measuring only the inner patent lumen misses the aneurysm completely!",
      author: "Mikael Häggström, M.D.",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ultrasonography_of_abdominal_aortic_aneurysm_with_mural_thrombus.jpg",
      license: "CC0 (Public Domain)",
      attribution: "Mikael Häggström, M.D., Wikimedia Commons (CC0)",
      chapters: ["pocus-m06-c06"]
    },
    diaphragm_cine: {
      type: "video",
      src: "echo-expert-pro/assets/pocus-media/diaphragm-respiratory-echo.webm",
      title: "Respiratory Variation & Diaphragmatic Context Cine",
      caption: "Dynamic respiratory motion cine illustrating cyclical thoracoabdominal excursion.",
      annotations: "Observe cyclical inspiratory/expiratory excursion and heart-lung interaction.",
      significance: "Contextualizes diaphragmatic excursion and respirophasic cardiac/venous variation.",
      author: "Ginghina C et al.",
      sourceUrl: "https://pmc.ncbi.nlm.nih.gov/",
      license: "CC BY 2.0",
      attribution: "Ginghina C et al., Cardiovascular Ultrasound (CC BY 2.0)",
      chapters: ["pocus-m07-c01", "pocus-m07-c02", "pocus-m07-c03", "pocus-m07-c04", "pocus-m07-c05", "pocus-m10-c05"]
    },
    ijv_neck: {
      type: "image",
      src: "assets/pocus/ijv-neck-ultrasound.jpg",
      title: "Right Internal Jugular Vein & Carotid Anatomy (Neck Ultrasound)",
      caption: "Transverse neck ultrasound demonstrating internal jugular vein alongside common carotid artery (with adjacent mass narrowing IJV).",
      annotations: "Assess vessel compressibility, carotid artery pulsatility, overlap, and patency BEFORE prepping for CVC!",
      significance: "Pre-procedural mapping (PERSEUS/ESA 2020) prevents arterial puncture and failed cannulation in thrombosed/compressed IJV.",
      author: "Wikimedia Commons contributor",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ultrasound_showing_right_IJV_narrowing_lower_neck_at_the_lower_neck_due_to_compression_by_adjacent_neck_mass.jpg",
      license: "CC BY-SA 4.0",
      attribution: "Wikimedia Commons (CC BY-SA 4.0)",
      chapters: ["pocus-m04-c05", "pocus-m08-c01", "pocus-m08-c02"]
    },
    dvt_femoral: {
      type: "image",
      src: "assets/pocus/dvt-femoral-annotated.jpg",
      title: "Femoral Deep Vein Thrombosis (Annotated Doppler)",
      caption: "Annotated lower-extremity Doppler ultrasound showing echogenic thrombus and absent flow in the femoral vein compared with patent adjacent artery.",
      annotations: "Top patent vessel with colour: femoral artery. Thrombosed vein: echogenic intraluminal material + absent compressibility/flow.",
      significance: "Confirms proximal lower-extremity DVT; never cannulate a non-compressible thrombosed vein.",
      author: "Mikael Häggström, M.D.",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ultrasonography_of_deep_vein_thrombosis_of_the_femoral_vein_-annotated.jpg",
      license: "CC0 (Public Domain)",
      attribution: "Mikael Häggström, M.D., Wikimedia Commons (CC0)",
      chapters: ["pocus-m08-c04", "pocus-m08-c06", "pocus-m10-c06"]
    },
    dvt_cfv_gsj: {
      type: "image",
      src: "assets/pocus/dvt-cfv-gsj.jpg",
      title: "Common Femoral Vein DVT at Saphenofemoral Junction",
      caption: "Labeled ultrasound of thrombus inside the common femoral vein extending toward the great saphenous junction.",
      annotations: "Key 2-point DVT landmark: inspect CFV from inguinal ligament through saphenofemoral junction and femoral bifurcation.",
      significance: "Critical proximal DVT zone in BLUE protocol (A-profile + DVT = Pulmonary Embolism).",
      author: "Mikael Häggström, M.D.",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Deep_vein_thrombosis_distally_to_the_great_saphenous_vein,_labeled.jpg",
      license: "CC0 (Public Domain)",
      attribution: "Mikael Häggström, M.D., Wikimedia Commons (CC0)",
      chapters: ["pocus-m08-c06", "pocus-m09-c01", "pocus-m09-c02", "pocus-m09-c07"]
    }
  };

  // Verified oEmbed-checked YouTube Video Library
  const VIDEO_LIBRARY = {
    v_stanford_intro: {
      ytId: "F1C57PR2iX8",
      title: "Intro to Scanning with Point of Care Ultrasound",
      publisher: "Stanford Medicine 25",
      duration: "4:07",
      desc: "Bedside probe handling, screen orientation, and ergonomic scanning fundamentals.",
      objective: "Demonstrate transducer orientation and fundamental scanning movements.",
      groups: ["fundamentals"]
    },
    v_stanford_start: {
      ytId: "y2KNTbJVVr4",
      title: "Getting Started with Point of Care Ultrasound (Knobology & Clips)",
      publisher: "Stanford Medicine 25",
      duration: "5:45",
      desc: "Practical machine knobology, depth/gain optimization, and recording 3–5 second cine loops.",
      objective: "Optimize B-mode depth, gain, and dynamic cine capture.",
      groups: ["fundamentals"]
    },
    v_pocus101_lung: {
      ytId: "PCMozYHVqHo",
      title: "Lung Ultrasound — Basic Anatomy & Lung Sliding",
      publisher: "POCUS 101 / POCUS Geek",
      duration: "8:15",
      desc: "Step-by-step Bat Sign identification, pleural sliding, A-lines, and pneumothorax rule-out.",
      objective: "Identify normal pleural line, Bat Sign, and lung sliding.",
      groups: ["lung"]
    },
    v_core_lung: {
      ytId: "9vo2iDGW0Vg",
      title: "Lung POCUS Scanning Basics (5 Minute Sono)",
      publisher: "Core Ultrasound",
      duration: "10:30",
      desc: "Practical bedside acquisition for A-lines, B-lines, pleural effusion, and lung consolidation.",
      objective: "Differentiate A-profile, B-lines, consolidation, and effusion.",
      groups: ["lung", "diaphragm"]
    },
    v_stanford_cardiac: {
      ytId: "fsRrC53sWus",
      title: "Point of Care Cardiac Ultrasound (Focused Echo)",
      publisher: "Stanford Medicine 25",
      duration: "8:20",
      desc: "Probe placement and orientation for PLAX, PSAX, A4C, and Subcostal cardiac windows.",
      objective: "Acquire the 4 standard FoCUS acoustic windows.",
      groups: ["cardiac"]
    },
    v_stanford_echo_mistakes: {
      ytId: "CW3TLabogko",
      title: "Common Mistakes in Point of Care Cardiac Ultrasound",
      publisher: "Stanford Medicine 25",
      duration: "6:10",
      desc: "How to recognize and correct foreshortened apical views, oblique PLAX, and pericardial vs pleural pitfalls.",
      objective: "Avoid foreshortening and descending-aorta misinterpretation.",
      groups: ["cardiac"]
    },
    v_core_cardiac: {
      ytId: "jEeJ8otZC0c",
      title: "Basic Cardiac Ultrasound: Tips and Tricks",
      publisher: "Core Ultrasound",
      duration: "9:00",
      desc: "Hands-on window optimization for ICU and emergency echocardiography.",
      objective: "Optimize difficult intercostal and subcostal cardiac views.",
      groups: ["cardiac"]
    },
    v_pocus101_ivc: {
      ytId: "vmmrjy1bhEc",
      title: "IVC Ultrasound Step-by-Step",
      publisher: "POCUS 101",
      duration: "5:50",
      desc: "Subcostal IVC acquisition, hepatic vein landmarking, and avoiding aorta confusion.",
      objective: "Measure IVC diameter accurately 2 cm distal to RA junction.",
      groups: ["ivc"]
    },
    v_core_ivc: {
      ytId: "QpkMAXyJozg",
      title: "5 Minute Sono — Inferior Vena Cava (IVC)",
      publisher: "Core Ultrasound",
      duration: "4:32",
      desc: "Dynamic respiratory IVC evaluation, ASE RAP brackets, and clinical limitations.",
      objective: "Interpret IVC collapsibility and distensibility in context.",
      groups: ["ivc"]
    },
    v_pocus101_vexus: {
      ytId: "1GHvs4QITAk",
      title: "VExUS Made Easy: 4 Simple Steps to Assess Venous Congestion",
      publisher: "POCUS 101",
      duration: "11:20",
      desc: "Complete walkthrough of IVC gate, hepatic vein, portal vein PPF, intrarenal Doppler, and Grade 0–3 scoring.",
      objective: "Perform and grade a complete VExUS examination.",
      groups: ["vexus", "protocols"]
    },
    v_nephro_vexus: {
      ytId: "WrsrvingZGI",
      title: "How to Perform VExUS Scan (Venous Excess Ultrasound)",
      publisher: "Abhilash NephroPOCUS (Dr. Koratala)",
      duration: "12:15",
      desc: "Probe positioning, Colour scale optimization, and Doppler acquisition across HV, PV, and intrarenal veins.",
      objective: "Acquire diagnostic hepatic, portal, and intrarenal PW-Doppler traces.",
      groups: ["vexus"]
    },
    v_nephro_hv: {
      ytId: "7KII6btTGJ8",
      title: "Hepatic Vein Doppler Waveform Components (A, S, V, D)",
      publisher: "Abhilash NephroPOCUS (Dr. Koratala)",
      duration: "4:45",
      desc: "ECG-gated correlation of A, S, V, and D waves and recognition of S-wave blunting vs reversal.",
      objective: "Distinguish Normal (S>D), Mild (S<D), and Severe (S-reversal) HV waveforms.",
      groups: ["vexus"]
    },
    v_nephro_pv: {
      ytId: "YCh4871Fh3k",
      title: "Portal Vein Doppler & Response to Diuretic Therapy",
      publisher: "Abhilash NephroPOCUS (Dr. Koratala)",
      duration: "3:40",
      desc: "Serial tracking of portal vein pulsatility fraction during de-resuscitation.",
      objective: "Apply portal vein PPF to monitor decongestion.",
      groups: ["vexus"]
    },
    v_pocus101_efast: {
      ytId: "F88B5-w0qAY",
      title: "How to Perform the eFAST / FAST Scan",
      publisher: "POCUS 101",
      duration: "9:30",
      desc: "Step-by-step RUQ, LUQ, cardiac, pelvic, and thoracic eFAST windows.",
      objective: "Execute rapid eFAST scanning in trauma and shock.",
      groups: ["abdomen", "protocols", "cases"]
    },
    v_pocus101_cvc: {
      ytId: "vIbcAv9udso",
      title: "Ultrasound-Guided Central Line Placement Step-by-Step",
      publisher: "POCUS 101",
      duration: "10:15",
      desc: "Pre-scan mapping, dynamic needle-tip tracking, and guidewire verification.",
      objective: "Perform safe dynamic ultrasound-guided vascular cannulation.",
      groups: ["vascular", "cases"]
    }
  };

  // Original KnockoutNotes schematic diagrams (always labeled "Schematic Illustration")
  const SCHEMATIC_DIAGRAMS = {
    "physics-probes": `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: ultrasound probes frequency versus penetration">
      <rect width="640" height="220" rx="10" fill="#07111f"/>
      <text x="18" y="24" fill="#7dd3fc" font-size="12" font-weight="800">SCHEMATIC: TRANSDUCER FREQUENCY vs PENETRATION</text>
      <rect x="20" y="40" width="188" height="162" rx="8" fill="#0e1e36" stroke="#38bdf8" stroke-width="1.4"/>
      <rect x="64" y="54" width="100" height="14" rx="3" fill="#38bdf8"/>
      <rect x="64" y="72" width="100" height="48" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-dasharray="4 3"/>
      <text x="114" y="142" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="800">LINEAR (7–15 MHz)</text>
      <text x="114" y="160" text-anchor="middle" fill="#38bdf8" font-size="10.5">Shallow 2–6 cm • High Detail</text>
      <text x="114" y="178" text-anchor="middle" fill="#94a3b8" font-size="9.5">Vascular, Pleura, Airway, DVT</text>
      <rect x="226" y="40" width="188" height="162" rx="8" fill="#0e1e36" stroke="#10b981" stroke-width="1.4"/>
      <rect x="298" y="54" width="44" height="14" rx="4" fill="#10b981"/>
      <polygon points="300,70 340,70 385,122 255,122" fill="rgba(16,185,129,0.2)" stroke="#10b981" stroke-dasharray="4 3"/>
      <text x="320" y="142" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="800">PHASED (1–5 MHz)</text>
      <text x="320" y="160" text-anchor="middle" fill="#34d399" font-size="10.5">Deep 12–24 cm • Small Footprint</text>
      <text x="320" y="178" text-anchor="middle" fill="#94a3b8" font-size="9.5">Echo, CW/PW Doppler, Lung</text>
      <rect x="432" y="40" width="188" height="162" rx="8" fill="#0e1e36" stroke="#f59e0b" stroke-width="1.4"/>
      <path d="M484,60 Q526,78 568,60 L562,50 Q526,66 490,50 Z" fill="#f59e0b"/>
      <polygon points="486,64 566,64 596,122 456,122" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-dasharray="4 3"/>
      <text x="526" y="142" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="800">CURVILINEAR (2–5 MHz)</text>
      <text x="526" y="160" text-anchor="middle" fill="#fbbf24" font-size="10.5">Deep 14–30 cm • Wide Sector</text>
      <text x="526" y="178" text-anchor="middle" fill="#94a3b8" font-size="9.5">Abdomen, Renal, VExUS, FAST</text>
    </svg>`,

    "lung-normal-vs-ptx": `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: seashore sign versus barcode and lung point">
      <rect width="640" height="230" rx="10" fill="#06101e"/>
      <text x="18" y="24" fill="#7dd3fc" font-size="12" font-weight="800">SCHEMATIC: SEASHORE (NORMAL) vs BARCODE &amp; LUNG POINT (PTX)</text>
      <rect x="20" y="38" width="286" height="176" rx="8" fill="#0b1729" stroke="#10b981" stroke-width="1.4"/>
      <text x="163" y="56" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">NORMAL: BAT SIGN + SEASHORE</text>
      <rect x="52" y="68" width="34" height="14" rx="7" fill="#94a3b8"/><rect x="54" y="82" width="30" height="40" fill="#020617"/>
      <rect x="240" y="68" width="34" height="14" rx="7" fill="#94a3b8"/><rect x="242" y="82" width="30" height="40" fill="#020617"/>
      <line x1="88" y1="80" x2="238" y2="80" stroke="#f8fafc" stroke-width="3"/>
      <line x1="88" y1="102" x2="238" y2="102" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="5 4"/>
      <rect x="38" y="136" width="250" height="52" rx="4" fill="#020617" stroke="#334155"/>
      <line x1="38" y1="148" x2="288" y2="148" stroke="#cbd5e1"/><line x1="38" y1="158" x2="288" y2="158" stroke="#f8fafc" stroke-width="2"/>
      <rect x="38" y="160" width="250" height="28" fill="#475569" opacity="0.45"/>
      <text x="163" y="204" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">M-mode: Waves above / Granular Sand below</text>
      <rect x="334" y="38" width="286" height="176" rx="8" fill="#0b1729" stroke="#ef4444" stroke-width="1.4"/>
      <text x="477" y="56" text-anchor="middle" fill="#f87171" font-size="11.5" font-weight="800">PNEUMOTHORAX: BARCODE &amp; LUNG POINT</text>
      <rect x="352" y="68" width="250" height="54" rx="4" fill="#020617" stroke="#334155"/>
      <line x1="352" y1="80" x2="602" y2="80" stroke="#cbd5e1"/><line x1="352" y1="92" x2="602" y2="92" stroke="#f8fafc" stroke-width="2"/>
      <line x1="352" y1="104" x2="602" y2="104" stroke="#cbd5e1"/><line x1="352" y1="114" x2="602" y2="114" stroke="#cbd5e1"/>
      <rect x="352" y="136" width="125" height="52" fill="#020617" stroke="#ef4444"/>
      <rect x="477" y="136" width="125" height="52" fill="#334155" stroke="#10b981"/>
      <line x1="477" y1="134" x2="477" y2="190" stroke="#facc15" stroke-width="2"/>
      <text x="477" y="204" text-anchor="middle" fill="#facc15" font-size="10" font-weight="800">LUNG POINT (Transition ≈100% Specific)</text>
    </svg>`,

    "lung-b-vs-consol": `<svg viewBox="0 0 640 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: B-lines, consolidation shred sign, and effusion">
      <rect width="640" height="215" rx="10" fill="#06101e"/>
      <text x="18" y="24" fill="#7dd3fc" font-size="12" font-weight="800">SCHEMATIC: B-LINES · CONSOLIDATION (SHRED) · EFFUSION</text>
      <rect x="18" y="38" width="192" height="160" rx="8" fill="#0b1729" stroke="#38bdf8"/>
      <line x1="34" y1="68" x2="194" y2="68" stroke="#f8fafc" stroke-width="3"/>
      <polygon points="74,68 82,68 66,168 52,168" fill="rgba(226,232,240,0.6)"/>
      <polygon points="112,68 120,68 122,168 108,168" fill="rgba(226,232,240,0.75)"/>
      <polygon points="148,68 156,68 176,168 162,168" fill="rgba(226,232,240,0.6)"/>
      <text x="114" y="188" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="800">≥3 B-Lines (Interstitial)</text>
      <rect x="224" y="38" width="192" height="160" rx="8" fill="#0b1729" stroke="#f59e0b"/>
      <path d="M240,68 L400,68 L400,122 Q375,140 355,126 Q330,146 300,130 Q270,144 240,128 Z" fill="#475569" stroke="#fbbf24" stroke-width="1.6"/>
      <ellipse cx="290" cy="98" rx="9" ry="3.5" fill="#f8fafc"/><ellipse cx="348" cy="94" rx="11" ry="3.5" fill="#f8fafc"/>
      <text x="320" y="168" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="700">Shred Sign + Hepatisation</text>
      <text x="320" y="188" text-anchor="middle" fill="#f59e0b" font-size="10.5" font-weight="800">Dynamic Air Bronchograms</text>
      <rect x="430" y="38" width="192" height="160" rx="8" fill="#0b1729" stroke="#10b981"/>
      <rect x="448" y="66" width="156" height="84" rx="6" fill="#020617" stroke="#34d399"/>
      <path d="M448,128 Q526,112 604,128 L604,150 L448,150 Z" fill="#334155"/>
      <text x="526" y="98" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="800">ANECHOIC FLUID</text>
      <text x="526" y="172" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="700">Quad / Sinusoid / Spine Sign</text>
    </svg>`,

    "cardiac-focus-views": `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: 4 core FoCUS cardiac views">
      <rect width="640" height="220" rx="10" fill="#06101e"/>
      <text x="18" y="24" fill="#7dd3fc" font-size="12" font-weight="800">SCHEMATIC: 4 CORE FoCUS WINDOWS &amp; MARKER ORIENTATION</text>
      <rect x="16" y="38" width="146" height="166" rx="8" fill="#0b1729" stroke="#38bdf8"/>
      <text x="89" y="56" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="800">PLAX</text>
      <polygon points="32,118 112,82 144,118 112,158 32,138" fill="none" stroke="#94a3b8" stroke-width="1.8"/>
      <text x="89" y="182" text-anchor="middle" fill="#cbd5e1" font-size="9">Marker → Right Shoulder</text>
      <text x="89" y="196" text-anchor="middle" fill="#94a3b8" font-size="8.5">EPSS, EF, Effusion vs Desc Ao</text>
      <rect x="170" y="38" width="146" height="166" rx="8" fill="#0b1729" stroke="#f59e0b"/>
      <text x="243" y="56" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">PSAX (D-Sign)</text>
      <path d="M235,88 A30,30 0 1,1 235,148 L235,88 Z" fill="rgba(245,158,11,0.16)" stroke="#fbbf24" stroke-width="2.2"/>
      <path d="M233,88 Q200,118 233,148" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="1.8"/>
      <text x="243" y="182" text-anchor="middle" fill="#cbd5e1" font-size="9">Marker → Left Shoulder</text>
      <text x="243" y="196" text-anchor="middle" fill="#94a3b8" font-size="8.5">Systolic vs Diastolic D-Sign</text>
      <rect x="324" y="38" width="146" height="166" rx="8" fill="#0b1729" stroke="#10b981"/>
      <text x="397" y="56" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">A4C / A5C</text>
      <polygon points="397,72 356,154 438,154" fill="none" stroke="#94a3b8" stroke-width="1.8"/>
      <line x1="397" y1="72" x2="397" y2="154" stroke="#cbd5e1" stroke-width="1.6"/>
      <text x="397" y="182" text-anchor="middle" fill="#cbd5e1" font-size="9">Marker → Left Axilla</text>
      <text x="397" y="196" text-anchor="middle" fill="#94a3b8" font-size="8.5">RV:LV, TAPSE, LVOT VTI</text>
      <rect x="478" y="38" width="146" height="166" rx="8" fill="#0b1729" stroke="#ec4899"/>
      <text x="551" y="56" text-anchor="middle" fill="#f472b6" font-size="11" font-weight="800">SUBCOSTAL 4C</text>
      <ellipse cx="551" cy="126" rx="44" ry="20" fill="none" stroke="#94a3b8" stroke-width="1.8"/>
      <text x="551" y="182" text-anchor="middle" fill="#cbd5e1" font-size="9">Liver Window (CPR/COPD)</text>
      <text x="551" y="196" text-anchor="middle" fill="#94a3b8" font-size="8.5">Rotate 90° CCW → IVC</text>
    </svg>`,

    "ivc-hemodynamics": `<svg viewBox="0 0 640 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: IVC collapsibility versus distensibility">
      <rect width="640" height="205" rx="10" fill="#06101e"/>
      <text x="18" y="24" fill="#7dd3fc" font-size="12" font-weight="800">SCHEMATIC: IVC SPONTANEOUS COLLAPSIBILITY vs VENTILATED DISTENSIBILITY</text>
      <rect x="20" y="38" width="290" height="150" rx="8" fill="#0b1729" stroke="#38bdf8"/>
      <text x="165" y="58" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="800">SPONTANEOUS BREATHING</text>
      <text x="165" y="78" text-anchor="middle" fill="#cbd5e1" font-size="10">Inspiration drops pleural P → IVC collapses</text>
      <text x="165" y="110" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">CI = (Dmax − Dmin) / Dmax × 100</text>
      <text x="165" y="142" text-anchor="middle" fill="#f8fafc" font-size="10">ASE RAP: ≤2.1 cm &amp; &gt;50% → ~3 mmHg</text>
      <text x="165" y="166" text-anchor="middle" fill="#fbbf24" font-size="9.5">Unreliable alone for fluid responsiveness</text>
      <rect x="330" y="38" width="290" height="150" rx="8" fill="#0b1729" stroke="#10b981"/>
      <text x="475" y="58" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="800">PASSIVELY VENTILATED (CMV)</text>
      <text x="475" y="78" text-anchor="middle" fill="#cbd5e1" font-size="10">Positive breath raises pleural P → IVC distends</text>
      <text x="475" y="110" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800">DI = (Dmax − Dmin) / Dmin × 100</text>
      <text x="475" y="142" text-anchor="middle" fill="#f8fafc" font-size="10">Barbier &gt;18% | Feissel ΔIVC &gt;12%</text>
      <text x="475" y="166" text-anchor="middle" fill="#fbbf24" font-size="9.5">Fluid Responsiveness ≠ Fluid Tolerance</text>
    </svg>`,

    "vexus-algorithm": `<svg viewBox="0 0 660 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: Original VExUS grading flowchart Beaubien-Souligny 2020">
      <rect width="660" height="250" rx="10" fill="#06101e"/>
      <text x="18" y="24" fill="#34d399" font-size="12" font-weight="800">SCHEMATIC: ORIGINAL VExUS GRADING SYSTEM (BEAUBIEN-SOULIGNY 2020)</text>
      <rect x="215" y="38" width="230" height="40" rx="8" fill="#0f2544" stroke="#38bdf8" stroke-width="1.8"/>
      <text x="330" y="56" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">STEP 1: IVC DIAMETER</text>
      <text x="330" y="71" text-anchor="middle" fill="#7dd3fc" font-size="10">2 cm distal to RA / Hepatic Vein</text>
      <line x1="215" y1="58" x2="108" y2="58" stroke="#10b981" stroke-width="2"/><line x1="108" y1="58" x2="108" y2="96" stroke="#10b981" stroke-width="2"/>
      <text x="160" y="51" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="800">&lt; 2.0 cm</text>
      <rect x="30" y="96" width="156" height="52" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="1.8"/>
      <text x="108" y="118" text-anchor="middle" fill="#ecfdf5" font-size="13" font-weight="800">VExUS GRADE 0</text>
      <text x="108" y="135" text-anchor="middle" fill="#a7f3d0" font-size="9.5">Stops formal scoring</text>
      <line x1="445" y1="58" x2="540" y2="58" stroke="#f59e0b" stroke-width="2"/><line x1="540" y1="58" x2="540" y2="96" stroke="#f59e0b" stroke-width="2"/>
      <text x="492" y="51" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="800">≥ 2.0 cm</text>
      <rect x="370" y="96" width="270" height="46" rx="8" fill="#1e293b" stroke="#fbbf24" stroke-width="1.6"/>
      <text x="505" y="116" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800">STEP 2: COUNT SEVERE DOPPLERS</text>
      <text x="505" y="133" text-anchor="middle" fill="#cbd5e1" font-size="9.5">HV S-rev • PV PPF ≥50% • IRV Monophasic</text>
      <line x1="420" y1="142" x2="140" y2="180" stroke="#eab308" stroke-width="1.6"/>
      <line x1="505" y1="142" x2="342" y2="180" stroke="#f97316" stroke-width="1.6"/>
      <line x1="575" y1="142" x2="548" y2="180" stroke="#ef4444" stroke-width="1.6"/>
      <rect x="44" y="180" width="184" height="52" rx="8" fill="#422006" stroke="#eab308"/>
      <text x="136" y="202" text-anchor="middle" fill="#fef08a" font-size="12.5" font-weight="800">GRADE 1 (Mild)</text>
      <text x="136" y="220" text-anchor="middle" fill="#fde047" font-size="9.5">0 severe (normal or mild only)</text>
      <rect x="250" y="180" width="184" height="52" rx="8" fill="#431407" stroke="#f97316"/>
      <text x="342" y="202" text-anchor="middle" fill="#fed7aa" font-size="12.5" font-weight="800">GRADE 2 (Moderate)</text>
      <text x="342" y="220" text-anchor="middle" fill="#fdba74" font-size="9.5">EXACTLY 1 severe pattern</text>
      <rect x="456" y="180" width="184" height="52" rx="8" fill="#450a0a" stroke="#ef4444"/>
      <text x="548" y="202" text-anchor="middle" fill="#fecaca" font-size="12.5" font-weight="800">GRADE 3 (Severe)</text>
      <text x="548" y="220" text-anchor="middle" fill="#fca5a5" font-size="9.5">≥ 2 severe patterns</text>
    </svg>`,

    "vexus-hv-doppler": `<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: Hepatic vein Doppler waveforms">
      <rect width="640" height="200" rx="10" fill="#06101e"/>
      <text x="18" y="22" fill="#7dd3fc" font-size="11.5" font-weight="800">SCHEMATIC: HEPATIC VEIN PW-DOPPLER (A, S, V, D WAVES)</text>
      <rect x="18" y="34" width="192" height="150" rx="8" fill="#0b1729" stroke="#10b981"/>
      <line x1="28" y1="94" x2="200" y2="94" stroke="#475569"/>
      <polyline points="32,94 44,80 52,94 68,146 88,94 98,86 106,94 120,128 140,94 156,80 164,94 180,146 196,94" fill="none" stroke="#34d399" stroke-width="2.4"/>
      <text x="114" y="172" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">NORMAL: S &gt; D</text>
      <rect x="224" y="34" width="192" height="150" rx="8" fill="#0b1729" stroke="#eab308"/>
      <line x1="234" y1="94" x2="406" y2="94" stroke="#475569"/>
      <polyline points="238,94 250,78 258,94 274,118 294,94 304,84 312,94 326,146 346,94 362,78 370,94 386,118 402,94" fill="none" stroke="#facc15" stroke-width="2.4"/>
      <text x="320" y="172" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">MILD: S &lt; D (Blunted)</text>
      <rect x="430" y="34" width="192" height="150" rx="8" fill="#0b1729" stroke="#ef4444"/>
      <line x1="440" y1="94" x2="612" y2="94" stroke="#475569"/>
      <polyline points="444,94 456,78 466,94 482,54 502,94 512,86 520,94 536,148 556,94 572,78 582,94 598,54 610,94" fill="none" stroke="#f87171" stroke-width="2.4"/>
      <text x="526" y="172" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SEVERE: S-Wave Reversal</text>
    </svg>`,

    "vexus-pv-doppler": `<svg viewBox="0 0 640 195" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: Portal vein Doppler pulsatility">
      <rect width="640" height="195" rx="10" fill="#06101e"/>
      <text x="18" y="22" fill="#7dd3fc" font-size="11.5" font-weight="800">SCHEMATIC: PORTAL VEIN PW-DOPPLER — PPF = (Vmax − Vmin) / Vmax × 100</text>
      <rect x="18" y="34" width="192" height="145" rx="8" fill="#0b1729" stroke="#10b981"/>
      <line x1="28" y1="140" x2="200" y2="140" stroke="#475569"/>
      <path d="M28,84 Q50,74 72,84 T116,84 T160,84 T200,84" fill="none" stroke="#34d399" stroke-width="2.6"/>
      <text x="114" y="166" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">NORMAL: PPF &lt; 30%</text>
      <rect x="224" y="34" width="192" height="145" rx="8" fill="#0b1729" stroke="#eab308"/>
      <line x1="234" y1="140" x2="406" y2="140" stroke="#475569"/>
      <path d="M234,102 Q256,64 278,102 T322,102 T366,102 T406,102" fill="none" stroke="#facc15" stroke-width="2.6"/>
      <text x="320" y="166" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">MILD: PPF 30–49%</text>
      <rect x="430" y="34" width="192" height="145" rx="8" fill="#0b1729" stroke="#ef4444"/>
      <line x1="440" y1="140" x2="612" y2="140" stroke="#475569"/>
      <path d="M440,140 Q462,54 484,140 Q506,54 528,140 Q550,54 572,140 Q594,54 612,140" fill="none" stroke="#f87171" stroke-width="2.6"/>
      <text x="526" y="166" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SEVERE: PPF ≥ 50%</text>
    </svg>`,

    "vexus-irv-doppler": `<svg viewBox="0 0 640 195" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: Intrarenal venous Doppler">
      <rect width="640" height="195" rx="10" fill="#06101e"/>
      <text x="18" y="22" fill="#7dd3fc" font-size="11.5" font-weight="800">SCHEMATIC: INTRARENAL VENOUS PW-DOPPLER (BELOW BASELINE)</text>
      <rect x="18" y="34" width="192" height="145" rx="8" fill="#0b1729" stroke="#10b981"/>
      <line x1="28" y1="64" x2="200" y2="64" stroke="#475569"/>
      <path d="M28,112 Q50,120 72,112 T116,112 T160,112 T200,112" fill="none" stroke="#34d399" stroke-width="2.6"/>
      <text x="114" y="164" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">NORMAL: CONTINUOUS</text>
      <rect x="224" y="34" width="192" height="145" rx="8" fill="#0b1729" stroke="#eab308"/>
      <line x1="234" y1="64" x2="406" y2="64" stroke="#475569"/>
      <polyline points="234,64 250,114 268,64 282,114 298,64 318,64 334,114 352,64 366,114 382,64 406,64" fill="none" stroke="#facc15" stroke-width="2.4"/>
      <text x="320" y="164" text-anchor="middle" fill="#fde047" font-size="11" font-weight="800">MILD: BIPHASIC (S+D)</text>
      <rect x="430" y="34" width="192" height="145" rx="8" fill="#0b1729" stroke="#ef4444"/>
      <line x1="440" y1="64" x2="612" y2="64" stroke="#475569"/>
      <polyline points="440,64 456,64 474,126 492,64 524,64 542,126 560,64 592,64 610,122" fill="none" stroke="#f87171" stroke-width="2.4"/>
      <text x="526" y="164" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SEVERE: MONOPHASIC (D)</text>
    </svg>`,

    "diaphragm-za": `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic: Diaphragm excursion and thickening fraction">
      <rect width="640" height="190" rx="10" fill="#06101e"/>
      <text x="18" y="22" fill="#7dd3fc" font-size="11.5" font-weight="800">SCHEMATIC: DIAPHRAGM EXCURSION &amp; THICKENING FRACTION (EXODUS 2022)</text>
      <rect x="20" y="34" width="290" height="140" rx="8" fill="#0b1729" stroke="#38bdf8"/>
      <text x="165" y="54" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="800">ZONE OF APPOSITION (Linear 7–15 MHz)</text>
      <line x1="40" y1="76" x2="290" y2="76" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="40" y="76" width="250" height="24" fill="rgba(56,189,248,0.18)"/>
      <line x1="40" y1="100" x2="290" y2="100" stroke="#cbd5e1" stroke-width="2"/>
      <text x="165" y="92" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">Muscle Layer (Tdi − Tde)</text>
      <text x="165" y="138" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">DTF = (Tdi − Tde) / Tde × 100</text>
      <text x="165" y="158" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Preserved ≥20–30% • Dysfunction &lt;20%</text>
      <rect x="330" y="34" width="290" height="140" rx="8" fill="#0b1729" stroke="#10b981"/>
      <text x="475" y="54" text-anchor="middle" fill="#34d399" font-size="11" font-weight="800">EXCURSION (Subcostal M-Mode)</text>
      <path d="M354,118 Q390,118 410,74 Q435,118 475,118 Q515,118 535,74 Q560,118 596,118" fill="none" stroke="#34d399" stroke-width="2.4"/>
      <text x="475" y="142" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="800">Quiet breathing normal: ≈ 1.0–2.0 cm</text>
      <text x="475" y="158" text-anchor="middle" fill="#fbbf24" font-size="9.5">&lt;1.0–1.1 cm predicts weaning risk</text>
    </svg>`
  };

  root.KN_POCUS_MEDIA = {
    IMAGE_SOURCE_REGISTRY,
    VIDEO_LIBRARY,
    SCHEMATIC_DIAGRAMS,
    // Backward-compatible accessors
    LOCAL_MEDIA: IMAGE_SOURCE_REGISTRY,
    getLocal(key) { return IMAGE_SOURCE_REGISTRY[key] || null; },
    getSVG(key) { return SCHEMATIC_DIAGRAMS[key] || ""; },
    getVideos(group) {
      return Object.values(VIDEO_LIBRARY).filter((v) => v.groups.includes(group));
    },
    getVideoById(id) { return VIDEO_LIBRARY[id] || null; }
  };
})(typeof window !== "undefined" ? window : globalThis);
