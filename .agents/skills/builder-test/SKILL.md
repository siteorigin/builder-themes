---
name: builder-test
description: >-
  Verify a SiteOrigin Builder theme inside the desktop app using development packs. Use for real
  project creation, kit and variation imports, sample pictures, export, refusal diagnostics and
  editor actions. Read the report and screenshots, isolate the cause and recheck requested fixes.
---

# Test a theme in SiteOrigin Builder

Use [BUILDER](../../../docs/BUILDER.md) for prerequisites, commands, report details and the test driver.
This check creates disposable projects from local development packs and exports them. It makes no release.

```text
/builder-test                              themes in progress
/builder-test <theme> [<theme> …]          named themes
  [--kit <kitId>]                          one kit plus the showcase
  [--variations default|all|none|<ids>]    default, every look, shipping look only or named looks
  [--sample-images]                        import the pictures (default off)
  [--max-pages <n>]                        pages opened per export (default 40)
  [--builder <checkout>]                   separate Builder checkout
  [--drive]                                also exercise editor changes
  [--no-fix]                               findings only
```

## 1. Identify the app

Resolve the checkout once from `--builder`, `SITEORIGIN_BUILDER` or `../builder`. A packaged app can be
used with `npm run builder` for a manual preview. The check needs the checkout's test script and
dependencies. Record its revision, this worktree's revision and the pinned submodule. The checkout may
be newer. Respect the version under test. Never patch `builder/`.

```sh
B="${SITEORIGIN_BUILDER:-../builder}"
git -C "$B" log --oneline -1
ls "$B/tests/e2e/theme-check.mjs" "$B/node_modules/.bin/playwright"
git rev-parse HEAD:builder
```

If needed, install its dependencies and Chromium as [BUILDER](../../../docs/BUILDER.md) describes.
A missing app build is built on demand. Pass `--build-builder` after a Builder update. On Linux use
`xvfb-run -a`. If no usable checkout exists, report that gap and continue independent
[browser checks](../theme-audit/SKILL.md) where relevant. Do not claim an app check.

## 2. Run the cases

Use `npm run builder:check -- <theme> --builder <checkout>`. For `--kit` pass `--starters <kit>,showcase`.
Forward the requested variations, pictures and page limit. The default exercises each starter's own look,
then the default kit in the named variations (the first selected non-showcase starter when necessary).
`none` keeps each kit's shipping look. The showcase uses the base. For a full handover run all kits in
all variations twice, first without pictures and then with them.

For an isolated content comparison, these commands select just Conference. Use a fresh evidence directory.
The next check replaces the report and screenshots for the same theme. If the build fails before the
check starts, the last report on disk may be stale. Read the command output and exit status each time.

```sh
npm run builder:check -- pavilion --builder "$B" --starters conference --variations none
cp -R .tmp/theme-check/pavilion .tmp/conference-without-images
npm run builder:check -- pavilion --builder "$B" --starters conference --variations none --sample-images
```

## 3. Inspect and triage

1. Read `.tmp/theme-check/<id>/report.json`. Check `error`, `refused` and `loaded` first. Verify the theme
   came from the development folders. Confirm the expected cases, pages actually visited and any cap.
   Read each case's errors and warnings. A refused theme, failed project, export failure, page error or
   failed request prevents sign-off.
2. Open each case's editor image, Home at 1280 and 390 and every changed or flagged page. Read full
   height with [slice.mjs](../theme-design/scripts/slice.mjs). Inspect the missing-image layout beside
   the sample version. Check for an absent section, leftover placeholder, wrong business name, poor
   contrast, overflow and mobile order. A scaffold is judged for load and export. A finished site must
   also be usable.
3. Separate expected setup notes (no public URL, unconnected form, empty example media) from errors
   and real consequences. A sample form must never claim to have sent anything. Investigate blank pages,
   console errors and width warnings even when the command returns zero. Keep the projects and exports
   left in `.tmp/theme-check-work/` after failures for diagnosis.
4. Trace the cause. For rendering and controls use [theme-component](../theme-component/SKILL.md), for
   links and data [theme-page](../theme-page/SKILL.md), for visual judgement
   [theme-design](../theme-design/SKILL.md). For app UI or export pipeline issues, reproduce on a second
   theme and compare with a clean baseline against the same Builder. Include the relevant stack, commits,
   minimal command and effect. Check existing [Builder gaps](../../../docs/builder-gaps.md). File externally
   only when authorised.
5. In report-only mode leave the sources untouched. For an authorised fix, repeat the exact failed case
   and image mode, then the original scope. Do not weaken checks or attribute a fault solely from whether
   Foundation shares it.

## 4. Exercise the editor

Use the [Builder test driver](../../../docs/BUILDER.md#agents-driving-the-editor) for `--drive`, an
inspector claim or a question the report leaves open. Supply `SITEORIGIN_DRIVER_DEV_PACKS` when starting
the driver. Use `session_start` with `project: { theme, starter, variation?, sampleImages? }` and check the
loaded and refused lists. Inspect `ui_snapshot` with a screenshot, interact through `ui_click`, `ui_fill`,
`ui_press` and `wait_for` and view `evidence_read`. Close the disposable session with `session_close`.

Try the actual owner task. Insert a component, change a variant, drag and reset, reorder a selected
item, replace a picture, switch look or edit a connected record once. Verify all affected pages and the
new export. A static placement override cannot prove a working handle. If the driver is unavailable,
distinguish the checks completed from the edit still to try.

## Report

Give the Builder commit, theme, kit, look, image mode, pages opened, errors, warnings and verdict per case.
Include what the screenshots showed, actions tried, findings fixed, remaining gaps and report paths.
Use `BT_COMPLETE` for a completed inspection and `BT_BLOCKED` with the concrete reason when the Builder
could not be run. Report the pass or failure of the theme separately.
