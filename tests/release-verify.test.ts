/**
 * The checks on a signed release run (/release, .agents/skills/release/scripts): verify.mjs holds a `sopack-release`
 * artifact to the plan, picture by picture, and records its result with `--json`, as the Sopack workflow's `verify` job
 * runs it on GitHub after signing.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SCRIPTS = resolve('.agents/skills/release/scripts');
const COMMIT = 'a'.repeat(40);
const BUILDER = 'b'.repeat(40);
const KEY = 'siteorigin-release-1';
const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');

const roots: string[] = [];
afterAll(() => roots.forEach((r) => rmSync(r, { recursive: true, force: true })));
const scratch = () => {
  const root = mkdtempSync(join(tmpdir(), 'release-verify-'));
  roots.push(root);
  return root;
};

/** A signed release of `id` as the release-key job leaves it: archive, its .sha256, covers, captures and their lists. */
function writeRelease(dir: string, id: string, version: string, change: (record: Record<string, any>) => void = () => {}) {
  const at = join(dir, id);
  mkdirSync(join(at, 'covers'), { recursive: true });
  mkdirSync(join(at, 'captures'), { recursive: true });
  const archive = Buffer.from(`${id}-${version} archive`);
  const name = `${id}-${version}.sopack`;
  writeFileSync(join(at, name), archive);
  writeFileSync(join(at, `${name}.sha256`), `${sha256(archive)}  ${name}\n`);
  const picture = (folder: string, viewport: string) => {
    const bytes = Buffer.from(`${id} ${folder} ${viewport}`);
    const file = `${folder}/${id}-home-${viewport}.webp`;
    writeFileSync(join(at, file), bytes);
    // Each picture also lists its smaller width, a file of its own, as the Builder makes it.
    const smallBytes = Buffer.from(`${id} ${folder} ${viewport} small`);
    const smallFile = `${folder}/${id}-home-${viewport}-640.webp`;
    writeFileSync(join(at, smallFile), smallBytes);
    const sizes = [{ file: smallFile, size: smallBytes.length, sha256: sha256(smallBytes), width: 640, height: 400 }];
    return { kit: 'main', page: 'home', viewport, file, size: bytes.length, sha256: sha256(bytes), width: viewport === 'desktop' ? 2560 : 780, height: 1600, alt: 'Home', sizes };
  };
  const covers = ['desktop', 'phone'].map((v) => picture('covers', v));
  const renders = ['desktop', 'phone'].map((v) => picture('captures', v));
  const manifestDigest = sha256(`${id}@${version} manifest`);
  writeFileSync(join(at, 'covers.json'), JSON.stringify({ theme: id, version, digest: manifestDigest, covers }));
  writeFileSync(join(at, 'captures.json'), JSON.stringify({ theme: id, version, digest: manifestDigest, captures: renders }));
  const record: Record<string, any> = {
    id,
    version,
    publishable: true,
    keyId: KEY,
    reproducible: true,
    manifestDigest,
    source: { commit: COMMIT, dirty: false, builder: BUILDER },
    archive: { path: name, bytes: archive.length, sha256: sha256(archive) },
    offers: {
      siteKits: [{ id: 'main', pages: [{ key: 'home' }] }],
      styleVariations: [],
      covers,
      renders,
      counts: { components: 3, pageLayouts: 1, patterns: 0 }
    }
  };
  change(record);
  writeFileSync(join(at, 'release.json'), JSON.stringify(record));
}

/** An artifact of `alpha` and `beta`, the published themes, with the plan /release's preflight writes beside it. */
function artifact(themes = [{ id: 'alpha', version: '1.0.0' }, { id: 'beta', version: '2.1.0' }]) {
  const root = scratch();
  const dir = join(root, 'sopack-release');
  for (const { id, version } of themes) writeRelease(dir, id, version);
  writeFileSync(join(root, 'published.json'), JSON.stringify({ themes, trustedKeyIds: [KEY] }));
  writeFileSync(join(root, 'catalogue-digests.json'), '{}');
  return { root, dir, published: join(root, 'published.json'), digests: join(root, 'catalogue-digests.json') };
}

const node = (script: string, args: string[]) => {
  const run = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], { encoding: 'utf8' });
  return { status: run.status, out: run.stdout + run.stderr };
};
const verify = (a: ReturnType<typeof artifact>, extra: string[] = []) => node('verify.mjs', [a.dir, COMMIT, BUILDER, KEY, a.published, a.digests, ...extra]);

describe('verify.mjs, on a downloaded artifact', () => {
  it('passes a release run that matches the plan, and prints each release', () => {
    const a = artifact();
    const run = verify(a);
    expect(run.out).toContain('ok    alpha 1.0.0: alpha-1.0.0.sopack');
    expect(run.out).toContain('ok    beta 2.1.0: beta-2.1.0.sopack');
    expect(run.status).toBe(0);
  });

  it('fails a release whose record, archive or pictures differ from the plan', () => {
    const cases: [string, (a: ReturnType<typeof artifact>) => void, string][] = [
      ['key', (a) => writeRelease(a.dir, 'alpha', '1.0.0', (r) => (r.keyId = 'other')), 'signed under other'],
      ['commit', (a) => writeRelease(a.dir, 'alpha', '1.0.0', (r) => (r.source.commit = 'c'.repeat(40))), 'built from'],
      ['builder', (a) => writeRelease(a.dir, 'alpha', '1.0.0', (r) => (r.source.builder = 'c'.repeat(40))), 'built on Builder'],
      ['archive', (a) => writeFileSync(join(a.dir, 'alpha', 'alpha-1.0.0.sopack'), 'tampered'), 'archive SHA-256 differs'],
      ['cover', (a) => writeFileSync(join(a.dir, 'alpha', 'covers', 'alpha-home-phone.webp'), 'tampered'), 'cover covers/alpha-home-phone.webp differs'],
      ['capture', (a) => rmSync(join(a.dir, 'alpha', 'captures', 'alpha-home-desktop.webp')), 'capture captures/alpha-home-desktop.webp missing'],
      ['missing theme', (a) => rmSync(join(a.dir, 'beta'), { recursive: true }), 'beta: no release in the artifact']
    ];
    for (const [what, tamper, says] of cases) {
      const a = artifact();
      tamper(a);
      const run = verify(a);
      expect(run.out, what).toContain(says);
      expect(run.status, what).toBe(1);
    }
  });

  it('records its result with --json: the plan, each release and the lines printed', () => {
    const a = artifact([{ id: 'alpha', version: '1.0.0' }]);
    writeFileSync(a.published, JSON.stringify({ themes: [{ id: 'alpha', version: '1.0.0' }, { id: 'beta', version: '2.1.0' }], trustedKeyIds: [KEY] }));
    writeFileSync(a.digests, JSON.stringify({ 'beta@2.1.0': 'd'.repeat(64) }));
    const out = join(a.root, 'verification.json');
    // The option is taken wherever it stands, the positional arguments around it.
    const run = node('verify.mjs', ['--json', out, a.dir, COMMIT, BUILDER, KEY, a.published, a.digests]);
    expect(run.status).toBe(0);
    const result = JSON.parse(readFileSync(out, 'utf8'));
    expect(result.ok).toBe(true);
    expect(result.plan).toEqual({
      commit: COMMIT,
      builder: BUILDER,
      keyId: KEY,
      themes: [{ id: 'alpha', version: '1.0.0' }, { id: 'beta', version: '2.1.0' }],
      catalogue: { 'beta@2.1.0': 'd'.repeat(64) }
    });
    const bytes = readFileSync(join(a.dir, 'alpha', 'release.json'));
    const record = JSON.parse(bytes.toString());
    expect(result.releases).toEqual([
      { id: 'alpha', version: '1.0.0', archive: record.archive, manifestDigest: record.manifestDigest, keyId: KEY, alreadyPublished: false, recordSha256: sha256(bytes) }
    ]);
    expect(result.skipped).toEqual([{ id: 'beta', version: '2.1.0', manifestDigest: 'd'.repeat(64) }]);
    expect(result.lines).toEqual(run.out.trim().split('\n'));
  });

  it('records a failed verification as not ok', () => {
    const a = artifact();
    writeFileSync(join(a.dir, 'beta', 'beta-2.1.0.sopack'), 'tampered');
    const out = join(a.root, 'verification.json');
    expect(verify(a, ['--json', out]).status).toBe(1);
    const result = JSON.parse(readFileSync(out, 'utf8'));
    expect(result.ok).toBe(false);
    expect(result.releases.map((r: { id: string }) => r.id)).toEqual(['alpha']);
    expect(result.lines.filter((l: string) => l.startsWith('FAIL  beta 2.1.0: archive SHA-256 differs from release.json'))).toHaveLength(1);
  });

  it('records a release the catalogue already lists at the same digest as already published', () => {
    const a = artifact([{ id: 'alpha', version: '1.0.0' }]);
    const record = JSON.parse(readFileSync(join(a.dir, 'alpha', 'release.json'), 'utf8'));
    writeFileSync(a.digests, JSON.stringify({ 'alpha@1.0.0': record.manifestDigest }));
    const out = join(a.root, 'verification.json');
    expect(verify(a, ['--json', out]).status).toBe(0);
    expect(JSON.parse(readFileSync(out, 'utf8')).releases[0].alreadyPublished).toBe(true);
  });
});

/** The `verify` job's result for `a`, as it uploads it: verify.mjs's `--json`, the artifact it checked, each release.json. */
function verification(a: ReturnType<typeof artifact>) {
  const out = join(a.root, 'sopack-verification');
  mkdirSync(out, { recursive: true });
  const json = join(a.root, 'result.json');
  expect(verify(a, ['--json', json]).status).toBe(0);
  const result = JSON.parse(readFileSync(json, 'utf8'));
  writeFileSync(join(out, 'verification.json'), JSON.stringify({ ...result, run: 42, artifact: { name: 'sopack-release', id: 1234, digest: 'e'.repeat(64) } }));
  for (const r of result.releases) {
    mkdirSync(join(out, r.id), { recursive: true });
    writeFileSync(join(out, r.id, 'release.json'), readFileSync(join(a.dir, r.id, 'release.json')));
  }
  return out;
}
const verified = (dir: string, a: ReturnType<typeof artifact>, extra: string[] = []) =>
  node('verified.mjs', [dir, '--commit', COMMIT, '--builder', BUILDER, '--key-id', KEY, '--published', a.published, '--catalogue', a.digests, ...extra]);
const edit = (dir: string, change: (result: Record<string, any>) => void) => {
  const file = join(dir, 'verification.json');
  const result = JSON.parse(readFileSync(file, 'utf8'));
  change(result);
  writeFileSync(file, JSON.stringify(result));
};

describe('verified.mjs, on the verify job\'s result', () => {
  it('passes a result verified against the same plan, and prints each release without the pictures', () => {
    const a = artifact();
    const dir = verification(a);
    const run = verified(dir, a);
    const alpha = JSON.parse(readFileSync(join(a.dir, 'alpha', 'release.json'), 'utf8'));
    expect(run.out).toContain(`ok    alpha 1.0.0: alpha-1.0.0.sopack, ${alpha.archive.bytes} bytes, sha256 ${alpha.archive.sha256}, manifest ${alpha.manifestDigest}, ${KEY}`);
    const beta = JSON.parse(readFileSync(join(a.dir, 'beta', 'release.json'), 'utf8'));
    expect(run.out).toContain(`ok    beta 2.1.0: beta-2.1.0.sopack, ${beta.archive.bytes} bytes, sha256 ${beta.archive.sha256}, manifest ${beta.manifestDigest}, ${KEY}`);
    expect(run.out).toContain(`verified from sopack-release artifact 1234, sha256 ${'e'.repeat(64)}`);
    expect(run.status).toBe(0);
    // Catalogue matches the releases it downloaded instead of the copies, with no preflight to hold the plan to.
    const catalogue = node('verified.mjs', [dir, '--commit', COMMIT, '--builder', BUILDER, '--key-id', KEY, '--releases', a.dir]);
    expect(catalogue.status, catalogue.out).toBe(0);
  });

  it('refuses a failed verification, another plan, or releases that are not the ones verified', () => {
    const cases: [string, (dir: string, a: ReturnType<typeof artifact>) => string[] | void, string][] = [
      ['failed', (dir) => edit(dir, (r) => ((r.ok = false), r.lines.push('FAIL  beta 2.1.0: archive missing'))), 'did not pass its verification'],
      ['commit', (dir) => edit(dir, (r) => (r.plan.commit = 'c'.repeat(40))), 'verified against commit'],
      ['builder', (dir) => edit(dir, (r) => (r.plan.builder = 'c'.repeat(40))), 'verified against Builder'],
      ['key', (dir) => edit(dir, (r) => (r.plan.keyId = 'other')), 'verified against key ID other'],
      ['themes', (dir) => edit(dir, (r) => (r.plan.themes[1].version = '2.0.0')), 'verified against the themes'],
      ['no artifact', (dir) => edit(dir, (r) => delete r.artifact), 'names no sopack-release artifact'],
      ['artifact digest', (dir) => edit(dir, (r) => (r.artifact.digest = 'sha256:short')), 'names no sopack-release artifact'],
      ['not a result', (dir) => edit(dir, (r) => delete r.plan.themes), 'verification.json is not a verify.mjs result'],
      ['a null row', (dir) => edit(dir, (r) => r.releases.push(null)), 'verification.json is not a verify.mjs result'],
      [
        'catalogue digest moved',
        (dir, a) => (edit(dir, (r) => (r.plan.catalogue['beta@2.1.0'] = 'c'.repeat(64))), writeFileSync(a.digests, JSON.stringify({ 'beta@2.1.0': 'd'.repeat(64) }))),
        'the catalogue listed it as'
      ],
      [
        'released over a listed version',
        (dir, a) => {
          edit(dir, (r) => (r.plan.catalogue['beta@2.1.0'] = 'c'.repeat(64)));
          writeFileSync(a.digests, JSON.stringify({ 'beta@2.1.0': 'c'.repeat(64) }));
        },
        'the catalogue snapshot lists it as manifest'
      ],
      [
        'skipped at another version',
        (dir, a) => {
          edit(dir, (r) => (r.plan.catalogue['beta@2.1.0'] = 'd'.repeat(64), r.releases.pop(), r.skipped.push({ id: 'beta', version: '2.0.0', manifestDigest: 'd'.repeat(64) })));
          writeFileSync(a.digests, JSON.stringify({ 'beta@2.1.0': 'd'.repeat(64) }));
          rmSync(join(dir, 'beta'), { recursive: true });
        },
        'beta: skipped at 2.0.0'
      ],
      [
        'a copy that differs elsewhere',
        (dir) => writeFileSync(join(dir, 'alpha', 'release.json'), JSON.stringify({ ...JSON.parse(readFileSync(join(dir, 'alpha', 'release.json'), 'utf8')), offers: {} })),
        'alpha 1.0.0: its release.json is not, byte for byte, the one verified'
      ],
      [
        'another archive',
        (dir) => edit(dir, (r) => (r.releases[0].archive.bytes += 1)),
        'alpha 1.0.0: its release.json is not the one verified'
      ],
      ['not a boolean', (dir) => edit(dir, (r) => (r.releases[0].alreadyPublished = 'false')), 'verification.json is not a verify.mjs result'],
      ['marked already published', (dir) => edit(dir, (r) => (r.releases[0].alreadyPublished = true)), 'alpha 1.0.0: marked already published'],
      ['releases not a folder', (dir, a) => ['--releases', join(a.dir, 'alpha', 'release.json')], 'is not a folder of releases'],
      ['missing row', (dir) => edit(dir, (r) => r.releases.pop()), 'beta 2.1.0: neither released nor skipped'],
      ['repeated row', (dir) => edit(dir, (r) => r.releases.push(r.releases[0])), 'listed more than once'],
      [
        'skipped, not listed',
        (dir) => edit(dir, (r) => (r.skipped.push({ id: 'beta', version: '2.1.0', manifestDigest: 'd'.repeat(64) }), r.releases.pop())),
        'which the catalogue snapshot does not list'
      ],
      [
        'catalogue moved',
        (dir, a) => writeFileSync(a.digests, JSON.stringify({ 'beta@2.1.0': 'd'.repeat(64) })),
        'the catalogue listed it as'
      ],
      [
        'another record',
        (dir) => writeFileSync(join(dir, 'alpha', 'release.json'), JSON.stringify({ ...JSON.parse(readFileSync(join(dir, 'alpha', 'release.json'), 'utf8')), manifestDigest: 'f'.repeat(64) })),
        'alpha 1.0.0: its release.json is not the one verified'
      ],
      ['unverified release', (dir, a) => (writeRelease(a.dir, 'gamma', '1.0.0'), ['--releases', a.dir]), 'gamma: a release in'],
      ['missing release', (dir, a) => (rmSync(join(a.dir, 'beta'), { recursive: true }), ['--releases', a.dir]), 'beta 2.1.0: no release.json']
    ];
    for (const [what, change, says] of cases) {
      const a = artifact();
      const dir = verification(a);
      const extra = change(dir, a) ?? [];
      const run = verified(dir, a, extra);
      expect(run.out, what).toContain(says);
      expect(run.status, what).toBe(1);
    }
  });

  it('passes a theme the catalogue already listed at its version, when both plans saw it listed', () => {
    const a = artifact([{ id: 'alpha', version: '1.0.0' }]);
    writeFileSync(a.published, JSON.stringify({ themes: [{ id: 'alpha', version: '1.0.0' }, { id: 'beta', version: '2.1.0' }], trustedKeyIds: [KEY] }));
    writeFileSync(a.digests, JSON.stringify({ 'beta@2.1.0': 'd'.repeat(64) }));
    const run = verified(verification(a), a);
    expect(run.out).toContain('skip  beta 2.1.0: already in the catalogue');
    expect(run.status).toBe(0);
  });

  it('passes a release of a version the catalogue already lists as the same release', () => {
    const a = artifact([{ id: 'alpha', version: '1.0.0' }]);
    const record = JSON.parse(readFileSync(join(a.dir, 'alpha', 'release.json'), 'utf8'));
    writeFileSync(a.digests, JSON.stringify({ 'alpha@1.0.0': record.manifestDigest }));
    const run = verified(verification(a), a);
    expect(run.out).toContain('ok    alpha 1.0.0 (already published, same release)');
    expect(run.status).toBe(0);
  });
});

describe('published-themes.ts --catalogue, the plan the release run is built and verified on', () => {
  /** Serve `index` as the catalogue's signed index (its payload base64), or 404 when it is null, for one run of the script. */
  let requests = 0;
  async function withCatalogue(index: unknown, args: string[]) {
    requests = 0;
    const { createServer } = await import('node:http');
    const server = createServer((req, res) => {
      requests++;
      if (index === null || req.url !== '/index.json') return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ payload: Buffer.from(JSON.stringify(index)).toString('base64') }));
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const { port } = server.address() as { port: number };
    const { spawn } = await import('node:child_process');
    try {
      return await new Promise<{ status: number | null; out: string }>((done) => {
        const child = spawn(resolve('node_modules/.bin/tsx'), ['--tsconfig', 'tsconfig.json', 'scripts/published-themes.ts', ...args, '--base-url', `http://127.0.0.1:${port}/`]);
        let out = '';
        child.stdout.on('data', (d) => (out += d));
        child.stderr.on('data', (d) => (out += d));
        child.on('close', (status) => done({ status, out }));
      });
    } finally {
      server.close();
    }
  }

  it('writes the digest of every listed release from the same read that chose the themes to build', async () => {
    const { PUBLISHED_THEMES } = await import('@themes/index');
    const [first] = PUBLISHED_THEMES;
    const file = join(scratch(), 'catalogue.json');
    const index = { themes: [{ id: first.id, releases: [{ version: first.version, digest: 'd'.repeat(64) }] }, { id: 'retired', releases: [{ version: '0.1.0', digest: 'c'.repeat(64) }] }] };
    const run = await withCatalogue(index, ['--unreleased', '--catalogue', file]);
    expect(run.status, run.out).toBe(0);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual({ [`${first.id}@${first.version}`]: 'd'.repeat(64), 'retired@0.1.0': 'c'.repeat(64) });
    const ids = JSON.parse(run.out.trim().split('\n').at(-1)!);
    expect(ids).toEqual(PUBLISHED_THEMES.filter((t) => t !== first).map((t) => t.id));
    // One read of the index for both: the themes to build and the snapshot they are verified against.
    expect(requests).toBe(1);
  }, 60_000);

  it('writes an empty snapshot while the catalogue has no index', async () => {
    const file = join(scratch(), 'catalogue.json');
    const run = await withCatalogue(null, ['--unreleased', '--catalogue', file]);
    expect(run.status, run.out).toBe(0);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual({});
    const { PUBLISHED_THEMES } = await import('@themes/index');
    expect(JSON.parse(run.out.trim().split('\n').at(-1)!)).toEqual(PUBLISHED_THEMES.map((t) => t.id));
  }, 60_000);

  it('builds every published theme with --catalogue alone, and reads nothing without it', async () => {
    const { PUBLISHED_THEMES } = await import('@themes/index');
    const [first] = PUBLISHED_THEMES;
    const file = join(scratch(), 'catalogue.json');
    const index = { themes: [{ id: first.id, releases: [{ version: first.version, digest: 'd'.repeat(64) }] }] };
    const alone = await withCatalogue(index, ['--catalogue', file]);
    expect(JSON.parse(alone.out.trim().split('\n').at(-1)!)).toEqual(PUBLISHED_THEMES.map((t) => t.id));
    expect(Object.keys(JSON.parse(readFileSync(file, 'utf8')))).toEqual([`${first.id}@${first.version}`]);
    const plain = await withCatalogue(index, []);
    expect(JSON.parse(plain.out.trim().split('\n').at(-1)!)).toEqual(PUBLISHED_THEMES.map((t) => t.id));
    expect(requests).toBe(0);
  }, 60_000);
});
