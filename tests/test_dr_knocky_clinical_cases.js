/**
 * DR. KNOCKY 2.0 — 10-Case Clinical Answer & Retrieval Relevance Verification
 * Loads real study-data.js, echo-expert-pro-data.js, guidelines-engine.js, and dr-knocky-knowledge.js.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {
  window: {},
  globalThis: {},
  document: { readyState: 'complete', addEventListener() {}, querySelectorAll: () => [], getElementById: () => null }
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

vm.runInContext(fs.readFileSync('study-data.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('echo-expert-pro-data.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('guidelines-engine.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('dr-knocky-knowledge.js', 'utf8'), ctx);

const eng = ctx.KN_DR_KNOCKY_KNOWLEDGE;
assert.ok(eng, 'KN_DR_KNOCKY_KNOWLEDGE loaded');

const cases = [
  {
    q: 'Plan CKD in anaesthesia',
    expectIntent: 'management_plan',
    mustContain: /preoperative|hemodialysis|kdigo|gfr|intraoperative/i,
    mustNotContain: /mechanical power|0\.098|pbw male|vasopressin/i,
    expectExtUrl: /kdigo\.org/i
  },
  {
    q: 'Anaesthetic considerations in a patient with hyperkalaemia',
    expectIntent: 'management_plan',
    mustContain: /potassium|hyperkal|ecg|insulin|calcium/i,
    mustNotContain: /pbw male|parkland/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Explain mechanical power in ventilation',
    expectIntent: 'concept_explanation',
    mustContain: /mechanical power|driving pressure|tidal|compliance|ventilation/i,
    mustNotContain: /cockcroft/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Calculate norepinephrine infusion rate',
    expectIntent: 'calculator',
    mustContain: /norepinephrine|mcg\/kg\/min|formula|ml\/hr/i,
    mustNotContain: /pbw male/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Compare norepinephrine and vasopressin in septic shock',
    expectIntent: 'comparison',
    mustContain: /norepinephrine|vasopressin|septic/i,
    mustNotContain: /cockcroft/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Explain TAPSE and its limitations',
    expectIntent: 'echo_pocus',
    mustContain: /tapse|tricuspid|rv|mm|limitation|pitfall/i,
    mustNotContain: /parkland/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Interpret an ABG with metabolic acidosis',
    expectIntent: 'investigation_interp',
    mustContain: /anion gap|hco|acidosis|winter|paco/i,
    mustNotContain: /tapse/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Explain VExUS grading',
    expectIntent: 'echo_pocus',
    mustContain: /vexus|ivc|hepatic|portal|venous/i,
    mustNotContain: /parkland/i,
    expectExtUrl: /doi\.org/i
  },
  {
    q: 'Summarise the latest relevant ARDS guideline',
    expectIntent: 'guideline_summary',
    mustContain: /ards|tidal|peep|prone|esicm|definition/i,
    mustNotContain: /cockcroft/i,
    expectExtUrl: /https?:\/\//i
  },
  {
    q: 'Explain a PYQ answer',
    expectIntent: 'exam_pyq',
    mustContain: /./i,
    mustNotContain: /sk-/i,
    expectExtUrl: null
  }
];

let passed = 0;
for (const c of cases) {
  const retrieval = eng.retrieveKnowledge(c.q, { mode: c.expectIntent === 'exam_pyq' ? 'exam_attack' : 'tutor' });
  assert.equal(retrieval.classification.intent, c.expectIntent, `Intent mismatch for "${c.q}": got ${retrieval.classification.intent}`);

  const out = eng.synthesizeLocalResponse({
    query: c.q,
    mode: c.expectIntent === 'exam_pyq' ? 'exam_attack' : 'tutor',
    detail: 'quick',
    retrieval
  });

  assert.ok(c.mustContain.test(out.content), `Expected clinical content missing for "${c.q}": ${out.content.slice(0, 220)}`);
  assert.equal(c.mustNotContain.test(out.content), false, `Unrelated content leaked for "${c.q}": ${out.content}`);
  assert.ok(!out.content.includes('case-ckd-renal-transplant'), `Internal ID leaked for "${c.q}"`);

  if (c.expectExtUrl) {
    assert.ok(out.externalReferences.some(r => c.expectExtUrl.test(r.url)), `Expected external reference missing for "${c.q}"`);
  }
  passed++;
  console.log(`✅ PASS [${c.expectIntent}] "${c.q}" -> ${out.internalResources.length} pills, ${out.externalReferences.length} ext refs`);
}

console.log(`\nDr. Knocky 2.0 Clinical Test Summary: ${passed}/${cases.length} passed.`);
