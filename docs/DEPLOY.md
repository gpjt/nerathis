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

## What it is

| | |
|---|---|
| Address | `https://nerathis.gpjt.dev` |
| Folder | `/opt/nerathis` |
| Service | `nerathis`, from `deploy/nerathis.service` |
| Port | 8768, on `127.0.0.1` |
| Settings | `/etc/wwwad/nerathis.env` |
| nginx | `/etc/nginx/wwwad/nerathis.conf`, from `deploy/nginx.conf` |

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
   WWWAD_SITES=deploy/sites.json npm run build
   uv sync --project node_modules/wwwad-core/server --no-dev
   exit
   ```

   `WWWAD_SITES=deploy/sites.json` makes the portals lead to the other
   sites' real addresses. (`.npmrc` here sets `allow-git=all`, which
   npm 12 needs before it will fetch a git dependency.)

2. **Settings.** `/etc/wwwad/nerathis.env`:

   ```
   PORT=8768
   WWWAD_PUBLIC_URL=https://nerathis.gpjt.dev
   WWWAD_GOOGLE_CLIENT_ID=...
   WWWAD_GOOGLE_CLIENT_SECRET=...
   WWWAD_SESSION_SECRET=...
   WWWAD_ALLOWED_EMAILS=/etc/wwwad/allowed.txt
   ```

   What the last four are, and where they come from, is in core's
   `docs/SIGN-IN-SETUP.md`. The file is never put in a repository.

   ```
   sudo chown root:wwwad /etc/wwwad/nerathis.env
   sudo chmod 640 /etc/wwwad/nerathis.env
   ```

3. **The service.**

   ```
   sudo cp /opt/nerathis/deploy/nerathis.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now nerathis
   sudo journalctl -u nerathis -n 20
   ```

   The log should say `listening on http://127.0.0.1:8768/` and should
   not carry the warning that no sign-in is set up.

4. **nginx.**

   ```
   sudo cp /opt/nerathis/deploy/nginx.conf /etc/nginx/wwwad/nerathis.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```

5. **Outside this machine.** The name `nerathis.gpjt.dev` must reach it over
   `https`, and the Google client whose keys are in the settings file
   must list this redirect address:

   ```
   https://nerathis.gpjt.dev/auth/google/callback
   ```

## Checking it

From anywhere:

```
curl -s -o /dev/null -D - https://nerathis.gpjt.dev/ | head -5          # 200, text/html
curl -s -o /dev/null -D - https://nerathis.gpjt.dev/auth/google/login | grep -i '^location'    # accounts.google.com, with redirect_uri=https%3A%2F%2Fnerathis...
```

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

## Updating

As `wwwad`, in `/opt/nerathis`:

```
sudo -u wwwad -H bash
cd /opt/nerathis
git pull
npm ci --omit=dev
WWWAD_SITES=deploy/sites.json npm run build
uv sync --project node_modules/wwwad-core/server --no-dev
exit
```

then:

```
sudo systemctl restart nerathis
```

`npm ci` empties `node_modules` and fills it again, which takes the
server's `.venv` with it; that is why `uv sync` is run every time, and
why the service is restarted afterwards. When only this site's own page
has changed (`package.json` and `place.json` untouched), `git pull` and
the build line are enough, with no restart: the server reads the page
from disk for each request.

A restart drops everyone here for a few seconds. Pages reconnect by
themselves and denizens rejoin without being asked.

To go back to an earlier build, do the same with
`git checkout <commit>` in place of `git pull`.

If `deploy/nginx.conf` or `deploy/nerathis.service` has changed, copy it
again as in steps 3 and 4.
