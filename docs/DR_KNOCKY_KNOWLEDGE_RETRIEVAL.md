# Dr. Knocky — Knowledge Retrieval & Citation Design

## Pipeline
`User Query -> Intent Identification -> Query Expansion (Synonyms & Abbreviations) -> Multi-Source Scoring & Typo Tolerance -> Evidence Evaluation & Outdated Flagging -> Context Assembly -> AI/Local Synthesis -> Route & Citation Validation`

## Connected Knowledge Sources
- `window.KN_STUDY.topics` & `window.KN_STUDY.drugs` (`study-data.js`)
- `window.KN_ECHO_DATA` (`echo-expert-pro-data.js`: Cardiac Views, Case Library)
- `window.KN_GUIDELINES_ENGINE` (`guidelines-engine.js`: Guidelines & Protocols)
- `window.KN_CONTENT_REGISTRY` (`kn-content-registry.js`: Evidence Status & Domain Crosslinks)
- `CALCULATOR_CATALOG` (`dr-knocky-knowledge.js` linked to `calculators.html` & `advanced-calc-engine.js`)

## Citation Quality & Hallucination Prevention
- Every retrieved citation includes Title, Category, Evidence Status (`Verified`, `Verified with clarification`, `Outdated`, `Pending review`, `Unreviewed`), Reference, and a route checked against `KNOWN_ROUTES`.
- Fake or unverified routes are rejected (`validRoute: false`).
- If no matching source is found, Dr. Knocky explicitly states: *"I could not locate a verified KnockoutNotes source for this point."*
