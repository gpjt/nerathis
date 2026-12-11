// Take pictures of the scene, to be looked at: the tests check behaviour, not appearance.
//   node test/shot.cjs                 every view listed below, into shots/
//   node test/shot.cjs '<json>'        one view: { out, w, h, touch, ...what __dbg.view takes }
const path = require('path');
const { SHOTS, launch, open } = require('./browser.cjs');

const VIEWS = [
  { out: 'start.jpg', at: [0, 6, 30], yaw: 0, pitch: 0, t: 3 },
  { out: 'round.jpg', at: [-9, 5, 17], yaw: -30, pitch: 4, t: 7 },
  { out: 'up.jpg', at: [0, 4, 6], yaw: 0, pitch: 70, t: 5 },
  { out: 'tower_below.jpg', at: [20, 5, -6], yaw: -14, pitch: 22, t: 9 },
  { out: 'seabed.jpg', at: [-30, 2.2, 34], yaw: 60, pitch: -12, t: 4 },
  { out: 'afloat.jpg', at: [6, 16.22, 12], yaw: -28, pitch: -2, t: 6 },
  { out: 'above.jpg', pos: [-10, 24, 40], look: [22, 17, -22], t: 6 },
  { out: 'edge.jpg', at: [70, 6, 60], yaw: -130, pitch: -8, t: 2 },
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
