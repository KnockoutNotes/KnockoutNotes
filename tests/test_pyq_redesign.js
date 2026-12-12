/**
 * KnockoutNotes — PYQ Interface Redesign E2E, Functional, Visual & Regression Suite
 * Verifies:
 * - One question per page rendering on /study?view=pyq
 * - Independent state for selectedOption, answerRevealed, explanationExpanded, completed, bookmarked
 * - Question navigation (Prev/Next/First/Last/Navigator/Jump filters)
 * - Position and progress persistence across navigation and page reload
 * - Dark mode, Light mode, Desktop (1280), Tablet (768), Mobile (390 & 360) with zero horizontal overflow
 * - Zero console/runtime errors & Mock Test compatibility
 */

const fs = require('fs');
const http = require('http');
const path = require('path');
const assert = require('assert');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PORT = 8093;
const CDP_PORT = 9311;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = process.env.KN_SCREENSHOT_DIR || '';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function startServer() {
  const server = http.createServer((req, res) => {
    let urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/' || urlPath === '/study') urlPath = '/study.html';
    if (urlPath === '/critical-care') urlPath = '/critical-care.html';
    const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(ROOT, safePath);

    // Mock authenticated endpoints lightly to ensure zero 404 console errors if called
    if (urlPath === '/api/auth/me') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ authenticated: false, user: null, isAdmin: false }));
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found: ' + urlPath);
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    });
  });

  return new Promise((resolve) => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

async function run() {
  console.log('==========================================================');
  console.log('KNOCKOUTNOTES — PYQ REDESIGN E2E & VISUAL VERIFICATION');
  console.log('==========================================================\n');

  if (!fs.existsSync(CHROME_PATH)) {
    console.error('Chrome not found at:', CHROME_PATH);
    process.exit(1);
  }

  const server = await startServer();
  const userDataDir = path.join(ROOT, 'scratch', 'cdp-pyq-' + Date.now());
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--remote-debugging-port=${CDP_PORT}`,
    '--window-size=1280,860',
    `--user-data-dir=${userDataDir}`,
    'about:blank'
  ]);

  let ws;
  try {
    let tabs = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      await delay(400);
      try {
        const listRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
        if (listRes.ok) {
          const parsed = await listRes.json();
          if (Array.isArray(parsed) && parsed.length) {
            tabs = parsed;
            break;
          }
        }
      } catch (_) {}
    }
    if (!tabs) throw new Error('Timed out waiting for Chrome CDP');
    const pageTab = tabs.find((t) => t.type === 'page') || tabs[0];
    ws = new WebSocket(pageTab.webSocketDebuggerUrl);
    await new Promise((resolve) => { ws.onopen = resolve; });

    let msgId = 0;
    const runtimeErrors = [];
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      const handler = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id === id) {
          ws.removeEventListener('message', handler);
          if (msg.error) reject(new Error(msg.error.message));
          else resolve(msg.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, method, params }));
    });

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.method === 'Runtime.exceptionThrown') {
        runtimeErrors.push(msg.params.exceptionDetails.text || 'Uncaught exception');
      }
      if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
        const txt = msg.params.entry.text || '';
        if (!txt.includes('fonts.googleapis') && !txt.includes('cloudflareinsights') && !txt.includes('ERR_NAME_NOT_RESOLVED')) {
          runtimeErrors.push(txt);
        }
      }
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Log.enable');

    const evalJS = async (expr) => {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) {
        throw new Error('Eval error: ' + JSON.stringify(r.exceptionDetails));
      }
      return r.result ? r.result.value : undefined;
    };

    const saveShot = async (name) => {
      if (!SCREENSHOT_DIR) return;
      fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SCREENSHOT_DIR, name), Buffer.from(data, 'base64'));
    };

    const waitForSelector = async (sel, timeoutMs = 12000) => {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        const found = await evalJS(`!!document.querySelector(${JSON.stringify(sel)})`);
        if (found) return true;
        await delay(150);
      }
      throw new Error('Timeout waiting for selector: ' + sel);
    };

    const reloadAndWait = async () => {
      await evalJS('window.__knReloadMarker = 1;');
      await send('Page.reload');
      const start = Date.now();
      while (Date.now() - start < 20000) {
        try {
          const gone = await evalJS('!window.__knReloadMarker && !!document.querySelector("#knPyqCardsContainer .kn-pyq-card")');
          if (gone) return true;
        } catch (_) {}
        await delay(200);
      }
      throw new Error('Timeout waiting for reload + PYQ card');
    };

    // 1. Navigate to /study?view=pyq (fresh profile already has clean localStorage)
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/study?view=pyq` });
    await waitForSelector('#knPyqCardsContainer .kn-pyq-card', 20000);
    await delay(300);

    // Verify 1 question rendered at a time
    const initState = await evalJS(`(() => {
      const cards = document.querySelectorAll('#knPyqCardsContainer .kn-pyq-card');
      const opts = document.querySelectorAll('.kn-pyq-opt-btn');
      const counter = document.querySelector('.kn-pyq-qcounter')?.textContent?.trim();
      const expl = document.querySelector('#knPyqExplanationDrawer');
      const banner = document.querySelector('.kn-pyq-verified-banner');
      const visible = !!document.querySelector('#knMcqPlatform')?.offsetParent;
      return {
        visible,
        cardCount: cards.length,
        optCount: opts.length,
        counter,
        hasExpl: !!expl,
        hasBanner: !!banner,
        hasRevealBtn: !!document.querySelector('[data-action="pyq-reveal-answer"]'),
        hasExplBtn: !!document.querySelector('[data-action="pyq-toggle-explanation"]')
      };
    })()`);

    console.log('[1] Initial Render:', initState);
    assert.strictEqual(initState.visible, true, 'PYQ container must be visible');
    assert.strictEqual(initState.cardCount, 1, 'Must render EXACTLY 1 question card per page');
    assert.strictEqual(initState.optCount, 4, 'Must render all 4 interactive options');
    assert.strictEqual(initState.hasExpl, false, 'Explanation must start collapsed');
    assert.strictEqual(initState.hasBanner, false, 'Answer banner must start hidden');
    assert.strictEqual(initState.hasRevealBtn, true, 'Reveal Answer control must be present');
    assert.strictEqual(initState.hasExplBtn, true, 'View Detailed Explanation control must be present');

    await saveShot('pyq_desktop_dark_q1.png');

    // 2. Test Reveal Answer does NOT automatically open Explanation
    await evalJS(`document.querySelector('[data-action="pyq-reveal-answer"]').click()`);
    await delay(200);
    const afterReveal = await evalJS(`(() => ({
      hasBanner: !!document.querySelector('.kn-pyq-verified-banner.is-revealed'),
      hasCorrectOpt: !!document.querySelector('.kn-pyq-opt-btn.is-correct'),
      hasExpl: !!document.querySelector('#knPyqExplanationDrawer'),
      statusText: document.querySelector('.kn-pyq-status-pill')?.textContent?.trim(),
      hasRevealBtn: !!document.querySelector('[data-action="pyq-reveal-answer"]')
    }))()`);
    console.log('[2] After Reveal Answer:', afterReveal);
    assert.strictEqual(afterReveal.hasBanner, true, 'Answer banner must appear after Reveal Answer');
    assert.strictEqual(afterReveal.hasCorrectOpt, true, 'Correct option must be highlighted after Reveal Answer');
    assert.strictEqual(afterReveal.hasExpl, false, 'CRITICAL: Reveal Answer must NOT automatically expand Detailed Explanation');
    assert.ok(afterReveal.statusText.includes('Completed'), 'Completion status must show Completed after reveal');
    assert.strictEqual(afterReveal.hasRevealBtn, false, 'Reveal Answer button hides once revealed');

    // 3. Independently expand & collapse Explanation
    await evalJS(`document.querySelector('[data-action="pyq-toggle-explanation"]').click()`);
    await delay(200);
    const afterExpand = await evalJS(`(() => ({
      hasExpl: !!document.querySelector('#knPyqExplanationDrawer'),
      sections: document.querySelectorAll('.kn-pyq-expl-section').length,
      btnText: document.querySelector('[data-action="pyq-toggle-explanation"]')?.textContent?.trim(),
      stillHasCard: document.querySelectorAll('#knPyqCardsContainer .kn-pyq-card').length === 1
    }))()`);
    console.log('[3] After View Detailed Explanation:', afterExpand);
    assert.strictEqual(afterExpand.hasExpl, true, 'Detailed explanation must expand independently');
    assert.ok(afterExpand.sections >= 3, 'Explanation must show structured medical subsections');
    assert.strictEqual(afterExpand.stillHasCard, true, 'Question and options remain in view');

    await evalJS(`document.querySelector('[data-action="pyq-toggle-explanation"]').click()`);
    await delay(200);
    const afterCollapse = await evalJS(`(() => ({
      hasExpl: !!document.querySelector('#knPyqExplanationDrawer'),
      hasBanner: !!document.querySelector('.kn-pyq-verified-banner')
    }))()`);
    assert.strictEqual(afterCollapse.hasExpl, false, 'Detailed explanation must collapse cleanly');
    assert.strictEqual(afterCollapse.hasBanner, true, 'Collapsing explanation must preserve revealed answer');

    // 4. Navigate to Q2, test explicit explanation toggle BEFORE selecting option (no shared state bug!)
    await evalJS(`document.querySelector('[data-action="pyq-next-page"]').click()`);
    await delay(200);
    const q2Init = await evalJS(`document.querySelector('.kn-pyq-qcounter')?.textContent?.trim()`);
    assert.ok(q2Init.includes('2'), 'Must advance to Question 2');

    // Open then close explanation on Q2 before answering
    await evalJS(`document.querySelector('[data-action="pyq-toggle-explanation"]').click()`);
    await delay(150);
    assert.strictEqual(await evalJS(`!!document.querySelector('#knPyqExplanationDrawer')`), true, 'Explanation opens independently before answer');
    assert.strictEqual(await evalJS(`!!document.querySelector('.kn-pyq-verified-banner')`), false, 'Answer stays hidden when explanation toggled before answering');
    await evalJS(`document.querySelector('[data-action="pyq-toggle-explanation"]').click()`);
    await delay(150);
    assert.strictEqual(await evalJS(`!!document.querySelector('#knPyqExplanationDrawer')`), false, 'Explanation collapses');

    // Now select Option B (index 1) on Q2 — must NOT override user's explicit collapsed state!
    await evalJS(`document.querySelectorAll('.kn-pyq-opt-btn')[1].click()`);
    await delay(200);
    const q2AfterPick = await evalJS(`(() => ({
      hasBanner: !!document.querySelector('.kn-pyq-verified-banner'),
      hasCorrectOpt: !!document.querySelector('.kn-pyq-opt-btn.is-correct'),
      hasExpl: !!document.querySelector('#knPyqExplanationDrawer'),
      locked: document.querySelectorAll('.kn-pyq-opt-btn')[0].getAttribute('aria-disabled')
    }))()`);
    console.log('[4] Q2 After Option Pick (explicit collapsed preserved):', q2AfterPick);
    assert.strictEqual(q2AfterPick.hasBanner, true, 'Answer banner appears on selection');
    assert.strictEqual(q2AfterPick.hasCorrectOpt, true, 'Correct option highlighted on selection');
    assert.strictEqual(q2AfterPick.hasExpl, false, 'Explicitly collapsed explanation is NOT forcibly reopened');
    assert.strictEqual(q2AfterPick.locked, 'true', 'Accidental multiple selection prevented');

    // 5. Navigate to Q3 and select an option directly (untouched explanation -> immediately readable!)
    await evalJS(`document.querySelector('[data-action="pyq-next-page"]').click()`);
    await delay(200);
    await evalJS(`document.querySelectorAll('.kn-pyq-opt-btn')[0].click()`);
    await delay(200);
    const q3AfterPick = await evalJS(`(() => ({
      hasBanner: !!document.querySelector('.kn-pyq-verified-banner'),
      hasExpl: !!document.querySelector('#knPyqExplanationDrawer'),
      counter: document.querySelector('.kn-pyq-qcounter')?.textContent?.trim()
    }))()`);
    console.log('[5] Q3 Direct Option Pick:', q3AfterPick);
    assert.strictEqual(q3AfterPick.hasBanner, true, 'Answer evaluated immediately');
    assert.strictEqual(q3AfterPick.hasExpl, true, 'Explanation available immediately without compulsory extra click');

    // 6. Bookmark Q3, test Navigator, test Refresh Persistence
    await evalJS(`document.querySelector('[data-action="toggle-bookmark"]').click()`);
    await delay(150);
    assert.strictEqual(await evalJS(`document.querySelector('.kn-pyq-bookmark-btn').classList.contains('is-starred')`), true, 'Bookmark active');

    await evalJS(`document.querySelector('[data-action="pyq-toggle-navigator"]').click()`);
    await delay(200);
    const navStats = await evalJS(`(() => ({
      open: !!document.querySelector('#knPyqNavigatorModal'),
      cells: document.querySelectorAll('.kn-pyq-nav-cell').length,
      sub: document.querySelector('.kn-pyq-nav-sub')?.textContent?.trim()
    }))()`);
    console.log('[6] Question Navigator:', navStats);
    assert.strictEqual(navStats.open, true, 'Navigator opens');
    assert.strictEqual(navStats.cells, 190, 'Navigator lists all 190 NEET-SS PYQs');
    assert.ok(navStats.sub.includes('3 / 190'), 'Navigator shows 3 / 190 completed');
    await saveShot('pyq_navigator_dark.png');

    // Jump to Q1 via Navigator
    await evalJS(`document.querySelectorAll('.kn-pyq-nav-cell')[0].click()`);
    await delay(200);
    for (let w = 0; w < 20; w++) {
      const ready = await evalJS(`!!document.querySelector('.kn-pyq-qcounter')`);
      if (ready) break;
      await delay(250);
    }
    assert.strictEqual(await evalJS(`!!document.querySelector('#knPyqNavigatorModal')`), false, 'Navigator closes on jump');
    const qCounterAfterJump = await evalJS(`document.querySelector('.kn-pyq-qcounter')?.textContent || ''`);
    assert.ok(qCounterAfterJump.includes('Question 1 of'), 'Jumped to Q1');

    // Reload page and confirm persistence
    await reloadAndWait();
    for (let w = 0; w < 20; w++) {
      if (await evalJS(`!!document.querySelector('.kn-pyq-qcounter')`)) break;
      await delay(200);
    }
    const afterReload = await evalJS(`(() => ({
      counter: document.querySelector('.kn-pyq-qcounter')?.textContent?.trim(),
      hasBanner: !!document.querySelector('.kn-pyq-verified-banner'),
      navRatio: document.querySelector('.kn-pyq-nav-ratio')?.textContent?.trim()
    }))()`);
    console.log('[7] After Page Reload:', afterReload);
    assert.ok(afterReload.counter.includes('Question 1 of'), 'Position preserved after reload');
    assert.strictEqual(afterReload.hasBanner, true, 'Q1 revealed state persisted after reload');
    assert.strictEqual(afterReload.navRatio, '3/190', 'Completed count persisted after reload');

    // 8. Test Light Mode
    await evalJS(`document.querySelector('[data-action="toggle-theme"]').click()`);
    await delay(250);
    const isLight = await evalJS(`!document.body.classList.contains('dark')`);
    assert.strictEqual(isLight, true, 'Theme toggle switches to Light Mode');
    await evalJS(`document.querySelector('[data-action="pyq-toggle-explanation"]').click()`);
    await delay(200);
    await saveShot('pyq_desktop_light_expl.png');

    // 8b. Test Evidence Verification Badge & Panel + Structured A-G Explanation
    const evState = await evalJS(`(() => {
      const badge = document.querySelector('[data-action="pyq-toggle-evidence"]');
      if (!badge) return { found: false };
      badge.click();
      return { found: true, badgeText: badge.textContent.trim() };
    })()`);
    await delay(150);
    const evPanel = await evalJS(`(() => {
      const panel = document.querySelector('.kn-pyq-evidence-panel');
      const secIcons = Array.from(document.querySelectorAll('.kn-pyq-expl-sec-icon')).map(el => el.textContent.trim());
      const topicDeep = document.querySelector('.kn-pyq-topic-deepdive');
      const studyCta = document.querySelector('.kn-pyq-study-cta');
      return {
        open: !!panel,
        hasRefs: !!(panel && panel.textContent.includes('Authoritative References')),
        secIcons,
        hasTopicDeepDive: !!(topicDeep && topicDeep.textContent.trim().length > 80),
        studyHref: studyCta ? studyCta.getAttribute('href') : ''
      };
    })()`);
    console.log('[7b] Evidence Badge & Structured A-G Explanation:', { evState, evPanel });
    assert.strictEqual(evState.found, true, 'Evidence verification badge renders');
    assert.strictEqual(evPanel.open, true, 'Clicking evidence badge opens Evidence Details panel');
    assert.strictEqual(evPanel.hasRefs, true, 'Evidence panel displays Authoritative References');
    assert.ok(evPanel.secIcons.includes('A') && evPanel.secIcons.includes('G'), 'Structured A-G explanation sections render');
    assert.strictEqual(evPanel.hasTopicDeepDive, true, 'Comprehensive Topic Review renders after explanation');
    assert.ok(evPanel.studyHref && evPanel.studyHref.includes('study.html?'), 'Study Mode chapter link renders');
    await evalJS(`document.querySelector('[data-action="pyq-toggle-evidence"]')?.click()`);
    await delay(100);

    // Switch back to Dark Mode for mobile checks
    await evalJS(`
      const t = document.querySelector('[data-action="toggle-theme"]');
      if (!t) throw new Error('Missing toggle-theme, url=' + location.href + ', bodyCls=' + document.body.className + ', platform=' + !!document.getElementById('knMcqPlatform'));
      t.click();
    `);
    await delay(200);

    // 9. Test Debounced Search & Exam Filter
    await evalJS(`document.querySelector('[data-action="pyq-toggle-filters"]').click()`);
    await delay(150);
    await evalJS(`(() => {
      const inp = document.getElementById('knPyqSearchInput');
      inp.value = 'lundberg';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await delay(350);
    await evalJS(`
      const btn = document.querySelector('[data-action="pyq-toggle-explanation"]');
      if (btn && btn.getAttribute('aria-expanded') !== 'true') btn.click();
    `);
    await delay(150);
    const searchRes = await evalJS(`(() => ({
      counter: document.querySelector('.kn-pyq-qcounter')?.textContent?.trim(),
      fullText: (document.querySelector('.kn-pyq-card')?.textContent || '').toLowerCase(),
      focused: document.activeElement?.id,
      pyqState: window.KN_MCQ?._state?.pyq,
      stageHtml: document.querySelector('#knPyqCardsContainer')?.innerHTML?.slice(0,250)
    }))()`);
    console.log('[8] Debounced Search ("lundberg"):', { counter: searchRes.counter, hasLundberg: searchRes.fullText.includes('lundberg') });
    assert.ok(searchRes.counter.includes('1 of 1'), 'Search narrows down to 1 question');
    assert.ok(searchRes.fullText.includes('lundberg'), 'Matched question displayed');

    // Clear search and collapse filter drawer
    await evalJS(`(() => {
      const inp = document.getElementById('knPyqSearchInput');
      inp.value = '';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await delay(350);
    await evalJS(`document.querySelector('[data-action="pyq-toggle-filters"]').click()`);
    await delay(150);

    // 10. Responsive Overflow Tests (1280, 768, 412, 390, 375, 360, 320, Landscape 667x375)
    const viewports = [
      { name: 'Desktop 1280', width: 1280, height: 860, mobile: false },
      { name: 'Tablet 768', width: 768, height: 1024, mobile: false },
      { name: 'Mobile 412', width: 412, height: 915, mobile: true },
      { name: 'Mobile 390', width: 390, height: 844, mobile: true, shot: 'pyq_mobile_390_dark.png' },
      { name: 'Mobile 375', width: 375, height: 812, mobile: true },
      { name: 'Narrow Mobile 360', width: 360, height: 780, mobile: true },
      { name: 'Ultra-Narrow 320', width: 320, height: 568, mobile: true },
      { name: 'Landscape 667x375', width: 667, height: 375, mobile: true }
    ];

    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile
      });
      await delay(300);
      const metrics = await evalJS(`(() => ({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        cardCount: document.querySelectorAll('#knPyqCardsContainer .kn-pyq-card').length,
        optHeights: Array.from(document.querySelectorAll('.kn-pyq-opt-btn')).map(el => el.getBoundingClientRect().height)
      }))()`);
      console.log(`[9] Viewport ${vp.name}:`, metrics);
      if (metrics.cardCount !== 1) {
        const dbg = await evalJS(`JSON.stringify({vm: window.KN_MCQ._state.viewMode, mode: window.KN_MCQ._state.pyq.mode, search: window.KN_MCQ._state.pyq.search, sf: window.KN_MCQ._state.pyq.statusFilter, topic: window.KN_MCQ._state.pyq.topic, stage: document.querySelector('#knPyqCardsContainer')?.innerHTML?.slice(0,220), plat: document.querySelector('#knMcqPlatform')?.innerHTML?.slice(0,220)})`);
        console.log('DEBUG cardCount!==1:', dbg);
      }
      assert.strictEqual(metrics.overflow, false, `${vp.name} must have ZERO horizontal overflow`);
      assert.strictEqual(metrics.cardCount, 1, `${vp.name} must display 1 question card`);
      assert.ok(metrics.optHeights.every(h => h >= 44), `${vp.name} option touch targets must be >= 44px`);
      if (vp.shot) await saveShot(vp.shot);
    }

    // 11. Regression: Mock Test Builder & Custom Test Launch
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
    await evalJS(`document.querySelector('[data-action="go-builder"]').click()`);
    await delay(250);
    assert.strictEqual(await evalJS(`!!document.getElementById('btnLaunchCustomTest')`), true, 'Custom Test Builder renders');
    await evalJS(`document.getElementById('btnLaunchCustomTest').click()`);
    await delay(250);
    assert.strictEqual(await evalJS(`!!document.querySelector('.kn-mcq-exam-header')`), true, 'Custom Mock Test launches cleanly');

    assert.strictEqual(runtimeErrors.length, 0, 'Expected zero JS runtime errors, found: ' + runtimeErrors.join('; '));
    console.log('\n✅ ALL E2E, FUNCTIONAL, RESPONSIVE & REGRESSION CHECKS PASSED (0 CONSOLE ERRORS)!');
  } finally {
    if (ws) ws.close();
    chrome.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch((err) => {
  console.error('❌ E2E TEST FAILED:', err);
  process.exit(1);
});
