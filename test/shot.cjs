// Take pictures of the scene, to be looked at: the tests check behaviour, not appearance.
//   node test/shot.cjs                 every view listed below, into shots/
//   node test/shot.cjs '<json>'        one view: { out, w, h, touch, ...what __dbg.view takes }
const path = require('path');
const { site, launch, open } = require('wwwad-core/test/tools/browser.cjs');

const SITE = site(), SHOTS = SITE.shots;

const VIEWS = [
  { out: 'start.jpg', at: [0, 6, 30], yaw: 0, pitch: 0, t: 3 },
  { out: 'round.jpg', at: [-9, 5, 17], yaw: -30, pitch: 4, t: 7 },
  { out: 'temple.jpg', at: [6, 6, -16], yaw: 8, pitch: 6, t: 9 },
  { out: 'temple_inside.jpg', at: [0, 5, -46.5], yaw: 0, pitch: 18, t: 5 },
  { out: 'theatre.jpg', at: [-33, 9, 8], yaw: 82, pitch: -16, t: 4 },
  { out: 'houses.jpg', at: [14, 9, 12], yaw: -128, pitch: -18, t: 6 },
  { out: 'arches.jpg', at: [-24, 6, -22], yaw: 66, pitch: 8, t: 2 },
  { out: 'light.jpg', at: [36, 5, -18], yaw: -20, pitch: 22, t: 8 },
  { out: 'light_inside.jpg', at: [44, 4, -38], yaw: 0, pitch: 80, t: 8 },
  { out: 'well.jpg', at: [-30, 6, 54], yaw: 20, pitch: -28, t: 5 },
  { out: 'well_down.jpg', at: [-34, -9, 44], yaw: 0, pitch: 85, t: 5 },
  { out: 'dolphins.jpg', at: [0, 5, 24], yaw: 0, pitch: 2, t: 4, dolphins: [{ x: -2.2, y: 5.2, z: 19.5, yaw: -1.2, colour: '#ff2e88' }, { x: 1.6, y: 4.6, z: 20.5, yaw: 0.6, colour: '#3dff8e', speed: 3, pitch: 0.5 }, { x: 0.3, y: 6.4, z: 15, yaw: 2.6, colour: '#ffb02e', speed: 3, pitch: -0.6 }, { x: 6, y: 7, z: 8, yaw: 1.57, colour: '#2ee6ff' }, { x: -4.5, y: 7.6, z: 17, yaw: -1.57, colour: '#b06bff', speed: 3 }] },
  { out: 'dolphin_near.jpg', at: [0, 5, 24], yaw: 0, pitch: 0, t: 4, dolphins: [{ x: -0.5, y: 5.05, z: 21.6, yaw: -1.9, colour: '#ffb02e' }] },
  { out: 'dolphin_tail.jpg', at: [0, 5, 24], yaw: 0, pitch: 0, t: 4.6, dolphins: [{ x: 0.4, y: 5.1, z: 21.4, yaw: 1.3, colour: '#b06bff', speed: 4, ph: 1.37 }, { x: -1.2, y: 4.4, z: 20.6, yaw: 1.9, colour: '#2ee6ff', speed: 4, ph: 4.1 }] },
  { out: 'portal_palace.jpg', at: [0, 4.8, -52], yaw: 0, pitch: 0, t: 3, wait: 600 },
  { out: 'portal_palace_far.jpg', at: [0, 5, -40], yaw: 0, pitch: 0, t: 3, wait: 600 },
  { out: 'portal_street.jpg', at: [44, 15.6, -37], yaw: 0, pitch: 4, t: 3, wait: 600 },
  { out: 'portal_street_out.jpg', at: [44, 14, -52], yaw: 180, pitch: 10, t: 3, wait: 600 },
  { out: 'portal_moor.jpg', at: [-34, -8, 44], yaw: 0, pitch: -85, t: 3, wait: 600 },
  { out: 'portal_moor_top.jpg', at: [-34, 5, 45.5], yaw: 0, pitch: -75, t: 3, wait: 600 },
  { out: 'places.jpg', w: 390, h: 780, touch: true, ui: 1, at: [0, 6, 30], t: 3, places: true },
  { out: 'afloat.jpg', at: [30, 16.22, -22], yaw: -44, pitch: -2, t: 6 },
  { out: 'above.jpg', pos: [0, 60, 90], look: [0, 0, -10], t: 6 },
  { out: 'plan.jpg', pos: [0, 150, 1], look: [0, 0, 0], t: 6, drained: 1 },       // the sea taken away, north at the top
  { out: 'phone.jpg', w: 390, h: 780, touch: true, ui: 1, at: [0, 6, 30], yaw: 0, pitch: 0, t: 3 },
];

(async () => {
  const one = process.argv[2] ? [JSON.parse(process.argv[2])] : VIEWS;
  const browser = await launch();
  let failed = false;
  for (const v of one) {
    const { page, errs, ctx } = await open(browser, SITE, { w: v.w, h: v.h, touch: v.touch });
    await page.addStyleTag({ content: '#boot { display: none !important; } #view { opacity: 1 !important; transition: none !important; }' });      // the picture is of the scene, not of it fading in
    let info = await page.evaluate((s) => window.__dbg.view(Object.assign({ ui: 0 }, s)), v);
    if (v.wait) { await page.waitForTimeout(v.wait); info = await page.evaluate((s) => window.__dbg.view(Object.assign({ ui: 0 }, s)), v); }      // time for a portal's picture to load
    if (v.places) await page.click('#placesBtn');
    await page.screenshot({ path: path.join(SHOTS, v.out || 'shot.jpg'), type: 'jpeg', quality: 88 });
    console.log(v.out || 'shot.jpg', JSON.stringify(info), errs.length ? errs : '');
    if (errs.length) failed = true;
    await ctx.close();
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
