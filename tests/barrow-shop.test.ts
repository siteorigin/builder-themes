/**
 * What Barrow's search and product grid draw, rendered on the server with the site's runtime stood in for: the result
 * cards' place in the heading outline, and a shelf with nothing to read.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import type { Component } from 'svelte';
import { BARROW_PACK } from '@themes/barrow/index';

/** What the stand-in runtime answers, set by each test. */
const site = globalThis as unknown as { __grid?: object; __search?: object };
const PRODUCTS = [{ id: 'scarf', handle: 'scarf', title: 'Lambswool scarf' }];

const STUB = `
export const has = (v) => (typeof v === 'string' ? v.trim() !== '' : !!v && v.type !== 'none');
export const shopOn = true;
export const productGrid = () => globalThis.__grid;
export const productSearch = () => globalThis.__search;
export const productHref = (handle) => '/products/' + handle + '/';
export const collectionHref = (handle) => '/collections/' + handle + '/';
export const rememberSearch = () => undefined;
export const fill = (words) => words;
export const visitorText = () => () => ({ browseOne: '1 product', browseMany: 'products', searchLabel: 'Search', searchButton: 'Search' });
`;
/** A card keeps the runtime's own default level, so a component that passes none is caught. */
const CARD = `<script>let { product, heading = 'h3' } = $props();</script><svelte:element this={heading}>{product.title}</svelte:element>`;

let dir: string;
const server = (source: string) => compile(source, { generate: 'server', runes: true }).js.code;

beforeAll(() => {
  mkdirSync(resolve('.tmp'), { recursive: true });
  dir = mkdtempSync(join(resolve('.tmp'), 'barrow-shop-'));
  writeFileSync(join(dir, 'stub.js'), STUB);
  writeFileSync(join(dir, 'ShopCard.js'), server(CARD));
  for (const name of ['ShopNote', 'Link', 'Image']) writeFileSync(join(dir, `${name}.js`), server(''));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function component(componentId: string): Promise<Component<Record<string, unknown>>> {
  const source = BARROW_PACK.components.find((c) => c.componentId === componentId)!.source!;
  const code = server(source)
    .replace(/(['"])\.\.\/runtime\/([\w-]+)\.svelte\1/g, "'./$2.js'")
    .replace(/(['"])\.\.\/runtime\/[\w.-]+\.js\1/g, "'./stub.js'");
  const file = join(dir, `${componentId}.js`);
  writeFileSync(file, code);
  return (await import(/* @vite-ignore */ pathToFileURL(file).href)).default;
}

const draw = async (componentId: string, props: Record<string, unknown>) => render(await component(componentId), { props }).body;

describe("Barrow's search results", () => {
  it('head each result one level under the search’s own heading', async () => {
    site.__search = { query: 'scarf', typed: 'scarf', status: 'ready', results: { value: { products: PRODUCTS, totalCount: 1 } } };
    expect(await draw('shop.search', { heading: 'Search the shop', headingLevel: 'h1' })).toMatch(/<h2[^>]*>(<!--[^>]*-->)*Lambswool scarf/);
    expect(await draw('shop.search', { heading: 'Search the shop', headingLevel: 'h2' })).toMatch(/<h3[^>]*>(<!--[^>]*-->)*Lambswool scarf/);
    expect(await draw('shop.search', { heading: '', headingLevel: 'h2' })).toMatch(/<h2[^>]*>(<!--[^>]*-->)*Lambswool scarf/);
  });
});

describe("Barrow's product shelf", () => {
  const shelf = { heading: 'Browse the shop', headingLevel: 'h2', source: 'manual', variant_layout: 'shelf', variant_tone: 'muted' };
  const grid = (status: string, products: object[]) => ({ status, products, view: { filters: [] }, filters: [] });

  it('draws its heading over the products it has', async () => {
    site.__grid = grid('ready', PRODUCTS);
    expect(await draw('shop.product-grid', shelf)).toContain('Browse the shop');
  });

  it('draws nothing when there is nothing to read: a connected store, and no products chosen', async () => {
    site.__grid = grid('idle', []);
    expect(await draw('shop.product-grid', shelf)).not.toMatch(/Browse the shop|<section/);
    // A link still leads somewhere.
    expect(await draw('shop.product-grid', { ...shelf, linkLabel: 'Shop all', link: { type: 'page', target: 'shop' } })).toContain('Browse the shop');
  });
});
