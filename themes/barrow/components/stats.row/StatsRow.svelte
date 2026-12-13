<script>
	/** Comparable figures share a scale. A range, an ambiguous number or a different unit leaves the values in type alone. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Field shirt',
		heading = 'A medium, laid flat',
		headingLevel = 'h2',
		lead = '',
		items,
		maximum = 0,
		sourceLabel = '',
		sourceLink = null,
		variant_mark = 'rule',
		variant_size = 'display',
		note = 'Use the same points on a shirt you already wear.',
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

	const readings = $derived((items ?? []).filter((item) => has(item.value)));
	const labelled = $derived(readings.every((item) => has(item.label)));
	const linked = $derived(has(sourceLink) && has(sourceLabel));
	const limit = $derived.by(() => {
		if (variant_mark !== 'bar' || !readings.length) return 0;
		const unit = readings[0].unit?.trim() ?? '';
		if (!readings.every((item) => (item.unit?.trim() ?? '') === unit && /^\d+(?:\.\d+)?$/.test(item.value.trim()))) return 0;
		const largest = Math.max(...readings.map((item) => Number(item.value)));
		const cap = maximum || (unit === '%' ? 100 : largest);
		return cap >= largest && Number.isFinite(cap) ? cap : 0;
	});
</script>

<section
	class={['stats', 'so-section', 'stats--tone-' + variant_tone, 'stats--layout-' + variant_layout, 'stats--size-' + variant_size, variant_mark !== 'plain' && !limit && 'stats--ruled', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['stats__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['stats__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['stats__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['stats__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['stats__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if readings.length || has(note) || linked}
			<div class={['stats__body', so_o?.body]}>
				{#if readings.length}
					<svelte:element this={labelled ? 'dl' : 'ul'} class={['stats__grid', so_o?.grid]} style:--figures={readings.length}>
						{#each items as item (item.id)}
							{#if has(item.value)}
								<svelte:element this={labelled ? 'div' : 'li'} class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									{#if has(item.label)}
										<svelte:element this={labelled ? 'dt' : 'p'} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]} data-so-text={so_text?.('items.label', item.id)}>{item.label}</svelte:element>
									{/if}
									<svelte:element this={labelled ? 'dd' : 'p'} class="stats__reading">
										<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
										{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
										{#if limit}
											<span aria-hidden="true" class="stats__track"><span class="stats__bar" style:width={Number(item.value) / limit * 100 + '%'}></span></span>
										{/if}
									</svelte:element>
									{#if has(item.context)}
										<svelte:element this={labelled ? 'dd' : 'p'} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]} data-so-text={so_text?.('items.context', item.id)}>{item.context}</svelte:element>
									{/if}
								</svelte:element>
							{/if}
						{/each}
					</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
				{#if linked}
					<SoLink link={sourceLink} appearance="text" class={['stats__source', so_o?.source]} data-so-text={so_text?.('sourceLabel')}>{sourceLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.stats {
		container: stats / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.stats:where(.stats--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .stats:where(:not(:has(.stats__inner > *))) {
		display: none;
	}
	.stats__inner {
		display: grid;
		--stats-split: 4;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.stats__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		color: var(--so-color-muted);
	}
	:where(.stats--tone-inverse) .stats__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.stats__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		container: readings / inline-size;
	}
	.stats__grid {
		--across: 1;
		display: grid;
		grid-template-columns: repeat(min(var(--figures), var(--across)), minmax(0, 1fr));
		gap: var(--so-space-lg);
	}
	.stats__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.stats--ruled) .stats__figure {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.stats__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
		order: -1;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
		unicode-bidi: isolate;
	}
	:where(.stats--size-compact) .stats__value {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stats__unit {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.stats__label {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.stats__context, .stats__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		max-width: 42rem;
	}
	:where(.stats--tone-inverse) .stats__context, :where(.stats--tone-inverse) .stats__note {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.stats__track {
		flex-basis: 100%;
		background: color-mix(in srgb, currentColor 14%, transparent);
	}
	.stats__bar {
		display: block;
		height: var(--so-space-xs);
		background: currentColor;
	}
	:where(.stats__body) :global(.stats__source) {
		justify-self: start;
	}
	:where(.stats--tone-inverse) :global(.stats__source) {
		color: var(--so-color-on-inverse);
	}

	@container readings (min-width: 18rem) {
		.stats__grid {
			--across: 2;
		}
	}
	@container readings (width < 32rem) {
		.stats__grid:where(:has(> :nth-child(3):last-child)) {
			--across: 1;
		}
	}
	@container readings (min-width: 32rem) {
		:where(.stats--layout-three-columns, .stats--layout-default) .stats__grid {
			--across: 3;
		}
	}
	@container readings (min-width: 56rem) {
		:where(.stats--layout-default) .stats__grid {
			--across: 4;
		}
	}
	@container stats (min-width: 48rem) {
		:where(.stats--layout-split) .stats__inner:where(:has(.stats__intro + .stats__body)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--stats-split) / 12)) minmax(0, 1fr);
			align-items: start;
		}
	}
</style>
