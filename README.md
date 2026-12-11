# Nerathis

A drowned city in sunlit shallows, swum through. It is a World-wide WAD
site: an ordinary web page that draws its own 3D scene, with a shared
protocol for seeing other visitors, and portals that are plain links. It
is built on [wwwad-core](https://github.com/gpjt/wwwad-core), and is the
first site to be.

## Status

A first cut, 11 December 2026: the water, a swimmer that can be steered,
and a few stand-in ruins. It connects to its server as a watcher and
counts who is there. Not yet: the city itself, other visitors drawn (they
are to be dolphins), chat, joining in, portals. See `docs/DESIGN.md`.

## Commands

```
npm install
npx playwright install chromium     # once, for the tests; or set CHROME_PATH
npm run check                       # build + syntax check
npm test                            # build, then the tests (about a minute)
npm run shots                       # build, then pictures of the scene into shots/, to be looked at
npm run serve                       # build, then serve it on http://127.0.0.1:8768/
```

`npm install` fetches wwwad-core from GitHub. The server in it needs `uv`
(https://docs.astral.sh/uv/). The page is built to `dist/index.html`, one
file that works alone: opened with no server it is the same place, empty
of other people.

## Licence

Apache 2.0; see `LICENSE`.
