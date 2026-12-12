<script>
	/**
	 * Page list: ruled index rows linking to pages of this site, in the order the author chose. A heavy rule opens the list; each row
	 * is its mono count, its title in display type, its description, a small picture from tablet up and an arrow, and the whole row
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
	const filtering = $derived(categories.length > 1);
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

<section class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, cards.length === 0 && 'page-list--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['page-list__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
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
			<ul class={['page-list__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={['page-list__item', active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							<div class={['page-list__card', so_o?.card]}>
								{#if has(item.image)}
									<SoImage image={item.image} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								{/if}
								<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>
								{#if has(item.description)}<p class={['page-list__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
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
	/* The marker: a square in the brand colour and a mono label. */
	.page-list__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.page-list__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow::before {
		background: var(--so-color-accent);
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
		overflow-wrap: break-word;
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
	@media (min-width: 1024px) {
		.page-list__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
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

	/* The pills say nothing the rows do not, so print leaves them out. */
	@media print {
		.page-list__filter {
			display: none;
		}
	}

	/* An index: a heavy rule opens it and a hairline closes each row. A row is its count in mono, its title in display type,
	   its description, a small picture when it has one and an arrow, and the whole row follows the title's link. */
	.page-list__grid {
		display: flex;
		flex-direction: column;
		counter-reset: page-list;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.page-list__item {
		counter-increment: page-list;
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr) 1.5rem;
		grid-template-areas:
			'idx title arrow'
			'. text text';
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
	}
	.page-list__card::before {
		content: counter(page-list, decimal-leading-zero);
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
		content: '\2192';
		grid-area: arrow;
		justify-self: end;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-h3-size);
		line-height: 1;
	}
	:where(.page-list__card:dir(rtl))::after {
		scale: -1 1;
	}
	:where(.page-list__card) :global(.page-list__title) {
		grid-area: title;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h2-size) * 0.72);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.page-list__text {
		grid-area: text;
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* A picture is a small plate at the row's end from tablet up; a phone keeps the row to its words. */
	:where(.page-list__card) :global(.page-list__image) {
		display: none;
		grid-area: img;
		width: 8rem;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	@media (min-width: 768px) {
		.page-list__card {
			grid-template-columns: 3.5rem minmax(0, 6fr) minmax(0, 5fr) auto 2rem;
			grid-template-areas: 'idx title text img arrow';
			align-items: start;
			column-gap: var(--so-space-lg);
			padding-block: var(--so-space-xl);
		}
		.page-list__card::before {
			padding-block-start: 0.8em;
		}
		.page-list__card::after {
			padding-block-start: 0.3em;
		}
		.page-list__text {
			padding-block-start: 0.5em;
		}
		:where(.page-list__card) :global(.page-list__image) {
			display: block;
		}
		@media (hover: hover) and (prefers-reduced-motion: no-preference) {
			:where(.page-list__card) :global(.page-list__title) {
				transition: translate 200ms cubic-bezier(0.2, 0, 0, 1);
			}
			.page-list__card::after {
				transition: translate 200ms cubic-bezier(0.2, 0, 0, 1);
			}
			:where(.page-list__card:hover) :global(.page-list__title) {
				translate: var(--so-space-xs) 0;
			}
			.page-list__card:where(:hover)::after {
				translate: var(--so-space-xs) 0;
			}
		}
	}

	/* The two-column layout sets two rows side by side, each stacked: its count and arrow over its title and text. */
	@media (min-width: 1024px) {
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
		:where(.page-list--layout-two-columns) .page-list__card::before {
			padding-block-start: 0;
		}
		:where(.page-list--layout-two-columns) .page-list__card::after {
			padding-block-start: 0;
		}
		:where(.page-list--layout-two-columns) .page-list__text {
			padding-block-start: 0;
		}
		:where(.page-list--layout-two-columns .page-list__card) :global(.page-list__image) {
			margin-block-start: var(--so-space-sm);
			width: 100%;
		}
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.page-list__card) :global(a.page-list__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
	/* The whole row follows its title's link: wherever a finger can tap, and under a mouse too. */
	:where(.page-list__card) :global(a.page-list__title:where(.so-stretched-link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	/* No rows: nothing at all outside Edit, where the heading stays for the author. Important, since a placement's own
	   layout would otherwise bring the section back. */
	:global(:where(html:not([data-so-editing]))) .page-list--empty {
		display: none !important;
	}
</style>
