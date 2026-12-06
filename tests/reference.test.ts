// `reference/` is reading material (PageSugar's catalogue, kept as plain files). It never reaches a release, the build
// or the tests, and a fresh clone needs nothing but this repository and the public Builder.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const repo = process.cwd();
const SOURCE_DIRS = ['themes', 'shared', 'scripts', 'tests'];
const SOURCE_FILE = /\.(ts|js|mjs|cjs|svelte|json)$/;
// A path into reference/, written as a string ('../reference/…') or as a path segment (join(root, 'reference', …)).
const REFERENCE_PATH = /['"`](?:\.{1,2}\/)*reference(?:\/|['"`]\s*[,)])/;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return SOURCE_FILE.test(entry.name) ? [path] : [];
  });
}

describe('reference/', () => {
  it('is no submodule: the Builder is the only one', () => {
    const paths = [...readFileSync(join(repo, '.gitmodules'), 'utf8').matchAll(/^\s*path\s*=\s*(.+?)\s*$/gm)].map((m) => m[1]);
    expect(paths).toEqual(['builder']);
    const gitlinks = execFileSync('git', ['ls-files', '--stage', '-z'], { cwd: repo, encoding: 'utf8' })
      .split('\0')
      .filter((entry) => entry.startsWith('160000 '))
      .map((entry) => entry.split('\t')[1]);
    expect(gitlinks).toEqual(['builder']);
  });

  it('is outside what typecheck and the tests read', () => {
    const tsconfig = JSON.parse(readFileSync(join(repo, 'tsconfig.json'), 'utf8')) as { include: string[] };
    expect(tsconfig.include.some((p) => p.startsWith('reference'))).toBe(false);
    expect(tsconfig.include.every((p) => SOURCE_DIRS.includes(p))).toBe(true);
    const vitest = readFileSync(join(repo, 'vitest.config.ts'), 'utf8');
    expect(vitest).toContain("include: ['tests/**/*.test.ts']");
  });

  it('is never imported by a theme, the shared helpers, a script or a test', () => {
    const self = relative(repo, import.meta.filename);
    const offenders = SOURCE_DIRS.flatMap((dir) => files(join(repo, dir)))
      .filter((file) => relative(repo, file) !== self)
      .filter((file) => REFERENCE_PATH.test(readFileSync(file, 'utf8')))
      .map((file) => relative(repo, file));
    expect(offenders).toEqual([]);
  });
});
