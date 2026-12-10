import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CatalogueIndex, CatalogueRelease, CatalogueTheme } from '@catalogue/catalogue-index';
import worker, { PAGE_CACHE, READABLE_PATH, readIndex, renderPage } from '../catalogue/site/worker';

const release = (version: string, digest: string, status: CatalogueRelease['status'] = 'listed'): CatalogueRelease =>
  ({
    version,
    digest,
    status,
    archive: { url: `https://themes.siteorigin.com/releases/foundation/${version}/${digest}.sopack`, size: 5_259_818, sha256: digest },
    offers: {
      siteKits: [
        { id: 'journal', name: 'Journal', home: 'home' },
        { id: 'business', name: 'Business', home: 'start' }
      ],
      defaultKit: 'business',
      covers: [
        // Another kit's Home, and another page of the default kit: the page shows the default kit's own Home.
        { kit: 'journal', page: 'home', viewport: 'desktop', url: 'https://themes.siteorigin.com/covers/journal.webp', width: 1280, height: 800, alt: 'Journal' },
        { kit: 'business', page: 'about', viewport: 'desktop', url: 'https://themes.siteorigin.com/covers/about.webp', width: 1280, height: 800, alt: 'About' },
        { kit: 'business', page: 'start', viewport: 'phone', url: 'https://themes.siteorigin.com/covers/p.webp', width: 390, height: 844, alt: 'phone' },
        // In another style than the kit's own, listed first: the page still shows the kit's own.
        { kit: 'business', page: 'start', viewport: 'desktop', variation: 'night', url: 'https://themes.siteorigin.com/covers/night.webp', width: 1280, height: 800, alt: 'Night' },
        { kit: 'business', page: 'start', viewport: 'desktop', url: `https://themes.siteorigin.com/covers/${version}.webp`, width: 1280, height: 800, alt: `Home ${version}` }
      ]
    }
  }) as unknown as CatalogueRelease;

const theme = (over: Partial<CatalogueTheme>): CatalogueTheme =>
  ({ id: 'foundation', name: 'Foundation', description: 'Clean.', author: 'SiteOrigin', license: 'MIT-0', tags: [], releases: [], ...over }) as CatalogueTheme;

const index = (themes: CatalogueTheme[], revoked: CatalogueIndex['revoked'] = []): CatalogueIndex =>
  ({ format: 1, sequence: 3, issuedAt: '2026-12-09T06:56:59Z', expiresAt: '2027-01-08T06:56:59Z', revoked, themes }) as CatalogueIndex;

const signed = (i: CatalogueIndex) => ({ keyId: 'k', signature: 's', payload: Buffer.from(JSON.stringify(i)).toString('base64') });

afterEach(() => vi.unstubAllGlobals());

describe('the catalogue home page', () => {
  it('reads the signed index as the catalogue publishes it', () => {
    const i = index([theme({ releases: [release('0.1.0', 'a')] })]);
    expect(readIndex(signed(i))).toEqual(i);
    expect(() => readIndex({ keyId: 'k' })).toThrow(/payload/);
  });

  it('shows each theme at its newest release the index still offers, with that release’s desktop cover', () => {
    const html = renderPage(
      index(
        [
          theme({ releases: [release('0.2.0', 'b'), release('0.10.0', 'c'), release('0.11.0', 'd', 'archived')] }),
          theme({ id: 'gone', name: 'Gone', releases: [release('1.0.0', 'e')] })
        ],
        [{ theme: 'gone', version: '1.0.0', digest: 'e', reason: 'Withdrawn.' }]
      )
    );
    expect(html).toContain('<h2>Foundation</h2>');
    expect(html).toContain('<dd>0.10.0</dd>');
    expect(html).toContain('covers/0.10.0.webp');
    expect(html).not.toContain('covers/night.webp');
    expect(html).not.toContain('covers/journal.webp');
    expect(html).not.toContain('covers/about.webp');
    expect(html).not.toContain('Gone');
    expect(html).not.toContain('0.11.0');
    expect(html).toContain('2026-12-09');
    expect(html).toContain('href="https://themes.siteorigin.com/releases/foundation/0.10.0/c.sopack" download="foundation-0.10.0.sopack"');
    expect(html).toContain('5.3 MB');
  });

  it('escapes what the index says', () => {
    const html = renderPage(index([theme({ name: '<script>x</script>', description: 'a "b" & c', releases: [release('0.1.0', 'a')] })]));
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('a &quot;b&quot; &amp; c');
  });

  it('still says what the place is when the index cannot be read, and is not cached then', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 503 })));
    const res = await worker.fetch(new Request('https://themes.siteorigin.com/'));
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.text()).toContain('could not be read');
  });

  it('reads the index from the same domain and is cached as the index is', async () => {
    const got = vi.fn(async (_url: URL) => Response.json(signed(index([theme({ releases: [release('0.1.0', 'a')] })]))));
    vi.stubGlobal('fetch', got);
    const res = await worker.fetch(new Request('https://themes.siteorigin.com/'));
    expect(String(got.mock.calls[0][0])).toBe('https://themes.siteorigin.com/index.json');
    expect(res.headers.get('cache-control')).toBe(PAGE_CACHE);
    expect(res.headers.get('content-type')).toMatch(/^text\/html/);
    expect(await res.text()).toContain('<h2>Foundation</h2>');
  });

  it('serves the index readable at /themes.json, and nothing when it cannot be read', async () => {
    const i = index([theme({ releases: [release('0.1.0', 'a')] })]);
    vi.stubGlobal('fetch', vi.fn(async () => Response.json(signed(i))));
    const res = await worker.fetch(new Request(`https://themes.siteorigin.com${READABLE_PATH}`));
    expect(res.headers.get('content-type')).toMatch(/^application\/json/);
    expect(await res.text()).toBe(`${JSON.stringify(i, null, 2)}\n`);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })));
    expect((await worker.fetch(new Request(`https://themes.siteorigin.com${READABLE_PATH}`))).status).toBe(503);
  });
});
