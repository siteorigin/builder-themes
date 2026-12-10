/**
 * What a person sees at https://themes.siteorigin.com/: the themes the catalogue offers, each with its download, read
 * from the index on each visit (cached for a minute, as the index is). And `/themes.json`: the same index, readable.
 *
 * The catalogue itself is the R2 bucket on that domain: `index.json`, `releases/` and `covers/`, which SiteOrigin
 * Builder reads. A bucket serves nothing at `/`, and its signed `index.json` carries the index as base64, so this
 * Worker is routed to those two paths and nothing else (wrangler.toml): it never stands between the app and the
 * catalogue. It shows what the index says and verifies nothing; the app checks the index's signature, and every
 * archive against it, before it installs a theme.
 *
 * Deployed by hand with `npx wrangler deploy` from this folder (AGENTS.md, "Publishing a theme").
 */
import type { CatalogueIndex, CatalogueRelease, CatalogueTheme } from '../../builder/src/catalogue/catalogue-index';

/** How long the page may be cached: the index's own lifetime at the edge. */
export const PAGE_CACHE = 'public, max-age=60';

const REPOSITORY = 'https://github.com/siteorigin/builder-themes';

const escape = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** A release version's numbers, for ordering (the catalogue's versions are MAJOR.MINOR.PATCH). */
const versionKey = (v: string) => v.split(/[.+-]/, 3).map((n) => Number.parseInt(n, 10) || 0);
const newer = (a: CatalogueRelease, b: CatalogueRelease) => {
  const [x, y] = [versionKey(a.version), versionKey(b.version)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? a : b;
  return a;
};

/** The newest release of a theme the index still offers: listed, and not withdrawn. */
function offered(theme: CatalogueTheme, index: CatalogueIndex): CatalogueRelease | null {
  const live = theme.releases.filter(
    (r) => r.status === 'listed' && !index.revoked.some((x) => x.theme === theme.id && x.digest === r.digest)
  );
  return live.length ? live.reduce(newer) : null;
}

/** The signed index's payload, as the catalogue publishes it (`{ keyId, signature, payload }`, payload in base64). */
export function readIndex(signed: unknown): CatalogueIndex {
  const payload = (signed as { payload?: unknown } | null)?.payload;
  if (typeof payload !== 'string') throw new Error('The index has no payload.');
  const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
  const index = JSON.parse(new TextDecoder().decode(bytes)) as CatalogueIndex;
  if (!Array.isArray(index.themes) || !Array.isArray(index.revoked)) throw new Error('The index lists no themes.');
  return index;
}

/** A size in bytes, as a person reads it. */
const megabytes = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

function themeCard(theme: CatalogueTheme, release: CatalogueRelease): string {
  const offers = release.offers;
  // A kit in its own style: covers in the theme's other style variations name the one they are drawn in.
  const own = offers.covers.filter((c) => c.variation === undefined && c.viewport === 'desktop');
  const home = offers.siteKits.find((k) => k.id === offers.defaultKit)?.home;
  const cover = own.find((c) => c.kit === offers.defaultKit && c.page === home) ?? own[0];
  const kits = offers.siteKits.map((k) => escape(k.name)).join(', ');
  return `<li class="theme">
  ${cover ? `<img src="${escape(cover.url)}" alt="${escape(cover.alt)}" width="${cover.width}" height="${cover.height}" loading="lazy">` : ''}
  <div class="about">
    <h2>${escape(theme.name)}</h2>
    <p>${escape(theme.description)}</p>
    <dl>
      <div><dt>Version</dt><dd>${escape(release.version)}</dd></div>
      <div><dt>Site kits</dt><dd>${kits || 'None'}</dd></div>
      <div><dt>Licence</dt><dd>${escape(theme.license)}</dd></div>
    </dl>
    <p class="download"><a class="button" href="${escape(release.archive.url)}" download="${escape(`${theme.id}-${release.version}.sopack`)}">Download ${escape(theme.name)} ${escape(release.version)}</a>
    <span>.sopack, ${megabytes(release.archive.size)}</span></p>
  </div>
</li>`;
}

/** The page, from the index (null when it could not be read: the page still says what this place is). */
export function renderPage(index: CatalogueIndex | null): string {
  const themes = index
    ? index.themes.flatMap((t) => {
        const release = offered(t, index);
        return release ? [themeCard(t, release)] : [];
      })
    : [];
  const list = !index
    ? '<p class="note">The theme list could not be read just now. SiteOrigin Builder reads it on its own.</p>'
    : themes.length
      ? `<ul class="themes">${themes.join('\n')}</ul>`
      : '<p class="note">No theme is offered yet.</p>';
  const updated = index ? `<p>Catalogue updated ${escape(index.issuedAt.slice(0, 10))}.</p>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SiteOrigin Builder themes</title>
<meta name="description" content="Free themes for SiteOrigin Builder.">
<style>
  :root { color-scheme: light dark; --fg: #1d1d1f; --muted: #5f6368; --line: #e3e3e6; --bg: #fff; --card: #f7f7f8; }
  @media (prefers-color-scheme: dark) { :root { --fg: #ececee; --muted: #a2a5ab; --line: #34353a; --bg: #161618; --card: #1f2023; } }
  * { box-sizing: border-box; }
  body { margin: 0; font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--fg); background: var(--bg); }
  main { max-width: 64rem; margin: 0 auto; padding: 4rem 1.5rem 3rem; }
  h1 { font-size: clamp(2rem, 5vw, 2.75rem); line-height: 1.1; margin: 0 0 1rem; letter-spacing: -0.02em; }
  .lead { font-size: 1.15rem; color: var(--muted); max-width: 40rem; margin: 0 0 3rem; }
  .themes { list-style: none; margin: 0; padding: 0; display: grid; gap: 2rem; }
  .theme { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 2rem; align-items: center;
    background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 1.5rem; }
  .theme img { width: 100%; height: auto; display: block; border-radius: 6px; border: 1px solid var(--line); }
  h2 { margin: 0 0 0.5rem; font-size: 1.5rem; }
  .about p { margin: 0 0 1.25rem; }
  dl { margin: 0; display: grid; gap: 0.35rem; font-size: 0.95rem; }
  dl div { display: flex; gap: 0.75rem; }
  dt { color: var(--muted); min-width: 5.5rem; }
  dd { margin: 0; }
  .note { color: var(--muted); }
  .download { margin: 1.5rem 0 0 !important; display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; font-size: 0.9rem; color: var(--muted); }
  .button { display: inline-block; padding: 0.6rem 1.1rem; border-radius: 8px; background: var(--fg); color: var(--bg);
    text-decoration: none; font-weight: 600; font-size: 0.95rem; }
  .button:hover { opacity: 0.88; }
  footer { border-top: 1px solid var(--line); margin-top: 3.5rem; padding-top: 1.25rem; font-size: 0.9rem; color: var(--muted); }
  footer p { margin: 0 0 0.35rem; }
  a { color: inherit; }
  @media (max-width: 720px) { main { padding-top: 2.5rem; } .theme { grid-template-columns: 1fr; gap: 1.25rem; padding: 1rem; } }
</style>
</head>
<body>
<main>
  <h1>SiteOrigin Builder themes</h1>
  <p class="lead">Free themes for SiteOrigin Builder. SiteOrigin Builder installs them from here when you start a new
  project. To install one by hand, download it, then open Settings → Themes
  in SiteOrigin Builder and pick the file with Choose file…</p>
  ${list}
  <footer>
    ${updated}
    <p>The catalogue as JSON: <a href="/themes.json">/themes.json</a>. SiteOrigin Builder reads the signed copy,
    <a href="/index.json">/index.json</a>. The themes are made in <a href="${REPOSITORY}">siteorigin/builder-themes</a>.</p>
  </footer>
</main>
</body>
</html>
`;
}

/** The readable copy's path: the index, as the signed copy carries it, decoded and indented. */
export const READABLE_PATH = '/themes.json';

export default {
  async fetch(request: Request): Promise<Response> {
    let index: CatalogueIndex | null = null;
    try {
      // The bucket's index, from the same domain: this Worker answers its own two paths only, so this goes to the bucket.
      const res = await fetch(new URL('/index.json', request.url), { headers: { accept: 'application/json' } });
      if (res.ok) index = readIndex(await res.json());
    } catch {
      index = null;
    }
    const body = (text: string) => (request.method === 'HEAD' ? null : text);
    if (new URL(request.url).pathname === READABLE_PATH) {
      if (!index) return new Response(body('The catalogue index could not be read just now.\n'), { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
      return new Response(body(`${JSON.stringify(index, null, 2)}\n`), {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': PAGE_CACHE, 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' }
      });
    }
    return new Response(body(renderPage(index)), {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': index ? PAGE_CACHE : 'no-store',
        'content-security-policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer'
      }
    });
  }
};
