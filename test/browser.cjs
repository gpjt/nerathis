// What the browser tests have in common: a browser that can draw the scene without a graphics card, and a page fed its files
// without the network. Adapted from test/scenes.cjs in world-wide-wad, for a repository that holds one scene.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..');
const PAGE = path.join(REPO, 'dist', 'index.html'), SHOTS = path.join(REPO, 'shots');
const ORIGIN = 'https://nerathis.test/';
const THREE_DIR = path.resolve(path.dirname(require.resolve('three')), '..');
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.185.1/';
const FLAG = '__NERATHIS_TEST__';                     // the global the scene reads its test settings from

const GL = ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--disable-dev-shm-usage'];       // WebGL drawn in software
const launch = () => chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true, args: GL });
const three = (route, url) => route.fulfill({ path: path.join(THREE_DIR, url.slice(CDN.length)), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });

// Serve the built page as if from its own site, with no server behind it: three.js from node_modules, and nothing else.
async function serve(page) {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(CDN)) return three(route, url);
    if (url.startsWith(ORIGIN)) return route.fulfill({ path: PAGE, contentType: 'text/html; charset=utf-8' });
    return route.abort();
  });
}
// For a page that comes from a real server: only three.js is served from here.
async function serveLibrary(page) {
  await page.route('**/*', (route) => { const url = route.request().url(); return url.startsWith(CDN) ? three(route, url) : route.continue(); });
}
// A page with the scene loaded and waiting, its frame loop stopped so that a test steps it by hand. o: { w, h, touch, cfg, live }
async function open(browser, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 1280, height: o.h || 720 }, deviceScaleFactor: 1, hasTouch: !!o.touch, isMobile: !!o.touch });
  const page = await ctx.newPage(), errs = [];
  watch(page, errs);
  await page.addInitScript(([flag, cfg]) => { window[flag] = cfg; }, [FLAG, Object.assign({ manual: !o.live }, o.cfg)]);
  await serve(page);
  await page.goto(ORIGIN + 'index.html');
  await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  return { page, errs, ctx };
}
// Collect a page's errors and warnings into errs. A refused WebSocket is not one: with no server the page must carry on alone.
function watch(page, errs, label = '') {
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (!/GPU stall|ERR_FAILED|Failed to load resource|WebSocket connection to/.test(t)) errs.push(label + m.type() + ': ' + t); } });
  page.on('pageerror', (e) => errs.push(label + 'pageerror: ' + e.message));
}
// check(name, ok, detail) prints a line; finish() prints the verdict and exits with 1 if anything failed.
function checker() {
  const fails = [];
  const check = (name, ok, detail) => { console.log(ok ? '  ok  ' : '  FAIL', name, ok ? '' : JSON.stringify(detail === undefined ? '' : detail)); if (!ok) fails.push(name); };
  const finish = () => { console.log(fails.length ? fails.length + ' check(s) FAILED: ' + fails.join('; ') : 'all checks passed'); process.exit(fails.length ? 1 : 0); };
  return { check, fails, finish };
}
fs.mkdirSync(SHOTS, { recursive: true });
module.exports = { REPO, PAGE, SHOTS, ORIGIN, FLAG, launch, serve, serveLibrary, open, watch, checker };
