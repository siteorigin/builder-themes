<script>
	/** A ruled page directory. Page teasers follow the linked page until the author supplies an override. */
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
		showFilters = true,
		showCategories = false,
		so_editing,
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
	const cards = $derived((items ?? []).filter((item) => has(item.pageLink?.href) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(showFilters && categories.length > 1);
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

{#if cards.length || so_editing}
<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]}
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
		{#if filtering}
			<div class={['page-list__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
				<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
				{#each categories as category (category.key)}
					<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
				{/each}
				<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
			</div>
		{/if}
		{#if cards.length || has(items)}
			<ul class={['page-list__cards', so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if cards.includes(item) || so_editing}
						<li class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							{#if has(item.image)}
								<div class="page-list__frame">
									<SoImage image={item.image} sizes="auto, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{/if}
							<div class="page-list__copy">
								{#if showCategories && has(item.group)}
									<p class="page-list__group">{item.group}</p>
								{/if}
								{#if has(item.title)}
									<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
								{/if}
								{#if has(item.description)}
									<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* A short keyline at the start of each rule marks a new listing. */
	:where(.page-list--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.page-list--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.page-list--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --page-list-rule: color-mix(in srgb, currentColor 24%, transparent); --page-list-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.page-list { container-type: inline-size; align-content: center; padding-block: var(--so-space-section); }
	.page-list__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.page-list__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.page-list__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.page-list__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.page-list__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.page-list__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.page-list__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--page-list-quiet, var(--so-color-muted));
	}

	.page-list__filter { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); margin-block-end: 0; }
	:where(:global(html:not(.so-js))) .page-list__filter { display: none; }
	:where(.page-list__filter) :global(.so-filter__pill) { border-radius: var(--so-radius-sm); max-inline-size: 100%; min-block-size: 44px; text-align: start; }
	.page-list__cards { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: var(--so-space-xl); margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--page-list-rule, var(--so-color-border)); }
	.page-list__card {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px solid var(--page-list-rule, var(--so-color-border));
	}
	.page-list__card::before { content: ''; position: absolute; inset-block-start: -1px; inset-inline-start: 0; width: 2.5rem; height: 3px; background: var(--so-surface-ink, var(--so-color-brand)); }
	.page-list__frame { overflow: hidden; border-radius: var(--so-radius-md); }
	.page-list__copy { display: grid; align-content: start; min-width: 0; }
	.page-list__group {
		color: var(--so-surface-ink, var(--so-color-brand));
		font: var(--so-text-eyebrow-weight) var(--so-text-eyebrow-size) / var(--so-text-eyebrow-line-height) var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.page-list__frame) :global(.page-list__image) { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
	:where(.page-list__card) :global(a.page-list__title) {
		display: block;
		align-content: center;
		padding-block: var(--so-space-2xs);
		/* The arrow's room: its gap and its glyph. */
		padding-inline-end: calc(var(--so-space-sm) + 1em);
		/* No narrower than its longest word and the arrow's room, so a word too long for the column carries the arrow past
		   it, as the flex row did, rather than running under it. */
		min-inline-size: min-content;
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-decoration: none;
		text-underline-offset: 0.14em;
		color: inherit;
	}
	/* The title's link covers the whole row. */
	:where(.page-list__card) :global(a.page-list__title)::after { content: ''; position: absolute; inset: 0; z-index: 1; }
	/* Floated to the row's end, out of the words' flow, so the hover underline stays on the words. It comes first, so it
	   sits at the first line's end; its margins cancel its width, so it is drawn in the room the title keeps at its end
	   and the words' lines keep their whole measure. */
	:where(.page-list__card) :global(a.page-list__title)::before {
		content: '\2192';
		content: '\2192' / '';
		float: inline-end;
		inline-size: 1em;
		margin-inline: var(--so-space-sm) calc(-1em - var(--so-space-sm));
		text-align: end;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(:dir(rtl) .page-list__card) :global(a.page-list__title)::before { content: '\2190'; content: '\2190' / ''; }
	.page-list__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--page-list-quiet, var(--so-color-muted));
		max-width: 34em;
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.page-list__card) :global(a.page-list__title) { transition: color 150ms ease; }
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(a.page-list__title) { color: var(--so-surface-ink, var(--so-color-brand)); text-decoration: underline; }
	}
	@container (min-width: 36rem) {
		:where(.page-list--layout-directory, .page-list__cards:has(> :only-child)) .page-list__card:where(:has(.page-list__frame)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
			gap: var(--so-space-lg);
			align-items: center;
		}
	}
	@container (min-width: 44rem) {
		:where(.page-list:not(.page-list--layout-directory)) .page-list__cards:where(:has(> :nth-child(2))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container (min-width: 62rem) {
		:where(.page-list--layout-default) .page-list__cards:where(:has(> :nth-child(3))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media print {
		.page-list__filter { display: none; }
		.page-list__card { break-inside: avoid; }
	}
	@media (forced-colors: active) { .page-list__eyebrow::before, .page-list__card::before { background: Highlight; } }
</style>
