---
name: builder-test
description: "Test a theme from this repository inside the development SiteOrigin Builder, with no release: build it into a local folder the Builder loads as a development theme, make a site from its kits and style variations, export and build each, open the pages at desktop and phone widths, and read the report and screenshots; then, when asked or when the report leaves a question, drive the editor itself through the Builder's test driver. Fixes what is the theme's, files what is the Builder's. Use when someone wants to know whether a theme works in the Builder: after a change, before a pull request or release, or as a stage of /new-theme and /recursive-design-improvement."
argument-hint: "[<theme> …] [--kit <kitId>] [--variations default|all|none|<ids>] [--builder <checkout>] [--drive] [--no-fix]"
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Grep
  - Glob
---

# builder-test

You find out whether a theme works **in SiteOrigin Builder itself**, not only in captures: the Builder loads it from a
folder on this machine, makes real projects from it, exports them as websites and builds them, and the exported pages
are opened in a browser. Nothing is released, signed, installed or published. `docs/BUILDER.md` is the reference: read
its "How it works" once per session.

```
/builder-test                      the themes in progress (IN_PROGRESS_THEMES); none in progress: name one
/builder-test <theme> [<theme> …]  the themes named, published or not
  [--kit <kitId>]                  one site kit (and `showcase`, the theme's components by category) instead of every kit
  [--variations default|all|none|<ids>]   default: each kit in its own style, the default kit in every variation
  [--builder <checkout>]           the Builder checkout (else SITEORIGIN_BUILDER, else ../builder)
  [--drive]                        also drive the editor through the test driver (Step 4), not only when needed
  [--no-fix]                       report only: change nothing
```

Start with the work: your first tool call is Step 0's. Open each step with a short line (`Step 2 — Check.`).

## Step 0 — The Builder

The check runs from a **checkout of siteorigin/builder**, at the version under test (normally its `develop`):
`--builder <folder>`, else `SITEORIGIN_BUILDER`, else `../builder` beside this repository. Resolve it once and use the
same path for every command below (pass it as `--builder` when it came from the arguments):

```bash
B="<the --builder folder, or SITEORIGIN_BUILDER with ~ as $HOME, or ../builder>"
git -C "$B" log --oneline -1; ls "$B/tests/e2e/theme-check.mjs" "$B/node_modules/.bin/playwright"
```

- No checkout: stop with `BT_BLOCKED` and the fix (`git clone https://github.com/siteorigin/builder.git ../builder`,
  then `npm ci` there, or set `SITEORIGIN_BUILDER`).
- No `tests/e2e/theme-check.mjs`: the checkout predates the check; `git -C <builder> pull` on `develop`.
- Its `node_modules` missing: `npm ci` in it, then `npx playwright install chromium`. `npm run builder:check` builds
  its app (`out/`) when it has none; pass `--build-builder` after pulling new Builder commits, so the check runs the
  Builder as it now is. On Linux, run the check under `xvfb-run -a`.
- Note the Builder's commit: the report is about that Builder and this tree.

## Step 1 — Check

```bash
mkdir -p .tmp && npm run builder:check -- <theme> [--builder "$B"] [--starters <kit>,showcase] [--variations <mode>] > .tmp/builder-test.log 2>&1; echo "exit=$?"; tail -n 30 .tmp/builder-test.log
```

Run it in the background when it covers several kits (a kit is 10–40 seconds; Foundation's three kits, the showcase
and four variations take about two minutes), and wait for it without ending the turn. It builds the themes into
`.tmp/theme-check-packs/`, and writes for each theme `.tmp/theme-check/<theme>/report.json` beside one folder per case: the
editor with the preview ready (`editor.png`, or `editor-failed.png`) and the exported pages it opened (up to 40 a
website) at 1280 and 390 pixels (`<page>-desktop.png`, `<page>-mobile.png`). A run that stops before a theme's check
(the theme's build, the Builder's own build) writes no new report: the log says why.

## Step 2 — Read

1. **`report.json` first.** `error` says why a check stopped (the theme not loaded from the build, a starter or
   variation the theme does not have). `refused` names a release the Builder would not load, with its reason: that is
   the first finding, and nothing else about that theme counts until it loads (`loaded` shows its `source` as `dev`). Then each case's `errors` (a project not made,
   an export that failed, a page error, a failed request: each fails the run) and `warnings` (the export's own
   notes, console errors, a page wider than its screen).
2. **Look at the pictures yourself.** At least: every case's `editor.png`, each kit's home at both widths, and every
   page a warning names. A clean report is not a clean theme: a section that never appears, text on a ground it cannot
   be read on, a picture box with nothing to show, a mobile layout that is a squeezed desktop one. Read the whole
   height of a long page (`.claude/skills/recursive-design-improvement/scripts/slice.mjs` cuts it into parts).
3. **What is not a finding.** Warnings about the sample content itself, the same on every theme (a form not connected
   to a form service, no public site URL, an empty video or map block in the showcase), are the Builder telling a site
   owner what to finish: list them once, not per page. A brand-new theme's components are plain until they are
   designed; judge that against what the theme's stage promises (`themes/<id>/BRIEF.md` Progress), not against a
   finished theme.

## Step 3 — Triage and fix

Each finding goes to where it is fixed:

| Finding | Owner | What to do |
| --- | --- | --- |
| A refused release, a build error, a component that throws, a page error from a component, a failed request for a theme file | the theme | fix it here, at the layer it belongs to (`docs/SVELTE.md`, `docs/CONTENT.md`), rerun the check |
| Overflow, an unreadable pair, a missing state, a page that breaks at 390 | the theme | fix it here; a design question goes to `/recursive-design-improvement` |
| A kit page or link that is missing, a placeholder left in, sample content that reads wrong | the theme's content | fix the kit, layout or pattern |
| A fault in the Builder's own code | the Builder | not the theme's: file it (below) |

**The Builder's faults.** Tell them apart by where the fault is, not by whether another theme shows it: the stack names
the Builder's `src/` files, it is in the editor's own UI rather than the preview, or it is in the export's pipeline. A
second opinion: check Foundation from a clean `develop` of this repository (a separate worktree, so this tree's changes
to `shared/` or the build are not in it) against the same Builder; a fault it shares there is the Builder's or a
dependency's, one it lacks is this tree's. When it is the Builder's:
search `gh issue list -R siteorigin/builder --search "<words>"` first, then file it with `gh issue create -R
siteorigin/builder` (what was done, the report's lines, the Builder commit, how to reproduce with `npm run
builder:check`), and add it to `docs/builder-gaps.md` when a theme has to wait for it. Never patch `builder/` or the
Builder checkout to make a check pass.

With `--no-fix`, change nothing: the report and the triage are the result. Otherwise fix the theme's findings, rerun
Step 1 narrowed to what failed (`--starters <the kit>` with `--variations none`, or `--variations <the variation>`,
which also runs that kit in its own style), and once green the full set again. Three
rounds on the same finding without progress: stop, record it, and move on.

## Step 4 — Drive the editor (`--drive`, or when the report leaves a question)

The check exercises making, exporting and viewing. For anything else a person does with a theme (insert a component,
change its variant in the inspector, switch a style variation in Site styles, type into a heading), drive the app
through the Builder's test driver, which an MCP client uses. `docs/BUILDER.md`, "Agents", sets it up once:
`claude mcp add` with `SITEORIGIN_DRIVER_DEV_PACKS` naming this repository's `.tmp/dev-packs/packs`. Then:

1. `session_start` with `project: { theme: "<id>", starter: "<kit>" }`. Its reply lists every theme the app loaded,
   with starters and variations, and every refused release with why.
2. `ui_snapshot` (with `screenshot: true`) to see the editor and preview, then `ui_click`, `ui_fill`, `ui_press` and
   `wait_for` as a person would. `evidence_read` returns a screenshot as an image; read it.
3. `session_close` when done. A session is a disposable copy of the app in its own profile: nothing it does reaches
   the author's own Builder or projects.

When the driver is not set up in this session, say so and leave this step to a session that has it: the MCP server
can't be added mid-session.

## Final

```
🧪 Builder test — {themes} on SiteOrigin Builder {commit}

| Theme | Case | Pages | Errors | Warnings | Verdict |
|---|---|---|---|---|---|
| {id} | {kit or kit-variation} | {n} | {n} | {n} | ✓ / ✗ |

Fixed: {each, file and what changed | none}
Filed: {Builder issues with links | none}
Still failing: {case, error, why it is not fixed | none}
Looked at: {the screenshots read, and what they showed}
Reports: {absolute paths of report.json}

BT_COMPLETE
```

End with `BT_BLOCKED` instead when the Builder can't be found, built or launched, naming what to do.
