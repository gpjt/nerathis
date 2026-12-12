# Deploying Nerathis

How Nerathis is put on the internet as `nerathis.gpjt.dev`, as a fourth
site on the VM that already runs `amagasa.gpjt.dev`, `palazzo.gpjt.dev`
and `hainmoor.gpjt.dev`.

Status: **carried out by Giles on 12 December 2026**, by following this
document; he reports that everything works, and that the other three
sites were rebuilt with their portals here. Which of the checks under
"Checking it" he ran is not recorded. Two things went wrong on the way
and are mended below: npm 12 on the VM refused the git dependency (now
`.npmrc`), and the `git pull` in step 5 was in a sentence and not among
the commands, so it was missed.

It follows what Giles did for the first three sites on 10 December 2026,
which is written in `docs/DEPLOY.md` of the `world-wide-wad` repository.
Read that first: the shape of the thing, and
what each nginx must do, are there and are not repeated here.

## What is different about this site

- It is in a repository of its own, so it has a folder of its own on the
  VM (`/opt/nerathis`) and a service file of its own
  (`deploy/nerathis.service`), not an instance of `wwwad@.service`.
- Its server is `wwwad-core`'s, fetched by `npm ci` into `node_modules`.
  The three sites still run the copy of the server in `world-wide-wad`.
  The two speak the same protocol; core's also carries `pitch`.
- It shares with the three sites: the user `wwwad`, the folder
  `/etc/wwwad/` for settings, `allowed.txt`, the Google client, and the
  VM's nginx, whose configuration is one file kept in `world-wide-wad`
  (`deploy/nginx.conf`).

## The order matters

(For a first deployment. Both steps are done.)

1. Nerathis goes up first (below).
2. Then the three sites are rebuilt, so that their new portals lead
   somewhere ("Then the other three sites").

Until step 2, nothing on the three sites leads here, and nobody is sent
to an address that does not answer.

## Setting it up

1. **The name.** Point `nerathis.gpjt.dev` where the other three names
   point, and give the front nginx a fourth site like the others: a
   certificate for the name, `http` redirected to `https`, everything
   passed to the VM's port 80 with the `Host` header unchanged and the
   WebSocket upgrade.

2. **The code, the page and the server.** On the VM:

   ```
   sudo git clone https://github.com/gpjt/nerathis.git /opt/nerathis
   sudo chown -R wwwad:wwwad /opt/nerathis
   ```

   Then as `wwwad` (`sudo -u wwwad -H bash`, then `cd /opt/nerathis`):

   ```
   npm ci --omit=dev
   WWWAD_SITES=deploy/sites.json npm run build
   uv sync --project node_modules/wwwad-core/server --no-dev
   ```

   `npm ci` fetches `wwwad-core` from GitHub at the commit `package.json`
   names; the repository is public and no key is needed. npm 12 refuses
   git dependencies by default (`EALLOWGIT`, met on the VM on 12 December
   2026); `.npmrc` here sets `allow-git=all` so that it does not. `--omit=dev`
   leaves out the browser the tests use. `WWWAD_SITES=deploy/sites.json`
   makes the portals lead to the real addresses. `uv sync` makes
   `node_modules/wwwad-core/server/.venv`, with the `wwwad-server` command
   in it.

3. **Settings.** `/etc/wwwad/nerathis.env`, beside the other three:

   ```
   PORT=8768
   WWWAD_PUBLIC_URL=https://nerathis.gpjt.dev
   WWWAD_GOOGLE_CLIENT_ID=...
   WWWAD_GOOGLE_CLIENT_SECRET=...
   WWWAD_SESSION_SECRET=...
   WWWAD_ALLOWED_EMAILS=/etc/wwwad/allowed.txt
   ```

   No trailing slash on the address. The Google keys are the same as in
   the other three files. The session secret is a new one of this site's
   own, made as the others were (`docs/SIGN-IN-SETUP.md` in
   `world-wide-wad`). Copying one of the other files and changing three
   lines is the quickest way. Then:

   ```
   sudo chown root:wwwad /etc/wwwad/nerathis.env
   sudo chmod 640 /etc/wwwad/nerathis.env
   ```

   Never put these values in the repository, in a page, or in a
   conversation with Claude.

4. **The service.**

   ```
   sudo cp /opt/nerathis/deploy/nerathis.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now nerathis
   journalctl -u nerathis -n 20
   ```

   The log should say `Nerathis: listening on http://127.0.0.1:8768/` and
   should not carry the warning that no sign-in is set up.

5. **nginx on the VM.** Its configuration is `deploy/nginx.conf` in
   `world-wide-wad`, which has a server block for `nerathis.gpjt.dev`
   from 12 December 2026. Fetch it first, as `wwwad`:

   ```
   cd /opt/wwwad
   git pull
   ```

   Only the pull: do not build there until "Then the other three sites".
   Then, as yourself:

   ```
   grep -c nerathis /opt/wwwad/deploy/nginx.conf      # not 0: the pull brought the new block
   sudo cp /opt/wwwad/deploy/nginx.conf /etc/nginx/nginx.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```

6. **Google.** Add to the deployed client, beside the other three (Part 2
   of `docs/SIGN-IN-SETUP.md` in `world-wide-wad`), one more redirect
   address:

   ```
   https://nerathis.gpjt.dev/auth/google/callback
   ```

   Google says a change to a client can take from five minutes to a few
   hours to apply.

## Checking it

From anywhere:

```
curl -s -o /dev/null -D - https://nerathis.gpjt.dev/ | head -5          # 200, text/html
curl -s -o /dev/null -D - -H 'Accept-Encoding: gzip' https://nerathis.gpjt.dev/ | grep -i content-encoding     # gzip
curl -s -o /dev/null -D - https://nerathis.gpjt.dev/auth/google/login | grep -i '^location'    # accounts.google.com, with redirect_uri=https%3A%2F%2Fnerathis...
```

If `redirect_uri` in the last starts `http%3A` or names `127.0.0.1`,
`WWWAD_PUBLIC_URL` is not reaching the server. A 404 there means the
server has no sign-in settings at all.

Then in a browser:

1. The page loads and you are in the water, a watcher, with "Sign in with
   Google" at the bottom left. If the button is missing, the WebSocket is
   not getting through.
2. Sign in, join in, and see yourself as a dolphin from a second browser.
   Look up and down: the dolphin should tilt.
3. Swim through each of the three portals (Places has a "door" entry by
   each). The sign should name the real host. Arriving at the other site
   works before that site is rebuilt, but it puts you at its usual
   starting point, not by its portal back, and Back is then the way home.
4. On a phone: sign in, swim, and check that it is smooth enough with the
   city in view. This has not been tried on a phone since the city was
   built.

## Then the other three sites

When Nerathis answers, as `wwwad` in `/opt/wwwad`:

```
git pull
WWWAD_SITES=deploy/sites.json npm run build
```

and `sudo systemctl restart 'wwwad@*'`. The restart is needed, not only
the build: each site's `place.json` gained the place by its new portal,
and the server reads that file when it starts. Until it has, the server
takes a jump to that place from the Places menu for an impossible move
and refuses it (read in `room.py`; not tried).

Then walk through the new portal on each site (Places has a "Nerathis"
entry on each), arrive here, and go back through the portal that leads
back.

## Updating

As `wwwad`, in `/opt/nerathis`:

```
git pull
npm ci --omit=dev
WWWAD_SITES=deploy/sites.json npm run build
uv sync --project node_modules/wwwad-core/server --no-dev
```

then `sudo systemctl restart nerathis`.

`npm ci` empties `node_modules` and fills it again, which takes the
server's `.venv` with it; that is why `uv sync` is run every time, and
why the service should be restarted after and not left running on files
that have gone. When only this site's own page has changed (`package.json`
untouched), `git pull` and the build line are enough, with no restart:
the server reads the page from disk for each request.
