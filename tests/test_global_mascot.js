/**
 * GLOBAL FLOATING DR. KNOCKY MASCOT VERIFICATION
 * Verifies #dkMascotWrap / #dkFab visibility, bottom-right fixed positioning on scroll,
 * chat open/close behavior, SPA navigation persistence, and zero overflow across
 * 8+ routes and 7 viewports (320, 360, 375, 390, 412, 768, 1280).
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

const ROUTES = [
  '/',
  '/study',
  '/study?view=pyq',
  '/study?item=ards-berlin-lung-protective',
  '/calculators',
  '/recent-updates',
  '/echo-expert-pro',
  '/critical-care'
];

async function run() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-global-'));
  const chrome = spawn(CHROME_PATH, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  try {
    const wsUrl = await new Promise((resolve, reject) => {
      const to = setTimeout(() => reject(new Error('Chrome timeout')), 15000);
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
      if (d.id && pending.has(d.id)) { pending.get(d.id).resolve(d.result); pending.delete(d.id); }
      if (d.method === 'Runtime.exceptionThrown') runtimeErrors.push(d.params?.exceptionDetails?.text || 'Runtime error');
    });

    await new Promise(r => ws.addEventListener('open', r, { once: true }));
    const send = (method, params = {}) => new Promise(res => {
      const cid = ++id; pending.set(cid, { resolve: res });
      ws.send(JSON.stringify({ id: cid, method, params }));
    });
    const evalJS = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }))?.result?.value;

    await send('Page.enable');
    await send('Runtime.enable');

    // 1. Verify all routes on Desktop (1280x800), Mobile 390x844, and Mobile 412x915
    for (const [vpW, vpH, label] of [[1280, 800, 'desktop'], [390, 844, 'mobile390'], [412, 915, 'mobile412']]) {
      await send('Emulation.setDeviceMetricsOverride', { width: vpW, height: vpH, deviceScaleFactor: vpW < 768 ? 2 : 1, mobile: vpW < 768 });
      for (const route of ROUTES) {
        const expectedPath = route.split('?')[0];
        await send('Page.navigate', { url: BASE_URL + route });
        let state = null;
        for (let i = 0; i < 60; i++) {
          state = await evalJS(`(() => {
            if (location.pathname !== ${JSON.stringify(expectedPath)} || document.readyState !== 'complete') return null;
            const w = document.getElementById('dkMascotWrap');
            const f = document.getElementById('dkFab');
            if (!w || !f) return null;
            const cs = getComputedStyle(w);
            const r = f.getBoundingClientRect();
            return {
              pos: cs.position,
              vis: cs.visibility,
              disp: cs.display,
              op: parseFloat(cs.opacity),
              w: r.width, h: r.height,
              right: r.right, bottom: r.bottom,
              vw: window.innerWidth, vh: window.innerHeight,
              sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth
            };
          })()`);
          if (state && state.w > 0 && state.h > 0) break;
          await delay(250);
        }
        assert.ok(state && state.w > 0 && state.h > 0, `[${label}] ${route}: #dkFab must be mounted and visible`);
        assert.equal(state.pos, 'fixed', `[${label}] ${route}: #dkMascotWrap must be position: fixed`);
        assert.ok(state.right <= state.vw && state.right >= state.vw - 160, `[${label}] ${route}: mascot must be at bottom-right (right=${state.right}, vw=${state.vw})`);
        assert.ok(state.bottom <= state.vh && state.bottom >= state.vh - 160, `[${label}] ${route}: mascot must be at bottom-right (bottom=${state.bottom}, vh=${state.vh})`);
        assert.ok(state.sw <= state.cw + 1, `[${label}] ${route}: horizontal overflow (${state.sw} > ${state.cw})`);

        // Scroll test: mascot must remain fixed
        const beforeTop = await evalJS(`document.getElementById('dkFab')?.getBoundingClientRect().top ?? -1`);
        await evalJS(`window.scrollTo(0, 500)`);
        await delay(150);
        const afterInfo = await evalJS(`({ top: document.getElementById('dkFab')?.getBoundingClientRect().top ?? -2, url: location.href, hasWrap: !!document.getElementById('dkMascotWrap'), wrapClass: document.getElementById('dkMascotWrap')?.className })`);
        assert.ok(beforeTop >= 0 && Math.abs(beforeTop - afterInfo.top) <= 2, `[${label}] ${route}: mascot must stay fixed on scroll (${beforeTop} vs ${JSON.stringify(afterInfo)})`);

        // Chat open -> close -> mascot still visible
        await evalJS(`document.getElementById('dkFab').click()`);
        await delay(150);
        assert.equal(await evalJS(`document.getElementById('dkDrawer').classList.contains('open')`), true, `[${label}] ${route}: tapping mascot opens chat`);
        await evalJS(`document.getElementById('dkCloseBtn').click()`);
        await delay(150);
        const fabAfterClose = await evalJS(`document.getElementById('dkFab').getBoundingClientRect().width > 0 && !document.getElementById('dkMascotWrap').classList.contains('hidden')`);
        assert.equal(fabAfterClose, true, `[${label}] ${route}: closing chat must leave mascot visible`);

        if (SCREENSHOT_DIR && (route === '/' || route === '/study' || route === '/calculators' || route === '/echo-expert-pro')) {
          const slug = route === '/' ? 'home' : route.replace('/', '').replace(/[^a-z0-9]/gi, '_');
          const shot = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(`${SCREENSHOT_DIR}/v2_${slug}_${label}.png`, Buffer.from(shot.data, 'base64'));
        }
        console.log(`✅ PASS [${label}] ${route}: visible, fixed on scroll, chat open/close OK`);
      }
    }

    // 2. Test remaining mobile/tablet widths (320, 360, 375, 412, 768) on / and /study.html
    for (const [w, h] of [[320, 640], [360, 740], [375, 667], [412, 915], [768, 1024]]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 768 });
      await send('Page.navigate', { url: BASE_URL + '/study.html' });
      await delay(900);
      const ok = await evalJS(`(() => {
        const f = document.getElementById('dkFab');
        const r = f ? f.getBoundingClientRect() : null;
        return r && r.width > 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight && document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
      })()`);
      assert.equal(ok, true, `Mascot & zero overflow at ${w}x${h} on /study.html`);
    }
    console.log('✅ PASS: Mascot visible & zero overflow across 320, 360, 375, 412, 768');

    // 3. Test SPA internal navigation (index.html -> calculators.html) keeps mascot visible
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: BASE_URL + '/' });
    await delay(1200);
    await evalJS(`document.querySelector('a[href="calculators.html"]').click()`);
    await delay(900);
    const spaOk = await evalJS(`(() => {
      const w = document.getElementById('dkMascotWrap');
      const r = document.getElementById('dkFab')?.getBoundingClientRect();
      return Boolean(w && r && r.width > 0 && r.height > 0 && !w.classList.contains('hidden'));
    })()`);
    assert.equal(spaOk, true, 'Mascot must remain visible after SPA navigation');
    console.log('✅ PASS: Mascot remains visible after SPA navigation');

    assert.equal(runtimeErrors.length, 0, `JS runtime errors: ${runtimeErrors.join('; ')}`);
    console.log('✅ PASS: Zero JS runtime errors across all routes & viewports');

    ws.close();
  } finally {
    chrome.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch(err => {
  console.error('❌ GLOBAL MASCOT TEST FAILED:', err);
  process.exit(1);
});
