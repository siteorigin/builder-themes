<script>
	/**
	 * Page list: a ruled panel of linked pages, in the author's order. Each row is one link (title, summary, an arrow,
	 * and a small picture when the page has one; rows without a picture stay typographic). The Builder fills each row
	 * from its page unless the row has its own. The "default" layout is one column of rows, "two-columns" splits the
	 * panel into two with a hairline between.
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
		heading = 'Find what you need',
		headingLevel = 'h2',
		lead = 'Each link goes to a page on this site, with a short summary of what is there.',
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
						<li class={['page-list__card', has(item.image) && 'page-list__card--picture', so_o?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							{#if has(item.image)}
								<SoImage image={item.image} sizes="auto, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.description)}<div class="page-list__summary"><p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p></div>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:where(.page-list--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.page-list) {
		--page-list-rule: var(--so-color-border);
		--page-list-panel: var(--so-color-surface);
	}
	:where(.page-list--tone-inverse) {
		--page-list-rule: color-mix(in srgb, currentColor 16%, transparent);
		--page-list-panel: color-mix(in srgb, currentColor 6%, transparent);
	}
	.page-list {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.page-list__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.page-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 40rem;
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
	}
	.page-list__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.page-list__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}
	.page-list__filter {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-block-end: calc(var(--so-space-xl) * -1 + var(--so-space-lg));
	}

	/* The ruled panel: one hairline round the list, one between rows. */
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: 1px solid var(--page-list-rule);
		border-radius: var(--so-radius-md);
		background: var(--page-list-panel);
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		align-content: center;
		align-items: start;
		min-height: 4.5rem;
		padding: var(--so-space-md);
		/* A rule under every row; the panel clips the last one, so it never doubles the panel's own edge. */
		border-block-end: 1px solid var(--page-list-rule);
		margin-block-end: -1px;
	}
	.page-list__card:where(.page-list__card--picture) {
		grid-template-columns: 5.5rem minmax(0, 1fr) auto;
	}
	/* The row's arrow, and the title's own link stretched over the whole row. */
	.page-list__card::after {
		content: '→';
		content: '→' / '';
		grid-column: -2;
		grid-row: 1 / span 2;
		align-self: center;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
	}
	.page-list__card:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.page-list__cards) :global(.page-list__title) {
		grid-column: 1;
		grid-row: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		/* The link's own box is a full 44px target; the negative margin gives the room back to the row. */
		padding-block: 0.7rem;
		margin-block: -0.7rem;
	}
	:where(.page-list__cards) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.page-list__card--picture) :global(.page-list__title) {
		grid-column: 2;
	}
	.page-list__summary {
		grid-column: 1;
		grid-row: 2;
	}
	.page-list__text {
		max-width: 38em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.page-list__card--picture) .page-list__summary {
		grid-column: 2;
	}
	:where(.page-list--tone-default, .page-list--tone-muted) .page-list__text {
		color: var(--so-color-muted);
	}
	:where(.page-list__card) :global(.page-list__image) {
		grid-column: 1;
		grid-row: 1 / span 2;
		width: 100%;
		min-height: 0;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	@media (hover: hover) {
		.page-list__card:where(:hover) {
			background: color-mix(in srgb, currentColor 5%, transparent);
		}
	}
	@media (min-width: 768px) {
		.page-list__card {
			padding: var(--so-space-lg);
		}
		.page-list__card:where(.page-list__card--picture) {
			grid-template-columns: 8rem minmax(0, 1fr) auto;
		}
		/* Two columns: the same panel, divided down the middle. */
		:where(.page-list--layout-two-columns) .page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			background-image: linear-gradient(var(--page-list-rule), var(--page-list-rule));
			background-size: 1px 100%;
			background-position: center;
			background-repeat: no-repeat;
			background-color: var(--page-list-panel);
		}
	}
</style>
