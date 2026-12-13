<script>
	/**
	 * The programme board, Pavilion's signature: one joined panel a page opens on. Its cells meet edge to edge inside one
	 * rounded outline: the title cell (who it is, what it offers, the action), the picture, and the details, led by the
	 * date cell, the highlight with the next date or day set large and its time under it, then up to four facts (where,
	 * booking, who for). A fact with a link is a route: the whole cell is the way in.
	 *
	 * Layout arranges the same cells: the details along the foot with the picture last or first; a tall picture beside the
	 * title and its ruled details; a wide picture below or above the two; a picture across the whole opening; a picture that runs to the page's edge beside open details; or a tall picture under an arch. Size is Home's or an inner page's: smaller type, a shorter board. Tone sets the cells' grounds; Squared paper rules the whole
	 * opening as a page of an exercise book, with a margin, and runs the highlighter under the heading. With no
	 * picture the title takes the board's width over its details, and with no date and no facts it is a statement.
	 *
	 * A phone stacks the cells: the picture as a band on top (below the date in Wide picture below), then the title, the
	 * date and the facts as rows. The title comes first in the markup at every width.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open Hands Initiative',
		heading = 'Practical help, close to home',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Food, advice and company for neighbours, run by local volunteers.',
		dateLabel = 'Next open day',
		dateDay = 'Saturday',
		dateTime = '10:00 to 13:00',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		facts = [],
		image = { src: null, alt: '' },
		variant_tone = 'default',
		variant_layout = 'default',
		variant_size = 'default',
		so_text,
		so_editing,
		so_oi = undefined,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	/** Only the facts that say something: an empty value hides its cell, label and all. */
	const factRows = $derived((facts ?? []).filter((fact) => has(fact?.value)));
	/** The date cell is drawn for a date: with no day it is left out, its label and time too. */
	const dated = $derived(has(dateDay));
	const detailed = $derived(dated || factRows.length > 0);
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
	/** A word too long for a narrow cell at the larger detail size, such as an email address. */
	const LONG_WORD = /\S{16,}/;
	const pictured = $derived(!!image?.src);
	/* Every layout's picture runs the full width up to a small desktop, and the wide ones at every width. */
	const pictureSizes = $derived(['stage', 'wide', 'bleed', 'band'].includes(variant_layout) ? '100vw' : '(min-width: 1024px) 60vw, 100vw');
	/* The two columns the split shares the board between: the title and the picture, the title and its details where the
	   picture has a row or the whole ground to itself, and in Ledger the details and the picture. */
	const ruled = $derived(variant_layout === 'ledger');
	/** One band: its title and its day keep their two columns with or without the picture over them. */
	const banded = $derived(variant_layout === 'band' && hasCopy && detailed);
	/** These two put the picture across the top on a tablet, the title and its details side by side under it. */
	const stacks = $derived(pictured && hasCopy && detailed && ['default', 'media-start'].includes(variant_layout));
	const beside = $derived(['stage', 'wide', 'bleed', 'band'].includes(variant_layout));
	/** A hero with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasCopy || detailed || pictured || !!so_editing);
</script>

{#if shown}
<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--size-${variant_size}`,
		pictured ? 'hero--pictured' : 'hero--type',
		detailed && 'hero--detailed',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__board', so_o?.container]}>
		{#if hasCopy}
			<div class={['hero__content', (pictured || banded) && !ruled && so_o?.firstColumn, stacks && so_o?.tabletTitleColumn, so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if hasPrimary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if hasSecondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['hero__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['hero__figure', !beside && so_o?.secondColumn, so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes={pictureSizes} frame={so_px?.media} class={['hero__media', so_o?.media]} />
			</figure>
		{/if}
		{#if detailed}
			<dl class={['hero__details', factRows.length >= 3 && 'hero__details--many', pictured && ruled && so_o?.firstColumn, (pictured || banded) && beside && so_o?.secondColumn, stacks && so_o?.tabletFactsColumn, so_o?.facts]}>
				{#if dated}
					<div class={['hero__date', so_o?.date]}>
						<dt data-so-text={so_text?.('dateLabel')} class={['hero__date-label', !has(dateLabel) && 'so-visually-hidden', so_o?.dateLabel]}>{dateLabel}</dt>
						<dd class="hero__date-value">
							<span data-so-text={so_text?.('dateDay')} class={['hero__day', so_o?.dateDay]}>{dateDay}</span>
							{#if has(dateTime)}<span data-so-text={so_text?.('dateTime')} dir="auto" class={['hero__time', so_o?.dateTime]}>{dateTime}</span>{/if}
						</dd>
					</div>
				{/if}
				{#each facts ?? [] as fact (fact.id)}
					{#if factRows.includes(fact)}
						<div class={['hero__fact', has(fact.link) && 'hero__fact--route', LONG_WORD.test(String(fact.value ?? '')) && 'hero__fact--long', so_o?.fact, so_oi?.[fact.id]?.fact]}>
							<dt data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', !has(fact.label) && 'so-visually-hidden', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</dt>
							<dd class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}><SoLink data-so-text={so_text?.('facts.value', fact.id)} link={fact.link} appearance="plain" class="hero__fact-link">{fact.value}</SoLink></dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
	</div>
</section>
{/if}

<style>
	/* design-lint-allow-component weight-budget: the calendar cell gives the day Pavilion’s date weight so it can be read apart from the title, labels and copy. */
	/* The opening ground, and the colours of the board's cells: the theme's own, each falling back to a core token so the
	   board reads on another theme's site. A tone names other values; the rules below only read them. */
	.hero {
		--hero-title: var(--so-color-board, var(--so-color-surface));
		--hero-title-ink: var(--so-color-on-board, var(--so-color-text));
		--hero-title-muted: var(--so-color-on-board-muted, var(--so-color-muted));
		--hero-link: var(--so-color-board-link, var(--so-color-brand));
		--hero-action: var(--so-color-board-action, var(--so-color-brand));
		--hero-action-ink: var(--so-color-on-board-action, var(--so-color-on-brand));
		--hero-action-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--hero-cell: var(--so-color-strip, var(--so-color-brand));
		--hero-cell-ink: var(--so-color-on-strip, var(--so-color-on-brand));
		--hero-cell-muted: var(--so-color-on-strip-muted, var(--so-color-on-brand));
		--hero-rule: var(--so-color-strip-rule, color-mix(in srgb, var(--so-color-on-brand) 30%, var(--so-color-brand)));
		--hero-pad: var(--so-space-board, var(--so-space-xl));
		padding-block: var(--so-space-lg) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the board centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	/* Brand: the title on the brand colour, its details on white. */
	.hero:where(.hero--tone-brand) {
		--hero-title: var(--so-color-brand);
		--hero-title-ink: var(--so-color-on-brand);
		--hero-title-muted: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--hero-link: var(--so-color-on-brand);
		--hero-action: var(--so-color-on-brand);
		--hero-action-ink: var(--so-color-brand-strong);
		--hero-action-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--hero-cell: var(--so-color-surface);
		--hero-cell-ink: var(--so-color-text);
		--hero-cell-muted: var(--so-color-muted);
		--hero-rule: var(--so-color-border);
	}
	/* Dark: the whole opening on the dark ground, the cells a step lighter than it. */
	.hero:where(.hero--tone-inverse) {
		--hero-title: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-title-ink: var(--so-color-on-inverse);
		--hero-title-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--hero-link: var(--so-color-on-inverse);
		--hero-action: var(--so-color-on-inverse);
		--hero-action-ink: var(--so-color-inverse);
		--hero-action-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--hero-cell: var(--so-color-brand);
		--hero-cell-ink: var(--so-color-on-brand);
		--hero-cell-muted: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--hero-rule: color-mix(in srgb, var(--so-color-on-brand) 28%, var(--so-color-brand));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Board part: the cells, edge to edge in one outline. Stacked up to tablet; its split is how many of twelve
	   columns the title takes beside the picture. */
	.hero__board {
		--hero-split: 6;
		--hero-tablet-split: 7;
		--hero-bleed-reveal: 100;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--hero-title);
	}

	/* The title cell. Its gap is a label's step to the heading; each larger step is the element's own top margin. */
	.hero__content {
		--so-surface-ink: var(--hero-link);
		--so-surface-ink-text: var(--hero-title);
		--so-surface-ink-hover: var(--hero-link);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		display: flex;
		flex-direction: column;
		align-items: start;
		justify-content: center;
		gap: var(--so-space-xs);
		min-width: 0;
		padding: var(--hero-pad);
		background: var(--hero-title);
		color: var(--hero-title-ink);
	}
	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-link);
	}
	.hero__heading {
		max-width: 16em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	.hero__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--hero-title-muted);
	}

	/* The primary action, then the route: a text link with its arrow. A phone stretches the primary across the cell. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs) var(--so-space-lg);
		width: 100%;
		margin-block-start: var(--so-space-md);
	}
	:where(.hero__actions) :global(.hero__action) {
		--so-btn-bg: var(--hero-action);
		--so-btn-fg: var(--hero-action-ink);
		--so-btn-bg-hover: var(--hero-action-hover);
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__route) {
		align-self: start;
		min-height: 44px;
		padding-block: var(--so-space-md);
		color: var(--hero-link);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
	}
	:where(.hero__actions) :global(.hero__route)::after,
	:where(.hero__fact--route) :global(.hero__fact-link)::before {
		display: inline-block;
		content: '→';
		content: '→' / '';
		margin-inline-start: var(--so-space-xs);
	}
	:where(.hero__actions) :global(.hero__route:where(:dir(rtl)))::after,
	:where(.hero__fact--route) :global(.hero__fact-link:where(:dir(rtl)))::before {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__actions) :global(.hero__route:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.hero__note {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--hero-title-muted);
	}

	/* The picture cell: the photograph fills it to the board's own edge. Its minimum height is its shape stacked. */
	.hero__figure {
		position: relative;
		order: -1;
		min-width: 0;
		min-height: 13rem;
		overflow: hidden;
		background: color-mix(in srgb, currentColor 8%, transparent);
	}
	:where(.hero__figure) :global(.hero__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: cover;
		object-position: inherit;
	}

	/* The details: the date cell, then the facts. Rows on a phone, parted by the cell's own rule. */
	.hero__details {
		--hero-arch-overlap: 100;
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--hero-cell);
		color: var(--hero-cell-ink);
	}
	.hero__date {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--so-space-xs);
		min-width: 0;
		padding: var(--so-space-md) var(--hero-pad);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.hero__date-label,
	.hero__fact-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.hero__date-value {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		font-variant-numeric: tabular-nums;
	}
	.hero__day {
		font-family: var(--so-text-date-family, var(--so-text-stat-family));
		font-size: var(--so-text-date-size, var(--so-text-stat-size));
		line-height: var(--so-text-date-line-height, var(--so-text-stat-line-height));
		font-weight: var(--so-text-date-weight, var(--so-text-stat-weight));
		letter-spacing: var(--so-text-date-tracking, var(--so-text-stat-tracking));
		font-variant-numeric: lining-nums;
	}
	.hero__time {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: 1.25;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.hero__fact {
		position: relative;
		display: grid;
		grid-template-columns: minmax(5.5rem, 30%) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
		min-width: 0;
		padding: var(--so-space-md) var(--hero-pad);
	}
	.hero__fact--route {
		min-height: 44px;
	}
	.hero__fact-value:where(.so-visually-hidden + *) {
		grid-column: 1 / -1;
	}
	.hero__fact:where(:not(:first-child)) {
		border-block-start: 1px solid var(--hero-rule);
	}
	.hero__fact:where(.hero__date + *) {
		border-block-start-color: transparent;
	}
	.hero__fact-label {
		color: var(--hero-cell-muted);
	}
	.hero__fact-value {
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.35;
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
		white-space: pre-line;
		text-wrap: balance;
		font-variant-numeric: tabular-nums;
	}
	/* A route's cell is its link: the link's box is stretched over it, its arrow after the words, its ring drawn inside. */
	:where(.hero__fact--route) :global(.hero__fact-link) {
		display: block;
		/* The actual link also reaches 44px, even when an owner reduces the cell padding. */
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
		min-width: min(44px, 100%);
		min-height: 44px;
	}
	/* Floated to the cell's end, out of the words' flow, so the hover underline stays on the words. */
	:where(.hero__fact--route) :global(.hero__fact-link)::before {
		float: inline-end;
	}
	:where(.hero__fact--route) :global(.hero__fact-link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.hero__fact--route) :global(.hero__fact-link:where(:focus-visible)) {
		outline: none;
	}
	.hero__fact:where(:has(:global(.hero__fact-link:focus-visible))) {
		outline: 2px solid var(--hero-cell-ink);
		outline-offset: -5px;
	}
	@media (hover: hover) {
		.hero__fact:where(.hero__fact--route:hover) {
			background: color-mix(in srgb, var(--hero-cell-ink) 8%, var(--hero-cell));
		}
		:where(.hero__fact--route:hover) :global(.hero__fact-link) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero__actions) :global(.hero__route) {
			align-self: auto;
		}
	}

	/* Full-width picture: no ground shows round it, and the panel meets the next section. */
	.hero:where(.hero--layout-bleed.hero--pictured) {
		position: relative;
		isolation: isolate;
		padding-block: 0;
	}
	@media (max-width: 767.98px) {
		.hero:where(.hero--layout-bleed.hero--pictured) {
			padding-inline: 0;
		}
		.hero__board:where(.hero--layout-bleed.hero--pictured *) {
			border-radius: 0;
		}
		.hero__figure:where(.hero--layout-bleed *) {
			min-height: 18rem;
		}
	}
	/* Ledger and Wide picture below: the title stands on the opening ground itself, on the page's own edge. In Ledger
	   the details are one ruled list in the board's detail colour. */
	.hero:where(.hero--layout-ledger, .hero--layout-stage) {
		--hero-title: transparent;
		--hero-title-ink: currentColor;
		--hero-title-muted: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.hero:where(:is(.hero--layout-ledger, .hero--layout-stage):is(.hero--tone-brand, .hero--tone-inverse)) {
		--hero-title-muted: currentColor;
	}
	.hero:where(:is(.hero--layout-ledger, .hero--layout-stage).hero--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.hero__board:where(.hero--layout-ledger *, .hero--layout-stage *) {
		border-radius: 0;
	}
	.hero__content:where(.hero--layout-ledger *, .hero--layout-stage *) {
		padding: 0 0 var(--so-space-lg);
	}
	.hero__figure:where(.hero--layout-ledger *) {
		margin-block-end: var(--so-space-lg);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	.hero__details:where(.hero--layout-ledger *) {
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		overflow: hidden;
	}
	.hero__fact:where(.hero--layout-ledger *) {
		padding: var(--so-space-md);
	}
	.hero__fact-value:where(.hero--layout-ledger *) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* Wide picture below: the date is the largest thing in the opening at every width. */
	.hero__day:where(.hero--layout-stage *) {
		font-size: calc(1.4 * var(--so-text-date-size, var(--so-text-stat-size)));
	}

	/* Wide picture below: stacked too, the date follows the title before the picture. */
	.hero__figure:where(.hero--layout-stage *) {
		order: 1;
	}

	/* From tablet the board is laid out: the title and the picture share its width by the split, the details run along
	   its foot as cells side by side, the date's the widest. */
	@media (min-width: 768px) {
		:where(.hero--pictured) .hero__board {
			display: grid;
			grid-template-columns: calc(100% * var(--hero-split) / 12) minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr) auto;
			min-height: 30rem;
		}
		:where(.hero--pictured) .hero__content {
			grid-area: 1 / 1;
		}
		.hero__figure {
			grid-area: 1 / 2;
			order: 0;
			min-height: 18rem;
		}
		:where(.hero--pictured) .hero__details {
			grid-area: 2 / 1 / auto / -1;
		}
		.hero__details {
			flex-direction: row;
		}
		/* The date cell ends where the title's does, so the board's cells share one line down the middle. */
		.hero__date {
			flex: 0 0 calc(100% * var(--hero-split) / 12);
			padding-block: var(--so-space-lg);
		}
		:where(.hero--layout-media-start) .hero__date {
			flex-basis: calc(100% * (12 - var(--hero-split)) / 12);
		}
		.hero__date:where(:only-child) {
			flex: 1 0 auto;
		}
		.hero__fact {
			flex: 1 1 0;
			display: flex;
			flex-direction: column;
			align-items: stretch;
			justify-content: center;
			gap: var(--so-space-xs);
			padding: var(--so-space-lg);
		}
		.hero__fact:where(:first-child) {
			padding-inline-start: var(--hero-pad);
		}
		.hero__fact:where(:not(:first-child)) {
			border-block-start: 0;
			border-inline-start: 1px solid var(--hero-rule);
		}
		.hero__fact:where(.hero__date + *) {
			border-inline-start-color: transparent;
		}
		/* Picture first: the title keeps its share, at the end. */
		:where(.hero--layout-media-start.hero--pictured) .hero__board {
			grid-template-columns: minmax(0, 1fr) calc(100% * var(--hero-split) / 12);
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-area: 1 / 2;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-area: 1 / 1;
		}
		/* Wide picture below or above: the title and its details side by side, the picture the board's width. */
		:where(.hero--layout-stage.hero--pictured) .hero__board {
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--layout-stage.hero--pictured) .hero__details {
			grid-area: 1 / 2;
		}
		:where(.hero--layout-stage) .hero__figure {
			grid-area: 2 / 1 / auto / -1;
			order: 0;
			border-radius: var(--so-radius-board, var(--so-radius-lg));
			border-start-end-radius: 0;
		}
		:where(.hero--layout-stage.hero--pictured) .hero__details {
			border-radius: var(--so-radius-board, var(--so-radius-lg)) var(--so-radius-board, var(--so-radius-lg)) 0 0;
			overflow: hidden;
		}
		:where(.hero--layout-stage) .hero__content {
			padding-block: var(--so-space-md) var(--so-space-xl);
			padding-inline: 0 var(--so-space-xl);
		}
		:where(.hero--layout-wide) .hero__figure {
			grid-area: 1 / 1 / auto / -1;
			object-position: 50% 30%;
		}
		:where(.hero--layout-wide.hero--pictured) .hero__content {
			grid-area: 2 / 1;
		}
		:where(.hero--layout-wide.hero--pictured) .hero__details {
			grid-area: 2 / 2;
		}
		/* Details beside the title are a column again: the date takes the spare height, the facts are rows. */
		:where(.hero--pictured:is(.hero--layout-stage, .hero--layout-wide, .hero--layout-bleed)) .hero__details {
			flex-direction: column;
		}
		:where(.hero--pictured:is(.hero--layout-stage, .hero--layout-wide, .hero--layout-bleed)) .hero__date {
			flex: 1 0 auto;
		}
		:where(.hero--pictured:is(.hero--layout-stage, .hero--layout-wide, .hero--layout-bleed)) .hero__fact {
			flex: 0 0 auto;
			display: grid;
			padding: var(--so-space-md) var(--hero-pad);
			border-inline-start: 0;
		}
		:where(.hero--pictured.hero--layout-wide) .hero__fact {
			flex: 1 0 auto;
			align-items: center;
		}
		:where(.hero--pictured:is(.hero--layout-stage, .hero--layout-wide, .hero--layout-bleed)) .hero__fact:where(:not(:first-child, .hero__date + *)) {
			border-block-start: 1px solid var(--hero-rule);
		}
		/* Full-width picture: the picture is the whole opening, edge to edge, and the title and its details rise from its
		   foot as one panel. */
		.hero:where(.hero--layout-bleed.hero--pictured) {
			padding-block: 0;
		}
		:where(.hero--layout-bleed.hero--pictured) .hero__board {
			grid-template-rows: auto;
			align-content: end;
			/* The room above the panel, where the picture is seen whole: more words grow the board, never the panel over it. */
			padding-block-start: calc(clamp(17rem, 24vw, 22rem) * var(--hero-bleed-reveal) / 100);
			overflow: visible;
			background: none;
		}
		:where(.hero--layout-bleed) .hero__figure {
			position: absolute;
			z-index: -1;
			grid-area: auto;
			inset: 0;
			min-height: 0;
			/* The panel covers the picture's foot, so the picture keeps its top: heads and faces stay above the panel. */
			object-position: 50% 18%;
		}
		:where(.hero--layout-bleed.hero--pictured) .hero__content {
			border-start-start-radius: var(--so-radius-board, var(--so-radius-lg));
		}
		:where(.hero--layout-bleed.hero--pictured) .hero__details {
			grid-area: 1 / 2;
			border-start-end-radius: var(--so-radius-board, var(--so-radius-lg));
			overflow: hidden;
		}
		/* Ledger: the title stands on the opening ground over its details, a ruled list that runs into the picture's side
		   as one surface, and the picture is as tall as the two. */
		:where(.hero--layout-ledger.hero--pictured) .hero__board {
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--layout-ledger) .hero__figure {
			grid-area: 1 / 2 / span 2;
			margin: 0;
			border-end-start-radius: 0;
		}
		:where(.hero--layout-ledger.hero--pictured) .hero__details {
			grid-area: 2 / 1;
			border-start-end-radius: 0;
			border-end-end-radius: 0;
		}
		:where(.hero--layout-ledger) .hero__details {
			flex-direction: column;
		}
		:where(.hero--layout-ledger) .hero__content {
			padding: 0 0 var(--so-space-xl);
			padding-inline-end: var(--so-space-xl);
		}
		:where(.hero--layout-ledger) .hero__fact {
			flex: 1 0 auto;
			display: grid;
			grid-template-columns: minmax(8rem, 34%) minmax(0, 1fr);
			align-items: center;
			min-height: 4.5rem;
			padding: var(--so-space-md) var(--so-space-lg);
			border-inline-start: 0;
		}
		:where(.hero--layout-ledger) .hero__fact:where(:not(:first-child)) {
			border-block-start: 1px solid var(--hero-rule);
		}
		/* No picture: the statement across the board, its details along the foot. */
		:where(.hero--type) .hero__content {
			padding-block: calc(1.5 * var(--hero-pad));
		}
		:where(.hero--type) .hero__heading {
			max-width: 18em;
		}
	}

	/* From desktop the board fills the first screen under the header. */
	@media (min-width: 1024px) {
		.hero:where(:not(.hero--layout-bleed.hero--pictured)) {
			padding-block: var(--so-space-xl) var(--so-space-section);
		}
		:where(.hero--pictured) .hero__board {
			min-height: 37rem;
		}
		:where(.hero--pictured:is(.hero--layout-wide, .hero--layout-stage, .hero--layout-ledger)) .hero__board {
			min-height: 40.5rem;
		}
		:where(.hero--pictured.hero--layout-bleed) .hero__board {
			min-height: 45.375rem;
		}
		:where(.hero--pictured:is(.hero--layout-bleed, .hero--layout-stage)) .hero__time,
		:where(.hero--pictured.hero--layout-stage) .hero__fact-value {
			font-size: var(--so-text-h3-size);
		}
		:where(.hero--pictured.hero--layout-stage) .hero__fact {
			padding-block: var(--so-space-md);
		}
		:where(.hero--pictured.hero--layout-bleed) .hero__day {
			font-size: calc(1.35 * var(--so-text-date-size, var(--so-text-stat-size)));
		}
		:where(.hero--layout-wide) .hero__content {
			padding-block: var(--so-space-xl);
		}
		.hero__actions {
			margin-block-start: var(--so-space-lg);
		}
		.hero__lead {
			margin-block-start: var(--so-space-md);
		}
		:where(.hero--layout-stage) .hero__day {
			font-size: calc(1.9 * var(--so-text-date-size, var(--so-text-stat-size)));
		}
	}

	/*
	 * On a phone the title comes straight after a short band of the picture, so the first words say what the site is for;
	 * the date follows it and the other facts follow that. In Ledger a band of the picture heads the list, as one
	 * surface with it.
	 */
	@media (max-width: 767.98px) {
		:where(.hero--pictured) .hero__figure {
			min-height: clamp(9.5rem, 42vw, 18rem);
			/* A band is shallow, so it keeps to the upper part of the picture, where the faces are. */
			object-position: 50% 24%;
		}
		:where(.hero--pictured:not(.hero--layout-ledger, .hero--layout-stage)) .hero__details {
			display: contents;
		}
		:where(.hero--pictured:not(.hero--layout-ledger, .hero--layout-stage)) :is(.hero__content, .hero__date) {
			order: 1;
		}
		:where(.hero--pictured:not(.hero--layout-ledger, .hero--layout-stage)) .hero__fact {
			order: 2;
			background: var(--hero-cell);
			color: var(--hero-cell-ink);
		}
		:where(.hero--layout-ledger) .hero__figure {
			order: 1;
			min-height: clamp(10rem, 48vw, 18rem);
			margin: 0;
			border-end-start-radius: 0;
			border-end-end-radius: 0;
			object-position: 50% 40%;
		}
		:where(.hero--layout-ledger.hero--pictured) .hero__details {
			order: 2;
			border-start-start-radius: 0;
			border-start-end-radius: 0;
		}
	}
	/* On a tablet two columns would cut the picture to a tall sliver: it runs across the board, over the title and its
	   details side by side. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		/* Details beside the title are narrow here: each label sits over its value. */
		:where(.hero--pictured:is(.hero--layout-stage, .hero--layout-wide, .hero--layout-bleed)) .hero__fact {
			display: flex;
			align-items: stretch;
			gap: var(--so-space-xs);
		}
		/* Ledger: the picture keeps beside the title alone, and the list runs across under both. */
		:where(.hero--layout-ledger.hero--pictured) .hero__figure {
			grid-area: 1 / 2;
			border-end-end-radius: 0;
		}
		:where(.hero--layout-ledger.hero--pictured) .hero__details {
			grid-area: 2 / 1 / auto / -1;
			border-end-end-radius: var(--so-radius-board, var(--so-radius-lg));
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__board {
			grid-template-columns: calc(100% * var(--hero-tablet-split) / 12) minmax(0, 1fr);
			grid-template-rows: clamp(21rem, 45vw, 25rem) auto;
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__figure {
			grid-area: 1 / 1 / auto / -1;
			/* Heads and faces stay inside a band this wide. */
			object-position: 50% 20%;
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__content {
			grid-area: 2 / 1;
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__details {
			grid-area: 2 / 2;
			flex-direction: column;
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__date {
			flex: 1 0 auto;
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__fact {
			flex: 0 0 auto;
			border-inline-start: 0;
			padding: var(--so-space-md) var(--hero-pad);
		}
		:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start)) .hero__fact:where(:not(:first-child, .hero__date + *)) {
			border-block-start: 1px solid var(--hero-rule);
		}
	}

	/*
	 * Picture to the edge: the picture runs from the board's split to the edge of the page, the section's full height;
	 * the title and its details stand open on the opening ground, the details ruled.
	 */
	.hero:where(.hero--layout-aside) {
		--hero-title: transparent;
		--hero-title-ink: currentColor;
		--hero-title-muted: var(--so-color-on-opening-muted, var(--so-color-muted));
		--hero-cell: transparent;
		--hero-cell-ink: currentColor;
		--hero-cell-muted: var(--so-color-on-opening-muted, var(--so-color-muted));
		--hero-rule: color-mix(in srgb, currentColor 26%, transparent);
	}
	.hero:where(.hero--layout-aside:is(.hero--tone-brand, .hero--tone-inverse)) {
		--hero-title-muted: currentColor;
		--hero-cell-muted: currentColor;
	}
	.hero:where(.hero--layout-aside.hero--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.hero__board:where(.hero--layout-aside *) {
		border-radius: 0;
		overflow: visible;
	}
	.hero__content:where(.hero--layout-aside *) {
		padding: 0 0 var(--so-space-lg);
	}
	.hero__details:where(.hero--layout-aside *) {
		border-block: 1px solid var(--hero-rule);
	}
	.hero__fact:where(.hero--layout-aside *) {
		padding: var(--so-space-md) 0;
	}
	.hero__date:where(.hero--layout-aside *) {
		padding: var(--so-space-md);
	}
	@media (max-width: 767.98px) {
		.hero:where(.hero--layout-aside.hero--pictured) {
			padding-block-start: 0;
		}
		.hero__figure:where(.hero--layout-aside *) {
			order: -1;
			min-height: clamp(12rem, 62vw, 22rem);
			margin-inline: calc(-1 * var(--so-container-gutter));
			margin-block-end: var(--so-space-lg);
		}
		.hero__content:where(.hero--layout-aside.hero--pictured *) {
			order: 0;
		}
		.hero__details:where(.hero--layout-aside.hero--pictured *) {
			display: flex;
			order: 1;
		}
		.hero__fact:where(.hero--layout-aside *) {
			background: none;
		}
	}
	@media (min-width: 768px) {
		.hero:where(.hero--layout-aside.hero--pictured) {
			--hero-aside-gap: clamp(var(--so-space-lg), 6vw - 1.5rem, var(--so-space-2xl));
			position: relative;
		}
		.hero__board:where(.hero--layout-aside.hero--pictured *) {
			grid-template-rows: auto auto;
			align-content: center;
		}
		.hero__figure:where(.hero--layout-aside *) {
			position: absolute;
			inset-block: 0;
			inset-inline-end: 0;
			/* From the end of the title's share of the content width to the page's own edge. */
			inset-inline-start: calc(max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2) + min(100% - 2 * var(--so-container-gutter), var(--so-container-content)) * var(--hero-split) / 12);
			min-height: 0;
		}
		/* The room before the picture is inside the title's share, and shows the opening's own ground, not the title's. */
		.hero__content:where(.hero--layout-aside.hero--pictured *) {
			border-inline-end: var(--hero-aside-gap) solid transparent;
			background-clip: padding-box;
		}
		.hero__details:where(.hero--layout-aside.hero--pictured *) {
			margin-inline-end: var(--hero-aside-gap);
		}
		.hero__details:where(.hero--layout-aside *) {
			container: hero-facts / inline-size;
			flex-direction: column;
		}
		.hero__details:where(.hero--layout-aside.hero--pictured *) {
			grid-area: 2 / 1;
		}
		.hero__date:where(.hero--layout-aside *) {
			flex: none;
		}
		.hero__fact:where(.hero--layout-aside *) {
			flex: none;
			display: grid;
			align-items: baseline;
			padding: var(--so-space-md) 0;
			border-inline-start: 0;
		}
		.hero__fact:where(.hero--layout-aside :not(:first-child)) {
			border-block-start: 1px solid var(--hero-rule);
		}
	}

	/* On a narrow split, give the destination the whole line under its label. */
	@container hero-facts (max-width: 22rem) {
		.hero__fact {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xs);
		}
		.hero__fact-value:where(.hero__fact--long *) {
			font-size: var(--so-text-small-size);
		}
	}

	/* Ledger with no picture: the title and the list side by side, the list the wider. */
	@media (min-width: 900px) {
		.hero__board:where(.hero--layout-ledger.hero--type.hero--detailed *) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		.hero__content:where(.hero--layout-ledger.hero--type.hero--detailed *) {
			padding-block: var(--so-space-lg);
			padding-inline: 0;
		}
	}

	/*
	 * An inner page: the same board at a page's scale. The title takes the page title's size, and the board is as tall
	 * as its cells and its picture need, so the page's own content starts on the first screen.
	 */
	.hero__heading:where(.hero--size-page *) {
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.hero__fact-value:where(.hero--size-page.hero--layout-ledger *) {
		font-size: calc(0.92 * var(--so-text-h3-size));
	}
	@media (min-width: 768px) {
		.hero__board:where(.hero--size-page.hero--pictured *) {
			min-height: 24rem;
		}
		.hero__fact:where(.hero--size-page.hero--layout-ledger *) {
			min-height: 4rem;
			padding-block: var(--so-space-md);
		}
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--size-page:not(.hero--layout-bleed.hero--pictured)) {
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		.hero__board:where(.hero--size-page.hero--pictured *) {
			min-height: 28rem;
		}
		.hero__board:where(.hero--size-page.hero--pictured:is(.hero--layout-wide, .hero--layout-stage) *) {
			min-height: 34rem;
		}
		.hero__board:where(.hero--size-page.hero--pictured.hero--layout-bleed *) {
			min-height: 36rem;
			padding-block-start: calc(clamp(15rem, 21vw, 19rem) * var(--hero-bleed-reveal) / 100);
		}
		.hero__board:where(.hero--size-page.hero--pictured.hero--layout-aside *) {
			min-height: 32rem;
		}
	}

	/* A full-width picture's details with no date: the facts share the panel's height. */
	@media (min-width: 768px) {
		.hero__fact:where(.hero--layout-bleed.hero--pictured .hero__details:not(:has(.hero__date)) *) {
			flex: 1 0 auto;
			align-items: center;
			align-content: center;
		}
	}

	/* Date beside the title with no picture: the title on the opening ground, the date and its details in one panel beside it. */
	@media (min-width: 900px) {
		.hero__board:where(.hero--layout-stage.hero--type.hero--detailed *) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		.hero__details:where(.hero--layout-stage.hero--type *) {
			flex-direction: column;
		}
		.hero__fact:where(.hero--layout-stage.hero--type *) {
			flex: none;
			align-items: baseline;
			border-inline-start: 0;
			border-block-start: 1px solid var(--hero-rule);
		}
	}

	/* On a phone a short value stays next to its label. A longer one can drop below it. */
	@media (max-width: 767.98px) {
		.hero__fact {
			display: flex;
			flex-wrap: wrap;
		}
		.hero__fact-label {
			flex: 0 0 max(5.5rem, 30%);
		}
		.hero__fact-value {
			flex: 1 1 min(100%, 10rem);
			min-width: 0;
			max-width: 100%;
		}
	}

	/*
	 * Ledger with a picture: the details are the opening. The title runs across the opening ground; under it the routes
	 * are one solid column from the page's edge, set large, and the picture has the rest of the width to the other edge.
	 * On a phone the picture stands between the title and the list, joined to the list's top edge.
	 */
	.hero__fact-value:where(.hero--layout-ledger.hero--pictured *) {
		font-size: calc(1.15 * var(--so-text-h3-size));
		line-height: 1.15;
	}
	@media (max-width: 767.98px) {
		.hero__figure:where(.hero--layout-ledger.hero--pictured *) {
			order: 1;
			min-height: clamp(14rem, 68vw, 20rem);
			border-radius: var(--so-radius-board, var(--so-radius-lg)) var(--so-radius-board, var(--so-radius-lg)) 0 0;
			object-position: 50% 32%;
		}
		.hero__details:where(.hero--layout-ledger.hero--pictured *) {
			order: 2;
			border-radius: 0 0 var(--so-radius-board, var(--so-radius-lg)) var(--so-radius-board, var(--so-radius-lg));
		}
		/* The panorama's lower edge is what the panel covers on a wide screen: on a phone the band keeps to the people. */
		.hero__figure:where(.hero--layout-bleed.hero--pictured *) {
			min-height: clamp(9rem, 42vw, 14rem);
			object-position: 50% 8%;
		}
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--layout-ledger.hero--pictured) {
			container-type: inline-size;
			padding: 0;
		}
		.hero__board:where(.hero--layout-ledger.hero--pictured *) {
			/* From the content's edge to the page's: the list and the picture run out over it on either side. */
			--hero-edge: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2);
			grid-template-columns: calc(100% * var(--hero-split) / 12) minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr);
			max-width: none;
			min-height: 45.5rem;
			padding-inline: var(--hero-edge);
		}
		.hero__content:where(.hero--layout-ledger.hero--pictured *) {
			grid-area: 1 / 1 / auto / -1;
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--so-space-2xl);
			align-items: end;
			align-content: center;
			padding: var(--so-space-lg) 0;
		}
		.hero__content:where(.hero--layout-ledger.hero--pictured *) > :where(:not(.hero__lead, .hero__actions)) {
			grid-column: 1 / -1;
		}
		.hero__actions:where(.hero--layout-ledger.hero--pictured *) {
			grid-column: 2;
			margin: 0;
		}
		.hero__heading:where(.hero--layout-ledger.hero--pictured *) {
			max-width: none;
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			text-wrap: pretty;
		}
		.hero__lead:where(.hero--layout-ledger.hero--pictured *) {
			margin-block-start: var(--so-space-xs);
		}
		.hero__figure:where(.hero--layout-ledger.hero--pictured *) {
			grid-area: 2 / 2;
			margin-inline-end: calc(-1 * var(--hero-edge));
			border-radius: 0;
			object-position: 50% 45%;
		}
		.hero__details:where(.hero--layout-ledger.hero--pictured *) {
			display: grid;
			grid-area: 2 / 1;
			grid-template-columns: var(--hero-edge) minmax(0, 1fr);
			margin-inline-start: calc(-1 * var(--hero-edge));
			grid-auto-rows: minmax(0, 1fr);
			border-radius: 0;
		}
		.hero__fact:where(.hero--layout-ledger.hero--pictured *) {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			align-content: center;
			row-gap: var(--so-space-xs);
			column-gap: 0;
			padding-block: var(--so-space-md);
			padding-inline: 0 var(--so-space-xl);
		}
		.hero__fact-label:where(.hero--layout-ledger.hero--pictured *),
		.hero__fact-value:where(.hero--layout-ledger.hero--pictured *) {
			grid-column: 2;
		}
		.hero__fact-value:where(.hero--layout-ledger.hero--pictured *) {
			font-size: var(--so-text-h2-size);
		}
	}

	/*
	 * Stage, from desktop: the date leads. It takes the start side and the larger share, as large as its cell, with the
	 * details joined under it as cells side by side; the title stands beside it on the opening ground.
	 */
	@media (min-width: 1024px) {
		.hero__board:where(.hero--layout-stage.hero--pictured *) {
			grid-template-columns: minmax(0, 1fr) calc(100% * var(--hero-split) / 12);
		}
		.hero__content:where(.hero--layout-stage.hero--pictured *) {
			grid-area: 1 / 2;
			padding-inline: var(--so-space-2xl) 0;
		}
		.hero__heading:where(.hero--layout-stage.hero--pictured *) {
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *) {
			grid-area: 1 / 1;
			flex-flow: row wrap;
		}
		.hero__date:where(.hero--layout-stage.hero--pictured *) {
			container-type: inline-size;
			flex: 1 0 100%;
			padding: var(--so-space-lg) var(--so-space-xl);
		}
		.hero__day:where(.hero--layout-stage.hero--pictured *) {
			/* As large as the date is set, down to what keeps a month whole where the title takes the larger share. */
			font-size: min(3.5 * var(--so-text-date-size, var(--so-text-stat-size)), (31 + 10 * max(0, 7 - var(--hero-split))) * 1cqi);
			line-height: 0.86;
		}
		.hero__fact:where(.hero--layout-stage.hero--pictured *) {
			display: flex;
			flex: 1 1 0;
			flex-direction: column;
			align-items: stretch;
			justify-content: center;
			gap: var(--so-space-xs);
			border-block-start: 0;
			border-inline-start: 1px solid var(--hero-rule);
			padding: var(--so-space-md) var(--so-space-lg);
		}
		.hero__fact:where(.hero--layout-stage.hero--pictured .hero__date + *) {
			border-inline-start: 0;
			padding-inline-start: var(--so-space-xl);
		}
		.hero__fact-value:where(.hero--layout-stage.hero--pictured *) {
			font-size: var(--so-text-body-size);
		}
		.hero__figure:where(.hero--layout-stage.hero--pictured *) {
			border-start-start-radius: 0;
			border-start-end-radius: var(--so-radius-board, var(--so-radius-lg));
		}
	}

	/* Wide picture above: tall enough for the picture to show what is happening in it. */
	@media (min-width: 1024px) {
		.hero__board:where(.hero--layout-wide.hero--pictured.hero--size-default *) {
			min-height: 43rem;
		}
		.hero__figure:where(.hero--layout-wide *) {
			object-position: 50% 42%;
		}
	}
	/* On a tablet the title has the full width, and under it the date fills one cell with the facts ruled beside it. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.hero__board:where(.hero--layout-stage.hero--pictured *) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto auto;
		}
		.hero__content:where(.hero--layout-stage.hero--pictured *) {
			grid-area: 1 / 1;
			padding: 0 0 var(--so-space-xl);
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *) {
			grid-area: 2 / 1;
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *):where(:has(> .hero__date + .hero__fact)) {
			--hero-fact-rows: 1;
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *):where(:has(> :nth-child(3))) {
			--hero-fact-rows: 2;
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *):where(:has(> :nth-child(4))) {
			--hero-fact-rows: 3;
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *):where(:has(> :nth-child(5))) {
			--hero-fact-rows: 4;
		}
		.hero__details:where(.hero--layout-stage.hero--pictured *):where(:has(> :nth-child(6))) {
			--hero-fact-rows: 6;
		}
		.hero__date:where(.hero--layout-stage.hero--pictured *) {
			grid-row: 1 / span var(--hero-fact-rows, 1);
		}
		.hero__day:where(.hero--layout-stage.hero--pictured *) {
			font-size: calc(2.4 * var(--so-text-date-size, var(--so-text-stat-size)));
			line-height: 0.9;
		}
		.hero__fact:where(.hero--layout-stage.hero--pictured *) {
			justify-content: center;
		}
		.hero__figure:where(.hero--layout-stage.hero--pictured *) {
			grid-area: 3 / 1;
			border-start-end-radius: 0;
			border-start-start-radius: 0;
		}
	}
	/* On a phone the date opens the page, the title follows it, then the picture and the facts as one panel. */
	@media (max-width: 767.98px) {
		.hero__details:where(.hero--layout-stage.hero--pictured:has(.hero__date) *) {
			display: contents;
		}
		.hero__date:where(.hero--layout-stage.hero--pictured *) {
			order: -1;
			margin-block-end: var(--so-space-lg);
			border-radius: var(--so-radius-board, var(--so-radius-lg));
		}
		.hero__day:where(.hero--layout-stage.hero--pictured *) {
			font-size: calc(1.75 * var(--so-text-date-size, var(--so-text-stat-size)));
			line-height: 0.95;
		}
		.hero__figure:where(.hero--layout-stage.hero--pictured:has(.hero__date) *) {
			order: 1;
			min-height: 11rem;
			border-end-start-radius: 0;
			border-end-end-radius: 0;
		}
		.hero__fact:where(.hero--layout-stage.hero--pictured:has(.hero__date) *) {
			order: 2;
			background: var(--hero-cell);
			color: var(--hero-cell-ink);
		}
	}

	/* A detail with one long unbroken word, such as an email address, has the cell's whole width under its label. */
	@media (max-width: 767.98px) {
		.hero__fact-label:where(.hero__fact--long *),
		.hero__fact-value:where(.hero__fact--long *) {
			flex: 1 1 100%;
		}
		.hero__fact-value:where(.hero__fact--long *) {
			min-width: 0;
			font-size: var(--so-text-small-size);
		}
	}
	@media (min-width: 1024px) {
		.hero__fact-value:where(.hero--layout-ledger.hero--pictured .hero__fact--long *) {
			font-size: var(--so-text-h3-size);
		}
	}

	/*
	 * Arched picture: one ground, and on it a tall picture under a round arch that stands on the opening's foot. The
	 * title is open on the ground beside it; the date and its facts are one block in the highlight, laid over the
	 * arch's foot. On a phone the arch heads the page, the block over its foot, then the title.
	 */
	.hero:where(.hero--layout-arch) {
		--hero-title: transparent;
		--hero-title-ink: currentColor;
		--hero-title-muted: var(--so-color-on-opening-muted, var(--so-color-muted));
		--hero-cell: var(--so-color-accent);
		--hero-cell-ink: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		--hero-cell-muted: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		--hero-rule: color-mix(in srgb, var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h)) 24%, var(--so-color-accent));
	}
	.hero:where(.hero--layout-arch:is(.hero--tone-brand, .hero--tone-inverse)) {
		--hero-title-muted: currentColor;
	}
	.hero:where(.hero--layout-arch.hero--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.hero__board:where(.hero--layout-arch *) {
		overflow: visible;
		border-radius: 0;
	}
	.hero__content:where(.hero--layout-arch *) {
		padding: var(--so-space-lg) 0 0;
	}
	/* Without a photograph the panel follows the words, clear of the actions, and wraps below its full-width date. */
	.hero__board:where(.hero--layout-arch.hero--type *) {
		gap: var(--so-space-lg);
	}
	.hero__details:where(.hero--layout-arch *) {
		position: relative;
		z-index: 1;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	.hero__figure:where(.hero--layout-arch *) {
		border-radius: var(--so-radius-pill) var(--so-radius-pill) 0 0;
		object-position: 50% 62%;
	}
	@media (max-width: 767.98px) {
		.hero:where(.hero--layout-arch.hero--pictured) {
			padding-block-start: var(--so-space-md);
		}
		.hero__figure:where(.hero--layout-arch *) {
			min-height: clamp(16rem, 86vw, 30rem);
		}
		.hero__details:where(.hero--layout-arch.hero--pictured *) {
			display: flex;
			flex-flow: row wrap;
			order: 0;
			/* Over the arch's foot alone, so the people in it keep their hands and what they hold. */
			margin-block-start: calc(-1 * var(--so-space-lg) * var(--hero-arch-overlap) / 100);
			margin-inline: var(--so-space-md);
		}
		.hero__content:where(.hero--layout-arch.hero--pictured *) {
			order: 1;
		}
		.hero__date:where(.hero--layout-arch *) {
			padding: var(--so-space-md);
		}
		.hero__fact:where(.hero--layout-arch *) {
			padding: var(--so-space-xs) var(--so-space-md);
			border-block-start: 1px solid var(--hero-rule);
		}
		/* Over a picture the panel keeps low: the day across it, the details side by side beneath. */
		.hero__date:where(.hero--layout-arch.hero--pictured *) {
			flex: 1 0 100%;
			padding-block: var(--so-space-md);
		}
		.hero__fact:where(.hero--layout-arch.hero--pictured *) {
			display: block;
			flex: 1 1 7rem;
		}
	}
	@media (min-width: 768px) {
		.hero:where(.hero--layout-arch.hero--pictured) {
			padding-block: var(--so-space-xl) 0;
		}
		.hero__board:where(.hero--layout-arch.hero--pictured *) {
			grid-template-columns: calc(100% * var(--hero-split) / 12) minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr) auto;
			min-height: 38rem;
		}
		.hero__figure:where(.hero--layout-arch *) {
			grid-area: 1 / 2 / span 2;
		}
		.hero__content:where(.hero--layout-arch.hero--pictured *) {
			padding-block: 0 var(--so-space-lg);
			padding-inline: 0 var(--so-space-xl);
		}
		.hero__details:where(.hero--layout-arch *) {
			flex-flow: row wrap;
		}
		.hero__details:where(.hero--layout-arch.hero--pictured *) {
			grid-area: 2 / 1;
			margin-block-end: var(--so-space-xl);
			margin-inline-end: calc(-1 * var(--so-space-2xl) * var(--hero-arch-overlap) / 100);
		}
		.hero__date:where(.hero--layout-arch *) {
			flex: 1 0 100%;
			padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-md);
		}
		.hero__fact:where(.hero--layout-arch *) {
			flex: 1 1 10rem;
			padding: var(--so-space-md) var(--so-space-lg);
			border-block-start: 1px solid var(--hero-rule);
		}
		.hero__fact:where(.hero--layout-arch .hero__date + *) {
			border-inline-start-color: transparent;
		}
	}
	@media (min-width: 1024px) {
		.hero__board:where(.hero--layout-arch.hero--pictured *) {
			min-height: 43.5rem;
		}
		.hero__day:where(.hero--layout-arch *) {
			font-size: calc(1.6 * var(--so-text-date-size, var(--so-text-stat-size)));
		}
	}

	/*
	 * Date beside the title with no picture, from desktop: the date leads here too, the larger share from the start
	 * edge, as large as its cell, with its details in twos under it and the title beside it.
	 */
	@media (min-width: 1024px) {
		.hero__board:where(.hero--layout-stage.hero--type.hero--detailed:has(.hero__date) *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		.hero__content:where(.hero--layout-stage.hero--type.hero--detailed:has(.hero__date) *) {
			grid-area: 1 / 2;
		}
		.hero__details:where(.hero--layout-stage.hero--type:has(.hero__date) *) {
			grid-area: 1 / 1;
			flex-flow: row wrap;
			overflow: hidden;
			border-radius: var(--so-radius-board, var(--so-radius-lg));
		}
		.hero__date:where(.hero--layout-stage.hero--type *) {
			flex: 1 0 100%;
			padding: var(--so-space-xl);
		}
		.hero__day:where(.hero--layout-stage.hero--type *) {
			font-size: calc(3.5 * var(--so-text-date-size, var(--so-text-stat-size)));
			line-height: 0.86;
		}
		.hero__fact:where(.hero--layout-stage.hero--type:has(.hero__date) *) {
			flex: 1 0 40%;
			padding: var(--so-space-md) var(--so-space-xl);
		}
		.hero__fact:where(.hero--layout-stage.hero--type .hero__date ~ :nth-child(odd)) {
			border-inline-start: 1px solid var(--hero-rule);
		}
		.hero__fact-value:where(.hero--layout-stage.hero--type *) {
			font-size: var(--so-text-h3-size);
		}
	}
	/* On a tablet the same date and its details, in twos, run across under the title. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.hero__board:where(.hero--layout-stage.hero--type.hero--detailed:has(.hero__date) *) {
			grid-template-columns: minmax(0, 1fr);
		}
		.hero__details:where(.hero--layout-stage.hero--type:has(.hero__date) *) {
			flex-flow: row wrap;
			overflow: hidden;
			border-radius: var(--so-radius-board, var(--so-radius-lg));
		}
		.hero__date:where(.hero--layout-stage.hero--type *) {
			flex: 1 0 100%;
		}
		.hero__day:where(.hero--layout-stage.hero--type *) {
			font-size: calc(2.4 * var(--so-text-date-size, var(--so-text-stat-size)));
			line-height: 0.9;
		}
		.hero__fact:where(.hero--layout-stage.hero--type:has(.hero__date) *) {
			flex: 1 0 40%;
			border-block-start: 1px solid var(--hero-rule);
			padding: var(--so-space-md) var(--so-space-lg);
		}
		.hero__fact:where(.hero--layout-stage.hero--type .hero__date ~ :nth-child(odd)) {
			border-inline-start: 1px solid var(--hero-rule);
		}
	}

	/*
	 * Squared paper: the opening is a page of an exercise book, in the theme's marked work (hero.marked, content.worked).
	 * The squares are set from its foot, so they run on into a worked problem placed under it.
	 */
	.hero:where(.hero--tone-paper) {
		--hero-paper-line: color-mix(in srgb, var(--so-color-border) 62%, var(--so-color-surface));
		--hero-title: var(--so-color-surface);
		--hero-title-ink: var(--so-color-text);
		--hero-title-muted: var(--so-color-text);
		--hero-link: var(--so-color-brand);
		--hero-action: var(--so-color-brand);
		--hero-action-ink: var(--so-color-on-brand);
		--hero-action-hover: var(--so-color-brand-strong);
		--hero-cell: var(--so-color-surface);
		--hero-cell-ink: var(--so-color-text);
		--hero-cell-muted: var(--so-color-muted);
		--hero-rule: var(--so-color-text);
		position: relative;
		isolation: isolate;
		background-color: var(--so-color-surface);
		background-image:
			linear-gradient(var(--hero-paper-line) 1px, transparent 1px),
			linear-gradient(90deg, var(--hero-paper-line) 1px, transparent 1px);
		background-size: 2rem 2rem;
		background-position: 50% 100%;
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-paper)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 0;
		inset-inline-start: calc(max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2) - 0.625rem);
		width: 2px;
		background: var(--so-color-accent);
	}
	.hero__board:where(.hero--tone-paper.hero--layout-aside *) {
		background: none;
	}
	.hero__heading:where(.hero--tone-paper *) {
		text-decoration: underline;
		text-decoration-color: var(--so-color-accent);
		text-decoration-thickness: 0.24em;
		text-decoration-skip-ink: none;
		text-underline-offset: -0.04em;
	}
	@media (min-width: 1024px) {
		.hero__heading:where(.hero--tone-paper.hero--size-page *) {
			font-size: calc(1.5 * var(--so-text-h1-size));
		}
	}

	/*
	 * Picture over one band: the picture runs from edge to edge with nothing over it, and everything that is said stands
	 * under it on one ground: the title, and beside it the day, as large as its column, with its details in a row.
	 */
	.hero:where(.hero--layout-band) {
		--hero-title: transparent;
		--hero-title-ink: currentColor;
		--hero-title-muted: currentColor;
		--hero-link: currentColor;
		--hero-cell: transparent;
		--hero-cell-ink: currentColor;
		--hero-cell-muted: currentColor;
		--hero-rule: color-mix(in srgb, currentColor 34%, transparent);
		--hero-day-ink: var(--so-color-board-link, var(--so-color-brand));
		--hero-focus: var(--so-color-on-opening, var(--so-color-text));
		overflow: clip;
		padding-block: 0;
	}
	.hero:where(.hero--layout-band.hero--tone-brand) {
		--hero-day-ink: var(--so-color-accent);
		--hero-focus: var(--so-color-on-brand);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.hero:where(.hero--layout-band.hero--tone-inverse) {
		--hero-day-ink: var(--so-color-accent);
		--hero-focus: var(--so-color-on-inverse);
	}
	.hero:where(.hero--layout-band:is(.hero--tone-muted, .hero--tone-paper)) {
		--hero-day-ink: var(--so-color-brand);
		--hero-focus: var(--so-color-text);
		--hero-action: var(--so-color-brand);
		--hero-action-ink: var(--so-color-on-brand);
		--hero-action-hover: var(--so-color-brand-strong);
	}
	:where(.hero--layout-band .hero__actions) :global(.hero__action:where(:focus-visible)) {
		outline-color: var(--hero-focus);
	}
	.hero__board:where(.hero--layout-band *) {
		overflow: visible;
		border-radius: 0;
	}
	/* A group stands across the middle of a picture, so the slice of it that shows is taken a little above. */
	.hero__figure:where(.hero--layout-band *) {
		aspect-ratio: 5 / 4;
		width: 100vw;
		min-height: 0;
		margin-inline: calc(50% - 50vw);
		object-position: 50% 38%;
	}
	.hero__content:where(.hero--layout-band *) {
		justify-content: flex-start;
		padding: var(--so-space-lg) 0 0;
	}
	.hero__details:where(.hero--layout-band *) {
		container-type: inline-size;
		display: flex;
		flex-flow: row wrap;
		order: 2;
		padding-block: var(--so-space-xl);
	}
	.hero__date:where(.hero--layout-band *) {
		flex: 1 0 100%;
		padding: 0 0 var(--so-space-md);
		background: none;
		color: inherit;
	}
	.hero__date-value:where(.hero--layout-band *) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.hero__day:where(.hero--layout-band *) {
		font-size: 18cqi;
		line-height: 0.95;
		overflow-wrap: anywhere;
		color: var(--hero-day-ink);
	}
	.hero__time:where(.hero--layout-band *) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
	}
	.hero__fact:where(.hero--layout-band *) {
		display: block;
		flex: 1 1 8rem;
		padding-block: var(--so-space-md) 0;
		padding-inline: 0 var(--so-space-md);
		border-block-start: 1px solid var(--hero-rule);
		border-inline-start: 0;
	}
	@media (min-width: 768px) {
		.hero__board:where(.hero--layout-band *),
		.hero__board:where(.hero--layout-band.hero--pictured *) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--hero-split) / 12)) minmax(0, 1fr);
			grid-template-rows: auto auto;
			column-gap: var(--so-space-2xl);
			align-items: start;
			min-height: 0;
		}
		.hero__figure:where(.hero--layout-band *) {
			grid-area: 1 / 1 / auto / -1;
			aspect-ratio: 2.35;
		}
		.hero__content:where(.hero--layout-band *) {
			grid-area: 2 / 1;
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		.hero__details:where(.hero--layout-band *) {
			grid-area: 2 / 2;
			padding-block: var(--so-space-lg) var(--so-space-2xl);
		}
		.hero__content:where(.hero--layout-band *):where(:last-child),
		.hero__details:where(.hero--layout-band *):where(:not(.hero__content ~ *)) {
			grid-column: 1 / -1;
		}
	}

	/* These layouts put the words directly on the soft ground. The opening inks (light in Civic) belong
	   to the opening ground only. */
	.hero:where(.hero--tone-muted:is(.hero--layout-arch, .hero--layout-ledger, .hero--layout-stage, .hero--layout-aside)) {
		--hero-title-muted: var(--so-color-muted);
		--hero-link: var(--so-color-brand);
		--hero-action: var(--so-color-brand);
		--hero-action-ink: var(--so-color-on-brand);
		--hero-action-hover: var(--so-color-brand-strong);
	}
	.hero:where(.hero--tone-muted.hero--layout-aside) {
		--hero-cell-muted: var(--so-color-muted);
	}

	/* Three or four facts need the board's full width when the date would leave each only a sliver. */
	@media (min-width: 768px) {
		.hero__details--many:where(.hero--type:is(.hero--layout-default, .hero--layout-media-start, .hero--layout-wide, .hero--layout-bleed) *) {
			flex-wrap: wrap;
		}
		.hero__date:where(.hero--type:is(.hero--layout-default, .hero--layout-media-start, .hero--layout-wide, .hero--layout-bleed) .hero__details--many *) {
			flex-basis: 100%;
		}
	}
	@media (min-width: 1024px) {
		.hero__details--many:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start) *) {
			flex-wrap: wrap;
		}
		.hero__date:where(.hero--pictured:is(.hero--layout-default, .hero--layout-media-start) .hero__details--many *) {
			flex-basis: 100%;
		}
	}
</style>
