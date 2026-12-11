// Swimming, with no server: the page loads alone, and the body does what the keys ask. Each check drives the real physics in
// fixed steps through __dbg.swim, so the results do not depend on how fast this machine draws.
const { launch, open, checker } = require('./browser.cjs');

(async () => {
  const { check, finish } = checker();
  const browser = await launch();
  const { page, errs } = await open(browser);
  const swim = (seconds, drive, from) => page.evaluate(([s, d, f]) => window.__dbg.swim(s, d, f), [seconds, drive, from]);
  const SURF = await page.evaluate(() => window.__dbg.SURF), EDGE = await page.evaluate(() => window.__dbg.EDGE);
  let r;

  console.log('--- loading');
  check('the page is ready, alone', await page.evaluate(() => document.body.dataset.ready === '1'));
  check('and the log on the black screen goes', await page.waitForFunction(() => getComputedStyle(document.getElementById('boot')).visibility === 'hidden', null, { timeout: 5000 }).then(() => true, () => false));
  check('it starts under water', (await page.evaluate(() => window.__dbg.at())).where === 'under');
  check('with no server it says nothing about other people', await page.evaluate(() => document.getElementById('here').textContent === '' && document.body.dataset.net !== 'watch' && document.body.dataset.net !== 'on'));

  console.log('--- forward, back and turning');
  r = await swim(4, { forward: 1 }, { at: [-40, 6, 40], yaw: 0, pitch: 0 });
  check('forward goes the way one looks: north, level', r.at[2] < 40 - 11 && Math.abs(r.at[0] + 40) < 0.1 && Math.abs(r.at[1] - 6) < 0.1, r);
  r = await swim(4, { forward: 1, hurry: true }, { at: [-40, 6, 40], yaw: 0, pitch: 0 });
  check('hurrying is about twice as fast', r.at[2] < 40 - 24, r);
  r = await swim(4, { forward: -1 }, { at: [-40, 6, 40], yaw: 0, pitch: 0 });
  check('back is slower, and the other way', r.at[2] > 40 + 5 && r.at[2] < 40 + 8, r);
  r = await swim(2, { turn: 1 }, { at: [-40, 6, 40], yaw: 0, pitch: 0 });
  check('turning left turns left, without moving', r.yaw > 150 && Math.hypot(r.at[0] + 40, r.at[2] - 40) < 0.05, r);
  r = await swim(3, { forward: 1 }, { at: [-40, 6, 40], yaw: 90, pitch: 0 });
  check('facing west, forward goes west', r.at[0] < -40 - 7 && Math.abs(r.at[2] - 40) < 0.1, r);
  r = await swim(2, { forward: 1 }, { at: [-40, 8, 40], yaw: 0, pitch: -60 });
  check('looking down, forward dives', r.at[1] < 8 - 3.5, r);

  console.log('--- the seabed, the stones and the edge');
  r = await swim(6, { forward: 1 }, { at: [-40, 5, 40], yaw: 0, pitch: -80 });
  const bed = await page.evaluate(([x, z]) => window.__dbg.seabedHeight(x, z), [r.at[0], r.at[2]]);
  check('a swimmer cannot go into the seabed', Math.abs(r.at[1] - (bed + 0.5)) < 0.05, { r, bed });
  r = await swim(6, { forward: 1 }, { at: [0, 4, 26], yaw: 0, pitch: 0 });
  check('nor through a column: swum straight at one, they slide round it', Math.hypot(r.at[0], r.at[2] - 11.5) > 1.1, r);
  r = await swim(5, { forward: 1 }, { at: [24, 2.5, -8], yaw: 0, pitch: 0 });
  check('but through the doorway in the tower, and stopped by its far wall', r.at[2] < -21 && r.at[2] > -25.3 && Math.abs(r.at[0] - 24) < 0.9, r);
  r = await swim(5, { forward: 1 }, { at: [24, 6, -8], yaw: 0, pitch: 0 });
  check('above the doorway, its lintel stops them', r.at[2] > -17.4, r);
  r = await swim(6, { forward: 1 }, { at: [14, 6, -22], yaw: -90, pitch: 0 });
  check('a wall of the tower stops them', r.at[0] < 24 - 4.2 - 0.45, r);
  r = await swim(30, { forward: 1, hurry: true }, { at: [60, 6, 0], yaw: -90, pitch: 0 });
  check('past the city there is no going further out', Math.abs(Math.hypot(r.at[0], r.at[2]) - EDGE) < 0.01, r);

  console.log('--- the surface');
  r = await swim(8, { forward: 1 }, { at: [-40, 12, 40], yaw: 0, pitch: 25 });
  check('coming up gently, they float with their eyes just out', r.afloat && r.where === 'over' && Math.abs(r.at[1] - (SURF + 0.22)) < 0.03 && r.top < SURF + 0.4, r);
  const afloat = { at: r.at, yaw: 0, pitch: 0 };
  r = await page.evaluate(() => { const d = window.__dbg; d.P.afloat = true; return d.swim(4, { forward: 1 }); });
  check('afloat, forward swims along the surface', r.afloat && r.at[2] < afloat.at[2] - 10 && Math.abs(r.at[1] - (SURF + 0.22)) < 0.03, r);
  r = await page.evaluate(() => { const d = window.__dbg; d.P.pitch = -0.6; return d.swim(2, { forward: 1 }); });
  check('looking down and pushing forward dives again', !r.afloat && r.at[1] < SURF - 2, r);
  r = await swim(2.2, { forward: 1, hurry: true }, { at: [-40, 6, 40], yaw: 0, pitch: 70 });
  check('coming up fast, they leap clear of the water', r.top > SURF + 1.2, r);
  r = await swim(6, { forward: 1, hurry: true }, { at: [-40, 6, 40], yaw: 0, pitch: 70 });
  check('and what goes up comes down: nobody flies', r.top < SURF + 4 && r.at[1] < SURF + 0.5, r);
  r = await swim(5, {}, { at: [-40, SURF + 3, 40], yaw: 0, pitch: 0 });
  check('dropped from the air with no keys held, they end in the water', r.at[1] < SURF, r);

  console.log('--- the page');
  check('the hint is for a keyboard here', /W and S/.test(await page.textContent('#hint')));
  check('no errors or warnings', errs.length === 0, errs);

  const phone = await open(browser, { w: 390, h: 780, touch: true, live: true });
  check('on a phone the hint is for thumbs', /thumb/.test(await phone.page.textContent('#hint')));
  check('phone: a drag on the view is refused to the browser', await phone.page.evaluate(() => ['touchstart', 'touchmove'].every((type) => {
    const e = new TouchEvent(type, { cancelable: true, bubbles: true }); document.getElementById('view').dispatchEvent(e); return e.defaultPrevented;
  })));
  const before = await phone.page.evaluate(() => window.__dbg.at());
  await phone.page.evaluate(() => {                      // a left thumb pushed up and held
    const view = document.getElementById('view'), ev = (type, x, y) => view.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
    ev('pointerdown', 80, 600); ev('pointermove', 80, 560);
  });
  await phone.page.waitForFunction((z) => window.__dbg.P.z < z - 1.5, before.at[2], { timeout: 60000 });
  check('phone: pushing the stick up swims forward', true);
  check('phone: and the stick shows under the thumb', await phone.page.evaluate(() => document.getElementById('joy').classList.contains('on')));
  check('phone: no errors or warnings', phone.errs.length === 0, phone.errs);

  await browser.close();
  finish();
})();
