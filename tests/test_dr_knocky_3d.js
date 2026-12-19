/**
 * DR. KNOCKY 3D — Rigged GLB Character, State Machine, Multi-Page, Theme & Mobile Verification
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
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'dk3d-test-'));
  const ch = spawn(CHROME_PATH, [
    '--headless=new', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl',
    '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${ud}`, 'about:blank'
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
      if (d.method === 'Runtime.exceptionThrown') {
        const det = d.params?.exceptionDetails || {};
        errs.push(det.exception?.description || det.text || 'err');
      }
    };
    await new Promise(r => ws.onopen = r);
    const send = (m, pa = {}) => new Promise(res => { const c = ++id; p.set(c, { resolve: res }); ws.send(JSON.stringify({ id: c, method: m, params: pa })); });
    const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }))?.result?.value;

    await send('Page.enable');
    await send('Runtime.enable');

    // 1. Desktop 1280px: Verify GLB load, skeleton, clips, state transitions, cursor & theme
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: BASE_URL + '/' });
    for (let i = 0; i < 80; i++) {
      const loaded = await ev(`Boolean(window.KN_DR_KNOCKY_3D && window.KN_DR_KNOCKY_3D.isLoaded)`);
      if (loaded) break;
      await delay(250);
    }

    const info = await ev(`(() => {
      const eng = window.KN_DR_KNOCKY_3D;
      const canvas = document.querySelector('#dkFab .dk-3d-canvas');
      const oldSvg = document.querySelector('#dkFab .dk-mascot-svg');
      const rect = canvas ? canvas.getBoundingClientRect() : { width: 0, height: 0 };
      return {
        isLoaded: Boolean(eng?.isLoaded),
        boneCount: Object.keys(eng?.bones || {}).length,
        clips: Object.keys(eng?.actions || {}),
        canvasW: rect.width,
        canvasH: rect.height,
        oldSvgRemoved: oldSvg === null,
        state: eng?.state
      };
    })()`);
    console.log('3D GLB Info:', info);
    assert.equal(info.isLoaded, true, 'GLB must load into Three.js');
    assert.equal(info.oldSvgRemoved, true, 'Old 2D cartoon SVG must be removed once GLB loads');
    assert.ok(info.boneCount >= 14, `Expected >=14 rigged bones, got ${info.boneCount}`);
    assert.ok(info.clips.includes('walk') && info.clips.includes('run'), 'Must load walk & run GLB clips');
    assert.ok(info.canvasW >= 70 && info.canvasH >= 70, '3D canvas must be visibly sized');

    // Verify welcome suggestions lifecycle & zero nested scrollbars inside welcome bubble
    await ev(`localStorage.removeItem('kn_dk_conversations_anon_v1'); document.getElementById('dkFab').click();`);
    await delay(250);
    const welcomeCheck = await ev(`(() => {
      const f = document.getElementById('dkFollowups');
      const b = document.querySelector('#dkMessages .dk-bubble');
      return {
        chips: f ? f.querySelectorAll('.dk-chip-btn').length : 0,
        fDisplay: f ? getComputedStyle(f).display : '',
        bubbleHScroll: b ? b.scrollWidth > b.clientWidth + 1 : false,
        bubbleVScroll: b ? b.scrollHeight > b.clientHeight + 2 : false
      };
    })()`);
    assert.ok(welcomeCheck.chips >= 3 && welcomeCheck.fDisplay !== 'none', 'Welcome suggestions must appear on new chat');
    assert.equal(welcomeCheck.bubbleHScroll, false, 'Welcome bubble must have zero horizontal overflow');
    assert.equal(welcomeCheck.bubbleVScroll, false, 'Welcome bubble must have zero nested vertical scrollbar');

    await ev(`(() => { const i=document.getElementById('dkInput'); i.value='Explain ARDS.'; document.getElementById('dkSendBtn').click(); })()`);
    let afterSendChips = 3;
    for (let i = 0; i < 20; i++) {
      afterSendChips = await ev(`document.getElementById('dkFollowups')?.querySelectorAll('.dk-chip-btn').length || 0`);
      if (afterSendChips === 0) break;
      await delay(200);
    }
    assert.equal(afterSendChips, 0, 'Welcome suggestions must hide after first user message');

    await ev(`document.getElementById('dkNewChatBtn').click()`);
    let restoredChips = 0;
    for (let i = 0; i < 15; i++) {
      restoredChips = await ev(`document.getElementById('dkFollowups')?.querySelectorAll('.dk-chip-btn').length || 0`);
      if (restoredChips >= 3) break;
      await delay(150);
    }
    assert.ok(restoredChips >= 3, 'New conversation must restore welcome suggestions');
    await ev(`document.getElementById('dkCloseBtn').click()`);
    await delay(150);

    // Test all state transitions
    const statesOk = await ev(`(() => {
      const eng = window.KN_DR_KNOCKY_3D;
      const list = ['ENTRANCE','IDLE','WALK','RUN','CLIMB','WAVE','THINKING','TALKING','CELEBRATE','SLEEP','CONCERNED'];
      for (const s of list) {
        eng.setState(s, 0);
        if (eng.state !== s) return false;
      }
      eng.setState('WAVE', 2.0);
      return true;
    })()`);
    assert.equal(statesOk, true, 'All 11 animation states must transition cleanly');

    // Test Light & Dark theme lighting adaptation + close/restore
    await ev(`document.documentElement.classList.remove('dark'); document.body.classList.remove('dark'); window.KN_DR_KNOCKY_3D.applyThemeLighting();`);
    await delay(100);
    const lightInt = await ev(`window.KN_DR_KNOCKY_3D.lights.hemi.intensity`);
    await ev(`document.documentElement.classList.add('dark'); document.body.classList.add('dark'); window.KN_DR_KNOCKY_3D.applyThemeLighting();`);
    await delay(100);
    const darkInt = await ev(`window.KN_DR_KNOCKY_3D.lights.hemi.intensity`);
    assert.notEqual(lightInt, darkInt, 'Lighting intensity must adapt between Light and Dark themes');

    // Test dismiss and restore
    await ev(`document.getElementById('dkMascotClose').click()`);
    await delay(100);
    const isHidden = await ev(`document.getElementById('dkMascotWrap').classList.contains('hidden') && document.getElementById('dkReopenTab').classList.contains('visible')`);
    assert.equal(isHidden, true, 'Close must hide mascot and show restore tab');
    await ev(`document.getElementById('dkReopenTab').click()`);
    await delay(100);
    const isRestored = await ev(`!document.getElementById('dkMascotWrap').classList.contains('hidden')`);
    assert.equal(isRestored, true, 'Restore tab must bring mascot back');

    if (SCREENSHOT_DIR) {
      fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SCREENSHOT_DIR, 'dr_knocky_3d_desktop_1280.png'), Buffer.from(shot.data, 'base64'));
    }

    // 2. Verify across all key pages
    for (const route of ['/study', '/calculators', '/echo-expert-pro', '/drugs', '/dr-knocky']) {
      await send('Page.navigate', { url: BASE_URL + route });
      for (let i = 0; i < 60; i++) {
        const ready = await ev(`Boolean(window.KN_DR_KNOCKY_3D?.isLoaded || document.getElementById('dkWsMessages'))`);
        if (ready) break;
        await delay(250);
      }
      const sw = await ev(`document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1`);
      assert.equal(sw, true, `Zero overflow on ${route}`);
      console.log(`✅ PASS [1280px ${route}]`);
    }

    // 3. Mobile viewports: 320, 360, 375, 390, 412, 768
    for (const [w, h] of [[320, 640], [360, 740], [375, 812], [390, 844], [412, 915], [768, 1024]]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 768 });
      await send('Page.navigate', { url: BASE_URL + '/' });
      for (let i = 0; i < 60; i++) {
        const ok = await ev(`Boolean(window.KN_DR_KNOCKY_3D && window.KN_DR_KNOCKY_3D.isLoaded)`);
        if (ok) break;
        await delay(250);
      }
      const mInfo = await ev(`(() => {
        const r = document.getElementById('dkFab').getBoundingClientRect();
        return {
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
          right: r.right,
          bottom: r.bottom,
          inViewport: r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1
        };
      })()`);
      assert.ok(mInfo.sw <= mInfo.cw + 1, `[${w}px] Horizontal overflow (${mInfo.sw} > ${mInfo.cw})`);
      assert.equal(mInfo.inViewport, true, `[${w}px] 3D mascot must stay inside viewport`);
      if (SCREENSHOT_DIR && w === 390) {
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(SCREENSHOT_DIR, 'dr_knocky_3d_mobile_390.png'), Buffer.from(shot.data, 'base64'));
      }
      console.log(`✅ PASS [${w}px /] 3D mascot visible & no overflow`);
    }

    assert.equal(errs.length, 0, `JS errors: ${errs.join('; ')}`);
    ws.close();
    console.log('ALL DR. KNOCKY 3D TESTS PASSED!');
  } finally {
    ch.kill();
    try { fs.rmSync(ud, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch(e => { console.error('❌ DR. KNOCKY 3D TEST FAILED:', e); process.exit(1); });
