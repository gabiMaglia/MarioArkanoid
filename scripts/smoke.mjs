/* eslint-disable no-console -- es un script de CLI: la salida por consola es su resultado */
/* global console, process, URL, setTimeout, window, document -- window/document corren dentro de page.evaluate */
// Prueba de humo: sirve dist/ bajo /arkanoid/ (como GitHub Pages) y lo carga en Chromium.
// Usa playwright-core (solo la libreria): no hace falta el runner de @playwright/test.
// Requiere `npm run build` previo y un Chromium instalado (`npx playwright-core install chromium`).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const DIST = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
const PREFIX = '/arkanoid/';
const SETTLE_MS = 5000;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2',
};

const VIEWPORTS = [
  { name: 'desktop 1280x800', viewport: { width: 1280, height: 800 } },
  { name: 'mobile 844x390 touch', viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
];

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (!path.startsWith(PREFIX)) { res.writeHead(404).end(); return; }
      let file = normalize(join(DIST, path.slice(PREFIX.length) || 'index.html'));
      if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
      if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runViewport(browser, base, vp) {
  const problems = [];
  const notes = [];
  const ctx = await browser.newContext({ viewport: vp.viewport, hasTouch: vp.hasTouch, isMobile: vp.isMobile });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console.error: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });

  await page.goto(`${base}${PREFIX}?debug=1`, { waitUntil: 'load' });
  await page.waitForSelector('canvas', { timeout: 15000 });

  const hasGame = await page.evaluate(() => Boolean(window.__game)).catch(() => false);
  if (hasGame) {
    const sceneKeys = () => page.evaluate(() => window.__game.scene.getScenes(true).map((s) => s.scene.key));
    // Preload puede tardar: esperamos a que alguna escena Menu quede activa.
    await page.waitForFunction(
      () => window.__game.scene.getScenes(true).some((s) => /menu/i.test(s.scene.key)),
      null, { timeout: 15000 },
    ).catch(() => problems.push('menu: ninguna escena Menu activa en 15 s'));
    notes.push(`escenas tras carga: ${(await sceneKeys()).join(',')}`);

    const started = await page.evaluate(() => {
      const menu = window.__game.scene.getScenes(true).find((s) => /menu/i.test(s.scene.key));
      if (menu && typeof menu.launchGame === 'function') { menu.launchGame(); return true; }
      return false;
    });
    if (!started) problems.push('menu: la escena Menu no expone launchGame()');
    await sleep(SETTLE_MS);
    const after = await sceneKeys();
    notes.push(`escenas tras Start: ${after.join(',')}`);
    if (started && after.every((k) => /menu|boot|preload/i.test(k))) problems.push('Start Game no cambio de escena');
  } else {
    notes.push('window.__game ausente: solo carga sin errores');
    await sleep(SETTLE_MS);
  }

  const canvasBox = await page.evaluate(() => {
    const r = document.querySelector('canvas').getBoundingClientRect();
    return { w: r.width, h: r.height };
  });
  if (canvasBox.w < 1 || canvasBox.h < 1) problems.push('canvas sin tamano visible');

  const scroll = await page.evaluate(() => ({
    sh: document.documentElement.scrollHeight, ih: window.innerHeight,
    sw: document.documentElement.scrollWidth, iw: window.innerWidth,
  }));
  if (scroll.sh > scroll.ih) problems.push(`scroll vertical: scrollHeight ${scroll.sh} > innerHeight ${scroll.ih}`);
  if (scroll.sw > scroll.iw) problems.push(`scroll horizontal: scrollWidth ${scroll.sw} > innerWidth ${scroll.iw}`);

  await ctx.close();
  return { name: vp.name, problems, notes };
}

const server = await startServer();
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
let failed = false;
try {
  browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    const r = await runViewport(browser, base, vp);
    console.log(`${r.problems.length ? 'FAIL' : 'OK  '} ${r.name}`);
    for (const n of r.notes) console.log(`     ${n}`);
    for (const p of r.problems) console.log(`     ! ${p}`);
    if (r.problems.length) failed = true;
  }
} catch (e) {
  console.error(`smoke: error inesperado: ${e.message}`);
  failed = true;
} finally {
  await browser?.close();
  server.close();
}
process.exit(failed ? 1 : 0);
