// Swimming, with no server: the page loads alone, and the body does what the keys ask. Each check drives the real physics in
// fixed steps through __dbg.swim, so the results do not depend on how fast this machine draws.
const { site, launch, open, checker } = require('wwwad-core/test/tools/browser.cjs');

const SITE = site();

(async () => {
  const { check, finish } = checker();
  const browser = await launch();
  const { page, errs } = await open(browser, SITE);
  const swim = (seconds, drive, from) => page.evaluate(([s, d, f]) => window.__dbg.swim(s, d, f), [seconds, drive, from]);
  const SURF = await page.evaluate(() => window.__dbg.SURF), EDGE = await page.evaluate(() => window.__dbg.EDGE);
  let r;

  console.log('--- loading');
  check('the page is ready, alone', await page.evaluate(() => document.body.dataset.ready === '1'));
  check('and the log on the black screen goes', await page.waitForFunction(() => getComputedStyle(document.getElementById('boot')).visibility === 'hidden', null, { timeout: 5000 }).then(() => true, () => false));
  check('it starts under water', (await page.evaluate(() => window.__dbg.at())).where === 'under');
  check('with no server there is no chat, no button to join in, and nobody', await page.evaluate(() => document.body.dataset.net !== 'watch' && document.body.dataset.net !== 'on' && getComputedStyle(document.getElementById('chat')).display === 'none' && window.__dbg.net.visitors.size === 0));
  check('the places in the page are the ones the server is told of', JSON.stringify(await page.evaluate(() => window.__dbg.PLACES.map((p) => ({ name: p[0], p: [p[1], p[2], p[3]], yaw: p[4] })))) === JSON.stringify(require('../place.json').arrivals));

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
  console.log('--- the Light: a hollow tower');
  r = await swim(6, { forward: 1 }, { at: [44, 2.5, -24], yaw: 0, pitch: 0 });
  check('through the doorway at its foot, and stopped by the far wall inside', r.at[2] < -38 && r.at[2] > -41 && Math.abs(r.at[0] - 44) < 0.9, r);
  r = await swim(5, { forward: 1 }, { at: [44, 8, -24], yaw: 0, pitch: 0 });
  check('above the doorway, the wall stops them', r.at[2] > -33.1 && r.at[2] < -32.5, r);
  r = await swim(6, { forward: 1 }, { at: [30, 6, -38], yaw: -90, pitch: 0 });
  check('a side wall stops them', r.at[0] < 39.05 && r.at[0] > 38.5, r);
  r = await swim(8, { forward: 1 }, { at: [46.5, 3, -38], yaw: 0, pitch: 40 });       // off to one side, where the wall has no opening at the waterline
  check('inside, they can rise to the surface and float there, still within its walls', r.afloat && Math.abs(r.at[0] - 44) < 3.3 && Math.abs(r.at[2] + 38) < 3.3, r);
  r = await swim(6, { forward: 1 }, { at: [44, SURF + 0.22, -38], yaw: 180, pitch: 0 });
  check('and swim out at the waterline through the opening', r.at[2] > -33, r);

  console.log('--- the Well: a shaft down through the seabed');
  r = await swim(6, { forward: 1 }, { at: [-34, 4, 44], yaw: 0, pitch: -85 });
  check('diving straight down over it goes far below the seabed', r.at[1] < -12 && Math.hypot(r.at[0] + 34, r.at[2] - 44) < 2.15, r);
  r = await swim(5, { forward: 1 }, { at: [-34, -8, 44], yaw: 0, pitch: 0 });
  check('down the shaft, its wall keeps them in, at the depth they were', Math.abs(r.at[1] + 8) < 0.05 && Math.hypot(r.at[0] + 34, r.at[2] - 44) < 2.15, r);
  r = await swim(6, { forward: 1 }, { at: [-34, 0.9, 56], yaw: 0, pitch: 0 });
  check('swum at along the court, the kerb round it lifts them over, not in', r.at[1] > 0.5, r);
  r = await swim(4, { forward: 1 }, { at: [-34, -16, 44], yaw: 0, pitch: -85 });
  check('the shaft has a bottom', Math.abs(r.at[1] - (-18 + 0.5)) < 0.05, r);

  console.log('--- the Theatre: tiers to ride up');
  r = await swim(8, { forward: 1 }, { at: [-46, 0.8, 4], yaw: 90, pitch: 0 });
  check('swum level into the tiers, they ride up them', r.at[1] > 5 && r.at[0] < -60, r);
  r = await swim(6, { forward: 1 }, { at: [-86, 1.5, 4], yaw: -90, pitch: 0 });
  check('from behind, the back of the theatre is a wall', r.at[0] < -70.9 && Math.abs(r.at[1] - 1.5) < 0.6, r);

  console.log('--- the Temple: a platform, a room, a hole in the roof');
  r = await swim(8, { forward: 1 }, { at: [0, 0.8, -24], yaw: 0, pitch: 0 });
  check('up the steps from the south, onto the platform', r.at[1] > 2.4 && r.at[2] < -36, r);
  r = await swim(6, { forward: 1 }, { at: [-20, 0.8, -52], yaw: -90, pitch: 0 });
  check('from the side, the platform is a wall', r.at[0] < -11.4, r);
  r = await swim(8, { forward: 1 }, { at: [0, 4, -38], yaw: 0, pitch: 0 });
  check('through the doorway into the room, and stopped by its back wall', r.at[2] < -55 && r.at[2] > -62.2, r);
  r = await swim(6, { forward: 1 }, { at: [0.5, 5, -54], yaw: 0, pitch: 88 });
  check('up out of the room through the hole in the roof', r.at[1] > 12.5, r);
  r = await swim(6, { forward: 1 }, { at: [-8, 5, -47], yaw: 0, pitch: 88 });
  check('but elsewhere the roof stops them', r.at[1] < 10.8, r);

  console.log('--- the Arches, the Houses and the edge');
  r = await swim(6, { forward: 1 }, { at: [-49, 5, -24], yaw: 0, pitch: 0 });
  check('through an arch between two piers', r.at[2] < -40 && Math.abs(r.at[0] + 49) < 0.3, r);
  r = await swim(6, { forward: 1 }, { at: [-46, 5, -24], yaw: 0, pitch: 0 });
  check('but not through a pier', r.at[2] > -33.5 || Math.abs(r.at[0] + 46) > 1.3, r);
  r = await swim(6, { forward: 1 }, { at: [25, 6, 8], yaw: 180, pitch: 0 });
  check('over the houses\' walls without touching them', r.at[2] > 26 && Math.abs(r.at[1] - 6) < 0.05, r);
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
  // The mouse: a drag looks around, and the view never takes hold of the pointer (the browser's pointer lock). Until 22 December 2026 a
  // plain click did, outside tests. The view is put back as it was for the checks below.
  const looking = await page.evaluate(() => ({ yaw: window.__dbg.P.yaw, pitch: window.__dbg.P.pitch }));
  await page.mouse.move(400, 300); await page.mouse.down(); await page.mouse.move(480, 310, { steps: 5 }); await page.mouse.up();
  check('a drag with the mouse looks around', await page.evaluate((b) => Math.abs(window.__dbg.P.yaw - b.yaw) > 0.1, looking));
  await page.mouse.click(450, 300); await page.waitForTimeout(500);
  check('and neither a drag nor a plain click takes hold of the mouse (pointer lock)', await page.evaluate(() => document.pointerLockElement === null));
  await page.evaluate((b) => { window.__dbg.P.yaw = b.yaw; window.__dbg.P.pitch = b.pitch; }, looking);
  // The arrow keys look, all four; W and S swim. (Up and down swam until 29 December 2026.)
  const asked = (code) => page.evaluate((c) => { const d = window.__dbg; d.input.keys.clear(); d.input.keys.add(c); const w = d.wanted(); d.input.keys.clear(); return [w.forward, w.turn, w.tilt]; }, code);
  const arrows = { up: await asked('ArrowUp'), down: await asked('ArrowDown'), left: await asked('ArrowLeft'), right: await asked('ArrowRight'), w: await asked('KeyW') };
  check('the arrow keys look, up and down and round, and do not swim; W swims', JSON.stringify(arrows) === JSON.stringify({ up: [0, 0, 1], down: [0, 0, -1], left: [0, 1, 0], right: [0, -1, 0], w: [1, 0, 0] }), arrows);
  r = await swim(0.5, { tilt: 1 }, { at: [-40, 6, 40], yaw: 0, pitch: 0 });
  const up = await page.evaluate(() => window.__dbg.P.pitch);
  await swim(10, { tilt: 1 }); const most = await page.evaluate(() => window.__dbg.P.pitch);
  await swim(10, { tilt: -1 }); const least = await page.evaluate(() => window.__dbg.P.pitch);
  check('held, the up arrow tips the view up, no further than a drag may, and the down arrow down', up > 0.4 && up < 0.8 && Math.abs(most - 1.45) < 0.01 && Math.abs(least + 1.45) < 0.01, [up, most, least]);
  await page.evaluate((b) => { window.__dbg.P.yaw = b.yaw; window.__dbg.P.pitch = b.pitch; }, looking);
  console.log('--- coming back to the page');
  await page.evaluate(() => { window.__dbg.input.keys.add('KeyW'); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
  check('a key held when the page was left is let go when the browser brings the page back', await page.evaluate(() => window.__dbg.input.keys.size === 0));

  console.log('--- places');
  // What link has been taken since last asked, forgetting it: under test a portal records its link and the page stays (the checks above went to the bottom of the Well).
  const taken = () => page.evaluate(() => { const d = window.__dbg, u = d.portalTaken || ''; d.portalTaken = null; d.portalWays.leaving = null; return u; });
  await taken();
  await page.evaluate(() => window.__dbg.view({ at: [0, 6, 30], ui: 1 }));
  check('the Places menu is shut until asked for', await page.evaluate(() => document.getElementById('places').hidden));
  await page.click('#placesBtn');
  const menu = await page.evaluate(() => ({ open: !document.getElementById('places').hidden, buttons: [...document.querySelectorAll('#places button')].map((b) => b.textContent), places: window.__dbg.PLACES.map((p) => p[0]) }));
  check('it lists the seven places, and not the three by the portals, which are places all the same', menu.open && menu.buttons.join('|') === menu.places.slice(0, 7).join('|') && menu.places.slice(7).join('|') === 'Interstice door|Palazzo door|Hainmoor door', menu);
  await page.click('#places button:nth-child(7)');
  r = await page.evaluate(() => window.__dbg.at());
  check('choosing one goes there and shuts the menu', Math.abs(r.at[0] + 34) < 0.01 && Math.abs(r.at[2] - 58) < 0.01 && (await page.evaluate(() => document.getElementById('places').hidden)), r);
  for (const [name, i] of [['Interstice door', 7], ['Palazzo door', 8], ['Hainmoor door', 9]]) {
    await page.evaluate((n) => window.__dbg.goTo(n), i);
    const before = await page.evaluate(() => window.__dbg.at()); r = await swim(0.5, {});
    check('arriving at the ' + name + ' leaves one in open water, not in a portal', Math.hypot(r.at[0] - before.at[0], r.at[2] - before.at[2]) < 0.2 && !(await page.evaluate(() => window.__dbg.portalTaken || window.__dbg.portalWays.leaving)), r);
    check('and with one\'s back to the portal, nothing says where it leads', await page.evaluate(() => !document.getElementById('door').classList.contains('on')));
  }

  console.log('--- portals');
  const sign = () => page.evaluate(() => (document.getElementById('door').classList.contains('on') ? document.getElementById('door').textContent : ''));
  r = await swim(0.2, {}, { at: [0, 4.5, -50], yaw: 0, pitch: 0 });
  check('in the temple\'s room, looking at the doorway, the page says where it leads', (await sign()) === 'To the Interstice · interstice.gpjt.dev', await sign());
  r = await swim(0.2, {}, { at: [0, 4.5, -50], yaw: 180, pitch: 0 });
  check('and says nothing when one turns away', (await sign()) === '', await sign());
  check('nothing is taken by looking', (await taken()) === '');
  r = await swim(5, { forward: 1 }, { at: [0, 4.5, -50], yaw: 0, pitch: 0 });
  check('swimming into the doorway takes the link to the Interstice', (await taken()) === 'https://interstice.gpjt.dev/#arrive=nerathis-door&from=nerathis.test', r);
  r = await swim(4, { forward: 1 }, { at: [3.6, 4.5, -50], yaw: 0, pitch: 0 });
  check('the wall beside the doorway is only a wall', (await taken()) === '' && r.at[2] > -62.2, r);
  r = await swim(3, { forward: 1 }, { at: [44, SURF - 0.6, -38], yaw: 0, pitch: 0 });
  check('inside the Light, swimming out of the northern opening takes the link to the palace', (await taken()) === 'https://palazzo.gpjt.dev/#arrive=nerathis-door&from=nerathis.test', r);
  r = await swim(3, { forward: 1 }, { at: [44, SURF - 0.6, -47], yaw: 180, pitch: 0 });
  check('and so does swimming into it from outside', (await taken()) === 'https://palazzo.gpjt.dev/#arrive=nerathis-door&from=nerathis.test', r);
  r = await swim(3, { forward: 1 }, { at: [44, SURF - 0.6, -38], yaw: 180, pitch: 0 });
  check('the southern opening is only an opening', (await taken()) === '' && r.at[2] > -34, r);
  r = await swim(0.2, {}, { at: [-34, 1, 44], yaw: 0, pitch: -80 });
  check('over the Well, looking down, the page says where it leads', (await sign()) === 'To Hainmoor · hainmoor.gpjt.dev', await sign());
  r = await swim(9, { forward: 1 }, { at: [-34, 6, 44], yaw: 0, pitch: -80 });
  check('swimming to the bottom of the Well takes the link to the moor', (await taken()) === 'https://hainmoor.gpjt.dev/#arrive=nerathis-gate&from=nerathis.test', r);

  check('no errors or warnings', errs.length === 0, errs);

  const phone = await open(browser, SITE, { w: 390, h: 780, touch: true, cfg: { manual: false } });       // this one runs its own frame loop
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
  // A touch may be numbered below zero: an iPhone's are large numbers, some of them negative. Two visitors' iPhones showed the
  // stick and did not swim (31 December 2026), since a number below zero was read as no thumb at all.
  const rest = await phone.page.evaluate(async () => {
    const view = document.getElementById('view'), ev = (type, id, x, y) => view.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
    ev('pointerup', 7, 80, 560);
    await new Promise((done) => setTimeout(done, 4000));                // the glide dies away
    const z = window.__dbg.P.z;
    ev('pointerdown', -1073741822, 80, 600); ev('pointermove', -1073741822, 80, 560);
    return z;
  });
  const swam = await phone.page.waitForFunction((z) => window.__dbg.P.z < z - 1.5, rest, { timeout: 15000 }).then(() => true, () => false);
  check('phone: a thumb whose number is below zero swims too', swam, await phone.page.evaluate(() => window.__dbg.P.z));
  check('phone: and a second thumb on the left does not take the stick from it', await phone.page.evaluate(() => {
    const view = document.getElementById('view'), joy = document.getElementById('joy'), was = joy.style.left;
    view.dispatchEvent(new PointerEvent('pointerdown', { pointerId: -5, pointerType: 'touch', clientX: 120, clientY: 500, bubbles: true, cancelable: true }));
    return joy.style.left === was;
  }));
  check('phone: no errors or warnings', phone.errs.length === 0, phone.errs);

  await browser.close();
  finish();
})();
