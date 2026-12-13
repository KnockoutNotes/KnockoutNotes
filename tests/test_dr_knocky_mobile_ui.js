/**
 * DR. KNOCKY 2.0 — Mobile Chat UI & Clinical Answer E2E Verification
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
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'dk2-mob-'));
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

    for (const [w, h, label] of [[390, 844, '390'], [412, 915, '412'], [320, 640, '320']]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await send('Page.navigate', { url: BASE_URL + '/study' });
      for (let i = 0; i < 45; i++) {
        const ok = await ev(`Boolean(document.getElementById('dkFab') && document.getElementById('dkDrawer') && window.KN_STUDY)`);
        if (ok) break;
        await delay(250);
      }
      await ev(`document.getElementById('dkFab').click()`);
      await delay(300);

      // Test overflow menu & dismissible status pill on first viewport
      if (w === 390) {
        await ev(`document.getElementById('dkOverflowBtn').click()`);
        await delay(100);
        const menuOpen = await ev(`!document.getElementById('dkOverflowMenu').hasAttribute('hidden')`);
        assert.equal(menuOpen, true, 'Overflow menu must open');
        await ev(`document.body.click()`);
      }

      await ev(`(() => { const i=document.getElementById('dkInput'); i.value='Plan CKD in anaesthesia'; document.getElementById('dkSendBtn').click(); })()`);
      await delay(900);

      const res = await ev(`(() => ({
        open: document.getElementById('dkDrawer').classList.contains('open'),
        text: document.getElementById('dkMessages').innerText,
        pills: Array.from(document.querySelectorAll('.dk-resource-pill')).map(x => x.innerText),
        ext: Array.from(document.querySelectorAll('.dk-ext-ref-link')).map(x => x.href),
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth
      }))()`);

      assert.equal(res.open, true);
      assert.ok(res.text.includes('Preoperative assessment'), `[${label}] Must show structured Preop section`);
      assert.ok(!res.text.includes('case-ckd-renal-transplant'), `[${label}] Must not leak internal ID`);
      assert.ok(!res.text.includes('PBW'), `[${label}] Must not leak unrelated PBW calculator`);
      assert.ok(res.pills.length >= 1, `[${label}] Must show human-readable resource pills`);
      assert.ok(res.ext.some(u => u.includes('kdigo.org')), `[${label}] Must show KDIGO external reference`);
      assert.ok(res.sw <= res.cw + 1, `[${label}] Zero horizontal overflow (${res.sw} > ${res.cw})`);

      if (SCREENSHOT_DIR && (w === 390 || w === 412)) {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(`${SCREENSHOT_DIR}/dr_knocky_2_ckd_mobile${label}.png`, Buffer.from(shot.data, 'base64'));
      }
      console.log(`✅ PASS [${label}px] CKD chat UI:`, { pills: res.pills, extCount: res.ext.length });
    }

    assert.equal(errs.length, 0, `JS errors: ${errs.join('; ')}`);
    ws.close();
  } finally {
    ch.kill();
    try { fs.rmSync(ud, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch(err => {
  console.error('❌ MOBILE CHAT UI TEST FAILED:', err);
  process.exit(1);
});
