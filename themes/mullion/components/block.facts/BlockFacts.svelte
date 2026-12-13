<script>
	/**
	 * A description list for the title block of a drawing or project. Compact rows
	 * keep labels and values together until the column is too narrow for both.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Project facts',
		headingLevel = 'h3',
		items,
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

	const rows = $derived(so_editing === true ? items : (items ?? []).filter((item) => has(item.value)));
	// Only a block that paints its own background starts a new colour scheme.
	const ground = $derived(variant_tone === 'default' ? 'plain' : `tone-${variant_tone}`);
</script>

{#if has(rows) || so_editing}
	<div class={['facts', `facts--${ground}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(rows)}
			<dl class="facts__list">
				{#each items ?? [] as item (item.id)}
					{#if rows.includes(item)}
						<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
							<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
							<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
							     reads as written, while an Arabic date still reads right to left. -->
							<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
								{#if !has(item.value)}
									—
								{:else}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir="auto">{item.value}</SoLink>
								{/if}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
	</div>
{/if}

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	/* The Label width: how many twelfths of a row the label takes beside its value. */
	.facts {
		--facts-label-split: 5;
		overflow-wrap: anywhere;
		container: facts / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		--facts-line: color-mix(in srgb, currentColor 14%, transparent);
		--facts-rule: currentColor;
	}
	/* A ground of its own gets room inside it; on the page's ground the facts hang from the rule alone. */
	.facts:where(.facts--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.facts:where(.facts--tone-inverse) {
		--facts-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--facts-rule: var(--so-color-on-inverse);
		padding: var(--so-space-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The title of the list: small, medium and sentence case, like a label on a drawing. */
	.facts__heading {
		max-width: 32em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/* One firm rule at the head, hairlines between the rows, nothing under the last. */
	.facts__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--facts-rule);
	}
	.facts__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--facts-line);
	}
	.facts__row:where(:last-child) {
		border-block-end: 0;
	}
	.facts__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.78;
		/* A long label (Commissioned by) breaks between its words in a narrow column, and inside one only when it must. */
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	.facts__value {
		min-width: 0;
		overflow-wrap: anywhere;
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A linked value keeps a 44px target and gives the room back, so the rows keep their rhythm. */
	:where(.facts__value) :global(.so-link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		color: inherit;
		outline-color: currentColor;
		margin-block: min(0px, (1lh - 44px) / 2);
	}

	.facts__label:where(:empty) {
		display: none;
	}
	:where(.facts__label:empty) + .facts__value {
		grid-column: 1 / -1;
	}

	/* Pairs in columns: each pair under its own rule, so the columns read as separate short lists. */
	:where(.facts--layout-grid) .facts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		border-block-start: 0;
	}
	:where(.facts--layout-grid) .facts__row {
		border-block-start: 1px solid var(--facts-rule);
		border-block-end: 0;
	}

	/* Compact rows normally keep the label alongside the value. The label
	   width control adjusts a narrower measure than in the full list. */
	:where(.facts--layout-compact) .facts__row {
		display: grid;
		grid-template-columns: calc(5.5rem + max((var(--facts-label-split) - 5) * 0.3rem, (var(--facts-label-split) - 5) * 0.75rem)) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
		padding-block: var(--so-space-2xs);
	}
	/* Compact rows are tighter than a fingertip, so a linked value takes its full 44px and its row grows to hold it,
	   rather than two links' targets overlapping. */
	:where(.facts--layout-compact .facts__value) :global(.so-link) {
		margin-block: 0;
	}
	@container facts (width < 15rem) {
		:where(.facts--layout-compact) .facts__row {
			display: flex;
			align-items: stretch;
			padding-block: var(--so-space-xs);
		}
	}
	@container facts (min-width: 30rem) {
		:where(.facts--layout-compact) .facts__row {
			grid-template-columns: calc(6.5rem + max((var(--facts-label-split) - 5) * 0.3rem, (var(--facts-label-split) - 5) * 0.75rem)) minmax(0, 1fr);
			padding-block: var(--so-space-xs);
		}
	}

	/* A column wide enough sets the label beside its value; every row's value starts on one edge. */
	@container facts (min-width: 22rem) {
		:where(.facts--layout-default) .facts__row {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-md)) * var(--facts-label-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
	}
	/* Two pairs a row as soon as a phone's column allows: short facts read faster side by side. */
	@container facts (min-width: 20rem) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Across a page-wide column the pairs run in one row, like the title block of a drawing. */
	@container facts (min-width: 48rem) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		}
	}
</style>
