/**
 * Only / and /themes.json go to this Worker (wrangler.toml). The bucket serves the signed index, releases, covers and
 * renders directly. The app verifies the signature and downloads independently of this page.
 *
 * Deploy by hand with `npx wrangler deploy` from this folder.
 */
import type { CatalogueIndex } from '../../builder/src/catalogue/catalogue-index';
import { galleryScript } from './gallery';
import { renderPage } from './page';

const PAGE_CACHE = 'public, max-age=60';
const READABLE_PATH = '/themes.json';

/** The signed index's payload, as the catalogue publishes it (`{ keyId, signature, payload }`, payload in base64). */
export function readIndex(signed: unknown): CatalogueIndex {
  const payload = (signed as { payload?: unknown } | null)?.payload;
  if (typeof payload !== 'string') throw new Error('The index has no payload.');
  // The index includes pictures for every page, style and viewport. Decode straight into one byte buffer.
  const raw = atob(payload);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const index = JSON.parse(new TextDecoder().decode(bytes)) as CatalogueIndex;
  if (!Array.isArray(index.themes) || !Array.isArray(index.revoked)) throw new Error('The index lists no themes.');
  return index;
}

let scriptHash: string | undefined;
async function policy() {
  if (!scriptHash) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(galleryScript));
    scriptHash = btoa(String.fromCharCode(...new Uint8Array(digest)));
  }
  return `default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'sha256-${scriptHash}'; base-uri 'none'; form-action 'none'`;
}

export default {
  async fetch(request: Request): Promise<Response> {
    let index: CatalogueIndex | null = null;
    try {
      const res = await fetch(new URL('/index.json', request.url), { headers: { accept: 'application/json' } });
      if (res.ok) index = readIndex(await res.json());
    } catch {
      index = null;
    }
    const head = request.method === 'HEAD';
    if (new URL(request.url).pathname === READABLE_PATH) {
      if (!index) return new Response(head ? null : 'The catalogue index could not be read just now.\n', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
      return new Response(head ? null : `${JSON.stringify(index, null, 2)}\n`, {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': PAGE_CACHE, 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' }
      });
    }
    return new Response(head ? null : renderPage(index), {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': index ? PAGE_CACHE : 'no-store',
        'content-security-policy': await policy(),
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer'
      }
    });
  }
};
