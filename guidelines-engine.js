/**
 * KnockoutNotes — Centralized Guidelines, Radar & Protocol Library (Module D)
 * Strictly separates International Consensus Guidelines from Educational/Institutional Protocols.
 */
(function (root) {
  "use strict";

  const SPECIALTIES = [
    "All",
    "Critical Care",
    "Anaesthesiology",
    "Cardiology",
    "Nephrology",
    "Respiratory Medicine",
    "Infectious Diseases",
    "Neurology",
    "Emergency Medicine",
    "Perioperative Medicine"
  ];

  const GUIDELINES = [
    {
      id: "ssc-2021-sepsis",
      title: "Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock",
      organization: "SCCM / ESICM",
      year: 2021,
      version: "2021 (5th Ed.)",
      specialty: "Critical Care",
      topic: "Sepsis & Septic Shock",
      status: "Updated",
      evidence_strength: "Mixed (Strong / Weak / Best Practice Statements)",
      last_reviewed: "2026-12-12",
      url: "https://www.sccm.org/SurvivingSepsisCampaign/Guidelines",
      summary: "Comprehensive adult sepsis & septic shock management recommendations.",
      key_recommendations: [
        "Recommend AGAINST using qSOFA compared with SIRS, NEWS, or MEWS as a single screening tool (Strong, moderate-quality).",
        "Initial resuscitation: suggest at least 30 mL/kg IV crystalloid within 3 hours for sepsis-induced hypoperfusion (Weak, low-quality) guided by dynamic measures.",
        "Norepinephrine as first-line vasopressor; add vasopressin (up to 0.03 units/min) rather than escalating norepinephrine alone."
      ],
      comparison: {
        previous: "SSC 2016 / Sepsis-3 promoted qSOFA >= 2 as a prompt bedside sepsis screen and emphasized fixed early fluid volumes.",
        new_rec: "SSC 2021 recommends against qSOFA as a single screening tool in favor of SIRS/NEWS/MEWS and favors dynamic fluid-responsiveness reassessment.",
        what_changed: "Screening tool preference and individualized dynamic fluid resuscitation.",
        significance: "Improves early sepsis sensitivity and reduces fluid overload in non-responders.",
        limitations: "Moderate certainty for screening comparisons; resource-limited settings may adapt vasopressor access."
      }
    },
    {
      id: "esicm-ards-2023",
      title: "ESICM Guidelines on Acute Respiratory Distress Syndrome: Definition, Phenotyping & Respiratory Support",
      organization: "European Society of Intensive Care Medicine (ESICM)",
      year: 2023,
      version: "2023",
      specialty: "Respiratory Medicine",
      topic: "ARDS & Mechanical Ventilation",
      status: "Active",
      evidence_strength: "Strong / Conditional",
      last_reviewed: "2026-12-12",
      url: "https://www.esicm.org/",
      summary: "Updated respiratory support strategies for ARDS including HFNO, low tidal volume, PEEP, prone positioning, and VV-ECMO.",
      key_recommendations: [
        "Low tidal volume ventilation (4–8 mL/kg PBW) and plateau pressure <= 30 cmH2O (Strong).",
        "Early prone positioning (>= 12–16 h/day) for moderate-to-severe ARDS (PaO2/FiO2 < 150 mmHg).",
        "Recommend against routine prolonged high-pressure recruitment maneuvers."
      ],
      comparison: {
        previous: "Berlin 2012 required positive pressure >= 5 cmH2O and bilateral opacities on CXR/CT.",
        new_rec: "Expanded global/ESICM frameworks incorporate HFNO >= 30 L/min and lung ultrasound where radiography is constrained.",
        what_changed: "Recognition of non-intubated HFNO ARDS phenotypes and caution against routine staircase recruitment.",
        significance: "Enables earlier ARDS recognition in resource-variable and non-intubated ICU cohorts.",
        limitations: "Long-term outcome equivalence across non-intubated cohorts remains under study."
      }
    },
    {
      id: "asa-2022-airway",
      title: "ASA Practice Guidelines for Management of the Difficult Airway",
      organization: "American Society of Anesthesiologists (ASA)",
      year: 2022,
      version: "2022 Update",
      specialty: "Anaesthesiology",
      topic: "Difficult Airway & FONA",
      status: "Active",
      evidence_strength: "Consensus & Observational Evidence",
      last_reviewed: "2026-12-12",
      url: "https://pubs.asahq.org/anesthesiology",
      summary: "Structured airway risk assessment, awake vs. asleep intubation pathways, attempt limits, and emergency invasive airway access.",
      key_recommendations: [
        "Limit laryngoscopy attempts (typically <= 3) to prevent airway trauma and hypoxemia.",
        "Confirm endotracheal tube placement with continuous waveform capnography.",
        "Transition promptly to Emergency Invasive Airway (cricothyroidotomy) in cannot-intubate, cannot-oxygenate scenarios."
      ]
    },
    {
      id: "esc-2022-noncardiac",
      title: "ESC Guidelines on Cardiovascular Assessment and Management of Patients Undergoing Non-Cardiac Surgery",
      organization: "European Society of Cardiology (ESC) / ESAIC",
      year: 2022,
      version: "2022",
      specialty: "Cardiology",
      topic: "Perioperative Cardiac Risk",
      status: "Active",
      evidence_strength: "Class I–III",
      last_reviewed: "2026-12-12",
      url: "https://www.escardio.org/Guidelines",
      summary: "Risk stratification by surgical risk, functional capacity, biomarkers (hs-cTn), and perioperative antithrombotic/beta-blocker management.",
      key_recommendations: [
        "Continue chronic beta-blockers perioperatively; do NOT initiate high-dose beta-blockers immediately before surgery.",
        "Use high-sensitivity troponin surveillance in high-risk patients undergoing intermediate/high-risk surgery."
      ]
    },
    {
      id: "kdigo-aki-2012",
      title: "KDIGO Clinical Practice Guideline for Acute Kidney Injury",
      organization: "Kidney Disease: Improving Global Outcomes (KDIGO)",
      year: 2012,
      version: "2012 (2024 Controversies Update ongoing)",
      specialty: "Nephrology",
      topic: "AKI Staging & CRRT",
      status: "Active",
      evidence_strength: "1A–2D",
      last_reviewed: "2026-12-12",
      url: "https://kdigo.org/guidelines/acute-kidney-injury/",
      summary: "Standardized SCr and urine-output AKI staging (Stages 1–3) and renal replacement therapy principles.",
      key_recommendations: [
        "Avoid diuretics solely to prevent or treat AKI unless managing volume overload.",
        "Target delivered CRRT effluent dose of 20–25 mL/kg/h."
      ]
    },
    {
      id: "idsa-vap-hap-2016",
      title: "Management of Adults With Hospital-acquired and Ventilator-associated Pneumonia",
      organization: "IDSA / ATS",
      year: 2016,
      version: "2016",
      specialty: "Infectious Diseases",
      topic: "HAP / VAP & Stewardship",
      status: "Active",
      evidence_strength: "Strong / Weak",
      last_reviewed: "2026-12-12",
      url: "https://www.idsociety.org/practice-guideline/hap_vap/",
      summary: "Empiric MDR coverage based on local antibiogram and 7-day standard duration with procalcitonin-guided de-escalation.",
      key_recommendations: [
        "7-day course of antimicrobial therapy rather than longer courses for most HAP/VAP patients.",
        "De-escalate empiric MRSA/anti-pseudomonal coverage based on respiratory culture results."
      ]
    },
    {
      id: "aan-brain-death-2023",
      title: "Pediatric and Adult Brain Death/Death by Neurologic Criteria Consensus Guideline",
      organization: "AAN / AAP / CNS / SCCM",
      year: 2023,
      version: "2023",
      specialty: "Neurology",
      topic: "Brain Death Determination",
      status: "Updated",
      evidence_strength: "Consensus Practice Guideline",
      last_reviewed: "2026-12-12",
      url: "https://www.aan.com/Guidelines",
      summary: "Unified adult and paediatric prerequisites, clinical exam, apnea testing, and ancillary test standards.",
      key_recommendations: [
        "Correct hypothermia (core temp >= 36°C), hypotension, and confounding sedatives/metabolic derangements prior to exam.",
        "Apnea test requires PaCO2 >= 60 mmHg and >= 20 mmHg rise above baseline."
      ]
    },
    {
      id: "aha-acls-2020",
      title: "AHA Guidelines for Cardiopulmonary Resuscitation and Emergency Cardiovascular Care",
      organization: "American Heart Association (AHA)",
      year: 2020,
      version: "2020 (2023–2024 Focused Updates)",
      specialty: "Emergency Medicine",
      topic: "Cardiac Arrest & Post-Arrest Care",
      status: "Active",
      evidence_strength: "COR 1–3",
      last_reviewed: "2026-12-12",
      url: "https://cpr.heart.org/",
      summary: "High-quality CPR metrics, early defibrillation, epinephrine timing, and post-ROSC temperature control (32–37.5°C).",
      key_recommendations: [
        "Minimize chest compression interruptions; target ETCO2 > 10 mmHg during CPR.",
        "Administer epinephrine 1 mg IV/IO every 3–5 min in non-shockable rhythms as soon as feasible."
      ]
    },
    {
      id: "eras-perioperative",
      title: "ERAS Society Consensus Guidelines for Perioperative Care",
      organization: "ERAS Society",
      year: 2023,
      version: "Multispecialty Consensus",
      specialty: "Perioperative Medicine",
      topic: "Enhanced Recovery After Surgery",
      status: "Active",
      evidence_strength: "High / Moderate",
      last_reviewed: "2026-12-12",
      url: "https://erassociety.org/guidelines/",
      summary: "Multimodal opioid-sparing analgesia, goal-directed fluid balance, PONV prophylaxis, and early mobilization.",
      key_recommendations: [
        "Clear fluids allowed up to 2 hours prior to induction in uncomplicated elective patients.",
        "Avoid routine prolonged fasting and excessive crystalloid overload."
      ]
    },
    {
      id: "ssc-2016-superseded",
      title: "Surviving Sepsis Campaign 2016 (Historical Reference — Superseded by 2021)",
      organization: "SCCM / ESICM",
      year: 2016,
      version: "2016 (Superseded)",
      specialty: "Critical Care",
      topic: "Sepsis (Historical)",
      status: "Superseded",
      evidence_strength: "Historical Archive",
      last_reviewed: "2026-12-12",
      url: "https://www.sccm.org/SurvivingSepsisCampaign/Guidelines",
      summary: "Historical 2016 sepsis guideline retained for exam provenance comparison (superseded by SSC 2021).",
      key_recommendations: [
        "Superseded: Do not use qSOFA alone for primary sepsis screening per SSC 2021."
      ]
    }
  ];

  const PROTOCOLS = [
    {
      id: "proto-last-rescue",
      title: "Local Anaesthetic Systemic Toxicity (LAST) Emergency Checklist Summary",
      authority: "Educational Reference Protocol (Adapted from ASRA Checklist Principles)",
      version: "v2.1 Educational",
      date: "2026-12-12",
      setting: "Operating Room / PACU / Regional Block Bay",
      scope: "Immediate airway support, 20% lipid emulsion (1.5 mL/kg bolus + 0.25 mL/kg/min infusion), seizure suppression (benzodiazepines), and modified ACLS (avoid vasopressin/CCB/local anaesthetics; reduce epinephrine <= 1 mcg/kg).",
      source: "ASRA Practice Advisory on LAST (Educational Summary — verify local institutional cart dosing)",
      review_date: "2026-12-12"
    },
    {
      id: "proto-ards-prone",
      title: "Prone Positioning & Lung-Protective ICU Protocol Summary",
      authority: "Educational Reference Protocol (ICU)",
      version: "v1.4 Educational",
      date: "2026-12-12",
      setting: "Adult Intensive Care Unit",
      scope: "Checklist for PaO2/FiO2 < 150 mmHg: line security, ETT depth check, pressure-point offloading, >= 12–16 h prone session, and ABG reassessment.",
      source: "ESICM / PROSEVA Educational Summary — adapt to institutional nursing policy",
      review_date: "2026-12-12"
    }
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function mountGuidelinesHub() {
    const targets = [
      document.getElementById("knGuidelinesHub3d"),
      document.getElementById("knGuidelinesHubLite")
    ].filter(Boolean);
    if (!targets.length) return;

    let activeSpec = "All";
    let radarFilter = "all"; // "all" | "updated" | "superseded"
    let activeTab = "guidelines"; // "guidelines" | "protocols"

    function render() {
      const filteredG = GUIDELINES.filter(g => {
        if (activeSpec !== "All" && g.specialty !== activeSpec) return false;
        if (radarFilter === "updated") return g.status === "Updated";
        if (radarFilter === "superseded") return g.status === "Superseded";
        return true;
      });

      const html = `
        <div class="kn-guide-hub" style="margin-bottom:28px; padding:18px; border-radius:18px; background:var(--kn-glass, rgba(255,255,255,0.88)); border:1px solid var(--kn-border, rgba(15,23,42,0.13)); backdrop-filter:blur(12px);">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div>
              <h2 style="margin:0; font-size:20px; color:var(--kn-text-primary, #0f172a);">📘 Centralized Guidelines, Radar &amp; Protocol Library</h2>
              <p style="margin:4px 0 0; font-size:13px; color:var(--kn-text-secondary, #475569);">International Consensus Guidelines are strictly separated from Educational/Institutional Protocol Summaries.</p>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" data-g-tab="guidelines" style="padding:8px 14px; border-radius:10px; border:1px solid var(--kn-border); background:${activeTab === 'guidelines' ? 'var(--kn-accent, #0284c7)' : 'var(--kn-surface, #fff)'}; color:${activeTab === 'guidelines' ? '#fff' : 'var(--kn-text-primary)'}; font-weight:700; cursor:pointer;">International Guidelines (${GUIDELINES.length})</button>
              <button type="button" data-g-tab="protocols" style="padding:8px 14px; border-radius:10px; border:1px solid var(--kn-border); background:${activeTab === 'protocols' ? 'var(--kn-accent, #0284c7)' : 'var(--kn-surface, #fff)'}; color:${activeTab === 'protocols' ? '#fff' : 'var(--kn-text-primary)'}; font-weight:700; cursor:pointer;">Protocol Library (${PROTOCOLS.length})</button>
            </div>
          </div>

          ${activeTab === "guidelines" ? `
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
              ${SPECIALTIES.map(sp => `
                <button type="button" data-g-spec="${esc(sp)}" style="padding:5px 11px; border-radius:999px; border:1px solid var(--kn-border); background:${activeSpec === sp ? 'var(--kn-accent, #0284c7)' : 'var(--kn-surface, #fff)'}; color:${activeSpec === sp ? '#fff' : 'var(--kn-text-primary)'}; font-size:12px; font-weight:700; cursor:pointer;">${esc(sp)}</button>
              `).join("")}
            </div>
            <div style="display:flex; gap:6px; margin-bottom:14px; flex-wrap:wrap;">
              <span style="font-size:12px; font-weight:700; color:var(--kn-text-secondary); align-self:center;">🚨 Guideline Radar:</span>
              <button type="button" data-g-radar="all" style="padding:4px 10px; border-radius:8px; border:1px solid var(--kn-border); background:${radarFilter === 'all' ? 'rgba(2,132,199,0.16)' : 'transparent'}; color:var(--kn-text-primary); font-size:12px; font-weight:700; cursor:pointer;">All (${GUIDELINES.length})</button>
              <button type="button" data-g-radar="updated" style="padding:4px 10px; border-radius:8px; border:1px solid var(--kn-border); background:${radarFilter === 'updated' ? 'rgba(16,185,129,0.18)' : 'transparent'}; color:var(--kn-text-primary); font-size:12px; font-weight:700; cursor:pointer;">Recently Updated</button>
              <button type="button" data-g-radar="superseded" style="padding:4px 10px; border-radius:8px; border:1px solid var(--kn-border); background:${radarFilter === 'superseded' ? 'rgba(245,158,11,0.18)' : 'transparent'}; color:var(--kn-text-primary); font-size:12px; font-weight:700; cursor:pointer;">Flagged Superseded</button>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px;">
              ${filteredG.map(g => `
                <article style="padding:14px; border-radius:14px; background:var(--kn-surface, #fff); border:1px solid var(--kn-border);">
                  <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; margin-bottom:6px; flex-wrap:wrap;">
                    <span style="font-size:11px; font-weight:800; color:var(--kn-accent); text-transform:uppercase;">${esc(g.specialty)} · ${esc(g.year)}</span>
                    <span style="font-size:11px; font-weight:800; padding:2px 8px; border-radius:999px; background:${g.status === 'Superseded' ? 'rgba(245,158,11,0.15)' : (g.status === 'Updated' ? 'rgba(16,185,129,0.15)' : 'rgba(2,132,199,0.12)')}; color:${g.status === 'Superseded' ? '#b45309' : (g.status === 'Updated' ? '#047857' : '#0369a1')};">${esc(g.status)}</span>
                  </div>
                  <h3 style="margin:0 0 4px; font-size:15px; color:var(--kn-text-primary);">${esc(g.title)}</h3>
                  <div style="font-size:12px; color:var(--kn-text-secondary); margin-bottom:8px;"><strong>${esc(g.organization)}</strong> · v${esc(g.version)} · Evidence: ${esc(g.evidence_strength)}</div>
                  <p style="margin:0 0 8px; font-size:13px; color:var(--kn-text-secondary);">${esc(g.summary)}</p>
                  <ul style="margin:0 0 10px; padding-left:18px; font-size:12.5px; color:var(--kn-text-primary);">
                    ${g.key_recommendations.map(r => `<li style="margin-bottom:4px;">${esc(r)}</li>`).join("")}
                  </ul>
                  ${g.comparison ? `
                    <div style="padding:9px 11px; border-radius:10px; background:rgba(2,132,199,0.08); border:1px solid rgba(2,132,199,0.22); font-size:12px; margin-bottom:10px; color:var(--kn-text-primary);">
                      <div><strong>Guideline Comparison:</strong> ${esc(g.comparison.what_changed)}</div>
                      <div><strong>Previous:</strong> ${esc(g.comparison.previous)}</div>
                      <div><strong>New:</strong> ${esc(g.comparison.new_rec)}</div>
                      <div><strong>Limitations:</strong> ${esc(g.comparison.limitations)}</div>
                    </div>
                  ` : ""}
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; color:var(--kn-text-secondary);">
                    <span>Reviewed: ${esc(g.last_reviewed)}</span>
                    <a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--kn-accent); font-weight:700; text-decoration:none;">Official Source ↗</a>
                  </div>
                </article>
              `).join("")}
            </div>
          ` : `
            <div style="padding:10px 12px; border-radius:10px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.3); font-size:12.5px; margin-bottom:12px; color:var(--kn-text-primary);">
              <strong>Attribution Notice:</strong> These entries are educational protocol summaries for exam and bedside orientation. Always verify your hospital's official institutional protocol before clinical execution.
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px;">
              ${PROTOCOLS.map(p => `
                <article style="padding:14px; border-radius:14px; background:var(--kn-surface, #fff); border:1px solid var(--kn-border);">
                  <div style="font-size:11px; font-weight:800; color:var(--kn-warning); margin-bottom:4px;">${esc(p.authority)} · ${esc(p.version)}</div>
                  <h3 style="margin:0 0 6px; font-size:15px; color:var(--kn-text-primary);">${esc(p.title)}</h3>
                  <div style="font-size:12px; color:var(--kn-text-secondary); margin-bottom:6px;"><strong>Setting:</strong> ${esc(p.setting)}</div>
                  <p style="margin:0 0 8px; font-size:13px; color:var(--kn-text-primary);">${esc(p.scope)}</p>
                  <div style="font-size:11.5px; color:var(--kn-text-secondary);"><strong>Source:</strong> ${esc(p.source)} · Reviewed: ${esc(p.review_date)}</div>
                </article>
              `).join("")}
            </div>
          `}
        </div>
      `;

      targets.forEach(t => { t.innerHTML = html; });
    }

    targets.forEach(t => {
      t.addEventListener("click", (e) => {
        const tabBtn = e.target.closest("[data-g-tab]");
        if (tabBtn) { activeTab = tabBtn.getAttribute("data-g-tab"); render(); return; }
        const specBtn = e.target.closest("[data-g-spec]");
        if (specBtn) { activeSpec = specBtn.getAttribute("data-g-spec"); render(); return; }
        const radBtn = e.target.closest("[data-g-radar]");
        if (radBtn) { radarFilter = radBtn.getAttribute("data-g-radar"); render(); return; }
      });
    });

    render();
  }

  const api = { SPECIALTIES, GUIDELINES, PROTOCOLS, mountGuidelinesHub };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.KN_GUIDELINES_ENGINE = api;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountGuidelinesHub);
    } else {
      mountGuidelinesHub();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
