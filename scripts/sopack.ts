/**
 * Build every published theme (PUBLISHED_THEMES, themes/index.ts) into the files the catalogue offers: its release
 * built through the pinned Builder with thumbnails, `pack.json` signed and packed as a `.sopack`, installed back through
 * the Builder's installed-theme path. Each theme is written to `dist/sopack/<id>/`:
 *
 *   <id>-<version>.sopack          the release, as the Builder installs it
 *   <id>-<version>.sopack.sha256   its SHA-256, as `sha256sum -c` reads it
 *   covers/*.webp, covers.json     the covers of its site kits' pages, drawn beside the release and never in it, and
 *                                  the Builder's list of them, naming the release's manifest digest
 *   captures/*.webp, captures.json the full-length captures of its site kits' pages, beside it in the same way
 *   release.json                   the archive's size and SHA-256, the manifest digest a project pins, the key it was
 *                                  signed with, whether it is publishable, the commits it was built from, and what it
 *                                  offers as the catalogue index lists it: its site kits, default kit, style
 *                                  variations, fonts, covers, content counts and full-length captures (renders)
 *                                  (shared/release-offers.ts)
 *
 *   npm run sopack                           every published theme
 *   npm run sopack -- --only <id>[,<id>…]    one of them, or several
 *   npm run sopack -- --reproducible         build each release twice, from empty thumbnail caches, and fail unless the
 *                                            two archives are the same bytes
 *   npm run sopack -- --build-only           build the releases and their covers into .tmp/sopack/ and stop: no key is
 *                                            read
 *   npm run sopack -- --sign-only            sign, pack and check what --build-only built, and write the output
 *
 * A release is signed only when the components it attests for plain HTML are exactly the reviewed baseline committed
 * beside its theme (shared/static-html.ts), and each of them passes the Builder's plain-HTML check once it is installed.
 *
 * The release key is SiteOrigin's Ed25519 key, given as PEM in SOPACK_RELEASE_KEY or in the file `--key-file` names,
 * under `--key-id` (siteorigin-release-2026 unless given); it must be the key the pinned Builder trusts under that ID. Without
 * one, releases are signed with this repository's test key and are not publishable: the command says so, and
 * `--require-production` fails instead. This file takes SOPACK_RELEASE_KEY out of the environment before any other
 * module of this repository or the Builder loads (only sopack-key.ts, which holds it and imports nothing), and before
 * the browser that draws thumbnails and covers starts (npm, tsx and its esbuild start before it, with the
 * environment they were given), then runs the command (sopack-run.ts); CI goes further and gives the key only to a
 * `--sign-only` step in a job of its own, which starts no browser.
 */
import { holdReleaseKey } from './sopack-key';

holdReleaseKey(process.env.SOPACK_RELEASE_KEY);
delete process.env.SOPACK_RELEASE_KEY;
// The date a release draws (a `{year}`) is read in UTC, whatever the machine's own time zone.
process.env.TZ = 'UTC';
await import('./sopack-run');
