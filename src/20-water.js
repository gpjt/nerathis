// ===========================================================================
// The water: its colour and reach, the light that comes down through it, the
// seabed, the surface seen from below and from above, and the sky over it.
// ===========================================================================

const waterTime = { value: 0 };                      // one clock for every shader that ripples

// --- the seabed ----------------------------------------------------------------------
// Low dunes under the city, and past it a slope down into water too deep to see the bottom of.
function seabedHeight(x, z) {
  const r = Math.hypot(x, z);
  const dunes = 1.1 * fbm(x * 0.021, z * 0.021, 4) + 0.25 * noise2(x * 0.11, z * 0.11);
  const flat = smoothstep(76, 58, r);                // the city's ground was levelled when it was built
  const fall = r > CITY ? -Math.pow((r - CITY) * 0.16, 1.7) : 0;
  return dunes * (1 - 0.82 * flat) + fall;
}

// Light that has come through a rippling surface falls in a net of bright lines. Any material given to this is lit that way on
// what faces up, below the surface, fading with depth. It also keeps the world position, which the lines are laid out by.
const CAUSTIC_GLSL = `
uniform float uWaterTime;
varying vec3 vWorldAt; varying vec3 vWorldUp;
float caustic(vec2 p, float t) {
  vec2 q = p * 0.42; float c = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    q += 0.6 * vec2(sin(q.y * 1.6 + t * 0.55 + fi * 1.3), cos(q.x * 1.4 - t * 0.45 + fi * 2.1));
    c += 1.0 / (0.3 + abs(sin(q.x + q.y * 0.7 + t * 0.25 + fi) * 2.4));
  }
  return clamp(c / 3.0 - 0.62, 0.0, 1.5);
}`;
// o.triplanar: lay the material's texture by position in the world, this many repeats to a metre, so that it is the same size on
// every block whatever the block's shape. o.hole: { x, z, r }, a round hole through which nothing is drawn (the well, in the seabed).
function underwater(material, strength = 1, o = {}) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterTime;
    shader.uniforms.uCaustic = { value: strength };
    shader.uniforms.uSurf = { value: SURF };
    shader.uniforms.uLay = { value: o.triplanar || 0 };
    shader.uniforms.uHole = { value: o.hole ? new THREE.Vector3(o.hole.x, o.hole.z, o.hole.r) : new THREE.Vector3(0, 0, -1) };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldAt; varying vec3 vWorldUp;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
          #ifdef USE_INSTANCING
            wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
          #endif
          vWorldAt = (modelMatrix * wp).xyz; vWorldUp = normalize(mat3(modelMatrix) * wn); }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uCaustic; uniform float uSurf; uniform float uLay; uniform vec3 uHole;' + CAUSTIC_GLSL)
      .replace('#include <map_fragment>', `
        if (uHole.z > 0.0 && distance(vWorldAt.xz, uHole.xy) < uHole.z) discard;
        #ifdef USE_MAP
          if (uLay > 0.0) {
            vec3 w = abs(vWorldUp); w /= (w.x + w.y + w.z);
            diffuseColor *= texture2D(map, vWorldAt.zy * uLay) * w.x + texture2D(map, vWorldAt.xz * uLay) * w.y + texture2D(map, vWorldAt.xy * uLay) * w.z;
          } else diffuseColor *= texture2D(map, vMapUv);
        #endif`)
      .replace('#include <opaque_fragment>', `{ float depth = uSurf - vWorldAt.y;
          float lit = smoothstep(-0.15, 0.6, vWorldUp.y) * step(0.0, depth) * exp(-depth * 0.045);
          outgoingLight += diffuseColor.rgb * caustic(vWorldAt.xz + vWorldAt.y * 0.35, uWaterTime) * uCaustic * lit; }
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'underwater';       // one program serves them all: what differs is in the uniforms
  return material;
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (repeat) t.repeat.set(repeat, repeat);
  return t;
}

function buildSeabed() {
  const size = 2 * (EDGE + 60), n = Q.seabedN, geo = new THREE.PlaneGeometry(size, size, n, n);
  geo.rotateX(-PI / 2);
  const at = geo.attributes.position;
  for (let i = 0; i < at.count; i++) at.setY(i, seabedHeight(at.getX(i), at.getZ(i)));
  geo.computeVertexNormals();
  const sand = canvasTex(256, 256, (g, w, h) => {      // pale sand, speckled, with faint ripple marks
    g.fillStyle = '#d9d2b0'; g.fillRect(0, 0, w, h);
    const r = mulberry32(77);
    for (let i = 0; i < 5200; i++) { const v = 150 + (r() * 90) | 0; g.fillStyle = `rgba(${v + 10},${v},${v - 40},${0.12 + r() * 0.2})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    g.strokeStyle = 'rgba(120,110,80,0.10)'; g.lineWidth = 3;
    for (let y = 0; y < h; y += 16) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 4 * Math.sin((x / w) * TAU * 2 + y)); g.stroke(); }
  }, size / 6);
  const mesh = new THREE.Mesh(geo, underwater(new THREE.MeshLambertMaterial({ map: sand }), 1.25, { hole: WELL }));
  scene.add(mesh);
}

// --- the surface, from below and from above ----------------------------------------------
// One flat sheet at y = SURF, drawn twice. From below it is a bright rippling ceiling, brightest straight overhead where the
// sky shows through, and darkening to the water's own colour toward the distance, where it only reflects what is under it.
// From above it is the sea: the sky's colour at the horizon, the water's own underfoot, and the sun on the ripples.
const RIPPLE_GLSL = `
uniform float uWaterTime;
float ripple(vec2 p, float t) {
  vec2 q = p; float h = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    h += a * sin(q.x * 0.9 + t * (0.9 + fi * 0.21) + 1.7 * sin(q.y * 0.6 - t * 0.4 + fi));
    q = mat2(0.8, -0.6, 0.6, 0.8) * q * 1.7; a *= 0.55;
  }
  return h;
}
vec3 rippleNormal(vec2 p, float t) {                // the tilt of the surface at p: enough to shade by, not real waves
  float e = 0.12, h = ripple(p, t);
  return normalize(vec3(ripple(p + vec2(e, 0.0), t) - h, e * 4.5, ripple(p + vec2(0.0, e), t) - h));
}`;
const surfaces = [];
function buildSurface() {
  const geo = new THREE.PlaneGeometry(5200, 5200); geo.rotateX(-PI / 2);
  const vertex = `varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const below = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { uWaterTime: waterTime, uWater: { value: scene.fog.color }, uSun: { value: SUN }, uDensity: { value: WATER_DENSITY } },      // under water the fog's colour is the water's
    vertexShader: vertex,
    fragmentShader: `varying vec3 vAt; uniform vec3 uWater; uniform vec3 uSun; uniform float uDensity;` + RIPPLE_GLSL + `
      void main() {
        vec3 toEye = cameraPosition - vAt; float dist = length(toEye); vec3 v = toEye / dist;
        vec3 n = rippleNormal(vAt.xz * 0.55, uWaterTime);
        float up = clamp(-v.y, 0.0, 1.0);                                   // 1 looking straight up at it
        float window = smoothstep(0.58, 0.92, up + (n.x + n.z) * 0.13);     // the round window overhead through which the sky is seen
        vec3 sky = mix(vec3(0.5, 0.86, 0.9), vec3(0.8, 0.97, 0.98), window * window);
        float glint = pow(max(0.0, dot(normalize(vec3(n.x * 1.6, 1.0, n.z * 1.6)), normalize(uSun + vec3(-v.x, 0.0, -v.z) * 0.5))), 60.0);
        vec3 mirror = uWater * (0.72 + 0.35 * (n.x + n.z));                 // outside the window: a wavering reflection of the water below
        vec3 col = mix(mirror, sky, window) + glint * window * 0.6;
        float fog = 1.0 - exp(-uDensity * uDensity * dist * dist * 0.55);   // it is brighter than the things in the water, and shows further
        gl_FragColor = vec4(mix(col, uWater, fog), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const above = new THREE.ShaderMaterial({
    side: THREE.FrontSide, uniforms: { uWaterTime: waterTime, uSun: { value: SUN }, uAir: { value: AIR } },
    vertexShader: vertex,
    fragmentShader: `varying vec3 vAt; uniform vec3 uSun; uniform vec3 uAir;` + RIPPLE_GLSL + `
      void main() {
        vec3 toEye = cameraPosition - vAt; float dist = length(toEye); vec3 v = toEye / dist;
        float calm = 1.0 / (1.0 + dist * 0.02);                             // far off the ripples blur into a sheen
        vec3 n = normalize(mix(vec3(0.0, 1.0, 0.0), rippleNormal(vAt.xz * 0.55, uWaterTime), 0.25 + 0.75 * calm));
        float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0);
        vec3 deep = vec3(0.05, 0.42, 0.47), shallow = vec3(0.16, 0.66, 0.66);
        vec3 water = mix(deep, shallow, clamp(v.y * 1.3, 0.0, 1.0));        // looking down into it, the pale city shows as a lighter green
        vec3 sky = mix(uAir, vec3(0.42, 0.7, 0.9), clamp(reflect(-v, n).y, 0.0, 1.0));
        float sun = pow(max(0.0, dot(reflect(-v, n), uSun)), 220.0) * 3.0 + pow(max(0.0, dot(reflect(-v, n), uSun)), 24.0) * 0.25;
        vec3 col = mix(water, sky, 0.12 + 0.88 * fres) + sun * vec3(1.0, 0.96, 0.85);
        col = mix(col, uAir, smoothstep(600.0, 2400.0, dist));              // and the far sea meets the sky
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for (const m of [below, above]) { const mesh = new THREE.Mesh(geo, m); mesh.position.y = SURF; mesh.frustumCulled = false; scene.add(mesh); surfaces.push(mesh); }
}

// --- the sky ----------------------------------------------------------------------------------
const skyUnder = { value: 1 };
function buildSky() {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uSun: { value: SUN }, uAir: { value: AIR }, uUnder: skyUnder, uWater: { value: scene.fog.color } },
    vertexShader: `varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uSun; uniform vec3 uAir; uniform float uUnder; uniform vec3 uWater;
      void main() {
        vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uAir, vec3(0.3, 0.6, 0.9), pow(h, 0.6));
        float s = max(0.0, dot(d, uSun));
        col += vec3(1.0, 0.95, 0.8) * (pow(s, 900.0) * 6.0 + pow(s, 12.0) * 0.22);
        col = mix(col, uWater, uUnder);                                      // under water, what lies behind everything is water
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -1; dome.frustumCulled = false;
  animated.push(() => dome.position.copy(camera.position));
  scene.add(dome);
}

// --- light -----------------------------------------------------------------------------------
let sunLight = null, skyLight = null;
function buildLight() {
  skyLight = new THREE.HemisphereLight(0xd8fbf4, 0x2f8f93, 2.0);
  sunLight = new THREE.DirectionalLight(0xfff3d6, 2.2); sunLight.position.copy(SUN).multiplyScalar(100);
  scene.add(skyLight, sunLight);
}

// Shafts of sunlight slanting down from the surface: tall thin sheets that turn to face the swimmer and come and go.
function buildRays() {
  const tex = canvasTex(64, 256, (g, w, h) => {
    const down = g.createLinearGradient(0, 0, 0, h); down.addColorStop(0, 'rgba(255,255,255,1)'); down.addColorStop(0.55, 'rgba(255,255,255,0.35)'); down.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = down; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const across = g.createLinearGradient(0, 0, w, 0); across.addColorStop(0, 'rgba(0,0,0,0)'); across.addColorStop(0.5, 'rgba(0,0,0,1)'); across.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = across; g.fillRect(0, 0, w, h);
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const height = SURF + 3, geo = new THREE.PlaneGeometry(1, height); geo.translate(0, -height / 2, 0);      // hung from its top edge
  const lean = Math.atan2(Math.hypot(SUN.x, SUN.z), SUN.y), toward = Math.atan2(SUN.x, SUN.z);
  const rays = [];
  for (let i = 0; i < Q.rays; i++) {
    const a = rr(0, TAU), r = Math.sqrt(rand()) * (CITY + 10);
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xe8fff4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const sheet = new THREE.Mesh(geo, mat), pivot = new THREE.Group(), turn = new THREE.Group();
    sheet.scale.x = rr(1.2, 3.6); turn.add(sheet); pivot.add(turn);
    pivot.position.set(Math.cos(a) * r, SURF, Math.sin(a) * r);
    pivot.rotation.set(0, toward, 0); pivot.rotateX(-lean);            // its length lies along the sun's rays
    scene.add(pivot); rays.push({ mat, turn, pivot, phase: rr(0, TAU), rate: rr(0.15, 0.4), peak: rr(0.05, 0.13) });
  }
  const eye = new THREE.Vector3();
  animated.push((clock) => {
    const under = camera.position.y < SURF;
    for (const ray of rays) {
      eye.copy(camera.position); ray.pivot.worldToLocal(eye);
      ray.turn.rotation.y = Math.atan2(eye.x, eye.z);                    // turn about its own length to face the eye
      const near = Math.hypot(camera.position.x - ray.pivot.position.x, camera.position.z - ray.pivot.position.z);
      ray.mat.opacity = under ? ray.peak * (0.55 + 0.45 * Math.sin(clock * ray.rate + ray.phase)) * smoothstep(2, 9, near) * smoothstep(70, 40, near) : 0;
      ray.pivot.visible = ray.mat.opacity > 0.002;
    }
  });
}

// Specks adrift in the water, which show that one is moving. They fill a box round the swimmer and wrap at its sides.
function buildSpecks() {
  const n = Q.specks, box = 26, at = new Float32Array(n * 3), home = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) home[i] = rr(0, box);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const dot = canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const mat = new THREE.PointsMaterial({ map: dot, color: 0xeafff6, size: 0.075, sizeAttenuation: true, transparent: true, opacity: 0.6, depthWrite: false });
  const points = new THREE.Points(geo, mat); points.frustumCulled = false; scene.add(points);
  const wrap = (v, c) => c + ((((v - c) % box) + box * 1.5) % box) - box / 2;
  animated.push((clock) => {
    const c = camera.position, drift = clock * 0.06;
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      at[j] = wrap(home[j] + drift, c.x); at[j + 2] = wrap(home[j + 2] + drift * 0.6, c.z);
      const y = wrap(home[j + 1] - drift * 0.5, c.y); at[j + 1] = y > SURF - 0.15 ? 2 * (SURF - 0.15) - y : y;      // none above the surface
    }
    geo.attributes.position.needsUpdate = true;
    points.visible = c.y < SURF + 0.5;
  });
}

// --- under or over ------------------------------------------------------------------------------
// The water's colour and reach when the eye is under the surface; clear air when it is above.
let drained = false;                                 // a test's view of the city with the sea taken away, to see its plan
function waterFrame(clock) {
  waterTime.value = clock;
  const under = camera.position.y < SURF && !drained;
  scene.fog.color.copy(under ? WATER : AIR);
  if (under) { const deep = clamp((SURF - camera.position.y) / 30, 0, 1); scene.fog.color.multiplyScalar(1 - 0.22 * deep); }      // a little darker further down
  scene.fog.density = under ? WATER_DENSITY : AIR_DENSITY;
  for (const m of surfaces) m.visible = !drained;
  skyLight.intensity = under ? 2.0 : 1.9; sunLight.intensity = under ? 2.2 : 2.6;
  skyUnder.value = under ? 1 : 0;
  document.body.dataset.where = under ? 'under' : 'over';
}
