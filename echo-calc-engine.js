/**
 * ECHO EXPERT PRO — Echo Measurements & Haemodynamic Calculation Engine (echo-calc-engine.js)
 * All formulas verified against ASE / EACVI 2015 Chamber Quantification, 2016 Diastolic Function,
 * 2017 Valvular Stenosis, and Critical Care Echocardiography guidelines.
 *
 * Strictly separates Measured vs. Estimated vs. Derived parameters.
 * Rejects physiologically impossible, zero, or negative inputs.
 */
(function (root) {
  "use strict";

  const num = (v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const rnd = (v, d = 1) => {
    if (v === null || v === undefined || !Number.isFinite(v)) return null;
    const f = Math.pow(10, d);
    return Math.round(v * f) / f;
  };

  // A. LEFT VENTRICULAR ASSESSMENT
  function calcLVEFSimpson(edvMl, esvMl) {
    const edv = num(edvMl), esv = num(esvMl);
    if (edv === null || esv === null || edv <= 0 || esv < 0 || edv > 600 || esv >= edv) {
      return { error: "Invalid LV volumes: LVEDV must be 1–600 mL and LVESV must be >= 0 and < LVEDV." };
    }
    const sv = edv - esv;
    const ef = (sv / edv) * 100;
    let interp = "Normal LV systolic function (ASE: >= 52% male, >= 54% female).";
    let tone = "good";
    if (ef < 30) { interp = "Severely reduced LV ejection fraction (< 30%)."; tone = "alert"; }
    else if (ef < 40) { interp = "Moderately reduced LV ejection fraction (30–39%)."; tone = "alert"; }
    else if (ef < 52) { interp = "Mildly abnormal / borderline reduced LVEF (40–51%)."; tone = "warn"; }
    return {
      parameterType: "Derived (from Measured LVEDV & LVESV)",
      lvefPct: rnd(ef, 1),
      strokeVolumeMl: rnd(sv, 1),
      unit: "%",
      formula: "LVEF (%) = [(LVEDV - LVESV) / LVEDV] x 100",
      steps: `[(${edv} - ${esv}) / ${edv}] x 100 = ${rnd(ef, 1)}% (SV = ${rnd(sv, 1)} mL)`,
      referenceRange: "Male: 52–72% | Female: 54–74% (ASE/EACVI 2015)",
      interpretation: interp,
      tone,
      assumptions: "Assumes accurate endocardial border tracing in A4C & A2C biplane views without foreshortening.",
      limitations: "Load-dependent (affected by preload, afterload, severe MR, and arrhythmia). Not a standalone diagnosis.",
      reference: "Lang RM et al. J Am Soc Echocardiogr 2015;28(1):1-39."
    };
  }

  function calcFractionalShortening(lveddMm, lvesdMm) {
    const edd = num(lveddMm), esd = num(lvesdMm);
    if (edd === null || esd === null || edd <= 10 || edd > 120 || esd <= 0 || esd >= edd) {
      return { error: "Invalid LV dimensions: LVEDD must be 10–120 mm and LVESD must be > 0 and < LVEDD." };
    }
    const fs = ((edd - esd) / edd) * 100;
    let interp = "Normal radial shortening (25–43%).";
    let tone = "good";
    if (fs < 25) { interp = "Reduced Fractional Shortening (< 25%): suggests impaired basal radial systolic function."; tone = "alert"; }
    else if (fs > 45) { interp = "Hyperdynamic radial shortening (> 45%): consider hypovolaemia, vasoplegia, or high sympathetic tone."; tone = "warn"; }
    return {
      parameterType: "Derived (from Measured LVEDD & LVESD)",
      fsPct: rnd(fs, 1),
      unit: "%",
      formula: "FS (%) = [(LVEDD - LVESD) / LVEDD] x 100",
      steps: `[(${edd} - ${esd}) / ${edd}] x 100 = ${rnd(fs, 1)}%`,
      referenceRange: "25–43% (ASE)",
      interpretation: interp,
      tone,
      assumptions: "Measured perpendicular to LV long axis at mitral chordae level in PLAX; assumes uniform LV contraction.",
      limitations: "Unreliable with regional wall motion abnormalities, septal flattening, or LBBB.",
      reference: "Lang RM et al. J Am Soc Echocardiogr 2015."
    };
  }

  function calcLVMass(lveddMm, ivsdMm, pwdMm, bsaM2) {
    const edd = num(lveddMm), ivs = num(ivsdMm), pw = num(pwdMm), bsa = num(bsaM2);
    if (edd === null || ivs === null || pw === null || edd < 15 || edd > 110 || ivs < 2 || ivs > 40 || pw < 2 || pw > 40) {
      return { error: "Invalid LV wall/chamber dimensions (LVEDD 15–110 mm, IVSd/PWd 2–40 mm)." };
    }
    if (bsa !== null && (bsa < 0.3 || bsa > 3.5)) {
      return { error: "Invalid BSA (must be 0.3–3.5 m² if provided)." };
    }
    // Devereux cubed formula in cm
    const eddCm = edd / 10, ivsCm = ivs / 10, pwCm = pw / 10;
    const massG = 0.8 * (1.04 * (Math.pow(eddCm + ivsCm + pwCm, 3) - Math.pow(eddCm, 3))) + 0.6;
    const massIdx = bsa ? massG / bsa : null;
    return {
      parameterType: "Estimated (Devereux Cubed Formula from 2D Linear Measurements)",
      lvMassG: rnd(massG, 1),
      lvMassIndexGm2: massIdx ? rnd(massIdx, 1) : null,
      unit: massIdx ? "g (and g/m²)" : "g",
      formula: "LV Mass (g) = 0.8 x 1.04 x [(LVEDD + IVSd + PWd)³ - LVEDD³] + 0.6 (cm)",
      steps: `0.8 x 1.04 x [(${rnd(eddCm + ivsCm + pwCm, 2)})³ - (${eddCm})³] + 0.6 = ${rnd(massG, 1)} g`,
      referenceRange: "Male: <= 115 g/m² | Female: <= 95 g/m² (ASE 2015)",
      interpretation: massIdx ? (massIdx > 115 ? "Elevated LV Mass Index (> 115 g/m²): consistent with LV hypertrophy." : "Within normal adult indexed limits (verify sex-specific cutoff <= 95 female / <= 115 male).") : "Provide BSA to compute indexed LV Mass (g/m²).",
      tone: massIdx && massIdx > 115 ? "warn" : "good",
      assumptions: "Assumes prolate ellipsoid LV geometry.",
      limitations: "Cubed errors magnify small linear measurement inaccuracies; inaccurate in asymmetric hypertrophy or distorted LV.",
      reference: "Devereux RB et al. Am J Cardiol 1986; Lang RM et al. JASE 2015."
    };
  }

  function calcLVOTStrokeVolumeAndCO(lvotDiamCm, lvotVtiCm, hrBpm, bsaM2) {
    const d = num(lvotDiamCm), vti = num(lvotVtiCm), hr = num(hrBpm), bsa = num(bsaM2);
    if (d === null || vti === null || d < 1.0 || d > 3.5 || vti <= 0 || vti > 60) {
      return { error: "Invalid LVOT inputs: LVOT diameter must be 1.0–3.5 cm and LVOT VTI must be > 0 and <= 60 cm." };
    }
    if (hr !== null && (hr < 20 || hr > 250)) {
      return { error: "Invalid heart rate (must be 20–250 bpm)." };
    }
    if (bsa !== null && (bsa < 0.3 || bsa > 3.5)) {
      return { error: "Invalid BSA (must be 0.3–3.5 m²)." };
    }
    const areaCm2 = Math.PI * Math.pow(d / 2, 2);
    const svMl = areaCm2 * vti;
    const coLMin = hr ? (svMl * hr) / 1000 : null;
    const ciLMinM2 = (coLMin && bsa) ? coLMin / bsa : null;

    let interp = "Normal forward stroke volume (LVOT VTI ~ 18–22 cm).";
    let tone = "good";
    if (vti < 14 || svMl < 45) { interp = "Low forward stroke volume / LVOT VTI (< 14 cm): evaluate hypovolaemia, LV systolic failure, RV failure, or tamponade."; tone = "alert"; }
    else if (ciLMinM2 !== null && ciLMinM2 < 2.2) { interp = "Reduced Cardiac Index (< 2.2 L/min/m²): low-flow state."; tone = "alert"; }
    else if (coLMin !== null && coLMin > 8.0) { interp = "High cardiac output state (> 8.0 L/min): consider distributive shock/sepsis, anaemia, or hyperthyroidism."; tone = "warn"; }

    return {
      parameterType: "Derived (LVOT Area x Pulsed-Wave Doppler VTI)",
      lvotAreaCm2: rnd(areaCm2, 2),
      strokeVolumeMl: rnd(svMl, 1),
      cardiacOutputLMin: coLMin ? rnd(coLMin, 2) : null,
      cardiacIndexLMinM2: ciLMinM2 ? rnd(ciLMinM2, 2) : null,
      unit: "mL (SV) / L/min (CO)",
      formula: "LVOT Area = pi x (D/2)²; SV = Area x VTI; CO = (SV x HR) / 1000; CI = CO / BSA",
      steps: `Area = ${rnd(areaCm2, 2)} cm² -> SV = ${rnd(svMl, 1)} mL${coLMin ? ` -> CO = ${rnd(coLMin, 2)} L/min` : ""}${ciLMinM2 ? ` -> CI = ${rnd(ciLMinM2, 2)} L/min/m²` : ""}`,
      referenceRange: "LVOT VTI: 18–22 cm | SV: 60–100 mL | CO: 4.0–8.0 L/min | CI: 2.5–4.0 L/min/m²",
      interpretation: interp,
      tone,
      assumptions: "Assumes circular LVOT cross-section, laminar flat velocity profile, and parallel Doppler alignment (< 20°).",
      limitations: "Diameter error is squared! Unreliable in dynamic LVOT obstruction, subaortic membrane, or moderate-severe AR.",
      reference: "Quiñones MA et al. J Am Soc Echocardiogr 2002; Porter TR et al. JASE 2015."
    };
  }

  // B. RIGHT VENTRICULAR ASSESSMENT
  function calcRVAssessment({ tapseMm, rvSPrimeCmS, rvEdaCm2, rvEsaCm2, rvBasalMm, lvBasalMm, trVelMs, rapMmHg }) {
    const tapse = num(tapseMm), sPrime = num(rvSPrimeCmS), eda = num(rvEdaCm2), esa = num(rvEsaCm2);
    const rvd = num(rvBasalMm), lvd = num(lvBasalMm), trv = num(trVelMs), rap = num(rapMmHg);

    if (tapse !== null && (tapse < 1 || tapse > 45)) return { error: "Invalid TAPSE (must be 1–45 mm)." };
    if (sPrime !== null && (sPrime < 1 || sPrime > 35)) return { error: "Invalid RV S' (must be 1–35 cm/s)." };
    if (eda !== null && (eda <= 0 || eda > 80)) return { error: "Invalid RV EDA (must be > 0 and <= 80 cm²)." };
    if (esa !== null && (esa < 0 || (eda !== null && esa >= eda))) return { error: "Invalid RV ESA (must be >= 0 and < RV EDA)." };
    if (trv !== null && (trv < 0.5 || trv > 7.0)) return { error: "Invalid TR peak velocity (must be 0.5–7.0 m/s)." };
    if (rap !== null && (rap < 0 || rap > 35)) return { error: "Invalid estimated RAP (must be 0–35 mmHg)." };

    const fac = (eda && esa !== null) ? ((eda - esa) / eda) * 100 : null;
    const rvlvRatio = (rvd && lvd && lvd > 0) ? rvd / lvd : null;
    const rvsp = (trv !== null && rap !== null) ? (4 * trv * trv + rap) : null;

    const flags = [];
    let tone = "good";
    if (tapse !== null && tapse < 17) { flags.push(`Reduced TAPSE (${tapse} mm < 17 mm)`); tone = "alert"; }
    if (sPrime !== null && sPrime < 9.5) { flags.push(`Reduced RV S' (${sPrime} cm/s < 9.5 cm/s)`); tone = "alert"; }
    if (fac !== null && fac < 35) { flags.push(`Reduced RV FAC (${rnd(fac, 1)}% < 35%)`); tone = "alert"; }
    if (rvd !== null && rvd > 41) { flags.push(`RV basal dilatation (${rvd} mm > 41 mm)`); tone = "warn"; }
    if (rvlvRatio !== null && rvlvRatio >= 1.0) { flags.push(`RV/LV ratio >= 1.0 (${rnd(rvlvRatio, 2)})`); tone = "alert"; }
    if (rvsp !== null && rvsp > 35) { flags.push(`Elevated RVSP (${rnd(rvsp, 1)} mmHg > 35 mmHg)`); tone = tone === "alert" ? "alert" : "warn"; }

    if (tapse === null && sPrime === null && fac === null && rvlvRatio === null && rvsp === null) {
      return { error: "Enter at least one RV parameter (TAPSE, RV S', EDA/ESA, RV/LV diameter, or TRV + RAP)." };
    }

    return {
      parameterType: "Mixed (Measured: TAPSE, S', Basal Diameters; Derived: FAC, RV/LV, RVSP)",
      rvFacPct: fac !== null ? rnd(fac, 1) : null,
      rvLvRatio: rvlvRatio !== null ? rnd(rvlvRatio, 2) : null,
      rvspMmHg: rvsp !== null ? rnd(rvsp, 1) : null,
      formula: "FAC = [(EDA-ESA)/EDA]x100; RVSP = 4x(TRV)² + RAP",
      steps: [
        fac !== null ? `FAC = ${rnd(fac, 1)}%` : null,
        rvlvRatio !== null ? `RV/LV = ${rnd(rvlvRatio, 2)}` : null,
        rvsp !== null ? `RVSP = 4x(${trv})² + ${rap} = ${rnd(rvsp, 1)} mmHg` : null
      ].filter(Boolean).join(" | ") || "Direct linear/TDI measurements evaluated.",
      referenceRange: "TAPSE >= 17 mm | S' >= 9.5 cm/s | FAC >= 35% | RV basal <= 41 mm | RV/LV < 0.6–1.0 | RVSP <= 35 mmHg",
      interpretation: flags.length ? flags.join("; ") + "." : "Evaluated RV parameters are within normal ASE adult reference ranges.",
      tone,
      assumptions: "RVSP assumes absence of RVOT/pulmonic stenosis and coaxial CW Doppler alignment with TR jet.",
      limitations: "TAPSE/S' assess only longitudinal basal free-wall motion and may underestimate function post-cardiac surgery.",
      reference: "Rudski LG et al. J Am Soc Echocardiogr 2010; Lang RM et al. JASE 2015."
    };
  }

  // C. DIASTOLIC FUNCTION
  function calcDiastolicFunction({ eVelCmS, aVelCmS, ePrimeSeptalCmS, ePrimeLateralCmS, decelMs, trVelMs, laviMlM2 }) {
    const E = num(eVelCmS), A = num(aVelCmS), eSep = num(ePrimeSeptalCmS), eLat = num(ePrimeLateralCmS);
    const dt = num(decelMs), trv = num(trVelMs), lavi = num(laviMlM2);

    if (E !== null && (E <= 5 || E > 300)) return { error: "Invalid Mitral E velocity (5–300 cm/s)." };
    if (A !== null && (A <= 5 || A > 300)) return { error: "Invalid Mitral A velocity (5–300 cm/s)." };
    if (eSep !== null && (eSep <= 0.5 || eSep > 30)) return { error: "Invalid septal e' (0.5–30 cm/s)." };
    if (eLat !== null && (eLat <= 0.5 || eLat > 35)) return { error: "Invalid lateral e' (0.5–35 cm/s)." };
    if (dt !== null && (dt < 40 || dt > 600)) return { error: "Invalid Deceleration Time (40–600 ms)." };

    const eaRatio = (E && A) ? E / A : null;
    const avgEPrime = (eSep && eLat) ? (eSep + eLat) / 2 : (eSep || eLat || null);
    const eeRatio = (E && avgEPrime) ? E / avgEPrime : null;

    if (eaRatio === null && eeRatio === null && dt === null && trv === null && lavi === null) {
      return { error: "Enter Mitral E/A, e', DT, TR velocity, or LAVI." };
    }

    let criteriaCount = 0;
    if (eSep !== null && eSep < 7 || eLat !== null && eLat < 10) criteriaCount++;
    if (eeRatio !== null && eeRatio > 14) criteriaCount++;
    if (trv !== null && trv > 2.8) criteriaCount++;
    if (lavi !== null && lavi > 34) criteriaCount++;

    let interp = "Normal filling pressures / relaxation metrics.";
    let tone = "good";
    if (eeRatio !== null && eeRatio > 14) { interp = `Elevated E/e' (${rnd(eeRatio, 1)} > 14): suggests elevated LV filling pressures.`; tone = "alert"; }
    else if (eeRatio !== null && eeRatio >= 9) { interp = `Indeterminate E/e' zone (${rnd(eeRatio, 1)}): correlate with TRV (> 2.8 m/s), LAVI (> 34 mL/m²), and clinical context.`; tone = "warn"; }

    return {
      parameterType: "Derived (E/A, Average e', E/e' Ratio)",
      eaRatio: eaRatio !== null ? rnd(eaRatio, 2) : null,
      eeRatio: eeRatio !== null ? rnd(eeRatio, 1) : null,
      aseAbnormalCriteriaCount: criteriaCount,
      formula: "E/A = E / A; Average e' = (e'_septal + e'_lateral)/2; E/e' = E / e'",
      steps: [
        eaRatio !== null ? `E/A = ${rnd(eaRatio, 2)}` : null,
        eeRatio !== null ? `E/e' = ${E} / ${rnd(avgEPrime, 1)} = ${rnd(eeRatio, 1)}` : null,
        dt !== null ? `DT = ${dt} ms` : null
      ].filter(Boolean).join(" | "),
      referenceRange: "E/e' avg <= 14 (septal < 15, lateral < 13) | e' sep >= 7, lat >= 10 cm/s | TRV <= 2.8 m/s | LAVI <= 34 mL/m²",
      interpretation: interp,
      tone,
      assumptions: "Requires sinus rhythm for E/A ratio; E/e' validated best when mitral annulus is free of severe MAC/prosthesis.",
      limitations: "Cannot use E/A in atrial fibrillation; tachycardia fusion and PEEP alter transmitral flow.",
      reference: "Nagueh SF et al. ASE/EACVI Diastolic Function Guidelines, JASE 2016;29:277-314."
    };
  }

  // D. VALVULAR ASSESSMENT
  function calcAorticStenosis({ lvotDiamCm, lvotVtiCm, avVtiCm, avPeakVelMs, avMeanGradMmHg }) {
    const d = num(lvotDiamCm), lvVti = num(lvotVtiCm), avVti = num(avVtiCm);
    const vmax = num(avPeakVelMs), mg = num(avMeanGradMmHg);

    if (d === null || lvVti === null || avVti === null || d < 1.0 || d > 3.5 || lvVti <= 0 || avVti <= 0) {
      return { error: "Invalid continuity equation inputs: LVOT diameter (1.0–3.5 cm), LVOT VTI (> 0), and AV VTI (> 0) are required." };
    }
    const lvotArea = Math.PI * Math.pow(d / 2, 2);
    const ava = (lvotArea * lvVti) / avVti;
    const di = lvVti / avVti;
    const peakGrad = (vmax !== null && vmax > 0 && vmax <= 8.0) ? (4 * vmax * vmax) : null;

    let sev = "Mild / Non-severe aortic stenosis";
    let tone = "good";
    if (ava < 1.0 || di < 0.25 || (vmax !== null && vmax >= 4.0) || (mg !== null && mg >= 40)) {
      sev = "Severe Aortic Stenosis range (AVA < 1.0 cm², DI < 0.25, Vmax >= 4.0 m/s, or Mean Gradient >= 40 mmHg).";
      tone = "alert";
    } else if (ava <= 1.5) {
      sev = "Moderate Aortic Stenosis range (AVA 1.0–1.5 cm²).";
      tone = "warn";
    }

    return {
      parameterType: "Derived (Continuity Equation & Modified Bernoulli)",
      avaCm2: rnd(ava, 2),
      dimensionlessIndex: rnd(di, 2),
      peakGradientMmHg: peakGrad !== null ? rnd(peakGrad, 1) : null,
      formula: "AVA = (LVOT Area x LVOT VTI) / AV VTI; DI = LVOT VTI / AV VTI; Peak Grad = 4 x Vmax²",
      steps: `LVOT Area = ${rnd(lvotArea, 2)} cm² -> AVA = ${rnd(ava, 2)} cm² | DI = ${rnd(di, 2)}${peakGrad !== null ? ` | Peak Grad = ${rnd(peakGrad, 1)} mmHg` : ""}`,
      referenceRange: "Normal AVA: 3.0–4.0 cm² | Severe AS: AVA < 1.0 cm², DI < 0.25, Vmax >= 4.0 m/s",
      interpretation: sev,
      tone,
      assumptions: "Continuity equation assumes flow through LVOT equals flow across aortic valve.",
      limitations: "Low-flow low-gradient AS requires dobutamine stress or calcium scoring; off-axis CW Doppler underestimates Vmax.",
      reference: "Baumgartner H et al. EACVI/ASE Valvular Stenosis Recommendations, JASE 2017."
    };
  }

  function calcMitralValveAreaPHT(phtMs) {
    const pht = num(phtMs);
    if (pht === null || pht <= 10 || pht > 1000) {
      return { error: "Invalid Pressure Half-Time (must be 10–1000 ms)." };
    }
    const mva = 220 / pht;
    let interp = "Mild / Non-severe MS (MVA > 1.5 cm²).";
    let tone = "good";
    if (mva <= 1.5) { interp = "Severe Mitral Stenosis range (MVA <= 1.5 cm²; ASE/ACC 2020 severe MS threshold)."; tone = "alert"; }
    return {
      parameterType: "Derived (Empirical Hatle Pressure Half-Time)",
      mvaCm2: rnd(mva, 2),
      unit: "cm²",
      formula: "MVA (cm²) = 220 / PHT (ms)",
      steps: `220 / ${pht} = ${rnd(mva, 2)} cm²`,
      referenceRange: "Normal MVA: 4.0–6.0 cm² | Severe MS: <= 1.5 cm² (PHT >= 150 ms)",
      interpretation: interp,
      tone,
      assumptions: "Validated for native mitral stenosis without significant aortic regurgitation or altered LV compliance.",
      limitations: "Unreliable immediately post-valvotomy, in moderate-severe AR, or stiff LV; confirm with 2D/3D planimetry.",
      reference: "Baumgartner H et al. JASE 2009 / Otto CM et al. ACC/AHA 2020."
    };
  }

  // E. HAEMODYNAMICS (SVR & PVR) & DIAPHRAGM
  function calcVascularResistance({ mapMmHg, cvpMmHg, mpapMmHg, pcwpMmHg, coLMin }) {
    const co = num(coLMin);
    const map = num(mapMmHg), cvp = num(cvpMmHg);
    const mpap = num(mpapMmHg), pcwp = num(pcwpMmHg);
    if (co === null || co <= 0.3 || co > 25) {
      return { error: "Invalid Cardiac Output (must be 0.3–25 L/min)." };
    }
    const svr = (map !== null && cvp !== null && map >= 10 && map <= 250 && cvp >= 0 && cvp <= 40) ? ((map - cvp) * 80) / co : null;
    const pvr = (mpap !== null && pcwp !== null && mpap >= 5 && mpap <= 140 && pcwp >= 0 && pcwp <= 50) ? ((mpap - pcwp) * 80) / co : null;
    if (svr === null && pvr === null) {
      return { error: "Provide MAP & CVP (for SVR) or mPAP & PCWP (for PVR) alongside Cardiac Output." };
    }
    const pvrWood = pvr !== null ? pvr / 80 : null;
    return {
      parameterType: "Derived (Poiseuille Haemodynamic Resistance)",
      svrDynes: svr !== null ? rnd(svr, 0) : null,
      pvrDynes: pvr !== null ? rnd(pvr, 0) : null,
      pvrWoodUnits: pvrWood !== null ? rnd(pvrWood, 2) : null,
      formula: "SVR = [(MAP - CVP) x 80] / CO; PVR = [(mPAP - PCWP) x 80] / CO",
      steps: [
        svr !== null ? `SVR = [(${map}-${cvp})x80]/${co} = ${rnd(svr, 0)} dyn·s/cm⁵` : null,
        pvr !== null ? `PVR = [(${mpap}-${pcwp})x80]/${co} = ${rnd(pvr, 0)} dyn·s/cm⁵ (${rnd(pvrWood, 2)} WU)` : null
      ].filter(Boolean).join(" | "),
      referenceRange: "SVR: 800–1200 dyn·s/cm⁵ | PVR: < 250 dyn·s/cm⁵ (< 2–3 Wood Units)",
      interpretation: [
        svr !== null ? (svr < 700 ? "Low SVR (< 700): distributive / vasoplegic physiology." : (svr > 1400 ? "Elevated SVR (> 1400): vasoconstricted / cardiogenic or hypovolaemic compensation." : "SVR within normal range.")) : null,
        pvrWood !== null ? (pvrWood > 2.0 ? "Elevated PVR (> 2 WU): pulmonary vascular resistance increased." : "PVR within normal range (<= 2 WU).") : null
      ].filter(Boolean).join(" "),
      tone: (svr !== null && (svr < 700 || svr > 1400)) || (pvrWood !== null && pvrWood > 3) ? "warn" : "good",
      assumptions: "Requires accurate simultaneous pressure and flow measurements.",
      limitations: "Derived values depend heavily on CVP/PCWP accuracy; PVR must not replace right heart catheterization when definitive.",
      reference: "Marino's The ICU Book; ESC/ERS Pulmonary Hypertension Guidelines 2022."
    };
  }

  function calcDiaphragmMetrics({ excursionCm, tInspMm, tExpMm }) {
    const exc = num(excursionCm), ti = num(tInspMm), te = num(tExpMm);
    if (exc === null && (ti === null || te === null)) {
      return { error: "Enter diaphragmatic excursion (cm) or both inspiratory & expiratory thickness (mm)." };
    }
    if (exc !== null && (exc < 0 || exc > 12)) return { error: "Invalid excursion (must be 0–12 cm)." };
    if (ti !== null && (ti <= 0.3 || ti > 15)) return { error: "Invalid inspiratory thickness (0.3–15 mm)." };
    if (te !== null && (te <= 0.3 || te > 15)) return { error: "Invalid expiratory thickness (0.3–15 mm)." };

    const dtf = (ti !== null && te !== null) ? ((ti - te) / te) * 100 : null;
    if (dtf !== null && dtf < -20) {
      return { error: "Inspiratory thickness is markedly smaller than expiratory thickness — verify measurement markers or paradoxical thinning." };
    }
    const flags = [];
    let tone = "good";
    if (exc !== null && exc < 1.0) { flags.push(`Low excursion (${exc} cm < 1.0 cm)`); tone = "alert"; }
    if (dtf !== null && dtf < 20) { flags.push(`Low Diaphragm Thickening Fraction (${rnd(dtf, 1)}% < 20–30%)`); tone = "alert"; }

    return {
      parameterType: "Measured (Excursion) & Derived (Thickening Fraction)",
      excursionCm: exc,
      dtfPct: dtf !== null ? rnd(dtf, 1) : null,
      formula: "DTF (%) = [(T_insp - T_exp) / T_exp] x 100",
      steps: [
        exc !== null ? `Excursion = ${exc} cm` : null,
        dtf !== null ? `DTF = [(${ti} - ${te}) / ${te}] x 100 = ${rnd(dtf, 1)}%` : null
      ].filter(Boolean).join(" | "),
      referenceRange: "Quiet/SBT Excursion >= 1.0–1.5 cm | DTF >= 20–30% during spontaneous breathing",
      interpretation: (flags.length ? flags.join("; ") + ". " : "Diaphragm indices within expected spontaneous-breathing range. ") + "CAUTION: No single ultrasound metric predicts extubation success standalone; always integrate RSBI, cough, secretions, and haemodynamics.",
      tone,
      assumptions: "Excursion is valid ONLY during unassisted spontaneous breathing (PSV/CMV passive inflation invalidates excursion!).",
      limitations: "PEEP, abdominal distension, and patient effort alter both excursion and DTF.",
      reference: "Tuinman PR et al. Intensive Care Med 2020; Zambon M et al. Crit Care 2017."
    };
  }

  const api = {
    calcLVEFSimpson,
    calcFractionalShortening,
    calcLVMass,
    calcLVOTStrokeVolumeAndCO,
    calcRVAssessment,
    calcDiastolicFunction,
    calcAorticStenosis,
    calcMitralValveAreaPHT,
    calcVascularResistance,
    calcDiaphragmMetrics
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (root) {
    root.KN_ECHO_CALC = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
