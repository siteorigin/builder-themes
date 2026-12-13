<script>
	/**
	 * Services as a ruled list: an ink rule at its head, hairlines between the rows, each row a serif title, one
	 * sentence and an "Advised by" line naming the people who advise on it, linked to the row's own page for them or,
	 * failing that, the section's (the People page). No icons in boxes: with Show marks on, each
	 * row's icon sits small beside the title as a mark, and a picture of a photograph's shape sits above it.
	 *
	 * A row with a link is one target: its arrow link (or, with no label, its title) stretches over the row, and the
	 * title turns to the brand colour under the pointer. The layouts set how many columns the rows run in; the pinned
	 * layout sets the heading in a rail beside a single column of rows.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What we advise on',
		heading = 'Advice for each stage of family life',
		headingLevel = 'h2',
		lead = 'Start with the question that brought you here. If it touches another part of your finances, we’ll bring the right colleague to the meeting.',
		advisedByLabel = 'Advised by',
		advisersLink = { type: 'none', target: '' },
		showIcons = false,
		showPictures = true,
		showAdvisers = true,
		portraits = 'ledger',
		items,
		variant_tone = 'default',
		variant_layout = 'two-columns',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	/** Where a row's Advised by names go: the row's own link, else the section's (the People page), else nowhere. */
	const advisersTo = (item) => (item?.advisersLink?.href ? item.advisersLink : advisersLink?.href ? advisersLink : null);
	const picture = (item) => showPictures && has(item.image);
	const byline = (item) => showAdvisers && has(item.advisers);
	const portrait = (item) => has(item.portrait) && (portraits === 'always' || (portraits === 'ledger' && variant_layout === 'ledger'));
	const action = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const rows = $derived((items ?? []).filter((item) => has(item.title) || has(item.description) || byline(item) || picture(item) || action(item)));
	const mixed = $derived(rows.some(picture) && !rows.every(picture));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Emptied of every heading and item, the published section is not drawn at all, rather than a blank band; the
	   editor keeps it to fill. */
	const unseen = $derived(!hasIntro && !rows.length && !so_editing);
	/** Each title sits one level below the section's heading (Heading 6 at most), or takes its level when the section
	   shows none, so the outline skips none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', !unseen && 'so-section', !unseen && `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	hidden={unseen}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['features__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<ul role="list" class={['features__grid', mixed && 'features__grid--mixed', rows.length === 1 && 'features__grid--one', so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if rows.includes(item)}
						<li class={['features__card', has(item.link) && (has(item.title) || has(item.linkLabel)) && 'features__card--linked', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if picture(item)}
								<div class="features__frame">
									<SoImage
										image={item.image}
										sizes={variant_layout === 'ledger' ? '(min-width: 768px) 320px, 100vw' : '(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw'}
										class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
									/>
								</div>
							{/if}
							{#if has(item.title)}
								<svelte:element this={itemHeading} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>
									{#if showIcons && has(item.icon)}<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />{/if}
									{#if !has(item.linkLabel) && has(item.link)}
										<SoLink data-so-text={so_text?.('items.title', item.id)} link={item.link} appearance="plain" class="features__title-link">{item.title}</SoLink>
									{:else}
										<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
									{/if}
								</svelte:element>
							{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
							{#if byline(item)}
								<p class={['features__advisers', portrait(item) && 'features__advisers--portrait', so_o?.advisers, so_oi?.[item.id]?.advisers]}>
									{#if portrait(item)}<SoImage image={item.portrait} sizes="72px" class={['features__portrait', so_o?.adviserPortrait]} />{/if}
									{#if has(advisedByLabel)}<span data-so-text={so_text?.('advisedByLabel')} class="features__advisers-label">{advisedByLabel}</span>{/if}
									{#if advisersTo(item)}
										<SoLink data-so-text={so_text?.('items.advisers', item.id)} link={advisersTo(item)} appearance="plain" class="features__advisers-names features__advisers-link">{item.advisers}</SoLink>
									{:else}
										<span data-so-text={so_text?.('items.advisers', item.id)} class="features__advisers-names">{item.advisers}</span>
									{/if}
								</p>
							{/if}
							{#if action(item)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.features {
		container: services / inline-size;
		overflow-wrap: anywhere;
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.features:where([hidden]) {
		display: none;
	}

	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.features) {
		--features-rule: var(--so-color-border);
		--features-mark: var(--so-color-brand);
	}
	:where(.features--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.features--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.features--tone-muted) {
		--features-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--features-rule: color-mix(in srgb, currentColor 18%, transparent);
		--features-mark: var(--so-color-accent);
	}

	.features__inner {
		--features-split: 5;
		display: grid;
		/* The heading sits as close over the list as the people's do on a phone, a step further from the tablet up. */
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.features__intro {
		max-width: 48rem;
	}
	.features__eyebrow {
		color: var(--features-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.features__eyebrow) + .features__heading {
		margin-block-start: var(--so-space-xs);
	}
	.features__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.features__lead {
		max-width: 34em;
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	:where(:is(.features__heading, .features__eyebrow)) + .features__lead {
		margin-block-start: var(--so-space-md);
	}

	/* The list: an ink rule at its head, then rows hung on hairlines, in as many columns as the layout asks for. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-content: start;
		border-block-start: 1px solid currentColor;
	}
	.features__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--features-rule);
	}
	.features__frame {
		overflow: hidden;
		width: 100%;
		margin-block-end: var(--so-space-md);
		border-radius: var(--so-radius-sm);
	}
	:where(.features__frame) :global(.features__image) {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		height: auto;
		object-fit: cover;
	}
	.features__title {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: min(100%, 24em);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* A small mark beside the title, level with its first line, never sat in a box. */
	:where(.features__title) :global(.features__icon) {
		align-self: flex-start;
		flex-shrink: 0;
		width: 1em;
		height: 1lh;
		color: var(--features-mark);
	}
	/* The sentence takes the row's spare height, so what follows it (who advises, the link) sits on the row's foot and
	   lines up across a row whatever each sentence's length. */
	.features__text {
		flex-grow: 1;
		max-width: min(100%, 30em);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.features__advisers {
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.features__advisers-label {
		color: var(--features-mark);
	}
	:where(.features__advisers) :global(.features__advisers-names) {
		min-width: 0;
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* Linked names are their own target, above the row's: underlined at rest, so a visitor sees they lead to the person. */
	:where(.features__advisers) :global(.features__advisers-link) {
		display: flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		position: relative;
		z-index: 1;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 70%, transparent);
		text-underline-offset: 0.2em;
	}
	/* The name has its own target. With a portrait the same link covers both name and face. */
	:where(.features__advisers--portrait) :global(.features__advisers-link::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.features__advisers:where(.features__advisers--portrait:has(:global(.features__advisers-link))) {
		position: relative;
		z-index: 1;
		justify-self: start;
	}
	:where(.features__advisers--portrait) :global(.features__advisers-link) {
		position: static;
	}
	.features__advisers:where(.features__advisers--portrait:has(:global(.features__advisers-link:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	:where(.features__advisers--portrait) :global(.features__advisers-link:where(:focus-visible)) {
		outline: none;
	}
	:where(.features__card) :global(.features__link) {
		margin-block-start: var(--so-space-md);
	}

	/* A linked row is one target: its link covers the row, and the title answers the pointer. */
	:where(.features__card) :global(:is(.features__link, .features__title-link):where(a)::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* A title that is the row's link closes on an arrow in the action colour, as a person's name does, so a phone visitor
	   sees where it leads. */
	:where(.features__title) :global(.features__title-link) {
		--features-inset: max(0px, (2.75rem - 1lh) / 2);
		display: inline-block;
		vertical-align: top;
		min-width: 2.75rem;
		min-height: 2.75rem;
		max-width: 100%;
		margin-block: calc(-1 * var(--features-inset));
		padding-block: var(--features-inset);
		color: inherit;
		text-decoration: none;
	}
	:where(.features__title) :global(.features__title-link:where(a)::after) {
		content: '\00a0\2192' / '';
		display: inline-block;
		color: var(--features-mark);
		font-family: var(--so-text-small-family);
		font-size: 0.8em;
		text-decoration: none;
	}
	:where(.features__title:dir(rtl)) :global(.features__title-link:where(a)::after) {
		content: '\00a0\2190' / '';
	}
	/* Focus on the row's own link rings the whole row it covers; an adviser's name keeps its own ring. */
	:where(.features__card) :global(:is(.features__title-link, .features__link):where(:focus-visible)) {
		outline: none;
	}
	.features__card:where(:has(:global(:is(.features__title-link, .features__link):focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
	}
	@container services (min-width: 48rem) {
		.features__inner {
			gap: var(--so-space-2xl);
		}
	}
	@media (hover: hover) {
		:where(.features__card--linked:hover:not(:has(:global(.features__advisers-link:hover)))) .features__title {
			color: var(--features-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.18em;
		}
	}

	@container services (min-width: 48rem) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The pinned layout: the heading in a rail that stays in view beside a single column of rows. */
		:where(.features--layout-sticky-split) .features__inner:where(:has(.features__intro):has(.features__grid)) {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			/* On a dense grid the gutters alone can be wider than the row between the page margins. */
			--features-width: min(var(--so-container-content), 100cqi - 2 * var(--so-container-gutter));
			column-gap: min(var(--so-grid-gutter), var(--features-width) / var(--features-columns));
		}
		:where(.features--layout-sticky-split) .features__intro:where(:not(:only-child)) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-xl));
			align-self: start;
			grid-column: 1 / calc(var(--features-span) + 1);
			max-width: none;
			min-width: 0;
		}
		:where(.features--layout-sticky-split) .features__grid:where(:not(:only-child)) {
			grid-column: calc(var(--features-span) + 1) / -1;
			min-width: 0;
		}
	}
	/* Side by side, each row's parts share five tracks (picture, title, sentence, who advises, link), so the adviser
	   lines and the links each start level across the row whichever rows carry a link of their own. */
	@container services (min-width: 48rem) {
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__card:where(:not(.features__grid--mixed .features__card)) {
			display: grid;
			grid-row: span 5;
			grid-template-rows: subgrid;
			grid-template-columns: minmax(0, 1fr);
			justify-items: start;
			align-content: start;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__frame {
			grid-row: 1;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__title {
			grid-row: 2;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__text {
			grid-row: 3;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__advisers {
			grid-row: 4;
			align-self: start;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) :global(.features__link) {
			grid-row: 5;
			align-self: start;
		}
	}
	/* Two across at every width: an odd row out takes the whole row rather than standing beside an empty cell; its
	   picture keeps a column's width, so only the rule runs on. */
	@container services (min-width: 48rem) {
		:where(.features--layout-two-columns) .features__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		:where(.features--layout-two-columns .features__card:last-child:nth-child(odd):not(:only-child)) .features__frame {
			max-width: calc(50% - var(--so-grid-gutter) / 2);
		}
	}
	/* Two across on a tablet: an odd row out takes the whole row (its sentence keeps its measure) instead of standing
	   beside an empty column. */
	@container services (min-width: 48rem) and (width < 64rem) {
		:where(.features--layout-default) .features__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		:where(.features--layout-default .features__card:last-child:nth-child(odd):not(:only-child)) .features__frame {
			max-width: calc(50% - var(--so-grid-gutter) / 2);
		}
	}
	@container services (min-width: 64rem) {
		:where(.features--layout-default) .features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* One row keeps the theme's one-item measure, its ink rule with it, rather than a rule across an empty band. */
	@container services (min-width: 48rem) {
		:where(.features:not(.features--layout-sticky-split)) .features__grid:where(.features__grid--one) {
			grid-template-columns: minmax(0, 1fr);
			max-width: 32rem;
		}
	}

	/* Wide screens: the heading leads from the start edge and the paragraph answers it from the end, level with its first line. */
	@container services (min-width: 64rem) {
		.features__intro:where(:has(.features__heading):has(.features__lead):not(.features--layout-sticky-split .features__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
			max-width: none;
		}
		.features__eyebrow:where(.features__intro:has(.features__heading):has(.features__lead):not(.features--layout-sticky-split .features__intro) .features__eyebrow) {
			grid-column: 1 / -1;
		}
		.features__lead:where(.features__intro:has(.features__heading):not(.features--layout-sticky-split .features__intro) .features__lead) {
			margin-block-start: var(--so-space-sm);
		}
	}
	/* The ledger: one service to a row the width of the page, its title at a reading distance, then the sentence, then
	   who advises on it, each in a column of its own. */
	@container services (min-width: 48rem) {
		.features__grid:where(.features--layout-ledger .features__grid) {
			grid-template-columns: minmax(0, 1fr);
			max-width: none;
		}
		.features__card:where(.features--layout-ledger .features__card) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.features__title:where(.features--layout-ledger .features__title) {
			font-size: calc(var(--so-text-h2-size) * 0.72);
			line-height: var(--so-text-h2-line-height);
		}
		.features__text:where(.features--layout-ledger .features__text) {
			margin-block-start: 0;
		}
		.features__advisers:where(.features--layout-ledger .features__advisers) {
			grid-column: 2;
		}
		:where(.features--layout-ledger .features__card) .features__frame {
			grid-column: 1;
			grid-row: 1 / span 4;
			align-self: start;
			max-width: 20rem;
			margin-block-end: 0;
		}
		:where(.features--layout-ledger .features__card:has(.features__frame)) .features__title,
		:where(.features--layout-ledger .features__card:has(.features__frame)) .features__text {
			grid-column: 2;
		}
		:where(.features--layout-ledger .features__card:has(.features__frame) .features__title) + .features__text {
			margin-block-start: var(--so-space-sm);
		}
		:where(.features--layout-ledger .features__card) :global(.features__link) {
			grid-column: 2;
			justify-self: start;
		}
	}
	@container services (min-width: 64rem) {
		.features__card:where(.features--layout-ledger .features__card:has(.features__advisers)) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 5fr) minmax(0, 3fr);
		}
		.features__advisers:where(.features--layout-ledger .features__advisers) {
			grid-column: 3;
			flex-direction: column;
			margin-block-start: 0;
		}
	}
	/* The person is a reason to choose the service, so a ledger sets the name in the display face. */
	:where(.features--layout-ledger .features__advisers) :global(.features__advisers-names) {
		font-family: var(--so-font-display);
		font-size: calc(var(--so-text-h3-size) * 0.8);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.25;
	}
	/* With a portrait the adviser stands in the row as a person: a small plate beside the label and the name. */
	.features__advisers:where(.features__advisers--portrait) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-rows: 1fr auto auto 1fr;
		column-gap: var(--so-space-md);
		row-gap: 0;
	}
	:where(.features__advisers--portrait) :global(.features__portrait) {
		grid-row: 1 / -1;
		width: 3.25rem;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 20%;
	}
	.features__advisers-label:where(.features__advisers--portrait .features__advisers-label) {
		grid-column: 2;
		grid-row: 2;
	}
	:where(.features__advisers--portrait) :global(.features__advisers-names) {
		grid-column: 2;
		grid-row: 3;
	}
	@container services (min-width: 64rem) {
		.features__advisers:where(.features--layout-ledger .features__advisers--portrait) {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			align-self: center;
		}
		:where(.features--layout-ledger .features__advisers--portrait) :global(.features__portrait) {
			width: 4.5rem;
		}
		.features__card:where(.features--layout-ledger .features__card:has(.features__advisers--portrait)) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 4fr) minmax(0, 4fr);
			align-items: center;
			padding-block: var(--so-space-xl);
		}
	}
	/* A picture in the ledger takes the first column. Keep the words and the portrait on the same line of entries. */
	@container services (min-width: 64rem) {
		:where(.features--layout-ledger) .features__card:where(:has(.features__frame)) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 9fr);
			grid-template-rows: auto auto auto 1fr;
			align-items: start;
		}
		:where(.features--layout-ledger) .features__card:where(:has(.features__frame):has(.features__advisers)) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 5fr) minmax(0, 4fr);
		}
		:where(.features--layout-ledger .features__card:has(.features__frame)) .features__advisers {
			grid-row: 1 / span 4;
			align-self: center;
		}
	}
</style>
