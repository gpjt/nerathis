// ===========================================================================
// Start-up, the frame loop and the hooks the tests use.
// ===========================================================================

let lastT = 0, clock = 0, fpsEMA = 16.7, mode = 'swim';       // mode 'free' is a camera placed by a test, with nobody swimming
let voice = null;                                          // voice chat (wwwad-core's wwwad-voice.js), once the page has a connection to ask
let sound = null;                                          // the buttons and the menu for what is heard, and the microphone (wwwad-core's wwwad-sound.js)
const voiceRight = new THREE.Vector3();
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
  if (mode === 'swim') { swimStep(dt); portalFrame(); net.frame(dt); }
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
  await stage('waiting for the silt to settle', () => { buildRays(); buildSpecks(); buildVisitors(); buildPortals(); });
  scene.updateMatrixWorld(true);
  wwwadIcon($('placesBtn'), 'places'); wwwadIcon($('fsBtn'), 'fullscreen');       // their pictures, from wwwad-core's wwwad-icons.js; what they do is in 60-swim.js
  bindSwim(); bindPlaces(); net.bind();
  // Voice, where there is a server to ask (wwwad-core's wwwad-voice.js). With none there is no voice, and so no loudspeaker and no microphone:
  // this place makes no sound of its own.
  if (net.client) voice = wwwadVoice({ client: net.client,
    me: () => [P.x, P.y, P.z],
    where: (id) => { const v = net.visitors.get(id); return v ? [v.x, v.y, v.z] : null; },
    // The right-hand side of the view: what is on the right of the screen is heard on the right. Someone straight above or
    // below is on neither side.
    right: () => { voiceRight.set(1, 0, 0).applyQuaternion(camera.quaternion); return [voiceRight.x, voiceRight.y, voiceRight.z]; },
    // A dolphin is 2.6 m long, and two of them talking keep further apart than two people on a street do: full volume out to
    // three metres, where the street has one and a half. place.json's radius is larger to match.
    fullWithin: 3,
    // How the water answers a voice: a long, dull wash. Claude's guesses, 21 December 2026, heard by nobody: for Giles to
    // tune by ear under "Tuning" in the sound menu, which is shown at ?sound=tune and gives the numbers back as JSON.
    tune: { reverb: 0.3, reverbSeconds: 1.6, reverbBright: 1200, reverbDelayMs: 30, reverbFar: 0.35 },
    changed: (what) => { if (sound) sound.voiceChanged(what); }, notice: (text) => { if (sound) sound.note(text); } });
  sound = wwwadSound({ buttons: $('sound'), box: $('soundBox'), buttonClass: 'chip',
    voice, wake: () => { if (voice) voice.wake(); }, closeOthers: closePlaces, refocus: () => canvas.focus({ preventScroll: true }) });
  addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  const arrival = wwwadArrival();                           // did the link that brought them here say where to appear, or who they are?
  const start = PLACES[Math.max(0, PLACES.findIndex((p) => wwwadSlug(p[0]) === arrival.arrive))];
  placeAt(start[1], start[2], start[3], start[4], start[5] || 0);
  net.arrive(arrival);
  if (net.returning) { const [x, y, z, yaw] = net.returning; placeAt(x, y, z, yaw / RAD, 0); }       // back from signing in: put them where they were
  if (tour) tourBegin();                                    // the address asked for a tour: its bar, and its first view (78-tour.js)
  window.__boot('ready'); document.body.dataset.ready = '1';
  canvas.focus({ preventScroll: true });
  net.enter();                                              // does nothing unless they have joined in here before, or came through a portal as someone

  if (TEST) installDebug();
  if (!TEST || !TEST.manual) requestAnimationFrame((t) => { lastT = t; frame_(t); });
  window.__ready = true;
}

function installDebug() {                                  // hooks for the headless tests; never set on the published page
  const at = () => ({ at: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)], yaw: +(P.yaw / RAD).toFixed(1), pitch: +(P.pitch / RAD).toFixed(1), vy: +P.vy.toFixed(2), afloat: P.afloat, where: P.y < SURF ? 'under' : 'over' });
  window.__dbg = {
    P, PLACES, PORTALS, portalWays, goTo, SURF, EDGE, THREE, scene, camera, renderer, net, input, wanted, seabedHeight, groundAt, boxes, posts, at,
    get voice() { return voice; }, get sound() { return sound; },
    get clock() { return clock; }, get zoom() { return camera.zoom; },       // the page's clock, and how near the view is brought: what a stop of a tour sets
    right: () => { voiceRight.set(1, 0, 0).applyQuaternion(camera.quaternion); return [voiceRight.x, voiceRight.y, voiceRight.z]; },       // the view's right-hand side, for the voice test
    loaded: () => Promise.all(arriving),                                             // settles when every picture has come or been given up, and says which came
    portals: () => Object.fromEntries(PORTALS.map((p) => [p.key, p.field.uniforms.uHas.value === 1])),       // which portals are showing their pictures
    visitors: () => [...net.visitors.values()].map((v) => ({ id: v.id, name: v.name, colour: v.colour, at: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], target: v.person.p, tilt: +(v.tilt || 0).toFixed(2), hidden: !!v.hidden, shown: v.el.style.display !== 'none' })),
    // Put the eye somewhere and draw one frame. { at: [x, y, z], yaw, pitch } swims there; { pos, look } is a free camera. t sets the clock.
    // { tour: 'city.temple' } is a stop of a tour (78-tour.js), the view the owner is shown by that name; `after` is seconds
    // later than its time, and `zoom` brings any view nearer.
    view(s) {
      if (s.ui !== undefined) document.body.dataset.ui = s.ui ? '1' : '0';
      if (s.tour) { const stop = tourShot(s.tour); if (!stop) throw new Error('no such stop of a tour: ' + s.tour); s = Object.assign(stop, s); }
      if (s.after) s.t = (s.t || 0) + s.after;
      if (s.t !== undefined) clock = s.t;
      camera.zoom = s.zoom || 1; camera.updateProjectionMatrix();       // a view that asks for none is at 1, whatever the one before was
      drained = !!s.drained;
      if (s.at) { mode = 'swim'; placeAt(s.at[0], s.at[1], s.at[2], s.yaw || 0, s.pitch || 0); }
      else if (s.pos) { mode = 'free'; camera.position.fromArray(s.pos); camera.lookAt(new THREE.Vector3().fromArray(s.look)); }
      for (const fn of animated) fn(clock, 0); waterFrame(clock);
      if (s.dolphins) drawVisitors(s.dolphins.map((d, i) => Object.assign({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, speed: 0, rise: 0, ph: i * 1.3, s: 1, tall: 1, colour: '#2ee6ff' }, d)));      // dolphins put there to be looked at: no server, no names
      renderer.render(scene, camera);
      const r = renderer.info.render; return { calls: r.calls, tris: r.triangles };
    },
    // Swim for some seconds as if the keys were held, in fixed steps, and say where that ends: { forward, turn, hurry, tilt }.
    swim(seconds, drive, from) {
      mode = 'swim'; if (from) placeAt(from.at[0], from.at[1], from.at[2], from.yaw || 0, from.pitch || 0);
      input.drive = Object.assign({ forward: 0, turn: 0, hurry: false, tilt: 0 }, drive);
      let top = P.y; for (let t = 0; t < seconds; t += 1 / 60) { swimStep(1 / 60); portalFrame(); top = Math.max(top, P.y); }
      input.drive = null;
      return Object.assign(at(), { top: +top.toFixed(2) });
    },
  };
}

main().catch((err) => { console.error(err); window.__fail(err && err.message ? err.message : 'WebGL error'); });
