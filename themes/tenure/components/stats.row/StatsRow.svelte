<script>
	/**
	 * The figures strip: three or four serif figures, each standing on its own hairline above a short caption, on sand.
	 * Each figure can link to the page that explains it, and then the whole figure is the target. Every figure is the
	 * owner's to supply: the defaults describe how a firm works, never results, and the strip draws nothing of its own
	 * when it has no figures and no words.
	 *
	 * The layout is four or three across from desktop, or the heading in a start rail beside the figures. Two across on
	 * tablets and phones.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items,
		note = '',
		variant_tone = 'muted',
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
	const empty = $derived(!hasIntro && !has(items) && !has(note));
	// An odd number of figures stands one to a row on phones, so no cell is left empty.
	const odd = $derived((items?.length ?? 0) % 2 === 1);
</script>

<section
	class={[
		'stats',
		'so-section',
		`stats--tone-${variant_tone}`,
		`stats--layout-${variant_layout}`,
		empty && 'stats--empty',
		!hasIntro && 'stats--strip',
		odd && 'stats--odd',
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
							<div class={['stats__figure', has(item.link) && 'stats__figure--linked', so_o?.figure, so_oi?.[item.id]?.figure]}>
								<dt class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>
									{#if has(item.link)}
										<SoLink link={item.link} appearance="plain" class="stats__link"><span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span><span class="stats__arrow" aria-hidden="true"></span></SoLink>
									{:else}
										<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>
									{/if}
								</dt>
								<dd class="stats__amount">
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
	/* The ground's marks: the tones below set their own. */
	:where(.stats) {
		--stats-rule: var(--so-color-border);
		--stats-figure: var(--so-color-brand);
		--stats-quiet: var(--so-color-muted);
	}
	.stats {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.stats--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stats--tone-muted) {
		/* The paper hairline all but vanishes on sand: the rule here is mixed from the ink. */
		--stats-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.stats--tone-inverse) {
		--stats-rule: color-mix(in srgb, currentColor 22%, transparent);
		--stats-figure: currentColor;
		--stats-quiet: color-mix(in srgb, currentColor 80%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Figures alone, with no heading: a strip under the section above, not a full section of its own. */
	.stats:where(.stats--strip) {
		padding-block: var(--so-space-2xl);
	}
	@media (min-width: 768px) {
		.stats:where(.stats--strip) {
			padding-block: var(--so-space-3xl);
		}
	}
	/* Nothing to show: the strip takes no room on the page. */
	.stats:where(.stats--empty) {
		padding-block: 0;
	}

	.stats__inner {
		--stats-split: 4;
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* Each figure on its own hairline: the rules break at the gutters, so every figure reads as one entry. */
	.stats__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
	}
	.stats__figure {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stats-rule);
	}
	/* The figure first, its caption under it; the caption stays first in the source, as the term it defines. */
	.stats__amount {
		order: -1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin: 0 0 var(--so-space-sm);
		color: var(--stats-figure);
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stats__unit {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.stats__label {
		max-width: 20em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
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
	}

	/* A linked figure: the caption is the link, and its target covers the whole figure. */
	:where(.stats__label) :global(.stats__link) {
		color: inherit;
	}
	:where(.stats__label) :global(.stats__link::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.stats__arrow {
		display: inline-block;
	}
	.stats__arrow::before {
		content: '\2192';
		margin-inline-start: var(--so-space-xs);
		color: var(--stats-figure);
	}
	.stats__arrow:where(:dir(rtl))::before {
		content: '\2190';
	}
	@media (hover: hover) {
		:where(.stats__label) :global(.stats__link:where(:hover)) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
		.stats__figure:where(.stats__figure--linked:hover) {
			border-block-start-color: var(--stats-figure);
		}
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

	/* An odd count on a phone: one figure to a row, the figure at the start and its caption beside it. */
	@media (max-width: 639.98px) {
		:where(.stats--odd) .stats__grid {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-md);
		}
		:where(.stats--odd) .stats__figure {
			display: grid;
			grid-template-columns: minmax(4rem, max-content) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: start;
		}
		/* The caption's first line level with the figure's cap height, not its foot. */
		:where(.stats--odd) .stats__label {
			padding-block-start: 0.35em;
		}
		:where(.stats--odd) .stats__amount {
			grid-row: 1 / span 2;
			margin: 0;
		}
	}

	@media (min-width: 1024px) {
		.stats__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.stats--layout-three-columns) .stats__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.stats--layout-split) .stats__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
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
