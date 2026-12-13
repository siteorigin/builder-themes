<script>
	/**
	 * The Builder resolves each title, description and picture from the linked page unless
	 * it has an override. Give a visitor a single target per route, including the preview.
	 * Count only complete destinations, even when a page was removed after it was picked.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Use cases',
		heading = 'Start with your kind of work',
		headingLevel = 'h2',
		lead = 'See how different teams plan a week, review a draft and ship a release.',
		items = [],
		showFilter = true,
		showGroups = false,
		showPictures = true,
		pictureFit = 'cover',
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
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const complete = (item) => has(item.pageLink) && has(item.title);
	const cards = $derived(items.filter(complete));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state('');
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(showFilter && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : '');
	const visible = $derived(active ? cards.filter((item) => filterKey(item.group) === active) : cards);
	const count = $derived(visible.length);
	const rows = $derived(variant_layout === 'rows');
	const columns = $derived(variant_layout === 'two-columns' ? 2 : 3);
	const last = $derived(visible.at(-1));
	const tabletThree = $derived(!rows && columns === 3 && count === 3);
	const mixed = $derived(showPictures && visible.some((item) => has(item.image)) && visible.some((item) => !has(item.image)));

	// Back and Forward bring the category back as the visitor left it in that history entry; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : '';
			}
		});
	}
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if filtering}
			<div class="page-list__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
				{#if categories.length > 6}
					<label class="page-list__picker">
						{text().filterLabel}
						<select class="page-list__select" value={active} onchange={(event) => (chosen = event.currentTarget.value)}>
							<option value="">{text().filterAll}</option>
							{#each categories as category (category.key)}
								<option value={category.key}>{category.label}</option>
							{/each}
						</select>
					</label>
				{:else}
					<button type="button" class="so-filter__pill" aria-pressed={!active} onclick={() => (chosen = '')}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
				{/if}
				<p class="so-visually-hidden" role="status">{fill(count === 1 ? text().filterOne : text().filterMany, { count })}</p>
			</div>
		{/if}
		{#if cards.length}
			<ul class={['page-list__cards', tabletThree && 'page-list__cards--three', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if complete(item)}
						{@const picture = showPictures && has(item.image)}
						{@const remaining = count % columns}
						<li class={[
							'page-list__card', so_o?.card, so_oi?.[item.id]?.card,
							active && filterKey(item.group) !== active && 'so-state-off',
							picture && 'page-list__card--picture',
							!rows && mixed && 'page-list__card--mixed',
							!rows && !tabletThree && last === item && count % 2 === 1 && 'page-list__card--odd',
							!rows && last === item && remaining === 1 && 'page-list__card--wide',
							!rows && remaining === 2 && (last === item || visible.at(-2) === item) && 'page-list__card--half'
						]}>
							{#if !rows}
								<span class="page-list__index" aria-hidden="true"></span>
							{/if}
							{#if picture}
								<div class="page-list__image-cell">
									<SoImage image={item.image} sizes="auto, 100vw" class={[
										'page-list__image', pictureFit === 'contain' && 'page-list__image--fit',
										so_o?.cardImage, so_oi?.[item.id]?.cardImage
									]} />
								</div>
							{/if}
							<div class="page-list__copy">
								<div class="page-list__entry">
									{#if showGroups && has(item.group)}
										<p class={['page-list__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</p>
									{/if}
									<svelte:element this={itemHeading} class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>
										<SoLink link={item.pageLink} appearance="plain" class="page-list__link">{item.title}</SoLink>
									</svelte:element>
								</div>
								{#if has(item.description)}
									<div class="page-list__text-cell">
										<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									</div>
								{/if}
							</div>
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
	.page-list {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.page-list__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.page-list__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xs);
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.page-list__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.page-list__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.page-list) {
		--pages-muted: var(--so-color-muted);
		--pages-rule: color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.page-list--tone-inverse) {
		--pages-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.page-list__filter {
		margin-block-end: 0;
	}
	.page-list__picker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
		max-width: 100%;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h3-weight);
	}
	.page-list__select {
		min-width: 0;
		min-height: 44px;
		max-width: min(100%, 24em);
		padding-inline: var(--so-space-md);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-md);
		font: inherit;
		color: var(--so-color-text);
		background: var(--so-color-surface);
	}
	:where(:global(:root:not(.so-js))) .page-list__filter {
		display: none;
	}
	@media print {
		.page-list__filter { display: none; }
		.page-list__card { break-inside: avoid; }
	}
	@media (forced-colors: active) {
		:where(.page-list__filter) button:where([aria-pressed='true']) { text-decoration: underline; }
	}

	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-grid-gutter);
		counter-reset: page-card;
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-content: start;
		row-gap: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		counter-increment: page-card;
	}
	.page-list__index::before { content: counter(page-card, decimal-leading-zero); }
	.page-list__index,
	.page-list__group {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--pages-muted);
	}
	.page-list__group {
		margin-block-end: var(--so-space-xs);
	}
	.page-list__card::after {
		content: '→';
		content: '→' / '';
		grid-row: 1;
		grid-column: -2;
		color: var(--pages-muted);
		line-height: var(--so-text-eyebrow-line-height);
	}
	.page-list__card:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	.page-list__image-cell,
	.page-list__copy {
		grid-column: 1 / -1;
		min-width: 0;
	}
	.page-list__image-cell {
		overflow: clip;
		align-self: start;
		border-radius: var(--so-radius-md);
	}
	:where(.page-list__card) :global(.page-list__image) {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: top left;
		border: 1px solid var(--pages-rule);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface-alt);
	}
	:where(.page-list__card) :global(.page-list__image--fit) {
		object-fit: contain;
		object-position: center;
	}
	.page-list__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		align-items: baseline;
		row-gap: var(--so-space-xs);
	}
	.page-list__entry, .page-list__text-cell { min-width: 0; }
	:where(.page-list__card) :global(.page-list__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
		padding-block: var(--so-space-xs);
		margin-block: calc(var(--so-space-xs) * -1);
		color: inherit;
	}
	.page-list__title {
		font-family: var(--so-text-h3-family);
		font-size: max(var(--so-text-h3-size) * 1.2, var(--so-text-h2-size) * 0.5);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: inherit;
	}
	:where(.page-list__card) :global(.page-list__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.page-list__text {
		max-width: 28em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pages-muted);
	}
	@media (hover: hover) {
		.page-list__title:where(.page-list__card:hover *),
		.page-list__card:where(:hover)::after {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}

	/* Count the current results, not the hidden routes. A final pair shares the line.
	   With mixed pictures put the titles first so neighbouring routes still line up. */
	@media screen and (min-width: 768px) {
		.page-list__cards { grid-template-columns: repeat(6, minmax(0, 1fr)); }
		.page-list__card { grid-column: span 3; }
		.page-list__image-cell:where(.page-list__card--mixed *) { order: 1; }
	}
	@media screen and (min-width: 768px) and (max-width: 1023.98px) {
		.page-list__card:where(.page-list__card--odd) { grid-column: 1 / -1; }
		.page-list__card:where(.page-list__cards--three *) { grid-column: span 2; }
		.page-list__card:where(.page-list__card--odd.page-list__card--picture) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
		}
		.page-list__image-cell:where(.page-list__card--odd *) {
			grid-area: 1 / 1 / 3 / 2;
		}
		.page-list__copy:where(.page-list__card--odd.page-list__card--picture *) {
			grid-area: 2 / 2 / 3 / -1;
			align-content: center;
		}
	}
	@media screen and (min-width: 1024px) {
		.page-list__card:where(.page-list--layout-default *) { grid-column: span 2; }
		.page-list__card:where(.page-list__card--half) { grid-column: span 3; }
		.page-list__card:where(.page-list__card--wide) { grid-column: 1 / -1; }
		.page-list__title:where(.page-list__card--wide *) { font-size: var(--so-text-h2-size); }
		.page-list__text:where(.page-list__card--wide *) { font-size: var(--so-text-body-size); }
		.page-list__card:where(.page-list__card--wide.page-list__card--picture) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
		}
		.page-list__image-cell:where(.page-list__card--wide *) {
			grid-area: 1 / 1 / 3 / 2;
		}
		.page-list__copy:where(.page-list__card--wide.page-list__card--picture *) {
			grid-area: 2 / 2 / 3 / -1;
			align-content: center;
		}
	}

	/* Rows keep their large type and full-width rule, with the arrow beside the title. */
	.page-list__cards:where(.page-list--layout-rows *) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid var(--pages-rule);
	}
	.page-list__card:where(.page-list--layout-rows *) {
		grid-column: 1 / -1;
		column-gap: var(--so-space-md);
		align-items: baseline;
		padding-block: var(--so-space-lg);
		border-color: var(--pages-rule);
	}
	.page-list__card:where(.page-list--layout-rows *):where(:first-child) { border-block-start: none; }
	.page-list__card:where(.page-list--layout-rows *)::after {
		grid-row: auto;
		font-size: var(--so-text-h2-size);
		line-height: 1;
	}
	.page-list__copy:where(.page-list--layout-rows *) {
		grid-column: 1;
	}
	.page-list__title:where(.page-list--layout-rows *) {
		font-family: var(--so-text-h1-family);
		font-size: max(var(--so-text-h2-size), var(--so-text-h1-size) * 0.8);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.page-list__text:where(.page-list--layout-rows *) {
		max-width: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	@media (min-width: 768px) {
		.page-list__card:where(.page-list--layout-rows .page-list__card--picture) {
			grid-template-columns: minmax(0, 20%) minmax(0, 1fr) auto;
			align-items: center;
			column-gap: var(--so-grid-gutter);
		}
		.page-list__image-cell:where(.page-list--layout-rows *) {
			grid-column: 1;
			align-self: center;
		}
		.page-list__copy:where(.page-list--layout-rows .page-list__card--picture *) { grid-column: 2; }
	}
	@media (min-width: 1024px) {
		.page-list__card:where(.page-list--layout-rows *) {
			column-gap: var(--so-space-lg);
			padding-block: var(--so-space-xl);
		}
		.page-list__copy:where(.page-list--layout-rows *):where(:has(.page-list__text-cell)) {
			align-items: center;
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
	}
</style>
