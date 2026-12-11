// Take pictures of the scene, to be looked at: the tests check behaviour, not appearance.
//   node test/shot.cjs                 every view listed below, into shots/
//   node test/shot.cjs '<json>'        one view: { out, w, h, touch, ...what __dbg.view takes }
const path = require('path');
const { SHOTS, launch, open } = require('./browser.cjs');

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
    const { page, errs, ctx } = await open(browser, { w: v.w, h: v.h, touch: v.touch });
    await page.addStyleTag({ content: '#boot { display: none !important; } #view { opacity: 1 !important; transition: none !important; }' });      // the picture is of the scene, not of it fading in
    const info = await page.evaluate((s) => window.__dbg.view(Object.assign({ ui: 0 }, s)), v);
    await page.screenshot({ path: path.join(SHOTS, v.out || 'shot.jpg'), type: 'jpeg', quality: 88 });
    console.log(v.out || 'shot.jpg', JSON.stringify(info), errs.length ? errs : '');
    if (errs.length) failed = true;
    await ctx.close();
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
