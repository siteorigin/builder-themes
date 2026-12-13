<script>
	/**
	 * Page list, plain: an eyebrow, a heading and supporting copy, then a card for each page of this site the author
	 * chose, in their order: its picture, its title as the link and its description. The Builder fills each card from its
	 * page unless the card has its own. Its options (tone, three or two columns) are modifier classes for the theme to
	 * design. It keeps the contract and carries no design: redesign it in the theme's own language.
	 *
	 * A card shows once it links somewhere and has a title. Once the cards name two categories or more, a row of filter
	 * buttons above them shows one category at a time: the cards of the others stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script.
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
		{#if cards.length > 0}
			<ul class={['page-list__cards', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={['page-list__card', so_o?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							{#if has(item.image)}
								<SoImage image={item.image} sizes="auto, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.description)}<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's page index: ruled rows of links rather than cards. Each page is a hairline, its title with an arrow at the
	 * end edge, the description under it and, when the page has a picture, a squared 3:2 frame above. The whole row is
	 * the link.
	 */
	:where(.page-list--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.page-list--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.page-list--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --page-list-rule: color-mix(in srgb, currentColor 24%, transparent); --page-list-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.page-list { align-content: center; padding-block: var(--so-space-section); }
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
	.page-list__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--page-list-quiet, var(--so-color-muted));
	}

	.page-list__filter { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	:where(.page-list__filter) :global(.so-filter__pill) { border-radius: var(--so-radius-sm); }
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
	:where(.page-list__card) :global(.page-list__image) { width: 100%; aspect-ratio: 3 / 2; margin-block-end: var(--so-space-xs); object-fit: cover; border-radius: var(--so-radius-md); }
	:where(.page-list__card) :global(a.page-list__title) {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-decoration: none;
		color: inherit;
	}
	/* The title's link covers the whole row. */
	:where(.page-list__card) :global(a.page-list__title)::before { content: ''; position: absolute; inset: 0; }
	:where(.page-list__card) :global(a.page-list__title)::after {
		content: '\2192';
		content: '\2192' / '';
		flex: none;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(:dir(rtl) .page-list__card) :global(a.page-list__title)::after { transform: scaleX(-1); }
	.page-list__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--page-list-quiet, var(--so-color-muted));
		max-width: 34em;
		margin-block-start: calc(-1 * var(--so-space-xs));
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.page-list__card) :global(a.page-list__title) { transition: color 150ms ease; }
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(a.page-list__title) { color: var(--so-surface-ink, var(--so-color-brand)); }
	}
	@media (min-width: 768px) {
		.page-list__cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (min-width: 1024px) {
		:where(.page-list--layout-default) .page-list__cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media (forced-colors: active) { .page-list__eyebrow::before, .page-list__card::before { background: Highlight; } }
</style>
