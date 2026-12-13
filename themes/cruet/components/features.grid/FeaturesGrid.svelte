<script>
	/**
	 * Signature dishes, products or event types: open columns on dotted vertical rules, no cards. Each entry has an
	 * optional 4:3 picture on a paper mat, a display-face title, a short description and an optional link. In a set
	 * with no pictures each entry opens on its quiet olive icon (no numerals: the entries are choices, not steps), or with
	 * Show icons off on its name (a list of products, which a row of similar glyphs only makes look templated); in a
	 * set with some, an entry without one keeps the picture's place with a paper panel set like a table card (its name
	 * in italic over a printer's ornament), so it reads as a card rather than a picture that failed to load, and every
	 * title still sits on one line.
	 * The heading, eyebrow and lead stack at the start, with no rule over them: the masthead rule belongs to the page's
	 * masthead, its menu and its visiting facts. On a phone a pictured entry is a row, a small picture beside its words.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Signature plates',
		heading = 'From the kitchen this week',
		headingLevel = 'h2',
		lead = 'This week’s plates start with what looks good at the market.',
		items,
		showIcons = true,
		phoneLayout = 'row',
		variant_shape = 'default',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The entries a visitor sees: one with nothing filled in is left out (the editor keeps every one, to fill in). */
	const shown = $derived(
		(Array.isArray(items) ? items : []).filter((item) => so_editing || has(item?.title) || has(item?.description) || has(item?.price) || has(item?.image) || (has(item?.linkLabel) && has(item?.link)))
	);
	const pictured = $derived(shown.some((item) => has(item?.image)));
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- With no entry filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
<section
	hidden={!shown.length && !so_editing}
	class={[
		'features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`,
		`features--shape-${variant_shape}`, pictured && phoneLayout === 'row' && 'features--thumbnails',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		<div class="features__entries">
			<ul class={['features__grid', so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.image)}
								<div class={['features__figure', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
									<div class="features__crop">
										<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									</div>
								</div>
							{:else if pictured}
								<div class={['features__figure', 'features__figure--empty', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]} aria-hidden="true">
									<span class="features__panel">
										{#if has(item.title) && item.title.length <= 26}<span class="features__panel-name">{item.title}</span>{/if}
										<span class="features__ornament"></span>
									</span>
								</div>
							{:else if showIcons && has(item.icon)}
								<div class={['features__mark', so_o?.cardIcon, so_oi?.[item.id]?.cardIcon]} aria-hidden="true">
									<SoIcon name={item.icon} class="features__icon" />
								</div>
							{/if}
							{#if has(item.title) || so_editing}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
							{/if}
							{#if has(item.price)}
								<p data-so-text={so_text?.('items.price', item.id)} class={['features__price', so_o?.cardPrice, so_oi?.[item.id]?.cardPrice]}>{item.price}</p>
							{/if}
							{#if has(item.description)}
								<div class="features__words">
									<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
								</div>
							{/if}
							{#if has(item.linkLabel) && has(item.link)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	/* Each tone paints its ground; hairlines are mixed from the text colour so they read on every one. */
	:where(.features--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.features {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.features__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		--features-split: 5;
		--features-rule: color-mix(in srgb, currentColor 40%, transparent);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The section head: eyebrow, heading and its note, stacked at the start edge. */
	.features__intro {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
	}
	.features__eyebrow {
		margin: 0;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* A dark band picks up the accent in the eyebrow. */
	:where(.features--tone-inverse) .features__eyebrow {
		color: var(--so-color-accent);
	}
	.features__heading {
		max-inline-size: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.features__lead {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: color-mix(in srgb, currentColor 82%, transparent);
		text-wrap: balance;
	}
	:where(.features--tone-default, .features--tone-muted) .features__lead {
		color: var(--so-color-muted);
	}

	/* The entries: open columns, a dotted rule above each and a dotted vertical rule in every gap. The gap is a scale of
	   the layout's own, so the rule stays in its middle. */
	.features__entries {
		container-type: inline-size;
		min-inline-size: 0;
	}
	.features__grid {
		--features-ratio: 4 / 3;
		--features-gap-scale: 100;
		--features-gap: calc(var(--so-space-xl) * var(--features-gap-scale) / 100);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--features-gap);
		/* The first column's rule falls outside the list and is clipped; a little room is kept for focus rings. */
		overflow-x: clip;
		overflow-clip-margin: 6px;
	}
	@container (min-width: 34rem) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Three entries keep one row from a tablet's width rather than leaving the third alone under two. */
	@container (min-width: 41rem) and (max-width: 53.999rem) {
		:where(.features--layout-default, .features--layout-four-columns, .features--layout-sticky-split:not(:has(.features__intro))) .features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container (min-width: 54rem) {
		.features__grid {
			--features-gap: calc(var(--so-space-2xl) * var(--features-gap-scale) / 100);
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			--features-gap: calc(var(--so-space-xl) * var(--features-gap-scale) / 100);
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split:has(.features__intro)) .features__grid {
			--features-gap: calc(var(--so-space-xl) * var(--features-gap-scale) / 100);
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid:where(:has(> :nth-child(5):last-child, > :nth-child(6):last-child, > :nth-child(9):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Two entries share the row in halves, whatever the column count, rather than leaving its end empty. */
		:where(.features--layout-default, .features--layout-four-columns, .features--layout-sticky-split:not(:has(.features__intro))) .features__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Four entries in the three-column layout stand in two pairs rather than three and one alone. */
		:where(.features--layout-default) .features__grid:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* One entry alone reads at a measure from the start edge, not in the first of several empty columns. */
	@container (min-width: 34rem) {
		.features__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, min(100%, 38rem));
		}
	}
	.features__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dotted var(--features-rule);
	}
	.features__card::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(var(--features-gap) / -2);
		border-inline-start: 1px dotted var(--features-rule);
		pointer-events: none;
	}
	@container (max-width: 33.999rem) {
		.features__card::before {
			display: none;
		}
	}

	/* Without a picture: the entry opens on its quiet olive icon. */
	.features__mark {
		inline-size: 1.75rem;
		block-size: 1.75rem;
		display: flex;
		align-items: center;
		margin-block-end: var(--so-space-md);
		color: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.features--tone-inverse) .features__mark {
		color: var(--so-color-accent);
	}
	:where(.features__mark) :global(.features__icon) {
		inline-size: 100%;
		block-size: 100%;
	}

	/* With one: 4:3 on a paper mat. */
	.features__figure {
		inline-size: 100%;
		margin-block-end: var(--so-space-md);
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.features--tone-inverse) .features__figure {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	/* No picture beside pictured entries: a tinted panel on the same mat, two hairlines and an olive diamond. */
	.features__panel {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		justify-items: center;
		gap: var(--so-space-sm);
		padding: var(--so-space-md);
		text-align: center;
		aspect-ratio: var(--features-ratio);
		background: var(--so-color-surface-alt);
	}
	:where(.features--tone-muted) .features__panel {
		background: var(--so-color-background);
	}
	:where(.features--tone-inverse) .features__panel {
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	.features__crop {
		overflow: hidden;
	}
	.features__panel-name {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-style: italic;
		text-wrap: balance;
		opacity: 0.85;
	}
	@container (max-width: 10rem) {
		.features__panel-name {
			display: none;
		}
	}
	.features__ornament {
		position: relative;
		inline-size: min(6rem, 50%);
		block-size: var(--so-space-sm);
		border-block: 1px solid color-mix(in srgb, currentColor 30%, transparent);
	}
	.features__ornament::before {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline: 0;
		inline-size: 7px;
		block-size: 7px;
		margin-inline: auto;
		transform: translateY(-50%) rotate(45deg);
		background: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.features--tone-inverse) .features__ornament::before {
		background: var(--so-color-accent);
	}
	:where(.features__figure) :global(.features__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: var(--features-ratio);
		object-fit: cover;
		border-radius: 0;
	}

	.features__price {
		max-inline-size: 100%;
		margin: var(--so-space-xs) 0 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
		unicode-bidi: isolate;
	}
	.features__title {
		max-inline-size: 100%;
		text-wrap: balance;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The words fill the entry's width, and keep their own measure inside it. */
	.features__words {
		inline-size: 100%;
		min-inline-size: 0;
	}
	.features__text {
		max-inline-size: 30em;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	:where(.features--tone-default, .features--tone-muted) .features__text {
		color: var(--so-color-muted);
	}
	:where(.features__card) > :global(.features__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: max(44px, 2.75rem);
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
		margin-block-start: auto;
		padding-inline: 0;
	}

	/* On a phone a pictured entry is a row: a small picture on its mat at the start, the words beside it. */
	@container (max-width: 33.999rem) {
		:where(.features--thumbnails) .features__card {
			display: grid;
			grid-template-columns: min(36%, 7.5rem) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-content: start;
			align-items: start;
		}
		:where(.features--thumbnails .features__card) > :global(*) {
			grid-column: 2;
		}
		:where(.features--thumbnails .features__card) > .features__figure {
			grid-column: 1;
			grid-row: 1 / span 5;
			margin-block-end: 0;
		}
		:where(.features--thumbnails) .features__title {
			font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		}
		:where(.features--thumbnails .features__card) > .features__figure:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* Heading pinned beside the entries: the Container's split, on the site grid from desktop up. */
	@media (min-width: 1024px) {
		:where(.features--layout-sticky-split) .features__inner:where(:has(.features__intro)) {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line: calc(var(--features-span) + 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split .features__inner) > .features__intro {
			grid-column: 1 / var(--features-line);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.features--layout-sticky-split .features__intro) + .features__entries {
			grid-column: var(--features-line) / -1;
		}
	}
	/* The ornament and the photograph share a crop, even when only one entry has a picture. */
	@container (min-width: 54rem) {
		:where(.features--shape-default.features--layout-four-columns) .features__grid {
			--features-ratio: 4 / 5;
		}
	}
	:where(.features--shape-square) .features__grid {
		--features-ratio: 1;
	}
	:where(.features--shape-portrait) .features__grid {
		--features-ratio: 4 / 5;
	}
</style>
