/**
 * The design lint (shared/design-lint.ts): DESIGN.md §7's mechanical checks on component sources, run before the
 * design review. Prints each finding as `path:line:column severity [rule] message (DESIGN §…)`, grouped by component.
 *
 *   npm run lint:design                                          every component of every theme
 *   npm run lint:design -- --theme foundation                    one theme
 *   npm run lint:design -- --component hero.split                one component, in every theme that has it
 *   npm run lint:design -- --component hero.split --theme foundation
 *   npm run lint:design -- ... --errors                          errors only, without the warnings
 *
 * Exits 1 when any error is left (an allowance in the component's styles records a deliberate one), 2 when the
 * arguments select nothing. Warnings are for the review to weigh and never fail it.
 */
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ADOPTED_COMPONENTS, THEMES } from '../themes/index';
import { type DesignFinding, formatFinding, lintComponent } from '../shared/design-lint';
import { componentFolder } from '../shared/fixtures';

const root = process.cwd();
const fail = (message: string): never => {
  console.error(`lint:design: ${message}`);
  process.exit(2);
};
const options: { theme?: string; component?: string } = {};
let errorsOnly = false;
for (const args = process.argv.slice(2); args.length; ) {
  const arg = args.shift()!;
  if (arg === '--errors') errorsOnly = true;
  else if (arg === '--theme' || arg === '--component') {
    const name = arg.slice(2) as 'theme' | 'component';
    const value = args.shift();
    if (!value || value.startsWith('--')) fail(`${arg} needs an ID`);
    if (options[name]) fail(`${arg} is given twice`);
    options[name] = value;
  } else fail(`unknown argument ${arg}`);
}
const { theme: themeId, component: componentId } = options;

const themes = THEMES.filter((t) => !themeId || t.id === themeId);
if (!themes.length) fail(`no theme has the ID "${themeId}"`);

/** Each component's source file, linted once: a theme that adopts another's components shares its files and findings. */
const files = new Map<string, { label: string; findings: DesignFinding[] }>();
const unparsed = new Map<string, string>();
for (const theme of themes) {
  for (const component of theme.components) {
    if (componentId && component.componentId !== componentId) continue;
    const dir = componentFolder(root, theme.id, component.componentId, ADOPTED_COMPONENTS[theme.id]);
    const svelte = dir && readdirSync(dir).find((f) => f.endsWith('.svelte'));
    const path = svelte ? relative(root, join(dir, svelte)) : `${theme.id}/${component.componentId}`;
    let findings: DesignFinding[];
    try {
      findings = lintComponent(component.source ?? '', { tokens: theme.tokens });
    } catch (error) {
      // A source Svelte cannot parse is reported as such, and the rest of the selection is still linted.
      const at = (error as { start?: { line?: number; column?: number } }).start;
      unparsed.set(path, `${path}:${at?.line ?? 1}:${(at?.column ?? 0) + 1} error Svelte cannot parse it: ${(error as Error).message}`);
      continue;
    }
    const seen = files.get(path);
    if (!seen) files.set(path, { label: `${theme.id} ${component.componentId}`, findings });
    else {
      // Token-dependent counts can differ between themes sharing one source: keep each distinct finding once.
      const lines = new Set(seen.findings.map((f) => formatFinding(path, f)));
      seen.findings.push(...findings.filter((f) => !lines.has(formatFinding(path, f))));
      seen.label += `, ${theme.id}`;
    }
  }
}
if (!files.size && !unparsed.size) fail(`no theme${themeId ? ` "${themeId}"` : ''} has a component "${componentId}"`);

let errors = unparsed.size;
let warnings = 0;
for (const line of unparsed.values()) console.log(line);
for (const [path, { label, findings }] of files) {
  const shown = findings.filter((f) => !errorsOnly || f.severity === 'error');
  errors += findings.filter((f) => f.severity === 'error').length;
  warnings += findings.filter((f) => f.severity === 'warning').length;
  if (!shown.length) continue;
  console.log(`${label}`);
  for (const f of shown) console.log(`  ${formatFinding(path, f)}`);
}
console.log(`lint:design: ${errors} error${errors === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'} in ${files.size + unparsed.size} component source${files.size + unparsed.size === 1 ? '' : 's'}`);
process.exit(errors ? 1 : 0);
