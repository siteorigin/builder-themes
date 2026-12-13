/**
 * The published themes that need a new version before a release: each whose version the live catalogue already lists,
 * and which something committed since that release reaches (shared/theme-reach.ts: its own folder, a file it imports,
 * or what draws every theme's pictures, the Builder pin among them). The release run skips a version the catalogue
 * lists, so a theme changed under the same version would never reach anyone.
 *
 * The commit a listed release was built from is its `release.json`'s `source.commit`, found by manifest digest in the
 * `sopack-verification` artifacts of recent successful Sopack runs (a few kilobytes each, kept in
 * `.tmp/release/sources/<run>/`). A run from before the `verify` job has no such artifact: there, the release is taken
 * to be from the head commit of the newest production run (its `release key` job passed) that built the theme. A listed
 * release whose source can be found neither way is counted as changed.
 *
 *   npx tsx --tsconfig tsconfig.json .agents/skills/release/scripts/stale.ts <catalogue-digests.json> [--write]
 *
 * Why each theme is stale goes to stderr; the last line on stdout is a JSON array of `{ id, version, next, source }`,
 * `[]` when none is. `--write` raises each one's `version` in `themes/<id>/pack.ts` to `next`, the next minor version
 * (0.4.0 → 0.5.0, 1.2.3 → 1.3.0).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { publishedFolders, reachedThemes, REGISTRY } from '../../../../shared/theme-reach';
import { PUBLISHED_THEMES } from '../../../../themes/index';
import { nextVersion, raiseVersion } from './versions';

const REPO = 'siteorigin/builder-themes';
const RUNS_SEARCHED = 40;

function main(): void {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const [digestsFile] = args.filter((a) => a !== '--write');
  if (!digestsFile || args.length > 2) throw new Error('usage: stale.ts <catalogue-digests.json> [--write]');

  const root = process.cwd();
  const run = (cmd: string, ...a: string[]) => execFileSync(cmd, a, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  const digests = JSON.parse(readFileSync(digestsFile, 'utf8')) as Record<string, string>;

  // The published themes whose current version the catalogue lists, by the digest it lists them at.
  const listed = PUBLISHED_THEMES.flatMap((t) => {
    const digest = digests[`${t.id}@${t.version}`];
    return digest ? [{ id: t.id, version: t.version, digest }] : [];
  });

  // Each listed digest's source commit, from the verifications of recent successful release runs, newest first.
  const sources = new Map<string, string>();
  const wanted = () => listed.some((t) => !sources.has(t.digest));
  // A theme's source by the newest production run that built it, for runs with no verification to match digests in.
  const built = new Map<string, string>();
  const runs = wanted()
    ? (JSON.parse(run('gh', 'run', 'list', '-R', REPO, '--workflow', 'sopack.yml', '--status', 'success', '--limit', String(RUNS_SEARCHED), '--json', 'databaseId,headSha')) as { databaseId: number; headSha: string }[])
    : [];
  for (const { databaseId, headSha } of runs) {
    if (!wanted()) break;
    const dir = join(root, '.tmp/release/sources', String(databaseId));
    if (!existsSync(join(dir, 'verification.json'))) {
      mkdirSync(dir, { recursive: true });
      try {
        run('gh', 'run', 'download', String(databaseId), '-R', REPO, '-n', 'sopack-verification', '-D', dir);
      } catch {
        // Expired, or from before the verify job: what its jobs built, if it signed with the release key.
        const { jobs } = JSON.parse(run('gh', 'run', 'view', String(databaseId), '-R', REPO, '--json', 'jobs')) as { jobs: { name: string; conclusion: string }[] };
        if (jobs.some((j) => j.name === 'Sopack (release key)' && j.conclusion === 'success'))
          for (const j of jobs) {
            const theme = /^Sopack \(release build, ([^)]+)\)$/.exec(j.name)?.[1];
            if (theme && j.conclusion === 'success' && !built.has(theme)) built.set(theme, headSha);
          }
        continue;
      }
    }
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name, 'release.json');
      if (!entry.isDirectory() || !existsSync(file)) continue;
      const record = JSON.parse(readFileSync(file, 'utf8')) as { manifestDigest?: string; source?: { commit?: string } };
      if (record.manifestDigest && record.source?.commit && !sources.has(record.manifestDigest)) sources.set(record.manifestDigest, record.source.commit);
    }
  }

  // What each source commit's changes since reach, worked out once per commit.
  const publishedNow = publishedFolders(readFileSync(join(root, REGISTRY), 'utf8'));
  const reach = new Map<string, Map<string, string>>();
  const reachedSince = (commit: string) => {
    let found = reach.get(commit);
    if (found) return found;
    try {
      run('git', 'cat-file', '-e', `${commit}^{commit}`);
    } catch {
      run('git', 'fetch', '-q', 'origin', commit);
    }
    const changed = run('git', 'diff', '--no-renames', '--name-only', '-z', commit, 'HEAD').split('\0').filter(Boolean);
    let publishedThen = publishedNow;
    try {
      publishedThen = publishedFolders(run('git', 'show', `${commit}:${REGISTRY}`));
    } catch {
      // An older registry this reader no longer parses: every listed theme was published at its own release.
    }
    found = new Map(reachedThemes({ root, changed, published: publishedNow, publishedAtBase: publishedThen }).map((r) => [r.id, r.why]));
    reach.set(commit, found);
    return found;
  };

  const stale: { id: string; version: string; next: string; source: string | null }[] = [];
  for (const t of listed) {
    const source = sources.get(t.digest) ?? built.get(t.id) ?? null;
    const why = source ? reachedSince(source).get(t.id) : `the commit its listed release was built from is not found in the last ${RUNS_SEARCHED} release runs`;
    if (!why) {
      console.error(`${t.id} ${t.version}: unchanged since its release (${source!.slice(0, 9)})`);
      continue;
    }
    const next = nextVersion(t.version);
    console.error(`${t.id} ${t.version} → ${next}: ${why}${source ? ` (released from ${source.slice(0, 9)})` : ''}`);
    stale.push({ id: t.id, version: t.version, next, source });
  }

  if (write)
    for (const t of stale) {
      const file = join(root, 'themes', t.id, 'pack.ts');
      writeFileSync(file, raiseVersion(readFileSync(file, 'utf8'), t.version, t.next, `themes/${t.id}/pack.ts`));
    }
  console.log(JSON.stringify(stale));
}

main();
