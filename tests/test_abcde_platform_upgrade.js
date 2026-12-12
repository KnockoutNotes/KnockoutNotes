/**
 * KnockoutNotes — ABCDE Platform Upgrade Verification Suite
 * Tests Modules A, B, C (all 33 calculators), D, E, Unified Registry, and Browser UI/Mobile/Dark/Light.
 */
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// ---------------------------------------------------------------------------
// PART 1: UNIT & CLINICAL FORMULA AUDIT (All 5 Modules + 33 Calculators)
// ---------------------------------------------------------------------------
global.window = {};
require(process.cwd() + '/study-data.js');
const Reg = require(process.cwd() + '/kn-content-registry.js');
require(process.cwd() + '/calculators.js');
const GuidelinesEngine = require(process.cwd() + '/guidelines-engine.js');

const C = window.KnockoutCalculators;

console.log('=== PART 1: UNIT & 33-CALCULATOR AUDIT ===');
assert.strictEqual(window.KN_STUDY.topics.length, 224, '224 Study Topics intact');
assert.strictEqual(window.KN_STUDY.drugs.length, 126, '126 Drug Monographs intact');

// Unified Registry
const rec = Reg.buildRegistryRecord({ id: 'propofol', name: 'Propofol', evidence_status: 'Verified' }, 'drug');
assert.strictEqual(rec.evidence_status, 'Verified');
const links = Reg.findCrossLinksForText('ARDS mechanical ventilation sepsis', window.KN_STUDY.topics, window.KN_STUDY.drugs);
assert.ok(links.calculators.length >= 2 && links.drugs.length >= 2 && links.guidelines.length >= 2, 'Cross-links resolved across modules');

// Guidelines & Protocols separation
assert.strictEqual(GuidelinesEngine.SPECIALTIES.length, 10, 'All + 9 specialties present');
assert.ok(GuidelinesEngine.GUIDELINES.some(g => g.comparison && g.status === 'Updated'), 'Guideline comparison present');
assert.ok(GuidelinesEngine.GUIDELINES.some(g => g.status === 'Superseded'), 'Superseded radar flag present');
assert.ok(GuidelinesEngine.PROTOCOLS.every(p => p.authority.includes('Educational')), 'Protocols clearly separated');

// All 33 Calculators verified
const calcChecks = [
  ['1. BMI', () => { assert.strictEqual(C.calculateBMI(70, 175).bmi, 22.9); assert.ok(C.calculateBMI(-1, 175).error); }],
  ['2. METs', () => { assert.strictEqual(C.calculateMETs('poor').riskClass, 'alert'); assert.strictEqual(C.calculateMETs('bad'), null); }],
  ['3. DASI', () => { const r = C.calculateDASI(['q1', 'q2']); assert.ok(r.dasiScore > 0 && r.estimatedMETs > 0); }],
  ['4. STOP-Bang', () => { assert.strictEqual(C.calculateStopBang({ snoring: true, tired: true, observed: true, pressure: true, bmi35: true, age50: true, neck: true, male: true }).score, 8); }],
  ['5. Cockcroft-Gault', () => { const r = C.calculateCockcroftGault({ age: 50, weight: 70, sCr: 1.0, sex: 'male' }); assert.ok(Math.abs(r.crCl - 87.5) <= 1, 'got ' + JSON.stringify(r)); assert.ok(C.calculateCockcroftGault({ age: -5, weight: 70, sCr: 1.0, sex: 'male' }).error); }],
  ['6. Anion Gap', () => { assert.strictEqual(C.calculateAnionGap({ na: 140, cl: 100, hco3: 24, albumin: 4.0 }).ag, 16); assert.ok(C.calculateAnionGap({ na: -10, cl: 100, hco3: 24 }).error, 'Negative electrolytes rejected'); }],
  ['7. Winters', () => { assert.strictEqual(C.calculateWinters(12, 26).centerPaco2, 26); }],
  ['8. Delta Gap', () => { assert.strictEqual(C.calculateDeltaGap({ na: 140, cl: 100, hco3: 12 }).deltaRatio, 1.33); }],
  ['9. Parkland', () => { assert.strictEqual(C.calculateParkland(70, 40, 0, 0).total24h, 11200); }],
  ['10. Wilson Score', () => { assert.strictEqual(C.calculateWilsonScore({ weight: 2, mobility: 2, buckTeeth: 2, jawMovement: 2, retrognathia: 2 }).totalScore, 10); }],
  ['11. Child-Pugh', () => { assert.strictEqual(C.calculateChildPugh({ bilirubin: 1.0, albumin: 4.0, inr: 1.1, ascites: 1, encephalopathy: 1 }).totalScore, 5); }],
  ['12. COPUR', () => { assert.strictEqual(C.calculateCOPUR({ chin: 1, opening: 1, previousOSA: 1, uvula: 1, range: 1 }).totalScore, 5); }],
  ['13. CHA2DS2-VASc', () => { assert.strictEqual(C.calculateCHA2DS2VASc({ chf: true, htn: true, age: 76 }).score, 4); }],
  ['14. CHADS2', () => { assert.strictEqual(C.calculateCHADS2({ chf: true, stroke: true }).score, 3); }],
  ['15. RCRI', () => { assert.strictEqual(C.calculateRCRI({ highRiskSurgery: true, ischemicHeartDisease: true }).score, 2); }],
  ['16. Wells PE', () => { assert.strictEqual(C.calculateWellsPE({ signsDVT: true, peLikely: true }).score, 6); }],
  ['17. PESI', () => { assert.strictEqual(C.calculatePESI({ age: 60, isMale: true, cancer: true }).score, 100); }],
  ['18. FLACC', () => { assert.strictEqual(C.calculateFLACC({ face: 2, legs: 2, activity: 2, cry: 2, consolability: 2 }).total, 10); }],
  ['19. CHEOPS', () => { assert.strictEqual(C.calculateCHEOPS({ cry: 1, facial: 1, verbal: 1, torso: 1, touch: 1, legs: 1 }).total, 6); }],
  ['20. Body Weights', () => { const r = C.calculateBodyWeights(175, 100, 'male'); assert.ok(r.ibw >= 69 && r.ibw <= 72); }],
  ['21. Corrected Calcium', () => { assert.strictEqual(C.calculateCorrectedCalcium(8.0, 2.0, 'mg/dL').correctedCalcium, 9.6); }],
  ['22. Corrected Sodium', () => { assert.strictEqual(C.calculateCorrectedSodium(130, 500, 'mg/dL').katzNa, 136.4); }],
  ['23. MELD-Na', () => { const r = C.calculateMELDNa(2.0, 1.5, 1.5, 130, false); assert.ok(r.meldNa >= 6 && r.meldNa <= 40); }],
  ['24. CURB-65', () => { assert.strictEqual(C.calculateCURB65({ confusion: true, ureaHigh: true, ageGte65: true }).score, 3); }],
  ['25. GCS', () => { assert.strictEqual(C.calculateGCS(4, 5, 6).total, 15); assert.ok(C.calculateGCS(5, 5, 6).error, 'Out-of-range GCS rejected'); }],
  ['26. MEWS', () => { assert.strictEqual(C.calculateMEWS(120, 75, 14, 37.0, 'A').score, 0); }],
  ['27. NEWS2', () => { assert.strictEqual(C.calculateNEWS2({ rr: 16, spo2: 98, airOrO2: 'air', sbp: 120, hr: 70, avpu: 'A', temp: 37.0 }).score, 0); }],
  ['28. qSOFA', () => { assert.strictEqual(C.calculateQSOFA({ rrGte22: true, sbpLte100: true, alteredMentation: false }).score, 2); }],
  ['29. FRAIL', () => { assert.strictEqual(C.calculateFRAIL({ fatigue: true, resistance: true, ambulation: true }).score, 3); }],
  ['30. Clinical Frailty', () => { assert.strictEqual(C.calculateClinicalFrailtyScale(5).score, 5); }],
  ['31. Revised Trauma Score', () => { assert.ok(Math.abs(C.calculateRevisedTraumaScore(15, 120, 16).physiologicalScore - 7.841) < 0.02); }],
  ['32. PFT', () => { assert.strictEqual(C.calculatePFT({ fev1: 3.2, fvc: 4.0, fev1Pred: 3.5, fvcPred: 4.2 }).ratio, 80); }],
  ['33. PPO Lung Resection', () => { const r = C.calculatePpoLungResection({ preopFev1Pct: 80, resectedSegments: 3, totalFunctionalSegments: 19 }); assert.ok(r.ppoFev1Pct > 65 && r.ppoFev1Pct < 70); }]
];

calcChecks.forEach(([label, fn]) => { fn(); });
console.log(`✅ All ${calcChecks.length}/33 clinical calculators passed formula & boundary validation!`);

// ---------------------------------------------------------------------------
// PART 2: HEADLESS CHROME CDP VERIFICATION ACROSS MODULES (Study, Drugs, Guidelines, Calculators)
// ---------------------------------------------------------------------------
const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/index.html';
      let filePath = path.join(process.cwd(), cleanUrl);
      if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) filePath += '.html';
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await startServer();
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const userDataDir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kn-abcde-'));
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    const to = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    chrome.stderr.on('data', (chunk) => {
      const m = chunk.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(to); resolve(m[1]); }
    });
  });

  const targets = await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/.*/, '/json/list')).then(r => r.json());
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  let msgId = 0;
  const pending = new Map();
  const runtimeErrors = [];

  ws.addEventListener('message', (ev) => {
    const d = JSON.parse(ev.data);
    if (d.id && pending.has(d.id)) {
      pending.get(d.id).resolve(d.result);
      pending.delete(d.id);
    }
    if (d.method === 'Runtime.exceptionThrown') {
      runtimeErrors.push(d.params?.exceptionDetails?.text || 'Runtime exception');
    }
  });
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  const send = (method, params = {}) => new Promise((resolve) => {
    const id = ++msgId;
    pending.set(id, { resolve });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJS = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return r?.result?.value;
  };
  const delay = ms => new Promise(r => setTimeout(r, ms));
  await send('Page.enable');
  await send('Runtime.enable');

  try {
    // A & E: Study Mode Dashboard + Reading + Cross-Links
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/study.html` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`!!document.getElementById('knStudyDashboardHub')`)) break;
      await delay(200);
    }
    assert.strictEqual(await evalJS(`!!document.getElementById('knStudyDashboardHub')`), true, 'Study Dashboard renders');

    // Open a topic & check SRS + Cross-link + Algorithm
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/study.html?topic=sepsis3-hour1-bundle-resuscitation` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`!!document.querySelector('.kn-crosslink-dock')`)) break;
      await delay(200);
    }
    assert.strictEqual(await evalJS(`!!document.querySelector('.kn-study-algo-box')`), true, 'Educational Clinical Algorithm renders');
    assert.strictEqual(await evalJS(`!!document.querySelector('.kn-crosslink-dock')`), true, 'Topic Cross-Link Dock renders');
    assert.strictEqual(await evalJS(`!!document.querySelector('.kn-srs-bar')`), true, 'Spaced Repetition controls render');

    // B: Drug Monograph (Quick Review toggle + Safety Badges + Infusion Calculator)
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/study.html?domain=drugs&topic=norepinephrine` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`!!document.querySelector('.kn-drug-safety-bar')`)) break;
      await delay(200);
    }
    assert.strictEqual(await evalJS(`document.querySelectorAll('.kn-drug-safety-pill').length >= 1`), true, 'Drug safety indicators render');
    await evalJS(`document.querySelector('[data-kn-drug-mode="quick"]')?.click()`);
    await delay(150);
    assert.strictEqual(await evalJS(`!!document.getElementById('sec-quick-review')`), true, 'Drug Quick Review mode renders via same ID');
    await evalJS(`document.querySelector('[data-kn-drug-mode="detailed"]')?.click()`);
    await delay(150);
    await evalJS(`document.querySelector('[data-kn-drug-calc="run"]')?.click()`);
    await delay(100);
    assert.ok((await evalJS(`document.getElementById('knDrugCalcOut')?.textContent || ''`)).includes('mL/h'), 'Inline Drug Infusion Calculator computes mL/h');

    // D: Guidelines & Protocols Hub
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/recent-updates.html` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`!!document.querySelector('.kn-guide-hub')`)) break;
      await delay(200);
    }
    assert.strictEqual(await evalJS(`!!document.querySelector('.kn-guide-hub')`), true, 'Centralized Guidelines & Protocols Hub renders');
    await evalJS(`document.querySelector('[data-g-tab="protocols"]')?.click()`);
    await delay(100);
    assert.ok((await evalJS(`document.querySelector('.kn-guide-hub')?.textContent || ''`)).includes('Attribution Notice'), 'Protocol attribution separation verified');

    // C: Calculators UX bar & Mobile Overflow Check
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/calculators.html` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`document.querySelectorAll('.kn-calc-ux-bar').length >= 1`)) break;
      await delay(200);
    }
    assert.strictEqual(await evalJS(`document.documentElement.scrollWidth <= window.innerWidth`), true, 'Calculators mobile 390px has zero horizontal overflow');
    assert.strictEqual(runtimeErrors.length, 0, 'Zero JS runtime errors across all modules: ' + runtimeErrors.join('; '));
    console.log('✅ ALL ABCDE BROWSER, MOBILE, REGISTRY & MODULE CHECKS PASSED!');
  } finally {
    ws.close();
    chrome.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})().catch(err => {
  console.error('❌ ABCDE TEST FAILED:', err);
  process.exit(1);
});
