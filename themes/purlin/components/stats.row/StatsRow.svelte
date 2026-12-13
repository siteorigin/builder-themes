<script>
	/** A few business facts as a ruled grid or as full rows. Each item starts with a value and can carry a unit, label and source. */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'At a glance',
		heading = 'Hours and coverage',
		headingLevel = 'h2',
		lead = '',
		items,
		note = '',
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

	const figures = $derived(items?.some((item) => has(item.value)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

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
		{#if figures || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if figures}
					<ul role="list" class={['stats__grid', so_o?.grid]}>
						{#each items as item (item.id)}
							{#if has(item.value)}
								<li class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<p class="stats__value-row">
										<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{@render prose(item.value)}</span>
										{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
									</p>
									{#if has(item.label)}<p data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</p>{/if}
									{#if has(item.context)}<p data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{@render prose(item.context)}</p>{/if}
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

<style>
	/*
	 * Purlin's facts strip: static figures in hairline cells (no counters, no motion), the figure set large in the brand
	 * colour above its label and a line of context. The split layout puts the heading beside a two-across strip.
	 */
	:where(.stats--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.stats--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.stats--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --stats-rule: color-mix(in srgb, currentColor 24%, transparent); --stats-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	:where(.stats--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--stats-rule: color-mix(in srgb, currentColor 32%, transparent);
		--stats-quiet: currentColor;
		--so-eyebrow-mark: var(--so-color-brand-mark, var(--so-color-accent));
	}
	.stats { container: figures / inline-size; align-content: center; padding-block: var(--so-space-section); }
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
	.stats__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.stats__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stats-quiet, var(--so-color-muted));
	}

	.stats__body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-sm); min-width: 0; }
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		min-width: 0;
		border-block-start: 1px solid var(--stats-rule, var(--so-color-border));
		border-inline-start: 1px solid var(--stats-rule, var(--so-color-border));
	}
	.stats__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding: clamp(var(--so-space-md), 2.5cqi, var(--so-space-lg));
		border-block-end: 1px solid var(--stats-rule, var(--so-color-border));
		border-inline-end: 1px solid var(--stats-rule, var(--so-color-border));
	}
	.stats__value-row { min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--so-space-xs); margin: 0; }
	.stats__value {
		min-width: 0;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.stats__unit { min-width: 0; font-family: var(--so-text-lead-family); font-size: var(--so-text-lead-size); font-weight: var(--so-text-lead-weight); line-height: 1; color: var(--stats-quiet, var(--so-color-muted)); }
	.stats__label { margin-block-start: var(--so-space-xs); font-size: var(--so-text-body-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-body-line-height); }
	.stats__context { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--stats-quiet, var(--so-color-muted)); }
	.stats__note { max-width: 40em; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--stats-quiet, var(--so-color-muted)); }

	/* A partial strip shares the whole width. Two rows of three read more easily than four and two. */
	@container figures (min-width: 37.5rem) {
		.stats__grid { --stats-across: 2; grid-template-columns: repeat(var(--stats-across), minmax(0, 1fr)); }
		:where(.stats--layout-rows) .stats__figure { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-content: center; column-gap: var(--so-grid-gutter); }
		:where(.stats--layout-rows) .stats__value-row { grid-row: 1 / span 2; align-self: center; }
		:where(.stats--layout-rows) .stats__label { align-self: end; margin-block-start: 0; }
		:where(.stats--layout-rows) .stats__context { grid-column: 2; }
	}
	@container figures (min-width: 48rem) {
		:where(.stats--layout-three-columns, .stats--layout-default) .stats__grid:where(:has(> :nth-child(3)):not(:has(> :nth-child(4):last-child))) { --stats-across: 3; }
	}
	@container figures (min-width: 64rem) {
		:where(.stats--layout-default) .stats__grid:where(:has(> :nth-child(4):last-child, > :nth-child(7))) { --stats-across: 4; }
		:where(.stats--layout-split) .stats__inner { display: flex; align-items: flex-start; column-gap: var(--so-grid-gutter); }
		:where(.stats--layout-split) .stats__intro { flex: var(--stats-split) 1 0; min-width: 0; max-width: none; }
		:where(.stats--layout-split) .stats__body { flex: calc(12 - var(--stats-split)) 1 0; min-width: 0; }
	}
	.stats__grid:where(:has(> :only-child)), :where(.stats--layout-rows) .stats__grid { --stats-across: 1; }
	/* The last figure closes the ruled edge. A custom column layout keeps its own tracks. */
	@container figures (min-width: 37.5rem) and (width < 48rem) {
		.stats__figure:where(.stats__grid:not([class*="so-o-"]) > :last-child:nth-child(odd)) { grid-column: 1 / -1; }
	}
	@container figures (min-width: 48rem) {
		.stats__figure:where(.stats--layout-split .stats__grid:not([class*="so-o-"]) > :last-child:nth-child(odd)) { grid-column: 1 / -1; }
		.stats__figure:where(:is(.stats--layout-default, .stats--layout-three-columns) .stats__grid:not([class*="so-o-"]) > :last-child:is(:nth-child(5), :nth-child(8))) { grid-column: span 2; }
		.stats__figure:where(:is(.stats--layout-default, .stats--layout-three-columns) .stats__grid:not([class*="so-o-"]) > :last-child:nth-child(7)) { grid-column: 1 / -1; }
	}
	@container figures (min-width: 64rem) {
		.stats__figure:where(.stats--layout-default .stats__grid:not([class*="so-o-"]) > :last-child:nth-child(7)) { grid-column: span 2; }
		.stats__figure:where(.stats--layout-default .stats__grid:not([class*="so-o-"]) > :last-child:nth-child(8)) { grid-column: auto; }
	}
	@media (forced-colors: active) { .stats__eyebrow::before { background: Highlight; } }
</style>
