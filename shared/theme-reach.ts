/**
 * Which published themes a change reaches, for pull request CI, which draws the kit covers and full-length captures of
 * those themes alone (scripts/kit-picture-themes.ts, scripts/kit-pictures.ts). It reads files and imports only, never a
 * theme or the Builder, so a pull request that reaches no theme is answered without either.
 *
 * A theme is reached by a change to:
 * - anything in its own folder (`themes/<id>/`), which its build reads with fs as well as importing: its components,
 *   manifests, sample pictures;
 * - any file of this repository its `index.ts` imports, followed through relative imports and this repository's own
 *   aliases (`@themes/*`): the shared helpers it is built with, another theme's files it borrows;
 * - its line in PUBLISHED_THEMES, when the change publishes it;
 * - anything every release's pictures are drawn with (DRAWING_ENTRIES and what they import, GLOBAL_INPUTS): the
 *   Builder pin, the installed packages (fonts, Chromium, the image encoder), the aliases, the drawing code, the
 *   release's call to it.
 *
 * A theme's sample pictures are read from its own folder (tests/kit-pictures.test.ts holds every published theme to
 * that), so they need no rule of their own.
 *
 * Anything else (docs, tests, the catalogue, other scripts, a theme in progress) reaches none.
 */
import { existsSync, realpathSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { join, relative, sep } from 'node:path';
import ts from 'typescript';
import { moduleSpecifiers, resolveRelative } from './imports';

/**
 * Changed paths that reach every published theme's pictures: the Builder pin, the installed packages, the aliases, and
 * the release's own way of drawing them (shared/build.ts, shared/previews.ts), which the pull request check does not
 * run but a release does.
 */
export const GLOBAL_INPUTS = ['builder', 'package-lock.json', 'tsconfig.json', 'shared/build.ts', 'shared/previews.ts'];

/**
 * The modules that draw the pictures: they, and every file of this repository they import outside `themes/`, reach
 * every published theme's pictures.
 */
export const DRAWING_ENTRIES = ['shared/kit-pictures.ts', 'scripts/kit-pictures.ts'];

/** The registry of themes, whose PUBLISHED_THEMES list is compared rather than followed (it imports every theme). */
export const REGISTRY = 'themes/index.ts';

/**
 * The folders (`themes/<id>/`) of the themes PUBLISHED_THEMES lists in `source` (themes/index.ts), in its order: each
 * entry is a pack constant imported from `./<id>`. Anything else in that list is refused rather than guessed at.
 */
export function publishedFolders(source: string, file = REGISTRY): string[] {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const imported = new Map<string, string>();
  let list: ts.ArrayLiteralExpression | undefined;
  for (const statement of sf.statements) {
    if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
      const bindings = statement.importClause?.namedBindings;
      const from = /^\.\/([^/]+)$/.exec(statement.moduleSpecifier.text)?.[1];
      if (from && bindings && ts.isNamedImports(bindings)) for (const el of bindings.elements) imported.set(el.name.text, from);
    }
    if (ts.isVariableStatement(statement))
      for (const d of statement.declarationList.declarations)
        if (ts.isIdentifier(d.name) && d.name.text === 'PUBLISHED_THEMES' && d.initializer && ts.isArrayLiteralExpression(d.initializer)) list = d.initializer;
  }
  if (!list) throw new Error(`${file} has no PUBLISHED_THEMES list of theme constants.`);
  return list.elements.map((el) => {
    const folder = ts.isIdentifier(el) ? imported.get(el.text) : undefined;
    if (!folder) throw new Error(`${file}: PUBLISHED_THEMES lists ${el.getText(sf)}, which is not a theme constant imported from ./<id>.`);
    return folder;
  });
}

/** This repository's own import aliases (`@themes/` → `themes/`), from tsconfig.json; the Builder's come with its pin. */
function localAliases(top: string): [string, string][] {
  const file = join(top, 'tsconfig.json');
  const { config, error } = ts.readConfigFile(file, ts.sys.readFile);
  if (error) throw new Error(`${file}: ${ts.flattenDiagnosticMessageText(error.messageText, '\n')}`);
  const paths = (config?.compilerOptions?.paths ?? {}) as Record<string, string[]>;
  return Object.entries(paths).flatMap(([alias, [target]]) => {
    const to = target?.replace(/^\.\//, '').replace(/\*$/, '');
    return to && !to.startsWith('builder/') ? [[alias.replace(/\*$/, ''), to] as [string, string]] : [];
  });
}

/**
 * Every file of this repository (paths relative to `root`, with `/`) that `entries` import, themselves included, through
 * relative imports and this repository's aliases. A file `stop` refuses is listed but not followed.
 */
export function importClosure(root: string, entries: readonly string[], stop: (file: string) => boolean = () => false): Set<string> {
  const top = realpathSync(root);
  const rel = (f: string) => relative(top, f).split(sep).join('/');
  const aliases = localAliases(top);
  const builtins = new Set(builtinModules);
  const out = new Set<string>();
  const queue = entries.map((e) => join(top, e)).filter((f) => existsSync(f));
  while (queue.length) {
    const file = queue.shift()!;
    const r = rel(file);
    if (out.has(r)) continue;
    out.add(r);
    if (stop(r) || !/\.[cm]?[jt]sx?$/.test(file)) continue;
    for (const specifier of moduleSpecifiers(file)) {
      if (specifier === null || specifier.startsWith('node:') || builtins.has(specifier)) continue;
      const alias = aliases.find(([a]) => specifier.startsWith(a));
      const target = specifier.startsWith('.')
        ? resolveRelative(file, specifier)
        : alias
          ? resolveRelative(join(top, 'x'), `./${alias[1]}${specifier.slice(alias[0].length)}`)
          : undefined;
      if (target && !rel(target).startsWith('..') && !rel(target).startsWith('node_modules/')) queue.push(target);
    }
  }
  return out;
}

export interface ReachInput {
  /** The repository, at the head of the change. */
  root: string;
  /** Every path the change adds, changes or removes, relative to `root` (both sides of a move). */
  changed: readonly string[];
  /** The published themes' folders at the head of the change and at its base (publishedFolders). */
  published: readonly string[];
  publishedAtBase: readonly string[];
}

/** The published themes (their folders, in PUBLISHED_THEMES order) whose kit pictures the change can alter, and why. */
export function reachedThemes({ root, changed, published, publishedAtBase }: ReachInput): { id: string; why: string }[] {
  const changes = new Set(changed);
  const global = changed.find((p) => GLOBAL_INPUTS.includes(p));
  const drawing = global ? undefined : [...importClosure(root, DRAWING_ENTRIES, (f) => f.startsWith('themes/'))].find((f) => !f.startsWith('themes/') && changes.has(f));
  const all = global ?? drawing;
  return published.flatMap((id) => {
    if (all) return [{ id, why: `${all} draws every theme's pictures` }];
    if (!publishedAtBase.includes(id)) return [{ id, why: 'it is published by this change' }];
    const own = changed.find((p) => p.startsWith(`themes/${id}/`));
    if (own) return [{ id, why: `${own} is its own` }];
    const imported = [...importClosure(root, [`themes/${id}/index.ts`], (f) => f === REGISTRY)].find((f) => changes.has(f) && f !== REGISTRY);
    return imported ? [{ id, why: `it imports ${imported}` }] : [];
  });
}
