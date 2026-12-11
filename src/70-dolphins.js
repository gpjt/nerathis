// ===========================================================================
// How other visitors look here: dolphins. Each is drawn where its visitor is
// (the middle of the body), heading the way they face, tilted by whether they
// are rising or diving, with its tail beating as it moves. A visitor's colour
// is the colour of its eyes.
//
// The shared code (wwwad-core's wwwad-visitors.js) keeps the list of who is
// here and hands it to drawVisitors each frame. Visitors are not colliders.
// ===========================================================================

const VISITOR_MAX = 32;                                    // how many visitors from the network are drawn at once
const DOLPHIN = { pivot: 0.5, name: 0.62 };                // where the tail joins the body, metres behind the middle; and how far above the middle a name goes
let drawVisitors = () => 0;                                // set by buildVisitors; draws the visitors in the list and says how many

function buildVisitors() {
  const BACK = [0.36, 0.5, 0.6], BELLY = [0.9, 0.95, 0.96];
  // Grey-blue above and pale below, by which way each part of the skin faces.
  const skin = (g) => {
    const smooth = !!g.index, geo = smooth ? g.toNonIndexed() : g; if (!smooth) geo.computeVertexNormals(); geo.deleteAttribute('uv');      // a lathed length keeps its rounded shading; a fin is flat
    const n = geo.attributes.normal, p = geo.attributes.position, c = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) { const t = smoothstep(-0.35, 0.3, n.getY(i) * 0.6 + p.getY(i) * 1.6); for (let k = 0; k < 3; k++) c[i * 3 + k] = lerp(BELLY[k], BACK[k], t); }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return geo;
  };
  // A length of the body, turned on a lathe from its outline: [how far along, from the tail (-) to the nose (+); how thick]. It lies along z with the nose toward -z.
  const length = (outline) => { const g = new THREE.LatheGeometry(outline.map(([along, r]) => new THREE.Vector2(r, along)), 20); g.rotateX(-PI / 2); g.scale(0.9, 1, 1); g.computeVertexNormals(); return g; };
  const fin = (points, thick) => { const s = new THREE.Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); };
  const dorsal = fin([[0, 0], [0.46, 0], [0.5, 0.1], [0.34, 0.34]], 0.03); dorsal.rotateY(-PI / 2); dorsal.translate(0.015, 0.27, -0.2);      // swept back, on top
  const flipper = (side) => { const g = new THREE.ConeGeometry(0.1, 0.46, 6); g.scale(1, 1, 0.22); g.rotateX(PI / 2 + 0.5); g.rotateZ(side * 0.9); g.translate(side * 0.33, -0.2, -0.38); return g; };
  const body = mergeGeometries([
    skin(length([[-DOLPHIN.pivot, 0.2], [-0.25, 0.265], [0, 0.3], [0.45, 0.31], [0.8, 0.25], [0.98, 0.18], [1.07, 0.1], [1.16, 0.075], [1.27, 0.05], [1.31, 0]])),
    skin(dorsal), skin(flipper(1)), skin(flipper(-1)),
  ], false);
  const flukes = fin([[0, 0], [0.4, 0.2], [0.36, 0.3], [0, 0.16], [-0.36, 0.3], [-0.4, 0.2]], 0.035); flukes.rotateX(PI / 2); flukes.translate(0, 0.018, 1.18);
  const tail = mergeGeometries([skin(length([[-1.3, 0.03], [-1.2, 0.055], [-0.9, 0.1], [-DOLPHIN.pivot, 0.2]])), skin(flukes)], false);
  const eyes = mergeGeometries([1, -1].map((side) => new THREE.SphereGeometry(0.05, 10, 8).translate(side * 0.172, 0.045, -0.93)), false);
  const eyeDark = mergeGeometries([1, -1].map((side) => new THREE.SphereGeometry(0.024, 8, 6).translate(side * 0.212, 0.048, -0.945)), false);      // the pupil, so that the colour reads as an eye

  const skinMat = underwater(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.8);
  const mesh = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, VISITOR_MAX); m.count = 0; m.frustumCulled = false; scene.add(m); return m; };
  const bodies = mesh(body, skinMat), tails = mesh(tail, skinMat), irises = mesh(eyes, new THREE.MeshBasicMaterial()), pupils = mesh(eyeDark, new THREE.MeshBasicMaterial({ color: 0x06121a }));

  const at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const M = new THREE.Matrix4(), T = new THREE.Matrix4(), beat = new THREE.Matrix4(), to = new THREE.Matrix4().makeTranslation(0, 0, DOLPHIN.pivot), fro = new THREE.Matrix4().makeTranslation(0, 0, -DOLPHIN.pivot), colour = new THREE.Color();
  drawVisitors = (list) => {
    const n = Math.min(list.length, VISITOR_MAX);
    for (let i = 0; i < n; i++) {
      const v = list[i], going = Math.hypot(v.speed, v.rise);
      // Nose up when rising, down when diving: the server says only which way a visitor faces along the ground, so the tilt is worked out from how they move.
      v.tilt = (v.tilt || 0) + (clamp(Math.atan2(v.rise, Math.max(v.speed, 0.6)), -1.25, 1.25) * Math.min(1, going / 0.8) - (v.tilt || 0)) * 0.12;
      euler.set(v.tilt, v.yaw, 0); turn.setFromEuler(euler); at.set(v.x, v.y, v.z); size.set(v.s, v.s * v.tall, v.s);
      M.compose(at, turn, size);
      bodies.setMatrixAt(i, M); irises.setMatrixAt(i, M); pupils.setMatrixAt(i, M);
      const swing = (0.34 * Math.min(1, going / 2) * Math.sin(v.ph * 1.15) + 0.05 * Math.sin(clock * 1.3 + i)) * (REDUCED ? 0.3 : 1);      // the tail goes up and down; a little even at rest
      T.copy(M).multiply(to).multiply(beat.makeRotationX(swing)).multiply(fro); tails.setMatrixAt(i, T);
      irises.setColorAt(i, colour.set(v.colour));
    }
    for (const m of [bodies, tails, irises, pupils]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
    if (irises.instanceColor) irises.instanceColor.needsUpdate = true;
    return n;
  };
}
