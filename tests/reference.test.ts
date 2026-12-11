// `reference/` is reading material (PageSugar's catalogue, kept as plain files). It never reaches a release, the build
// or the tests, and a fresh clone needs nothing but this repository and the public Builder.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import vitestConfig from '../vitest.config.ts';

const repo = fileURLToPath(new URL('..', import.meta.url));
const SOURCE_DIRS = ['themes', 'shared', 'scripts', 'tests'];
const SOURCE_FILE = /\.(ts|js|mjs|cjs|svelte|json)$/;
// A literal path into reference/, written as a string ('../reference/…') or as a path segment
// (join(root, 'reference', …)). It catches the plain ways in, not every way: discovery stays scoped to the theme
// folders, and the config checks below hold typecheck and the tests to their source folders. The bare word is
// not a path: a field's `type: 'reference'`, a tag or a field named "reference" all name no folder.
const REFERENCE_PATH = /['"`](?:\.{1,2}\/)*reference\/|\b(?:join|resolve)\([^)\n]*['"`]reference['"`]\s*[,)]/;

const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' });

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return SOURCE_FILE.test(entry.name) ? [path] : [];
  });
}

describe('reference/', () => {
  it('is no submodule: the public Builder is the only one', () => {
    const settings = git('config', '--file', '.gitmodules', '--get-regexp', '^submodule\\..*\\.(path|url)$')
      .trim()
      .split('\n')
      .map((line) => {
        const [key, value] = line.split(' ');
        return `${key.slice(key.lastIndexOf('.') + 1)}=${value}`;
      })
      .sort();
    expect(settings).toEqual(['path=builder', 'url=https://github.com/siteorigin/builder.git']);

    const gitlinks = git('ls-files', '--stage', '-z')
      .split('\0')
      .filter((entry) => entry.startsWith('160000 '))
      .map((entry) => entry.slice(entry.indexOf('\t') + 1));
    expect(gitlinks).toEqual(['builder']);
  });

  it('is outside what typecheck and the tests read', () => {
    const tsconfig = JSON.parse(readFileSync(join(repo, 'tsconfig.json'), 'utf8')) as { include: string[]; files?: string[] };
    expect([...tsconfig.include].sort()).toEqual([...SOURCE_DIRS].sort());
    expect(tsconfig.files).toBeUndefined();

    const config = vitestConfig as { root?: string; test?: { include?: string[]; dir?: string; root?: string } };
    expect(config.test?.include).toEqual(['tests/**/*.test.ts']);
    expect([config.root, config.test?.dir, config.test?.root]).toEqual([undefined, undefined, undefined]);
  });

  it('is never named by a path in a theme, the shared helpers, a script or a test', () => {
    const self = relative(repo, fileURLToPath(import.meta.url));
    const offenders = SOURCE_DIRS.flatMap((dir) => files(join(repo, dir)))
      .filter((file) => relative(repo, file) !== self)
      .filter((file) => REFERENCE_PATH.test(readFileSync(file, 'utf8')))
      .map((file) => relative(repo, file));
    expect(offenders).toEqual([]);
  });
});
