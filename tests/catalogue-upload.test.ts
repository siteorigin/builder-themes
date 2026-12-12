/**
 * The catalogue's uploader (shared/catalogue-upload.ts) against an in-memory bucket and public URL: many objects at
 * once, each written only where nothing is and checked where it is served, and the index last, only over the index
 * the plan was built from.
 */
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { IMMUTABLE_CACHE, INDEX_CACHE, INDEX_KEY, type Upload } from '../shared/catalogue';
import { planProblems, publishPlan, type Answer, type CatalogueIO } from '../shared/catalogue-upload';

const BASE = 'https://catalogue.test/';
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');

/** A plan of `n` covers and the index, written to a fresh folder. */
function plan(n: number): Upload[] {
  const dir = mkdtempSync(join(tmpdir(), 'so-cat-upload-'));
  const uploads: Upload[] = [];
  for (let i = 0; i < n; i++) {
    const body = Buffer.from(`cover ${i}`);
    const file = join(dir, `cover-${i}.webp`);
    writeFileSync(file, body);
    uploads.push({ key: `covers/${sha(body)}.webp`, file, sha256: sha(body), contentType: 'image/webp', cacheControl: IMMUTABLE_CACHE, immutable: true });
  }
  const index = Buffer.from('{"signed":"index"}');
  const file = join(dir, INDEX_KEY);
  writeFileSync(file, index);
  uploads.push({ key: INDEX_KEY, file, sha256: sha(index), contentType: 'application/json', cacheControl: INDEX_CACHE, immutable: false });
  return uploads;
}

/** A bucket in memory, served at BASE once written, with hooks to fail or slow a request. */
function bucket(opts: { etag?: string | null; delay?: (key: string) => number; failPut?: (key: string, n: number) => Answer | 'throw' | undefined; serve?: (key: string, body: Buffer) => Buffer | null } = {}) {
  const objects = new Map<string, Buffer>();
  const writes: { key: string; headers: Record<string, string>; at: number }[] = [];
  const putTries = new Map<string, number>();
  let inFlight = 0;
  let maxInFlight = 0;
  let clock = 0;
  let etag = opts.etag === undefined ? '"e1"' : opts.etag;
  // A published index, unless this is the first.
  if (etag !== null) objects.set(INDEX_KEY, Buffer.from('published'));
  const io: CatalogueIO = {
    async put(key, body, headers) {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      try {
        await new Promise((r) => setTimeout(r, opts.delay?.(key) ?? 0));
        const n = (putTries.get(key) ?? 0) + 1;
        putTries.set(key, n);
        const fail = opts.failPut?.(key, n);
        if (fail === 'throw') throw new Error('socket hang up');
        if (fail) return fail;
        if (headers['If-None-Match'] === '*' && objects.has(key)) return { status: 412, detail: 'PreconditionFailed' };
        if (headers['If-Match'] && headers['If-Match'] !== etag) return { status: 412, detail: 'PreconditionFailed' };
        objects.set(key, Buffer.from(body));
        if (key === INDEX_KEY) etag = '"e2"';
        writes.push({ key, headers, at: ++clock });
        return { status: 200 };
      } finally {
        inFlight--;
      }
    },
    async get(key) {
      const b = objects.get(key);
      return b ? { status: 200, body: b } : { status: 404 };
    },
    async fetchPublic(url) {
      const key = url.slice(BASE.length);
      const b = objects.get(key);
      if (!b) return { status: 404 };
      const served = opts.serve ? opts.serve(key, b) : b;
      return served ? { status: 200, body: served } : { status: 404 };
    },
    log: () => {},
    sleep: async () => {}
  };
  return { io, objects, writes, putTries, get maxInFlight() { return maxInFlight; } };
}

describe('the catalogue uploader', () => {
  it('writes many objects at once, never more than it may, and the index after every one', async () => {
    const p = plan(40);
    const b = bucket({ delay: (key) => (key === p[0].key ? 30 : 2) });
    const summary = await publishPlan(p, '"e1"', b.io, { baseUrl: BASE, concurrency: 8 });
    expect(summary).toMatchObject({ put: 40, same: 0 });
    expect(b.maxInFlight).toBeGreaterThan(1);
    expect(b.maxInFlight).toBeLessThanOrEqual(8);
    const index = b.writes.find((w) => w.key === INDEX_KEY)!;
    expect(index.at).toBe(b.writes.length);
    expect(index.headers).toMatchObject({ 'If-Match': '"e1"', 'Cache-Control': INDEX_CACHE });
    for (const w of b.writes.filter((w) => w.key !== INDEX_KEY))
      expect(w.headers).toMatchObject({ 'If-None-Match': '*', 'Cache-Control': IMMUTABLE_CACHE, 'Content-Type': 'image/webp' });
  });

  it('takes an object already there with the same bytes, and refuses one with other bytes before the index', async () => {
    const p = plan(3);
    const b = bucket();
    b.objects.set(p[0].key, Buffer.from('cover 0'));
    expect(await publishPlan(p, '"e1"', b.io, { baseUrl: BASE })).toMatchObject({ put: 2, same: 1 });

    const q = plan(3);
    const c = bucket();
    c.objects.set(q[1].key, Buffer.from('something else'));
    await expect(publishPlan(q, '"e1"', c.io, { baseUrl: BASE })).rejects.toThrow(/already published with other bytes[\s\S]*index was not written/);
    expect(c.objects.get(INDEX_KEY)!.toString()).toBe('published');
  });

  it('writes no index when an object is not served as uploaded', async () => {
    const p = plan(5);
    const b = bucket({ serve: (key, body) => (key === p[2].key ? Buffer.from('stale') : body) });
    await expect(publishPlan(p, '"e1"', b.io, { baseUrl: BASE })).rejects.toThrow(/does not serve what was uploaded/);
    expect(b.objects.get(INDEX_KEY)!.toString()).toBe('published');
  });

  it('refuses a file that is not the bytes the plan names, writing nothing of it', async () => {
    const p = plan(2);
    writeFileSync(p[1].file, 'changed');
    const b = bucket();
    await expect(publishPlan(p, '"e1"', b.io, { baseUrl: BASE, concurrency: 1 })).rejects.toThrow(/is not the SHA-256 the plan has/);
    expect(b.objects.has(p[1].key)).toBe(false);
    expect(b.objects.get(INDEX_KEY)!.toString()).toBe('published');
  });

  it('tries a transient failure again with the same bytes and condition, and settles a lost answer by what is there', async () => {
    const p = plan(4);
    const b = bucket({ failPut: (key, n) => (key === p[0].key && n === 1 ? { status: 503 } : key === p[1].key && n === 1 ? 'throw' : undefined) });
    const summary = await publishPlan(p, '"e1"', b.io, { baseUrl: BASE });
    expect(summary.retries).toBeGreaterThanOrEqual(2);
    expect(summary.put).toBe(4);
    expect(b.putTries.get(p[0].key)).toBe(2);
  });

  it('gives up on a failure that keeps coming, before the index', async () => {
    const p = plan(2);
    const b = bucket({ failPut: (key) => (key === p[0].key ? { status: 500, detail: 'InternalError' } : undefined) });
    await expect(publishPlan(p, '"e1"', b.io, { baseUrl: BASE, attempts: 3 })).rejects.toThrow(/failed 3 times: 500 InternalError/);
    expect(b.objects.get(INDEX_KEY)!.toString()).toBe('published');
  });

  it('never writes over an index another run published, and writes the first only where none is', async () => {
    const p = plan(1);
    const b = bucket({ etag: '"e9"' });
    b.objects.set(INDEX_KEY, Buffer.from('theirs'));
    await expect(publishPlan(p, '"e1"', b.io, { baseUrl: BASE })).rejects.toThrow(/another run published first/);
    expect(b.objects.get(INDEX_KEY)!.toString()).toBe('theirs');

    const c = bucket({ etag: null });
    await publishPlan(plan(1), '--first', c.io, { baseUrl: BASE });
    expect(c.writes.at(-1)!.headers).toMatchObject({ 'If-None-Match': '*' });
  });

  it('publishes a plan of the index alone', async () => {
    const b = bucket();
    expect(await publishPlan(plan(0), '"e1"', b.io, { baseUrl: BASE })).toMatchObject({ put: 0, same: 0 });
    expect(b.writes.map((w) => w.key)).toEqual([INDEX_KEY]);
  });

  it('refuses a plan or an ETag it cannot publish from, before writing anything', async () => {
    const p = plan(2);
    expect(planProblems(p, '*')).toEqual([expect.stringMatching(/not the quoted ETag/)]);
    expect(planProblems([...p.slice(1), p[0]], '"e1"').join(' ')).toMatch(/does not end with index\.json/);
    expect(planProblems([p[0], p[0], p[2]], '"e1"').join(' ')).toMatch(/in the plan twice/);
    expect(planProblems([{ ...p[0], immutable: false }, p[2]], '"e1"').join(' ')).toMatch(/only the index may be written over/);
    expect(planProblems([{ ...p[0], key: 'elsewhere/x.webp' }, p[2]], '"e1"').join(' ')).toMatch(/not a content-addressed/);
    const b = bucket();
    await expect(publishPlan(p, '*', b.io, { baseUrl: BASE })).rejects.toThrow(/Nothing was written/);
    expect(b.writes).toEqual([]);
  });
});
