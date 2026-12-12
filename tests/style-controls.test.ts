/**
 * The style controls a component's parts declare are what the canvas lets a site owner drag (docs/SVELTE.md, "What the
 * canvas lets an owner drag"), so each must work on the element it lands on: gaps on flex or grid layouts that a gap
 * spaces, never the column gap of a container on the site grid, part variables set and read, and a split's two parts
 * inside the part that holds its variable (shared/style-controls-check.ts).
 */
import { describe, expect, it } from 'vitest';
import { READY_THEMES } from '@themes/index';
import { partPlaces, styleControlProblems, type StyleControlsSubject } from '../shared/style-controls-check';

const subject = (componentId: string, source: string, parts: StyleControlsSubject['parts'], handles?: StyleControlsSubject['handles']): StyleControlsSubject => ({
  componentId,
  source,
  parts,
  handles
});

// A theme in progress starts from the plain templates, which keep Foundation's controls and none of its layout until
// the theme designs them; it is held to this once it is published.
describe('every published or bundled theme’s components', () => {
  it.each(READY_THEMES.map((t) => [t.id, t] as const))('%s: each declared style control can work as the canvas drags it', (_id, theme) => {
    const problems = theme.components.flatMap((c) => styleControlProblems(c as unknown as StyleControlsSubject).map((p) => `${c.componentId}: ${p}`));
    expect(problems).toEqual([]);
  });
});

describe('the check', () => {
  const markup = `<script>let { so_o } = $props();</script>
{#snippet figure()}<figure class={['demo__figure', so_o?.figure]}></figure>{/snippet}
<section class={['demo', so_o?.root]}>
	<div class={['demo__inner', so_o?.container]}>
		{#if true}<div class={['demo__copy', so_o?.content]}><p class="demo__line"></p></div>{/if}
		{@render figure()}
	</div>
	<ul class={['demo__grid', so_o?.grid]}>{#each items as item (item.id)}<li class={['demo__card', so_o?.card]}></li>{/each}</ul>
	<svelte:element this={tag} class={['demo__note', so_o?.note]}></svelte:element>
	<SoTable class="demo__scroll" tableClass={['demo__table', so_o?.table]} />
</section>`;

  it('finds each part, the part around it and the elements inside it, through blocks and snippets', () => {
    const places = partPlaces(markup);
    expect(places.map((p) => [p.part, p.parent])).toEqual([
      ['root', undefined],
      ['container', 'root'],
      ['content', 'container'],
      ['figure', 'container'],
      ['grid', 'root'],
      ['card', 'grid'],
      ['note', 'root'],
      ['table', 'root']
    ]);
    expect(places.find((p) => p.part === 'container')?.children).toEqual([['demo__copy'], ['demo__figure']]);
    expect(places.find((p) => p.part === 'grid')?.children).toEqual([['demo__card']]);
    // A helper's part is the element its class prop names, with the classes written beside the hook.
    expect(places.find((p) => p.part === 'table')).toMatchObject({ classes: ['demo__table'], helper: true });
  });

  it('offers both vertical handles on section roots, leaving blocks and inner parts free to choose', () => {
    const section = markup.replace("['demo', so_o?.root]", "['demo', 'so-section', so_o?.root]");
    const check = (source: string, styleControls: string[]) => styleControlProblems(subject('demo', source, { root: { styleControls }, container: {} }));
    expect(check(section, ['paddingBlock'])).toEqual(['The section’s root is missing minHeight.']);
    expect(check(section, ['minHeight'])).toEqual(['The section’s root is missing paddingBlock.']);
    expect(check(section, ['paddingBlock', 'minHeight'])).toEqual([]);
    expect(check(markup, [])).toEqual([]);
  });

  it('wants a gap on flex or grid, never on the site grid’s gutter or hairlines, and only a column gap over subgrid items', () => {
    const css = (rules: string) => `${markup}\n<style>${rules}</style>`;
    const parts = { root: {}, container: { styleControls: ['gap'] }, grid: { styleControls: ['gap'] } };
    expect(styleControlProblems(subject('demo', css('.demo__inner { display: flex; } .demo__grid { display: grid; }'), parts))).toEqual([]);
    expect(styleControlProblems(subject('demo', css('.demo__grid { display: grid; }'), parts))).toEqual(['container declares gap, and .demo__inner is never laid out as flex or grid.']);
    expect(styleControlProblems(subject('demo', css('.demo__inner { display: block; } .demo__grid { display: grid; }'), parts))).toEqual(['container declares gap, and .demo__inner is never laid out as flex or grid.']);
    // A hook with no class of its own beside it: nothing can show the element is laid out.
    const bare = `<script>let { so_o } = $props();</script>\n<section class={['demo', so_o?.root]}><div class={so_o?.stack}><p></p><p></p></div></section>\n<style>.demo { display: grid; }</style>`;
    expect(styleControlProblems(subject('demo', bare, { root: {}, stack: { styleControls: ['gap'] } }))).toEqual([
      'stack declares gap, and an element it hooks has no class of its own, so nothing shows it is laid out as flex or grid.'
    ]);
    // Only a rule that selects the element by its own class lays it out: not one that selects something inside it.
    expect(styleControlProblems(subject('demo', css('.demo__inner :where(.demo__copy) { display: flex; } .demo__grid { display: grid; }'), parts))).toEqual([
      'container declares gap, and .demo__inner is never laid out as flex or grid.'
    ]);
    expect(styleControlProblems(subject('demo', css(':where(.demo) .demo__inner:where(:first-child) { display: flex; } .demo__grid { display: grid; }'), parts))).toEqual([]);
    for (const gap of ['rowGap', 'columnGap'])
      expect(styleControlProblems(subject('demo', css('.demo__grid { display: grid; }'), { ...parts, container: { styleControls: [gap] } })), gap).toEqual([
        `container declares ${gap}, and .demo__inner is never laid out as flex or grid.`
      ]);
    expect(
      styleControlProblems(subject('demo', css('@media (min-width: 768px) { .demo__inner { display: grid; column-gap: var(--so-grid-gutter); } } .demo__grid { display: grid; }'), parts))
    ).toEqual(["container declares gap on a container whose column gap is the site grid's gutter: offer rowGap there."]);
    expect(
      styleControlProblems(subject('demo', css('.demo__inner { display: grid; gap: var(--so-grid-gutter); } .demo__grid { display: grid; }'), { ...parts, container: { styleControls: ['columnGap'] } }))
    ).toEqual(["container declares columnGap on a container whose column gap is the site grid's gutter: offer rowGap there."]);
    expect(
      styleControlProblems(subject('demo', css('.demo__inner { display: grid; column-gap: var(--so-grid-gutter); } .demo__grid { display: grid; }'), { ...parts, container: { styleControls: ['rowGap'] } }))
    ).toEqual([]);
    expect(styleControlProblems(subject('demo', css('.demo__inner { display: flex; } .demo__grid { display: grid; } .demo__card { margin: 0 -1px -1px 0; }'), parts))).toEqual([
      'grid declares gap, and its items (.demo__card) are joined by negative-margin hairlines a gap would pull apart.'
    ]);
    // A subgrid item's own row gap does not keep the grid's from opening between the rows it spans.
    expect(styleControlProblems(subject('demo', css('.demo__inner { display: flex; } .demo__grid { display: grid; } .demo__card { grid-template-rows: subgrid; row-gap: 0; }'), parts))).toEqual([
      'grid declares gap, and its items (.demo__card) lay their rows on its own, so a row gap would open inside each: offer columnGap there.'
    ]);
    expect(
      styleControlProblems(subject('demo', css('.demo__inner { display: flex; } .demo__grid { display: grid; } .demo__card { grid-template-rows: subgrid; }'), { ...parts, grid: { styleControls: ['columnGap'] } }))
    ).toEqual([]);
  });

  it('wants a variable named for its meaning, its custom property set to its default on its part’s own class, and read', () => {
    const css = (rules: string) => `${markup}\n<style>${rules}</style>`;
    const variable = { css: '--demo-split', kind: 'number', default: 5, min: 3, max: 9, step: 1 };
    const parts = { root: {}, container: { variables: { copyShare: variable } } };
    expect(styleControlProblems(subject('demo', css('.demo__inner { --demo-split: 5; } .demo__copy { grid-column: 1 / calc(var(--demo-split) + 1); }'), parts))).toEqual([]);
    expect(styleControlProblems(subject('demo', css('.demo__copy { grid-column: 1 / calc(var(--demo-split) + 1); }'), parts))).toEqual([
      'container declares copyShare, and .demo__inner does not set --demo-split to its default.'
    ]);
    expect(styleControlProblems(subject('demo', css('.demo__inner { --demo-split: 6; } .demo__copy { grid-column: span var(--demo-split); }'), parts))).toEqual([
      'container declares copyShare with the default 5, and .demo__inner sets --demo-split to 6.'
    ]);
    expect(styleControlProblems(subject('demo', css('.demo__inner { --demo-split: 5; }'), parts))).toEqual(['container declares copyShare, and the stylesheet never reads --demo-split.']);
    // A read of another name that starts the same is no read of it.
    expect(styleControlProblems(subject('demo', css('.demo__inner { --demo-split: 5; } .demo__copy { order: var(--demo-split-line); }'), parts))).toEqual([
      'container declares copyShare, and the stylesheet never reads --demo-split.'
    ]);
    // The default is the base rule's last word, never one set only at a size.
    expect(styleControlProblems(subject('demo', css('.demo__inner { --demo-split: 5; --demo-split: 6; } .demo__copy { order: var(--demo-split); }'), parts))).toEqual([
      'container declares copyShare with the default 5, and .demo__inner sets --demo-split to 6.'
    ]);
    expect(styleControlProblems(subject('demo', css('@media (min-width: 1024px) { .demo__inner { --demo-split: 5; } } .demo__copy { order: var(--demo-split); }'), parts))).toEqual([
      'container declares copyShare, and .demo__inner does not set --demo-split to its default.'
    ]);
    // The handle and the Inspector share a single starting value, including when a variant is selected.
    for (const rule of [
      '.demo__inner:where(.demo--compact *) { --demo-split: 3; }',
      '@media (min-width: 1024px) { .demo__inner { --demo-split: 7; } }'
    ])
      expect(styleControlProblems(subject('demo', css(`.demo__inner { --demo-split: 5; } ${rule} .demo__copy { order: var(--demo-split); }`), parts))).toEqual([
        'container declares copyShare with the default 5, but a second rule changes --demo-split. Set the other value on the placement.'
      ]);
    // A default CSS can use as a number, never one JavaScript alone reads as one.
    expect(styleControlProblems(subject('demo', css('.demo__inner { --demo-split: 0x5; } .demo__copy { order: var(--demo-split); }'), parts))).toEqual([
      'container declares copyShare with the default 5, and .demo__inner sets --demo-split to 0x5.'
    ]);
    const ok = '.demo__inner { --demo-split: 5; } .demo__copy { order: var(--demo-split); }';
    expect(styleControlProblems(subject('demo', css(ok), { ...parts, gone: { variables: { goneShare: { css: '--demo-gone', kind: 'number', default: 1 } } } }))).toEqual([
      'gone declares goneShare, and has no element of its own with a class to set --demo-gone on.',
      'gone declares goneShare, and the stylesheet never reads --demo-gone.'
    ]);
    // An ID is a name for its meaning, and maps to a custom property of the component's own; each once.
    expect(styleControlProblems(subject('demo', css(ok), { ...parts, container: { variables: { '--demo-split': variable } } }))).toEqual([
      'container declares the variable --demo-split: an ID is a lower-camel-case name for its meaning.'
    ]);
    for (const bad of [undefined, 'demo-split', '--so-demo'])
      expect(styleControlProblems(subject('demo', css(ok), { ...parts, container: { variables: { copyShare: { ...variable, css: bad } } } })), String(bad)).toEqual([
        "container declares copyShare, which maps to no custom property of the component's own (css)."
      ]);
    expect(styleControlProblems(subject('demo', css(ok), { ...parts, grid: { variables: { copyShare: variable } } }))).toEqual(
      expect.arrayContaining(['Two parts declare the variable copyShare.', 'Two variables map to --demo-split.'])
    );
  });

  it('wants a shape alone on a picture, never a height over it', () => {
    const parts = { root: {}, figure: { styleControls: ['height', 'aspectRatio'] } };
    expect(styleControlProblems(subject('demo', markup, parts))).toEqual(['figure declares height and aspectRatio: its bottom edge would set a height over its shape.']);
    for (const ok of [['aspectRatio'], ['width', 'aspectRatio'], ['height']]) expect(styleControlProblems(subject('demo', markup, { root: {}, figure: { styleControls: ok } })), ok.join()).toEqual([]);
  });

  it('wants a split’s parts inside the part with its variable, with no span of their own', () => {
    const css = `${markup}\n<style>.demo__inner { --demo-split: 5; display: grid; } .demo__copy { grid-column: 1 / calc(var(--demo-split) + 1); }</style>`;
    const parts = { root: {}, container: { variables: { copyShare: { css: '--demo-split', kind: 'number', default: 5 } } }, content: {}, figure: {}, grid: {} };
    const split = (between: [string, string], part = 'container', sizing: string | null = 'tracks') => [
      { kind: 'split', label: 'Copy and picture', part, variable: 'copyShare', between, of: 12, sizing: sizing ?? undefined }
    ];
    expect(styleControlProblems(subject('demo', css, parts, split(['content', 'figure'])))).toEqual([]);
    expect(styleControlProblems(subject('demo', css, parts, split(['content', 'grid'])))).toEqual(['The split "Copy and picture" names grid, whose nearest part around it is root, not container.']);
    expect(styleControlProblems(subject('demo', css, { ...parts, figure: { styleControls: ['columnSpan'] } }, split(['content', 'figure'])))).toEqual([
      'The split "Copy and picture" names figure, which declares columnSpan of its own.'
    ]);
    expect(styleControlProblems(subject('demo', css, { ...parts, content: { styleControls: ['gap', 'columnStart'] } }, split(['content', 'figure'])))).toEqual([
      'content declares gap, and .demo__copy is never laid out as flex or grid.',
      'The split "Copy and picture" names content, which declares columnStart of its own.'
    ]);
    // Each side fills its share, since the canvas places the divider from their edges.
    for (const width of ['width', 'minWidth', 'maxWidth'])
      expect(styleControlProblems(subject('demo', css, { ...parts, figure: { styleControls: [width, 'aspectRatio'] } }, split(['content', 'figure']))), width).toEqual([
        `The split "Copy and picture" names figure, which declares ${width}: a side fills its share, and a width goes on what it holds.`
      ]);
    expect(styleControlProblems(subject('demo', css, { ...parts, aside: {} }, split(['content', 'aside'])))).toEqual(['The split "Copy and picture" names aside, which the markup never shows.']);
    // It says how it sizes its parts, and the part's layout can: tracks on a grid, space on flex or grid.
    expect(styleControlProblems(subject('demo', css, parts, split(['content', 'figure'], 'container', 'space')))).toEqual([]);
    expect(styleControlProblems(subject('demo', css, parts, split(['content', 'figure'], 'container', null)))).toEqual([
      'The split "Copy and picture" says nothing of how it sizes its parts: sizing is "tracks" or "space".'
    ]);
    // Only the screen counts: a grid laid out for print alone is none.
    const printed = css.replace('display: grid;', '').replace('</style>', '@media print { .demo__inner { display: grid; } }</style>');
    expect(styleControlProblems(subject('demo', printed, parts, split(['content', 'figure'])))).toEqual([
      'The split "Copy and picture" sizes its parts on tracks, and container is never laid out as a grid.'
    ]);
    const flex = css.replace('display: grid', 'display: flex');
    expect(styleControlProblems(subject('demo', flex, parts, split(['content', 'figure'])))).toEqual([
      'The split "Copy and picture" sizes its parts on tracks, and container is never laid out as a grid.'
    ]);
    expect(styleControlProblems(subject('demo', flex, parts, split(['content', 'figure'], 'container', 'space')))).toEqual([]);
    expect(styleControlProblems(subject('demo', css.replace('display: grid', 'display: block'), parts, split(['content', 'figure'], 'container', 'space')))).toEqual([
      'The split "Copy and picture" shares out the space, and container is never laid out as flex or grid.'
    ]);
    const tracks = css.replace('display: grid;', 'display: grid; grid-template-columns: repeat(12, 1fr); --span: round(var(--demo-split), 1);');
    expect(styleControlProblems(subject('demo', tracks, parts, split(['content', 'figure'], 'container', 'space')))).toEqual([
      'The split "Copy and picture" rounds copyShare to grid columns: use tracks sizing.'
    ]);
    expect(styleControlProblems(subject('demo', tracks, parts, split(['content', 'figure'])))).toEqual([]);
    // The split owns the gap across it.
    for (const gap of ['gap', 'columnGap'])
      expect(styleControlProblems(subject('demo', css, { ...parts, container: { ...parts.container, styleControls: [gap] } }, split(['content', 'figure']))), gap).toEqual([
        `The split "Copy and picture" is on container, which declares ${gap}: the split owns the gap across it, so offer rowGap.`
      ]);
    expect(styleControlProblems(subject('demo', css, { ...parts, container: { ...parts.container, styleControls: ['rowGap'] } }, split(['content', 'figure'])))).toEqual([]);
    // Only a split is held to this.
    expect(styleControlProblems(subject('demo', css, parts, [{ ...split(['content', 'grid'])[0], kind: 'edge' }]))).toEqual([]);
    expect(styleControlProblems(subject('demo', css, parts, split(['content', 'figure'], 'root')))).toEqual([
      'The split "Copy and picture" names content, whose nearest part around it is container, not root.',
      'The split "Copy and picture" names figure, whose nearest part around it is container, not root.',
      'The split "Copy and picture" binds copyShare, which root does not declare.',
      'The split "Copy and picture" sizes its parts on tracks, and root is never laid out as a grid.'
    ]);
  });
});
