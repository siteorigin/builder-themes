<script>
	/**
	 * An index of this site's pages (areas, rooms, tours, guides): a 3:2 picture over a hairline and a caption, never a
	 * card box. Three across, two across, or as ruled rows with a numeral. A page without a picture shows quiet contour
	 * lines when its neighbours have one, and the index drops to ruled text when none has. The title is the link and the
	 * whole entry is its target.
	 *
	 * An entry shows once it links somewhere and has a title. Once the entries name two categories or more, a row of
	 * filter buttons above them shows one category at a time: the others stay in the page with `so-state-off`, which the
	 * theme hides while scripts run, and the buttons wait for the page's script.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	const anyPicture = $derived(cards.some((item) => has(item.image)));

	// The contour lines of an entry with no picture: closed rings round one low hill, drawn once from a few sines.
	const contours = Array.from({ length: 8 }, (_, k) => {
		const points = [];
		for (let i = 0; i < 60; i++) {
			const a = (i / 60) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + k * 0.5) + 0.05 * Math.sin(5 * a + k * 1.6);
			points.push(`${(210 + Math.cos(a) * (34 + k * 26) * wobble).toFixed(1)} ${(140 + Math.sin(a) * (20 + k * 16) * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	});

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards.length : cards.filter((item) => filterKey(item.group) === active).length);
	// Back and Forward bring the category back as the visitor left it in that history entry; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;

</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, !anyPicture && 'page-list--bare', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="page-list__main">
			{#if filtering}
				<div class="page-list__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			{#if cards.length > 0}
				<ul class={['page-list__cards', so_o?.grid]}>
					{#each items as item (item.id)}
						{#if has(item.pageLink) && has(item.title)}
							<li class={['page-list__card', so_o?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
								{#if has(item.image)}
									<SoImage image={item.image} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								{:else if anyPicture}
									<div class={['page-list__art', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} aria-hidden="true">
										<svg viewBox="0 0 420 280" preserveAspectRatio="xMidYMid slice" focusable="false">
											{#each contours as d}<path class="page-list__contour" {d} />{/each}
										</svg>
									</div>
								{/if}
								<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}</SoLink>
								{#if has(item.description)}<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</section>

<style>
	.page-list {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--pages-rule: var(--so-color-border);
		--pages-muted: var(--so-color-muted);
		--pages-accent: var(--so-color-brand);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
		--pages-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--pages-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--pages-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--pages-accent: var(--so-color-accent);
	}

	.page-list__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.page-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pages-accent);
	}
	.page-list__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--pages-muted);
	}
	.page-list__main {
		min-width: 0;
	}
	/* The filter: square outlined buttons, in the ground's own ink and hairline. */
	.page-list__filter {
		margin-block-end: var(--so-space-xl);
	}

	/* The index: one column on a phone, each entry a picture over a ruled caption. */
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: page;
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		counter-increment: page;
	}
	:where(.page-list__card) :global(.page-list__image),
	.page-list__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		margin-block-end: var(--so-space-sm);
	}
	.page-list__art {
		overflow: clip;
		background: color-mix(in srgb, var(--pages-rule) 45%, transparent);
		color: var(--pages-muted);
	}
	.page-list__art svg {
		width: 100%;
		height: 100%;
	}
	.page-list__contour {
		fill: none;
		stroke: color-mix(in srgb, currentColor 30%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	/* The caption: a hairline above the title, which is the link and covers the whole entry. */
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
		min-height: 44px;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--pages-rule);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-decoration: none;
	}
	:where(.page-list__card) :global(.page-list__title)::before {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.page-list__card) :global(.page-list__title)::after {
		content: '→';
		content: '→' / '';
		margin-inline-start: 0.4em;
		font-family: var(--so-text-body-family);
		font-size: 0.8em;
		color: var(--pages-accent);
	}
	:where(.page-list__card) :global(.page-list__title:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	.page-list__text {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pages-muted);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__title) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	/* No entry has a picture: the index is ruled text, the caption alone, two across from tablet. */
	:where(.page-list--bare) .page-list__cards {
		row-gap: 0;
	}
	:where(.page-list--bare) .page-list__card {
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid var(--pages-rule);
	}
	:where(.page-list--bare) :global(.page-list__title) {
		padding-block: var(--so-space-lg) 0;
		border-block-start: 0;
	}

	@media (min-width: 640px) {
		:where(.page-list--layout-default, .page-list--layout-two-columns) .page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.page-list--layout-default) .page-list__cards {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Ruled rows: a numeral, the title and its text, and a small 3:2 picture at the end. */
	:where(.page-list--layout-rows) .page-list__cards {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-start: 1px solid var(--pages-rule);
	}
	:where(.page-list--layout-rows) .page-list__card {
		grid-template-columns: 2.5rem minmax(0, 1fr);
		grid-template-areas: 'num title' '. text' '. image';
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		align-items: start;
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--pages-rule);
	}
	:where(.page-list--layout-rows) .page-list__card::before {
		content: counter(page, decimal-leading-zero);
		grid-area: num;
		padding-block-start: 0.45em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--pages-muted);
	}
	:where(.page-list--layout-rows) :global(.page-list__title) {
		grid-area: title;
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.page-list--layout-rows) .page-list__text {
		grid-area: text;
	}
	:where(.page-list--layout-rows) :global(.page-list__image),
	:where(.page-list--layout-rows) .page-list__art {
		grid-area: image;
		margin-block: var(--so-space-sm) 0;
	}
	@media (min-width: 640px) {
		:where(.page-list--layout-rows) .page-list__card {
			grid-template-columns: 2.5rem minmax(0, 1fr) minmax(6rem, 9rem);
			grid-template-areas: 'num title image' '. text image';
			grid-template-rows: auto 1fr;
		}
	}
	@media (min-width: 1024px) {
		:where(.page-list--layout-rows) .page-list__card {
			grid-template-columns: 4rem minmax(0, 1fr) minmax(12rem, 15rem);
		}
	}
</style>
