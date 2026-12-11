// ===========================================================================
// Start-up, the frame loop and the hooks the tests use.
// ===========================================================================

let lastT = 0, clock = 0, fpsEMA = 16.7, mode = 'swim';       // mode 'free' is a camera placed by a test, with nobody swimming
const tune = { on: true, t: -4, ceil: Infinity, ceilT: 0, lastDrop: 0, noGain: 0 };
function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect >= 1.2 ? 64 : clamp(2 * Math.atan(Math.tan(29 * RAD) / camera.aspect) / RAD, 62, 86);   // keep the width of view on a tall phone
  camera.updateProjectionMatrix();
}
function update(dt) {
  clock += dt;
  if (mode === 'swim') swimStep(dt);
  for (const fn of animated) fn(clock, dt);
  waterFrame(clock);
}
function frame_(t) {
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0.016); lastT = t;
  update(dt);
  renderer.render(scene, camera);
  // Trade resolution for smoothness on slower GPUs, and take it back when there is headroom. (As on the walking sites.)
  fpsEMA += (dt * 1000 - fpsEMA) * 0.05;
  if (tune.on) {
    tune.t += dt; tune.ceilT += dt;
    if (tune.t > 1.5) {
      tune.t = 0;
      const max = Math.min(window.devicePixelRatio || 1, Q.maxPixelRatio), min = Math.min(max, 0.85);
      if (tune.ceilT > 30) { tune.ceil *= 1.12; tune.ceilT = 0; }
      let next = pixelRatio;
      if (fpsEMA > 25 && pixelRatio > min) {
        tune.noGain = tune.lastDrop && fpsEMA > tune.lastDrop - 1.5 ? tune.noGain + 1 : 0;
        if (tune.noGain >= 2) { tune.on = false; next = max; }          // fewer pixels did not help: the frame rate is capped elsewhere
        else { next = Math.max(min, pixelRatio * 0.85); tune.ceil = next; tune.ceilT = 0; tune.lastDrop = fpsEMA; }
      } else {
        tune.lastDrop = 0; tune.noGain = 0;
        if (fpsEMA < 18 && pixelRatio < Math.min(max, tune.ceil)) next = Math.min(max, tune.ceil, pixelRatio * 1.08);
      }
      if (next !== pixelRatio) { pixelRatio = next; renderer.setPixelRatio(pixelRatio); resize(); }
    }
  }
  requestAnimationFrame(frame_);
}

async function main() {
  window.__boot('three.js loaded, WebGL context ok');
  const pause = () => new Promise((r) => (TEST ? r() : requestAnimationFrame(() => setTimeout(r, 0))));
  const stage = async (label, fn) => { window.__boot(label + ' ...'); await pause(); fn(); };
  resize();
  await stage('letting the sea in', () => { buildLight(); buildSeabed(); buildSurface(); buildSky(); });
  await stage('sinking the city', () => { buildCity(); });
  await stage('waiting for the silt to settle', () => { buildRays(); buildSpecks(); });
  scene.updateMatrixWorld(true);
  bindSwim(); bindNet();
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  placeAt(0, 6, 30, 0, 0);
  window.__boot('ready'); document.body.dataset.ready = '1';
  canvas.focus({ preventScroll: true });

  if (TEST) installDebug();
  if (!TEST || !TEST.manual) requestAnimationFrame((t) => { lastT = t; frame_(t); });
  window.__ready = true;
}

function installDebug() {                                  // hooks for the headless tests; never set on the published page
  const at = () => ({ at: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)], yaw: +(P.yaw / RAD).toFixed(1), pitch: +(P.pitch / RAD).toFixed(1), vy: +P.vy.toFixed(2), afloat: P.afloat, where: P.y < SURF ? 'under' : 'over' });
  window.__dbg = {
    P, SURF, EDGE, THREE, scene, camera, renderer, net, input, seabedHeight, groundAt, boxes, posts, at,
    // Put the eye somewhere and draw one frame. { at: [x, y, z], yaw, pitch } swims there; { pos, look } is a free camera. t sets the clock.
    view(s) {
      if (s.ui !== undefined) document.body.dataset.ui = s.ui ? '1' : '0';
      if (s.t !== undefined) clock = s.t;
      drained = !!s.drained;
      if (s.at) { mode = 'swim'; placeAt(s.at[0], s.at[1], s.at[2], s.yaw || 0, s.pitch || 0); }
      else if (s.pos) { mode = 'free'; camera.position.fromArray(s.pos); camera.lookAt(new THREE.Vector3().fromArray(s.look)); }
      for (const fn of animated) fn(clock, 0); waterFrame(clock);
      renderer.render(scene, camera);
      const r = renderer.info.render; return { calls: r.calls, tris: r.triangles };
    },
    // Swim for some seconds as if the keys were held, in fixed steps, and say where that ends: { forward, turn, hurry }.
    swim(seconds, drive, from) {
      mode = 'swim'; if (from) placeAt(from.at[0], from.at[1], from.at[2], from.yaw || 0, from.pitch || 0);
      input.drive = Object.assign({ forward: 0, turn: 0, hurry: false }, drive);
      let top = P.y; for (let t = 0; t < seconds; t += 1 / 60) { swimStep(1 / 60); top = Math.max(top, P.y); }
      input.drive = null;
      return Object.assign(at(), { top: +top.toFixed(2) });
    },
  };
}

main().catch((err) => { console.error(err); window.__fail(err && err.message ? err.message : 'WebGL error'); });
