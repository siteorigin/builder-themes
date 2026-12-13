<script>
	/**
	 * Stats, plain: an eyebrow, a heading and supporting copy, then a list of figures, each a label, a value with an
	 * optional unit and an optional line of context, and a note on where the figures come from. Its layout (four or
	 * three across, or the heading beside the figures) is a modifier class for the theme to design. It keeps the
	 * contract and carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'At a glance',
		heading = 'The business in a few facts',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Hours and service area can change, so call to check before you travel.',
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
								<dd class="stats__value-row">
									<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
									{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class="stats__unit">{item.unit}</span>{/if}
								</dd>
								{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class="stats__context">{item.context}</dd>{/if}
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
	/*
	 * Purlin's facts strip: static figures in hairline cells (no counters, no motion), the figure set large in the brand
	 * colour above its label and a line of context. The split layout puts the heading beside a two-across strip.
	 */
	:where(.stats--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.stats--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.stats--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --stats-rule: color-mix(in srgb, currentColor 24%, transparent); --stats-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.stats { align-content: center; padding-block: var(--so-space-section); }
	.stats__inner {
		display: grid;
		row-gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.stats__inner { --stats-split: 4; }
	.stats__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.stats__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.stats__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.stats__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.stats__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stats-quiet, var(--so-color-muted));
	}

	.stats__body { display: grid; gap: var(--so-space-sm); min-width: 0; }
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		min-width: 0;
		border-block-start: 1px solid var(--stats-rule, var(--so-color-border));
		border-inline-start: 1px solid var(--stats-rule, var(--so-color-border));
	}
	.stats__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding: var(--so-space-lg);
		border-block-end: 1px solid var(--stats-rule, var(--so-color-border));
		border-inline-end: 1px solid var(--stats-rule, var(--so-color-border));
	}
	.stats__value-row { order: -1; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--so-space-xs); margin: 0; }
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.stats__unit { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: 1; color: var(--stats-quiet, var(--so-color-muted)); }
	.stats__label { margin-block-start: var(--so-space-xs); font-size: var(--so-text-body-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-body-line-height); }
	.stats__context { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--stats-quiet, var(--so-color-muted)); }
	.stats__note { max-width: 40em; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--stats-quiet, var(--so-color-muted)); }

	@media (min-width: 600px) {
		.stats__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.stats--layout-three-columns) .stats__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media (min-width: 1024px) {
		.stats__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
		:where(.stats--layout-three-columns) .stats__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		:where(.stats--layout-split) .stats__inner { display: flex; align-items: flex-start; column-gap: var(--so-space-xl); }
		:where(.stats--layout-split) .stats__intro { flex: var(--stats-split) 1 0; min-width: 0; max-width: none; }
		:where(.stats--layout-split) .stats__body { flex: calc(12 - var(--stats-split)) 1 0; min-width: 0; }
		:where(.stats--layout-split) .stats__body:where(:only-child) { flex: 1 1 100%; }
		:where(.stats--layout-split) .stats__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (forced-colors: active) { .stats__eyebrow::before { background: Highlight; } }
</style>
