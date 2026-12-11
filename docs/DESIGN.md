# Nerathis: design note

What this place is, what has been decided about it, and what building it
has shown about `wwwad-core`. Decisions about the whole project are in the
`world-wide-wad` repository's `docs/DESIGN.md`; numbers such as "decision
23" refer to that note.

## The idea

A drowned city in sunlit shallows. The three earlier sites are walked:
height is something the ground gives. Here one swims, and height is the
visitor's to choose. It was picked to be unlike them, so that building it
shows which assumptions in the shared code are accidents (decision 23).

## Decided (Giles, 10 and 11 December 2026)

1. **Sunlit shallows in blue-green.** The distance is lost in the water, as
   it is in fog on Hainmoor: the water is the sky, the horizon and the
   edge.
2. **A visitor can come up through the surface** into the air.
3. **Visitors are sea creatures, not people**; dolphins are the leaning.
4. **A visitor's colour is the colour of their eyes.** To be tried and
   looked at: eyes are small, and colour is how people are told apart at
   a distance. If it does not read, the fallback is a marking or a glow.
5. **Steering: look as on the other sites, plus forward and back. No
   sidestep.** One swims where one looks.
6. **The city's layout is left to Claude**, to be proposed before it is
   built.
7. **Its portals in the other sites**: in the lake at the palace, at the
   back of the game arcade on the street, and through one of the lesser
   trilithons on Hainmoor.

## As built so far (11 December 2026)

Checked in headless Chromium only. Nobody has tried it on a real device.

- **The place.** The surface is at y = 16 m and the seabed near 0. The
  city is to lie within 78 m of the middle; past that the seabed falls
  away, and nobody swims further out than 104 m. Under water a thing 30 m
  off is clear and one 70 m off is a shadow.
- **The swimmer** (`src/60-swim.js`, written fresh, sharing nothing with
  the walking library). Forward at 3.4 m/s, 7.2 hurrying, back at 1.8,
  along the line of sight. The body takes up a speed over about a third
  of a second. It is a ball of radius 0.5 m that cannot enter the seabed,
  a box or a post.
- **The stick's sideways push, and A and D, turn the swimmer.** This was
  left open; it is built as a trial, so that a phone can be steered with
  one thumb. Giles has not tried it.
- **The surface.** Arriving from below at less than 2.6 m/s upward, a
  swimmer floats with their eyes 0.22 m out of the water, and can swim
  along the surface; looking down and pushing forward dives. Arriving
  faster, they leave the water, fall under gravity, and come back in.
  Nobody can fly: in the air there is nothing to push against. These
  numbers are first guesses.
- **What stands in the water is a stand-in**: a paved round, a ring of
  columns, a stair, and a tower whose top is out of the water. It gives
  the water a scale and the tests something to bump into.
- **Other people**: the page connects to its server as a watcher and says
  how many are here. Nobody is drawn.
- **Colour**: the page uses a neutral tone mapping, not the filmic one the
  other sites use, which greyed the water.

## What this has shown about core

Each of these is a finding, not a decision. Those that would change core
are for Giles to decide.

1. **Depending on core by its git address works** (shown by `npm install`
   and `npm test` here). One line in `package.json`, pinned to a commit,
   brings the client, the server and the test helper. The server runs
   from inside `node_modules` with `uv run --project`. This was the
   proposal in decision 23 and is still to be confirmed as the way.
2. **Core's test helper had to stop assuming it sat in the site's
   repository.** It now reads the place file and the page from where the
   test is run. That change was made in core before this site was begun.
3. **The server's speed check ignores height** (read in core's
   `room.py`). It measures how far a person has moved over the ground. On
   a walking site that is right, since the ground decides height. Here a
   visitor's client could claim to jump from the seabed to the surface in
   one message and not be refused; only the place's bounding box limits
   height. Changing it is a change to the protocol's behaviour.
4. **The conventions speak of feet.** `docs/PROTOCOL.md` says a position
   is "of the feet" and gives an eye height; the client's comments say
   the same. Here a position is the middle of the body. Nothing breaks,
   because each site draws its own visitors, but the wording assumes
   walking.
5. **Facing is a compass direction only**, as expected (decision 23). A
   swimmer looking up or down cannot say so. Not yet a problem, since
   nobody is drawn.
6. **Nothing from the walking library was usable**, by design. What is
   alike in the two, and so might be shared one day: the handling of
   keys, the stick that appears under the left thumb, dragging to look,
   and refusing touch events to the browser. It was copied here, not
   moved to core, until a second site of this kind shows what the common
   part is.
7. **The frame loop and its resolution tuner were copied again**, a
   fifth time. That scaffolding is the clearest candidate for core, or
   for a template scene.

## Still to do, in order

1. The city: a layout proposed to Giles, then built.
2. Other visitors drawn, as dolphins. This is where the walking sites'
   `wwwad-visitors.js` comes across to core.
3. Joining in, the chat box, and sign-in.
4. Portals out, and the three portals in from the other sites.
5. Deploying it.
