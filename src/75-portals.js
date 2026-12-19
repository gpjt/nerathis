// ===========================================================================
// The three ways out. In a doorway at the back of the temple's room, the
// Interstice, the tower with a door to every place. In the northern opening of
// the Light, at the waterline, the palace: its own door here stands in its
// lake, so both ends of that way are where land meets water. At the bottom of
// the Well, the moor. (Until 18 December 2026 the temple's doorway led to the
// palace and the Light's opening to Amagasa Street.) Each is a small picture of the other
// place, seen through moving water. The pictures are files beside the page, in
// static/pictures (docs/DESIGN.md says where each comes from): each is asked
// for as its portal is made, and until it has come the portal shows only its
// own colour. It stays so if the picture never comes.
//
// Swimming into one navigates the browser to that site, as clicking a link
// would (wwwad-core's wwwad-links.js). The links are written once, here.
// ===========================================================================

// Where each portal leads is written here, as a link's address is written in a page: the other sites' real addresses. A page built
// on a developer's machine leads to them too. (Until 14 December 2026 a file of addresses, sites.json, was written into the page by
// the build, with ports on this machine by default; decision 26 in world-wide-wad's DESIGN.md.) A test can name others (portalHref).
// arrive is the place to ask for there; back is the Place here that the browser's Back button returns a visitor to.
const PORTAL_HREF = (TEST && TEST.portalHref) || {};
const PORTALS = [
  { key: 'interstice', label: 'the Interstice', href: PORTAL_HREF.interstice || 'https://interstice.gpjt.dev/', arrive: 'nerathis-door', back: 'Interstice door',
    at: [0, 4.5, -62.55], w: 3.2, h: 5, range: 17, tint: [0.95, 0.9, 0.76], picture: 'portal-interstice.jpg', aspect: 216 / 450 },
  { key: 'palazzo', label: 'the Palazzo Lariano', href: PORTAL_HREF.palazzo || 'https://palazzo.gpjt.dev/', arrive: 'nerathis-door', back: 'Palazzo door',
    at: [LIGHT.x, SURF + 0.4, LIGHT.z - LIGHT.half + LIGHT.thick / 2], w: 2.8, h: 4, range: 11, tint: [1.0, 0.86, 0.6], picture: 'portal-palazzo.jpg', aspect: 328 / 400, twoSided: true },
  { key: 'hainmoor', label: 'Hainmoor', href: PORTAL_HREF.hainmoor || 'https://hainmoor.gpjt.dev/', arrive: 'nerathis-gate', back: 'Hainmoor door',
    at: [WELL.x, WELL.bottom + 0.2, WELL.z], w: WELL.r * 2, h: WELL.r * 2, range: 22, tint: [0.78, 0.84, 0.8], picture: 'portal-hainmoor.jpg', aspect: 328 / 400, flat: true },
];

const portalClock = { value: 0 }, portalFog = { value: 0 };
function buildPortals() {
  // the temple's doorway: a frame of stone against the back wall of the room, for the picture to stand in
  block(-2.1, -1.6, TEMPLE.top, 7.5, -62.6, -62.3); block(1.6, 2.1, TEMPLE.top, 7.5, -62.6, -62.3); block(-2.1, 2.1, 7, 7.5, -62.6, -62.3);
  for (const p of PORTALS) {
    const mat = new THREE.ShaderMaterial({
      side: p.twoSided ? THREE.DoubleSide : THREE.FrontSide,
      uniforms: { uTime: portalClock, uPic: { value: null }, uHas: { value: 0 }, uAspect: { value: p.aspect }, uSize: { value: new THREE.Vector2(p.w, p.h) }, uRound: { value: p.flat ? 1 : 0 },
        uTint: { value: new THREE.Color().setRGB(p.tint[0], p.tint[1], p.tint[2]) }, uWater: { value: scene.fog.color }, uDensity: portalFog },
      vertexShader: /* glsl */`
        varying vec2 vUv; varying float vDepth;
        void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform float uHas; uniform float uAspect; uniform float uRound; uniform float uDensity; uniform vec2 uSize; uniform vec3 uTint; uniform vec3 uWater; uniform sampler2D uPic;
        varying vec2 vUv; varying float vDepth;
        void main() {
          vec2 d = (vUv - 0.5) * uSize;                                              // metres from the middle
          float edge = uRound > 0.5 ? uSize.x * 0.5 - length(d) : min(uSize.x * 0.5 - abs(d.x), uSize.y * 0.5 - abs(d.y));       // metres in from the frame
          if (edge < 0.0) discard;
          vec2 q = d + vec2(sin(d.y * 2.3 + uTime * 0.9), cos(d.x * 2.9 + uTime * 0.7)) * 0.045;       // the picture swims, seen through water
          float tall = max(uSize.y, uSize.x / uAspect);                               // the picture fills the opening, cut down to its middle
          vec3 pic = texture2D(uPic, clamp(0.5 + q / vec2(tall * uAspect, tall), 0.004, 0.996)).rgb;
          float shimmer = 0.5 + 0.5 * sin(d.x * 3.1 + d.y * 2.2 + uTime * 1.6);
          vec3 col = mix(uTint * 0.5, pic * 1.15 + uTint * 0.06, uHas);
          col += uTint * exp(-edge * 4.5) * (0.45 + 0.25 * shimmer);                  // light from the other side, strongest round the frame
          float fog = 1.0 - exp(-uDensity * uDensity * vDepth * vDepth * 0.3);        // it carries further through the water than stone does
          gl_FragColor = vec4(mix(col, uWater, fog), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    // The view through it. wwwadStatic (wwwad-core) gives the picture's address from the name place.json gives its folder. The
    // picture is asked for now and shown when it comes (uHas); a picture that never comes is no error, and the portal works without.
    const address = wwwadStatic('pictures', p.picture);
    arriving.push(new Promise((settled) => {
      const pic = new THREE.TextureLoader().load(address, () => { mat.uniforms.uHas.value = 1; settled(true); }, undefined, () => settled(false));
      pic.colorSpace = THREE.SRGBColorSpace; mat.uniforms.uPic.value = pic;
    }));
    p.field = mat;       // kept for the tests, which ask whether each portal has its picture
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), mat);
    if (p.flat) sheet.rotation.x = -PI / 2;                 // lying on the bottom of the shaft, looking up
    sheet.position.set(p.at[0], p.at[1], p.at[2]); scene.add(sheet);
  }
  animated.push((t) => { portalClock.value = t; portalFog.value = scene.fog.density; });
}

// Called every frame while swimming: say where a portal leads as the visitor comes toward it, and take them there when they swim in.
function portalFrame() {
  if (portalWays.leaving) return;
  const cp = Math.cos(P.pitch), fx = -Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;      // the way the visitor is looking
  let near = null, through = null;
  for (const p of PORTALS) {
    const dx = p.at[0] - P.x, dy = p.at[1] - P.y, dz = p.at[2] - P.z, d = Math.hypot(dx, dy, dz);
    if (d < p.range && (dx * fx + dy * fy + dz * fz) / Math.max(d, 0.01) > 0.5) near = p;       // coming toward it and looking at it, not with their back to it having just arrived
  }
  const [tower, palace, moor] = PORTALS;
  if (P.z < -61.95 && Math.abs(P.x) < 1.5 && P.y > TEMPLE.top && P.y < 7 && P.z > -63) through = tower;      // up against the picture in the temple's doorway
  if (Math.abs(P.z - palace.at[2]) < 0.4 && Math.abs(P.x - palace.at[0]) < 1.3 && Math.abs(P.y - palace.at[1]) < 2) through = palace;      // in the Light's northern opening, from inside or out
  if (Math.hypot(P.x - WELL.x, P.z - WELL.z) < WELL.r && P.y < WELL.bottom + 1.3) through = moor;      // at the bottom of the Well
  portalWays.frame(near, through);
}
// What happens on swimming in is core's (wwwad-links.js); this is what it needs from Nerathis.
const portalWays = wwwadPortals({
  sign: $('door'),
  identity: () => net.identity(),
  onStep(portal, url) { if (TEST) window.__dbg.portalTaken = url.href; return !(TEST && !TEST.portals); },       // under test, only go when the test asks for it
  onLeave() { $('fade').classList.add('on'); if (document.pointerLockElement) document.exitPointerLock(); net.leave(); },
  onReturn(portal) { $('fade').classList.remove('on'); goTo(PLACES.findIndex((p) => p[0] === portal.back)); net.enter(); },
});
