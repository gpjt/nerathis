// Assemble the single-file page: wwwad-core's client code (the protocol client, the chat box, visitors, portal links), then src/*.js in name order, inlined into src/page.html.
import fs from 'node:fs';
import path from 'node:path';
const root = path.dirname(new URL(import.meta.url).pathname);
const core = (...f) => fs.readFileSync(path.join(root, 'node_modules', 'wwwad-core', ...f), 'utf8');
const parts = fs.readdirSync(path.join(root, 'src')).filter((f) => f.endsWith('.js')).sort();
// The views through the portals: small pictures of the other places, carried in the page, because code here cannot draw another
// site's scene. They are copies of the pictures those sites show of each other (world-wide-wad: scenes/hainmoor/src/portal-palazzo.jpg
// and portal-amagasa.jpg, scenes/palazzo/src/portal-hainmoor.jpg); each of those sites' build.mjs says how its pictures are rendered.
const data = (f) => `'data:image/jpeg;base64,${fs.readFileSync(path.join(root, 'src', f)).toString('base64')}'`;
const built = ['palazzo', 'amagasa', 'hainmoor'].map((n) => `const PICTURE_${n.toUpperCase()} = ${data('portal-' + n + '.jpg')};`).join('\n');
const code = [...['wwwad.js', 'wwwad-chat.js', 'wwwad-visitors.js', 'wwwad-links.js'].map((f) => core('client', f)), built, ...parts.map((f) => fs.readFileSync(path.join(root, 'src', f), 'utf8'))].join('\n');
const page = fs.readFileSync(path.join(root, 'src', 'page.html'), 'utf8');
if (!page.includes('/*__CODE__*/')) throw new Error('placeholder missing');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'app.mjs'), code);                 // for `node --check`
fs.writeFileSync(path.join(root, 'dist', 'index.html'), page.replace('/*__CODE__*/', () => code));
console.log(`built dist/index.html from ${parts.length} parts and the shared code, ${(code.length / 1024).toFixed(1)} KB of script`);
