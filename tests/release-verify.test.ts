/**
 * The checks on a signed release run (/release, .claude/skills/release/scripts): verify.mjs holds a `sopack-release`
 * artifact to the plan, picture by picture, and records its result with `--json`, as the Sopack workflow's `verify` job
 * runs it on GitHub after signing.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const SCRIPTS = resolve('.claude/skills/release/scripts');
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
    return { kit: 'main', page: 'home', viewport, file, size: bytes.length, sha256: sha256(bytes), width: viewport === 'desktop' ? 2560 : 780, height: 1600, alt: 'Home' };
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
    const run = verify(a, ['--json', out]);
    expect(run.status).toBe(0);
    const result = JSON.parse(readFileSync(out, 'utf8'));
    expect(result.ok).toBe(true);
    expect(result.plan).toMatchObject({ commit: COMMIT, builder: BUILDER, keyId: KEY, themes: [{ id: 'alpha', version: '1.0.0' }, { id: 'beta', version: '2.1.0' }] });
    const record = JSON.parse(readFileSync(join(a.dir, 'alpha', 'release.json'), 'utf8'));
    expect(result.releases).toEqual([{ id: 'alpha', version: '1.0.0', archive: record.archive, manifestDigest: record.manifestDigest, keyId: KEY, alreadyPublished: false }]);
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
  });
});
