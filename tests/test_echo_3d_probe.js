const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { execSync, spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function mustExist(rel) {
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full), `Missing required file: ${rel}`);
  return full;
}

function httpGetStatus(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode);
    }).on('error', reject);
  });
}

async function main() {
  console.log('Running Echo Expert Pro 3D GLB & Clinical Ultrasound Tests...');

  // 1. File integrity & syntax checks
  mustExist('echo-expert-pro/probe-lab/index.html');
  mustExist('echo-expert-pro/3d-probe/probe-lab-3d.css');
  mustExist('echo-expert-pro/3d-probe/probe-lab-3d.js');
  mustExist('echo-expert-pro/3d-probe/probe-lab-presets.js');
  mustExist('echo-expert-pro/3d-probe/assets/clinical-ultrasound/clinical-manifest.json');
  mustExist('docs/ECHO_EXPERT_PRO_GLB_MODEL_INSPECTION.md');

  for (const glb of ['heart.glb', 'ribcage.glb', 'lungs.glb', 'liver.glb', 'kidney.glb', 'ventilatormodel.glb']) {
    mustExist(`assets/models/${glb}`);
  }

  for (const jsFile of [
    'echo-expert-pro/3d-probe/probe-lab-3d.js',
    'echo-expert-pro/3d-probe/probe-lab-presets.js',
    'scripts/dev-3d-server.js',
    'echo-expert-pro.js'
  ]) {
    execSync(`node --check "${path.join(ROOT, jsFile)}"`, { stdio: 'inherit' });
  }

  // Ensure ventilator is NOT loaded in thoracic scene
  const jsSrc = fs.readFileSync(path.join(ROOT, 'echo-expert-pro/3d-probe/probe-lab-3d.js'), 'utf8');
  assert(!jsSrc.includes('ventilatormodel.glb'), 'ventilatormodel.glb must NOT be integrated into the thoracic scene');

  // 2. Verify clinical manifest & HTTP 200 endpoints on localhost:5173
  const clinicalManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'echo-expert-pro/3d-probe/assets/clinical-ultrasound/clinical-manifest.json'), 'utf8')
  );
  const mediaEntries = Object.values(clinicalManifest.media);
  assert.strictEqual(mediaEntries.length, 10, 'Expected 10 verified clinical ultrasound files');

  const urls = [
    'http://localhost:5173/echo-expert-pro/probe-lab',
    'http://localhost:5173/echo-expert-pro/3d-probe/probe-lab-3d.css',
    'http://localhost:5173/echo-expert-pro/3d-probe/probe-lab-3d.js',
    'http://localhost:5173/assets/models/heart.glb',
    'http://localhost:5173/assets/models/ribcage.glb',
    'http://localhost:5173/assets/models/lungs.glb',
    'http://localhost:5173/assets/models/liver.glb',
    'http://localhost:5173/assets/models/kidney.glb',
    ...mediaEntries.map((m) => `http://localhost:5173${m.file}`)
  ];
  for (const u of urls) {
    const code = await httpGetStatus(u);
    assert.strictEqual(code, 200, `Expected HTTP 200 for ${u}, got ${code}`);
  }
  console.log(`✅ Verified HTTP 200 across ${urls.length} GLB, clinical media, and app endpoints.`);

  // 3. Headless Chrome browser & responsive viewport test
  const chromeExe = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  if (!fs.existsSync(chromeExe)) {
    console.log('⚠️ Chrome not found at default path; skipping headless CDP check.');
    return;
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-echo3d-'));
  const chrome = spawn(chromeExe, [
    '--headless=new', '--no-sandbox', '--enable-webgl', '--use-gl=angle',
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
    if (d.id && pending.has(d.id)) {
      pending.get(d.id).resolve(d.result);
      pending.delete(d.id);
    }
    if (d.method === 'Runtime.exceptionThrown') {
      runtimeErrors.push(d.params?.exceptionDetails?.text || 'Runtime exception');
    }
  });
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  const send = (m, p = {}) => new Promise((res) => { const id = ++cid; pending.set(id, { resolve: res }); ws.send(JSON.stringify({ id, method: m, params: p })); });
  const evalJS = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }))?.result?.value;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

  try {
    await send('Page.navigate', { url: 'http://localhost:5173/echo-expert-pro/probe-lab' });

    // Wait for initial GLBs (ribcage, heart, lungs) to load
    let loaded = [];
    for (let i = 0; i < 60; i++) {
      loaded = await evalJS(`window.__ECHO_3D_LAB__ ? window.__ECHO_3D_LAB__.getLoadedModels() : []`);
      if (Array.isArray(loaded) && loaded.includes('ribcage') && loaded.includes('heart') && loaded.includes('lungs')) break;
      await delay(250);
    }
    assert(loaded.includes('ribcage') && loaded.includes('heart') && loaded.includes('lungs'), `Expected ribcage, heart, lungs loaded; got ${JSON.stringify(loaded)}`);
    console.log('✅ Initial GLBs loaded in WebGL:', loaded.join(', '));

    // Verify A4C loads clinical <video> in Mode A
    await evalJS(`window.__ECHO_3D_LAB__.selectPreset('a4c', true)`);
    await delay(300);
    const hasVideo = await evalJS(`!!document.querySelector('#plUsStage video')`);
    assert.strictEqual(hasVideo, true, 'Expected clinical <video> for A4C');

    // Verify PSAX-AV falls back to Mode B (Live Anatomical Simulation) instead of blank monitor
    await evalJS(`window.__ECHO_3D_LAB__.selectPreset('psax-av', true)`);
    await delay(350);
    const simVisibleOnFallback = await evalJS(`document.getElementById('plUsSimPane').style.display !== 'none'`);
    assert.strictEqual(simVisibleOnFallback, true, 'Expected PSAX-AV to fall back to Live Anatomical Simulation');

    // Verify Live Anatomical Simulation renders dynamic cross-section & interactive labels
    const labelCount = await evalJS(`document.querySelectorAll('#plSimLabels .pl-label-btn').length`);
    assert(labelCount >= 1, `Expected intersected GLB anatomical labels in Live Simulation, got ${labelCount}`);
    const hasNonBlackPixels = await evalJS(`(() => {
      const c = document.getElementById('plSimCanvas');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let lit = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 20 || d[i+1] > 20 || d[i+2] > 20) lit++;
      return lit > 100;
    })()`);
    assert.strictEqual(hasNonBlackPixels, true, 'Expected live cross-sectional GLB pixels in #plSimCanvas');

    // Switch back to Mode A on PLAX and verify preserved cine loop
    await evalJS(`window.__ECHO_3D_LAB__.setUsMode('clinical'); window.__ECHO_3D_LAB__.selectPreset('plax', true);`);
    await delay(300);
    const plaxVideoSrc = await evalJS(`document.querySelector('#plUsStage video')?.getAttribute('src')`);
    assert.strictEqual(plaxVideoSrc, '/echo-expert-pro/3d-probe/assets/clinical-ultrasound/plax.webm', 'PLAX clinical cine loop preserved');

    // Verify Subcostal triggers liver.glb & Abdominal triggers kidney.glb
    await evalJS(`window.__ECHO_3D_LAB__.selectPreset('subcostal-4c', true)`);
    for (let i = 0; i < 30; i++) {
      loaded = await evalJS(`window.__ECHO_3D_LAB__.getLoadedModels()`);
      if (loaded.includes('liver')) break;
      await delay(200);
    }
    assert(loaded.includes('liver'), 'Expected liver.glb loaded on Subcostal preset');

    await evalJS(`window.__ECHO_3D_LAB__.applyVisualMode('abdominal')`);
    for (let i = 0; i < 30; i++) {
      loaded = await evalJS(`window.__ECHO_3D_LAB__.getLoadedModels()`);
      if (loaded.includes('kidney')) break;
      await delay(200);
    }
    assert(loaded.includes('kidney'), 'Expected kidney.glb loaded on Abdominal visual mode');
    console.log('✅ On-demand GLB loading verified (liver + kidney):', loaded.join(', '));

    // Check responsive viewports (320, 360, 375, 390, 412, 430, 768, 1280)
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
      await delay(120);
      const overflow = await evalJS(`document.documentElement.scrollWidth > window.innerWidth`);
      assert.strictEqual(overflow, false, `Horizontal overflow detected at ${vp.w}x${vp.h}`);
    }
    console.log('✅ Zero horizontal overflow across 320, 360, 375, 390, 412, 430, 768, 1280px.');

    assert.strictEqual(runtimeErrors.length, 0, `Unexpected runtime errors: ${runtimeErrors.join('; ')}`);
    console.log('✅ Zero JS runtime errors.');
  } finally {
    ws.close();
    chrome.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }

  console.log('ALL ECHO 3D GLB & CLINICAL ULTRASOUND TESTS PASSED!');
}

main().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
