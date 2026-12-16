import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Foundation's headings under the pointer, and the icon beside a title that opens (themes/foundation/REVIEW.md D12). */
const styles = (file: string) => readFileSync(`themes/foundation/components/${file}.svelte`, 'utf8').split('<style>')[1]!;
const rules = (file: string) => [...styles(file).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*)\{([^{}]*)\}/g)];

describe("Foundation's headings", () => {
  it.each([
    ['content.steps-media/ContentStepsMedia', /tour__trigger/],
    ['faq.list/FaqList', /faq__question/],
    ['team.grid/TeamGrid', /team__link/],
    ['blog.posts/BlogPosts', /posts__title/],
    ['blog.featured/BlogFeatured', /featured-post__title/],
    ['shop.collection-grid/ShopCollectionGrid', /collection-grid__title/],
    ['shop.product-grid/ShopProductGrid', /shop-card__link/],
    ['shop.product-card/ShopProductCard', /shop-card__link/],
    ['shop.search/ShopSearch', /shop-card__link/]
  ])('take the link color under the pointer, and no underline (%s)', (file, title) => {
    const hovers = rules(file).filter(([, selector]) => selector!.includes(':hover') && title.test(selector!)).map(([, , body]) => body!);
    expect(hovers.some((body) => body.includes('color: var(--so-color-brand)'))).toBe(true);
    for (const body of hovers) expect(body).not.toContain('underline');
  });

  it.each([
    ['content.steps-media/ContentStepsMedia', /tour__(mark|chevron)/],
    ['faq.list/FaqList', /faq__mark/]
  ])('share their color with the icon beside them (%s)', (file, icon) => {
    const rest = rules(file).filter(([, selector]) => icon.test(selector!) && !selector!.includes(':hover'));
    expect(rest.length).toBeGreaterThan(0);
    for (const [, , body] of rest) expect(body).not.toMatch(/(^|\s)color:/);
  });
});

describe("Foundation's tables", () => {
  it.each(['data.table/DataTable', 'block.table/BlockTable'])('rule the column names as lightly as the rows, in the link color (REVIEW.md D14, %s)', (file) => {
    const heads = rules(file).filter(([, selector]) => selector!.includes('thead th')).map(([, , body]) => body!).join('\n');
    expect(heads).toMatch(/border-block-end(-width)?: 1px/);
    expect(heads).toContain('--so-color-brand');
  });

  it.each(['data.table/DataTable', 'block.table/BlockTable'])('set a short row name as a list sets its names (REVIEW.md D14, %s)', (file) => {
    const names = rules(file).filter(([, selector]) => /--short\b/.test(selector!) && selector!.includes("th:where([scope='row'])")).map(([, , body]) => body!).join('\n');
    expect(names).toContain('font-family: var(--so-text-h3-family)');
  });
});

it('shows the corners an owner sets on the picture beside words, with none of the wrapper\'s own (content.media)', () => {
  const crop = rules('content.media/ContentMedia').filter(([, selector]) => selector!.trim().endsWith('.media__crop')).map(([, , body]) => body!).join('\n');
  expect(crop).toContain('overflow: hidden');
  expect(crop).not.toContain('border-radius');
});

/** One shade for every line that divides rows or sections (themes/foundation/REVIEW.md D15). Card edges, controls, dotted leaders, totals and the drawn browser window are other things, and keep their own. */
it('draws every dividing line in one shade', () => {
  const components = 'themes/foundation/components';
  const files = readdirSync(components, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.svelte') && !f.includes('hero.screenshot'));
  const shades = files.flatMap((file) =>
    [...readFileSync(`${components}/${file}`, 'utf8').matchAll(/border-block(?:-start|-end)?(?:-color)?:[^;]*?\bsolid\b[^;]*color-mix\(in srgb, currentColor (\d+)%[^;]*;/g)].map(([, share]) => `${file} ${share}%`)
  );
  expect(shades.length).toBeGreaterThan(30);
  expect(shades.filter((s) => !s.endsWith(' 14%'))).toEqual([]);
});
