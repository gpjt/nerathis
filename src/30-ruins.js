// ===========================================================================
// What stands in the water. FOR NOW THIS IS A STAND-IN: a paved round, a ring
// of columns, a stair and one tower that breaks the surface, put here to give
// the water a scale and the swimmer something to bump into. The city itself
// is still to be designed.
// ===========================================================================

let STONE = null;
function buildStone() {
  const tex = canvasTex(256, 256, (g, w, h) => {      // pale limestone, blotched, greener where weed has taken hold
    g.fillStyle = '#d6d0bd'; g.fillRect(0, 0, w, h);
    const r = mulberry32(31);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 6 + r() * 34; g.fillStyle = r() < 0.4 ? `rgba(96,132,96,${0.05 + r() * 0.1})` : `rgba(${150 + r() * 70 | 0},${145 + r() * 60 | 0},${120 + r() * 50 | 0},${0.06 + r() * 0.12})`; g.beginPath(); g.ellipse(x, y, s, s * (0.4 + r() * 0.6), r() * PI, 0, TAU); g.fill(); }
    for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(60,60,50,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 1, 1); }
  });
  STONE = underwater(new THREE.MeshLambertMaterial({ map: tex }), 0.9);
}

// A block of stone, and the box that stops a swimmer.
function block(x0, x1, y0, y1, z0, z1) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), STONE);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); scene.add(mesh);
  boxes.push({ min: [x0, y0, z0], max: [x1, y1, z1] });
  return mesh;
}
// An upright column: a shaft with a base and a cap.
function column(x, z, y0, height, r = 0.55) {
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r, height, 18), STONE); shaft.position.set(x, y0 + height / 2, z); scene.add(shaft);
  for (const [dy, s, t] of [[0, 1.45, 0.3], [height - 0.3, 1.4, 0.3]]) { const slab = new THREE.Mesh(new THREE.BoxGeometry(r * 2 * s, t, r * 2 * s), STONE); slab.position.set(x, y0 + dy + t / 2, z); scene.add(slab); }
  posts.push({ x, z, r: r * 1.15, y0, y1: y0 + height });
}

function buildRuins() {
  buildStone();
  const floor = 0.5;
  // the paved round in the middle
  const round = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.6, 1.4, 48), STONE); round.position.set(0, floor - 0.7, 0); scene.add(round);
  posts.push({ x: 0, z: 0, r: 13.3, y0: -2, y1: floor });
  // a ring of columns round it, two fallen
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, x = Math.sin(a) * 11.5, z = Math.cos(a) * 11.5;
    if (i === 4 || i === 9) {                                              // these two lie where they fell, pointing outward
      const lying = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.55, 6.5, 18), STONE);
      lying.position.set(Math.sin(a) * 16.2, floor + 0.45, Math.cos(a) * 16.2); lying.rotation.set(0, a, PI / 2 - 0.04, 'YXZ'); lying.rotateY(PI / 2); scene.add(lying);
      posts.push({ x: Math.sin(a) * 16.2, z: Math.cos(a) * 16.2, r: 1.1, y0: floor - 1, y1: floor + 1 });
      column(x, z, floor, 1.2);
    } else column(x, z, floor, 7.5);
  }
  // a stair down from the round on the south side
  for (let s = 0; s < 4; s++) block(-3.5, 3.5, floor - 0.35 * (s + 1), floor - 0.35 * s, 13 + s * 0.6, 13.6 + s * 0.6);
  // a tower to the north-east whose top is out of the water, with a doorway through its foot
  const tx = 24, tz = -22, half = 4.2, top = SURF + 4.5;
  block(tx - half, tx + half, -1, top, tz - half, tz - half + 1);         // north wall
  block(tx - half, tx - half + 1, -1, top, tz - half, tz + half);        // west wall
  block(tx + half - 1, tx + half, -1, top, tz - half, tz + half);        // east wall
  block(tx - half, tx - 1.3, -1, top, tz + half - 1, tz + half);         // south wall, either side of the doorway
  block(tx + 1.3, tx + half, -1, top, tz + half - 1, tz + half);
  block(tx - 1.3, tx + 1.3, 4.2, top, tz + half - 1, tz + half);         // and over it
}
