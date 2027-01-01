# Nerathis

A drowned city in sunlit shallows, swum through. It is a World-wide WAD
site: an ordinary web page that draws its own 3D scene, with a shared
protocol for seeing other visitors, and portals that are plain links. It
is built on [wwwad-core](https://github.com/gpjt/wwwad-core), and is the
first site to be.

## Status

11 December 2026: the water, a swimmer that can be steered, and the city
(a temple, a theatre, houses, an aqueduct, a tower and a well round a
paved circle). Other visitors are dolphins; signing in, joining in and chat
work as on the other sites. There is a Places menu, three portals lead out, to the
Interstice (the tower with a door to every site), the Palazzo Lariano
and Hainmoor, and each of those has a portal here.

The portals lead to the other sites' real addresses, which are written
in the source as a link's is in a page; so do those of a page built on
a developer's machine. After a `git pull` that changes `package.json`, run
`npm install` before building. Since then it has gained voice chat
(21 December 2026), sign-in for anyone with a Google account and a
link to a privacy page (30 December), and tours, links that open the
page alone at a view (`?tour=city`, 1 January 2027). See
`docs/DESIGN.md`; `docs/DEPLOY.md` is how it is deployed, at
`nerathis.gpjt.dev` (by Giles, first on 12 December 2026).

## Commands

```
npm install
npx playwright install chromium     # once, for the tests; or set CHROME_PATH
npm run check                       # build + syntax check
npm test                            # build, then the tests (some minutes; longer if another site's tests are running)
npm run test:tour                   # one part of it: the tours
npm run shot -- '<spec>'            # build, then one picture of your own, to be looked at
npm run shots                       # build, then pictures of the scene into shots/, to be looked at
npm run serve                       # build, then serve it on http://127.0.0.1:8768/
```

`npm install` fetches wwwad-core from GitHub. The server in it needs `uv`
(https://docs.astral.sh/uv/). The page is built to `dist/index.html`, one
file. Beside it go three pictures, the views through the portals
(`static/pictures/`, which `place.json` lists): the page asks for them
once it has started, and a portal whose picture does not come shows
only its own colour. With the server unreachable it is the same place,
empty of other people.

## Licence

Apache 2.0; see `LICENSE`.
