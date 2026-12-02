#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_PATH = path.join(ROOT, 'trials', 'ui_trial_results.json');
const PREVIEW_URL = 'http://localhost:4173';

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await sleep(250);
  }
  throw new Error(`Preview server did not become ready at ${url} within ${timeoutMs}ms`);
}

async function startArchetypeViaModal(page, archetypeId, seed) {
  await page.click('#btn-newgame');
  await page.waitForSelector('#newgame-dialog[open]');
  await page.click(`.arch-card[data-arch-id="${archetypeId}"]`);
  await page.fill('#input-seed', String(seed));
  await page.click('#btn-start-world');
  await page.waitForFunction(
    () => (window.__WIKITREE_APP_STATUS__?.workerReady ?? false) === true && (window.__WIKITREE_APP_STATUS__?.lastSnapshotTick ?? -1) >= 0,
    { timeout: 10000 }
  );
  await sleep(300);
}

async function runSingleTrial(page, opts) {
  const { archetypeId, seed, checkScrollAndAtlas, botDurationMs, blockedExpectation } = opts;
  const consoleErrors = [];
  const pageErrors = [];
  const onConsole = (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  };
  const onResponse = (res) => {
    if (res.status() >= 400 && !res.url().includes('wikipedia.org')) {
      consoleErrors.push(`HTTP ${res.status()} ${res.url()}`);
    }
  };
  const onPageErr = (err) => pageErrors.push(String(err));
  page.on('console', onConsole);
  page.on('response', onResponse);
  page.on('pageerror', onPageErr);

  const metrics = {
    archetypeId,
    seed,
    modalOpenLatencyMs: null,
    quizSubmitLatencyMs: null,
    atlasOpenLatencyMs: null,
    pausedWhileReadingVerified: null,
    wrongAnswerHighlightWorked: null,
    scrollResetWhileTicking: null,
    ecologicalBlockObserved: false,
    ecologicalBlockDetail: null,
    unlockedNodesCount: 0,
    finalEra: null,
    finalYear: null,
    avgFps: 0,
    p95FrameMs: 0,
    maxFrameMs: 0,
    tilesRenderedLastFrame: 0,
    workerTickMs: 0,
    consoleErrors,
    pageErrors,
    botActionsCount: 0,
    botAnomalies: [],
    anomalies: [],
  };

  try {
    await startArchetypeViaModal(page, archetypeId, seed);

    // 1. Real Canvas pan, wheel zoom, and tile selection check
    const box = await page.locator('#iso-canvas').boundingBox();
    if (box) {
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      await page.mouse.move(cx + 48, cy + 22, { steps: 4 });
      await page.mouse.up();
      await page.mouse.wheel(0, 140);
      await page.mouse.click(cx, cy);
      await sleep(150);
    }

    // 2. Check ecological block expectation in "All 71" tab
    if (blockedExpectation) {
      await page.click('.tab-btn[data-filter="all"]');
      await sleep(150);
      const cardInfo = await page.evaluate((nid) => {
        const btn = document.querySelector(`.node-card button[data-node-id="${nid}"]`);
        const card = btn?.closest('.node-card');
        if (!card) return null;
        return {
          isBlocked: card.classList.contains('blocked'),
          reason: card.querySelector('.node-reason')?.textContent?.trim() ?? '',
        };
      }, blockedExpectation.nodeId);
      const hintPhrase = blockedExpectation.resourceHint.toLowerCase().replace(/_/g, ' ');
      if (cardInfo && cardInfo.isBlocked && cardInfo.reason.toLowerCase().includes(hintPhrase)) {
        metrics.ecologicalBlockObserved = true;
        metrics.ecologicalBlockDetail = cardInfo.reason;
      } else {
        metrics.anomalies.push(`Expected ${blockedExpectation.nodeId} blocked by ${blockedExpectation.resourceHint}, got ${JSON.stringify(cardInfo)}`);
      }
    }

    if (checkScrollAndAtlas) {
      // 3. Measure Atlas modal open/close latency
      const ta0 = Date.now();
      await page.click('#btn-atlas');
      await page.waitForSelector('#atlas-dialog[open]');
      metrics.atlasOpenLatencyMs = Date.now() - ta0;
      await page.click('#btn-close-atlas');

      // 4. Test whether #node-list resets scrollTop when simulation ticks arrive at 4x speed
      await page.click('.speed-btn[data-speed="4"]');
      await page.click('.tab-btn[data-filter="all"]');
      await sleep(120);
      await page.evaluate(() => {
        const list = document.getElementById('node-list');
        if (list) list.scrollTop = 280;
      });
      const beforeScroll = await page.evaluate(() => document.getElementById('node-list')?.scrollTop ?? 0);
      await sleep(1750); // wait ~2 ticks at 750ms each
      const afterScroll = await page.evaluate(() => document.getElementById('node-list')?.scrollTop ?? 0);
      metrics.scrollResetWhileTicking = beforeScroll > 100 && afterScroll < 50;
      if (metrics.scrollResetWhileTicking) {
        metrics.anomalies.push(`Tech drawer scrollTop reset from ${beforeScroll}px to ${afterScroll}px while live ticks arrived`);
      }

      // 5. Switch back to Available, test manual Reader Open + Pause-While-Reading + Wrong Answer Retry Highlight
      await page.click('.tab-btn[data-filter="available"]');
      await sleep(120);
      const tm0 = Date.now();
      const firstOpenBtn = page.locator('.node-card:not(.unlocked):not(.blocked) button[data-action="open-reader"]').first();
      await firstOpenBtn.click();
      await page.waitForSelector('#reader-dialog[open]');
      metrics.modalOpenLatencyMs = Date.now() - tm0;

      // Verify simulation tick freezes completely while reading
      const tickAtOpen = await page.evaluate(() => window.__WIKITREE_APP_STATUS__?.lastSnapshotTick ?? -1);
      await sleep(1650); // > 2 ticks at 4x speed if unpaused!
      const tickAfterWait = await page.evaluate(() => window.__WIKITREE_APP_STATUS__?.lastSnapshotTick ?? -1);
      metrics.pausedWhileReadingVerified = tickAtOpen === tickAfterWait;
      if (!metrics.pausedWhileReadingVerified) {
        metrics.anomalies.push(`Sim advanced from tick ${tickAtOpen} to ${tickAfterWait} while Wikipedia modal was open!`);
      }

      // Submit empty/wrong answers first to verify section highlight
      await page.click('#btn-submit-quiz');
      await sleep(100);
      const highlightedCount = await page.locator('.wiki-section-card.highlighted').count();
      metrics.wrongAnswerHighlightWorked = highlightedCount > 0;
      if (!metrics.wrongAnswerHighlightWorked) {
        metrics.anomalies.push('Wrong quiz submission did not highlight missed section anchor card.');
      }
      await page.click('#btn-close-reader');
      await sleep(120);
    }

    // 6. Toggle built-in DOM PlayerBot (#btn-toggle-simbot) to play cleanly through controls
    await page.click('#btn-toggle-simbot');
    const fpsSamples = [];
    const pollSteps = Math.max(4, Math.floor(botDurationMs / 800));
    for (let s = 0; s < pollSteps; s++) {
      await sleep(800);
      const t = await page.evaluate(() => window.__WIKITREE_TELEMETRY__);
      if (t?.fps) fpsSamples.push(t.fps);
    }
    // Close reader before stopping bot so modal top-layer doesn't intercept HUD click
    if (await page.locator('#reader-dialog[open]').count()) {
      await page.click('#btn-close-reader');
      await sleep(80);
    }
    const botActive = await page.locator('#btn-toggle-simbot.active').count();
    if (botActive > 0) {
      await page.click('#btn-toggle-simbot');
    }
    if (await page.locator('#reader-dialog[open]').count()) {
      await page.click('#btn-close-reader');
    }

    await sleep(200);
    const finalSummary = await page.evaluate(() => {
      const tel = window.__WIKITREE_TELEMETRY__;
      const bot = window.__WIKITREE_BOT__;
      const counter = document.getElementById('unlocked-counter')?.textContent ?? '0 / 71';
      const eraBadge = document.getElementById('hud-era-badge')?.textContent ?? '';
      const yearReadout = document.getElementById('hud-year')?.textContent ?? '';
      return { tel, botLogs: bot?.logs ?? [], botAnomalies: bot?.anomalies ?? [], counter, eraBadge, yearReadout };
    });

    const unlockedNum = Number((finalSummary.counter.split('/')[0] || '0').trim()) || 0;
    metrics.unlockedNodesCount = unlockedNum;
    metrics.finalEra = finalSummary.eraBadge;
    metrics.finalYear = finalSummary.yearReadout;
    metrics.avgFps = fpsSamples.length ? Math.round(fpsSamples.reduce((a, b) => a + b, 0) / fpsSamples.length) : (finalSummary.tel?.fps ?? 0);
    metrics.p95FrameMs = finalSummary.tel?.p95FrameMs ?? 0;
    metrics.maxFrameMs = finalSummary.tel?.maxFrameMs ?? 0;
    metrics.tilesRenderedLastFrame = finalSummary.tel?.tilesRenderedLastFrame ?? 0;
    metrics.workerTickMs = finalSummary.tel?.workerTickMs ?? 0;
    metrics.botActionsCount = finalSummary.botLogs.length;
    metrics.botAnomalies = finalSummary.botAnomalies;

    const passLog = finalSummary.botLogs.find(l => l.action === 'quiz_pass');
    if (passLog) {
      const m = passLog.detail.match(/\((\d+)ms\)/);
      if (m) metrics.quizSubmitLatencyMs = Number(m[1]);
    }
    const openLog = finalSummary.botLogs.find(l => l.action === 'open_reader');
    if (openLog && metrics.modalOpenLatencyMs === null) {
      const m = openLog.detail.match(/in (\d+)ms/);
      if (m) metrics.modalOpenLatencyMs = Number(m[1]);
    }

    if (unlockedNum < 2) {
      metrics.anomalies.push(`Bot only unlocked ${unlockedNum} nodes during ${botDurationMs}ms trial.`);
    }
    if (metrics.p95FrameMs > 16.6) {
      metrics.anomalies.push(`Canvas p95 frame time (${metrics.p95FrameMs}ms) exceeded 16.6ms (60 FPS) budget.`);
    }
    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      metrics.anomalies.push(`Runtime console/page errors observed: ${consoleErrors.length + pageErrors.length}`);
    }
  } finally {
    page.off('console', onConsole);
    page.off('response', onResponse);
    page.off('pageerror', onPageErr);
  }

  return metrics;
}

async function main() {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  const server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let browser;
  try {
    await waitForServer(PREVIEW_URL, 15000);
    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu-sandbox'],
    });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(PREVIEW_URL, { waitUntil: 'domcontentloaded' });

    const trials = [
      {
        archetypeId: 'river_floodplain_cradle',
        seed: 202604,
        checkScrollAndAtlas: true,
        botDurationMs: 14000,
        blockedExpectation: { nodeId: 'bronze_metallurgy', resourceHint: 'tin_ore' },
      },
      {
        archetypeId: 'clay_poor_highland_puna',
        seed: 202605,
        checkScrollAndAtlas: false,
        botDurationMs: 11000,
        blockedExpectation: { nodeId: 'pottery_ceramics', resourceHint: 'clay_beds' },
      },
      {
        archetypeId: 'timber_poor_arid_piedmont',
        seed: 202606,
        checkScrollAndAtlas: false,
        botDurationMs: 11000,
        blockedExpectation: { nodeId: 'polished_stone_woodworking', resourceHint: 'timber_forest' },
      },
      {
        archetypeId: 'tin_scarce_tropical_iron_forest',
        seed: 202607,
        checkScrollAndAtlas: false,
        botDurationMs: 11000,
        blockedExpectation: { nodeId: 'bronze_metallurgy', resourceHint: 'tin_ore' },
      },
    ];

    const results = [];
    for (const t of trials) {
      const r = await runSingleTrial(page, t);
      results.push(r);
      console.log(
        `Trial ${r.archetypeId}: unlocked=${r.unlockedNodesCount}, ${r.finalEra}, FPS=${r.avgFps}, p95=${r.p95FrameMs}ms, worker=${r.workerTickMs}ms, anomalies=${r.anomalies.length}`
      );
    }

    const report = {
      timestamp: new Date().toISOString(),
      chromeExecutable: CHROME_PATH,
      viewport: { width: 1440, height: 900 },
      trials: results,
    };

    // Preserve first baseline run if already exists as baseline_before
    if (fs.existsSync(OUT_PATH)) {
      const prev = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
      if (!prev.baseline_before) {
        report.baseline_before = prev.trials;
      } else {
        report.baseline_before = prev.baseline_before;
      }
    }

    fs.writeFileSync(OUT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
    console.log(`Saved UI trial results to ${OUT_PATH}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
