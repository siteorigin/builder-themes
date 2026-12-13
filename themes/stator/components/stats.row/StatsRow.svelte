<script>
	/**
	 * Stats: figures on a ruled row. Each figure hangs from its own rule: a mono label, the value in tabular numerals
	 * with its unit beside it, and a line of context; the source note closes the row in mono. Four or three across,
	 * or the heading in a rail beside the figures. Figures stay in reading order and keep their words on a phone.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'At a glance',
		heading = 'How Taskline is organised',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'These figures describe how Taskline is set up. They are not measurements of any customer’s use.',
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
</script>

<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['stats__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['stats__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="stats__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stats__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items) || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if has(items)}
					<dl class={['stats__grid', so_o?.grid]}>
						{#each items as item (item.id)}
							<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
								<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
								<dd>
									<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
									{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class="stats__unit">{item.unit}</span>{/if}
								</dd>
								{#if has(item.context)}<dd><div data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</div></dd>{/if}
							</div>
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.stats--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stats--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.stats--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Ink and rule per ground, at no weight so each tone can set its own. */
	:where(.stats) {
		--stats-muted: var(--so-color-muted);
		--stats-rule: var(--so-color-text);
		--stats-line: var(--so-color-border);
	}
	:where(.stats--tone-inverse) {
		--stats-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
		--stats-rule: var(--so-color-on-inverse);
		--stats-line: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
	}
	.stats {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.stats__inner {
		--stats-split: 4;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) - 2 * var(--so-container-gutter));
		margin-inline: auto;
	}

	/* The introduction, at the reading measure. */
	.stats__intro {
		display: grid;
		gap: var(--so-space-xs);
		align-content: start;
		max-width: 36rem;
		min-width: 0;
	}
	.stats__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__eyebrow {
		color: var(--so-color-accent);
	}
	.stats__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.stats__lead {
		margin: var(--so-space-md) 0 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stats-muted);
	}

	.stats__body {
		display: grid;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* Figures hang from rules of their own: a segmented ruled row, never cards. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-grid-gutter);
		margin: 0;
	}
	.stats__figure {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stats-rule);
	}
	.stats__label {
		margin: 0;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--stats-muted);
	}
	.stats__figure > dd {
		margin: 0;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.stats__unit {
		margin-inline-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--stats-muted);
	}
	.stats__context {
		max-width: 24em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--stats-muted);
	}
	/* The source note is the row's quiet footing, in the page's technical voice. */
	.stats__note {
		margin: 0;
		max-width: 48em;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		color: var(--stats-muted);
	}

	@media (min-width: 480px) {
		.stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.stats__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Split: the heading in a rail at the start, the figures two across beside it; each side shares what the gap
		   leaves, the heading its share of twelve and the figures the rest. */
		:where(.stats--layout-split) .stats__inner {
			display: flex;
			align-items: flex-start;
			gap: var(--so-grid-gutter);
		}
		:where(.stats--layout-split) .stats__intro {
			flex: var(--stats-split) 1 0;
			max-width: none;
		}
		:where(.stats--layout-split) .stats__body {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
		:where(.stats--layout-split) .stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
