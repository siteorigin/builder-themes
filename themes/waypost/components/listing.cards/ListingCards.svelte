<script>
	/**
	 * An index of rooms, tours, properties or units. Each entry is a 3:2 picture over a ruled ledger: kind and status,
	 * the title, a summary, up to three facts on one line, then the price and a visible cue at the foot. The whole entry
	 * is one link. Without a picture the entry draws Waypost's contour artwork; without a price or facts those rows are
	 * left out. `grid` reflows 3 to 2 to 1 columns with every ledger row lined up across a row of entries; `rows` is a
	 * ruled list with the picture at the start and the facts in a column at the end.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = '',
		heading = 'Explore the rooms',
		headingLevel = 'h2',
		lead = 'Fourteen rooms across the main house, the loft and the gatehouse. Rates shown are illustrative.',
		columns = '3',
		cardCue = 'View details',
		imageLabel = '',
		items,
		variant_layout = 'grid',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** An entry needs a title; the rest of its ledger is left out when empty. */
	const entries = $derived((items ?? []).filter((item) => has(item.title)));
	/** Each title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A status that closes the entry ("Sold", "Let", "Fully booked") mutes it; the words always say so as well. */
	const CLOSED = /^(sold|let\b|fully booked|unavailable|not available|no availability|withdrawn)/i;
	const closed = (item) => has(item.status) && CLOSED.test(item.status.trim());
	const factsOf = (item) => [['fact1', item.fact1], ['fact2', item.fact2], ['fact3', item.fact3]].filter(([, value]) => has(value));
</script>

{#snippet contour()}
	<svg class="listing__contour" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
		<path d="M200 38C242 34 276 62 274 98C272 140 232 158 194 156C150 154 128 124 132 90C136 58 162 42 200 38Z" />
		<path d="M200 55C228 52 252 70 252 94C252 120 226 138 198 136C170 134 150 114 152 90C154 66 174 58 200 55Z" />
		<path d="M200 72C216 70 232 82 232 96C232 110 218 122 200 120C182 118 170 106 172 92C174 80 186 73 200 72Z" />
		<path d="M200 88C208 87 216 92 216 99C216 106 208 110 200 109C192 108 188 102 189 96C190 91 195 88 200 88Z" />
		<path d="M-10 170C40 150 80 172 130 158S220 176 310 150" />
		<path d="M-10 188C50 168 90 190 140 176S230 192 310 170" />
		<path d="M-10 40C30 52 60 30 100 40S150 26 190 18" />
	</svg>
{/snippet}

<section
	class={['listing', 'so-section', `listing--tone-${variant_tone}`, `listing--layout-${variant_layout}`, `listing--columns-${columns}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="listing__inner">
		{#if hasIntro}
			<div class={['listing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['listing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['listing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['listing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['listing__list', so_o?.list]}>
				{#each entries as item (item.id)}
					{@const facts = factsOf(item)}
					{@const linked = has(item.link)}
					{@const showCue = linked && has(cardCue)}
					<li class={['listing__item', closed(item) && 'listing__item--closed', so_o?.item, so_oi?.[item.id]?.item]}>
						<SoLink link={item.link} card="div" class="listing__card">
							<div class={['listing__media', so_o?.media, so_oi?.[item.id]?.media]}>
								{#if has(item.image)}
									<SoImage image={item.image} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" class={['listing__image', so_o?.image, so_oi?.[item.id]?.image]} />
									{#if has(imageLabel)}<span class="listing__image-label">{imageLabel}</span>{/if}
								{:else}
									{@render contour()}
								{/if}
							</div>
							<div class={['listing__body', so_o?.body]}>
								{#if has(item.kicker) || has(item.status)}
									<div class="listing__meta">
										{#if has(item.kicker)}<p data-so-text={so_text?.('items.kicker', item.id)} class={['listing__kicker', so_o?.kicker]}>{item.kicker}</p>{/if}
										{#if has(item.status)}<p data-so-text={so_text?.('items.status', item.id)} class={['listing__status', so_o?.status, so_oi?.[item.id]?.status]}>{item.status}</p>{/if}
									</div>
								{/if}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['listing__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
								{#if has(item.summary)}<p data-so-text={so_text?.('items.summary', item.id)} class={['listing__summary', so_o?.summary]}>{item.summary}</p>{/if}
							</div>
							{#if facts.length > 0 || has(item.price) || showCue}
								<div class="listing__aside">
									{#if facts.length > 0}
										<div class={['listing__facts', so_o?.facts]}>
											<ul class="listing__fact-list">
												{#each facts as [field, value] (field)}
													<li data-so-text={so_text?.(`items.${field}`, item.id)} class={['listing__fact', so_o?.fact]}>{value}</li>
												{/each}
											</ul>
										</div>
									{/if}
									{#if has(item.price) || showCue}
										<div class="listing__foot">
											{#if has(item.price)}
												<div class="listing__cost">
													<p data-so-text={so_text?.('items.price', item.id)} class={['listing__price', so_o?.price, so_oi?.[item.id]?.price]}>{item.price}</p>
													{#if has(item.priceNote)}<p data-so-text={so_text?.('items.priceNote', item.id)} class={['listing__price-note', so_o?.priceNote]}>{item.priceNote}</p>{/if}
												</div>
											{/if}
											{#if showCue}
												<span class={['listing__cue', so_o?.cue]}>{cardCue}<SoIcon name="arrow-right" class="listing__cue-icon" /></span>
											{/if}
										</div>
									{/if}
								</div>
							{/if}
						</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.listing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--listing-rule: var(--so-color-border);
		--listing-muted: var(--so-color-muted);
		--listing-accent: var(--so-color-brand);
	}
	.listing:where(.listing--tone-muted) {
		background: var(--so-color-surface-alt);
		--listing-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.listing:where(.listing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--listing-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--listing-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--listing-accent: var(--so-color-accent);
	}

	.listing__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The intro opens the section with a rule: heading at the start, the lead set against it at the end on a wide screen. */
	.listing__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--listing-rule);
	}
	.listing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--listing-accent);
	}
	.listing__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.listing__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--listing-muted);
	}

	/* The entries: a column on a phone, two from a tablet, and three from a desktop unless two are chosen. */
	.listing__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.listing__item {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:where(.listing__item) :global(.listing__card) {
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	/* The ledger rows of every entry in a grid row line up (picture, text, facts and price), whatever the copy length. */
	@supports (grid-template-rows: subgrid) {
		:where(.listing--layout-grid) .listing__item {
			display: grid;
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:where(.listing--layout-grid) :where(.listing__item) :global(.listing__card) {
			display: grid;
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		/* The facts and the price take rows of their own, so every card's facts rule and price rule meet one line. */
		:where(.listing--layout-grid) .listing__aside {
			display: contents;
		}
		:where(.listing--layout-grid) .listing__facts {
			grid-row: 3;
		}
		:where(.listing--layout-grid) .listing__foot {
			grid-row: 4;
			align-content: flex-start;
			margin-block-start: 0;
		}
	}

	.listing__media {
		position: relative;
		aspect-ratio: 3 / 2;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: var(--listing-muted);
	}
	:where(.listing__media) :global(.listing__image) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* A label that travels with every picture, such as "Illustrative rendering": solid, in the top corner. */
	.listing__image-label {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
		max-width: 80%;
		padding: var(--so-space-2xs) var(--so-space-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.listing__contour {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: currentColor;
		stroke-width: 1;
		opacity: 0.45;
	}
	/* Entries without a picture each get a different stretch of the same hillside, so a row of them is not a repeat. */
	:where(.listing__item:nth-child(3n + 2)) .listing__contour {
		transform: scaleX(-1);
	}
	:where(.listing__item:nth-child(3n)) .listing__contour {
		transform: scale(-1);
	}
	.listing__contour :global(path) {
		vector-effect: non-scaling-stroke;
	}

	.listing__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
	}
	.listing__meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.listing__kicker,
	.listing__status {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.listing__kicker {
		color: var(--listing-muted);
	}
	/* The status is words with a square mark: solid while the entry is open, outlined once it is closed. */
	.listing__status {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-inline-start: auto;
		color: var(--so-color-text);
	}
	:where(.listing--tone-inverse) .listing__status {
		color: var(--so-color-on-inverse);
	}
	.listing__status::before {
		content: '';
		flex: none;
		width: 0.6em;
		height: 0.6em;
		background: currentColor;
	}
	:where(.listing__item--closed) .listing__status::before {
		background: transparent;
		border: 1px solid currentColor;
	}
	.listing__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.listing__item--closed) .listing__title {
		color: var(--listing-muted);
	}
	:where(.listing__item--closed) :global(.listing__image) {
		filter: grayscale(0.85);
		opacity: 0.72;
	}
	.listing__summary {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--listing-muted);
	}

	.listing__aside {
		display: flex;
		flex-direction: column;
	}
	/* Facts sit on one line between hairlines. The clipped wrapper hides the rule that would start a wrapped line. */
	.listing__facts {
		overflow: hidden;
		border-block-start: 1px solid var(--listing-rule);
	}
	.listing__fact-list {
		display: flex;
		flex-wrap: wrap;
		margin: 0;
		margin-inline-start: calc(-1 * var(--so-space-md) - 1px);
		padding: 0;
		list-style: none;
	}
	.listing__fact {
		padding-block: var(--so-space-md);
		padding-inline: var(--so-space-md);
		border-inline-start: 1px solid var(--listing-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.listing__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		margin-block-start: auto;
		padding-block: var(--so-space-md) var(--so-space-xl);
		border-block-start: 1px solid var(--listing-rule);
	}
	.listing__price {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-variant-numeric: tabular-nums;
	}
	.listing__price-note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--listing-muted);
	}
	.listing__cue {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-inline-start: auto;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		color: var(--listing-accent);
	}
	:where(.listing__cue) :global(.listing__cue-icon) {
		flex: none;
		width: 1.1em;
		height: 1.1em;
	}
	:where(.listing__cue:dir(rtl)) :global(.listing__cue-icon) {
		transform: scaleX(-1);
	}

	@media (hover: hover) {
		:where(:global(a.listing__card:hover)) .listing__title,
		:where(:global(a.listing__card:hover)) .listing__cue {
			text-decoration: underline;
			text-underline-offset: 0.2em;
			text-decoration-thickness: 1px;
		}
	}

	@media (min-width: 768px) {
		.listing__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.listing__intro {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-xl);
		}
		.listing__eyebrow {
			grid-column: 1;
		}
		.listing__heading {
			grid-column: 1;
		}
		.listing__lead {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: end;
		}
		:where(.listing--columns-3.listing--layout-grid) .listing__list {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Rows: a ruled list. The picture leads, the text follows, and the facts and price stand in a column at the end. */
	:where(.listing--layout-rows) .listing__list {
		display: flex;
		flex-direction: column;
	}
	:where(.listing--layout-rows) .listing__item {
		display: block;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--listing-rule);
	}
	:where(.listing--layout-rows) .listing__item:where(:last-child) {
		border-block-end: 1px solid var(--listing-rule);
	}
	:where(.listing--layout-rows) .listing__body {
		padding-block-start: var(--so-space-md);
	}
	:where(.listing--layout-rows) .listing__foot {
		padding-block-end: 0;
	}
	@media (min-width: 768px) {
		:where(.listing--layout-rows) :where(.listing__item) :global(.listing__card) {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			grid-template-areas: 'media body' 'media aside';
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-xl);
		}
		:where(.listing--layout-rows) .listing__media {
			grid-area: media;
			align-self: start;
		}
		:where(.listing--layout-rows) .listing__body {
			grid-area: body;
			padding-block-start: 0;
		}
		:where(.listing--layout-rows) .listing__aside {
			grid-area: aside;
		}
	}
	@media (min-width: 1024px) {
		:where(.listing--layout-rows) :where(.listing__item) :global(.listing__card) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 5fr) minmax(0, 3fr);
			grid-template-areas: 'media body facts' 'media foot facts';
			grid-template-rows: 1fr auto;
		}
		/* The ledger comes apart: the facts stand in their own column and the price closes the text column. */
		:where(.listing--layout-rows) .listing__aside {
			display: contents;
		}
		:where(.listing--layout-rows) .listing__facts {
			grid-area: facts;
			border-block-start: 0;
		}
		:where(.listing--layout-rows) .listing__fact-list {
			flex-direction: column;
			margin-inline-start: 0;
		}
		:where(.listing--layout-rows) .listing__fact {
			padding-block: var(--so-space-xs);
			padding-inline: 0;
			border-inline-start: 0;
			border-block-end: 1px solid var(--listing-rule);
		}
		:where(.listing--layout-rows) .listing__foot {
			grid-area: foot;
			align-self: end;
			margin-block-start: 0;
			padding-block: var(--so-space-md) 0;
		}
	}
</style>
