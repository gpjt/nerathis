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
- **Voice chat** (21 December 2026): wwwad-core's
  `client/wwwad-voice.js` and `client/wwwad-sound.js`, which came
  through this site on their way from Amagasa Street to core.
  `place.json` turns it on (`"voice": {"radius": 20}`);
  `src/90-main.js` tells the code of this place (where people are,
  the view's right-hand side, the reverb), and `src/page.html` gives
  the controls two empty elements. The pictures on all five buttons
  at the top are core's `client/wwwad-icons.js`. The loudspeaker is voices alone,
  since this place makes no sound, and is shown only to a denizen.
  `docs/DESIGN.md`, "Voice, brought from Amagasa Street", has the
  account. How the controls behave was designed with Giles: change
  it only at his word, and in core. The microphone is never turned
  on without a press in this visit.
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
- **Tours** (1 January 2027; `docs/DESIGN.md`, "Tours for Giles to
  look at"): `?tour=city` after the page's address opens the page
  alone at the first of eight views, with a bar to step through
  them. `src/78-tour.js` is the site template's file made over for
  a place that is swum, and "Showing the owner", below, says what
  the views are for. `test/tour.json` and `test/tour-phone.json`
  check it (`npm run test:tour`).
- `wwwad-core` is a git dependency pinned to a commit in `package.json`.
  To take a newer core, change the commit there and run `npm install`.

## Commands

```
npm run check       # build + syntax check
npm test            # check, then test:page, test:pictures, test:swim, test:server, test:voice and test:tour
npm run test:tour   # builds, then the tour's bar and its stops, at a desktop's shape and a phone's (src/78-tour.js)
npm run shots       # pictures into shots/
npm run shot -- '{"shots":[{"out":"shots/look.jpg","at":[0,6,30],"t":3}]}'     # builds, then one picture of your own, to be looked at
npm run serve       # http://127.0.0.1:8768/
```

The tests assert: a failed check prints `FAIL` and the exit code is 1.
They check behaviour, not appearance. Run browser tests one at a time.
Another site's tests on the same machine count too: the tools wait for
those by themselves (since wwwad-core `47b8c79`), and say whose they
are waiting for.

## Rules for working here

- **Look at what you build.** After any visual change, run `npm run
  shots` and view the pictures. After any change to the swimming or to
  what stands in the water, run `npm run test:swim`.
- **Make it easy for Giles to look too.** When he says to try
  something that can be seen, what comes back from you is links that
  open the page at views of it, and not a description of it. It is
  built in for good when he has looked and said it is right.
  "Showing the owner", below, has how.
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
- **A deploy is the whole update whenever `package.json` or
  `place.json` is touched**, whatever the change is for: a pin moved
  for a test tool alone has still moved. Never give Giles an
  `npm ci` without `uv sync` and a restart after it: it takes the
  server's `.venv` away, and the site then runs from memory until it
  next restarts and cannot (`docs/DEPLOY.md`, "Updating" and "Left
  with no `.venv`"). Say which update it is by looking at those two
  files in the commits being deployed, not by what the change means.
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

## Showing the owner

Giles cannot review the city by reading what you say you built,
any more than you can by reading code. The way of working that has
served best in the project's sites (this is the site template's
section of the same name, with this place's own names in it, and
swimming where it says walking; Giles
is the owner it speaks of):

1. The owner says what they would like, or you suggest something and
   say briefly what you would do. Once they have said to try it, or
   to build what was their own idea, that is the go-ahead: do not ask
   twice.
2. **You build the least that shows it, look at it yourself, and send
   links** that open the page at views of it, with what you make of
   it.
3. They look, usually on a phone, and say what they think. You change
   it and they load the same links again, as often as it takes.
4. When they say it is right, it is finished properly (tests, notes)
   and it stays. Until then it is a trial. "That is right" is not
   "commit it" ("Rules").

The links are there to get the two of you standing in the same spot.
What is said there can go anywhere. An owner who starts on another
idea while looking at this one is doing what the views are for: go
with them, and do not hold them to the question you asked.

This is for whatever one visitor can see or hear. For sign-in,
putting the site on the web or a fix to a test, a test's result or a
plain account is the answer. For what visitors see and hear of each
other (whether two figures' eyes meet, how a voice carries), give the
owner a short script for two devices: what to do on each, in order,
and what should then be seen or heard.

In the order you will come to them:

- **Settle how Giles will look at work in progress, if it is not
  settled.** He looks mostly on a phone. The working copy is served
  to it by `npm run serve -- --host <address>`, the address being one
  of this machine's on a private network of his (ask him for it the
  first time), with no sign-in set up, so that every visitor there
  is a watcher. Which network the machine is opened to
  is his decision, **and the address is his: do not write it in the
  repository**, nor the machine's name. Before you send a first
  link, check that the server answers at it, with the page you have
  just built (`npm run build`; nothing is restarted). If his device
  cannot reach this machine at all, send pictures (`npm run shot`)
  and say that a link would be better.
- **One question at a time, and the smallest thing that settles it.**
  One tree stood in an empty glasshouse settles how big the trees
  are, and the garden is then designed round a tree that is known to
  be right. A whole garden built first is expensive to think again
  about. Small is not rough: the one tree must be finished enough to
  judge what standing under it is like.
- **Decide where the owner will stand as you decide what to build.**
  Ask yourself from where the thing will be judged, and what must be
  in view together for that. It often changes what you build.
  Something that passes, and a thing that records its passing, want
  one view with both in it and one close on the record, both at the
  same moment. Sometimes what is to be judged is going from one spot
  to another (through a doorway, round a corner, past something that
  hides something else), and no view from one spot shows it: start
  the owner where the movement starts, and say what to do.
- **Choose the views that help them judge it.** A tour is a list in
  `src/78-tour.js` and a view is a row of it, a stop; the top of
  that file says all that a stop can hold. `?tour=city.temple`
  after the page's address opens the page there, alone, with arrows
  to the tour's other stops. Every stop is there because it helps
  the owner judge something. Sometimes that is one stop; a swim
  through a new part of the place may be twelve. Do not make a tour
  because this file says to: a lamp moved a little is one link to a
  stop that is there already, and a sentence. For a thing nobody can
  swim close to, a stop can bring the view nearer (`zoom`). For
  something that moves, give the stop a time (`t`) a second or two
  before the moment worth seeing: the owner sees it at once, and
  again by pressing the stop's name. That works because every moving
  thing here goes by the page's one clock, which a stop can set. If
  you make something go by the time of day, so that all visitors see
  it together, give it a clock that a tour can set as well, and see
  that all that depends on the moment agrees when it is played again:
  the train, the pen that records it, and what is already drawn on
  the paper.
- **Let the owner try a choice with their own hands.** Where the
  question is which of two looks better, or how much of something is
  right (a colour, a size, a speed), a switch or a slider on the
  page, for a while, answers it faster than rounds of pictures: the
  sound menu's "Tuning" does this for how the water answers a
  voice (it is shown only at `?sound=tune`, to someone who has
  joined in). Show the
  number it is at, so that they can send it back to you. A setting
  in the address (`?tour=city.temple&paint=off`) is kept from
  stop to stop, so two links can show the two ways. When the choice
  is made, write the number into the code and take the control out.
- **Look at every stop yourself before you send it**, as the owner
  will see it: with the bar, and at a phone's shape as well as a
  desktop's.

  ```
  npm run shot -- '{"w":390,"h":780,"address":"?tour=city","shots":[{"out":"shots/try.jpg","tour":"city.temple","t":3}]}'
  ```

  See that the thing is in the view at all, and not under the bar: a
  good view of the city is the wrong link if a wall stands
  between it and what you changed. Run the tests that bear on the
  change too (`npm run test:swim` after a change to what is solid).
  The owner should not be the first to find that a trial is broken.
- **Send the links, and say what you make of it.** The owner has a
  collaborator who has looked, and not only a builder. Say what
  changed and what did not, give each link whole with what to look
  for, and say what you think. If a choice is left, or you are
  unsure of something, say what. Like this (the address is made up):

  > The picture in the Interstice's doorway is a little brighter, so
  > that it is seen from outside the temple. Nothing else has
  > changed.
  >
  > http://192.0.2.10:8768/?tour=city.interstice
  > The doorway from inside the room.
  >
  > http://192.0.2.10:8768/?tour=city.temple
  > The temple from outside. The doorway is straight ahead, between
  > the two middle columns, a long way in.
  >
  > In the room I think it is right. From outside I can find it
  > when I know where to look, and not otherwise. Would you have
  > it brighter yet, or is a door to be found by swimming in?

  Do not find a doubt to fill the space. Sometimes the whole message
  is one link and "I think we have it." For a long tour, send the
  link to its start and perhaps two stops worth going straight to.
- **When the owner says something is wrong, keep everything that was
  right**: what they had agreed to, and the stop and the moment they
  looked from, so that they compare like with like. If they tell you
  where they were when they saw a fault (this place has no readout
  of that: a stop near it, and which way they swam from there,
  serves), make that the first stop of what you send back.
- **Afterwards**, keep the tours that show something the owner
  agreed to, and say in `docs/DESIGN.md`, with the thing itself,
  which link shows it (`?tour=city.temple`). Take out those of
  trials that were dropped. A tour on the published site can be
  opened by anyone who has its address.

## Owner preferences

- Giles reviews design decisions. If a change contradicts the design
  note, stop and raise it; do not quietly redesign.
- Say what a claim rests on: read in the source, shown by a test,
  documented, or only plausible.
- Commit or push only when asked. Commit directly to `main`.
- **Deploy commands, and what to try after them, are given only
  once what they deploy is pushed.** Ask whether to commit and push
  in a message with no deploy command in it, and give the commands
  in the message that reports the push. A command that stands above
  a closing question is easily run before the question is read
  (Giles, 2 January 2027).

- **To move to a newer core**, run `npm install "git+https://github.com/gpjt/wwwad-core.git#<commit>"`. Editing the commit in `package.json` and running `npm install` keeps the old one, because the lock file still names it.
