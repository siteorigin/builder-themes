<script>
	/**
	 * Broadsheet's figure: a short set of amounts drawn as solid bars, the way a paper prints one. The figure's title
	 * stands at the start edge like a story's headline, then one row an amount: its name on a start rail, the bar beside
	 * it as long as the amount is large, and the amount itself in the headline face at the bar's end. The amounts worth
	 * noticing are printed in the brand color, the rest in the ground's own ink. The note under them says where the
	 * figures come from (REVIEW.md D38's source line). On a phone each name stands over its bar.
	 *
	 * The bars are drawn from the numbers alone, in the page's own type and colors, so the figure follows the site's
	 * style, can be read aloud and needs no picture. Every amount is written out: the length of a bar never carries a
	 * fact on its own.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Where the subscription goes',
		headingLevel = 'h2',
		lead = '',
		items,
		scaleMax = 0,
		valuePosition = 'auto',
		customHighlight = false,
		highlightColor,
		chiefLabel = '',
		note = 'Each $80 print subscription, by what it pays for.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** An amount as a number: what cannot be drawn (a blank, a word, less than nothing) has no bar. */
	const amount = (item) => Number.isFinite(Number(item?.value)) ? Math.max(0, Number(item.value)) : 0;
	const most = $derived(Math.max(0, Number.isFinite(scaleMax) ? scaleMax : 0, ...(items ?? []).map(amount)));
	/** How long a bar is, from 0 to 1 of the shared scale. */
	const share = (item) => (most > 0 ? (amount(item) / most).toFixed(4) : '0');
	/** The amount as the author writes it ("$1,860"), else the number itself. */
	const written = (item) => (has(item?.display) ? String(item.display).trim() : String(item?.value ?? ''));
	// Leave a full square for wide characters, so a currency unit like ドル stays with its digits.
	const units = (item) => Array.from(written(item)).reduce((n, glyph) => n + (/[MW\u2e80-\u9fff\uac00-\ud7ff\uff01-\uff60]/u.test(glyph) ? 2 : 1), 0);
	// Move the whole set of values together so a longer label cannot change the scale of just one bar.
	const above = $derived(valuePosition === 'above' || (items ?? []).some((item) => units(item) > 7));
	// Isolate currency signs and percentages with their digits on a right-to-left page.
	const direction = (item) => /\p{L}/u.test(written(item)) ? 'auto' : 'ltr';
	/** The amount the Lead amount layout prints large: the first one marked, else the first. */
	const chief = $derived(variant_layout === 'lead' ? ((items ?? []).find((item) => item.highlight) ?? items?.[0]) : undefined);
</script>

<section class={['bars', 'so-section', `bars--tone-${variant_tone}`, `bars--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['bars__inner', so_o?.container]}>
		{#if variant_layout === 'lead' && has(items) && chief}
			<!-- The list says the same amount with its name, so without words of its own it is read out once, there. -->
			<p class={['bars__chief', units(chief) > 10 && 'bars__chief--long', so_o?.chief]} style:--bars-chars={Math.max(3, units(chief))} aria-hidden={has(chiefLabel) ? undefined : 'true'}><bdi dir={direction(chief)}>{written(chief)}</bdi>
				{#if has(chiefLabel)}<span data-so-text={so_text?.('chiefLabel')} class={['bars__chief-name', so_o?.chiefName]}>{chiefLabel}</span>{:else if has(chief.label)}<span class={['bars__chief-name', so_o?.chiefName]}>{chief.label}</span>{/if}</p>
		{/if}
		{#if hasIntro || has(items) || has(note)}
			<div class={['bars__chart', so_o?.chart]}>
				{#if hasIntro}
					<div class="bars__intro">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bars__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bars__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bars__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(items)}
					<dl
						class={['bars__list', above && 'bars__list--above', customHighlight && 'bars__list--custom', so_o?.list]}
						style:--bars-highlight={customHighlight ? highlightColor : undefined}
					>
						{#each items as item (item.id)}
							<div class={['bars__row', item.highlight && 'bars__row--marked']}>
								<dt data-so-text={so_text?.('items.label', item.id)} class={['bars__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
								<dd class="bars__measure" style:--bars-share={share(item)}>
									<span class={['bars__bar', so_o?.bar, so_oi?.[item.id]?.bar]} aria-hidden="true"></span>
									<span dir={direction(item)} data-so-text={so_text?.('items.display', item.id)} class={['bars__amount', so_o?.amount, so_oi?.[item.id]?.amount]}>{written(item)}</span>
								</dd>
							</div>
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['bars__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Measured by its own width, so a narrow column of a page sets the figure as a phone does. */
	.bars {
		container: bars / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.bars:where(.bars--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.bars:where(.bars--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Beside the chart, the lead figure takes its share of twelve of what the gutter leaves: half unless it is dragged. */
	.bars__inner {
		--bars-figure-split: 6;
		width: 100%;
	}
	.bars__chart {
		min-width: 0;
		container: measures / inline-size;
	}
	.bars__intro {
		margin-block-end: var(--so-space-lg);
	}
	.bars__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.bars--tone-inverse) .bars__eyebrow {
		color: var(--so-color-accent);
	}
	/* The figure's title names what is measured, so it is a story's headline, not a section's: the bars are the larger. */
	.bars__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* With a kicker the heading needs the full size of a section heading (REVIEW.md D25). */
	:where(.bars__eyebrow) + .bars__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bars__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		text-wrap: pretty;
	}

	/* The amount the figure is about, printed at poster size in the brand color. */
	.bars__chief {
		font-family: var(--so-text-display-family);
		/* As large as its own length lets it be on one line. */
		font-size: clamp(var(--so-text-h2-size), calc(100cqi / (var(--bars-chars, 6) * 0.6)), calc(var(--so-text-display-size) * 1.9));
		text-wrap: balance;
		line-height: 0.86;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums proportional-nums;
		margin-inline-start: -0.04em;
		margin-block-end: var(--so-space-lg);
		color: var(--so-color-brand);
	}
	.bars__chief-name {
		display: block;
		margin-block-start: var(--so-space-lg);
		margin-inline-start: 0.25em;
		max-inline-size: 18em;
		text-wrap: balance;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		font-style: italic;
		letter-spacing: normal;
		white-space: normal;
		color: var(--so-color-text);
	}
	:where(.bars--tone-inverse) .bars__chief-name {
		color: var(--so-color-on-inverse);
	}
	:where(.bars--tone-inverse) .bars__chief {
		color: var(--so-color-accent);
	}

	.bars__list {
		display: grid;
		row-gap: var(--so-space-md);
		margin: 0;
	}
	.bars__row {
		display: grid;
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	.bars__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The longest bar leaves the amount its room at the end (5.5rem, 7rem where the names stand beside the bars), and every other is measured against it. */
	.bars__measure {
		display: flex;
		align-items: center;
		column-gap: var(--so-space-sm);
		margin: 0;
		min-width: 0;
	}
	.bars__bar {
		flex: none;
		inline-size: calc((100% - 5.5rem) * var(--bars-share, 0));
		block-size: var(--so-space-xl);
		background-color: currentColor;
	}
	/* The amount to notice: its bar is the page's one solid block of the brand color, its figure in the ground's ink. */
	.bars__bar:where(.bars__row--marked *) {
		background-color: var(--so-color-brand);
	}
	.bars__bar:where(.bars--tone-inverse .bars__row--marked *) {
		background-color: var(--so-color-accent);
	}
	:where(.bars__row--marked) .bars__label {
		font-weight: var(--so-text-label-weight, var(--so-text-h3-weight));
	}
	/* An author can pick even the ground itself. Keep the extent of the bar visible in the ground’s own ink. */
	:where(.bars__list--custom .bars__row--marked) .bars__bar {
		background-color: var(--bars-highlight, currentColor);
		box-shadow: inset 0 0 0 1px currentColor;
	}
	.bars__amount {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}

	/* Where the figures come from: the table's source line. */
	.bars__note {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.bars--tone-inverse) .bars__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* With room for a rail the names stand beside their bars, on one edge, and the note under the bars. */
	@container measures (min-width: 34rem) {
		.bars__row {
			grid-template-columns: 12rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		.bars__list {
			row-gap: var(--so-space-sm);
		}
		.bars__bar {
			inline-size: calc((100% - 7rem) * var(--bars-share, 0));
		}
		.bars__note {
			margin-inline-start: calc(12rem + var(--so-space-lg));
		}
	}

	:where(.bars__list--above) .bars__measure {
		flex-direction: column-reverse;
		align-items: start;
		row-gap: var(--so-space-2xs);
	}
	:where(.bars__list--above) .bars__bar {
		inline-size: calc(100% * var(--bars-share, 0));
	}
	@container measures (max-width: 16rem) {
		.bars__measure {
			flex-direction: column-reverse;
			align-items: start;
			row-gap: var(--so-space-2xs);
		}
		.bars__bar {
			inline-size: calc(100% * var(--bars-share, 0));
		}
	}
	/* Lead amount, with room: the amount takes the start column at poster size, the whole figure beside it. */
	@container bars (min-width: 60rem) {
		.bars__inner:where(.bars--layout-lead *):where(:has(> .bars__chief)) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bars-figure-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.bars__chief {
			grid-column: 1;
			grid-row: 1;
			margin-block-end: 0;
			font-size: clamp(var(--so-text-h2-size), calc(47cqi * var(--bars-figure-split) / 6 / (var(--bars-chars, 6) * 0.58)), calc(var(--so-text-display-size) * 2.4));
			line-height: 0.8;
		}
		.bars__chart:where(.bars--layout-lead *) {
			grid-column: 2;
			grid-row: 1;
		}
	}

	.bars__chief:where(.bars__chief--long) {
		line-height: var(--so-text-h2-line-height);
	}
	/* Printed and in forced colors a bar keeps its block. */
	@media (forced-colors: active) {
		.bars__bar {
			forced-color-adjust: none;
			background-color: CanvasText;
			box-shadow: none;
		}
	}
	@media print {
		.bars__bar {
			print-color-adjust: exact;
		}
	}
</style>
