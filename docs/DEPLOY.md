# Deploying Nerathis

How Nerathis is put on the internet as `nerathis.gpjt.dev`. The general
account is `docs/DEPLOY.md` in `wwwad-core` (after `npm install`, in
`node_modules/wwwad-core/`): what a deployed site is, what the web
server in front must do, and how to set a machine up. This note is those
steps with this site's names.

Status: deployed. It has been at this address since 12 December 2026, when Giles set it
up by an earlier form of this note and reported that everything worked.
Which checks he ran is not recorded. Two things went wrong then and were
mended: npm 12 refused the git dependency (hence `.npmrc`), and a
command that was in a sentence and not in a command block was missed.

The note was rewritten on 14 December 2026 as how the site is deployed,
not how it was moved. **In this form it has not been followed from
nothing.** Its commands are the ones that were run. Step 4 is new: until
that day the machine's nginx had every site in one file, kept in
`world-wide-wad`. Giles installed this site's file and switched nginx to
include it the same day, and reports that it went smoothly.

**The portals' pictures are files beside the page, and nginx sends
them**, since 18 December 2026 (commit `a40df82`). "How the
pictures were brought out of the page", at the end, is the record.
"Installing" as it stands has still not been followed from nothing.

**Voice chat goes out by "Updating"** (built 21 December 2026;
`docs/DESIGN.md`, "Voice, brought from Amagasa Street"). It needs the
whole update with the restart, since `package.json` and `place.json`
both change. Nothing in nginx's file or the settings changes: Amagasa
Street's voice has run behind this machine's nginx since 19 December
2026 with nothing changed for it, and this site's nginx file is the
same as the street's but for its names. "Voice", below, says what to
look for.

The same day the site moved to `wwwad-core` `1040bec`, in which the
place file's `"height_counts"` is called `"max_speed_counts_height"`
(`place.json` here has the new name). The two go together in one
commit: a server at that core refuses a place file with the old
name, and says so in the service's log. Giles deployed it that day
by "Updating" and reports that voice works well.

**The voice code and the buttons' pictures come from `wwwad-core`
`4e7830c`** (22 December 2026): the site keeps no copy of either. It
goes out by "Updating", the whole of it with the restart, since
`package.json` changes. Nothing in nginx's file, the settings or
`place.json` changes, and nothing a visitor meets is meant to: the
buttons, the menu and what a browser remembered should be as they
were. Worth a look after: the five buttons at the top right, the
sound menu, and a voice from one side. Giles deployed it on 22
December 2026.

**Moved to `wwwad-core` `2d7a06a`** (22 December 2026, later;
`docs/DESIGN.md`, "Still to do, in order"). It goes out by
"Updating", the whole of it, since `package.json` changes. Only the
page's shared code is different, and nothing a visitor meets is
meant to change: voices are as loud as they were, the slider reads
as it did, and what a browser remembered is kept. Deployed by Giles on 22 December 2026.

**A click no longer takes hold of the mouse** (22 December 2026,
last; `docs/DESIGN.md`, "Still to do, in order"). Only the page
changed, so it goes out by `git pull` and the build line, with no
restart. Worth a look after, on a desktop: a click on the view does
nothing but give it the keyboard, a drag looks around, and the hint
says nothing of holding the view. Deployed by Giles on 22 December
2026, and right.

**Moved to `wwwad-core` `39b4d7e`: a microphone turned off and on is
heard again** (23 December 2026; `docs/DESIGN.md`, "Still to do, in
order"). It goes out by "Updating", the whole of it, since
`package.json` changes. Only the page's shared code is different.
Worth trying after, with a second person: turn the microphone off
and on, and be heard again. Deployed by Giles on 23 December 2026,
who checked it and found it working.

**The arrow keys look; moved to `wwwad-core` `081245f`** (29
December 2026; `docs/DESIGN.md`, "The arrow keys look, all four").
It goes out by "Updating", the whole of it, with the restart: the
server's code is newer too, and the server and the page go
together. No avatars here: the place file does not ask for them.
Worth a look after, on a desktop: W and S swim, A and D turn, the
arrows look (up and down tip the view), and the hint says so; and
voice with a second person, as before. Deployed by Giles, who
reported on 30 December 2026 that he had tried it and found all of
it right.

**The microphone stays on across a change of name or colour; moved
to `wwwad-core` `6f94661`** (30 December 2026; `docs/DESIGN.md`,
"Moved to wwwad-core `6f94661`"). It goes out by "Updating", the
whole of it, with the restart. Worth trying after, with a second
person: with the microphone on, open You, change the name or the
colour, press Change, and go on talking; the other should hear you
again within a second or two, with nothing pressed. Deployed by
Giles on 30 December 2026 and tried: right.

**Moved to `wwwad-core` `55b4e5f`: the site may be opened to everyone**
(30 December 2026; `docs/DESIGN.md`, "Moved to wwwad-core
`55b4e5f`"). It goes out by "Updating", the whole of it, with the
restart, and comes up as it was: friends only. Opening it is a
change to the settings, made
**after** the update and not before, since the older server does not
start with the new line. Once for the machine, an empty list of those
kept out:

```
sudo touch /etc/wwwad/blocked.txt && sudo chown root:wwwad /etc/wwwad/blocked.txt && sudo chmod 640 /etc/wwwad/blocked.txt
```

Then for this site, the one line of its settings changed, and a
restart:

```
sudo sed -i 's|^WWWAD_ALLOWED_EMAILS=.*|WWWAD_BLOCKED_EMAILS=/etc/wwwad/blocked.txt|' /etc/wwwad/nerathis.env && sudo systemctl restart nerathis
```

To see that it took (this prints the name of a file and nobody's
address):

```
sudo journalctl -u nerathis -n 30 --no-pager | grep "may join in"
```

It should say that anyone with a Google account may join in, but for
those listed in `/etc/wwwad/blocked.txt`. To go back to friends only:

```
sudo sed -i 's|^WWWAD_BLOCKED_EMAILS=.*|WWWAD_ALLOWED_EMAILS=/etc/wwwad/allowed.txt|' /etc/wwwad/nerathis.env && sudo systemctl restart nerathis
```

Keeping someone out, and finding the address behind a name, is in
core's `docs/SIGN-IN-SETUP.md`, "Keeping someone out of an open
site". Deployed by Giles on 30 December 2026, and the site opened
that day: he joined with a Google account that was on no list,
was turned away with an address in the list of those kept out, and
found whose account a name was by the log.

**Moved to `wwwad-core` `0ff39b7`: a "Privacy" link in the row of
buttons** (30 December 2026; `docs/DESIGN.md`,
"Moved to wwwad-core `0ff39b7`"). The page alone changed, so
`git pull` and the build line are enough, with no restart
("Updating"). To check it: open the site in a window that is not
signed in. "Privacy" should stand to the right of "Sign in with
Google", and lead to `https://wwwad.gpjt.dev/privacy.html` in a tab
of its own. Sign in and join in: it should still be there, last in
the row after Chat, the count of watchers (when someone is watching)
and You, and on a phone the four should fit one row. It goes while
the You panel or the box for typing chat is open. Deployed by Giles
on 31 December 2026 and tried on a desktop and a phone: right.

**The stick on an iPhone** (31 December 2026; `docs/DESIGN.md`, "On
an iPhone the stick showed and nobody swam"; `1613b82`). The page
alone changed, so `git pull` and the build line are enough, with no
restart ("Updating"). To check it, on an iPhone: load the page
afresh, push up with the left thumb, and you should swim; drag with
the right thumb meanwhile and the view should turn without the
stick letting go. Deployed by Giles that evening and tried by a
friend of his on her iPhone: fixed.

**Left with no `.venv`, and how** (found on 1 January 2027).
The agent that had just taken over Amagasa Street found its server
running from memory, with no program on disk to start from, and
Giles's listing of the machine that evening showed the same of this
site: no `node_modules/wwwad-core/server/.venv/bin/wwwad-server`
here. **The fault was in the records below and in the commands
given with them.** Several say of an update that moved a pin that
"the page alone changed, so `git pull` and the build line are
enough, with no restart". That was wrong each time: a moved pin
changes `package.json`, and "Updating" has always said the short
update is for when it is untouched. The command given to Giles for
those updates had `npm ci` in it, so that the page would be built
from the new shared code, and neither `uv sync` nor a restart
after it. `npm ci` took the `.venv` away with `node_modules`, and
the server ran on from what it had in memory. A restart, a crash or
a reboot would have left the site down. Which of the entries below
were so: every one that names a move of `wwwad-core` or
`wwwad-walk` and says the build line was enough. The cure is the
whole update, given to Giles on 1 January 2027 as the one line now
in "Updating". **He ran it that night, for this site and the other,
and reports that "all looks good"**: the line ends by listing the
server's program and saying the service is active, and he was asked
to sign in and join in after. That update was of the commit before
the guard. The guard went out after it by the short update, the
same night, which "ran with no errors": so the build found the
pinned commits installed and a `.venv` there, and said nothing.
"Updating" now says which update to use by one test alone
(are `package.json` or `place.json` touched?), and the build
refuses or warns (`docs/DESIGN.md`).

**Tours, and `wwwad-core` `e7389ac`** (1 January 2027;
`docs/DESIGN.md`, "Tours for Giles to look at"). The page alone
changed (the pin brings only a test tool), so `git pull` and the
build line are enough, with no restart ("Updating"). To check it,
put `?tour=city` after the site's address: the page should open
where a visitor arrives, with a bar at the foot, nobody else there
and no way to sign in, and the arrows should step through eight
views. Load the page again at any of them: it should open at the
same one. Deployed by Giles on 1 January 2027, after he had looked
at the tour from a served working copy.

**A dolphin drawn with its eyes where its visitor is** (2 January
2027, commit `dbaa638`; `docs/DESIGN.md` has the change). The
whole update, since `place.json` is touched (the Arches place
moved). Deployed by Giles that day by the one line in "Updating",
and tried by him with two devices signed in: a nose stops short
of a wall swum up to; two dolphins face to face do not fill each
other's view; one arriving at the Arches is clear of the wall
behind it. A dolphin turning on the spot is "not quite right, but
not jarring": it turns about its head, and a turning movement of
its own would carry it. Improving how a dolphin moves is on the
project's list.

**Moved to `wwwad-core` `c8f8e23`: "Tuning" at `?sound=tune`** (2
January 2027; `docs/DESIGN.md` has the change). The whole update,
since `package.json` is touched. To check it, signed in and joined
in with the sound on: at the plain address the sound menu should
hold "Voices" and "Reset the volume" and nothing under them; with
`?sound=tune` on the end of the address it should also hold
"Tuning", open, with eight controls, "Reset tuning", "Copy
settings as JSON" and a line about the nearest voice. A number
moved there is back at the site's own when the page is loaded
again ("Reverb amount" is 0.3 here). **Deployed by Giles, 2
January 2027, who tried all three on the live site:** no such
section at the plain address; "Tuning" with its controls at
`?sound=tune`; a number moved and back at the site's own after a
reload.

## What it is

| | |
|---|---|
| Address | `https://nerathis.gpjt.dev` |
| Folder | `/opt/nerathis` |
| Service | `nerathis`, from `deploy/nerathis.service` |
| Port | 8768, on `127.0.0.1` |
| Settings | `/etc/wwwad/nerathis.env` |
| nginx | `/etc/nginx/wwwad/nerathis.conf`, from `deploy/nginx.conf` |
| Pictures | `/opt/nerathis/static/pictures`, asked for at `/static/pictures/`. nginx serves them, and `WWWAD_SERVE_STATIC=no` in the settings tells the site's server not to |

It runs as the user `wwwad`. Its server is `wwwad-core`'s, which
`npm ci` fetches at the commit `package.json` names.

## Installing

On a machine set up as core's guide says ("Setting up the machine,
once").

1. **The code, the page and the server.**

   ```
   sudo git clone https://github.com/gpjt/nerathis.git /opt/nerathis
   sudo chown -R wwwad:wwwad /opt/nerathis
   ```

   Then as `wwwad`:

   ```
   sudo -u wwwad -H bash
   cd /opt/nerathis
   npm ci --omit=dev
   uv sync --project node_modules/wwwad-core/server --no-dev
   npm run build
   exit
   ```

   (`.npmrc` here sets `allow-git=all`, which npm 12 needs before it
   will fetch a git dependency.)

2. **Settings.** `/etc/wwwad/nerathis.env`:

   ```
   PORT=8768
   WWWAD_PUBLIC_URL=https://nerathis.gpjt.dev
   WWWAD_GOOGLE_CLIENT_ID=...
   WWWAD_GOOGLE_CLIENT_SECRET=...
   WWWAD_SESSION_SECRET=...
   WWWAD_ALLOWED_EMAILS=/etc/wwwad/allowed.txt
   WWWAD_SERVE_STATIC=no
   ```

   What the four above the last are, and where they come from, is in
   core's `docs/SIGN-IN-SETUP.md`. The last tells the site's server to
   leave the portals' pictures to nginx (step 4, and "The portals'
   pictures" below). The file is never put in a repository.

   **The site is open to everyone since 30 December 2026** (the entry
   near the top of this file): on the machine the sixth line is now
   `WWWAD_BLOCKED_EMAILS=/etc/wwwad/blocked.txt`, a list of the
   addresses kept out, where the other was a list of those let in.
   A site has one or the other.

   ```
   sudo chown root:wwwad /etc/wwwad/nerathis.env
   sudo chmod 640 /etc/wwwad/nerathis.env
   ```

3. **The service.**

   ```
   sudo cp /opt/nerathis/deploy/nerathis.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now nerathis
   ```

   Give the server a few seconds, then read its log. (`systemctl`
   comes back as soon as the server has been started, before it has
   written anything: read in the same breath, the log stops at
   "Started".)

   ```
   sudo journalctl -u nerathis -n 20 --no-pager
   ```

   The log should say `listening on http://127.0.0.1:8768/` and should
   not carry the warning that no sign-in is set up. Of the pictures it
   should say:

   ```
   Nerathis: /static/pictures/ is not served from here (WWWAD_SERVE_STATIC is no): requests for it get 404 unless a web server in front serves /opt/nerathis/static/pictures
   ```

4. **nginx.**

   ```
   sudo cp /opt/nerathis/deploy/nginx.conf /etc/nginx/wwwad/nerathis.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```

   The file passes every request on to the site's server, but for those
   under `/static/pictures/`, which nginx answers from the folder
   itself.

5. **Outside this machine.** The name `nerathis.gpjt.dev` must reach it over
   `https`, and the Google client whose keys are in the settings file
   must list this redirect address:

   ```
   https://nerathis.gpjt.dev/auth/google/callback
   ```

## The portals' pictures

The views through the three portals are pictures in `static/pictures`,
which `place.json` lists as the site's static files (wwwad-core's
`docs/STATIC.md` is the account of those). The page asks for each at
`/static/pictures/` once it has started. A portal whose picture does not
come shows its own colour, and leads where it led all the same: the worst a
mistake here can do is take the pictures away.

**Who sends them.** nginx: the `location /static/pictures/` block in
`deploy/nginx.conf` reads the folder itself. The site's server would
send them too, and `WWWAD_SERVE_STATIC=no` in its settings tells it not
to, so that a picture nginx fails to send shows as missing; otherwise
the server would quietly cover for nginx.

**To see who is sending them**, on the machine. The site's server,
asked on its own port, should refuse:

```
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8768/static/pictures/portal-hainmoor.jpg
```

which prints `404`. nginx, asked itself, should send the picture:

```
curl -s -o /dev/null -D - -H 'Host: nerathis.gpjt.dev' http://127.0.0.1/static/pictures/portal-hainmoor.jpg
```

which begins `HTTP/1.1 200 OK` and has `Content-Type: image/jpeg` and
`Accept-Ranges: bytes` among its lines. (The site's server says
`Accept-Ranges: none`: it sends a file whole or not at all.)

**To have the site's server send them instead**, if nginx's block gives
trouble. First the server:

```
sudo sed -i '/^WWWAD_SERVE_STATIC=/d' /etc/wwwad/nerathis.env
sudo systemctl restart nerathis
```

then take the `location /static/pictures/ { ... }` block out of nginx's
file for the site, leaving `location /`:

```
sudoedit /etc/nginx/wwwad/nerathis.conf
```

```
sudo nginx -t && sudo systemctl reload nginx
```

In that order no picture is missing at any moment. To hand them back
to nginx, the other way about: the block first, then the setting.

**When a picture is replaced or added**, `git pull` is all it takes:
nginx reads the file each time it is asked for, and browsers ask each
time whether theirs is still good. **When the list of folders in
`place.json` changes**, `deploy/nginx.conf` must change with it. In
`/opt/nerathis`, this prints the lines for it:

```
node node_modules/wwwad-core/scripts/static.cjs nginx
```

## Checking it

From anywhere:

```
curl -s -o /dev/null -D - https://nerathis.gpjt.dev/ | head -5          # 200, text/html
curl -s -o /dev/null -D - https://nerathis.gpjt.dev/auth/google/login | grep -i '^location'    # accounts.google.com, with redirect_uri=https%3A%2F%2Fnerathis...
```

The pictures, on the machine, from the site's folder (or on any
machine with this repository at the deployed commit, after
`npm install`, with what follows `&&`):

```
sudo -u wwwad -H bash -c "cd /opt/nerathis && node node_modules/wwwad-core/scripts/static.cjs check https://nerathis.gpjt.dev"
```

It asks for one file from each folder `place.json` lists and says `ok`
when what comes is the file it has. Its last line says who sent it:
`part of it can be asked for` is nginx, and `it is sent whole or not at
all` is the site's own server.

Then in a browser:

1. The page loads and you are in the water, a watcher, with "Sign in with
   Google" at the bottom left. If the button is missing, the WebSocket is
   not getting through.
2. Sign in, join in, and see yourself as a dolphin from a second browser.
   Look up and down: the dolphin should tilt.
3. Swim through each of the three portals. They are not in the Places
   menu, and are at different depths; `PORTALS` in `src/75-portals.js`
   says where each is. The sign should name the real host, and you should arrive by
   the other site's portal back.
4. On a phone: sign in, swim, and check that it is smooth enough with the
   city in view. Whether this has been tried on a phone since the city
   was built is not recorded.

## Voice

`place.json` turns it on (`"voice": {"radius": 20}`); wwwad-core's
`docs/VOICE.md` is the owner's guide, with what it costs in bandwidth
and what each setting does. To turn it off, take that line out of
`place.json` in the repository and update as below: the loudspeaker
and the microphone go, and the server hands out no voice connections.

A page that listens or speaks opens a second WebSocket, at `/voice`,
beside the ordinary one at `/ws`. `location /` in this site's nginx
file covers both.

After the restart the service's log should have a line saying that
voice is on:

```
sudo journalctl -u nerathis -n 30 --no-pager | grep -i voice
```

It should read `voice is on: heard within 20 m, at most 4 voices to a
listener`. Then, in two browsers signed in as two people, both joined
in, a few metres apart:

1. Each has a loudspeaker and a microphone at the top, each with a
   line through it. (Someone who has not joined in has neither.)
2. In both, press the loudspeaker. In one, press the microphone and
   say yes when the browser asks. Speak: the other should hear it.
   Use headphones on at least one if they are in the same room.
3. Swim one of them away: the voice should fade, and be gone by
   twenty metres. Swim one straight up from beside the other: it
   should fade the same way.

**If the sound and a microphone are on and nothing is heard**, open the
browser's developer tools on the listening page, on its Network tab,
filtered to WebSockets (`WS`), and press the loudspeaker off and on.
There should be a second connection, to `/voice?ticket=...`, that
stays open. If it fails or closes at once, the trouble is between the
browser and the site's server. If it stays open, the trouble is in
the page.

## Updating

As `wwwad`, in `/opt/nerathis`:

```
sudo -u wwwad -H bash
cd /opt/nerathis
git pull
npm ci --omit=dev
uv sync --project node_modules/wwwad-core/server --no-dev
npm run build
exit
```

then:

```
sudo systemctl restart nerathis
```

`npm ci` empties `node_modules` and fills it again, which takes the
server's `.venv` with it; that is why `uv sync` is run every time, and
why the service is restarted afterwards. **Never the one without the
other.** A site left with no `.venv` runs on from memory and cannot
start again after a restart, a crash or a reboot, and nothing shows it
(it happened here: "Left with no `.venv`", above). The whole update
on one line, which restarts the service only if everything before it
worked and the server's program is there:

```
sudo -u wwwad -H bash -c "cd /opt/nerathis && git pull && npm ci --omit=dev && uv sync --project node_modules/wwwad-core/server --no-dev && npm run build && ls -l node_modules/wwwad-core/server/.venv/bin/wwwad-server" && sudo systemctl restart nerathis && systemctl is-active nerathis
```

If it stops early, do not restart by hand: the running server may be
all there is.

**Which update: look at `package.json` and `place.json`, and at
nothing else.** If the commits being deployed touch either, it is
the whole update, whatever the change is for. A pin that moved for
a test tool alone has still moved, and the build takes the shared
page code from `node_modules`. When neither file is touched, `git
pull` and the build line are enough, with no restart: the server
reads the page from disk for each request.

```
sudo -u wwwad -H bash -c "cd /opt/nerathis && git pull && npm run build"
```

**There is no `npm ci` in the short update, and there must never
be.** The build guards both mistakes since 1 January 2027
(`build.mjs`): it refuses, writing nothing, when `node_modules` does
not hold the commits `package.json` names, which is what the short
update meets after a pin has moved; and it prints a `NOTE` when the
server has no `.venv`. A refusal means the whole update. A `NOTE`
on the deployed machine means `uv sync` before anything else. (In
the whole update `uv sync` comes before the build for that reason:
a `NOTE` is then always a fault, and never to be passed over.)

A restart drops everyone here for a few seconds. Pages reconnect by
themselves and denizens rejoin without being asked.

To go back to an earlier build, do the same with
`git checkout <commit>` in place of `git pull`.

If `deploy/nginx.conf` or `deploy/nerathis.service` has changed, copy it
again as in steps 3 and 4.

## How the pictures were brought out of the page

A record, 18 December 2026. The machine ran this site with its
pictures in the page (commit `31187b8`). Giles ran the commands,
for this site and the other two that moved with it, in the order that
had been followed for Amagasa Street the day before:

1. **The update, with the site's own server sending the pictures**:
   "Updating", and the server's log saying it was serving
   `/static/pictures/`.
2. **nginx reads the pictures itself**: the file nginx had for the
   site kept as `/etc/nginx/nerathis.conf.before-pictures`, and
   `deploy/nginx.conf` put in its place.
3. **The site's server told to leave them alone**:
   `WWWAD_SERVE_STATIC=no` added to the settings, and the server
   restarted.
4. **Looked at.**

Giles reports all three sites confirmed, on a desktop and on a phone.
What each command printed was not passed on and is not recorded.

Asked from another machine afterwards, by Claude:

- The public page is the one built from `a40df82`, byte for
  byte.
- Each of the three pictures comes as the file in this repository.
- wwwad-core's `check` says `ok`, 304 when asked again, and "part of
  it can be asked for": nginx is sending them. (Step 3 cannot be seen
  from outside; that the site's server no longer sends them rests on
  Giles's report.)
- A picture comes with `Content-Type: image/jpeg`,
  `Cache-Control: no-cache`, `X-Content-Type-Options: nosniff` and
  `Accept-Ranges: bytes`.
- The folder's own address gets 403, a name starting with a dot 404,
  and a name with no file 404.

To go back to the site's own server sending the pictures: "The
portals' pictures", above. The kept file
`/etc/nginx/nerathis.conf.before-pictures` is of no further use and may
be removed.
