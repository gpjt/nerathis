// ===========================================================================
// The city. Seven places within 78 m of the middle, all of one pale stone:
//
//   the Round    (middle)       a paved circle ringed with columns, where one arrives
//   the Temple   (north)        on a stepped platform, roofed, with a room inside and a hole in its roof
//   the Theatre  (west)         a bowl of stone tiers facing a stage wall
//   the Houses   (south-east)   lanes of roofless rooms
//   the Arches   (north-west)   an aqueduct, broken off at its far end
//   the Light    (north-east)   a hollow tower whose top stands out of the water
//   the Well     (south-west)   a shaft down through the seabed
//
// Two kinds of thing stop a swimmer. Solid ground is a height at each spot (groundAt): the seabed, platforms, steps, the
// theatre's tiers, the well's shaft. Whatever has water under or behind it is a box or a post (00-core.js).
// ===========================================================================

let STONE = null;
const stoneBatch = [];                                   // every piece of stone, joined into one mesh at the end
const grounds = [];                                      // functions (x, z) => height of solid ground there, or -Infinity
const WELL = { x: -34, z: 44, r: 2.6, rim: 3.4, bottom: -18 };

function groundAt(x, z) {
  if (Math.hypot(x - WELL.x, z - WELL.z) < WELL.r) return WELL.bottom;      // the one place where the ground is below the seabed
  let h = seabedHeight(x, z);
  for (const g of grounds) { const v = g(x, z); if (v > h) h = v; }
  return h;
}

function buildStone() {
  const tex = canvasTex(256, 256, (g, w, h) => {      // pale limestone, blotched, greener where weed has taken hold
    g.fillStyle = '#d6d0bd'; g.fillRect(0, 0, w, h);
    const r = mulberry32(31);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 6 + r() * 34; g.fillStyle = r() < 0.4 ? `rgba(96,132,96,${0.05 + r() * 0.1})` : `rgba(${150 + r() * 70 | 0},${145 + r() * 60 | 0},${120 + r() * 50 | 0},${0.06 + r() * 0.12})`; g.beginPath(); g.ellipse(x, y, s, s * (0.4 + r() * 0.6), r() * PI, 0, TAU); g.fill(); }
    for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(60,60,50,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 1, 1); }
    g.strokeStyle = 'rgba(70,70,60,0.16)'; g.lineWidth = 1.5;                // courses of masonry: the texture is laid 4 m to a side, so these are blocks half a metre high
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 32) % 2 ? 32 : 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
  });
  STONE = underwater(new THREE.MeshLambertMaterial({ map: tex }), 0.9, { triplanar: 0.25 });
}

// Add a piece of stone to the batch, moved to (x, y, z) and turned by ry about the upright.
function stone(geo, x = 0, y = 0, z = 0, ry = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (ry) g.rotateY(ry);
  g.translate(x, y, z); stoneBatch.push(g);
}
// A block of stone and the box that stops a swimmer. solid: false for what is only looked at.
function block(x0, x1, y0, y1, z0, z1, solid = true) {
  stone(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (solid) boxes.push({ min: [x0, y0, z0], max: [x1, y1, z1] });
}
// A box that stops a swimmer, with nothing drawn: for a shape that is drawn some other way.
function stop(x0, x1, y0, y1, z0, z1) { boxes.push({ min: [x0, y0, z0], max: [x1, y1, z1] }); }
// An upright column: a shaft with a base and a cap.
function column(x, z, y0, height, r = 0.55) {
  stone(new THREE.CylinderGeometry(r * 0.86, r, height, 14), x, y0 + height / 2, z);
  stone(new THREE.BoxGeometry(r * 2.9, 0.3, r * 2.9), x, y0 + 0.15, z);
  stone(new THREE.BoxGeometry(r * 2.8, 0.3, r * 2.8), x, y0 + height - 0.15, z);
  posts.push({ x, z, r: r * 1.15, y0, y1: y0 + height });
}
// A column lying where it fell, pointing along the heading a (radians, 0 = north).
function fallen(x, z, y, a, length = 6.5, r = 0.5) {
  const g = new THREE.CylinderGeometry(r * 0.9, r, length, 14); g.rotateX(PI / 2); g.rotateZ(0.03);
  stone(g, x, y + r, z, a);
  for (let i = -1; i <= 1; i++) posts.push({ x: x - Math.sin(a) * i * length / 3, z: z - Math.cos(a) * i * length / 3, r: length / 5, y0: y - 0.5, y1: y + 2 * r });
}
// A wall along x or along z, with openings: [from, to, height] measured along the wall. The wall above an opening is kept.
function wall(along, a0, a1, at, thick, y0, y1, openings = []) {
  const put = (s, e, b, t) => { if (e - s < 0.05 || t - b < 0.05) return; if (along === 'x') block(s, e, b, t, at - thick / 2, at + thick / 2); else block(at - thick / 2, at + thick / 2, b, t, s, e); };
  let s = a0;
  for (const [o0, o1, oh] of [...openings].sort((p, q) => p[0] - q[0])) { put(s, o0, y0, y1); put(o0, o1, y0 + oh, y1); s = o1; }
  put(s, a1, y0, y1);
}

// --- the Round ------------------------------------------------------------------------
function buildRound() {
  const top = 0.5;
  stone(new THREE.CylinderGeometry(13, 13.6, 2.5, 48), 0, top - 1.25, 0);
  grounds.push((x, z) => (x * x + z * z < 13.3 * 13.3 ? top : -Infinity));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, x = Math.sin(a) * 11.5, z = Math.cos(a) * 11.5;
    if (i === 4 || i === 9) { column(x, z, top, 1.2); fallen(Math.sin(a) * 17.2, Math.cos(a) * 17.2, seabedHeight(Math.sin(a) * 17.2, Math.cos(a) * 17.2), a + PI); }       // these two lie where they fell, pointing outward
    else column(x, z, top, 7.5);
  }
  for (let s = 0; s < 3; s++) {                                              // a stair down on the south side and one on the north, toward the temple
    for (const dir of [1, -1]) { const z0 = dir * (13.1 + s * 0.7), z1 = dir * (13.8 + s * 0.7); block(-3.5, 3.5, top - 0.17 * (s + 1) - 1.2, top - 0.17 * (s + 1), Math.min(z0, z1), Math.max(z0, z1), false); }
  }
  // the way north to the temple: a strip of paving with the stumps of columns along it
  block(-3, 3, -1.2, 0.12, -32, -14, false); grounds.push((x, z) => (Math.abs(x) < 3 && z > -32 && z < -14 ? 0.12 : -Infinity));
  for (let z = -17; z > -31; z -= 4.5) for (const x of [-4.2, 4.2]) column(x, z, seabedHeight(x, z) - 0.3, 1.2 + ((z * 7 + x) % 3 + 3) % 3 * 0.9, 0.45);
}

// --- the Temple -------------------------------------------------------------------------
const TEMPLE = { x0: -11, x1: 11, z0: -69, z1: -35, top: 2, eaves: 10, roof: 11.2 };
function buildTemple() {
  const T = TEMPLE;
  block(T.x0, T.x1, -1.5, T.top, T.z0, T.z1, false);
  grounds.push((x, z) => (x > T.x0 && x < T.x1 && z > T.z0 && z < T.z1 ? T.top : -Infinity));
  for (let s = 0; s < 4; s++) {                                              // steps up from the south, five risers of 0.4
    const z0 = T.z1 + s * 0.55, h = T.top - 0.4 * (s + 1);
    block(-7, 7, -1.5, h, z0, z0 + 0.55, false);
    grounds.push((x, z) => (Math.abs(x) < 7 && z >= z0 && z < z0 + 0.55 ? h : -Infinity));
  }
  // the columns round it, and the beams they carry
  const xs = [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5], nz = 10, zAt = (i) => T.z1 - 1.5 - i * ((T.z1 - T.z0 - 3) / (nz - 1));
  for (const x of xs) { column(x, zAt(0), T.top, T.eaves - T.top, 0.62); column(x, zAt(nz - 1), T.top, T.eaves - T.top, 0.62); }
  for (let i = 1; i < nz - 1; i++) { if (i === 6) continue; column(xs[0], zAt(i), T.top, T.eaves - T.top, 0.62); column(xs[5], zAt(i), T.top, T.eaves - T.top, 0.62); }      // one is gone from each side
  wall('x', T.x0 + 0.3, T.x1 - 0.3, zAt(0), 1.5, T.eaves, T.roof); wall('x', T.x0 + 0.3, T.x1 - 0.3, zAt(nz - 1), 1.5, T.eaves, T.roof);
  wall('z', zAt(nz - 1), zAt(0), xs[0], 1.5, T.eaves, T.roof); wall('z', zAt(nz - 1), zAt(0), xs[5], 1.5, T.eaves, T.roof);
  // the room inside: a doorway to the south
  const cx0 = -5.6, cx1 = 5.6, cz0 = -63, cz1 = -44, t = 0.8;
  wall('x', cx0, cx1, cz1, t, T.top, T.eaves, [[-1.6, 1.6, 5.6]]);
  wall('x', cx0, cx1, cz0, t, T.top, T.eaves);
  wall('z', cz0, cz1, cx0, t, T.top, T.eaves); wall('z', cz0, cz1, cx1, t, T.top, T.eaves);
  // the roof: a slab with a hole fallen in over the room, and a gable at each end
  const hx0 = -3.5, hx1 = 4.5, hz0 = -58, hz1 = -50, y0 = T.roof, y1 = T.roof + 0.7;
  block(T.x0, T.x1, y0, y1, T.z0, hz0); block(T.x0, T.x1, y0, y1, hz1, T.z1); block(T.x0, hx0, y0, y1, hz0, hz1); block(hx1, T.x1, y0, y1, hz0, hz1);
  for (const z of [T.z1 - 1.2, T.z0 + 0.2]) {
    const tri = new THREE.Shape(); tri.moveTo(T.x0, 0); tri.lineTo(T.x1, 0); tri.lineTo(0, 3.4); tri.closePath();
    stone(new THREE.ExtrudeGeometry(tri, { depth: 1, bevelEnabled: false }), 0, y1, z);
    stop(-7, 7, y1, y1 + 1.1, z, z + 1); stop(-3.5, 3.5, y1 + 1.1, y1 + 2.3, z, z + 1);      // two boxes stand in for the gable's slope
  }
  // rubble under the hole
  for (const [x, z, s] of [[0.5, -54, 1.4], [-1.6, -52.4, 0.9], [2.3, -55.6, 1.1], [1.2, -51.5, 0.7]]) { stone(new THREE.BoxGeometry(s * 1.6, s * 0.7, s), x, T.top + s * 0.3, z, x * 0.7); posts.push({ x, z, r: s * 0.7, y0: T.top, y1: T.top + s * 0.65 }); }
}

// --- the Theatre --------------------------------------------------------------------------
const THEATRE = { x: -46, z: 4, pit: 6, deep: 1.5, rise: 0.6, tiers: 13, spread: 100 * RAD };      // the tiers open toward the east, 100 degrees to either side of west
function buildTheatre() {
  const H = THEATRE, floor = 0.2, back = H.pit + H.tiers * H.deep;
  const inBowl = (x, z) => { const dx = x - H.x, dz = z - H.z; return Math.abs(Math.atan2(dz, -dx)) < H.spread ? Math.hypot(dx, dz) : -1; };       // distance from the middle if within the sweep of the tiers
  grounds.push((x, z) => { const r = inBowl(x, z); return r > H.pit && r < back ? floor + H.rise * Math.ceil((r - H.pit) / H.deep) : -Infinity; });
  grounds.push((x, z) => (Math.hypot(x - H.x, z - H.z) <= H.pit + 0.01 ? floor : -Infinity));
  stone(new THREE.CylinderGeometry(H.pit, H.pit, 1.6, 40), H.x, floor - 0.8, H.z);
  for (let k = 0; k < H.tiers; k++) {                                        // each tier is a slice of ring, standing on the seabed
    const r0 = H.pit + k * H.deep, r1 = r0 + H.deep, top = floor + H.rise * (k + 1), a0 = PI - H.spread, a1 = PI + H.spread;
    const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: top + 1.5, bevelEnabled: false, curveSegments: 28 }); g.rotateX(-PI / 2);      // the shape's depth becomes its height. (Its y runs to -z, which changes nothing: the bowl is the same either way round.)
    stone(g, H.x, -1.5, H.z);
  }
  // the stage wall across the open side, with three doorways
  const wx = H.x + H.pit + 3.5;
  wall('z', H.z - 15, H.z + 15, wx, 1.1, -1, 6.5, [[H.z - 9.5, H.z - 7, 4.6], [H.z - 1.6, H.z + 1.6, 5.6], [H.z + 7, H.z + 9.5, 4.6]]);
  for (const z of [H.z - 12, H.z - 4.5, H.z + 4.5, H.z + 12]) column(wx - 2, z, floor - 0.2, 5.2, 0.42);
}

// --- the Houses -------------------------------------------------------------------------------
function buildHouses() {
  const r = mulberry32(606), size = 10, t = 0.5;
  for (const hx of [20, 33, 46]) for (const hz of [18, 31]) {
    const base = -1, tall = () => 1.4 + r() * 2.4, door = () => { const a = 1.5 + r() * (size - 4.6); return [[a, a + 1.6, 3.4]]; };      // a doorway's height is measured from the wall's foot, which is under the sand
    const walls = [['x', hz], ['x', hz + size], ['z', hx], ['z', hx + size]], doors = (r() * 4) | 0;
    walls.forEach(([along, at], i) => {
      const o0 = along === 'x' ? hx : hz, open = i === doors || r() < 0.3 ? door().map(([a, b, h]) => [o0 + a, o0 + b, h]) : [];
      wall(along, o0, o0 + size, at, t, base, open.length ? Math.max(tall(), 3.1) : tall(), open);
    });
    const mid = 3.5 + r() * 3, across = r() < 0.5;                           // one wall inside, with a way through
    if (across) wall('x', hx, hx + size, hz + mid, t * 0.8, base, tall(), [[hx + 4, hx + 5.6, 3.4]]);
    else wall('z', hz, hz + size, hx + mid, t * 0.8, base, tall(), [[hz + 4, hz + 5.6, 3.4]]);
    if (r() < 0.6) { const x = hx + 2 + r() * 6, z = hz + 2 + r() * 6; stone(new THREE.CylinderGeometry(0.5, 0.36, 0.9, 12), x, 0.3, z); posts.push({ x, z, r: 0.55, y0: -1, y1: 0.75 }); }      // a storage jar
  }
}

// --- the Arches --------------------------------------------------------------------------------
function buildArches() {
  const z = -34, pier = 1.8, deckY = 9.5, span = 6, xs = []; for (let x = -22; x >= -70; x -= span) xs.push(x);
  xs.forEach((x, i) => {
    const whole = i < xs.length - 2, h = whole ? deckY : i === xs.length - 2 ? 5.2 : 2.4;       // the last two piers are stumps
    block(x - pier / 2, x + pier / 2, -1.5, h, z - pier / 2, z + pier / 2);
    if (i === 0 || i >= xs.length - 2) return;
    // between this pier and the one before it: the arch's shoulders, and the channel it carries
    const s = new THREE.Shape(), half = (span - pier) / 2, mid = x + span / 2;
    s.moveTo(-half, 0); s.lineTo(-half, half); s.lineTo(half, half); s.lineTo(half, 0); s.absarc(0, 0, half, 0, PI, false); s.closePath();
    stone(new THREE.ExtrudeGeometry(s, { depth: pier, bevelEnabled: false, curveSegments: 14 }), mid, deckY - half, z - pier / 2);
  });
  const x1 = xs[0] + pier / 2, x0 = xs[xs.length - 3] - pier / 2;
  block(x0, x1, deckY, deckY + 0.5, z - 1.3, z + 1.3);                        // the channel's bed
  block(x0, x1, deckY + 0.5, deckY + 1.3, z - 1.3, z - 0.9); block(x0, x1, deckY + 0.5, deckY + 1.3, z + 0.9, z + 1.3);      // and its sides
  for (const [x, zz, s] of [[-62, -31.5, 1.6], [-66.5, -36.5, 1.2], [-59, -37, 0.9], [-69, -31, 1.0]]) { stone(new THREE.BoxGeometry(s * 1.5, s * 0.8, s), x, seabedHeight(x, zz) + s * 0.3, zz, x); posts.push({ x, z: zz, r: s * 0.75, y0: -2, y1: seabedHeight(x, zz) + s * 0.7 }); }
}

// --- the Light -----------------------------------------------------------------------------------
const LIGHT = { x: 44, z: -38, half: 4.5, thick: 1.2, top: SURF + 5 };
function buildTheLight() {
  const L = LIGHT, x0 = L.x - L.half, x1 = L.x + L.half, z0 = L.z - L.half, z1 = L.z + L.half, t = L.thick;
  const low = [L.x - 1.2, L.x + 1.2, 5], sea = (c) => [c - 1.4, c + 1.4];     // a doorway at its foot on the south side, and an opening at the waterline on every side
  // each wall in two lifts, so that the waterline openings can be cut from the upper one
  const lift = SURF - 1.6, head = SURF + 2.4;
  wall('x', x0, x1, z1 - t / 2, t, -1.5, lift, [[low[0], low[1], low[2] + 1.5]]); wall('x', x0, x1, z0 + t / 2, t, -1.5, lift);
  wall('z', z0 + t, z1 - t, x0 + t / 2, t, -1.5, lift); wall('z', z0 + t, z1 - t, x1 - t / 2, t, -1.5, lift);
  for (const zz of [z1 - t / 2, z0 + t / 2]) wall('x', x0, x1, zz, t, lift, L.top - (zz > L.z ? 0 : 1.6), [[...sea(L.x), head - lift]]);
  for (const xx of [x0 + t / 2, x1 - t / 2]) wall('z', z0 + t, z1 - t, xx, t, lift, L.top - (xx > L.x ? 0.8 : 2.4), [[...sea(L.z), head - lift]]);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(L.x + dx * L.half - 0.9, L.x + dx * L.half + 0.9, -1.5, 2.2, L.z + dz * L.half - 0.9, L.z + dz * L.half + 0.9);      // buttresses at its foot
}

// --- the Well -------------------------------------------------------------------------------------
function buildWell() {
  const W = WELL, court = 0.2, lip = 1.1;
  grounds.push((x, z) => { const r = Math.hypot(x - W.x, z - W.z); return r >= W.r && r < W.rim ? lip : r < 8.5 ? court : -Infinity; });
  // the paved court, as a ring so that the shaft stays open; the kerb round the shaft; and the shaft's own wall, seen from inside
  const ring = (r0, r1, y0, y1) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, TAU, false); const hole = new THREE.Path(); hole.absarc(0, 0, r0, 0, TAU, true); s.holes.push(hole); const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 36 }); g.rotateX(-PI / 2); stone(g, W.x, y0, W.z); };
  ring(W.rim - 0.02, 8.5, -1.5, court); ring(W.r, W.rim, -1.5, lip);
  const inside = new THREE.CylinderGeometry(W.r, W.r, -1.5 - W.bottom, 36, 1, true);       // the shaft's wall, turned inside out so that its faces look inward
  { const idx = inside.index.array, nrm = inside.attributes.normal.array; for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; } for (let i = 0; i < nrm.length; i++) nrm[i] = -nrm[i]; }
  stone(inside, W.x, (W.bottom - 1.5) / 2, W.z);
  stone(new THREE.CylinderGeometry(W.r, W.r, 0.4, 36), W.x, W.bottom - 0.2, W.z);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; column(W.x + Math.sin(a) * 6.6, W.z + Math.cos(a) * 6.6, court, i === 2 ? 2.1 : 5.4, 0.45); }
}

// --- weed --------------------------------------------------------------------------------------------
// Sea-grass on the open sand, in patches. A blade is two crossed strips that narrow to a point; all are drawn at once, and
// they lean to and fro with the water.
function buildWeed() {
  const blade = new THREE.PlaneGeometry(0.11, 1, 1, 4); blade.translate(0, 0.5, 0);
  { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - 0.85 * p.getY(i))); }
  const other = blade.clone(); other.rotateY(PI / 2);
  const geo = new THREE.BufferGeometry();
  for (const a of ['position', 'normal', 'uv']) geo.setAttribute(a, new THREE.BufferAttribute(new Float32Array([...blade.toNonIndexed().attributes[a].array, ...other.toNonIndexed().attributes[a].array]), blade.attributes[a].itemSize));
  const mat = underwater(new THREE.MeshLambertMaterial({ color: 0x86bd6c, side: THREE.DoubleSide }), 0.4), lit = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader) => {
    lit(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWaterTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float bend = position.y * position.y, here = instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.45;
        transformed.x += bend * (0.22 * sin(uWaterTime * 1.1 + here) + 0.1); transformed.z += bend * 0.14 * sin(uWaterTime * 0.8 + here * 1.7); }`);
  };
  mat.customProgramCacheKey = () => 'weed';
  const n = TOUCH ? 5000 : 10000, mesh = new THREE.InstancedMesh(geo, mat, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), r = mulberry32(9090);
  let placed = 0;
  for (let tries = 0; placed < n && tries < n * 30; tries++) {
    const x = (r() * 2 - 1) * (CITY + 14), z = (r() * 2 - 1) * (CITY + 14);
    if (Math.hypot(x, z) > CITY + 14 || fbm(x * 0.045 + 40, z * 0.045 - 17, 3) < 0.08) continue;     // only in the patches
    const bed = seabedHeight(x, z); if (groundAt(x, z) !== bed) continue;                             // and only on open sand
    p.set(x, bed - 0.05, z); q.setFromAxisAngle(up, r() * TAU); s.set(1, 0.35 + r() * r() * 1.5, 1);
    mesh.setMatrixAt(placed++, m.compose(p, q, s));
  }
  mesh.count = placed; mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false; scene.add(mesh);
}

function buildCity() {
  buildStone();
  buildRound(); buildTemple(); buildTheatre(); buildHouses(); buildArches(); buildTheLight(); buildWell();
  // fallen pieces here and there between the places
  const r = mulberry32(1212);
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU, d = 16 + r() * 56, x = Math.sin(a) * d, z = Math.cos(a) * d, bed = seabedHeight(x, z);
    if (groundAt(x, z) !== bed || boxes.some((b) => x > b.min[0] - 2 && x < b.max[0] + 2 && z > b.min[2] - 2 && z < b.max[2] + 2)) continue;
    if (r() < 0.35) fallen(x, z, bed - 0.15, r() * TAU, 2.5 + r() * 3, 0.45);
    else { const s = 0.6 + r() * 0.9; stone(new THREE.BoxGeometry(s * 1.5, s * 0.8, s), x, bed + s * 0.25, z, r() * TAU); posts.push({ x, z, r: s * 0.75, y0: bed - 1, y1: bed + s * 0.65 }); }
  }
  const mesh = new THREE.Mesh(mergeGeometries(stoneBatch, false), STONE); scene.add(mesh);
  stoneBatch.length = 0;
  buildWeed();
}
