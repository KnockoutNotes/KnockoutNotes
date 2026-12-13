/**
 * ECHO EXPERT PRO — Comprehensive Unit, Formula, UI, Beta Modal & Responsive Test Suite
 */
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const Calc = require(process.cwd() + '/echo-calc-engine.js');
const Data = require(process.cwd() + '/echo-expert-pro-data.js');

console.log('=== PART 1: ECHO EXPERT PRO DATA & CALCULATOR VALIDATION ===');
assert.strictEqual(Data.CARDIAC_VIEWS.length, 13, '13 standard cardiac views present');
assert.strictEqual(Data.CASE_LIBRARY.length, 11, '11 interactive clinical cases present');
assert.ok(Data.LUNG_DATA.abnormalFindings.length >= 11, 'Abnormal lung POCUS findings present');
assert.ok(Data.LUNG_DATA.protocols.length >= 7, '7 Lung POCUS protocols present');
assert.ok(Data.HAEMODYNAMICS_DATA.vexus.keyDistinctions.some(k => /Venous Congestion/i.test(k.term)), 'VExUS vs FR distinction present');

// Formula & boundary validations
const ef = Calc.calcLVEFSimpson(120, 48);
assert.strictEqual(ef.lvefPct, 60);
assert.ok(Calc.calcLVEFSimpson(100, 120).error, 'LVESV >= LVEDV rejected');
assert.ok(Calc.calcLVEFSimpson(-10, 5).error, 'Negative LVEDV rejected');

const lvot = Calc.calcLVOTStrokeVolumeAndCO(2.0, 20, 75, 1.8);
assert.ok(Math.abs(lvot.strokeVolumeMl - 62.8) <= 0.2);
assert.ok(Math.abs(lvot.cardiacOutputLMin - 4.71) <= 0.05);
assert.ok(Calc.calcLVOTStrokeVolumeAndCO(0, 20, 75).error, 'Zero LVOT diameter rejected');

const rv = Calc.calcRVAssessment({ tapseMm: 14, trVelMs: 3.0, rapMmHg: 10 });
assert.strictEqual(rv.rvspMmHg, 46); // 4*9 + 10 = 46
assert.strictEqual(rv.tone, 'alert');

const diast = Calc.calcDiastolicFunction({ eVelCmS: 100, aVelCmS: 50, ePrimeSeptalCmS: 5, ePrimeLateralCmS: 7 });
assert.strictEqual(diast.eaRatio, 2);
assert.strictEqual(diast.eeRatio, 16.7);

const as = Calc.calcAorticStenosis({ lvotDiamCm: 2.0, lvotVtiCm: 20, avVtiCm: 100, avPeakVelMs: 4.5 });
assert.ok(Math.abs(as.avaCm2 - 0.63) <= 0.02);
assert.strictEqual(as.dimensionlessIndex, 0.2);
assert.strictEqual(as.peakGradientMmHg, 81);

const mva = Calc.calcMitralValveAreaPHT(220);
assert.strictEqual(mva.mvaCm2, 1);

const vr = Calc.calcVascularResistance({ mapMmHg: 75, cvpMmHg: 10, mpapMmHg: 25, pcwpMmHg: 15, coLMin: 5.0 });
assert.strictEqual(vr.svrDynes, 1040);
assert.strictEqual(vr.pvrDynes, 160);
assert.strictEqual(vr.pvrWoodUnits, 2);

const diaph = Calc.calcDiaphragmMetrics({ excursionCm: 1.8, tInspMm: 3.0, tExpMm: 2.0 });
assert.strictEqual(diaph.dtfPct, 50);
assert.ok(Calc.calcDiaphragmMetrics({ excursionCm: -1 }).error, 'Negative excursion rejected');
console.log('✅ All Echo, Valvular, Haemodynamic & Diaphragm formulas & boundary guards passed!');

// PART 2: HEADLESS CHROME CDP VERIFICATION
const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/index.html';
      let fp = path.join(process.cwd(), cleanUrl);
      if ((!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) && fs.existsSync(fp + '.html')) fp += '.html';
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-eep-'));
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    const to = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    chrome.stderr.on('data', d => {
      const m = d.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(to); resolve(m[1]); }
    });
  });

  const targets = await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/.*/, '/json/list')).then(r => r.json());
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  let id = 0; const pending = new Map(); const runtimeErrors = [];
  ws.addEventListener('message', ev => {
    const d = JSON.parse(ev.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id).resolve(d.result); pending.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') runtimeErrors.push(d.params?.exceptionDetails?.text || 'Runtime error');
  });
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  const send = (m, p = {}) => new Promise(res => { const cid = ++id; pending.set(cid, { resolve: res }); ws.send(JSON.stringify({ id: cid, method: m, params: p })); });
  const evalJS = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }))?.result?.value;
  const delay = ms => new Promise(r => setTimeout(r, ms));
  await send('Page.enable'); await send('Runtime.enable');

  try {
    // 1. Verify Beta modal does NOT show on homepage
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await delay(400);
    assert.strictEqual(await evalJS(`!!document.getElementById('eepBetaModal')`), false, 'Beta modal does NOT appear on homepage');

    // 2. Navigate to /echo-expert-pro -> Beta modal appears on first entry
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/echo-expert-pro` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`document.querySelectorAll('.eep-dash-grid .eep-card').length === 7`)) break;
      await delay(150);
    }
    assert.strictEqual(await evalJS(`document.getElementById('eepBetaModal').hidden`), false, 'Beta notice shown on first entry');
    await evalJS(`document.getElementById('eepBetaAcceptBtn').click()`);
    await delay(150);
    assert.strictEqual(await evalJS(`document.getElementById('eepBetaModal').hidden`), true, 'Beta notice closes on OK, CONTINUE');
    assert.strictEqual(await evalJS(`localStorage.getItem('kn_echo_beta_ack_v1')`), '1', 'Versioned beta ack persisted');

    // Reload -> Beta modal must NOT appear again
    await send('Page.reload');
    for (let i = 0; i < 20; i++) {
      if (await evalJS(`document.querySelectorAll('.eep-dash-grid .eep-card').length === 7`)) break;
      await delay(150);
    }
    assert.strictEqual(await evalJS(`document.getElementById('eepBetaModal').hidden`), true, 'Beta notice stays hidden after acknowledgement');
    assert.strictEqual(await evalJS(`document.querySelectorAll('.eep-dash-grid .eep-card').length`), 7, '7 Dashboard cards rendered');

    // 3. Cardiac Echo Lab -> Interactive View Selector, Interactive Anatomy & Acquisition Stepper
    await evalJS(`document.querySelector('[data-eep-tab="cardiac"]').click()`);
    await delay(100);
    assert.strictEqual(await evalJS(`document.querySelectorAll('[data-eep-view]').length`), 13, 'All 13 cardiac views listed in selector');
    await evalJS(`document.querySelector('[data-eep-view="a4c"]').click()`);
    await delay(100);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('Apical Four Chamber'), 'View switched to A4C');
    await evalJS(`document.querySelector('[data-anat-label]').dispatchEvent(new MouseEvent('click', {bubbles:true}))`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepAnatTooltip').textContent`)).includes(':'), 'Interactive SVG anatomy tap updates tooltip');
    await evalJS(`document.querySelector('[data-eep-acq="1"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('Step 2 of 6'), 'Acquisition stepper advances');
    await evalJS(`document.querySelector('[data-eep-complete="view:a4c"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.querySelector('[data-eep-complete="view:a4c"]').textContent`)).includes('Reviewed'), 'View completion toggled');

    // 4. Measurements interactive test (LVEF visual gauge + real-time)
    await evalJS(`document.querySelector('[data-eep-tab="measurements"]').click()`);
    await delay(100);
    await evalJS(`document.querySelector('[data-ec-run="lvef"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('ecOutLvef').textContent`)).includes('60%'), 'LVEF calculator outputs 60%');

    // 5. Lung, Haemodynamics, Diaphragm, Cases, Learning & Probe Lab
    await evalJS(`document.querySelector('[data-eep-tab="lung"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-eep-lcomp="abnormal"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('ABNORMAL'), 'Lung POCUS comparison toggles');

    await evalJS(`document.querySelector('[data-eep-tab="haemodynamics"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-eep-vexus="portal"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('PORTAL'), 'VExUS waveform switches to Portal');

    await evalJS(`document.querySelector('[data-eep-tab="diaphragm"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-eep-dmode="bmode"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('Zone of Apposition'), 'Diaphragm switches to B-mode');

    await evalJS(`document.querySelector('[data-eep-tab="cases"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-eep-cnav="1"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('Case 2 of 11'), 'Case Library Next Case advances');

    await evalJS(`document.querySelector('[data-eep-tab="learning"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-eep-probe="apical"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.getElementById('eepMainStage').textContent`)).includes('Left Axilla'), 'Probe Lab updates interactively');
    assert.strictEqual(await evalJS(`document.querySelectorAll('.eep-badge-unlocked').length >= 1`), true, 'Authentic earned badges unlocked');

    // 6. Responsive Overflow across all required widths (320, 360, 375, 390, 412, 768, 1280)
    await evalJS(`document.querySelector('[data-eep-tab="dashboard"]').click()`);
    await delay(100);
    for (const w of [1280, 768, 412, 390, 375, 360, 320]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: 844, deviceScaleFactor: 1, mobile: w < 768 });
      await delay(150);
      const ov = await evalJS(`document.documentElement.scrollWidth > window.innerWidth`);
      assert.strictEqual(ov, false, `Echo Expert Pro width ${w}px must have ZERO horizontal overflow`);
    }

    assert.strictEqual(runtimeErrors.length, 0, 'Zero JS runtime errors: ' + runtimeErrors.join('; '));
    console.log('✅ ALL ECHO EXPERT PRO TESTS PASSED (DATA, FORMULAS, BETA MODAL, ALL 7 MODULES, RESPONSIVE 320-1280px, 0 ERRORS)!');
  } finally {
    ws.close(); chrome.kill(); server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})().catch(err => {
  console.error('❌ ECHO EXPERT PRO TEST FAILED:', err);
  process.exit(1);
});
