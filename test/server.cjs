// The page against wwwad-core's real server, started by core's own test helper: the page comes from the server, connects as a
// watcher, and is told when someone joins in. This is the check that the dependency on core works end to end.
const path = require('path');
const { startServer } = require('wwwad-core/test/server.cjs');
const { wwwadConnect } = require('wwwad-core/client/wwwad.js');
const { REPO, FLAG, launch, serveLibrary, watch, checker } = require('./browser.cjs');

(async () => {
  const { check, finish } = checker();
  const server = await startServer({ place: path.join(REPO, 'place.json'), page: path.join(REPO, 'dist', 'index.html'), quiet: true });
  const browser = await launch();
  const page = await (await browser.newContext({ viewport: { width: 1000, height: 640 } })).newPage(), errs = [];
  watch(page, errs);
  await page.addInitScript(([flag]) => { window[flag] = {}; }, [FLAG]);
  await serveLibrary(page);
  await page.goto(server.http);
  await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  const until = (js) => page.waitForFunction(js, null, { timeout: 20000 }).then(() => true, () => false);
  const here = () => page.textContent('#here');

  check('the page comes from the server and is ready', true);
  check('it connects, as a watcher', await until('document.body.dataset.net === "watch"'), await page.evaluate(() => document.body.dataset.net));
  check('and says nobody else is here', (await here()) === 'Nobody else is here.', await here());

  // Someone signed in joins in, from Node, at the place's arrival point.
  const other = wwwadConnect({ url: server.ws, headers: { Cookie: await server.cookieFor('ada@example.com') } });
  const errors = []; other.on('error', (e) => errors.push(e.code));
  other.enter({ name: 'Ada', colour: '#ff2e88' }, { p: [0, 6, 30], yaw: 0 });
  check('when someone joins in, the page is told', await until('document.getElementById("here").textContent === "One other is here."'), await here());
  check('a watcher is not told who: the page holds a disguise, not her name', await page.evaluate(() => [...window.__dbg.net.people.values()].every((p) => /^Denizen \d+$/.test(p.appearance.name))));
  other.move([0, 14, 30], 0);                            // straight up toward the surface, as no walker could go
  check('she can move in three dimensions: the server passes a climb on', await until('[...window.__dbg.net.people.values()][0].p[1] === 14'), await page.evaluate(() => [...window.__dbg.net.people.values()].map((p) => p.p)));
  check('and refuses her nothing', errors.length === 0, errors);
  other.close();
  check('when she goes, the page is told', await until('document.getElementById("here").textContent === "Nobody else is here."'), await here());
  check('no errors or warnings', errs.length === 0, errs);

  await browser.close(); await server.stop();
  finish();
})();
