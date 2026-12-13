# Trying and testing a theme in SiteOrigin Builder

A theme made here runs in SiteOrigin Builder straight from this checkout, at any stage, with no published release: no
signature, no catalogue entry, nothing installed. The Builder reads the folders of built themes on this machine and
offers each theme in them in New project, Insert and Site styles, for that launch only. A person can click through it
(`npm run builder`). The [builder-test skill](../.agents/skills/builder-test/SKILL.md) checks imports and
exports with `npm run builder:check`. Pair it with a [browser audit](../.agents/skills/theme-audit/SKILL.md)
for interactions and a [real edit](#agents-driving-the-editor) for the owner's part of the spec.

## How it works

- Both commands use the `npm run build` pipeline. `npm run builder` builds into `.tmp/dev-packs/`, `npm run builder:check` into `.tmp/theme-check-packs/` (its own
  folder, so a check never takes themes away from a Builder the other command opened). Each folder holds only the
  themes chosen, in `packs/` (and `packs-dev/` for the development fixture, `foundation-alt`).
- The Builder is given those `packs/` and `packs-dev/` folders in `SITEORIGIN_DEV_PACKS` (siteorigin/builder#3781,
  `src/main/packs/dev-packs.ts`). Every release in them loads through the app's own loader as a **development theme**:
  trusted as the app's own for that launch, so its Svelte code runs without a signature. It keeps the version its
  `pack.ts` gives. A release the loader refuses is listed with its reason on Welcome, in Site styles and in App
  settings → Themes, and in the check's report.
- While development theme folders are named, the Builder's status bar and Welcome screen say **Development themes**
  (even when every release in them was refused). Nothing is written to the Builder's installed themes, and a launch that
  names no folder trusts nothing more than before.
- **Which themes.** With no theme named, both commands take the themes in progress (`IN_PROGRESS_THEMES` in
  `themes/index.ts`), and stop with an error when there are none: then name themes (`npm run builder -- foundation`),
  or pass `--all` on its own for every theme.
- **Published themes.** Name a published theme explicitly, for example Foundation. Where the Builder already has the
  catalogue's release of it installed, that installed release keeps the ID and the development build is listed as
  refused: remove it in App settings → Themes to load the build. The check runs in a profile of its own, where nothing
  is installed, and fails unless the theme loaded from the development folders.
- **Projects made with a development theme** record no release digest (a development build is rebuilt under one
  version), so a person's Builder edits them only while a development build of that theme is loaded, never with the
  catalogue's installed copy. Make throwaway projects with it, not real sites.
- **Versions.** The themes are built against the Builder pinned in `builder/`, and run in whichever Builder is started.
  Check both revisions and the app build before changing a theme. Reproduce on an external checkout at
  the pin. Follow [the submodule procedure](../AGENTS.md#the-builders-test-releases) only for a genuine
  upstream change that has landed.

## Which Builder

`npm run builder` starts, in order: the one `--builder <path>` names; the one `SITEORIGIN_BUILDER` names (set it in your
shell profile once; `~` is read as your home folder); a checkout named `builder` beside this repository (`../builder`);
the installed app (`/Applications/SiteOrigin Builder.app` or `~/Applications` on macOS,
`%LOCALAPPDATA%\Programs\siteorigin-builder\` on Windows; on Linux, name the AppImage). A path named must be a Builder,
or the command stops: a **checkout** of siteorigin/builder (started with its own `npm run dev`, which builds it: the
current development version), the **macOS app**, or an **executable** (a Linux AppImage).

`npm run builder:check` needs a checkout found the same way, since the check is one of its test scripts
(`tests/e2e/theme-check.mjs`, in the Builder since siteorigin/builder's theme-check pull request). Set it up once:
clone `https://github.com/siteorigin/builder`, run `npm ci` and `npx playwright install chromium` in it, and use the
Node version it asks for. On Linux, run the check under a display (`xvfb-run -a`).

## Trying a theme by hand

```sh
npm run builder                        # the themes in progress (IN_PROGRESS_THEMES)
npm run builder -- <id> [<id> …]       # any themes, published or not; --all alone for every theme
npm run builder -- <id> --watch        # rebuild on every change to the theme, a theme it adopts, or shared/
npm run builder -- <id> --no-launch    # build only, and print the SITEORIGIN_DEV_PACKS line to start a Builder with
npm run builder -- <id> --builder ~/src/builder   # this Builder
npm run builder -- <id> --no-previews  # no Insert thumbnails (drawn once and cached; this only saves the first run)
```

**Quit SiteOrigin Builder first.** It runs one instance: a Builder already open keeps the themes it started with, and a
second launch hands over to it. Quitting the Builder ends the command (and any rebuild under way).

**After a change**, with `--watch` running, wait for `Rebuilt …` in the terminal, then in the Builder choose App
settings → Themes → **Reload development themes**: Insert, New project and the open project's theme styles follow
without a restart. Components already placed in the open project offer their rebuilt versions under Project health →
Updates. A reload that would take away a development theme the open project needs changes nothing and says why.

## Checking a theme (agents, or before a pull request)

```sh
npm run builder:check                  # the themes in progress
npm run builder:check -- <id>          # one theme; --all alone for every theme
npm run builder:check -- <id> --starters business,showcase   # only these starters (site kits, blank, showcase)
npm run builder:check -- <id> --variations all               # every kit in every style variation
npm run builder:check -- <id> --variations none              # each starter in its own style only
npm run builder:check -- <id> --variations night,mono        # every kit in these variations
npm run builder:check -- <id> --sample-images                # with the sample pictures the starters offer (off by default)
npm run builder:check -- <id> --max-pages 10                 # open at most this many pages of each website (default 40)
npm run builder:check -- <id> --build-builder                # rebuild the Builder's app first (after pulling it)
```

For each theme the Builder (headless, in a profile of its own) loads the build, and the check fails at once unless the
theme loaded from the development folders. Then for every case (by default each site kit in the style it names and the
showcase, then the theme's default kit in every style variation; the showcase is always drawn in the theme's own style)
it:

1. makes the project through the call New project makes, and waits for the editor's preview;
2. screenshots the editor (`editor.png`, or `editor-failed.png` when the project was not made);
3. exports the website, which builds it with SvelteKit and opens its pages: a page that fails to render, or shows an
   error once it opens in a browser, fails the export with the page named;
4. serves the export and opens its pages (up to `--max-pages`, Home first, never `404.html`) at 1280 and 390 pixels
   wide, with reduced motion and scrolled through once so sections that reveal on scroll are drawn, and screenshots
   each whole (`<page>-desktop.png`, `<page>-mobile.png`).

The showcase places the theme's components on one page per category (with the shared header and footer); check that a
component is among them before counting the showcase as its coverage.

It writes `.tmp/theme-check/<id>/report.json` and the screenshots beside it, one folder per case. **Errors** fail the
run: the theme not loaded from the folders, a project not made, an export that failed, and, in the pages opened
afterwards, a page error, a page that did not load or could not be screenshotted, an HTTP error response, or a failed
request to the export. **Warnings** are listed: the export's own notes (many are about the sample content: a form not
connected to a form service, no public URL, an empty video block), console errors, a page wider than its screen, and a
page with no text. A run that fails before a theme's check starts (the build, the Builder's own build) writes no new
report. Check the time and command output before reading a previous run. A failed check keeps its
projects and exports in `.tmp/theme-check-work/`.

Try this comparison on a checkout set up as above. Preserve each result before the next run writes to
the same path. Use `--no-previews` while isolating an import problem. Omit it for Insert and handover.

```sh
mkdir -p .tmp
pair=$(mktemp -d .tmp/imports-XXXXXX)
npm run builder:check -- pavilion --starters conference --variations none &&
  cp -R .tmp/theme-check/pavilion "$pair/without"
npm run builder:check -- pavilion --starters conference --variations none --sample-images &&
  cp -R .tmp/theme-check/pavilion "$pair/with"
```

- `--variations none` keeps the kit's own choice, Civic here. With the default variation sweep and an
  explicit starter list omitting the default kit, the first non-showcase starter gets the extra looks.
  To see the unvaried base use `npm run capture -- --theme pavilion --starter conference --shell --no-variation`.
- Compare the same route in both reports, including an archive and a detail. Check `otherHosts`, console
  and page errors, failed requests, overflow and the actual shots. Compare [the Speakers page](research/README.md#the-same-site-without-pictures).
  A missing form endpoint is a setup requirement. A success message for an unsent form is a bug.
- Compare the route list with the expected site, including entry, category and pagination routes. Increase
  `--max-pages` for truncated cases. At [handover](CREATION.md#hand-it-over), check every kit with
  `--variations all` in both import modes. Note the cases the run did not cover.

## Agents: driving the editor

The check covers making, exporting and viewing. To use the editor as a person would (insert a component, change a
variant in the inspector, switch a style variation in Site styles), an agent drives the Builder's test driver, an MCP
server in its checkout (`tests/driver/mcp.ts`; the Builder's CONTRIBUTING.md, "Driving the app from Codex or another
MCP client"; it needs the checkout's app built, `npm run build` there). It reaches development themes only when the
server itself is started with `SITEORIGIN_DRIVER_DEV_PACKS` naming the folders, as `npm run builder -- <id>
--no-launch` prints them:

```sh
npm run builder -- <id> --no-launch    # build into .tmp/dev-packs/, and print the folders
claude mcp add siteorigin_builder --scope local \
  -e SITEORIGIN_DRIVER_DEV_PACKS="$PWD/.tmp/dev-packs/packs" \
  -- node "${SITEORIGIN_BUILDER:-$PWD/../builder}/tests/driver/mcp.ts"
```

(`foundation-alt` is built into `.tmp/dev-packs/packs-dev`: name it too, separated as `PATH` is. For Codex: `node
<builder>/tests/driver/mcp.ts --print-config` prints its entry; add `env = { SITEORIGIN_DRIVER_DEV_PACKS = "<absolute
folders>" }` to it.) The server starts with the next session. Starting a session can take a few minutes, longer than an
MCP client waits by default: start Claude Code with `MCP_TOOL_TIMEOUT=300000` in its environment (Codex:
`tool_timeout_sec = 300`, which `--print-config` sets). Then:

- `session_start` with `project: { theme, starter, variation?, sampleImages? }` opens a new project made from that
  theme: `starter` is a site kit's ID, `blank`, or `showcase`; without `variation` it is in the kit's own style, and
  without `sampleImages` it has no sample pictures. Its reply, and `session_describe`, list the themes the app loaded
  when the session started (`session.themes`: each with its starters and style variations, and its source, `dev` for
  the development folders) and every release it refused, with why.
- `ui_snapshot`, `ui_click`, `ui_fill`, `ui_press`, `wait_for`, `evidence_read` and the rest work as in any session.
- After a rebuild, start a new session (or reload the development themes in the open one's App settings → Themes):
  `session.themes` describes the themes as the session found them when it started.

### A short edit worth doing

Create a disposable project. Insert the component from blank and compare it with the kit placement.
Select a nested part, edit a long label, replace its picture, drag a handle to both limits, change the
narrow override, then reset. Reorder a list and check whether its link and per-item styling followed the
item. Save, reopen and export. For a connected list, move a date and inspect Home, the archive and the
entry. A capture with hard-coded overrides proves only the rendering. Record which controls the owner
could reach and what persisted.

[This Conference edit](research/places.md#move-the-keynote-once) found a mismatch the untouched
site did not show. To reproduce it, select the hours in the native time control and press Arrow Up.
In the driver, a control labelled as a textbox may still be a native time field. If `ui_fill` reports
that it cannot take text, focus the hour, use `ui_press`, tab out and read the value in a fresh snapshot.
Wait for `save.settled` after the change. Reopen the project, verify the value and export website files
to a local folder. Inspect both the visible schedule and every promise made around it.

## Troubleshooting

- **"No SiteOrigin Builder found"**: name one with `--builder` or `SITEORIGIN_BUILDER`, or clone it to `../builder`.
- **"No theme is in progress"**: name the themes, or pass `--all`.
- **The theme isn't in New project**: App settings → Themes lists refused releases with their reasons; `npm run
  builder:check -- <id>` prints them. A Builder that was already open never read the folder: quit it and run again.
- **"has no tests/e2e/theme-check.mjs"**: the Builder checkout is older than the check; pull its `develop`.
- **An unknown field that the source accepts.** Compare the schema at the pin with the running build.
  In the Conference import above an old app build rejected `sampleSiteName` even though its checkout
  already accepted that field. Rebuilding the matching app with `--build-builder` let all 18 routes
  export. Removing the field from the kit would also have removed its name from catalogue pictures.
- **The Builder's app is out of date** after pulling it: `npm run builder:check -- <id> --build-builder`, or `npm run
  build` in the checkout (`npm run builder` starts a checkout with `npm run dev`, which always builds).
