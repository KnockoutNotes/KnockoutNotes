# Dr. Knocky — Medical Safety & Clinical Guardrails

1. **Not a Licensed Clinician:** Dr. Knocky explicitly identifies itself as an educational reference companion and never claims to diagnose, prescribe, or execute clinical orders.
2. **Zero Dose/Reference Fabrication:** System prompts and local synthesis forbid inventing drug doses, Y-site compatibility, DOIs, guideline classes, or publication dates.
3. **Deterministic Calculator Delegation:** Infusion rates, PBW/ARDSNet tidal volumes, TCI models, MABL, CrCl, and ABG calculations are delegated to KnockoutNotes' validated deterministic engines (`advanced-calc-engine.js`, `abg-engine.js`, `calculators.js`).
4. **Missing Input & Uncertainty Flagging:** Drug and calculator modes flag missing patient parameters (weight, renal function, concentration) and distinguish exam preparation from bedside clinical decisions.
5. **Evidence Differentiation:** Citations display exact evidence status (`Verified`, `Outdated`, `Unreviewed`) and warn when an outdated source is retrieved.
6. **Night Duty Simulator:** Clinical cases are explicitly labelled as simulated educational scenarios.
