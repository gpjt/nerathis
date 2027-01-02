// The page against wwwad-core's real server, started by core's own test helper, with someone else there. The page comes from
// the server; its visitor watches, signs in (against core's stand-in for Google), joins in, sees and hears another denizen,
// and is seen and heard. The other denizen is a client in Node, since one software-drawn browser is slow enough.
const path = require('path');
const { startServer, asUser } = require('wwwad-core/test/server.cjs');
const { wwwadConnect } = require('wwwad-core/client/wwwad.js');
const { site, launch, serveLibrary, watch, checker } = require('wwwad-core/test/tools/browser.cjs');

const SITE = site(), SHOTS = SITE.shots, FLAG = SITE.flag;

(async () => {
  const { check, finish } = checker();
  const server = await startServer({ place: SITE.place, page: SITE.page, quiet: true });
  const browser = await launch();
  const context = await browser.newContext({ viewport: { width: 1000, height: 640 } });
  await asUser(context, 'ada@example.com');
  const page = await context.newPage(), errs = [];
  watch(page, errs);
  await page.addInitScript(([flag]) => { window[flag] = {}; }, [FLAG]);
  await serveLibrary(page);
  const load = async (url) => { await page.goto(url); await page.waitForFunction('window.__ready === true', null, { timeout: 120000 }); };
  const until = (js, arg) => page.waitForFunction(js, arg, { timeout: 30000 }).then(() => true, () => false);
  const lines = () => page.evaluate(() => [...document.querySelectorAll('#chat .wwwad-line')].map((l) => l.textContent));
  const others = () => page.evaluate(() => window.__dbg.visitors());
  const tags = () => page.evaluate(() => [...document.querySelectorAll('#labels .wwwad-tag .wwwad-name')].map((l) => l.textContent));

  console.log('--- watching');
  await load(server.http);
  check('the page comes from the server and connects as a watcher', await until('document.body.dataset.net === "watch"'), await page.evaluate(() => document.body.dataset.net));
  check('not signed in: the button offers to sign in', await until(() => { const b = document.querySelector('#chat .wwwad-join'); return b && !b.hidden && b.textContent === 'Sign in with Google'; }));

  // Another denizen, from Node: she arrives a little ahead of where the page's visitor starts.
  const ben = wwwadConnect({ url: server.ws, headers: { Cookie: await server.cookieFor('ben@example.com') } });
  const heard = [], seen = new Map(), benErrors = [];
  ben.on('error', (e) => benErrors.push(e.code)); ben.on('say', (s) => heard.push(s.text));
  ben.on('join', (p) => seen.set(p.id, p)); ben.on('leave', (p) => seen.delete(p.id));
  ben.enter({ name: '<b>Ben</b>', colour: '#ffb02e' }, { p: [0.5, 6, 24], yaw: 180 });
  check('a watcher sees a dolphin arrive', await until('window.__dbg.net.drawn === 1'), await others());
  check('named as the server names people to a watcher, not by his name', /^Denizen \d+$/.test((await tags())[0] || ''), await tags());

  console.log('--- signing in and joining in');
  const back = page.waitForResponse((r) => r.url().includes('/auth/google/callback'), { timeout: 30000 });
  await page.click('#chat .wwwad-join'); await back;
  await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  check('back from signing in, the panel that asks for a name is open, with her first name offered', (await until('!document.getElementById("who").hidden')) && (await page.inputValue('#name')) === 'Ada', await page.inputValue('#name'));
  await page.fill('#name', 'Ada'); await page.click('#swatches button:nth-child(2)'); await page.press('#name', 'Enter');
  check('she is a denizen', await until('document.body.dataset.net === "on"'));
  check('the other denizen sees her arrive, where she is in the water: the middle of her body, well off the seabed', await (async () => { for (let i = 0; i < 100 && ![...seen.values()].some((p) => p.appearance.name === 'Ada'); i++) await new Promise((r) => setTimeout(r, 100)); const a = [...seen.values()].find((p) => p.appearance.name === 'Ada'); return !!a && a.p[1] > 4 && a.appearance.colour === '#ff2e88'; })(), [...seen.values()]);
  check('and now she is shown him as he is: his name is text, markup and all', (await until(() => [...document.querySelectorAll('#labels .wwwad-name')].some((l) => l.textContent === '<b>Ben</b>'))) && (await page.evaluate(() => document.querySelectorAll('#labels b, #chat b').length === 0)), await tags());
  check('his colour is known to the page, for his eyes', (await others())[0].colour === '#ffb02e', await others());

  console.log('--- moving in three dimensions');
  for (let y = 6; y <= 12; y += 0.5) { ben.move([0.5, y, 24], 180); await new Promise((r) => setTimeout(r, 110)); }       // he rises six metres, as nobody on foot could
  check('he rises, and the page follows him up', await until('window.__dbg.visitors()[0].at[1] > 11.5'), await others());
  check('the server refused him nothing', benErrors.length === 0, benErrors);
  await page.evaluate(() => window.__dbg.view({ at: [0, 9, 30], yaw: 0, pitch: 12 }));
  await page.screenshot({ path: path.join(SHOTS, 'presence.jpg'), type: 'jpeg', quality: 88 });
  check('his name is over him on the page', (await others())[0].shown, await others());
  ben.move([0.5, 12, 24], 180, 70);                         // he stays where he is and looks up
  check('he looks up without moving, and his dolphin points up', await until('window.__dbg.visitors()[0].tilt > 1.1'), await others());
  await page.evaluate(() => window.__dbg.view({ at: [0, 9, 30], yaw: 0, pitch: -50 }));
  await page.evaluate(() => new Promise((r) => setTimeout(r, 400)));
  check('and he is told which way she looks, down as well as round', [...seen.values()].some((p) => p.appearance.name === 'Ada' && p.pitch < -40), [...seen.values()]);
  await page.evaluate(() => window.__dbg.view({ at: [0, 9, 30], yaw: 0, pitch: 0 }));
  check('from outside he is drawn', await until('!window.__dbg.visitors()[0].hidden'), await others());
  for (let i = 1; i <= 12; i++) { ben.move([0.5 - i * 0.04, 12 - i * 0.25, 24 + i * 0.48], 180, 0); await new Promise((r) => setTimeout(r, 110)); }       // he swims to where she is
  check('with her eye inside his body, he is not drawn', await until('window.__dbg.visitors()[0].hidden'), await others());
  // His dolphin's eyes are where he is, and its body lies behind them (until 2 January 2027 its middle was there, and each of these two went the other way).
  for (let i = 1; i <= 3; i++) { ben.move([0.02 - i * 0.007, 9, 29.76 - i * 0.32], 180, 0); await new Promise((r) => setTimeout(r, 110)); }       // he backs off to 1.2 m in front of her, still facing her
  check('facing her from 1.2 m, his nose is short of her eye, and he is drawn', await until('!window.__dbg.visitors()[0].hidden'), await others());
  for (let i = 1; i <= 8; i++) { ben.move([0, 9, 28.8 + i * 0.4], 180, 0); await new Promise((r) => setTimeout(r, 110)); }       // and swims on through her, to 2 m past
  check('2 m past her and facing away, his body is where she is, and he is not drawn', await until('window.__dbg.visitors()[0].hidden'), await others());
  for (let i = 1; i <= 5; i++) { ben.move([0, 9, 32 - i * 0.448], 180, 0); await new Promise((r) => setTimeout(r, 110)); }       // back to where he was
  check('the server refused him nothing on the way', benErrors.length === 0, benErrors);

  ben.move([0.02, 29, 29.76], 180, 0);                      // twenty metres straight up in one go
  check('a leap no swimmer could make is refused: here the server counts height (place.json)', await (async () => { for (let i = 0; i < 50 && !benErrors.includes('too_fast'); i++) await new Promise((r) => setTimeout(r, 100)); return benErrors.includes('too_fast'); })(), benErrors);
  ben.move([0.02, 9, 29.76], 180, 0);

  console.log('--- talking');
  ben.say('hello from the deep');
  check('what he says shows in the chat', await until(() => [...document.querySelectorAll('#chat .wwwad-line')].some((l) => l.textContent.includes('hello from the deep'))), await lines());
  await page.focus('#view'); await page.keyboard.press('Enter');
  check('Enter opens the chat box', await until('window.__dbg.net.chat.isOpen'));
  await page.keyboard.type('swsw hello Ben'); await page.keyboard.press('Enter');       // the letters w and s would swim, were they not typed into the box
  check('and what she types is heard, without moving her', (await (async () => { for (let i = 0; i < 100 && !heard.includes('swsw hello Ben'); i++) await new Promise((r) => setTimeout(r, 100)); return heard.includes('swsw hello Ben'); })()) && (await page.evaluate(() => window.__dbg.input.keys.size === 0)), heard);

  console.log('--- coming back');
  await page.reload(); await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  check('reloading, still signed in and known here, she is a denizen again without being asked', (await until('document.body.dataset.net === "on"')) && (await page.evaluate(() => document.getElementById('who').hidden)));
  ben.close();
  check('when he goes, the page is told', await until('window.__dbg.net.visitors.size === 0 && window.__dbg.net.drawn === 0'), await others());
  check('no errors or warnings', errs.length === 0, errs);

  await browser.close(); await server.stop();
  finish();
})();
