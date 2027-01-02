// ===========================================================================
// Swimming. The visitor is a point with some room round it, moving through
// water: forward and back along whatever way they are looking, turning left
// and right, with no sidestep. Above the surface there is nothing to push
// against, so a swimmer who arrives there fast leaps and falls back, and one
// who arrives gently floats with their eyes just out of the water.
//
// This is Nerathis's own, written fresh; it uses nothing of the walking code
// the other sites share. A position is where its visitor sees from. Their
// dolphin's eyes are drawn there (70-dolphins.js), and it is the middle of
// the half-metre ball that is kept out of stone.
// ===========================================================================

const SWIM = { cruise: 3.4, hurry: 7.2, back: 1.8, turn: 1.9, tilt: 1.2, radius: 0.5, float: 0.22, gravity: 9.8, step: 0.65 };       // metres a second, radians a second, metres
// The city's places: name, x, y, z, heading in degrees (0 = north, 90 = west), and optionally how far up one looks there. The last three are where a visitor
// from each of the other sites arrives, by the portal that leads back. The same list is in place.json, which the server reads;
// a test checks that the two agree.
const PLACES = [['The Round', 0, 6, 30, 0], ['Temple', 0, 6, -22, 0], ['Theatre', -30, 8, 4, 90], ['Houses', 14, 8, 12, 232], ['Arches', -46, 6, -24.5, 0], ['The Light', 44, 5, -22, 0], ['The Well', -34, 6, 58, 0],
  ['Interstice door', 0, 5, -58.5, 180], ['Palazzo door', 44, 15.2, -39.6, 180], ['Hainmoor door', -34, -14.5, 44, 0, 70]];
// Places by portals are left out of the Places menu, so that portals are found by swimming. They are still places: the site at
// the other end of each portal asks for its one by name.
const OFF_MENU = ['Interstice door', 'Palazzo door', 'Hainmoor door'];
const P = { x: 0, y: 6, z: 30, yaw: 0, pitch: 0, vx: 0, vy: 0, vz: 0, afloat: false };                         // yaw and pitch in radians: yaw 0 looks north (-Z), positive turns left; pitch up is positive
const input = { keys: new Set(), stick: { id: null, ox: 0, oy: 0, x: 0, y: 0 }, look: { id: null, x: 0, y: 0 }, drive: null };      // drive: a test's stand-in for the keys, { forward, turn, hurry }

function placeAt(x, y, z, yawDeg = 0, pitchDeg = 0) { Object.assign(P, { x, y, z, yaw: yawDeg * RAD, pitch: pitchDeg * RAD, vx: 0, vy: 0, vz: 0, afloat: false }); eyeFollows(); }
function eyeFollows() { camera.position.set(P.x, P.y, P.z); camera.rotation.set(P.pitch, P.yaw, 0); }
function turn(dx, dy, k) { P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.45, 1.45); }

// What the keys, the stick or a test are asking for: forward in -1..1, turn in -1..1 (left is positive), tilt in -1..1 (looking
// up is positive), and whether to hurry. The arrow keys look, all four, and W and S swim: up and down swam until 29 December
// 2026, when a visitor to a walking site asked that the arrows look and Giles agreed, for this place too.
function wanted() {
  if (input.drive) return input.drive;
  const k = input.keys, s = input.stick;
  let forward = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0);
  const tilt = (k.has('ArrowUp') ? 1 : 0) - (k.has('ArrowDown') ? 1 : 0);
  let turnBy = (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) - (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0);
  let hurry = k.has('ShiftLeft') || k.has('ShiftRight');
  if (s.id !== null) { forward = -s.y; turnBy = -s.x * Math.abs(s.x); hurry = Math.hypot(s.x, s.y) > 0.92; }      // pushing the stick to its rim hurries
  return { forward, turn: turnBy, hurry, tilt };
}

const GIRTH = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.sin(i * PI / 4), Math.cos(i * PI / 4)]);
// Keep the body out of the ground, the stones and the deep water past the city. (fromX, fromZ) is where it was before this step.
function resolve(fromX, fromZ) {
  const R = SWIM.radius;
  for (let pass = 0; pass < 2; pass++) {
    for (const b of boxes) {
      const cx = clamp(P.x, b.min[0], b.max[0]), cy = clamp(P.y, b.min[1], b.max[1]), cz = clamp(P.z, b.min[2], b.max[2]);
      let dx = P.x - cx, dy = P.y - cy, dz = P.z - cz; const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= R * R) continue;
      if (d2 > 1e-9) { const d = Math.sqrt(d2), push = (R - d) / d; P.x += dx * push; P.y += dy * push; P.z += dz * push; continue; }
      // the swimmer's own position is inside the box: leave by the nearest face
      const out = [[P.x - b.min[0], -1, 0, 0], [b.max[0] - P.x, 1, 0, 0], [P.y - b.min[1], 0, -1, 0], [b.max[1] - P.y, 0, 1, 0], [P.z - b.min[2], 0, 0, -1], [b.max[2] - P.z, 0, 0, 1]].sort((a, c) => a[0] - c[0])[0];
      P.x += out[1] * (out[0] + R); P.y += out[2] * (out[0] + R); P.z += out[3] * (out[0] + R);
    }
    for (const p of posts) {
      if (P.y < p.y0 - R || P.y > p.y1 + R) continue;
      const dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz);
      if (d >= p.r + R) continue;
      const over = P.y - p.y1, under = p.y0 - P.y;
      if (d < p.r && over > -R && over >= -(p.r + R - d)) { P.y = p.y1 + R; if (P.vy < 0) P.vy = 0; continue; }      // above its top: rest on it
      if (d < p.r && under > -R && under >= -(p.r + R - d)) { P.y = p.y0 - R; if (P.vy > 0) P.vy = 0; continue; }
      if (d > 1e-6) { const push = (p.r + R - d) / d; P.x += dx * push; P.z += dz * push; } else P.x += p.r + R;
    }
  }
  // Solid ground. A swimmer rides up over a rise no higher than a step (a stair, a tier of the theatre); anything higher is a wall
  // to them (the temple's platform, the side of the well's shaft), and they are kept on the side they came from.
  // The ground under that ball is the highest under any part of it: its middle and eight points round its girth.
  const groundUnder = (x, z) => { let h = groundAt(x, z); for (const [dx, dz] of GIRTH) { const v = groundAt(x + dx * R, z + dz * R); if (v > h) h = v; } return h; };
  const under = (x, z) => groundUnder(x, z) + R - P.y;
  if (under(P.x, P.z) > SWIM.step) {
    if (under(fromX, P.z) <= SWIM.step) { P.x = fromX; P.vx = 0; }
    else if (under(P.x, fromZ) <= SWIM.step) { P.z = fromZ; P.vz = 0; }
    else if (under(fromX, fromZ) <= SWIM.step) { P.x = fromX; P.z = fromZ; P.vx = P.vz = 0; }
  }
  const bed = groundUnder(P.x, P.z) + R; if (P.y < bed) { P.y = bed; if (P.vy < 0) P.vy = 0; }
  const out = Math.hypot(P.x, P.z); if (out > EDGE) { P.x *= EDGE / out; P.z *= EDGE / out; }
}

function swimStep(dt) {
  const w = wanted();
  P.yaw += w.turn * SWIM.turn * dt;
  if (w.tilt) P.pitch = clamp(P.pitch + w.tilt * SWIM.tilt * dt, -1.45, 1.45);       // no further than a drag may look
  const inWater = P.y < SURF;
  const speed = w.forward > 0 ? (w.hurry ? SWIM.hurry : SWIM.cruise) * w.forward : SWIM.back * w.forward;
  const cp = Math.cos(P.pitch), fx = -Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  if (inWater || P.afloat) {
    // In water the body takes up the speed asked for within about a third of a second, and loses it as quickly.
    const ease = 1 - Math.exp(-dt / 0.3);
    P.vx += (fx * speed - P.vx) * ease; P.vz += (fz * speed - P.vz) * ease;
    if (P.afloat) {
      // Afloat: held at the surface with the eyes just out. Looking down and pushing forward dives; so does backing away while looking up.
      const down = fy * speed < -0.5;
      if (down) { P.afloat = false; P.y = SURF - 0.05; P.vy = fy * speed; }
      else { P.vy = 0; P.y += (SURF + SWIM.float - P.y) * (1 - Math.exp(-dt / 0.15)); }
    } else P.vy += (fy * speed - P.vy) * ease;
  } else {
    P.vy -= SWIM.gravity * dt;                         // in the air: nothing to push against
  }
  const y0 = P.y, x0 = P.x, z0 = P.z;
  P.x += P.vx * dt; P.z += P.vz * dt; if (!P.afloat) P.y += P.vy * dt;
  if (!P.afloat && y0 < SURF && P.y >= SURF && P.vy < 2.6) { P.afloat = true; P.vy = 0; }       // came up gently: float. Faster than that is a leap
  if (!P.afloat && y0 >= SURF && P.y < SURF && P.vy < 0) P.vy *= 0.45;                          // falling back in: the water takes most of the speed
  resolve(x0, z0);
  eyeFollows();
}

// --- input ----------------------------------------------------------------------------------
function bindSwim() {
  const view = canvas, joy = $('joy'), knob = $('knob'), k = input.keys, look = input.look, stick = input.stick;
  addEventListener('keydown', (e) => {
    if (e.target !== view && e.target !== document.body) return;
    if (net.present && !e.repeat && (e.code === 'Enter' || e.code === 'KeyT')) { e.preventDefault(); net.chat.open(); return; }
    k.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    hideHint();
  });
  addEventListener('keyup', (e) => k.delete(e.code));
  // Let go of everything held when the page is left, and again when the browser brings it back. Going through a portal with W down,
  // the key is let up on another page; the Back button can then restore this one as it was, still swimming forward.
  const letGo = () => { k.clear(); stick.id = null; stick.x = stick.y = 0; look.id = null; joy.classList.remove('on'); };
  for (const type of ['blur', 'pagehide', 'pageshow']) addEventListener(type, letGo);
  // A drag on the view is ours, never the browser's: on an iPhone a downward drag is otherwise taken as a gesture of its own
  // (learnt on the walking sites). touch-action and preventDefault on pointerdown do not stop that there; refusing the touch events does.
  for (const type of ['touchstart', 'touchmove']) view.addEventListener(type, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  // Which touch holds the stick and which looks: each `id` is the browser's number for that touch, or null for none. The number
  // says nothing but which touch it is. An iPhone's are large and some are below zero, and until 31 December 2026 a number
  // below zero was read here as no touch at all: the stick showed under the thumb and nobody swam.
  view.addEventListener('pointerdown', (e) => {
    view.focus({ preventScroll: true }); hideHint();
    if (e.pointerType === 'mouse') { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
    else if (e.clientX < innerWidth * 0.45 && stick.id === null) {            // a thumb on the left half: the stick appears under it
      stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
      joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.classList.add('on'); knob.style.transform = 'translate(-50%,-50%)';
    } else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
    try { view.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    e.preventDefault();
  });
  view.addEventListener('pointermove', (e) => {
    if (e.pointerId === stick.id) {
      let dx = (e.clientX - stick.ox) / 50, dy = (e.clientY - stick.oy) / 50; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
      stick.x = dx; stick.y = dy; knob.style.transform = `translate(calc(-50% + ${dx * 34}px), calc(-50% + ${dy * 34}px))`;
    } else if (e.pointerId === look.id) {
      turn(e.clientX - look.x, e.clientY - look.y, e.pointerType === 'mouse' ? 0.0032 : 0.0046); look.x = e.clientX; look.y = e.clientY;
    }
  });
  const up = (e) => {
    if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; joy.classList.remove('on'); }
    if (e.pointerId === look.id) look.id = null;
  };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  // The mouse looks around while a button is held, and never otherwise: the view does not take hold of the pointer on a click
  // (the browser's pointer lock). It did until 22 December 2026, and was only ever set off by accident.
  view.addEventListener('contextmenu', (e) => e.preventDefault());
  $('hint').textContent = TOUCH ? 'Left thumb: push up to swim, sideways to turn. Right thumb: look. You swim where you look.'
    : 'W and S swim forward and back, A and D turn, arrows or drag to look, Shift to hurry. You swim where you look.';
  $('fsBtn').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) { const r = document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => {}); } });
  if (!document.documentElement.requestFullscreen) $('fsBtn').hidden = true;
  // The button's picture is of what pressing it does: arrows outward, or inward once the page fills the screen.
  const showFs = () => { const full = !!document.fullscreenElement; $('fsBtn').setAttribute('aria-pressed', String(full)); $('fsBtn').setAttribute('aria-label', full ? 'Leave full screen' : 'Full screen'); $('fsBtn').title = full ? 'Leave full screen' : 'Full screen'; };
  document.addEventListener('fullscreenchange', showFs); showFs();
  // A press on it hands the keyboard back to the view, or the keys would stop swimming until the view was pressed. (Not when
  // it was worked from the keyboard: then the keyboard is where it was put.) The sound controls do the same for theirs.
  $('fsBtn').addEventListener('click', (e) => { if (e.detail > 0) view.focus({ preventScroll: true }); });
}
// The Places menu: jump to any of the city's places. The server lets a jump land on one of them (place.json).
function goTo(i) { const p = PLACES[i]; if (!p) return; placeAt(p[1], p[2], p[3], p[4], p[5] || 0); closePlaces(); canvas.focus({ preventScroll: true }); }
function closePlaces() { $('places').hidden = true; $('placesBtn').setAttribute('aria-expanded', 'false'); }
function bindPlaces() {
  const menu = $('places'), btn = $('placesBtn');
  PLACES.forEach((p, i) => {                               // a button for each place in the menu; i is the place's number among all the places
    if (OFF_MENU.includes(p[0])) return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; b.addEventListener('click', () => goTo(i)); menu.appendChild(b);
  });
  btn.addEventListener('click', () => { menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); if (sound) sound.closeMenu(); });       // one menu at a time
  canvas.addEventListener('pointerdown', closePlaces);
  addEventListener('keydown', (e) => { if (e.code === 'Escape') closePlaces(); });
}
let hintGone = false;
function hideHint() { if (hintGone) return; hintGone = true; setTimeout(() => $('hint').classList.add('gone'), 2500); }
