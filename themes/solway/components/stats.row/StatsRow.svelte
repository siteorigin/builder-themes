<script>
	/**
	 * Practical figures: a few numbers a visitor can use (how long a first appointment lasts, how much notice a change
	 * needs), each set large in the display face with a unit, what it measures and an optional line of context. For
	 * figures the owner can stand behind; there is no default count of clients, years or results. A note says where the
	 * figures come from.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'The practical details',
		headingLevel = 'h2',
		lead = '',
		items,
		note = '',
		so_editing,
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

	const shown = $derived((items ?? []).filter((item) => (has(item.label) && has(item.value)) || so_editing));
	// Leave longer fees and ranges more space, and balance two lines of five or six.
	const wide = $derived(shown.some((item) => String(item.value).length > 5));
	const columns = $derived(variant_layout === 'three-columns' || shown.length === 5 || shown.length === 6 ? 3 : 4);
</script>

{#if shown.length || so_editing}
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
		{#if shown.length || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if shown.length}
					<dl data-wide={wide || undefined} data-columns={columns} class={['stats__grid', so_o?.grid]}>
						{#each items as item (item.id)}
							{#if shown.includes(item)}
								<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
									<dd class="stats__reading">
										<span dir={/\p{L}/u.test(item.value) ? 'auto' : 'ltr'} data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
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
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.stats {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.stats:where(.stats--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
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
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.stats__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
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
		max-width: 40rem;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stats__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.stats__inner {
		--stats-split: 4;
	}
	.stats__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* Auto-fit keeps the rule above each figure and gives every row a readable measure. */
	.stats__grid {
		--stats-width: 9;
		--stats-columns: 4;
		--stats-min: calc(var(--stats-width) * 1rem);
		--stats-share: calc((100% - (var(--stats-columns) - 1) * var(--so-space-lg)) / var(--stats-columns));
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(var(--stats-min), var(--stats-share))), 1fr));
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-xl);
	}
	.stats__grid:where([data-columns="3"]) {
		--stats-columns: 3;
	}
	.stats__grid:where([data-wide]) {
		--stats-min: max(15rem, var(--stats-width) * 1rem);
	}
	.stats__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		min-width: 0;
	}
	.stats__reading {
		order: -1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
		margin: 0;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.stats__value:where([dir="ltr"]) {
		unicode-bidi: isolate-override;
	}
	.stats__unit {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.stats__label {
		margin: 0;
	}
	.stats__context {
		margin: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.stats__note {
		max-width: 27em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__unit,
	:where(.stats--tone-inverse) .stats__context,
	:where(.stats--tone-inverse) .stats__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.stats--layout-list) .stats__grid {
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-reading);
		row-gap: var(--so-space-md);
	}
	:where(.stats--layout-list) .stats__figure {
		display: grid;
		grid-template-columns: var(--stats-list-columns, repeat(2, minmax(0, 1fr)));
		align-items: center;
		column-gap: var(--so-space-md);
	}
	:where(.stats--layout-list) .stats__reading {
		order: 0;
		justify-content: var(--stats-list-align, end);
	}
	:where(.stats--layout-list) .stats__grid:where([data-wide]) {
		--stats-list-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
		--stats-list-align: start;
	}
	:where(.stats--layout-list) .stats__context {
		grid-column: 1 / -1;
	}
	@media (min-width: 1024px) {
		:where(.stats--layout-split) .stats__inner {
			flex-flow: row wrap;
			column-gap: var(--so-grid-gutter);
		}
		:where(.stats--layout-split) .stats__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-grid-gutter)) * var(--stats-split) / 12);
			min-width: 0;
		}
		:where(.stats--layout-split) .stats__body {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--stats-split)) / 12);
		}
		:where(.stats--layout-split) .stats__grid {
			--stats-columns: 2;
		}
	}
</style>
