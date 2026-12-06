/**
 * Reading a theme's components from its folder: every component a real Svelte 5 component in
 * `themes/<theme>/components/<componentId>/`, its `.svelte` file beside a `component.json` manifest (its public
 * contract: properties and defaults, parts and the style controls they allow, slots, variant axes, examples and
 * catalogue metadata) and the review fixtures in `fixtures.json`. `components/order.json` is the order they are
 * offered in. The build turns each into the code definition SiteOrigin Builder loads; nothing here is generated.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { ComponentDefinition } from '@shared/types';
import { SCHEMA_VERSION } from '@shared/types';
import type { PackAuthor } from '@catalogue/dsl';

/** The manifest: everything a definition says about itself except how it is built and who owns it. */
export type Manifest = Omit<ComponentDefinition, 'schemaVersion' | 'id' | 'owner' | 'kind' | 'tree' | 'source' | 'sourcePath' | 'provenance' | 'license'>;

export interface ComponentLoader {
  /** One component folder as a code definition. */
  loadComponent(componentId: string, dir?: string): ComponentDefinition;
  /** Every component, in the order `components/order.json` lists them. */
  loadComponents(): ComponentDefinition[];
}

/** The loader for one theme's `components/` folder, its definitions owned by `pack`. */
export function componentLoader(pack: PackAuthor, componentsDir: string): ComponentLoader {
  function loadComponent(componentId: string, dir = join(componentsDir, componentId)): ComponentDefinition {
    const manifest = readJson(join(dir, 'component.json')) as Manifest;
    if (manifest.componentId !== componentId) throw new Error(`${dir}/component.json names "${manifest.componentId}", not "${componentId}".`);
    const svelte = readdirSync(dir).filter((f) => f.endsWith('.svelte'));
    if (svelte.length !== 1) throw new Error(`${dir} must hold exactly one .svelte file (it holds ${svelte.length}).`);
    return {
      schemaVersion: SCHEMA_VERSION,
      ...manifest,
      id: pack.definitionId(componentId),
      kind: 'code',
      owner: 'theme',
      source: readFileSync(join(dir, svelte[0]), 'utf8'),
      provenance: pack.provenance(componentId),
      license: pack.meta.license
    };
  }
  function loadComponents(): ComponentDefinition[] {
    const order = readJson(join(componentsDir, 'order.json')) as string[];
    const folders = readdirSync(componentsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    const missing = folders.filter((f) => !order.includes(f));
    if (missing.length) throw new Error(`${componentsDir}/order.json does not list ${missing.join(', ')}.`);
    const gone = order.filter((id) => !existsSync(join(componentsDir, id)));
    if (gone.length) throw new Error(`${componentsDir}/order.json lists ${gone.join(', ')}, which have no folder.`);
    return order.map((id) => loadComponent(id));
  }
  return { loadComponent, loadComponents };
}

/** A JSON file, its path in the error when it does not parse, so a broken manifest names its theme and component. */
export function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`${relative(process.cwd(), file)} is not valid JSON: ${(e as Error).message}`);
  }
}
