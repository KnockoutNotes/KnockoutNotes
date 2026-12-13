const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { execSync, spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function httpGetStatus(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode);
    }).on('error', reject);
  });
}

async function main() {
  console.log('Running Echo Expert Pro Phase 2 Multiorgan & Mobile POCUS Tests...');

  // 1. Syntax & manifest checks
  for (const jsFile of [
    'echo-expert-pro.js',
    'echo-expert-pro/pocus-player.js',
    'echo-expert-pro/pocus-multiorgan-data.js'
  ]) {
    execSync(`node --check "${path.join(ROOT, jsFile)}"`, { stdio: 'inherit' });
  }

  const pocusManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'echo-expert-pro/assets/pocus-media/pocus-manifest.json'), 'utf8')
  );
  const mediaItems = Object.values(pocusManifest.items);
  assert.strictEqual(mediaItems.length, 11, 'Expected 11 multiorgan POCUS clinical assets');

  for (const m of mediaItems) {
    const code = await httpGetStatus(`http://localhost:5173/${m.file}`);
    assert.strictEqual(code, 200, `Expected HTTP 200 for ${m.file}, got ${code}`);
  }
  console.log('✅ Verified HTTP 200 across all 11 multiorgan POCUS clinical media files.');

  // 2. Headless Chrome verification across all modules + 8 viewports
  const chromeExe = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-pocus2-'));
  const chrome = spawn(chromeExe, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    const to = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    chrome.stderr.on('data', (d) => {
      const m = d.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(to); resolve(m[1]); }
    });
  });

  const targets = await fetch(wsUrl.replace('ws://', 'http://').replace(/\/devtools\/.*/, '/json/list')).then((r) => r.json());
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  let cid = 0;
  const pending = new Map();
  const runtimeErrors = [];

  ws.addEventListener('message', (ev) => {
    const d = JSON.parse(ev.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id).resolve(d.result); pending.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') runtimeErrors.push(d.params?.exceptionDetails?.text || 'Runtime exception');
  });
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  const send = (m, p = {}) => new Promise((res) => { const id = ++cid; pending.set(id, { resolve: res }); ws.send(JSON.stringify({ id, method: m, params: p })); });
  const evalJS = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }))?.result?.value;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

  try {
    await send('Page.navigate', { url: 'http://localhost:5173/echo-expert-pro' });
    for (let i = 0; i < 40; i++) {
      if (await evalJS(`document.querySelectorAll('#eepMainStage .eep-dash-grid .eep-card').length === 7`)) break;
      await delay(150);
    }
    assert.strictEqual(await evalJS(`document.querySelectorAll('#eepModuleNav .eep-nav-tab').length`), 12, '12 navigation items rendered');
    await evalJS(`document.getElementById('eepBetaAcceptBtn')?.click()`);
    await delay(100);

    // Check Lung, Abdominal, Renal, eFAST, VExUS, Diaphragm
    for (const tab of ['lung', 'abdominal', 'renal', 'efast', 'haemodynamics', 'diaphragm']) {
      await evalJS(`document.querySelector('#eepModuleNav [data-eep-tab="${tab}"]').click()`);
      await delay(200);
      const hasPlayer = await evalJS(`document.querySelectorAll('.eep-player-shell').length >= 1`);
      assert.strictEqual(hasPlayer, true, `Expected unified POCUS player in ${tab} module`);
    }

    // Verify eFAST 5 windows & checklist status
    await evalJS(`document.querySelector('#eepModuleNav [data-eep-tab="efast"]').click()`);
    await delay(150);
    assert.strictEqual(await evalJS(`document.querySelectorAll('.eep-efast-window-btn').length`), 5, '5 eFAST windows rendered');
    await evalJS(`const s=document.getElementById('eepEfastStatusSel'); s.value='Positive finding'; s.dispatchEvent(new Event('change',{bubbles:true}));`);
    await delay(100);
    assert.strictEqual(await evalJS(`document.querySelector('.eep-status-pill.is-pos')?.textContent`), 'Positive finding', 'eFAST checklist updates');

    // Verify responsive viewports + mobile hamburger drawer
    const viewports = [
      { w: 320, h: 640, m: true },
      { w: 360, h: 740, m: true },
      { w: 375, h: 812, m: true },
      { w: 390, h: 844, m: true },
      { w: 412, h: 915, m: true },
      { w: 430, h: 932, m: true },
      { w: 768, h: 1024, m: true },
      { w: 1280, h: 800, m: false }
    ];
    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.m });
      await delay(100);
      const overflow = await evalJS(`document.documentElement.scrollWidth > window.innerWidth`);
      assert.strictEqual(overflow, false, `Horizontal overflow at ${vp.w}x${vp.h}`);
    }
    console.log('✅ Zero horizontal overflow across 320, 360, 375, 390, 412, 430, 768, 1280px.');

    // Verify mobile hamburger drawer opens cleanly
    await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    await delay(100);
    await evalJS(`document.getElementById('eepMobileNavToggle').click()`);
    await delay(100);
    assert.strictEqual(await evalJS(`document.getElementById('eepModuleNav').classList.contains('is-open')`), true, 'Mobile nav drawer opens');

    assert.strictEqual(runtimeErrors.length, 0, `Unexpected runtime errors: ${runtimeErrors.join('; ')}`);
    console.log('✅ Zero JS runtime errors.');
  } finally {
    ws.close();
    chrome.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('ALL MULTIORGAN POCUS & MOBILE REDESIGN TESTS PASSED!');
}

main().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
