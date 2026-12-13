/**
 * DR. KNOCKY 3.0 — Universal Site Search, Clinical Planning, Follow-up Context & Failure Mode Tests
 * Covers Phase 13 requirements:
 *  - Universal search across all domains (CKD variants, ARDS, noradrenaline/norepinephrine, TAPSE, LVOT VTI, VExUS, mechanical power, ABG, difficult airway, typo queries)
 *  - Intent & planning (30-day critical care study plan, research protocol outline, difficult airway checklist)
 *  - Conversational follow-up continuity ("Explain ARDS." -> "What about severe ARDS?" -> "When should I prone?")
 *  - Failure & fallback handling (no LLM / mock mode, invalid API key, timeout, empty/no-match query, malformed provider output, offline fallback)
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {
  window: {},
  globalThis: {},
  document: { readyState: 'complete', addEventListener() {}, querySelectorAll: () => [], getElementById: () => null },
  console
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);

vm.runInContext(fs.readFileSync('study-data.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('echo-expert-pro-data.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('guidelines-engine.js', 'utf8'), ctx);
if (fs.existsSync('code-room-2-data.js')) {
  vm.runInContext(fs.readFileSync('code-room-2-data.js', 'utf8'), ctx);
}
vm.runInContext(fs.readFileSync('dr-knocky-knowledge.js', 'utf8'), ctx);

const eng = ctx.KN_DR_KNOCKY_KNOWLEDGE;
assert.ok(eng, 'KN_DR_KNOCKY_KNOWLEDGE must be loaded');

// 1. Universal Knowledge Index checks
const idx = eng.buildKnowledgeIndex();
assert.ok(Array.isArray(idx) && idx.length >= 250, `Expected >=250 indexed items, got ${idx.length}`);
const categories = new Set(idx.map((r) => r.category));
assert.ok(idx.some((r) => r.type === 'topic'), 'Index must include Study Topics');
assert.ok(categories.has('Drugs'), 'Index must include Drugs');
assert.ok(categories.has('Calculators'), 'Index must include Calculators');
assert.ok(categories.has('Guidelines'), 'Index must include Guidelines');
assert.ok(categories.has('POCUS'), 'Index must include POCUS');

// 2. Search queries & synonym / typo tolerance
const searchCases = [
  { q: 'Plan CKD in anaesthesia', minResults: 1, mustMatch: /renal|ckd|kidney/i },
  { q: 'chronic kidney disease perioperative', minResults: 1, mustMatch: /renal|ckd|kidney/i },
  { q: 'ARDS', minResults: 1, mustMatch: /ards|respiratory distress/i },
  { q: 'noradrenaline', minResults: 1, mustMatch: /noradrenaline|norepinephrine/i },
  { q: 'norepinephrine', minResults: 1, mustMatch: /noradrenaline|norepinephrine/i },
  { q: 'TAPSE', minResults: 1, mustMatch: /tapse|tricuspid|rv/i },
  { q: 'LVOT VTI', minResults: 1, mustMatch: /lvot|vti|cardiac output|stroke volume/i },
  { q: 'VExUS', minResults: 1, mustMatch: /vexus|venous|ivc/i },
  { q: 'mechanical power', minResults: 1, mustMatch: /mechanical power|ventilation/i },
  { q: 'ABG metabolic acidosis', minResults: 1, mustMatch: /abg|acidosis|anion gap|blood gas/i },
  { q: 'difficult airway', minResults: 1, mustMatch: /airway|intubation|cico/i },
  { q: 'noradrenalin septic shok', minResults: 1, mustMatch: /noradrenaline|norepinephrine|sepsis|septic/i }
];

for (const sc of searchCases) {
  const res = eng.retrieveKnowledge(sc.q, { limit: 6 });
  assert.ok(res.results.length >= sc.minResults, `Search "${sc.q}" returned 0 results`);
  const combined = res.results.map((r) => `${r.title} ${r.snippet || ''} ${r.category || ''}`).join(' ');
  assert.match(combined, sc.mustMatch, `Search "${sc.q}" did not match ${sc.mustMatch}; got: ${res.results.map((r) => r.title).join(', ')}`);
}

// 3. Intent classification & Intelligent Planning
const studyPlanQ = 'Prepare a 30-day NEET SS Critical Care study plan.';
const studyCls = eng.classifyClinicalQuery(studyPlanQ);
assert.equal(studyCls.intent, 'study_plan', 'Study plan intent');
const studyRet = eng.retrieveKnowledge(studyPlanQ, { limit: 6 });
const studySyn = eng.synthesizeLocalResponse({ query: studyPlanQ, retrieval: studyRet, mode: 'tutor' });
assert.match(studySyn.content, /30-day|phase 1|critical care/i, 'Study plan output should include 30-day schedule');

const researchQ = 'Design a research study protocol on mechanical power in ARDS';
const researchCls = eng.classifyClinicalQuery(researchQ);
assert.equal(researchCls.intent, 'research_plan', 'Research plan intent');
const researchRet = eng.retrieveKnowledge(researchQ, { limit: 6 });
const researchSyn = eng.synthesizeLocalResponse({ query: researchQ, retrieval: researchRet, mode: 'research' });
assert.match(researchSyn.content, /pico|study design|inclusion|ethics|ctri/i, 'Research plan output should include PICO & protocol structure');

const checklistQ = 'Make a checklist for difficult airway management';
const checklistCls = eng.classifyClinicalQuery(checklistQ);
assert.equal(checklistCls.intent, 'checklist', 'Checklist intent');
const checklistRet = eng.retrieveKnowledge(checklistQ, { limit: 6 });
const checklistSyn = eng.synthesizeLocalResponse({ query: checklistQ, retrieval: checklistRet, mode: 'tutor' });
assert.match(researchSyn.content.length > 0 ? checklistSyn.content : '', /checklist|airway|plan|prepare/i, 'Checklist output should include structured checklist');

// 4. Conversational follow-up continuity
const history = [
  { role: 'user', content: 'Explain ARDS.' },
  { role: 'assistant', content: 'ARDS is acute hypoxaemic respiratory failure with bilateral infiltrates.' }
];
const followUp1 = eng.resolveFollowUpQuery('What about severe ARDS?', history);
assert.match(followUp1.effectiveQuery, /ards/i, 'Follow-up 1 should preserve ARDS context');

const history2 = [
  ...history,
  { role: 'user', content: 'What about severe ARDS?' },
  { role: 'assistant', content: 'Severe ARDS has PaO2/FiO2 <= 100 mmHg.' }
];
const followUp2 = eng.resolveFollowUpQuery('When should I prone?', history2);
assert.match(followUp2.effectiveQuery, /ards/i, 'Follow-up 2 ("When should I prone?") should carry ARDS topic context');
const proneRet = eng.retrieveKnowledge(followUp2.effectiveQuery, { limit: 6 });
assert.ok(proneRet.results.length >= 1, 'Follow-up prone query should retrieve ARDS/proning resources');

// 5. Failure & edge-case handling
// Empty query
const emptyRet = eng.retrieveKnowledge('', { limit: 5 });
assert.equal(emptyRet.results.length, 0, 'Empty query returns 0 results safely');
const emptySyn = eng.synthesizeLocalResponse({ query: '', retrieval: emptyRet });
assert.ok(typeof emptySyn.content === 'string' && emptySyn.content.length > 0, 'Empty query synthesizes safe fallback message');

// Gibberish / no-match query
const gibberishRet = eng.retrieveKnowledge('zzzzqxjv998877nonexistent', { limit: 5 });
assert.equal(gibberishRet.results.length, 0, 'Gibberish query returns 0 results');
const gibberishSyn = eng.synthesizeLocalResponse({ query: 'zzzzqxjv998877nonexistent', retrieval: gibberishRet });
assert.match(gibberishSyn.content, /no matching verified entry|could not locate|broaden/i, 'Gibberish query explains no match honestly without fabricating');
assert.ok(!/doi\.org\/10\.\d+\/fake/i.test(gibberishSyn.content), 'Must not fabricate DOIs');

// Malformed / missing results in synthesizeLocalResponse
const malformedSyn = eng.synthesizeLocalResponse({ query: 'Explain ARDS', retrieval: null });
assert.ok(typeof malformedSyn.content === 'string' && malformedSyn.content.length > 0, 'Null retrieval handled gracefully');

// 6. Worker provider failure tests (no LLM, invalid key, timeout, malformed JSON)
import('../worker/dr-knocky-providers.js').then(async (prov) => {
  // 6a. Mock / no LLM configured
  const mockCfg = prov.resolveProviderConfig({}, null);
  assert.equal(mockCfg.providerName, 'mock', 'Default unconfigured provider must be mock');
  assert.equal(mockCfg.isMock, true, 'Mock provider must report isMock = true');
  assert.equal(mockCfg.available, false, 'Mock provider must report available = false');

  // 6b. Invalid API key / 401 from upstream
  const origFetch = globalThis.fetch;
  try {
    const env = { DR_KNOCKY_PROVIDER: 'openai-compatible', DR_KNOCKY_API_KEY: 'sk-invalid-test' };
    const badCfg = prov.resolveProviderConfig(env, null);
    assert.equal(badCfg.available, true);

    globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    const res401 = await prov.invokeProviderChat({ env, config: badCfg, messages: [{ role: 'user', content: 'Explain ARDS' }], stream: false });
    assert.equal(res401.ok, false, 'Invalid API key should return ok: false');

    // 6c. Timeout / AbortError handling (use abort signal so no 3x backoff delay)
    const ac = new AbortController();
    ac.abort('timeout');
    globalThis.fetch = async (_url, opts) => {
      if (opts && opts.signal && opts.signal.aborted) {
        const err = new Error('The operation was aborted');
        err.name = 'AbortError';
        throw err;
      }
      return new Response('{}', { status: 200 });
    };
    const resTimeout = await prov.invokeProviderChat({ env, config: { ...badCfg, timeoutMs: 5000 }, messages: [{ role: 'user', content: 'Explain ARDS' }], stream: false, signal: ac.signal });
    assert.equal(resTimeout.ok, false, 'Aborted/timeout request should return ok: false');

    // 6d. Malformed JSON output from upstream
    globalThis.fetch = async () => new Response('not-valid-json{{{', { status: 200, headers: { 'Content-Type': 'application/json' } });
    const resMalformed = await prov.invokeProviderChat({ env, config: badCfg, messages: [{ role: 'user', content: 'Explain ARDS' }], stream: false });
    assert.equal(resMalformed.ok, false, 'Malformed upstream JSON should return ok: false');
  } finally {
    globalThis.fetch = origFetch;
  }

  console.log('test_dr_knocky_3.js: ALL PASS (search, planner, follow-up, and failure modes verified)');
}).catch((err) => {
  console.error('test_dr_knocky_3.js FAILED:', err);
  process.exit(1);
});
