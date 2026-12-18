import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------
// Nerathis: a drowned city in sunlit shallows. Nobody walks here: a visitor
// swims, wherever they look, and can come up through the surface into the air.
// Everything is made by this page when it opens. Units are metres. +Y is up;
// north is -Z. The sea's surface is at y = SURF and the seabed is near y = 0.
// ---------------------------------------------------------------------------

const TEST = window.__NERATHIS_TEST__ || null;       // set only by the headless tests
// Files that arrive after the page: the views through the portals (75-portals.js), which are pictures served beside it. One
// promise a file, settled when the file has come or been given up; none ever fails. The tools that take pictures wait for
// them all (__dbg.loaded in 90-main.js), so that a picture shows the same thing each time.
const arriving = [];
const canvas = document.getElementById('view');
const TOUCH = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

const Q = {                                          // quality tier: phones get the lighter one
  maxPixelRatio: TOUCH ? 1.75 : 2,
  seabedN: TOUCH ? 120 : 180,
  specks: TOUCH ? 900 : 1600,
  rays: TOUCH ? 22 : 36,
};
if (TEST) Object.assign(Q, { maxPixelRatio: 1 }, TEST.q || {});

// --- small maths helpers ------------------------------------------------------
const PI = Math.PI, TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261211);                   // one seeded stream: the scene is the same on every load
const rr = (a, b) => a + (b - a) * rand();

// --- gradient noise -----------------------------------------------------------
const _perm = new Uint8Array(512);
{
  const p = new Uint8Array(256); for (let i = 0; i < 256; i++) p[i] = i;
  const r = mulberry32(4421);
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = p[i]; p[i] = p[j]; p[j] = t; }
  for (let i = 0; i < 512; i++) _perm[i] = p[i & 255];
}
const _gx = [1, -1, 1, -1, 1, -1, 0, 0], _gy = [1, 1, -1, -1, 0, 0, 1, -1];
function noise2(x, y) {                               // Perlin noise, roughly in [-1, 1]
  const X = Math.floor(x), Y = Math.floor(y), xf = x - X, yf = y - Y, xi = X & 255, yi = Y & 255;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const a = _perm[xi + _perm[yi]] & 7, b = _perm[xi + 1 + _perm[yi]] & 7;
  const c = _perm[xi + _perm[yi + 1]] & 7, d = _perm[xi + 1 + _perm[yi + 1]] & 7;
  const n00 = _gx[a] * xf + _gy[a] * yf, n10 = _gx[b] * (xf - 1) + _gy[b] * yf;
  const n01 = _gx[c] * xf + _gy[c] * (yf - 1), n11 = _gx[d] * (xf - 1) + _gy[d] * (yf - 1);
  const p = n00 + u * (n10 - n00), q = n01 + u * (n11 - n01);
  return (p + v * (q - p)) * 1.5;
}
function fbm(x, y, oct = 4) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); n += a; a *= 0.5; f *= 2.02; }
  return s / n;
}

// --- the shape of the place ----------------------------------------------------
const SURF = 16;                                     // the sea's surface
const CITY = 78;                                     // the city lies within this radius of the middle
const EDGE = 104;                                    // nobody swims further out than this: past the city the seabed falls away into deep water

// --- renderer, scene, camera ----------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;       // keeps the water's blue-green as painted; the filmic curve the other sites use greys it
renderer.toneMappingExposure = 1.0;
let pixelRatio = Math.min(window.devicePixelRatio || 1, Q.maxPixelRatio);
renderer.setPixelRatio(pixelRatio);

// Under the surface the water is the sky, the horizon and the edge, as the fog is on Hainmoor: a column 30 m off is clear,
// one 70 m off is a shadow. Above the surface the air is clear to the horizon. waterFrame (20-water.js) swaps between the two.
const scene = new THREE.Scene();
const WATER = new THREE.Color(0x35b3b8), AIR = new THREE.Color(0xbfe3ee);
const WATER_DENSITY = 0.02, AIR_DENSITY = 0.0011;
scene.fog = new THREE.FogExp2(WATER.clone(), WATER_DENSITY);       // what lies behind everything is drawn by the sky dome (20-water.js), which under water is the water's colour

const camera = new THREE.PerspectiveCamera(64, 1, 0.12, 4000);
camera.rotation.order = 'YXZ';

const SUN = new THREE.Vector3(0.38, 0.84, 0.39).normalize();     // high in the south-east

const animated = [];                                 // functions called every frame with (clock, dt)
const boxes = [], posts = [];                        // what a swimmer cannot pass through: boxes { min: [x, y, z], max: [x, y, z] } and upright posts { x, z, r, y0, y1 }
