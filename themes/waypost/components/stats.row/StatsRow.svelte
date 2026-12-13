<script>
	/**
	 * Figures: each hangs from a rule of its own, with a small label above a large figure in the display face, an
	 * optional unit and an optional line on when or how. The note under them says where the figures come from. Across,
	 * three across or beside the heading, always start-aligned and never decorated: the figures are the content.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'At a glance',
		heading = 'The house in figures',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Example figures for the main house and gatehouse.',
		sourceLink = null,
		sourceLabel = '',
		variant_size = 'display',
		variant_tone = 'default',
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
	const usable = (item) => has(item.label) && has(item.value);
	const figures = $derived((items ?? []).filter(usable));
	const hasSource = $derived(has(sourceLabel) && (has(sourceLink) || so_editing));
	const split = $derived(hasIntro && variant_layout === 'split');
	const columns = $derived(Math.max(1, Math.min(figures.length, split ? 2 : variant_layout === 'three-columns' || figures.length === 6 ? 3 : 4)));
	// Use a common scale even if one value is a long price or distance.
	const longest = $derived(Math.max(1, ...figures.map((item) => Array.from(item.value.trim()).length)));
</script>

{#if hasIntro || figures.length || so_editing}
	<section
		class={['stats', 'so-section', `stats--tone-${variant_tone}`, split && 'stats--split', variant_size === 'compact' && 'stats--compact', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['stats__wrap', so_o?.wrap]}>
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
				{#if figures.length}
					<div class={['stats__body', so_o?.body]}>
						<dl
							class={['stats__grid', so_o?.grid]}
							style:--stats-columns={columns}
							style:--stats-length={longest}
							style:--stats-rows={figures.some((item) => has(item.context)) ? 3 : 2}
						>
							{#each items as item (item.id)}
								{#if usable(item)}
									<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
										<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
										<dd class="stats__reading">
											<span dir="auto" data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
											{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={['stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
										</dd>
										{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class={['stats__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</dd>{/if}
									</div>
								{/if}
							{/each}
						</dl>
						{#if has(note) || hasSource}
							<div class="stats__source">
								{#if has(note)}<p data-so-text={so_text?.('note')} class={['stats__note', so_o?.note]}>{note}</p>{/if}
								{#if hasSource}
									<SoLink link={sourceLink} appearance="text" data-so-text={so_text?.('sourceLabel')} class={['stats__action', so_o?.source]}>{sourceLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.stats {
		--stats-rule: var(--so-color-text);
		--stats-muted: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
		overflow-wrap: anywhere;
		--stats-size: var(--so-text-stat-size);
	}
	.stats:where(.stats--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--stats-rule: var(--so-color-on-inverse);
		--stats-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/*
	 * The Container's split, in the split layout: how many of twelve columns the heading takes beside the figures, from
	 * desktop up; each side its share of what the gap leaves. Stacked otherwise.
	 */
	.stats--compact {
		--stats-size: var(--so-text-h3-size);
	}
	.stats__wrap {
		container-type: inline-size;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.stats__inner {
		--stats-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
	}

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
		max-width: 44rem;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stats__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stats-muted);
	}

	.stats__body {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* Figures hang from a rule of their own: one across on a phone, two on a tablet, the layout's count from desktop. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		margin: 0;
	}
	.stats__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stats-rule);
	}
	.stats__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--stats-muted);
	}
	.stats__reading {
		container-type: inline-size;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.stats__value {
		font-family: var(--so-text-stat-family);
		font-size: min(var(--stats-size), max(var(--so-text-lead-size), 156cqi / var(--stats-length)));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.stats__unit {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--stats-muted);
	}
	.stats__context {
		max-width: 24em;
		margin: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--stats-muted);
	}
	.stats__note {
		max-width: 44em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--stats-muted);
	}

	.stats__source {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-xl);
	}
	:where(.stats__source) :global(.stats__action) {
		min-block-size: 44px;
	}

	@container (min-width: 28rem) {
		.stats__grid {
			grid-template-columns: repeat(min(2, var(--stats-columns)), minmax(0, 1fr));
		}
		@supports (grid-template-rows: subgrid) {
			.stats__figure {
				display: grid;
				grid-row: span var(--stats-rows);
				grid-template-rows: subgrid;
				align-items: start;
			}
		}
	}
	@container (min-width: 44rem) {
		.stats__grid {
			grid-template-columns: repeat(min(3, var(--stats-columns)), minmax(0, 1fr));
		}
	}
	@container (min-width: 57rem) {
		.stats__grid {
			grid-template-columns: repeat(var(--stats-columns), minmax(0, 1fr));
		}
		:where(.stats--split) .stats__inner {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-3xl);
		}
		:where(.stats--split) .stats__intro {
			flex: var(--stats-split) 1 0;
			min-width: 0;
		}
		:where(.stats--split) .stats__body {
			flex: calc(12 - var(--stats-split)) 1 0;
		}
	}
</style>
