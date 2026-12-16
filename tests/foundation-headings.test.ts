import { readFileSync } from 'node:fs';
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
