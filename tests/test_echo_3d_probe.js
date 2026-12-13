const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { execSync } = require('child_process');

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
  console.log('Running Echo Expert Pro 3D Probe Lab Tests...');

  // 1. File integrity
  mustExist('echo-expert-pro/probe-lab/index.html');
  mustExist('echo-expert-pro/3d-probe/probe-lab-3d.css');
  mustExist('echo-expert-pro/3d-probe/probe-lab-3d.js');
  mustExist('echo-expert-pro/3d-probe/probe-lab-presets.js');
  mustExist('echo-expert-pro/3d-probe/assets/ASSET_CREDITS.md');
  mustExist('vendor/three/build/three.module.js');
  mustExist('vendor/three/examples/jsm/controls/OrbitControls.js');
  const manifestPath = mustExist('echo-expert-pro/3d-probe/assets/ultrasound/ultrasound-manifest.json');

  // 2. Manifest & 12 SVGs
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.strictEqual(manifest.assets.length, 12, 'Expected 12 ultrasound schematic assets');
  const expectedIds = [
    'plax', 'psax-av', 'psax-mv', 'psax-pm', 'psax-apical',
    'a4c', 'a2c', 'a3c', 'a5c', 'subcostal-4c', 'subcostal-ivc', 'suprasternal-arch'
  ];
  for (const id of expectedIds) {
    mustExist(`echo-expert-pro/3d-probe/assets/ultrasound/${id}.svg`);
    assert(manifest.assets.some((a) => a.viewId === id), `Manifest missing ${id}`);
  }

  // 3. Syntax checks
  for (const jsFile of [
    'echo-expert-pro/3d-probe/probe-lab-3d.js',
    'echo-expert-pro/3d-probe/probe-lab-presets.js',
    'scripts/dev-3d-server.js',
    'echo-expert-pro.js'
  ]) {
    execSync(`node --check "${path.join(ROOT, jsFile)}"`, { stdio: 'inherit' });
  }

  // 4. Integration check in echo-expert-pro.js
  const eepJs = fs.readFileSync(path.join(ROOT, 'echo-expert-pro.js'), 'utf8');
  assert(eepJs.includes('/echo-expert-pro/probe-lab'), 'echo-expert-pro.js must link to /echo-expert-pro/probe-lab');

  // 5. Disclaimer & safety checks in HTML/JS
  const html = fs.readFileSync(path.join(ROOT, 'echo-expert-pro/probe-lab/index.html'), 'utf8');
  assert(html.includes('Educational Simulation'), 'HTML must include explicit Educational Simulation disclaimer');
  assert(html.includes('plWebglFallback'), 'HTML must include WebGL fallback container');
  assert(html.includes('"/vendor/three/build/three.module.js"'), 'Importmap must point to vendored Three.js');

  // 6. Live HTTP checks against localhost:5173 if running
  try {
    const routes = [
      'http://localhost:5173/echo-expert-pro/probe-lab',
      'http://localhost:5173/echo-expert-pro/3d-probe/probe-lab-3d.css',
      'http://localhost:5173/echo-expert-pro/3d-probe/probe-lab-3d.js',
      'http://localhost:5173/echo-expert-pro/3d-probe/probe-lab-presets.js',
      'http://localhost:5173/vendor/three/build/three.module.js',
      'http://localhost:5173/vendor/three/examples/jsm/controls/OrbitControls.js',
      ...expectedIds.map((id) => `http://localhost:5173/echo-expert-pro/3d-probe/assets/ultrasound/${id}.svg`)
    ];
    for (const url of routes) {
      const code = await httpGetStatus(url);
      assert.strictEqual(code, 200, `Expected HTTP 200 for ${url}, got ${code}`);
    }
    console.log(`Verified HTTP 200 across ${routes.length} live 3D Probe Lab endpoints.`);
  } catch (err) {
    console.error('Live HTTP check failed:', err.message);
    process.exit(1);
  }

  console.log('ALL ECHO 3D PROBE LAB TESTS PASSED');
}

main();
