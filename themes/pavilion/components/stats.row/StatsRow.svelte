<script>
	/**
	 * Stats, in Pavilion's language, and quiet: the figures as one ruled panel divided by hairlines (a row on a wide
	 * screen, a stack on a phone), each a small label, a value in the statistic style with an optional unit, and an
	 * optional line of context, then a plain note on where the figures come from. Optional by design: a site places it
	 * only with figures its owner can stand behind, and its examples give session lengths, without making impact claims.
	 * Three layouts: up to four across (wrapping), three across (wrapping), and the heading as a rail beside the figures
	 * in two columns.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Open Hands',
		heading = 'How long is a session?',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'These are the full sessions at Millbrook Community Hall. At the garden you can drop in for part of the morning.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * The figures with a value: on the published page a figure whose value is blank is left out, label and all, since
	 * a label over nothing claims nothing. The editor keeps every one, so a value can still be typed in.
	 */
	const figures = $derived(so_editing ? (items ?? []) : (items ?? []).filter((item) => has(item?.value)));
	/**
	 * Four across at most in the default layout: four or fewer figures share one row, and more wrap in rows of four,
	 * or of three where that leaves fuller rows (five, six, nine). A lone figure is marked, to keep a column's width.
	 */
	const across = $derived.by(() => {
		const n = figures.length;
		if (n === 1) return 'one';
		if (n <= 4) return 'row';
		return n === 5 || n % 3 === 0 ? 'threes' : 'fours';
	});
	/**
	 * The figures are the section: without them a heading only promises numbers that are not there, so the published
	 * page leaves it off, whatever its words. The editor still shows it, to be filled.
	 */
	const shown = $derived(figures.length > 0 || !!so_editing);
</script>

{#if shown}
<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['stats__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['stats__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['stats__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if figures.length > 0 || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if figures.length > 0}
					<dl class={['stats__grid', `stats__grid--${across}`, so_o?.grid]}>
						{#each items ?? [] as item (item.id)}
							{#if figures.includes(item)}
								<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
									<dd>
										<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
										{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
									</dd>
									{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</dd>{/if}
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
{/if}

<style>
	.stats {
		--stats-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.stats:where(.stats--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		--stats-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * The Container's split, in the split layout: how many of twelve columns the heading rail takes beside the figures
	 * and note, from tablets up; each its share of what the gap leaves. Stacked, the heading comes first.
	 */
	.stats__inner {
		--stats-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.stats__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.stats__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.stats--tone-inverse) .stats__eyebrow {
		color: var(--so-color-accent);
	}
	.stats__heading {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: anywhere;
	}
	.stats__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 33em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* The figures and their note; measured by their own width, so the panel lays out by the room it has. */
	.stats__body {
		container: statsbody / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* One ruled panel: a hairline round it and between the figures, a stack on a phone. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--stats-rule);
		border-radius: var(--so-radius-md);
	}
	:where(.stats--tone-inverse) .stats__grid {
		background: none;
		color: var(--so-color-on-inverse);
	}
	.stats__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding: var(--so-space-lg);
	}
	:where(.stats__figure) + .stats__figure {
		border-block-start: 1px solid var(--stats-rule);
	}
	:where(.stats__figure) dd {
		margin: 0;
	}
	.stats__label {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.stats__unit {
		display: inline-block;
		max-width: calc(100% - var(--so-space-2xs));
		margin-inline-start: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-muted);
	}
	.stats__context {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	.stats__note {
		max-width: 62ch;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__label,
	:where(.stats--tone-inverse) .stats__context,
	:where(.stats--tone-inverse) .stats__unit,
	:where(.stats--tone-inverse) .stats__note {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	@media (min-width: 768px) {
		:where(.stats--layout-split) .stats__inner {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.stats--layout-split .stats__inner > .stats__intro) {
			flex: var(--stats-split) 1 0;
		}
		:where(.stats--layout-split .stats__inner > .stats__body) {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
	}

	/*
	 * From 704 px of the panel's own width the figures sit side by side, the hairlines upright between them: up to four
	 * to a row (a row of four or fewer shares the width), wrapping under a hairline across the panel.
	 */
	@container statsbody (min-width: 704px) {
		:where(.stats--layout-default) .stats__grid {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-columns: none;
		}
		:where(.stats--layout-default) .stats__grid:where(.stats__grid--fours) {
			grid-auto-flow: row;
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.stats--layout-default) .stats__grid:where(.stats__grid--threes) {
			grid-auto-flow: row;
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.stats--layout-default .stats__figure) + .stats__figure {
			border-block-start: 0;
			border-inline-start: 1px solid var(--stats-rule);
		}
		:where(.stats--layout-default .stats__grid--fours) .stats__figure:where(:nth-child(4n + 1)),
		:where(.stats--layout-default .stats__grid--threes) .stats__figure:where(:nth-child(3n + 1)) {
			border-inline-start: 0;
		}
		:where(.stats--layout-default .stats__grid--fours) .stats__figure:where(:nth-child(n + 5)),
		:where(.stats--layout-default .stats__grid--threes) .stats__figure:where(:nth-child(n + 4)) {
			border-block-start: 1px solid var(--stats-rule);
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.stats--layout-three-columns) .stats__figure {
			border-block-start: 0;
		}
		:where(.stats--layout-three-columns) .stats__figure:where(:nth-child(n + 4)) {
			border-block-start: 1px solid var(--stats-rule);
		}
		:where(.stats--layout-three-columns) .stats__figure:where(:not(:nth-child(3n + 1))) {
			border-inline-start: 1px solid var(--stats-rule);
		}

		/*
		 * A last row that does not fill the panel shares it, as the features grid's does, so no empty cell is left and
		 * the hairline over the row runs the whole width. Rows of three are on six tracks (five as three and two); rows
		 * of four and the three-columns layout on twelve: a row of three takes a third each, of two half each, and one
		 * left over makes pairs of the cells before it (four in threes as two and two; thirteen in fours as four, four,
		 * three and two) rather than one figure stretched across the panel.
		 */
		:where(.stats--layout-default) .stats__grid:where(.stats__grid--threes) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.stats--layout-default .stats__grid--threes) .stats__figure {
			grid-column: span 2;
		}
		:where(.stats--layout-default .stats__grid--threes) .stats__figure:where(:nth-child(3n + 1):nth-last-child(2), :last-child:nth-child(3n + 2)) {
			grid-column: span 3;
		}
		:where(.stats--layout-default) .stats__grid:where(.stats__grid--fours),
		:where(.stats--layout-three-columns) .stats__grid:where(:not(.stats__grid--one)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.stats--layout-default .stats__grid--fours) .stats__figure {
			grid-column: span 3;
		}
		:where(.stats--layout-default .stats__grid--fours) .stats__figure:where(
			:nth-child(4n + 1):nth-last-child(3),
			:nth-child(4n + 2):nth-last-child(2),
			:last-child:nth-child(4n + 3),
			:nth-child(4n + 1):nth-last-child(5),
			:nth-child(4n + 2):nth-last-child(4),
			:nth-child(4n + 3):nth-last-child(3)
		) {
			grid-column: span 4;
		}
		:where(.stats--layout-default .stats__grid--fours) .stats__figure:where(
			:nth-child(4n + 1):nth-last-child(2),
			:last-child:nth-child(4n + 2),
			:nth-child(4n + 4):nth-last-child(2),
			:last-child:nth-child(4n + 5)
		) {
			grid-column: span 6;
		}
		:where(.stats--layout-three-columns .stats__grid:not(.stats__grid--one)) .stats__figure {
			grid-column: span 4;
		}
		:where(.stats--layout-three-columns .stats__grid:not(.stats__grid--one)) .stats__figure:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 6;
		}
		/* Where one left over makes pairs, the cell before the last starts a row and the last follows it. */
		:where(.stats--layout-default .stats__grid--fours) .stats__figure:where(:nth-child(4n + 4):nth-last-child(2)),
		:where(.stats--layout-three-columns) .stats__figure:where(:nth-child(3n + 3):nth-last-child(2)) {
			border-block-start: 1px solid var(--stats-rule);
			border-inline-start: 0;
		}
		:where(.stats--layout-default .stats__grid--fours) .stats__figure:where(:last-child:nth-child(4n + 5)),
		:where(.stats--layout-three-columns) .stats__figure:where(:last-child:nth-child(3n + 4)) {
			border-inline-start: 1px solid var(--stats-rule);
		}
	}
	/* The split layout's panel is narrower, so its figures go two across from 480 px. */
	@container statsbody (min-width: 480px) {
		:where(.stats--layout-split) .stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.stats--layout-split) .stats__figure {
			border-block-start: 0;
		}
		:where(.stats--layout-split) .stats__figure:where(:nth-child(n + 3)) {
			border-block-start: 1px solid var(--stats-rule);
		}
		:where(.stats--layout-split) .stats__figure:where(:nth-child(2n)) {
			border-inline-start: 1px solid var(--stats-rule);
		}
		/* An odd figure left over takes the whole last row, so no empty cell is left beside it. */
		:where(.stats--layout-split) .stats__figure:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	/* A lone figure, in any layout, is a single cell of the panel at the start edge (a third of the room, or half a
	   reading width where that is more), not a panel drawn across the page around one number. */
	@container statsbody (min-width: 480px) {
		.stats__grid:where(.stats__grid--one) {
			grid-auto-flow: row;
			grid-template-columns: minmax(0, 1fr);
			width: min(100%, max(var(--so-container-reading) / 2, 100% / 3));
		}
	}
</style>
