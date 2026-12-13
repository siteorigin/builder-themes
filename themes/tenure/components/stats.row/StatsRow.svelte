<script>
	/**
	 * The figures strip: three or four serif figures, each standing on its own hairline above a short caption, on linen.
	 * A figure reads as a term of the firm's service: its value with a unit beside it ("2 meetings"), then the caption
	 * that finishes the sentence. A figure given a link and the words for it closes on a line naming where it leads
	 * ("How we work →"), so the strip under the plaque doubles as the page's contents; the whole figure is the target,
	 * and those lines sit level along the strip. A link with no words for it is not drawn: a figure never leads
	 * somewhere it does not name. Every figure is the owner's to supply: the defaults describe how a firm works, never results,
	 * and the strip draws nothing of its own when it has no figures and no words.
	 *
	 * Four across from desktop (three when there are three), or the heading in a start rail beside the figures. Two
	 * across on phones and tablets, where a figure set to full width (one explained by a paragraph) and the odd one out
	 * at the end of a run take a whole row; a trio stands three across from tablets. In the ledger the amount faces its explanation.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items,
		stackUnits = false,
		showContext = true,
		note = 'How we work with every client. Your own plan and fee agreement set out the details.',
		variant_tone = 'muted',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const figures = $derived((items ?? []).filter((item) => has(item.value) && has(item.label)));
	const count = $derived(figures.length);
	const empty = $derived(!hasIntro && !count && !has(note) && !so_editing);
	// Keep comparable figures the same size, even where one price has a digit more.
	const longest = $derived(Math.max(1, ...figures.map((item) => Array.from(item.value.trim()).length)));
	const long = $derived(longest > 5 || figures.some((item) => item.unit?.length > 12));
	/** Share out a partial last row. Five figures become three and two, seven become four and three. */
	const spans = $derived.by(() => {
		const limit = variant_layout === 'three-columns' ? 3 : 4;
		const widths = new Map();
		for (let i = 0; i < count;) {
			const left = count - i;
			const across = Math.ceil(left / Math.ceil(left / limit));
			for (let j = 0; j < across; j++) widths.set(figures[i++].id, 12 / across);
		}
		return widths;
	});
	/**
	 * When the figures stand two to a row, the IDs of those that take a row of their own: each figure set to full
	 * width, and the last of a run of ordinary figures when the run is odd, so no cell is left empty beside it and the
	 * reading order never changes.
	 */
	const alone = $derived.by(() => {
		const ids = new Set();
		let run = [];
		const close = () => {
			if (run.length % 2 === 1) ids.add(run[run.length - 1]);
			run = [];
		};
		for (const item of figures) {
			if (item?.wide === true) {
				close();
				ids.add(item.id);
			} else run.push(item?.id);
		}
		close();
		return ids;
	});
</script>

<!-- Empty, the strip is not a section: no band, no room, and never taken for a neighbour on the same ground. -->
<section
	class={[
		'stats',
		!empty && 'so-section',
		!empty && `stats--tone-${variant_tone}`,
		`stats--layout-${variant_layout}`,
		empty && 'stats--empty',
		!hasIntro && 'stats--strip',
		count === 1 && 'stats--one',
		count === 3 && 'stats--three',
		long && 'stats--long',
		stackUnits && 'stats--stacked',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['stats__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['stats__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['stats__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if count}
					<dl class={['stats__grid', so_o?.grid]} style:--stats-length={longest}>
						{#each items ?? [] as item (item.id)}
							{#if spans.has(item.id)}
								{@const linked = has(item.link) && has(item.linkLabel)}
								<div class={['stats__figure', linked && 'stats__figure--linked', alone.has(item.id) && 'stats__figure--alone', so_o?.figure, so_oi?.[item.id]?.figure]} style:--stats-span={spans.get(item.id)}>
									<dt class="stats__amount">
										<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
										{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
									</dt>
									<dd class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>
										<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>
									</dd>
									{#if showContext && has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</dd>{/if}
									{#if linked}
										<dd class="stats__more">
											<SoLink link={item.link} appearance="plain" class="stats__link"><span data-so-text={so_text?.('items.linkLabel', item.id)}>{item.linkLabel}</span></SoLink>
										</dd>
									{/if}
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* The ground's marks: the tones below set their own. */
	:where(.stats) {
		--stats-rule: var(--so-color-border);
		--stats-figure: var(--so-color-brand);
		--stats-action: var(--so-color-brand);
		--stats-quiet: var(--so-color-muted);
		--stats-focus: var(--so-surface-ink, var(--so-color-focus));
	}
	.stats {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		align-content: center;
	}
	:where(.stats--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stats--tone-muted) {
		/* The paper hairline all but vanishes on linen: the rule here is mixed from the ink. */
		--stats-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.stats--tone-inverse) {
		--stats-rule: color-mix(in srgb, currentColor 22%, transparent);
		--stats-figure: currentColor;
		--stats-action: currentColor;
		--stats-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--stats-focus: var(--so-surface-ink, var(--so-color-on-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Figures alone, with no heading: the plaque's own strip, close under it, not a full section of its own. */
	.stats:where(.stats--strip) {
		padding-block: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		.stats:where(.stats--strip) {
			padding-block: var(--so-space-2xl);
		}
	}
	/* Nothing to show: the strip takes no room on the page. */
	.stats:where(.stats--empty) {
		padding-block: 0;
	}

	.stats__inner {
		--stats-split: 4;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		row-gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.stats__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.stats__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--stats-figure);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.stats--tone-inverse) .stats__eyebrow {
		color: var(--so-color-accent);
	}
	.stats__heading {
		max-width: 20em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.stats__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		color: var(--stats-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.stats__body {
		container: facts / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* Each figure on its own hairline: the rules break at the gutters, so every figure reads as one entry. Figures in
	   a row share its height, so the lines naming where they lead sit level along the strip. */
	.stats__grid {
		--stats-scale: 1;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
	}
	.stats__figure {
		position: relative;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stats-rule);
	}
	/* On two columns, a figure set to full width, or the odd one out at the end of a run, takes the whole row. */
	.stats__figure:where(.stats__figure--alone) {
		grid-column: 1 / -1;
	}
	/* The figure and its unit are the term; the caption finishes the sentence under it. */
	.stats__amount {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		max-width: 100%;
		margin: 0 0 var(--so-space-xs);
		color: var(--stats-figure);
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: min(calc(var(--so-text-stat-size) * var(--stats-scale)), max(var(--so-text-h3-size), 150cqi / var(--stats-length)));
		unicode-bidi: isolate;
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: lining-nums proportional-nums;
	}
	/* The unit finishes the figure in words ("2 meetings"), in the figure's face, on its baseline. */
	.stats__unit {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		max-width: 100%;
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.stats__label {
		margin: 0;
		max-width: 22em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	.stats__context {
		max-width: 22em;
		margin: var(--so-space-xs) 0 0;
		color: var(--stats-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-wrap: pretty;
	}
	/* Where the figure leads, at the figure's foot: pushed to the bottom, so the row's lines sit level. */
	.stats__more {
		margin: auto 0 0;
		padding-block-start: var(--so-space-md);
		color: var(--stats-action);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* A linked figure has one link, the line naming where it leads, and its target covers the whole figure. */
	:where(.stats__figure) :global(.stats__link) {
		--stats-inset: max(0px, (2.75rem - 1lh) / 2);
		display: inline-block;
		vertical-align: top;
		min-width: 2.75rem;
		min-height: 2.75rem;
		max-width: 100%;
		margin-block: calc(-1 * var(--stats-inset));
		padding-block: var(--stats-inset);
		color: inherit;
		text-decoration: none;
	}
	:where(.stats__figure) :global(.stats__link::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width, so it keeps to the
	   last word's line, and draws in the room the link keeps at its end. */
	:where(.stats__figure) :global(.stats__link) {
		padding-inline-end: 1.25em;
	}
	:where(.stats__figure) :global(.stats__link::after) {
		content: '\2192' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
		color: var(--stats-action);
	}
	:where(.stats__figure:dir(rtl)) :global(.stats__link::after) {
		content: '\2190' / '';
	}
	/* Focus rings the whole figure, the target it stands for, rather than the few words of its link. The focus is the
	   runtime link's, which carries no scoping class, so :has() looks for it unscoped. */
	.stats__figure:where(:has(:global(:focus-visible))) {
		outline: 2px solid var(--stats-focus);
		outline-offset: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
	}
	:where(.stats__figure) :global(.stats__link:where(:focus-visible)) {
		outline: none;
	}
	@media (hover: hover) {
		:where(.stats__figure:hover) :global(.stats__link) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
		.stats__figure:where(.stats__figure--linked:hover) {
			border-block-start-color: var(--stats-action);
		}
	}
	.stats__figure:where(.stats__figure--linked:active) {
		border-block-start-color: var(--stats-action);
	}
	@media (prefers-reduced-motion: no-preference) {
		.stats__figure {
			transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	.stats__note {
		max-width: 44em;
		color: var(--stats-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* One figure keeps a reading width rather than a quarter of the strip or the whole of it. */
	.stats__grid:where(.stats--one .stats__grid) {
		grid-template-columns: minmax(0, 32rem);
	}
	:where(.stats--stacked) .stats__amount {
		flex-direction: column;
	}

	/* A trio spans a tablet. On a wide strip every row shares out all twelve tracks. */
	@container facts (min-width: 42rem) {
		:where(.stats--three:not(.stats--layout-split)) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.stats--three:not(.stats--layout-split)) .stats__figure {
			grid-column: auto;
		}
	}
	@container facts (min-width: 58rem) {
		:where(.stats:not(.stats--layout-split, .stats--one)) .stats__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.stats:not(.stats--layout-split, .stats--one)) .stats__figure {
			grid-column: span var(--stats-span);
		}
	}

	/* The ledger sets the amount and words on either side of the same line. */
	:where(.stats--layout-ledger) .stats__grid {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.stats--layout-ledger) .stats__figure {
		grid-column: 1;
	}
	@container facts (min-width: 32rem) {
		:where(.stats--layout-ledger) .stats__figure {
			display: grid;
			align-items: center;
			grid-template-columns: minmax(0, 4fr) minmax(0, 6fr);
			column-gap: var(--so-space-xl);
		}
		:where(.stats--layout-ledger) .stats__amount {
			grid-row: 1 / span 3;
			margin: 0;
		}
		:where(.stats--layout-ledger) .stats__value {
			font-size: min(calc(var(--so-text-stat-size) * var(--stats-scale)), max(var(--so-text-h3-size), 54cqi / var(--stats-length)));
		}
		:where(.stats--layout-ledger) .stats__label,
		:where(.stats--layout-ledger) .stats__context {
			max-width: 36em;
		}
	}

	/* For short figures a phone can carry a compact ledger too. Long prices get a whole line. */
	@container facts (width < 42rem) {
		:where(.stats--three, .stats--long) .stats__grid {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xl);
		}
		:where(.stats--three:not(.stats--long)) .stats__figure {
			display: grid;
			grid-template-columns: minmax(6rem, 36%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
		}
		:where(.stats--three:not(.stats--long)) .stats__amount {
			flex-direction: column;
			grid-row: 1 / span 3;
		}
		:where(.stats--three:not(.stats--long)) .stats__value {
			font-size: min(calc(var(--so-text-stat-size) * 0.8 * var(--stats-scale)), max(var(--so-text-h3-size), 50cqi / var(--stats-length)));
		}
		:where(.stats--three:not(.stats--long)) .stats__more {
			margin: 0;
			padding-block-start: var(--so-space-xs);
		}
	}

	/* The split: the heading in a start rail, the figures and their note beside it, each its share of what the gap leaves. */
	@media (min-width: 768px) {
		:where(.stats--layout-split) .stats__inner {
			display: flex;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		:where(.stats--layout-split .stats__inner) > .stats__intro {
			flex: var(--stats-split) 1 0;
			min-width: 0;
		}
		:where(.stats--layout-split .stats__inner) > .stats__body {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
	}
</style>
