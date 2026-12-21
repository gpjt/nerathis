# Nerathis

A drowned city one swims through: a World-wide WAD site, built on
`wwwad-core`. Read `docs/DESIGN.md` before changing anything: it says what
the place is, what has been decided, and what building it has shown about
core. The project's wider decisions are in `DESIGN.md` of the
`world-wide-wad` repository (decisions 23 and 24 are why this repository
exists); the protocol is `node_modules/wwwad-core/docs/PROTOCOL.md`.

## State of the repo

- So far (11 December 2026): the water, a swimmer, the city, other
  visitors as dolphins (their colour is a flank stripe; they point where
  their visitor looks, by the protocol's `pitch`), and signing in, joining in and chat from core.
  A Places menu and three portals out (`src/75-portals.js`): to the
  Interstice (the hub: decision 31 in `world-wide-wad`'s design note),
  the palace and the moor, each of which has a portal here. Until 18
  December 2026 they led to the palace, Amagasa Street and the moor;
  `docs/DESIGN.md`, "The portals, changed on 18 December 2026", has
  what moved. Deployed
  at `nerathis.gpjt.dev` by Giles on 12 December 2026.
- **Voice chat** (21 December 2026): `src/62-voice.js` and
  `src/64-sound.js`, brought from Amagasa Street as the second site
  to have it, with distance and side in three dimensions and a
  loudspeaker that is voices alone, since this place makes no sound.
  `place.json` turns it on (`"voice": {"radius": 20}`).
  `docs/DESIGN.md`, "Voice, brought from Amagasa Street", has what
  differs and what nobody has heard yet. The two files are copies,
  by Giles's order of work for voice (one site, a second, then
  shared): until they are shared, a fix to either belongs in the
  street's too. How the controls behave was designed with Giles for
  the street: change it only at his word. The microphone is never
  turned on without a press in this visit.
- If the Places change, change `place.json` too: the server uses that
  list to tell a menu jump from an impossible move. A test checks that
  the two agree. Giles tried the
  water and the swimming on his desktop and phone before the city was
  built; the city is checked in headless Chromium only.
- `src/00-core.js` helpers, renderer, the place's dimensions.
  `src/20-water.js` the seabed, the surface from below and above, the
  sky, light shafts, specks. `src/30-city.js` the seven places of the
  city, and what is solid in them. `src/60-swim.js` the swimmer: movement, floating and leaping at
  the surface, collisions, keyboard, mouse and touch.
  `src/62-voice.js` voice chat, and `src/64-sound.js` its buttons and menu.
  `src/70-dolphins.js` how other visitors look. `src/80-net.js` tells
  core's visitors code about this place. `src/90-main.js` start-up, the frame
  loop and the tests' hooks. `src/page.html` the page.
- `build.mjs` joins `wwwad-core`'s client and `src/*.js` into
  `dist/index.html`. `place.json` is what the server is told about the
  place. `npm run serve` runs `wwwad-core`'s server (its `scripts/serve.cjs`).
- `static/pictures/`: the views through the three portals. They are
  files served beside the page, not part of it (since 17 December 2026;
  `wwwad-core`'s `docs/STATIC.md`). `place.json` lists the folder under
  `static`, and `docs/DESIGN.md` says how the portals use them. A
  portal whose picture has not come shows only its own colour: the
  place must start and work without them.
- `docs/DEPLOY.md`, `deploy/nerathis.service` and `deploy/nginx.conf`
  (this site's part of the web server's configuration): how it is
  deployed at `nerathis.gpjt.dev`, and how to update it there.
- `test/site.cjs` says what wwwad-core's shared test tools need to know
  about this site. From core (`test/tools/` there, with `docs/TESTING.md`
  for what they need of the page): the browser helper this site's own
  tests use, `prod.cjs` (the page as published) and `fail.cjs` (what it
  says when it cannot start); the last two were added here on 14
  December 2026, when the tools were made shared. Nerathis swims, so it
  uses none of `wwwad-walk`'s. This site's own: `test/swim.cjs` checks the
  swimming with no server. `test/server.cjs` checks the page against
  core's real server, with another denizen there: watching, signing in,
  joining in, seeing, moving and talking. `test/voice.cjs` checks voice
  chat between two browsers, each with a page from core's real server
  (about five minutes). `test/shot.cjs` takes pictures.
  `test/portals.json` and `test/portals-without.json` are specs for
  core's picture tool: the portals with their pictures, and with the
  files withheld (`npm run test:pictures`).
- `wwwad-core` is a git dependency pinned to a commit in `package.json`.
  To take a newer core, change the commit there and run `npm install`.

## Commands

```
npm run check       # build + syntax check
npm test            # check, then test:page, test:pictures, test:swim, test:server and test:voice
npm run shots       # pictures into shots/
npm run serve       # http://127.0.0.1:8768/
```

The tests assert: a failed check prints `FAIL` and the exit code is 1.
They check behaviour, not appearance. Run browser tests one at a time.

## Rules for working here

- **Look at what you build.** After any visual change, run `npm run
  shots` and view the pictures. After any change to the swimming or to
  what stands in the water, run `npm run test:swim`.
- **The page works alone.** With the server unreachable it must still
  load and be swum through, empty of other people.
- **What is shared comes from core, and goes to core.** When this site
  needs something the walking sites already have (visitors, the chat box,
  portal links), copy it from `world-wide-wad` into `wwwad-core`, adapt it
  there so that it does not assume walking, and use it from there. Do not
  keep a private copy here. What is only Nerathis's (the water, the
  swimming, how a visitor looks) stays here. Write down in
  `docs/DESIGN.md` what each such step showed.
- **Names and chat are untrusted text.** Never put them into `innerHTML`,
  a shader or a URL without escaping. Use `wwwadCleanName`,
  `wwwadCleanText` and `wwwadCleanColour` from core.
- **Keys and people's addresses never go in the repo.** Do not ask Giles
  to paste a secret into a conversation.
- **A change to the protocol is a design decision**, made in core and
  raised with Giles first.
- No real brands, people or copied artwork. At present, textures
  are painted in code; a picture of our own (a photograph Giles took,
  say) may be used where it is the better way (decision 17). The three
  pictures in `static/pictures/` are the views through the portals,
  copies of the pictures the other sites show of each other.
- One required runtime dependency: three.js 0.185.1 from jsDelivr.
- Phones matter as much as desktops. Test touch as well as keyboard and
  mouse.

## Owner preferences

- Giles reviews design decisions. If a change contradicts the design
  note, stop and raise it; do not quietly redesign.
- Say what a claim rests on: read in the source, shown by a test,
  documented, or only plausible.
- Commit or push only when asked. Commit directly to `main`.

- **To move to a newer core**, run `npm install "git+https://github.com/gpjt/wwwad-core.git#<commit>"`. Editing the commit in `package.json` and running `npm install` keeps the old one, because the lock file still names it.
