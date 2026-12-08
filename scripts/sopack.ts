/**
 * Build every published theme (PUBLISHED_THEMES, themes/index.ts) into the files the catalogue offers: its release
 * built through the pinned Builder with thumbnails, `pack.json` signed and packed as a `.sopack`, installed back through
 * the Builder's installed-theme path, and its catalogue screenshots (scripts/catalogue-screenshots.ts). Each theme is
 * written to `dist/sopack/<id>/`:
 *
 *   <id>-<version>.sopack          the release, as the Builder installs it
 *   <id>-<version>.sopack.sha256   its SHA-256, as `sha256sum -c` reads it
 *   screenshots/*.png              its catalogue screenshots
 *   release.json                   the archive's size and SHA-256, the manifest digest a project pins, the key it was
 *                                  signed with, whether it is publishable, the commits it was built from, and each
 *                                  screenshot's size, SHA-256 and alt text
 *
 *   npm run sopack                           every published theme
 *   npm run sopack -- --only <id>            one of them
 *   npm run sopack -- --smoke                Foundation under another ID, into .tmp/sopack-smoke/ (the whole path, while
 *                                            no theme is published)
 *   npm run sopack -- --reproducible         build each release twice, from empty thumbnail caches, and fail unless the
 *                                            two archives are the same bytes
 *   npm run sopack -- --build-only           build the releases and screenshots into .tmp/sopack/ and stop: no key is read
 *   npm run sopack -- --sign-only            sign, pack and check what --build-only built, and write the output
 *   npm run sopack -- --out <dir>            write to another folder under dist/ or .tmp/ than dist/sopack/ (or
 *                                            .tmp/sopack-smoke/)
 *
 * The release key is SiteOrigin's Ed25519 key, given as PEM in SOPACK_RELEASE_KEY or in the file `--key-file` names,
 * under `--key-id` (siteorigin-2026 unless given); it must be the key the pinned Builder trusts under that ID. Without
 * one, releases are signed with this repository's test key and are not publishable: the command says so, and
 * `--require-production` fails instead. This file takes SOPACK_RELEASE_KEY out of the environment before any module of
 * this repository or the Builder loads, and before the browser that draws thumbnails and screenshots starts (npm, tsx
 * and its esbuild start before it, with the environment they were given), then runs the command (sopack-run.ts); CI
 * goes further and gives the key only to a `--sign-only` step in a job of its own, which starts no browser.
 */
import { holdReleaseKey } from './sopack-key';

holdReleaseKey(process.env.SOPACK_RELEASE_KEY);
delete process.env.SOPACK_RELEASE_KEY;
// The date a release draws (a `{year}`) is read in UTC, whatever the machine's own time zone.
process.env.TZ = 'UTC';
await import('./sopack-run');
