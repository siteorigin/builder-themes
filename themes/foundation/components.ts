/**
 * Foundation's components: every one a real Svelte 5 component in `components/<componentId>/`, its `.svelte` file
 * beside a `component.json` manifest (its public contract: properties and defaults, parts and the style controls they
 * allow, slots, variant axes, examples and catalogue metadata). `components/order.json` is the order they are offered
 * in. The build turns each into the code definition SiteOrigin Builder loads; nothing here is generated.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ComponentDefinition } from '@shared/types';
import { SCHEMA_VERSION } from '@shared/types';
import { FOUNDATION } from './pack';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'components');

/** The manifest: everything a definition says about itself except how it is built and who owns it. */
type Manifest = Omit<ComponentDefinition, 'schemaVersion' | 'id' | 'owner' | 'kind' | 'tree' | 'source' | 'sourcePath' | 'provenance' | 'license'>;

/** One component folder as a code definition. */
export function loadComponent(componentId: string, dir = join(DIR, componentId)): ComponentDefinition {
  const manifest = JSON.parse(readFileSync(join(dir, 'component.json'), 'utf8')) as Manifest;
  if (manifest.componentId !== componentId) throw new Error(`${dir}/component.json names "${manifest.componentId}", not "${componentId}".`);
  const svelte = readdirSync(dir).filter((f) => f.endsWith('.svelte'));
  if (svelte.length !== 1) throw new Error(`${dir} must hold exactly one .svelte file (it holds ${svelte.length}).`);
  return {
    schemaVersion: SCHEMA_VERSION,
    ...manifest,
    id: FOUNDATION.definitionId(componentId),
    kind: 'code',
    owner: 'theme',
    source: readFileSync(join(dir, svelte[0]), 'utf8'),
    provenance: FOUNDATION.provenance(componentId),
    license: FOUNDATION.meta.license
  };
}

/** Every component, in the order Foundation offers them. */
export function loadComponents(): ComponentDefinition[] {
  const order = JSON.parse(readFileSync(join(DIR, 'order.json'), 'utf8')) as string[];
  const folders = readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const missing = folders.filter((f) => !order.includes(f));
  if (missing.length) throw new Error(`components/order.json does not list ${missing.join(', ')}.`);
  return order.map((id) => loadComponent(id));
}
