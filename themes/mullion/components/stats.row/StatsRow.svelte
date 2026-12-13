<script>
	/**
	 * A figure hangs from a rule, with its unit, label and context following in reading order.
	 * The heading may stand beside the figures. A ruled list allows a longer explanation for each.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Terms',
		heading = 'What to expect',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'These timings are for one project. We agree a schedule for larger commissions before work begins.',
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

	const present = (item) => so_editing || has(item.value);
	const hasFigures = $derived(items?.some(present));
</script>

{#if so_editing || has(eyebrow) || has(heading) || has(lead) || hasFigures || has(note)}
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
			{#if hasFigures || has(note)}
				<div class={['stats__body', so_o?.body]}>
					{#if hasFigures}
						<ul role="list" class={['stats__grid', so_o?.grid]}>
							{#each items as item (item.id)}
								{#if present(item)}
									<li class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
										<p class="stats__amount">
											<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', item.value?.length > 5 && 'stats__value--long', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
											{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
										</p>
										{#if has(item.label)}<p data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</p>{/if}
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
{/if}

<style>
	.stats {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		container: statistics / inline-size;
		--stats-quiet: var(--so-color-muted);
		--stats-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.stats:where(.stats--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		--stats-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--stats-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.stats__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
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
		color: var(--stats-quiet);
	}
	.stats__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stats__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stats-quiet);
	}

	.stats__inner {
		--stats-split: 4;
	}
	.stats__body {
		container: figures / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	/* Small figures in a row, each hanging from its own rule. The figure leads, what it counts sits under it. */
	.stats__grid {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(9rem, (100% - var(--so-grid-gutter)) / 2)), 1fr));
		gap: var(--so-space-lg) var(--so-grid-gutter);
	}
	.stats__figure {
		--stats-size: 1.45;
		container: figure / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--stats-rule);
		min-width: 0;
	}
	.stats__amount {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		min-width: 0;
		margin-block-end: var(--so-space-xs);
	}
	.stats__label {
		max-width: 20em;
		color: var(--stats-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.stats__context {
		max-width: 22em;
		color: var(--stats-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.stats__value {
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-h3-size), 32cqi, calc(var(--so-text-stat-size) * var(--stats-size)));
		line-height: 1;
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stats__value:where(.stats__value--long) {
		font-size: clamp(var(--so-text-lead-size), 18cqi, calc(var(--so-text-stat-size) * var(--stats-size)));
	}
	.stats__unit {
		color: var(--stats-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.stats__note {
		max-width: 38em;
		color: var(--stats-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	@container statistics (width >= 56rem) {
		:where(.stats--layout-split) .stats__inner {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
		}
		:where(.stats--layout-split) .stats__intro {
			flex: var(--stats-split) 1 0;
		}
		:where(.stats--layout-split) .stats__body {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
	}
	/* Count the space left for the figures after the heading and any changes to the section width. */
	@container figures (width >= 40rem) {
		:where(.stats--layout-default) .stats__grid {
			grid-template-columns: repeat(auto-fit, minmax(max(12rem, (100% - 3 * var(--so-grid-gutter)) / 4), 1fr));
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(auto-fit, minmax(max(12rem, (100% - 2 * var(--so-grid-gutter)) / 3), 1fr));
		}
	}
	:where(.stats--layout-rows) .stats__grid {
		grid-template-columns: minmax(0, 1fr);
	}
	@container figures (width >= 36rem) {
		:where(.stats--layout-rows) .stats__figure {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.stats--layout-rows) .stats__amount {
			grid-row: 1 / span 2;
			margin: 0;
		}
		:where(.stats--layout-rows) .stats__label,
		:where(.stats--layout-rows) .stats__context {
			grid-column: 2;
			max-width: 44em;
		}
		:where(.stats--layout-rows) .stats__label {
			font-size: var(--so-text-lead-size);
			color: inherit;
		}
	}
</style>
