<script>
	/**
	 * Page list: ruled index rows linking to pages of this site, in the order the author chose. A heavy rule opens the list; each row
	 * is its count, its title in display type, its description, a picture when requested and an arrow, and the whole row
	 * follows the title's link. The Builder fills each row's title, description and picture from its page unless the row has its own.
	 * Rows that name a category get a row of pills above them that shows one category at a time. A list with no rows leaves
	 * the published page (its heading would introduce nothing) and stays in the editor's Edit view to be filled.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Selected work',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showFilters = true,
		showDescriptions = true,
		showPictures = true,
		phoneImages = false,
		so_editing = false,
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A card shows once it links somewhere and has a title. The grid repeats every item and skips the rest, so each
	// card takes its own item's class.
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter: its pills show once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(showFilters && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards.length : cards.filter((item) => filterKey(item.group) === active).length);
	// Back and Forward bring the category back as the visitor left it in that history entry (search-history.js keeps it
	// from the layout), so a visitor comparing pages goes on from where they were; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	// The pills wait for the page's script, so a click before it runs is never lost.
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, cards.length === 0 && 'page-list--empty', so_editing && 'page-list--editing', phoneImages && 'page-list--phone-images', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['page-list__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if cards.length > 0}
			{#if filtering}
				<div class="so-filter page-list__filter" role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['page-list__grid', so_o?.grid]} role="list">
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						{@const picture = showPictures && has(item.image)}
						{@const description = showDescriptions && has(item.description)}
						<li class={['page-list__item', active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							<div class={['page-list__card', description && 'page-list__card--copy', so_o?.card]}>
								{#if picture}
									<SoImage image={item.image} sizes={variant_layout === 'two-columns' ? '(min-width: 960px) 50vw, 100vw' : '(min-width: 768px) 128px, 100vw'} class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								{/if}
								<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', 'so-stretched-link', so_o?.cardTitle]}><span class="page-list__name">{item.title}</span></SoLink>
								{#if description}<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.page-list {
		container: page-index / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.page-list__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.page-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.page-list__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.page-list__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in from the far edge. */
	@container page-index (min-width: 54rem) {
		.page-list__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-xs);
		}
		.page-list__eyebrow,
		.page-list__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.page-list__heading {
			max-width: none;
		}
		.page-list__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-sm);
		}
	}

	.page-list__filter {
		margin: 0;
	}
	:where(.page-list__filter) .so-filter__pill {
		max-inline-size: 100%;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		overflow-wrap: anywhere;
	}
	/* All pages are shown together in print. */
	@media print {
		.page-list__filter {
			display: none;
		}
	}

	/* An index: a heavy rule opens it and a hairline closes each row. A row is its count in the label face, its title in display type,
	   its description, a small picture when it has one and an arrow, and the whole row follows the title's link. */
	.page-list__grid {
		display: flex;
		flex-direction: column;
		counter-reset: page-list;
		list-style: none;
		margin: 0;
		padding: 0;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.page-list__item {
		counter-increment: page-list;
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.page-list__card {
		position: relative;
		display: grid;
		min-inline-size: 0;
		grid-template-columns: 2rem minmax(0, 1fr) 1.5rem;
		grid-template-areas:
			'idx title arrow'
			'. text text'
			'. img img';
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
	}
	.page-list__card::before {
		content: counter(page-list, decimal-leading-zero) / '';
		direction: ltr;
		justify-self: start;
		grid-area: idx;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__card::before {
		color: var(--so-color-accent);
	}
	.page-list__card::after {
		content: '\2192' / '';
		grid-area: arrow;
		justify-self: end;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-h3-size);
		line-height: 1;
	}
	:where(:global([dir='rtl']) .page-list__card)::after {
		scale: -1 1;
	}
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
		grid-area: title;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		align-content: center;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h2-size) * 0.72);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.page-list__text {
		grid-area: text;
		margin: 0;
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* A small plate at the end of the row. By default a phone shows only the words. */
	:where(.page-list__card) :global(.page-list__image) {
		display: none;
		max-width: 100%;
		grid-area: img;
		width: 8rem;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	/* The phone can also show the work. It takes the measure of the description. */
	:where(.page-list--phone-images .page-list__card) :global(.page-list__image) {
		display: block;
		width: 100%;
	}

	@container page-index (min-width: 41rem) {
		.page-list__card {
			grid-template-columns: 3rem minmax(0, 6fr) minmax(0, 5fr) auto 2rem;
			grid-template-areas: 'idx title text img arrow';
			column-gap: var(--so-space-lg);
			align-items: center;
			padding-block: var(--so-space-xl);
		}
		.page-list__card:where(:not(.page-list__card--copy)) {
			grid-template-columns: 3rem minmax(0, 1fr) auto 2rem;
			grid-template-areas: 'idx title img arrow';
		}
		:where(.page-list__card) :global(.page-list__image) {
			display: block;
			width: 8rem;
		}
	}
	@container page-index (max-width: 20rem) {
		.page-list__card {
			grid-template-columns: auto minmax(0, 1fr) 1.25rem;
			column-gap: var(--so-space-sm);
		}
	}
	/* More room for the title in a long directory, even with descriptions switched on. */
	:where(.page-list--layout-compact) .page-list__card {
		padding-block: var(--so-space-sm);
	}
	:where(.page-list--layout-compact .page-list__card) :global(.page-list__title) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	:where(.page-list--layout-compact .page-list__card) :global(.page-list__image) {
		width: 5rem;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		/* Move the lettering only. A transform on the anchor would shrink its absolute target to the title. */
		.page-list__name,
		.page-list__card::after {
			transition: translate 200ms cubic-bezier(0.2, 0, 0, 1);
		}
		.page-list__name {
			display: block;
		}
		:where(.page-list__card:hover) .page-list__name,
		.page-list__card:where(:hover)::after {
			translate: var(--so-space-xs) 0;
		}
		:where(:global([dir='rtl']) .page-list__card:hover) .page-list__name,
		.page-list__card:where(:global([dir='rtl'] *):hover)::after {
			translate: calc(-1 * var(--so-space-xs)) 0;
		}
	}

	/* The two-column layout sets two rows side by side, each stacked: its count and arrow over its title and text. */
	@container page-index (min-width: 54rem) {
		:where(.page-list--layout-two-columns) .page-list__grid {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.page-list--layout-two-columns) .page-list__card {
			grid-template-columns: 2.75rem minmax(0, 1fr) auto 1.5rem;
			grid-template-areas:
				'idx title title arrow'
				'. text text text'
				'. img img img';
			row-gap: var(--so-space-xs);
			align-items: baseline;
		}
		:where(.page-list--layout-two-columns) .page-list__item:where(:only-child) {
			grid-column: 1 / -1;
			max-width: var(--so-container-reading);
		}
		:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__image) {
			margin-block-start: var(--so-space-sm);
			width: 100%;
		}
	}

	/* The whole row is the target, including the number, picture and arrow. */
	:where(.page-list:not(.page-list--editing) .page-list__card) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.page-list:not(.page-list--editing) .page-list__card) :global(.page-list__title:where(:focus-visible)) {
		outline: none;
	}
	:where(.page-list__card) :global(.page-list__title:where(:focus-visible))::after {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	/* No rows: nothing at all outside Edit, where the heading stays for the author. Important, since a placement's own
	   layout would otherwise bring the section back. */
	:global(:where(html:not([data-so-editing]))) .page-list--empty {
		display: none !important;
	}
</style>
