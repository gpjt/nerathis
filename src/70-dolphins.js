// ===========================================================================
// How other visitors look here: dolphins. Each is drawn with its eyes where
// its visitor is, since that is where its visitor sees from, and the body
// lies behind them. It points the way they look, up and down as well as
// round, with its tail beating as it moves. A visitor's colour is a stripe
// along each flank.
//
// Until 2 January 2027 the middle of the body was where its visitor is, a
// metre behind where they see from, so that its nose was through whatever
// they swam up to. Nothing keeps the rest of the body out of stone: one that
// turns right round against a wall has its tail in it until it swims off.
//
// The shared code (wwwad-core's wwwad-visitors.js) keeps the list of who is
// here and hands it to drawVisitors each frame. Visitors are not colliders.
// ===========================================================================

const VISITOR_MAX = 32;                                    // how many visitors from the network are drawn at once
const DOLPHIN = { pivot: 0.5, name: 0.62, eyes: [0.045, -0.93] };      // where the tail joins the body, metres behind the middle; how far above its visitor a name goes; and where the eyes are from the middle: up, and along (the nose is toward -z)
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
  // from and sweep take a strip of it only: an angle round the body (0 is the top of the back, a quarter turn is one flank) and how far round it goes. fat lifts it off the skin.
  const length = (outline, from = 0, sweep = TAU, fat = 1) => { const g = new THREE.LatheGeometry(outline.map(([along, r]) => new THREE.Vector2(r * fat, along)), sweep === TAU ? 20 : 4, from, sweep); g.rotateX(-PI / 2); g.scale(0.9, 1, 1); g.computeVertexNormals(); return g; };
  const fin = (points, thick) => { const s = new THREE.Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); };
  const dorsal = fin([[0, 0], [0.46, 0], [0.5, 0.1], [0.34, 0.34]], 0.03); dorsal.rotateY(-PI / 2); dorsal.translate(0.015, 0.27, -0.2);      // swept back, on top
  const flipper = (side) => { const g = new THREE.ConeGeometry(0.1, 0.46, 6); g.scale(1, 1, 0.22); g.rotateX(PI / 2 + 0.5); g.rotateZ(side * 0.9); g.translate(side * 0.33, -0.2, -0.38); return g; };
  const body = mergeGeometries([
    skin(length([[-DOLPHIN.pivot, 0.2], [-0.25, 0.265], [0, 0.3], [0.45, 0.31], [0.8, 0.25], [0.98, 0.18], [1.07, 0.1], [1.16, 0.075], [1.27, 0.05], [1.31, 0]])),
    skin(dorsal), skin(flipper(1)), skin(flipper(-1)),
  ], false);
  const flukes = fin([[0, 0], [0.4, 0.2], [0.36, 0.3], [0, 0.16], [-0.36, 0.3], [-0.4, 0.2]], 0.035); flukes.rotateX(PI / 2); flukes.translate(0, 0.018, 1.18);
  // The tail carries a ball where it joins the body, so that no gap opens between the two as it beats.
  const joint = new THREE.SphereGeometry(0.199, 16, 10); joint.scale(0.9, 1, 1); joint.translate(0, 0, DOLPHIN.pivot);
  const tail = mergeGeometries([skin(length([[-1.3, 0.03], [-1.2, 0.055], [-0.9, 0.1], [-DOLPHIN.pivot, 0.2]])), skin(joint), skin(flukes)], false);
  // The stripe: a band along the upper flank on each side, from behind the eye to the flukes, in two lengths as the body is.
  const band = (outline) => mergeGeometries([length(outline, 0.95, 0.5, 1.012), length(outline, TAU - 1.45, 0.5, 1.012)], false);
  const stripeBody = band([[-DOLPHIN.pivot, 0.2], [-0.25, 0.265], [0, 0.3], [0.45, 0.31], [0.74, 0.262]]), stripeTail = band([[-1.12, 0.07], [-0.9, 0.1], [-DOLPHIN.pivot, 0.2]]);
  const eyes = mergeGeometries([1, -1].map((side) => new THREE.SphereGeometry(0.034, 10, 8).translate(side * 0.186, 0.045, -0.93)), false);

  const skinMat = underwater(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.8);
  const mesh = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, VISITOR_MAX); m.count = 0; m.frustumCulled = false; scene.add(m); return m; };
  const bodies = mesh(body, skinMat), tails = mesh(tail, skinMat), pupils = mesh(eyes, new THREE.MeshBasicMaterial({ color: 0x06121a }));
  const stripeMat = underwater(new THREE.MeshLambertMaterial(), 0.8), stripes = mesh(stripeBody, stripeMat), tailStripes = mesh(stripeTail, stripeMat);
  const all = [bodies, tails, pupils, stripes, tailStripes], nose = new THREE.Vector3(), off = new THREE.Vector3();

  const at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const M = new THREE.Matrix4(), T = new THREE.Matrix4(), beat = new THREE.Matrix4(), to = new THREE.Matrix4().makeTranslation(0, 0, DOLPHIN.pivot), fro = new THREE.Matrix4().makeTranslation(0, 0, -DOLPHIN.pivot), colour = new THREE.Color();
  drawVisitors = (list) => {
    const n = Math.min(list.length, VISITOR_MAX);
    for (let i = 0; i < n; i++) {
      const v = list[i], going = Math.hypot(v.speed, v.rise);
      v.tilt = v.pitch || 0;                                 // they point where their visitor looks, as the swimmer does
      euler.set(v.tilt, v.yaw, 0); turn.setFromEuler(euler); at.set(v.x, v.y, v.z); size.set(v.s, v.s * v.tall, v.s);
      at.sub(off.set(0, DOLPHIN.eyes[0] * size.y, DOLPHIN.eyes[1] * size.z).applyQuaternion(turn));      // the visitor is at the eyes, so the middle of the body is behind them
      // Someone whose body the eye is inside (two people at one spot, as when one has just joined in) is not drawn: the inside of a dolphin is no view.
      nose.set(0, 0, -1).applyQuaternion(turn); off.copy(camera.position).sub(at); off.addScaledVector(nose, -clamp(off.dot(nose), -1.3, 1.3));
      v.hidden = off.length() < 0.6; if (v.hidden) size.setScalar(0);
      M.compose(at, turn, size);
      bodies.setMatrixAt(i, M); pupils.setMatrixAt(i, M); stripes.setMatrixAt(i, M);
      const swing = (0.34 * Math.min(1, going / 2) * Math.sin(v.ph * 1.15) + 0.05 * Math.sin(clock * 1.3 + i)) * (REDUCED ? 0.3 : 1);      // the tail goes up and down; a little even at rest
      T.copy(M).multiply(to).multiply(beat.makeRotationX(swing)).multiply(fro); tails.setMatrixAt(i, T); tailStripes.setMatrixAt(i, T);
      colour.set(v.colour); stripes.setColorAt(i, colour); tailStripes.setColorAt(i, colour);
    }
    for (const m of all) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    return n;
  };
}
