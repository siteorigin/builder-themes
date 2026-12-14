/**
 * `npm run studio` (scripts/studio.ts, scripts/studio-launch.ts): which themes it builds, which SiteOrigin Studio it
 * starts and how, and the development theme folders it names, held against the pinned Studio's own names for them.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEV_PACKS_ENV as BUILDER_DEV_PACKS_ENV } from '@builder/main/packs/dev-packs';
import {
  STUDIO_PACKAGE,
  STUDIO_PRODUCT,
  DEV_PACKS_ENV,
  devPacksValue,
  findStudio,
  devPacksOut,
  launchCommand,
  parseCommandLine,
  selectThemes,
  themeCheckArgs,
  watchedFolders,
  type FindStudioContext
} from '../scripts/studio-launch';

describe('the pinned Studio', () => {
  it('reads development theme folders from the variable the launcher sets', () => {
    expect(DEV_PACKS_ENV).toBe(BUILDER_DEV_PACKS_ENV.dirs);
  });

  it('is the package and product the launcher looks for', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'builder', 'package.json'), 'utf8')) as { name: string; productName: string };
    expect(pkg.name).toBe(STUDIO_PACKAGE);
    expect(pkg.productName).toBe(STUDIO_PRODUCT);
  });
});

describe('selectThemes', () => {
  const lists = { all: ['foundation', 'foundation-alt', 'harbour'], inProgress: ['harbour'] };

  it('builds the themes in progress when none is named', () => {
    expect(selectThemes([], lists)).toEqual(['harbour']);
  });

  it('builds the themes named, published or not, each once', () => {
    expect(selectThemes(['foundation', 'harbour', 'foundation'], lists)).toEqual(['foundation', 'harbour']);
  });

  it('builds every theme with --all, and refuses names beside it', () => {
    expect(selectThemes([], lists, { all: true })).toEqual(lists.all);
    expect(() => selectThemes(['harbour'], lists, { all: true })).toThrow(/not both/);
  });

  it('names an unknown theme and the themes there are', () => {
    expect(() => selectThemes(['harbor'], lists)).toThrow(/"harbor".*foundation, foundation-alt, harbour/);
  });

  it('says how to name a theme when none is in progress', () => {
    expect(() => selectThemes([], { all: ['foundation'], inProgress: [] })).toThrow(/npm run studio -- foundation/);
  });
});

/** A file system of these paths: a path ending in `/` is a folder, any other a file with that text. */
function context(files: Record<string, string>, over: Partial<FindStudioContext> = {}): FindStudioContext {
  return {
    root: '/work/builder-themes',
    platform: 'darwin',
    env: {},
    home: '/Users/me',
    stat: (path) => (`${path}/` in files ? 'dir' : path in files ? 'file' : null),
    read: (path) => files[path] ?? null,
    ...over
  };
}
const checkout = (dir: string) => ({ [`${dir}/`]: '', [`${dir}/package.json`]: JSON.stringify({ name: STUDIO_PACKAGE }) });
const macApp = (app: string) => ({ [`${app}/`]: '', [`${app}/Contents/MacOS/${STUDIO_PRODUCT}`]: '' });

describe('findStudio', () => {
  it('starts the checkout --studio names, read from this repository and from ~', () => {
    expect(findStudio('../SiteOriginBuilder', context(checkout('/work/SiteOriginBuilder')))).toEqual({
      target: { kind: 'checkout', dir: '/work/SiteOriginBuilder' },
      from: '--studio'
    });
    expect(findStudio('~/src/builder', context(checkout('/Users/me/src/builder')))?.target).toEqual({ kind: 'checkout', dir: '/Users/me/src/builder' });
  });

  it('starts the app or executable SITEORIGIN_STUDIO names', () => {
    const app = `/Volumes/Dev/${STUDIO_PRODUCT}.app`;
    expect(findStudio(undefined, context(macApp(app), { env: { SITEORIGIN_STUDIO: app } }))).toEqual({
      target: { kind: 'app', executable: `${app}/Contents/MacOS/${STUDIO_PRODUCT}` },
      from: 'SITEORIGIN_STUDIO'
    });
    const appImage = '/opt/siteorigin-studio.AppImage';
    expect(findStudio(undefined, context({ [appImage]: '' }, { platform: 'linux', env: { SITEORIGIN_STUDIO: appImage } }))?.target).toEqual({
      kind: 'app',
      executable: appImage
    });
  });

  it('prefers --studio to SITEORIGIN_STUDIO', () => {
    const files = { ...checkout('/work/a'), ...checkout('/work/b') };
    expect(findStudio('/work/a', context(files, { env: { SITEORIGIN_STUDIO: '/work/b' } }))?.target).toEqual({ kind: 'checkout', dir: '/work/a' });
  });

  it('refuses a folder named that is not a Studio, rather than starting another', () => {
    const files = { '/work/other/': '', '/work/other/package.json': JSON.stringify({ name: 'something-else' }), ...macApp(`/Applications/${STUDIO_PRODUCT}.app`) };
    expect(() => findStudio('/work/other', context(files))).toThrow(/not a SiteOrigin Studio checkout/);
  });

  it('finds a checkout named builder beside this repository before the installed app', () => {
    const files = { ...checkout('/work/builder'), ...macApp(`/Applications/${STUDIO_PRODUCT}.app`) };
    expect(findStudio(undefined, context(files))).toEqual({ target: { kind: 'checkout', dir: '/work/builder' }, from: 'the checkout beside this one' });
  });

  it('finds the installed app on macOS, in /Applications or ~/Applications', () => {
    expect(findStudio(undefined, context(macApp(`/Users/me/Applications/${STUDIO_PRODUCT}.app`)))).toEqual({
      target: { kind: 'app', executable: `/Users/me/Applications/${STUDIO_PRODUCT}.app/Contents/MacOS/${STUDIO_PRODUCT}` },
      from: 'the installed app'
    });
  });

  it('finds the installed app on Windows, where its installer puts it', () => {
    const exe = join('C:/Users/me/AppData/Local', 'Programs', STUDIO_PACKAGE, `${STUDIO_PRODUCT}.exe`);
    const found = findStudio(undefined, context({ [exe]: '' }, { platform: 'win32', env: { LOCALAPPDATA: 'C:/Users/me/AppData/Local' } }));
    expect(found?.target).toEqual({ kind: 'app', executable: exe });
  });

  it('finds none when nothing is named, beside or installed', () => {
    expect(findStudio(undefined, context({ '/work/builder/': '' }))).toBeNull();
    expect(findStudio(undefined, context({}, { platform: 'linux' }))).toBeNull();
  });
});

describe('launchCommand', () => {
  it('runs a checkout’s own npm run dev in it', () => {
    expect(launchCommand({ kind: 'checkout', dir: '/work/builder' }, 'darwin')).toEqual({ command: 'npm', args: ['run', 'dev'], cwd: '/work/builder', shell: false });
    expect(launchCommand({ kind: 'checkout', dir: 'C:/builder' }, 'win32')).toMatchObject({ command: 'npm.cmd', shell: true });
  });

  it('runs an app’s executable directly, so it gets the variable', () => {
    expect(launchCommand({ kind: 'app', executable: '/x/SiteOrigin Studio' }, 'darwin')).toEqual({ command: '/x/SiteOrigin Studio', args: [], shell: false });
  });
});

describe('devPacksValue', () => {
  it('names the build’s packs and packs-dev folders that exist, separated as PATH is', () => {
    expect(devPacksValue('/t/dev-packs', () => true, ':')).toBe('/t/dev-packs/packs:/t/dev-packs/packs-dev');
    expect(devPacksValue('/t/dev-packs', (p) => p.endsWith('/packs'), ';')).toBe('/t/dev-packs/packs');
    expect(devPacksValue('/t/dev-packs', () => true, ';')).toBe('/t/dev-packs/packs;/t/dev-packs/packs-dev');
  });
});

describe('watchedFolders', () => {
  it('watches each theme, the theme whose components it adopts, and shared/', () => {
    expect(watchedFolders('/r', ['foundation-alt'], { 'foundation-alt': 'foundation' })).toEqual([
      '/r/themes/foundation-alt',
      '/r/themes/foundation',
      '/r/shared'
    ]);
    expect(watchedFolders('/r', ['foundation', 'foundation-alt'], { 'foundation-alt': 'foundation' })).toEqual([
      '/r/themes/foundation',
      '/r/themes/foundation-alt',
      '/r/shared'
    ]);
  });
});

describe('parseCommandLine', () => {
  const known = { flags: ['--all', '--watch'], valued: ['--studio', '--starters'] };

  it('reads theme IDs, flags and options with values, in any order', () => {
    const { named, flags, values } = parseCommandLine(['harbour', '--watch', '--studio', '../b', 'foundation', '--starters', 'business,showcase'], known);
    expect(named).toEqual(['harbour', 'foundation']);
    expect([...flags]).toEqual(['--watch']);
    expect(Object.fromEntries(values)).toEqual({ '--studio': '../b', '--starters': 'business,showcase' });
  });

  it('takes a flag on its own, and leaves out the flags not given', () => {
    const { named, flags } = parseCommandLine(['--all'], known);
    expect(named).toEqual([]);
    expect([...flags]).toEqual(['--all']);
    expect(parseCommandLine(['harbour'], known).flags.size).toBe(0);
  });

  it('refuses an unknown option, and an option missing its value', () => {
    expect(() => parseCommandLine(['--wtach'], known)).toThrow(/Unknown option --wtach/);
    expect(() => parseCommandLine(['--studio'], known)).toThrow(/--studio needs a value/);
    expect(() => parseCommandLine(['--studio', '--watch'], known)).toThrow(/--studio needs a value/);
  });
});

describe('themeCheckArgs', () => {
  it('runs Studio’s theme check on the build, writing to the theme’s report folder', () => {
    expect(themeCheckArgs('harbour', '/t/packs', '/t/check/harbour')).toEqual([
      join('tests', 'e2e', 'theme-check.mjs'),
      '--dev-packs',
      '/t/packs',
      '--theme',
      'harbour',
      '--out',
      '/t/check/harbour'
    ]);
  });

  it('passes on each option alone', () => {
    const rest = (opts: Parameters<typeof themeCheckArgs>[3]) => themeCheckArgs('harbour', '/t/packs', '/o', opts).slice(7);
    expect(rest({ starters: 'business' })).toEqual(['--starters', 'business']);
    expect(rest({ variations: 'none' })).toEqual(['--variations', 'none']);
    expect(rest({ maxPages: '5' })).toEqual(['--max-pages', '5']);
    expect(rest({ sampleImages: true })).toEqual(['--sample-images']);
    expect(rest({ sampleImages: false })).toEqual([]);
  });

  it('passes on the cases and limits asked for', () => {
    expect(themeCheckArgs('harbour', '/t/packs', '/o', { starters: 'business', variations: 'all', maxPages: '5', sampleImages: true }).slice(7)).toEqual([
      '--starters',
      'business',
      '--variations',
      'all',
      '--max-pages',
      '5',
      '--sample-images'
    ]);
  });
});

describe('devPacksOut', () => {
  it('builds a check into a folder of its own, so a Studio the launcher opened keeps its themes', () => {
    expect(devPacksOut('/r')).toBe(join('/r', '.tmp', 'dev-packs'));
    expect(devPacksOut('/r', 'check')).toBe(join('/r', '.tmp', 'theme-check-packs'));
  });
});
