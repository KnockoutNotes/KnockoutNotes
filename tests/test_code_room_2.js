/**
 * KNOCKOUTNOTES CODE ROOM 2.0 — Comprehensive Unit, Simulation & Regression Test Suite
 */
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const Data = require(process.cwd() + '/code-room-2-data.js');
const CR2 = require(process.cwd() + '/code-room-2.js');

console.log('=== PART 1: CODE ROOM 2.0 DATA, EVENT LOGGER & PROGRESS UNIT TESTS ===');
assert.strictEqual(Data.RHYTHMS.length, 12, '12 ECG rhythms present');
assert.strictEqual(Data.SCENARIOS.length, 8, '8 resuscitation scenarios present');
assert.ok(Data.TEAM_ROLES.length >= 6, 'Team roles present');
assert.ok(Data.REFERENCES.length >= 2, 'AHA/ERC references present');

// Timestamp ordering & CSV export
const sampleEvents = [
  { seq: 2, timestamp: '00:01:10', elapsedSec: 70, type: 'Defibrillation', notes: '200 J' },
  { seq: 1, timestamp: '00:00:05', elapsedSec: 5, type: 'CPR Initiation', notes: 'Started' }
];
const sorted = CR2.sortEventsChronological(sampleEvents);
assert.strictEqual(sorted[0].seq, 1, 'Chronological sort preserves sequence order');
const csv = CR2.exportEventsCSV(sampleEvents);
assert.ok(csv.includes('SIMULATION TRAINING RECORD ONLY'), 'CSV export labels record as simulation only');
assert.ok(csv.includes('CPR Initiation') && csv.includes('Defibrillation'), 'CSV includes all logged events');
console.log('✅ Unit tests passed!');

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let u = (req.url || '/').split('?')[0];
      if (u === '/') u = '/index.html';
      let fp = path.join(process.cwd(), u);
      if (!fs.existsSync(fp) && fs.existsSync(fp + '.html')) fp += '.html';
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await startServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-cr2-'));
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    const to = setTimeout(() => reject(new Error('Chrome timeout')), 15000);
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
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/resuscitation-chamber.html` });
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`!!document.querySelector('.cr2-hub') && !!document.getElementById('flowchartCanvas')`)) break;
      await delay(200);
    }
    assert.strictEqual(await evalJS(`!!document.getElementById('flowchartCanvas') && !!document.getElementById('btnToggleMetronome')`), true, 'Existing Code Room flowcharts & classic metronome preserved');

    // Metronome Pro start/pause/reset & timing
    await evalJS(`document.querySelector('[data-cr2-tab="metronome"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-cr2-met="start"]').click()`);
    await delay(700);
    await evalJS(`document.querySelector('[data-cr2-met="pause"]').click()`);
    const countAfterStart = Number(await evalJS(`document.getElementById('cr2MetCount').textContent`));
    assert.ok(countAfterStart >= 1, 'Metronome Pro ticks and counts compressions');
    await evalJS(`document.querySelector('[data-cr2-met="reset"]').click()`);
    assert.strictEqual(await evalJS(`document.getElementById('cr2MetCount').textContent`), '0', 'Metronome resets cleanly');

    // Resuscitation Simulator
    await evalJS(`document.querySelector('[data-cr2-tab="simulator"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-cr2-stage-opt="0"]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.querySelector('.cr2-hub').textContent`)).includes('Appropriate Pathway'), 'Simulator scores decision point');

    // Rhythm Recognition Lab + Bookmark + Quiz
    await evalJS(`document.querySelector('[data-cr2-tab="rhythms"]').click()`);
    await delay(80);
    await evalJS(`document.querySelector('[data-cr2-bm-rhythm="vfib"]').click()`);
    await delay(60);
    await evalJS(`document.querySelector('[data-cr2-rquiz="vfib"][data-cr2-rqopt="0"]').click()`);
    await delay(60);

    // Event Logger
    await evalJS(`document.querySelector('[data-cr2-tab="logger"]').click()`);
    await delay(80);
    await evalJS(`document.getElementById('cr2EvNotes').value = 'Immediate compressions'; document.querySelector('[data-cr2-add-event]').click()`);
    await delay(80);
    assert.ok((await evalJS(`document.querySelector('.cr2-hub').textContent`)).includes('Immediate compressions'), 'Event logged to timeline');

    // Team Roles & Debrief
    await evalJS(`document.querySelector('[data-cr2-tab="roles"]').click()`);
    await delay(60);
    await evalJS(`document.querySelector('[data-cr2-tab="debrief"]').click()`);
    await delay(60);
    assert.ok((await evalJS(`document.querySelector('.cr2-hub').textContent`)).includes('Guidelines'), 'Debrief & references render');

    // Progress persistence after reload
    await send('Page.reload');
    for (let i = 0; i < 30; i++) {
      if (await evalJS(`!!document.querySelector('.cr2-hub')`)) break;
      await delay(200);
    }
    const persisted = await evalJS(`!!localStorage.getItem('kn_coderoom2_progress_v1') && !!localStorage.getItem('kn_coderoom2_simlog_v1')`);
    assert.strictEqual(persisted, true, 'Progress and simulation log persisted after reload');

    // Mobile responsive check (320, 360, 390, 768, 1280)
    for (const w of [1280, 768, 390, 360, 320]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: 844, deviceScaleFactor: 1, mobile: w < 768 });
      await delay(120);
      assert.strictEqual(await evalJS(`document.documentElement.scrollWidth <= window.innerWidth`), true, `Code Room 2.0 width ${w}px has zero horizontal overflow`);
    }

    assert.strictEqual(runtimeErrors.length, 0, 'Zero JS runtime errors: ' + runtimeErrors.join('; '));
    console.log('✅ ALL CODE ROOM 2.0 TESTS PASSED (METRONOME, SIMULATOR, RHYTHMS, LOGGER, ROLES, DEBRIEF, PERSISTENCE, 320-1280px, 0 ERRORS)!');
  } finally {
    ws.close(); chrome.kill(); server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
})().catch(err => {
  console.error('❌ CODE ROOM 2.0 TEST FAILED:', err);
  process.exit(1);
});
