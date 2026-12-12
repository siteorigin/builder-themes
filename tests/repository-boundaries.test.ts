/** Keep source discovery scoped to the authored project and the pinned Builder. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import vitestConfig from '../vitest.config.ts';

const repo = fileURLToPath(new URL('..', import.meta.url));
const SOURCE_DIRS = ['themes', 'shared', 'scripts', 'tests'];
const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' });

describe('repository boundaries', () => {
  it('keeps the public Builder as the only submodule', () => {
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

  it('scopes typecheck and test discovery to the authored source', () => {
    const tsconfig = JSON.parse(readFileSync(join(repo, 'tsconfig.json'), 'utf8')) as { include: string[]; files?: string[] };
    expect([...tsconfig.include].sort()).toEqual([...SOURCE_DIRS].sort());
    expect(tsconfig.files).toBeUndefined();

    const config = vitestConfig as { root?: string; test?: { include?: string[]; dir?: string; root?: string } };
    expect(config.test?.include).toEqual(['tests/**/*.test.ts']);
    expect([config.root, config.test?.dir, config.test?.root]).toEqual([undefined, undefined, undefined]);
  });
});
