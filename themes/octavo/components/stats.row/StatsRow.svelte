<script>
	/**
	 * Ruled figures: large sans figures with small muted labels, each on a hairline.
	 *
	 * The strong move: the figure is the headline of its own cell (the statistic style, tabular figures), with its unit
	 * beside it and the label and context set small and muted beneath, the cells ruled by one hairline each. Four across
	 * by default, three on request, or the heading beside two columns of figures. The reading order stays label, value,
	 * context. The figure is shown first unless the labels come above it.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'The magazine in figures',
		heading = 'How we put an issue together',
		headingLevel = 'h2',
		lead = '',
		items,
		labelsFirst = false,
		note = 'From the production notes for the winter issue.',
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
	const figures = $derived(Array.isArray(items) && items.some((item) => has(item.value)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if hasIntro || figures || has(note) || so_editing}
	<section
		class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, labelsFirst && 'stats--labels-first', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
			{#if figures || has(note)}
				<div class={['stats__body', so_o?.body]}>
					{#if figures}
						<ul role="list" class={['stats__grid', so_o?.grid]}>
							{#each items as item (item.id)}
								{#if has(item.value)}
									<li class={['stats__figure', `stats__figure--unit-${item.unitPosition ?? 'after'}`, so_o?.figure, so_oi?.[item.id]?.figure]}>
										{#if has(item.label)}
											<p data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</p>
										{/if}
										<p class="stats__reading">
											<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}><bdi>{item.value}</bdi></span>
											{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}><bdi>{item.unit}</bdi></span>{/if}
										</p>
										{#if has(item.context)}<p data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</p>{/if}
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.stats--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--stats-rule: var(--so-color-border);
		--stats-muted: var(--so-color-muted);
		--stats-kicker: var(--so-color-brand);
	}
	:where(.stats--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--stats-rule: var(--so-color-border);
		--stats-muted: var(--so-color-muted);
		--stats-kicker: var(--so-color-brand);
	}
	:where(.stats--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--stats-rule: color-mix(in srgb, currentColor 30%, transparent);
		--stats-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--stats-kicker: var(--so-color-accent);
	}

	.stats {
		overflow-wrap: anywhere;
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.stats__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.stats__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.stats__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--stats-kicker);
	}
	.stats__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.stats__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * The Container's split, in the split layout: how many of twelve columns the heading takes beside the figures and
	 * note. Stacked below desktop; from there, each takes its share of what the gap leaves.
	 */
	.stats__inner {
		--stats-split: 4;
	}
	.stats__body {
		display: grid;
		row-gap: var(--so-space-lg);
		min-width: 0;
	}
	.stats__grid {
		display: grid;
		list-style: none;
		margin: 0;
		padding: 0;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
	}
	/* The figure first: flex puts the value above its label whatever the reading order. */
	.stats__figure {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block: var(--so-space-sm) var(--so-space-lg);
		border-block-start: 1px solid var(--stats-rule);
	}
	/* The value and its unit on one baseline, the gap between them a column gap, so a unit that wraps under a long
	   figure starts on the figure's own edge. */
	.stats__reading {
		order: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin: 0;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.stats__unit {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--stats-muted);
	}
	.stats__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		order: 2;
		margin-block-start: var(--so-space-xs);
		color: var(--stats-muted);
	}
	.stats__context {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		order: 3;
		max-width: 22em;
		margin: var(--so-space-2xs) 0 0;
		color: var(--stats-muted);
	}
	.stats__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-width: 40em;
		color: var(--stats-muted);
	}

	@container (min-width: 48rem) {
		.stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 64rem) {
		:where(.stats--layout-default) .stats__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.stats--layout-split) .stats__inner {
			display: flex;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.stats--layout-split) .stats__intro {
			flex: var(--stats-split) 1 0;
			min-width: 0;
			max-width: none;
		}
		:where(.stats--layout-split) .stats__body {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
	}

	:where(.stats--labels-first) .stats__label {
		order: 0;
		margin-block: 0 var(--so-space-xs);
	}
	:where(.stats__figure--unit-before) .stats__unit {
		order: -1;
	}
	:where(.stats__figure--unit-below) .stats__unit {
		flex-basis: 100%;
		margin-block-start: var(--so-space-2xs);
	}
	@container (min-width: 48rem) {
		.stats__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (min-width: 64rem) {
		.stats__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.stats--layout-default) .stats__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
