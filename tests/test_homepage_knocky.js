/**
 * KNOCKOUTNOTES HOMEPAGE, DR. KNOCKY ENTRANCE & DASHBOARD E2E TEST SUITE
 * Zero-dependency headless Chrome DevTools verification across 320px-1280px viewports.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8787';
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || '';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const delay = ms => new Promise(r => setTimeout(r, ms));

async function run() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-home-'));
  const chrome = spawn(CHROME_PATH, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  try {
    const wsUrl = await new Promise((resolve, reject) => {
      const to = setTimeout(() => reject(new Error('Chrome launch timeout')), 15000);
      chrome.stderr.on('data', d => {
        const m = d.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) { clearTimeout(to); resolve(m[1]); }
      });
    });

    const targets = await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/.*/, '/json/list')).then(r => r.json());
    const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
    let id = 0;
    const pending = new Map();
    const runtimeErrors = [];

    ws.addEventListener('message', ev => {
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
    const send = (method, params = {}) => new Promise(res => {
      const cid = ++id;
      pending.set(cid, { resolve: res });
      ws.send(JSON.stringify({ id: cid, method, params }));
    });
    const evalJS = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }))?.result?.value;

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

    console.log(`=== HOMEPAGE E2E VERIFICATION (${BASE_URL}) ===`);
    await send('Page.navigate', { url: BASE_URL + '/' });
    for (let i = 0; i < 40; i++) {
      const ready = await evalJS(`Boolean(document.querySelector('.kn-updates-pill') && document.getElementById('dkMascotWrap') && document.getElementById('dkMascotSpeech')?.classList.contains('visible'))`);
      if (ready) break;
      await delay(300);
    }

    // 1. Dr. Knocky mounted above Recent Updates, climbed, waved, and greeted
    const initCheck = await evalJS(`(() => {
      const pill = document.querySelector('.kn-updates-pill');
      const wrap = document.getElementById('dkMascotWrap');
      const speech = document.getElementById('dkMascotSpeech');
      const pr = pill ? pill.getBoundingClientRect() : null;
      const wr = wrap ? wrap.getBoundingClientRect() : null;
      return {
        pillVisible: Boolean(pr && pr.width > 0 && pr.height > 0),
        wrapVisible: Boolean(wr && wr.width > 0 && wr.height > 0),
        pillTop: pr ? pr.top : 0,
        wrapBottom: wr ? wr.bottom : 9999,
        speechVisible: Boolean(speech && speech.classList.contains('visible')),
        speechText: speech ? speech.innerText : '',
        hasAskBtn: Boolean(document.getElementById('dkGreetingAskBtn')),
        entranceDone: sessionStorage.getItem('kn_dk_entrance_done_v1')
      };
    })()`);

    assert.ok(initCheck.pillVisible && initCheck.wrapVisible, 'Recent Updates pill and Dr. Knocky must be visible');
    assert.ok(initCheck.wrapBottom <= initCheck.pillTop + 14, `Mascot (${initCheck.wrapBottom}) must sit above Recent Updates (${initCheck.pillTop})`);
    assert.ok(initCheck.speechVisible, 'Greeting bubble must become visible after climb + wave');
    assert.ok(initCheck.speechText.includes("Hi, doctor!"), 'Greeting must match expected text');
    assert.ok(initCheck.hasAskBtn, 'Ask me button must be present');
    assert.equal(initCheck.entranceDone, '1', 'Entrance session flag must be set');
    console.log('✅ PASS: Dr. Knocky climbs onto Recent Updates, waves, and displays greeting + Ask me');

    if (SCREENSHOT_DIR) {
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`${SCREENSHOT_DIR}/homepage_desktop_1280.png`, Buffer.from(shot.data, 'base64'));
    }

    // 2. Click "Ask me" -> opens #dkDrawer
    await evalJS(`document.getElementById('dkGreetingAskBtn').click()`);
    await delay(250);
    assert.equal(await evalJS(`document.getElementById('dkDrawer').classList.contains('open')`), true, 'Ask me must open #dkDrawer');
    await evalJS(`document.getElementById('dkCloseBtn').click()`);
    console.log('✅ PASS: Ask me opens Dr. Knocky drawer cleanly');

    // 3. Close & Reopen persistence
    await evalJS(`document.getElementById('dkMascotClose').click()`);
    await delay(150);
    assert.equal(await evalJS(`document.getElementById('dkReopenTab').classList.contains('visible')`), true, 'Reopen tab must appear when closed');
    await send('Page.reload', { ignoreCache: false });
    await delay(1500);
    const persisted = await evalJS(`document.getElementById('dkMascotWrap').classList.contains('hidden') && document.getElementById('dkReopenTab').classList.contains('visible')`);
    assert.equal(persisted, true, 'Dismissal must persist across reload');
    await evalJS(`document.getElementById('dkReopenTab').click()`);
    await delay(150);
    assert.equal(await evalJS(`!document.getElementById('dkMascotWrap').classList.contains('hidden')`), true, 'Reopen tab restores mascot');
    console.log('✅ PASS: Close, persistence, and reopen work');

    for (let i = 0; i < 12; i++) {
      const cur = await evalJS(`document.getElementById('knNetStatusBadge3d')?.innerText || ''`);
      if (!cur.includes('CHECKING')) break;
      await delay(400);
    }
    // 4. Action buttons & Dashboard audit
    const dash = await evalJS(`(() => {
      const codeBtn = document.querySelector('.kn-action-btn-code');
      const crisisBtn = document.querySelector('.kn-action-btn-crisis');
      const apkBtn = document.querySelector('.kn-action-btn-android');
      const statusText = document.getElementById('knAppStatusBar3d')?.innerText || '';
      const netText = document.getElementById('knNetStatusBadge3d')?.innerText || '';
      return {
        hasCode: Boolean(codeBtn && codeBtn.getAttribute('href') === 'resuscitation-chamber.html'),
        hasCrisis: Boolean(crisisBtn && crisisBtn.getAttribute('href') === 'crisis.html'),
        hasApk: Boolean(apkBtn && apkBtn.getAttribute('href') === 'knockoutnotes.apk' && apkBtn.hasAttribute('download')),
        hasVersion3: statusText.includes('APP v3.0.0'),
        netOnline: netText.includes('ONLINE'),
        netText
      };
    })()`);
    assert.ok(dash.hasCode && dash.hasCrisis && dash.hasApk, 'All 3 action buttons must be present with valid destinations');
    assert.ok(dash.hasVersion3, 'Dashboard status bar must show APP v3.0.0');
    assert.ok(dash.netOnline, `Dashboard must show ONLINE when online (got: ${dash.netText})`);
    console.log('✅ PASS: Action buttons & Dashboard status verified');

    // 5. Sync Now
    await evalJS(`document.querySelector('.kn-sync-now-btn').click()`);
    await delay(1200);
    const syncText = await evalJS(`document.querySelector('.kn-sync-time-val')?.textContent || ''`);
    assert.ok(/Just now|Ready|Cached/i.test(syncText), `Sync Now should update sync time (got: ${syncText})`);
    console.log('✅ PASS: Sync Now works');

    // 6. Search Database
    await evalJS(`document.querySelector('[data-open-search]').click()`);
    await delay(900);
    await evalJS(`(() => { const i = document.getElementById('knModalSearchInput'); i.value = 'ARDS'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    let searchCount = 0;
    for (let i = 0; i < 12; i++) {
      searchCount = await evalJS(`document.querySelectorAll('#knModalSearchResults .kn-search-result, #knModalSearchResults a').length`);
      if (searchCount >= 1) break;
      await delay(250);
    }
    assert.ok(searchCount >= 1, 'Search Database must return results for ARDS');
    await evalJS(`document.querySelector('#knSearchModal [data-close-modal]').click()`);
    console.log(`✅ PASS: Search Database returned ${searchCount} results for ARDS`);

    // 7. 3D/2D toggle & Theme toggle
    await evalJS(`document.querySelector('.kn-mode-btn[data-mode="lite"]').click()`);
    assert.equal(await evalJS(`document.body.classList.contains('mode-lite')`), true, 'Lite mode works');
    await evalJS(`document.querySelector('.kn-mode-btn[data-mode="3d"]').click()`);
    assert.equal(await evalJS(`document.body.classList.contains('mode-3d')`), true, '3D mode works');

    const wasDark = await evalJS(`document.body.classList.contains('dark')`);
    await evalJS(`document.getElementById('themeBtn3d').click()`);
    const isDarkNow = await evalJS(`document.body.classList.contains('dark')`);
    assert.notEqual(wasDark, isDarkNow, 'Theme toggle switches dark/light');
    await evalJS(`document.getElementById('themeBtn3d').click()`);
    console.log('✅ PASS: 3D/2D toggle and Theme switch work');

    // 8. Mobile & Tablet Viewports (320, 360, 375, 390, 412, 768)
    for (const [w, h] of [[320, 640], [360, 740], [375, 667], [390, 844], [412, 915], [768, 1024]]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 768 });
      await delay(250);
      const ov = await evalJS(`({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`);
      assert.ok(ov.sw <= ov.cw + 1, `Horizontal overflow at ${w}x${h}: ${ov.sw} > ${ov.cw}`);
      if (w === 390 && SCREENSHOT_DIR) {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`${SCREENSHOT_DIR}/homepage_mobile_390.png`, Buffer.from(shot.data, 'base64'));
      }
    }
    console.log('✅ PASS: Zero horizontal overflow across 320px, 360px, 375px, 390px, 412px, 768px');

    assert.equal(runtimeErrors.length, 0, `JS runtime errors: ${runtimeErrors.join('; ')}`);
    console.log('✅ PASS: Zero JS runtime errors');

    ws.close();
  } finally {
    chrome.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch(err => {
  console.error('❌ HOMEPAGE E2E FAILED:', err);
  process.exit(1);
});
