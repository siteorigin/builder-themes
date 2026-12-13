<script>
	/**
	 * Key facts: label and value pairs (hours, fees, what to bring) as a description list under a heavy ink rule, with
	 * no card on paper. Each pair is a hairline row with a label, beside its value once the block is wide enough;
	 * stacked puts every label above its value, grid sets the pairs out in columns, and credits sets them as a film's
	 * closing roll, the labels and the larger values meeting on a centre line. A value can link somewhere,
	 * such as an email or a map. The muted and dark tones are solid fields.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'A first project at a glance',
		headingLevel = 'h3',
		items = [],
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

	const visible = (item) => so_editing === true || has(item.label);
	const count = $derived(items.filter(visible).length);
</script>

<div class={['facts', variant_tone !== 'default' && `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!has(heading) && !count && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(items)}
		<dl hidden={!count} class={['facts__list', count === 2 && 'facts__list--two', count > 1 && 'facts__list--many', so_o?.list]}>
			{#each items as item (item.id)}
				<div hidden={!visible(item)} class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
					<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
					<dd class="facts__value-cell">
						{#if !has(item.value)}
							<span class="facts__empty">—</span>
						{:else if has(item.link)}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class={['facts__value-link', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</SoLink>
						{:else}
							<span data-so-text={so_text?.('items.value', item.id)} class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
						{/if}
						{#if has(item.detail)}<p data-so-text={so_text?.('items.detail', item.id)} class={['facts__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	.facts {
		--facts-label-split: 6;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.facts:where(.facts--tone-muted, .facts--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start: 0;
	}
	.facts:where(.facts--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.facts:where(.facts--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.facts__heading {
		max-width: 32em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}

	/* Rows ruled off by hairlines, closed by one below the last. */
	.facts__list {
		display: flex;
		flex-direction: column;
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.facts__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	/* Grid: pairs in columns, each under its own hairline, with no closing rule. */
	:where(.facts--layout-grid) .facts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		border-block-end: 0;
	}

	/* From a medium card the label sits beside its value; a grid's pairs share their rows' lines across columns. */
	@container (min-width: 480px) {
		:where(.facts--layout-default) .facts__row {
			display: grid;
			grid-template-columns: min(18rem, calc((100% - var(--so-space-lg)) * var(--facts-label-split) / 12)) minmax(0, 1fr);
			align-items: baseline;
			gap: 0 var(--so-space-lg);
		}
		:where(.facts--layout-grid) .facts__list--many {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.facts--layout-grid) .facts__row {
			display: grid;
			grid-row: span 2;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: var(--so-space-2xs);
		}
	}
	@container (min-width: 720px) {
		:where(.facts--layout-grid) .facts__list--many:where(:not(.facts__list--two)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Credits: no rules; each role runs up to the centre line and its name away from it. */
	.facts:where(.facts--layout-credits) {
		gap: var(--so-space-md);
		border-block-start: 0;
	}
	/* The heading stands over the names, on their line. */
	.facts__heading:where(.facts--layout-credits *) {
		margin-inline-start: calc((100% - var(--so-space-lg)) * var(--facts-label-split) / 15 + var(--so-space-lg));
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	:where(.facts--layout-credits) .facts__list {
		gap: var(--so-space-md);
		border-block-end: 0;
	}
	:where(.facts--layout-credits) .facts__row {
		display: grid;
		grid-template-columns: calc((100% - var(--so-space-lg)) * var(--facts-label-split) / 15) minmax(0, 1fr);
		align-items: baseline;
		gap: 0 var(--so-space-lg);
		padding-block: 0;
		border-block-start: 0;
	}
	@container (min-width: 720px) {
		:where(.facts--layout-credits) .facts__row {
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--facts-label-split) / 12) minmax(0, 1fr);
		}
		.facts__heading:where(.facts--layout-credits *) {
			margin-inline-start: calc((100% - var(--so-space-lg)) * var(--facts-label-split) / 12 + var(--so-space-lg));
		}
	}

	.facts__label {
		min-width: 0;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* A value runs the way its own words do, not the page: on a right-to-left page "1,250 R", "TOUR-42", "09:00–17:00"
	   and a phone number read as written, while an Arabic date still reads right to left. The cell keeps the page's
	   direction, so every value starts on the same edge. */
	.facts__value-cell {
		min-width: 0;
		max-width: 30em;
	}
	.facts__value {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
		unicode-bidi: plaintext;
	}
	/* Padded to a comfortable target without moving the line. */
	:where(.facts__value-cell) :global(.facts__value-link) {
		min-width: 0;
		display: inline-block;
		align-content: center;
		min-height: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		margin-block: calc(-1 * var(--so-space-xs));
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-align: start;
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
		unicode-bidi: plaintext;
	}
	.facts__label:where(.facts--layout-credits *) {
		text-align: end;
	}
	:where(.facts--layout-credits .facts__value-cell) :global(.facts__value-link) {
		margin-block: 0;
		padding-block: 0;
	}
	:where(.facts--layout-credits .facts__value-cell) :global(.facts__value-link),
	.facts__value:where(.facts--layout-credits *) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.facts__empty {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.facts--tone-inverse) .facts__label,
	:where(.facts--tone-inverse) .facts__empty {
		color: var(--so-color-on-inverse);
	}
	.facts__detail {
		margin-block-start: var(--so-space-2xs);
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		white-space: pre-line;
	}
	:where(.facts--tone-inverse) .facts__detail {
		color: var(--so-color-on-inverse);
	}
	/* On a narrow column the same credits fall on one edge. */
	@container (width < 300px) {
		:where(.facts--layout-credits) .facts__heading {
			margin-inline-start: 0;
		}
		:where(.facts--layout-credits) .facts__row {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.facts--layout-credits) .facts__label {
			text-align: start;
		}
	}
	.facts:where([hidden]),
	.facts__list:where([hidden]),
	.facts__row:where([hidden]) {
		display: none;
	}
</style>
