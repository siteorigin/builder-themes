<script>
	/**
	 * Page list: a directory of this site's pages as ruled rows. The strong move is the row: the title as a headline, one
	 * short line of description in the reading serif and a trailing arrow, the whole row the link, hung on 1px rules in one
	 * column (beside the heading from desktop up) or two. A page's picture, when it has one, is a small 3:2 thumbnail at the
	 * start of its row; a page without one is as complete. The Builder fills each row from its page unless the row has its
	 * own.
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
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showDescriptions = true,
		imageShape = 'landscape',
		showNumbers = false,
		showFilters = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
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
	// One level below the section's heading, or the heading's own level when none is shown, so the outline skips none.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const listed = (item) => has(item.pageLink) && has(item.title);
	const cards = $derived(items.filter(listed));
	// Once any row has a picture, every row keeps its place for one, so the titles line up.
	const thumbs = $derived(imageShape !== 'none' && cards.some((item) => has(item.image)));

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

{#if hasIntro || cards.length || so_editing}
	<section
		class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, `page-list--shape-${imageShape}`, hasIntro && cards.length && 'page-list--headed', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['page-list__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['page-list__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if cards.length}
				<div class={['page-list__body', so_o?.body]}>
					{#if filtering}
						<div class="page-list__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
							<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
							{#each categories as category (category.key)}
								<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
							{/each}
							<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
						</div>
					{/if}
					<ul role="list" class={['page-list__cards', shown === 1 && 'page-list__cards--single', thumbs && 'page-list__cards--thumbs', so_o?.grid]}>
						{#each items as item (item.id)}
							{#if listed(item)}
								{@const pictured = thumbs && has(item.image)}
								<li class={['page-list__card', pictured && 'page-list__card--pictured', so_o?.card, so_oi?.[item.id]?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
									{#if pictured}
										<div class="page-list__frame">
											<SoImage image={item.image} sizes="9rem" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
										</div>
									{/if}
									<div class={['page-list__copy', so_o?.cardCopy, so_oi?.[item.id]?.cardCopy]}>
										{#if showNumbers}
											<span class="page-list__number" aria-hidden="true">{String(cards.indexOf(item) + 1).padStart(2, '0')}</span>
										{/if}
										<svelte:element this={itemHeading} class="page-list__headline">
											<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
										</svelte:element>
										{#if showDescriptions && has(item.description)}<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
									</div>
									<span class="page-list__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/*
	 * The section is the container its layout answers to. Each tone sets its ground and the three colours the rest
	 * reads: the rule, the muted text and the arrow.
	 */
	.page-list {
		overflow-wrap: anywhere;
		align-content: center;
		container: pages / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.page-list--tone-default, .page-list--tone-muted) {
		color: var(--so-color-text);
		--pages-rule: var(--so-color-border);
		--pages-muted: var(--so-color-muted);
		--pages-kicker: var(--so-color-brand);
	}
	:where(.page-list--tone-default) {
		background-color: var(--so-color-background);
	}
	:where(.page-list--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	:where(.page-list--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--pages-rule: color-mix(in srgb, currentColor 26%, transparent);
		--pages-muted: var(--so-color-on-inverse);
		--pages-kicker: var(--so-color-on-inverse);
	}

	.page-list__inner {
		--pages-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The head: a strong rule, then the kicker, the heading and the deck. */
	.page-list__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		align-content: start;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--pages-kicker);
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
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--pages-muted);
	}

	.page-list__body {
		min-width: 0;
	}
	.page-list__filter {
		margin-block-end: var(--so-space-md);
	}

	/* The rows: one ruled run, its closing rule the last row's. */
	.page-list__cards {
		--pages-thumbnail-scale: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		border-block-end: 1px solid var(--pages-rule);
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--pages-rule);
	}
	.page-list__card:where(.page-list__cards--thumbs .page-list__card) {
		grid-template-columns: min(24%, calc(5.5rem * var(--pages-thumbnail-scale) / 100)) minmax(0, 1fr) auto;
	}
	.page-list__copy:where(.page-list__cards--thumbs .page-list__card:not(.page-list__card--pictured) .page-list__copy) {
		grid-column: 2;
	}
	.page-list__copy {
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	:where(.page-list__card) :global(.page-list__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.page-list__headline {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
		color: inherit;
		text-decoration: none;
		text-wrap: balance;
	}
	/* The whole row is the target, so the keyboard's ring goes round the row. */
	:where(.page-list__card) :global(.page-list__title:where(:focus-visible)) {
		outline: none;
	}
	.page-list__card:where(:has(:global(.page-list__title:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	/* The title's link covers the row, so the row is the target. */
	:where(.page-list__card) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.page-list__text {
		max-width: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--pages-muted);
	}
	.page-list__arrow {
		display: inline-flex;
		color: var(--pages-muted);
	}
	.page-list__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__title) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.18em;
		}
		.page-list__arrow:where(.page-list__card:hover .page-list__arrow) {
			color: var(--pages-kicker);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.page-list__arrow {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/* From tablet up, the two-column layout; from desktop, the heading hung beside a one-column list. */
	@container pages (min-width: 40rem) {
		.page-list__cards:where(.page-list--layout-two-columns .page-list__cards:not(.page-list__cards--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.page-list__card:where(.page-list__cards--thumbs .page-list__card) {
			grid-template-columns: min(25%, calc(7rem * var(--pages-thumbnail-scale) / 100)) minmax(0, 1fr) auto;
		}
	}
	/*
	 * The section grid every headed band shares: the site's columns and gutter, the heading in the rail (a quarter of the
	 * columns) and the filter and the list from the next column line, the seam the story lists, text, questions,
	 * schedules and forms start on too.
	 */
	@container pages (min-width: 56rem) {
		.page-list__inner:where(.page-list--headed.page-list--layout-default .page-list__inner) {
			--pages-columns: max(2, var(--so-grid-columns));
			--pages-rail: round(max(1, min(var(--pages-columns) - 1, var(--pages-columns) * var(--pages-split) / 12)), 1);
			grid-template-columns: repeat(var(--pages-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.page-list--headed.page-list--layout-default) .page-list__intro {
			grid-column: 1 / span var(--pages-rail);
		}
		:where(.page-list--headed.page-list--layout-default .page-list__inner) > :not(.page-list__intro) {
			grid-column: calc(var(--pages-rail) + 1) / -1;
		}
	}

	.page-list__frame {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.page-list--shape-square) :global(.page-list__image) {
		aspect-ratio: 1;
	}
	:where(.page-list--shape-book) :global(.page-list__image) {
		aspect-ratio: 2 / 3;
		object-fit: contain;
	}
	:where(.page-list--shape-original) :global(.page-list__image) {
		aspect-ratio: auto;
	}
	.page-list__number {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--pages-kicker);
	}
	:where(.page-list__filter) .so-filter__pill {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.page-list__filter) .so-filter__pill:where([aria-pressed='true']) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (scripting: none), print {
		.page-list__filter {
			display: none;
		}
	}
	@container pages (width < 30rem) {
		.page-list__card {
			column-gap: var(--so-space-sm);
		}
	}
</style>
