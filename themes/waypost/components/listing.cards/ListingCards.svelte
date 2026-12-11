<script>
	/**
	 * An index of rooms, tours, properties or homes, built to be compared. Each entry is a picture (or, for a home, its
	 * plan) with its status on a solid tag, the title and a summary, then the same labelled facts in the same order on
	 * every entry (a small fact band: Sleeps, Bed, Size), then the price with its basis and a visible cue. The whole
	 * entry is one link. `grid` lines every entry's rows up across a row of cards; `rows` is a ruled comparison: the
	 * picture, the text, the facts in fixed columns and the price at the end, so each fact reads down its column. On a
	 * phone a row puts a small picture beside the title so the facts and price stay near the top.
	 *
	 * Without a picture the entry draws Waypost's contour artwork; a fact with no value leaves its column empty rather
	 * than moving the next fact into its place, and a fact whose label is empty is not shown. Up to four facts: four
	 * stand two by two on a phone.
	 *
	 * The status is a solid tag on the picture's corner; on a plan, or beside a phone row's small picture, it stands
	 * above the title instead, so it never covers the drawing or breaks inside a narrow frame.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = 'Rooms',
		heading = 'Explore the rooms',
		headingLevel = 'h2',
		lead = 'Fourteen rooms across the main house, the loft and the gatehouse. Rates shown are illustrative.',
		columns = '3',
		cardCue = 'View details',
		imageLabel = '',
		factLabel1 = 'Sleeps',
		factLabel2 = 'Bed',
		factLabel3 = 'Size',
		factLabel4 = '',
		leadWith = 'picture',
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

	/** The fact columns, in order: every entry shows its facts under these labels, each in its own column. */
	const slots = $derived(
		[
			['fact1', factLabel1],
			['fact2', factLabel2],
			['fact3', factLabel3],
			['fact4', factLabel4]
		].filter(([, label]) => has(label))
	);
	const factsOf = (item) => slots.map(([field, label], i) => ({ field, label, value: item[field], column: i + 1 })).filter((f) => has(f.value));

	/**
	 * What the status says about the entry: open (a solid square), pending (half filled), closed (an outline, and the
	 * entry muted) or a stage that says nothing about whether it can be had (no mark). The words always say it too.
	 * Left on `auto`, English words decide it: "Under offer" and "Sold STC" are pending (read before "Sold", which
	 * closes), and only "Available", "For sale" or "To let" on its own opens. Any other words claim nothing and show
	 * with no mark.
	 */
	const CLOSED = /^(?:(?:sold|withdrawn|fully booked|unavailable|not available|no availability)\b|let$)/i;
	const PENDING = /^(?:(?:under offer|sold subject to contract|sold stc|sstc|let agreed)\b|reserved$)/i;
	const OPEN = /^(available|for sale|to let)$/i;
	const kindOf = (item) => {
		if (!has(item.status)) return '';
		if (['open', 'pending', 'closed', 'stage'].includes(item.statusKind)) return item.statusKind;
		const words = item.status.trim();
		return PENDING.test(words) ? 'pending' : CLOSED.test(words) ? 'closed' : OPEN.test(words) ? 'open' : 'stage';
	};
	/** The cue's last word goes with its arrow, so a cue that wraps never leaves the arrow, or one word and it, alone. */
	const cueWords = $derived.by(() => {
		const words = String(cardCue ?? '').trim();
		const at = words.lastIndexOf(' ');
		return at < 0 ? ['', words] : [words.slice(0, at + 1), words.slice(at + 1)];
	});
	/** A home's index can lead with its plan, shown whole on a drawing sheet; an entry with no plan keeps its picture. */
	const showsPlan = (item) => leadWith === 'plan' && has(item.plan);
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
	class={[
		'listing',
		'so-section',
		`listing--tone-${variant_tone}`,
		`listing--layout-${variant_layout}`,
		`listing--columns-${columns}`,
		!hasIntro && 'listing--bare',
		`listing--slots-${slots.length}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--listing-slots={Math.max(slots.length, 1)}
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
			<ul class={['listing__list', so_o?.list]} role="list">
				{#each entries as item (item.id)}
					{@const facts = factsOf(item)}
					{@const kind = kindOf(item)}
					{@const plan = showsPlan(item)}
					{@const linked = has(item.link)}
					{@const showCue = linked && has(cardCue)}
					<li class={['listing__item', kind === 'closed' && 'listing__item--closed', plan && 'listing__item--plan', so_o?.item, so_oi?.[item.id]?.item]}>
						<SoLink link={item.link} card="div" class="listing__card">
							<div class={['listing__media', plan && 'listing__media--plan', so_o?.media, so_oi?.[item.id]?.media]}>
								{#if plan}
									<SoImage image={item.plan} sizes="(min-width: 1024px) 320px, (min-width: 768px) 40vw, 100vw" class={['listing__plan', so_o?.plan, so_oi?.[item.id]?.plan]} />
								{:else if has(item.image)}
									<SoImage image={item.image} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" class={['listing__image', so_o?.image, so_oi?.[item.id]?.image]} />
									{#if has(imageLabel)}<span class="listing__image-label">{imageLabel}</span>{/if}
								{:else}
									{@render contour()}
								{/if}
							</div>
							<div class={['listing__body', so_o?.body]}>
								{#if kind}
									<p data-so-text={so_text?.('items.status', item.id)} class={['listing__status', `listing__status--${kind}`, so_o?.status, so_oi?.[item.id]?.status]}>{item.status}</p>
								{/if}
								{#if has(item.kicker)}<p data-so-text={so_text?.('items.kicker', item.id)} class={['listing__kicker', so_o?.kicker]}>{item.kicker}</p>{/if}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['listing__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
								{#if has(item.summary)}<p data-so-text={so_text?.('items.summary', item.id)} class={['listing__summary', so_o?.summary]}>{item.summary}</p>{/if}
							</div>
							{#if facts.length > 0}
								<dl class={['listing__facts', so_o?.facts]}>
									{#each facts as fact (fact.field)}
										<div class={['listing__fact', `listing__fact--${fact.column}`, so_o?.fact]}>
											<dt class="listing__fact-label">{fact.label}</dt>
											<dd data-so-text={so_text?.(`items.${fact.field}`, item.id)} class="listing__fact-value">{fact.value}</dd>
										</div>
									{/each}
								</dl>
							{:else}
								<div class="listing__facts listing__facts--empty"></div>
							{/if}
							<div class="listing__foot">
								{#if has(item.price)}
									<div class="listing__cost">
										<p data-so-text={so_text?.('items.price', item.id)} class={['listing__price', so_o?.price, so_oi?.[item.id]?.price]}>{item.price}</p>
										{#if has(item.priceNote)}<p data-so-text={so_text?.('items.priceNote', item.id)} class={['listing__price-note', so_o?.priceNote]}>{item.priceNote}</p>{/if}
									</div>
								{/if}
								{#if showCue}
									<span class={['listing__cue', so_o?.cue]}><span class="listing__cue-text">{cueWords[0]}<span class="listing__cue-end">{cueWords[1]}<SoIcon name="arrow-right" class="listing__cue-icon" /></span></span></span>
								{/if}
							</div>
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
	/* A list placed straight under a page's title has no intro of its own: it starts close under that title. */
	.listing:where(.listing--bare) {
		padding-block-start: var(--so-space-xl);
	}
	/* A bare row list ends on its last rule, so what follows it on the page is not held off by a whole section's space. */
	.listing:where(.listing--bare.listing--layout-rows) {
		padding-block-end: var(--so-space-2xl);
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
		row-gap: 0;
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
		position: relative;
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	/* The rows of every card in a grid row line up (picture, text, facts and price), whatever the copy length. */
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
	}

	/* The picture, or the plan on its sheet, with the status on a solid tag in its top corner. */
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
	/* A plan is never cropped: it sits whole on a white sheet with a hairline edge, at its own ratio. */
	.listing__media:where(.listing__media--plan) {
		aspect-ratio: 6 / 5;
		background: var(--so-color-surface);
		box-shadow: inset 0 0 0 1px var(--listing-rule);
	}
	:where(.listing__media) :global(.listing__plan) {
		position: absolute;
		inset: var(--so-space-sm);
		display: block;
		width: calc(100% - 2 * var(--so-space-sm));
		height: calc(100% - 2 * var(--so-space-sm));
		object-fit: contain;
	}
	/* A label that travels with every picture, such as "Illustrative rendering": solid, in the end corner. */
	.listing__image-label {
		position: absolute;
		inset-block-end: 0;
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
	/*
	 * The status: words with a square mark on a solid tag in the picture's top corner (the card's corner, where the
	 * picture starts), so it reads the same on any picture or none. On a plan it stands above the title instead.
	 */
	.listing__status {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		max-width: 80%;
		padding: var(--so-space-2xs) var(--so-space-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		overflow-wrap: break-word;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.listing__item--plan) .listing__status {
		position: static;
		align-self: flex-start;
		max-width: none;
		padding: 0;
		background: none;
		color: currentColor;
	}
	.listing__status::before {
		content: '';
		flex: none;
		width: 0.6em;
		height: 0.6em;
		border: 1px solid currentColor;
		background: currentColor;
	}
	.listing__status:where(.listing__status--pending)::before {
		background: linear-gradient(135deg, currentColor 50%, transparent 50%);
	}
	.listing__status:where(.listing__status--closed)::before {
		background: transparent;
	}
	.listing__status:where(.listing__status--stage)::before {
		display: none;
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
	.listing__kicker {
		overflow-wrap: anywhere;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--listing-muted);
	}
	.listing__title {
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	:where(.listing__item--closed) .listing__title {
		color: var(--listing-muted);
	}
	:where(.listing__item--closed) :global(.listing__image) {
		filter: grayscale(0.85);
		opacity: 0.72;
	}
	.listing__summary {
		overflow-wrap: anywhere;
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--listing-muted);
	}

	/* The facts: a small fact band between two hairlines, one column per label, each value under its label. */
	.listing__facts {
		display: grid;
		grid-template-columns: repeat(var(--listing-slots), minmax(0, 1fr));
		align-content: start;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block: 1px solid var(--listing-rule);
	}
	.listing__facts:where(.listing__facts--empty) {
		border-block-end: 0;
	}
	/* Four facts stand two by two in a card, and on a phone in a row. */
	:where(.listing--slots-4) .listing__facts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	:where(.listing--slots-4) .listing__fact:where(.listing__fact--3, .listing__fact--4) {
		grid-row: 2;
		border-block-start: 1px solid var(--listing-rule);
	}
	.listing__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-space-sm);
		border-inline-start: 1px solid var(--listing-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: break-word;
	}
	.listing__fact:where(.listing__fact--1) {
		grid-column: 1;
		padding-inline-start: 0;
		border-inline-start: 0;
	}
	.listing__fact:where(.listing__fact--2) {
		grid-column: 2;
	}
	.listing__fact:where(.listing__fact--3) {
		grid-column: 3;
	}
	.listing__fact:where(.listing__fact--4) {
		grid-column: 4;
	}
	:where(.listing--slots-4) .listing__fact:where(.listing__fact--3) {
		grid-column: 1;
		padding-inline-start: 0;
		border-inline-start: 0;
	}
	:where(.listing--slots-4) .listing__fact:where(.listing__fact--4) {
		grid-column: 2;
	}
	/* Labels are words in sentence case, quieter than the values, so a long one (Bathrooms) still reads as one word. */
	.listing__fact-label {
		color: var(--listing-muted);
	}
	.listing__fact-value {
		overflow-wrap: anywhere;
		margin: 0;
		color: currentColor;
	}

	/* The price and its basis, then the cue at the end edge. */
	.listing__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md) 0;
	}
	/*
	 * In a grid the space between cards belongs to the foot, so the gaps inside a card stay its own. The cue always
	 * stands under the price, at the start edge, so every card in a row ends the same way however wide its price is.
	 */
	:where(.listing--layout-grid) .listing__foot {
		flex-direction: column;
		align-items: flex-start;
		padding-block-end: var(--so-space-xl);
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
		align-self: flex-end;
		min-height: 44px;
		margin-inline-start: auto;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		color: var(--listing-accent);
	}
	:where(.listing--layout-grid) .listing__cue {
		align-self: flex-start;
		margin-inline-start: 0;
	}
	/* A cue that wraps splits into even lines, and its last word never leaves the arrow. */
	.listing__cue-text {
		text-wrap: balance;
	}
	.listing__cue-end {
		white-space: nowrap;
	}
	:where(.listing__cue) :global(.listing__cue-icon) {
		display: inline-block;
		width: 1.1em;
		height: 1.1em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: -0.2em;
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
		:where(.listing--layout-grid) .listing__list {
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

	/*
	 * Rows: a ruled comparison. On a phone a small picture sits beside the title, and the facts and price run the full
	 * width under them; from a tablet the picture leads a wider row; from a desktop every row is one line of columns
	 * (picture, text, facts, price), so each fact reads down its column from row to row.
	 */
	:where(.listing--layout-rows) .listing__list {
		row-gap: 0;
	}
	:where(.listing--layout-rows) .listing__item {
		display: block;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--listing-rule);
	}
	:where(.listing--layout-rows.listing--bare) .listing__item:where(:first-child) {
		border-block-start: 0;
		padding-block-start: 0;
	}
	:where(.listing--layout-rows) .listing__item:where(:last-child) {
		border-block-end: 1px solid var(--listing-rule);
	}
	:where(.listing--layout-rows) :where(.listing__item) :global(.listing__card) {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		grid-template-areas: 'media body' 'facts facts' 'foot foot';
		column-gap: var(--so-space-md);
		align-items: start;
	}
	:where(.listing--layout-rows) .listing__media {
		grid-area: media;
	}
	:where(.listing--layout-rows) .listing__body {
		grid-area: body;
		padding-block: 0 var(--so-space-md);
	}
	/* In a row the status stands above the title, where it has the text column's width, never over the picture. */
	:where(.listing--layout-rows) .listing__status {
		position: static;
		align-self: flex-start;
		max-width: none;
		padding: 0;
		background: none;
		color: currentColor;
	}
	:where(.listing--layout-rows) .listing__facts {
		grid-area: facts;
	}
	:where(.listing--layout-rows) .listing__foot {
		grid-area: foot;
	}
	/* On a phone a row with four facts gives its text more of the width and sets its fact band closer. */
	:where(.listing--layout-rows.listing--slots-4) :where(.listing__item) :global(.listing__card) {
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
	}
	:where(.listing--layout-rows.listing--slots-4) .listing__fact {
		padding-block: var(--so-space-xs);
	}
	:where(.listing--layout-rows) .listing__foot {
		padding-block-start: var(--so-space-sm);
	}
	:where(.listing--layout-rows) .listing__body {
		padding-block-end: var(--so-space-sm);
	}
	@media (min-width: 768px) {
		:where(.listing--layout-rows.listing--slots-4) .listing__facts {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.listing--layout-rows.listing--slots-4) .listing__fact:where(.listing__fact--3, .listing__fact--4) {
			grid-row: 1;
			border-block-start: 0;
		}
		:where(.listing--layout-rows.listing--slots-4) .listing__fact:where(.listing__fact--3) {
			grid-column: 3;
			padding-inline-start: var(--so-space-sm);
			border-inline-start: 1px solid var(--listing-rule);
		}
		:where(.listing--layout-rows.listing--slots-4) .listing__fact:where(.listing__fact--4) {
			grid-column: 4;
		}
		:where(.listing--layout-rows) :where(.listing__item) :global(.listing__card) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			grid-template-areas: 'media body' 'media facts' 'media foot';
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-xl);
		}
		/* Four facts need the width, so the picture leading a tablet row is smaller and sets less of its height. */
		:where(.listing--layout-rows.listing--slots-4) :where(.listing__item) :global(.listing__card) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}
		:where(.listing--layout-rows) .listing__foot {
			align-self: end;
		}
	}
	/*
	 * From a desktop a row is one line of columns. Four facts need more width before their labels fit side by side, so
	 * a row with four keeps the tablet arrangement until 1200 pixels.
	 */
	@media (min-width: 1024px) {
		:where(.listing--layout-rows:not(.listing--slots-4)) :where(.listing__item) :global(.listing__card) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 4fr) minmax(0, 5fr) minmax(0, 3fr);
			grid-template-areas: 'media body facts foot';
			grid-template-rows: auto;
		}
		/* In a row the facts stand as columns of their own, label over value, with no band around them. */
		:where(.listing--layout-rows:not(.listing--slots-4)) .listing__facts {
			border-block: 0;
		}
		:where(.listing--layout-rows:not(.listing--slots-4)) .listing__fact {
			padding-block: 0;
		}
		/* The price and its cue stand together at the end of the row. */
		:where(.listing--layout-rows:not(.listing--slots-4)) .listing__foot {
			flex-direction: column;
			align-items: flex-end;
			align-self: start;
			gap: var(--so-space-sm);
			padding-block: 0;
			text-align: end;
		}
		:where(.listing--layout-rows:not(.listing--slots-4)) .listing__cue {
			align-self: flex-end;
			margin-inline-start: 0;
		}
	}
	@media (min-width: 1200px) {
		:where(.listing--layout-rows.listing--slots-4) :where(.listing__item) :global(.listing__card) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 7fr) minmax(0, 13fr) minmax(0, 8fr);
			grid-template-areas: 'media body facts foot';
			grid-template-rows: auto;
		}
		/* In a row the facts stand as columns of their own, label over value, with no band around them. */
		:where(.listing--layout-rows.listing--slots-4) .listing__facts {
			border-block: 0;
		}
		:where(.listing--layout-rows.listing--slots-4) .listing__fact {
			padding-block: 0;
		}
		/* The price and its cue stand together at the end of the row. */
		:where(.listing--layout-rows.listing--slots-4) .listing__foot {
			flex-direction: column;
			align-items: flex-end;
			align-self: start;
			gap: var(--so-space-sm);
			padding-block: 0;
			text-align: end;
		}
		:where(.listing--layout-rows.listing--slots-4) .listing__cue {
			align-self: flex-end;
			margin-inline-start: 0;
		}
	}
</style>
