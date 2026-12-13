/**
 * DR. KNOCKY 3.0 — Mobile & Desktop Chat UI, Homepage Lazy-Load & /dr-knocky E2E Verification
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
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'dk3-mob-'));
  const ch = spawn(CHROME_PATH, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${ud}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  try {
    const wsUrl = await new Promise((res, rej) => {
      const to = setTimeout(() => rej(new Error('timeout')), 15000);
      ch.stderr.on('data', d => {
        const m = d.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) { clearTimeout(to); res(m[1]); }
      });
    });
    const t = await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/.*/, '/json/list')).then(r => r.json());
    const ws = new WebSocket(t[0].webSocketDebuggerUrl);
    let id = 0; const p = new Map(); const errs = [];
    ws.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.id && p.has(d.id)) { p.get(d.id).resolve(d.result); p.delete(d.id); }
      if (d.method === 'Runtime.exceptionThrown') errs.push(d.params?.exceptionDetails?.text || 'err');
    };
    await new Promise(r => ws.onopen = r);
    const send = (m, pa = {}) => new Promise(res => { const c = ++id; p.set(c, { resolve: res }); ws.send(JSON.stringify({ id: c, method: m, params: pa })); });
    const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }))?.result?.value;

    await send('Page.enable');
    await send('Runtime.enable');

    const viewports = [
      [320, 640, '320', true],
      [360, 740, '360', true],
      [375, 812, '375', true],
      [390, 844, '390', true],
      [412, 915, '412', true],
      [768, 1024, '768', false],
      [1280, 800, '1280', false]
    ];

    for (const [w, h, label, isMobile] of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: isMobile ? 2 : 1, mobile: isMobile });
      await send('Page.navigate', { url: BASE_URL + '/' });
      for (let i = 0; i < 45; i++) {
        const ok = await ev(`Boolean(document.getElementById('dkFab') && document.getElementById('dkDrawer') && window.KN_DR_KNOCKY_KNOWLEDGE)`);
        if (ok) break;
        await delay(250);
      }
      await ev(`localStorage.removeItem('kn_dr_knocky_convs_v1')`);
      await ev(`document.getElementById('dkFab').click()`);
      await delay(300);

      if (w === 390) {
        await ev(`document.getElementById('dkOverflowBtn').click()`);
        await delay(100);
        const menuOpen = await ev(`!document.getElementById('dkOverflowMenu').hasAttribute('hidden')`);
        assert.equal(menuOpen, true, 'Overflow menu must open');
        await ev(`document.body.click()`);
      }

      // Send query from homepage (where study-data.js must be lazy-loaded!)
      await ev(`(() => { const i=document.getElementById('dkInput'); i.value='Plan CKD in anaesthesia'; document.getElementById('dkSendBtn').click(); })()`);
      for (let i = 0; i < 50; i++) {
        const done = await ev(`(() => {
          const msgs = document.getElementById('dkMessages')?.innerText || '';
          const btn = document.getElementById('dkSendBtn');
          return msgs.includes('Plan CKD in anaesthesia') && !msgs.includes('Dr. Knocky is analysing') && (!btn || !btn.disabled);
        })()`);
        if (done) break;
        await delay(250);
      }
      await delay(200);

      const res = await ev(`(() => ({
        open: Boolean(document.getElementById('dkDrawer')?.classList.contains('open')),
        text: document.getElementById('dkMessages')?.innerText || '',
        pills: Array.from(document.querySelectorAll('.dk-resource-pill')).map(x => x.innerText),
        ext: Array.from(document.querySelectorAll('.dk-ext-ref-link')).map(x => x.href),
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth
      }))()`);

      assert.ok(res, `[${label}] Evaluation returned null`);
      assert.equal(res.open, true, `[${label}] Drawer must be open`);
      assert.ok(res.text.includes('Preoperative assessment'), `[${label}] Must show structured Preop section on homepage`);
      assert.ok(!res.text.includes('No matching verified entry'), `[${label}] Must NOT return No matching results`);
      assert.ok(!res.text.includes('PBW'), `[${label}] Must not leak unrelated PBW calculator`);
      assert.ok(res.pills.length >= 1, `[${label}] Must show human-readable resource pills`);
      assert.ok(res.ext.some(u => u.includes('kdigo.org')), `[${label}] Must show KDIGO external reference`);
      assert.ok(res.sw <= res.cw + 1, `[${label}] Zero horizontal overflow (${res.sw} > ${res.cw})`);

      if (SCREENSHOT_DIR && (w === 390 || w === 412 || w === 1280)) {
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(SCREENSHOT_DIR, `dr_knocky_3_home_${label}.png`), Buffer.from(shot.data, 'base64'));
      }
      console.log(`✅ PASS [${label}px /] CKD chat UI:`, { pills: res.pills.length, extCount: res.ext.length, sw: res.sw, cw: res.cw });
    }

    // Verify /dr-knocky full-screen workspace at 390px and 1280px
    for (const [w, h, label, isMobile] of [[390, 844, '390', true], [1280, 800, '1280', false]]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: isMobile ? 2 : 1, mobile: isMobile });
      await send('Page.navigate', { url: BASE_URL + '/dr-knocky' });
      for (let i = 0; i < 45; i++) {
        const ok = await ev(`Boolean(document.getElementById('dkWsInput') && document.getElementById('dkWsSendBtn') && window.KN_DR_KNOCKY_KNOWLEDGE)`);
        if (ok) break;
        await delay(250);
      }
      await ev(`(() => { const i=document.getElementById('dkWsInput'); i.value='Prepare a 30-day NEET SS Critical Care study plan'; document.getElementById('dkWsSendBtn').click(); })()`);
      for (let i = 0; i < 50; i++) {
        const done = await ev(`(() => {
          const msgs = document.getElementById('dkWsMessages')?.innerText || '';
          const btn = document.getElementById('dkWsSendBtn');
          return msgs.includes('30-day') && !msgs.includes('Dr. Knocky is analysing') && (!btn || !btn.disabled);
        })()`);
        if (done) break;
        await delay(250);
      }
      await delay(200);
      const wsRes = await ev(`(() => ({
        text: document.getElementById('dkWsMessages')?.innerText || '',
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth
      }))()`);
      assert.ok(wsRes && /30-day|phase 1|critical care/i.test(wsRes.text), `[${label} /dr-knocky] Must render 30-day study plan`);
      assert.ok(wsRes.sw <= wsRes.cw + 1, `[${label} /dr-knocky] Zero horizontal overflow (${wsRes.sw} > ${wsRes.cw})`);
      if (SCREENSHOT_DIR) {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(SCREENSHOT_DIR, `dr_knocky_3_workspace_${label}.png`), Buffer.from(shot.data, 'base64'));
      }
      console.log(`✅ PASS [${label}px /dr-knocky] Study plan workspace verified`);
    }

    assert.equal(errs.length, 0, `JS errors: ${errs.join('; ')}`);
    ws.close();
    console.log('ALL MOBILE & DESKTOP E2E TESTS PASSED!');
  } finally {
    ch.kill();
    try { fs.rmSync(ud, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch(e => { console.error('❌ MOBILE CHAT UI TEST FAILED:', e); process.exit(1); });
