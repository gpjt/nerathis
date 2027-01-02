# Nerathis: design note

What this place is, what has been decided about it, and what building it
has shown about `wwwad-core`. Decisions about the whole project are in the
`world-wide-wad` repository's `DESIGN.md`; numbers such as "decision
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

8. **The city's layout** (proposed by Claude, agreed by Giles on 11
   December 2026): seven places, described under "As built".
9. **Portals out, as a start, to be adjusted later**: the temple's inner
   doorway to the palace; the top of the Light, at the waterline, to the
   street; the bottom of the Well to the moor.

## As built so far (11 December 2026)

Giles tried the first cut on 11 December 2026, on his desktop and his
phone, with stand-in ruins: the look was "solid", the controls worked
well and the speed felt about right. The city was built after that and
has been checked in headless Chromium only.

- **The place.** The surface is at y = 16 m and the seabed near 0. The
  city lies within 78 m of the middle; past that the seabed falls away,
  and nobody swims further out than 104 m. Under water a thing 30 m off
  is clear and one 70 m off is a shadow.
- **The city**, all of one pale stone, with sea-grass on the open sand
  between:
  - **the Round** (middle): a paved circle ringed with columns, two of
    them fallen. Where one arrives. A paved way leads north.
  - **the Temple** (north): on a platform with steps up from the south,
    columns all round, a room inside with a doorway, and a roof with a
    hole fallen in over the room, which one can swim up through.
  - **the Theatre** (west): thirteen tiers in a bowl, facing a stage wall
    with three doorways.
  - **the Houses** (south-east): six roofless houses in lanes, each with
    doorways and a wall inside.
  - **the Arches** (north-west): an aqueduct of nine piers; the last two
    are stumps.
  - **the Light** (north-east): a hollow square tower whose top stands
    5 m out of the water, the one thing seen from the surface. A doorway
    at its foot, and an opening in each side at the waterline, so that
    one can go in at the bottom, rise inside it, and float out.
  - **the Well** (south-west): a paved court with a kerbed shaft 5.2 m
    across, going 18 m down through the seabed.
- **The swimmer** (`src/60-swim.js`, written fresh, sharing nothing with
  the walking library). Forward at 3.4 m/s, 7.2 hurrying, back at 1.8,
  along the line of sight. The body takes up a speed over about a third
  of a second. It is a ball of radius 0.5 m.
- **What stops a swimmer** is of two kinds. Solid ground is a height at
  each spot: the seabed, platforms, steps, tiers, the well's shaft. A
  swimmer rides up over a rise of up to 0.65 m and is stopped by anything
  higher. Whatever has water under or behind it is a box or an upright
  post.
- **The stick's sideways push, and A and D, turn the swimmer.** Giles
  used the turn on his phone and did not use A and D on the keyboard.
  Both are kept.
- **The surface.** Arriving from below at less than 2.6 m/s upward, a
  swimmer floats with their eyes 0.22 m out of the water, and can swim
  along the surface; looking down and pushing forward dives. Arriving
  faster, they leave the water, fall under gravity, and come back in.
  Nobody can fly: in the air there is nothing to push against.
- **Other people are dolphins** (`src/70-dolphins.js`), about 2.6 m
  long, grey-blue above and pale below, drawn with their eyes where
  their visitor is and the body behind (until 2 January 2027, the
  middle of the body). The tail beats as they move.
- **A visitor's colour is a stripe along each flank.** It was first the
  colour of the eyes; Giles tried that on 11 December 2026 and found it
  cute in blue and disturbing in purple. The eyes are now dark. Whether
  the stripe is right is for him to judge.
- **A dolphin points where its visitor looks**, up and down as well as
  round, whether or not they are moving. For this the protocol gained
  `pitch` (Giles, 11 December 2026; see core's `docs/PROTOCOL.md`). The
  first version worked the tilt out from movement, so someone looking
  straight up while still was drawn level.
- **A dolphin that the eye is inside is not drawn.** Two visitors can be
  at one spot, as when one joins in where another already is, and the
  inside of the model is no view. Its name still shows.
- The tail carries a ball at its joint, so that no gap opens between tail
  and body as it beats.
- **A Places menu** lists the seven places. There are three places
  more, one by each portal, where a visitor from that site arrives:
  the Interstice door, the Palazzo door and the Hainmoor door (until
  18 December 2026: the Palazzo door, the Amagasa door and the
  Hainmoor door; see "The portals, changed on 18 December 2026").
 Since 14
  December 2026 those are left out of the menu (`OFF_MENU` in
  `src/60-swim.js`), so that the portals are found by swimming:
  decision 25 in `world-wide-wad`'s design note. This was the doubtful
  case, the portals being at different depths in open water; they are
  to go back in the menu if people cannot find them.
- **Three portals out** (`src/75-portals.js`), each a small picture of
  the other place seen through moving water, with the page saying where
  it leads as one comes toward it. The Interstice is in a doorway at
  the back of the temple's room (the room's own doorway stays a
  doorway). The palace is in the northern opening of the Light at the
  waterline, and can be swum into from inside or out. The moor is a
  disc at the bottom of the Well. Each sends a visitor to the place by
  the portal that leads back: the Interstice's Nerathis door, the
  palace's Nerathis door on its water steps, the moor's Nerathis gate
  in the henge. (As first built, the temple's doorway led to the
  palace and the Light's opening to the street.)
- **The pictures in the portals are image files**, rendered from the
  other sites' scenes, because code here cannot draw another site's
  scene: `portal-interstice.jpg` (51 kB), `portal-palazzo.jpg` (39 kB)
  and `portal-hainmoor.jpg` (18 kB). When one of those places changes
  its look, the picture is remade in that site's repository and
  copied here again; "The portals, changed on 18 December 2026" has
  the commands for the first two. **The moor's was remade on 22
  December 2026**, the moor having been made again from 20 December
  (a ring of stones in fog that parts and shuts, drawn as a
  watercolour; its own notes say that each site showing it through
  a door needs its picture remade). Rendered in a copy of
  `gpjt/hainmoor` at its commit `ed5df1a` (a copy, so as to leave
  nothing behind in a repository another session keeps):

  ```
  npm run shot -- '{"w":328,"h":400,"shots":[{"out":"shots/portal_view.jpg","ui":0,"walk":[0.4,11.5],"yaw":352,"pitch":6,"part":0,"clock":1205,"t":4}]}'
  ```

  and its `shots/portal_view.jpg` copied over
  `static/pictures/portal-hainmoor.jpg` here. It is from "The ring"
  there, looking at the two tall stones with the fog shut, which is
  how the moor mostly is. Looked at in the Well
  (`shots/portal_moor_with.png`): two stones in fog over green, at
  the bottom. Until then it was the picture the palace used to show
  of the first moor, a henge with lintels. Deployed by Giles on 22
  December 2026, who looked at the Well there: "they look great".
- **They are files beside the page, since 17 December 2026**
  (decision 30 in `world-wide-wad`'s design note; `wwwad-core`'s
  `docs/STATIC.md` is the account of such files), in
  `static/pictures/`. Until then the build wrote them into the page as
  text, and the page was 260 kB; then it was 150 kB. `place.json` lists
  the folder under `static`, the build writes its name and address
  into the page (`build.mjs`), and `75-portals.js` asks for each
  picture by name (`wwwadStatic('pictures', ...)`) as it makes the
  portal. The portals are drawn exactly as before. Amagasa Street made
  the same move first, the same day; its design note has the fuller
  account.
  - A portal does not wait for its picture. The place starts without
    them; until one has come, and for good if it never does, the
    portal shows only its own colour (`uHas` in its shader) and leads
    there all the same.
  - Everything in `static/pictures/` is public, sent to anyone who
    asks.
  - A picture's name is in two places: the file's own, and `PORTALS`
    in `75-portals.js`. A name that matches no file fails `npm test`.
  - Opened from disk, with no server, the portals have no pictures: a
    browser will not give a page opened that way a picture to draw a
    3D scene with. Giles, 17 December 2026: that need not be
    supported.
  - The tests' hooks: `__dbg.loaded()` settles when every picture has
    come or been given up, and says which came; `__dbg.portals()` says
    which portals are showing theirs. `test/portals.json` requires all
    three and pictures each portal; `test/portals-without.json` has
    the tools withhold the files, requires none, and takes the same
    pictures (`npm run test:pictures`, which uses `wwwad-core`'s
    picture tool). The page fades in at start-up, and its boot log
    fades out. Until 18 December 2026 both specs began by waiting two
    seconds for that. The picture tool now runs every CSS transition
    to its end before a picture (`wwwad-core` `73d34c3`), and the
    waits are gone: the six pictures taken with them and without are
    the same in every pixel.
    `test/shot.cjs` waits for `loaded()` where it used to wait a fixed
    time for the portals' pictures.
  - Who sends them is a matter for whoever deploys: the site's own
    server by default, and nginx as `docs/DEPLOY.md` has it.
- **Where the portals lead is written in the source**
  (`src/75-portals.js`): the other sites' real addresses, as a link's
  address is written in a page. Until 14 December 2026 the build wrote
  them in from a file, with ports of this machine by default (decision
  26 in `world-wide-wad`'s design note).
- **Signing in, joining in, names and chat** are core's shared code, as
  on the walking sites: a watcher sees dolphins named "Denizen 21" and
  the like; "Sign in with Google", then a name and a colour, makes a
  denizen. Enter opens the chat. A name is shown 0.62 m above the middle
  of the body.
- **The hint is at the top of the page**, not the bottom as on the
  walking sites, where it ran into the chat's lines.
- Not built: stepping aside from someone already at the spot one joins
  in at.
- **Colour**: the page uses a neutral tone mapping, not the filmic one the
  other sites use, which greyed the water.
- **Stone's texture is laid by position in the world**, not by each
  block's own shape, so that its courses are the same size everywhere.
- `place.json` lists an arrival point for each of the seven places. There
  is no Places menu yet.

Giles tried the deployed site on his phone on 12 December 2026, with
the city, and reports that it works well (the city is one mesh of stone
and one of sea-grass, about 10,000 blades on a desktop and 5,000 on a
phone). Nothing was measured.

## The portals, changed on 18 December 2026

The Interstice (`gpjt/interstice`; decision 31 in `world-wide-wad`'s
design note) is the project's hub: a tower with a door to every site,
so that a site with one portal, to it, is joined to all the rest. It
had a door to Nerathis already. Giles decided how Nerathis's three
portals should stand with it there:

- **The temple's doorway leads to the Interstice**, where it led to
  the palace. The place by it is "Interstice door" (it was "Palazzo
  door"). It asks the Interstice for `nerathis-door`, the place there
  just inside its door to Nerathis. Its picture was made in a copy of
  `gpjt/interstice` at its commit `207d87f` (a copy, so as to leave
  nothing behind in a repository another session keeps):

  ```
  npm run shot -- '{"w":216,"h":450,"shots":[{"out":"shots/portal_view.jpg","ui":0,"place":7,"pitch":7,"fov":44,"t":3}]}'
  ```

  Place 7 there is "Nerathis door". The doorway shows the upper part
  of it: the floor of the room hides the rest of the sheet.
- **The Light's northern opening leads to the palace**, where it led
  to Amagasa Street. Giles: the palace's own door to Nerathis stands
  in its lake, so that way now meets water at both ends. The place by
  it took the name "Palazzo door" (it was "Amagasa door"), which is
  the name the palace's door asks for: a visitor from the palace now
  arrives inside the Light, where before they arrived in the temple.
  It asks the palace for `nerathis-door`, as the temple's doorway
  did.
- **Its picture of the palace is a new one**, wider than the one the
  other sites show, made in `gpjt/palazzo` with the same overview
  camera:

  ```
  npm run shot -- '{"w":328,"h":400,"shots":[{"out":"shots/portal_view_wide.jpg","ui":0,"intro":0,"fov":40}]}'
  ```

  The opening stands half in the sea and half out of it. In this
  picture the lake's edge comes about 1.7 m up the sheet (measured on
  the picture by eye), and the sea's surface is 1.6 m up it: so from under water the opening shows the
  lake, and afloat it shows the palace standing over the sea. That
  was luck, seen when the pictures were looked at, and worth keeping
  if the picture is remade.
- **The way to Amagasa Street is gone from here**, and the street's
  gate to Nerathis was taken out of `gpjt/amagasa` with it. The two
  are joined through the Interstice.
- **The Well is as it was**: the moor, with the moor's gate leading
  back to "Hainmoor door".
- **Nothing was built or moved**: the same three sheets in the same
  three openings, with two of them given new links, colours and
  pictures. The swimming test's checks of the portals name the new
  places and links; what they measure is unchanged.
- **The other end.** The Interstice's door to Nerathis asks for "The
  Round" as built: changing it to ask for `interstice-door` is for
  that site's repository.

## Voice, brought from Amagasa Street (21 December 2026)

Voice chat is milestone 8 in `world-wide-wad`'s design note: the
server's side in core (decision 32 there), the page's side in Amagasa
Street first, then a second site, then made something sites share.
Nerathis is the second site (Giles, 20 December 2026), again because
it is unlike the rest. The street's `docs/DESIGN.md` has how it works
and why ("Voice: a first cut", "The sound controls"); this is what is
the same here and what is not.

**The same.** `src/62-voice.js` (the microphone, packing and
unpacking, playing each voice at a volume for its distance, from its
side, with reverb) and `src/64-sound.js` (the buttons and the menu)
are the street's two files, at its commit `42c1b50`. A visitor meets
what they meet there: a loudspeaker switch with an arrow beside it
that opens a menu, and a microphone switch for a denizen, off on
every arrival and never turned on from memory. The privacy rules are
the street's: nothing leaves the microphone before a press in this
visit, and it is let go the moment someone stops being a denizen.

**What Nerathis needed, each added as an option that the street's own
calls do without**, so that the two files can become one:

- **Distance counts height.** The street's code measured along the
  ground, as its server did. Left so here, a swimmer six metres
  under another would have been played at full volume. It was first
  added as an option (`height: true`), to match a server that
  measured earshot with height only where the place file said
  `height_counts`. Later the same day Giles decided that earshot is
  a straight line in every place (`world-wide-wad`'s design note,
  decision 32's addendum), the street's fade was changed to match,
  and the option went: both sites' code now counts height, always.
  The setting in `place.json` is about the speed check alone and is
  called `max_speed_counts_height`.
- **Which side a voice is on comes from the view's right-hand side in
  three dimensions** (`right`). The street's code took the way the
  visitor looks along the ground and turned it a quarter. Here that
  has no length when someone looks straight up or down. Someone
  straight above or below is on neither side.
- **Full volume out to three metres** (`fullWithin: 3`), where the
  street has one and a half. A dolphin is 2.6 m long. (Its visitor
  was at its middle when this was set, and is at its eyes since 2
  January 2027; the three metres were left.)
- **A site with no sound of its own.** The street has its rain, and
  its loudspeaker is "the site's mix": rain and voices. Nerathis is
  silent. So here the loudspeaker is voices alone, and it and its
  arrow are shown only to someone who can hear voices, a denizen.
  The menu has one slider, Voices, and its button reads "Reset the
  volume". A watcher has neither button.
- The functions are `voiceChat` and `soundControls`, where the street
  has `streetVoice` and `streetSound`.

**This place's own numbers**, all starting points that nobody has
heard:

- `place.json`: `"voice": {"radius": 20}`, where the street has 12.
  A swimmer cruises at 3.4 m/s and things are further apart.
- The reverb (`90-main.js`): amount 0.3, length 1.6 s, brightness
  1200 Hz, starting after 30 ms, fading with distance by 0.35. Meant
  as a long, dull wash, as of water. Claude's guesses. The menu's
  "Tuning" (called "Advanced" until 2 January 2027, and since
  then shown only at `?sound=tune`) is how Giles tuned the
  street's by ear, and gives the numbers back as JSON.

**The buttons at the top are pictures now**, in the street's order
and drawing: loudspeaker with its arrow, microphone, Places (a pin),
full screen. Until this change Places and Full screen were words;
four buttons in words do not fit beside the title on a phone. The
hint, which sits under them, fades out of the way while a notice or
the menu is showing.

**They are wwwad-core's now, and no copy is kept here** (later on 21
December 2026): `client/wwwad-voice.js` and `client/wwwad-sound.js`
there, with its `docs/VOICE.md` as the guide. What this site had
added went with them: a right-hand side in three dimensions is now
the only way to say which side a voice is on, `fullWithin` is an
option, and a site with no sound of its own is one that passes no
`background`. The controls make their own buttons and bring their
own styles; this page gives them two empty elements, `#sound` and
`#soundBox`, and keeps the hint out of their way. Where this
section names `src/62-voice.js` and `src/64-sound.js`, or
`voiceChat` and `soundControls`, read core's files and `wwwadVoice`
and `wwwadSound`. What is still this site's: the radius, the reverb's
numbers and `fullWithin` (`src/90-main.js`). The pictures on all five
buttons at the top, and their round look, are core's
`client/wwwad-icons.js` since 22 December: the pin and full-screen
buttons are still this page's, worked by `src/60-swim.js`, and are
given their pictures by `wwwadIcon` in `src/90-main.js`.

**For the few hours between, it was a copy, against the rule that
nothing shared is kept as a private copy** (`CLAUDE.md`). That was
the order Giles set for voice: one site, a second, then shared.

**Checked** (headless Chromium only, 21 December 2026):
`test/voice.cjs`, the street's test brought over, with two browsers
and core's real server. One hears the other; the level falls with
distance, and what comes out of the page at seventeen metres is
measurably quieter than at six; side-on, the voice is louder in the
ear on its side, and still is when the listener looks almost
straight up; from six metres straight above, the level is what it is
from six metres along, and the voice is in the middle; a watcher has
no loudspeaker; the menu, the notices and what the browser remembers
behave as on the street. The pictures it takes were looked at, on a
desktop's shape and a phone's.
The whole suite passes with it, at `wwwad-core` `8dd53bf`, to which
the site moved for this (the street is at `1b399b4`; the newer one
adds notes only).

**Deployed and tried by Giles** the same day (21 December 2026),
with the change to height in it (`f7ad3e0`): "That works well, and I
think the reverb is solid as a first cut." He called the port done.
Which devices, and how many people, he did not say. So the reverb's
numbers and the twenty metres stand as they are for now.

**For later (Giles, the same day): Nerathis needs a background sound
of its own.** Nothing is built. When it is, it is passed to the
sound controls as `background`, the menu gains its slider, and the
loudspeaker becomes useful to a watcher, as on the street. "We may
need to revisit reverb once that is added."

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
   height. Changing it is a change to the protocol's behaviour. Settled
   on 12 December 2026: a place file may say `"height_counts": true`
   (`"max_speed_counts_height"` since 21 December 2026),
   and then the server measures a move in all three directions. This
   site's `place.json` says so, and `test/server.cjs` checks that a leap
   of twenty metres is refused. The walking sites leave it out. Giles
   reported on 13 December 2026 that the deployed site was updated
   (taken here to mean this commit, by "Updating" in `docs/DEPLOY.md`).
4. **The conventions speak of feet.** `docs/PROTOCOL.md` says a position
   is "of the feet" and gives an eye height; the client's comments say
   the same. Here a position is the middle of the body. Nothing breaks,
   because each site draws its own visitors, but the wording assumes
   walking. Reworded in core on 12 December 2026.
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
8. **The visitors code needed three changes to stop assuming walking**
   (made in core on 11 December 2026). It judged a jump by distance over
   the ground only; it gave a site nothing to tilt a figure by; and it
   measured how far off someone was from a head 1.6 m above their
   position. Now people are eased in all three directions, each carries a
   speed along the ground and a rate of rise, and the height comes from
   the site. The chat box and the portal links needed no change beyond
   their wording. All three came to core together, because the visitors
   code calls the other two.
9. **Core had no browser test of its own for that code.** On the walking
   sites it is tested through the scenes; here, through this site. Since
   12 December 2026 core has a plain page (`test/page/`, the Plain) and
   a browser test of the three files against it.
10. **A site's tests can sign in through core's stand-in for Google**
    with no extra set-up (shown by `test/server.cjs` here).
11. **The portal-links code worked unchanged for a site that swims**:
    it asks the site only which portal the visitor is near and which
    they are in. What each site wrote again was the reading of the
    sites file in its build, and the Places menu, which on the walking
    sites is part of the walking library.

12. **The street's voice code assumed walking in two places**, both
    found by reading it against this site and neither a fault there:
    distance along the ground, and a facing that is a compass
    direction. The sound controls assumed that a site makes a sound.
    "Voice, brought from Amagasa Street" has what was added. Nothing
    in core changed: the server already measured earshot as it
    measures a move, so `height_counts` covered voice from the start.
    What did change in core, the same day, came of a question this
    raised: one setting was doing two jobs. Earshot is now a
    straight line everywhere, and the setting is the speed check's,
    renamed `max_speed_counts_height`.

## Still to do, in order

Voice is built, deployed and tried (21 December 2026). Waiting: a
background sound for the place, and the reverb looked at again once
it is there (Giles, that day). The two voice files are to be made
something sites share, which is `world-wide-wad`'s milestone 8.

**Moved to wwwad-core `2d7a06a`** (22 December 2026), by the site
template's entry for a copy that already has voice ("22 December
2026, later: the owner's mix" in its `CHANGES.md`). In that core a
site can say how loud its own sound and people's voices are for a
visitor who has touched nothing (`mix`, given to `wwwadSound`;
core's `docs/VOICE.md`, "How loud to make it: the mix"). Nerathis
gives none: it has no sound of its own yet, and its `tune` in
`src/90-main.js` stays as written. **When the background sound
comes**, that is where its loudness beside voices is to be said:
Giles sets the two sliders by ear, and what "Copy settings as JSON"
copies goes in whole, as `mix` and as `tune`. Nothing in `src/`
changed. The whole suite passes on the new pin with no test
changed, the place's own voice test included, which checks what the
menu copies. The phone's menu was looked at
(`shots/sound_phone_menu.jpg`): it opens under the buttons and
clear of the name, and lies over the swimming hint while it is
open, as it did.

**A click on the view no longer takes hold of the mouse** (22
December 2026, at Giles's word: "It's never helpful, I've only ever
engaged it accidentally"). A plain click asked the browser for
pointer lock, and the mouse then looked around with no button held
until Escape. That was this site's own code, in `src/60-swim.js`,
written after the walking library's, which lost it the same day.
Now the mouse looks around only while a button is held. The hint
loses "(or click to hold the view)", and the two calls that let the
mouse go, on leaving by a portal and on opening the chat, came out.
`test/swim.cjs` gained two checks: a drag with the mouse looks
around, and neither a drag nor a click takes the mouse. (The page
never asked for it under test, so the second would have passed
before: what shows the change is that the code is gone.) The whole
suite passes. No pin moved. Deployed by Giles on 22 December 2026,
who looked at it there and found it right.

**The arrow keys look, all four** (29 December 2026, agreed by Giles
when a visitor to a walking site asked for it there). W and S swim
forward and back, A and D turn, and the arrows look: left and right
turn as A and D do, up and down tip the view, no further than a
drag may. Until then up and down swam, as W and S do. Since a
swimmer goes where they look, this is also the first way to rise
and sink by the keyboard alone. The walking library changed the
same day; this is the site's own code again, in `src/60-swim.js`.
The hint says "arrows or drag to look". `test/swim.cjs` gained two
checks: what each arrow asks for, and that up and down tip the view
and stop where a drag stops. The pin of core moved the same day,
for other reasons (below).

**Moved to wwwad-core `39b4d7e` for a fault in voice** (23 December
2026): someone who turned their microphone off and on again was not
heard again by anyone who had heard them before, until some
twenty-two minutes after they first turned it on. Found on 23
December 2026 by a new test in core, of four people speaking at
once, and cured there in one line of the shared voice code
(core's `client/wwwad-voice.js`, `play()`). Nothing in `src/`
changed, and nothing but that is different for a visitor. The whole
suite passes on the new pin with no test changed. No test here has
a microphone turned off and on with a listener by: that is core's,
where the fault was seen and then seen gone. Deployed by Giles on 23
December 2026, who checked it there and found it working.

**Moved to wwwad-core `081245f`, the newest** (29 December 2026,
with the arrow keys above): all that core gained since the 23rd,
which is what a wall may do to a voice and avatars of a visitor's
own. **Nerathis uses neither**: its place file does not say
`"avatars": true`, so nobody is offered one and the server takes
none, and it gives the voice code no walls. Giles: only the palace
has avatars for now. For a visitor, besides the keys: in the box
for joining in, a tick for showing their position and "Cancel"
where it said "Not now". The whole suite passes on the new pin.
Deployed by Giles, who reported on 30 December 2026 that he had
tried it there, the arrow keys with it, and found all of it right.

**Moved to wwwad-core `6f94661`: the microphone stays on across a
change of name or colour** (30 December 2026). Found by Giles in a
long talk by voice on the 29th: changing what he was seen as turned
his microphone off, and it had to be turned on again. Core now
keeps it open across a change the visitor has just made themselves,
for eight seconds at the most. The same core can tell a site what
figure its visitor wears, so that their view can be put at its
eyes; **Nerathis does not use that**, taking no avatars. Where a
swimmer sees from (the middle of a dolphin, a metre behind its
eyes) was a question of its own, answered on 2 January 2027: "A
dolphin is drawn with its eyes where its visitor is", below. Nothing
in `src/` changed, and the whole suite passes on the new pin.
Deployed by Giles on 30 December 2026, who tried it and found it
right.

**Moved to wwwad-core `55b4e5f`: the site may be opened to
everyone** (30 December 2026). Giles means to write about the
project in public, so a list of friends will no longer do: core
lets a site keep a list of those kept out in its place, with
anyone else who signs in with Google let in (decision 21's
addendum in `world-wide-wad`'s design note). Which list a site
has is a line of its settings on the machine, so nothing here
says: `docs/DEPLOY.md` has the two commands, to be run after the
update. For a visitor the one difference before then is the
wording when an account is turned away. The server's log now has
the address beside the name on each arrival. Nothing in `src/`
changed, and the whole suite passes on the new pin with no test
changed. Deployed by Giles on 30 December 2026 and
opened that day, with the list of those kept out empty. Tried by
him with the real Google: an account that was on no list signed in
and joined; an address put in the list was turned away; and the log
gave the address behind a name. **The site is open to anyone with a
Google account.**

**Moved to wwwad-core `0ff39b7`: a "Privacy" link** (30
December 2026). With the site open to strangers, its server's log
holds their email addresses, and nothing on the site said so.
Giles wrote a privacy page for the seven sites he runs
(`https://wwwad.gpjt.dev/privacy.html`, from `gpjt/wwwad.gpjt.dev`),
and core's visitors code now takes a page's address and shows a
"Privacy" link last in the row of buttons at the foot of the
page: one line where this site calls `wwwadVisitors`. A
watcher sees it beside "Sign in with Google"; someone who has
joined in sees it after Chat, the count of watchers and You
(Giles, that evening: people expect to find a thing in the
same place, so it does not go when they join in, as it did at
first, nor move into the You panel). Looked at in pictures at
a phone's width and a desktop's, as a watcher and as someone
joined in with one watcher there: in the site's own panel
colours, and the four fit one row at 390 pixels. The whole
suite passes with no test changed. **That page says what this site
keeps, logs and sends: a change here to any of it is a change
there** (core's `docs/PRIVACY.md` has the shared part). This
site's own share of it: it fetches three.js from jsDelivr, and
nothing else from anywhere. Deployed by
Giles on 31 December 2026 and tried on a desktop and a phone:
right.

**On an iPhone the stick showed and nobody swam** (31 December
2026). Two friends of Giles's, each on an iPhone, could look
around with the right thumb and could not swim with the left;
he saw it on one of the phones himself: the stick came up under
the thumb and moving it did nothing. **The cause, read in the
source**: `src/60-swim.js` kept the browser's number for the
touch that holds the stick, with -1 for none, and asked "is
anyone holding it?" by whether that number was at least zero. A
browser may number a touch as it likes. **Not checked on an
iPhone, and only plausible until one tries the cure**: that an
iPhone's numbers are large and some below zero, which is what
people who have met this elsewhere report, and no statement by
its makers was found. It fits everything seen: the stick is
drawn on the press, whatever the number; looking never asked
that question; and the walking sites, whose library moves by
the stick's position without asking it, work on the same
phones. **Shown by a test**: a touch numbered below zero, made
up in headless Chromium, shows the stick and does not swim in
the page as it was, and swims in the page as it is. The cure:
no touch is `null`, and a number is only ever compared with
another. `test/swim.cjs` gained two checks, of that and of a
second thumb on the left not taking the stick from the first
(it did, for the same reason). The whole suite passes. These
notes record no earlier trial of this place on an iPhone.
**Deployed by Giles the same evening, and tried by one of the
two on her iPhone**: "She confirms that it's fixed." So the
cure is right on an iPhone; what numbers her phone gives its
touches was not looked at.
The walking library had the same two comparisons where a thumb
comes down, and there they cost less: a second thumb on one
side took over from the first. Put right there in `wwwad-walk`
`6ef3ccb`, on 1 January 2027.

**Tours for Giles to look at** (1 January 2027). Giles would have
every site's agent answer "give it a go" with links to views of
the thing, and build it in for good only once he has looked
(`world-wide-wad`'s design note, "Tours for the owner to look
at"). Taken from the site template's entries of 31 December 2026
and 1 January 2027 in its `CHANGES.md`, which are written for a
place that is walked. `?tour=city` after the page's address opens
the page alone, with no connection for presence, chat or voice,
at the first of eight views, with a bar at the foot to step
through them: where a visitor arrives (`?tour=city.round`), the
temple square on (`.temple`), the Interstice's door inside it
(`.interstice`), the theatre (`.theatre`), the Light (`.light`),
the palace's door inside the Light at the waterline (`.palace`),
the Well (`.well`) and the moor's door down it (`.moor`).
**What a swum place changed in the steps**: a stop has a height,
and always says how far up or down to look, so a row is a name,
the bar's words, three numbers for where and two for the look;
nothing is said of floors; the file is `src/78-tour.js`, before
`80-net.js`, which reads `tour` as the page loads; the bar
places and shows itself, this page having no class that does it;
and `npm run shot`, which this site lacked, is added for a
picture of one's own. Nothing here is sized from the camera's
field of view, so a stop that brings the view nearer needs
nothing more (`shots/tour_theatre_near.jpg`). **Found by looking
at the pictures**: three of a first six stops were wrong, each
taken from the Places list. The theatre's place is nose to its
wall, the Light's is at the foot of the tower and was labelled
as inside it, and a look down from the Well's place shows sand.
The stops are now the views this site's own picture script has
long taken, and the temple's is square on so that the door at
its far end is in the view. `npm run test:tour` passes (16 and 2
checks): the bar, the stops, the address following the stop with
the rest of it kept, the page loaded again at a stop and opening
there, a named shot moving the bar, a nearer view, and at a
phone's shape a bar that fits. It opens the page at a real
address, as a link does. All seventeen pictures were looked at.
Headless Chromium; nobody has opened this tour on a device.
Moved with it to `wwwad-core` `e7389ac`, whose shot tool the
tests use. The whole suite passes (exit 0) on that pin with the
tour in.

**Moved to wwwad-core `47b8c79`: one site's browser tests at a
time** (1 January 2027). A test tool alone: the first browser a
test process starts waits for its turn on the machine, so that
this site's tests and another's, started by agents that know
nothing of each other, do not run together (core's
`docs/TESTING.md`, "The tools"). Nothing a visitor meets changed,
and nothing is to be deployed for it. `npm run test:tour` passes
on the pin.

**The build checks what it is built from** (1 January 2027).
On the deployed machine this site's server was found with no
program on disk to start from (`docs/DEPLOY.md`, "Left with no
`.venv`"): updates that moved a pin had been put out as if
only the page had changed, with an `npm ci` and no `uv sync`
or restart after it. Two blocks in `build.mjs`, taken from
Amagasa Street, whose new keeper found the fault and built
them: before anything is written, the build compares each
dependency that `package.json` pins to a commit with what npm
says it installed, and refuses if they differ; and after
building it prints a `NOTE` if the server has no `.venv`. It
does not fail for that, since a fresh copy on a developer's
machine has none until `npm run serve` or a test makes one.
Tried by hand here in four cases: as it stands (built, the
same page byte for byte as without the blocks); a pin changed
in `package.json` (refused, nothing written); the `.venv`
moved aside (built, with the `NOTE`); npm's record moved aside
(refused). No test in the suite does any of it. Run on the
deployed machine that night, by the short update after the cure:
no refusal and no `NOTE` (Giles: "no errors").
A fifth case was missed, and found by Tallowwick's keeper on 2
January 2027: with nothing installed at all, the build stopped
with Node's own error before the check ran, because the shared
code was loaded by an `import` at the top of the file. That line
is now under the check. Tried here that day: the page is the same
byte for byte, and `build.mjs` with `package.json` alone in an
empty folder names each pin and says to run `npm ci`.

**Moved to wwwad-core `c8f8e23`: the voice numbers are the owner's
"Tuning"** (2 January 2027). The sound menu's "Advanced" section,
which every denizen had, is now "Tuning" and is shown only when
the page's address has `?sound=tune`: the voice code's numbers,
"Reset tuning", "Copy settings as JSON" and the line about the
nearest voice. No browser remembers those numbers now, and what
one held is dropped when it next loads the page. Signing in comes
back to the plain address, so whoever tunes signs in and joins in
first and then opens that one. **Nerathis's reverb is still
Claude's guesses**: this is where Giles would set it. Nothing in
`src/` changed but a comment. `test/voice.cjs`, which is this
site's own, follows core's: Ben opens the place at that address
after joining in, and Ada at the plain one has no such section.
The whole suite passes (exit 0) on the pin, and the menu at a
phone's shape was looked at, with "Tuning" in it
(`shots/sound_phone_menu.jpg`). Headless Chromium. **Deployed
the same day, and tried by Giles on the live site:** nothing of
it at the plain address, "Tuning" at `?sound=tune`, and a number
moved there back at the site's own after a reload.

**A dolphin is drawn with its eyes where its visitor is** (2
January 2027; Giles: "Yes, the eyes way"). A visitor sees from
their own position, and a dolphin was drawn with the middle of
its body there, 0.93 m behind its eyes. So its nose was 1.31 m
ahead of where its visitor saw from: 0.8 m through any wall they
swam up to (nobody gets nearer than half a metre), and out of
the far side of a thin one; and two people 2.2 m apart had their
noses 0.9 m from each other's view (1.8 m now). The change moves
the drawing and nothing else: the body is put 0.93 m back along
the way it points (`src/70-dolphins.js`, one line). What the
swimmer sees, how they collide and what is sent are all as they
were.
**Shown to Giles first as a trial**: a switch in the address
that drew them the old way, and a tour of four views with
dolphins put in them by the clock (to a thin wall and back, face
to face, turning on the spot, swimming round), served to him on
his own network. Eighteen pictures of those views, both ways,
were looked at here, and five at a phone's shape. The switch,
the tour and the means of putting dolphins into a stop were
taken out once he had chosen.
**What it costs, and is queued**: a dolphin turns about its
head, not its middle; and one that has turned right round hard
against a wall has 2 m of its body in the stone until it swims
off, where the old way had 1.1 m of tail there. Giles: "I'd like
to work out a way around that, but yes, it's OK for now", as a
task of its own, low on the list (the project's design note has
it). One way was thought through and not tried: keeping the
whole body out of stone by collision. The channel on the Arches
is 1.8 m wide, and a body 2.6 m long that could not pass through
stone could not turn round or look up in it.
**The Arches place moved 2.5 m north**, to `[-46, 6, -24.5]`,
here and in `place.json` (Giles agreed): it had its visitor's
back half a metre from the theatre's outer wall, so an arriving
dolphin would have had 2 m of body in it (1.1 m before). No
other site asks for that place by name. No other Place has any
of the body in stone (measured in the page, along the body's
length, against the colliders).
**A name** stays 0.62 m above its visitor, which is now over the
head and not the fin: pictures of a real visitor side on,
facing, and looking steeply up and down were looked at and sent
to Giles. `fullWithin` stays 3.
**Checked**: `test/server.cjs` has two new checks, each of which
went the other way before: facing the page's visitor from 1.2 m
the other dolphin is drawn, and 2 m past them and facing away it
is not (their eye is inside its body).
The whole suite passes (exit 0) with them, in headless Chromium.
**Deployed and tried by Giles on 2 January 2027**, two devices
signed in: the nose stops short of a wall, two face to face do
not fill each other's view, and an arrival at the Arches is
clear of the wall. Turning on the spot is "not quite right, but
not jarring. If we had a good turning animation it would work
fine": a dolphin's body is stiff but for its tail, and it turns
about its head. Improving how a dolphin moves is on the
project's list.

**Deployed** by Giles on 12 December 2026, at `nerathis.gpjt.dev`, by
`docs/DEPLOY.md` and `deploy/nerathis.service`: a fourth site on the VM
that runs the other three, with a folder and a service of its own,
sharing their user, settings folder, Google client and nginx. He reports
that everything works. Found on the way, about building on core: a site
that depends on core by a git address needs `allow-git` set for npm 12
(`.npmrc`), and a fresh `npm ci` fetches core from GitHub with no key,
although the lock file names an `ssh` address.

The three portals in from the other sites were built in `world-wide-wad`
on 12 December 2026. Each repository tests its own side of a portal: no
test yet runs all four servers and goes through one.

**The portals' pictures as files** (17 December 2026), built and
tested; with it the site moved to `wwwad-core` `d974173`. Checked in headless Chromium only. The whole suite passes,
with two new specs for the portals. Pictures of the three portals from
the source as it was and as it is are the same in every pixel (1280 by
720). The street's portal was looked at with its picture and without:
without, it is a plain sheet of its own colour, and nothing in the
page fails. `wwwad-core`'s real server, run here, sent each picture as
the file is. Not checked: the page opened from disk.

Deployed on 18 December 2026 with nginx sending the pictures
(`docs/DEPLOY.md` has the record): Giles reports that the site is
right on a desktop and on a phone. From another machine, the public
page is the one built from this repository and each picture comes as
the file here, sent by nginx.

Moved to `wwwad-core` `73d34c3` (18 December 2026), which changes the
test tools and nothing a visitor meets: a picture is taken with every
fade run to its end. It was a picture of this place, taken for another
site's portal with the boot log still fading across it, that showed
the need. The whole suite passes. The two-second waits at the head of
the portals' specs are gone, and the six portal pictures taken with
them and without are the same in every pixel. Not deployed: the page built
now differs from the one on the web only in comments.

**The portals changed** (18 December 2026; "The portals, changed on 18
December 2026", above), at `wwwad-core` `73d34c3`, in headless
Chromium only. The whole suite passes, with the swimming test's
checks of the portals naming the new places and links, and the
portals' two specs the new keys. Looked at: the temple's doorway from the room and
from further back; the Light's opening from inside under water, from
inside afloat, from outside under water and from outside afloat; and
both without their pictures. Not checked: the real ways through, which
need this deployed; a phone in the hand.
