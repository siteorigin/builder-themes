<script>
	/**
	 * Broadsheet's "By the numbers": a ledger, not a row of big numerals. After the kicker, heading and italic
	 * standfirst on one start edge, each figure is a row: from tablet the figure at the h2 size in tabular numerals,
	 * with its unit in small capitals after it, holds a start track shared by every row and sized to the widest figure,
	 * and the sentence that explains it (the label)
	 * takes the wide column on the same baseline, with its context under it, both read as body text in full ink
	 * (REVIEW.md D8); the kicker and the unit are labels (D7). On a phone each entry is
	 * one full-width track, the figure and unit over the sentence. Space parts the entries. The note on where the
	 * figures come from closes the ledger as small print.
	 *
	 * Layouts: "Four across" (the default) is the ledger across the page's measure; "Three across" sets each row in three
	 * columns from desktop (the figure, the sentence, then its context at the end), like a ledger with a source column;
	 * "Heading beside figures" holds the introduction in a start rail with the ledger beside it. Below desktop all three
	 * are the two-column ledger. The labels name Foundation's arrangement; Broadsheet keeps its ledger in every one.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'What fourteen issues add up to',
		headingLevel = 'h2',
		lead = '',
		items,
		note = 'Counted from the archive, winter issue.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="stats__inner">
		{#if hasIntro}
			<div class="stats__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="stats__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stats__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="stats__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items) || has(note)}
			<div class="stats__body">
				{#if has(items)}
					<dl class={['stats__grid', so_o?.grid]}>
						{#each items as item (item.id)}
							<div class="stats__figure">
								<dt data-so-text={so_text?.('items.label', item.id)} class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
								<dd class="stats__amount">
									<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
									{#if has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class="stats__unit">{item.unit}</span>{/if}
								</dd>
								{#if has(item.context)}<dd data-so-text={so_text?.('items.context', item.id)} class="stats__context">{item.context}</dd>{/if}
							</div>
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class="stats__note">{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.stats {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.stats:where(.stats--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.stats:where(.stats--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.stats__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.stats__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.stats__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The ledger: one row a figure, parted by space. */
	.stats__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
	}
	/* On a phone each entry is one full-width track: the figure and unit, then the sentence, then its context. */
	.stats__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		align-items: baseline;
		min-width: 0;
	}
	.stats__amount {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		grid-row: 1;
		margin: 0;
		min-width: 0;
	}
	.stats__value {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: anywhere;
	}
	.stats__unit {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.stats__label {
		grid-row: 2;
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	/* The context is a sentence the reader reads, like the label over it: body text in full ink (REVIEW.md D8). */
	.stats__context {
		grid-row: 3;
		max-width: var(--so-container-reading);
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	/* The note closes the ledger as small print, on the sentence column's start edge. */
	.stats__note {
		max-width: min(var(--so-container-reading), 50ch);
		margin-block-start: var(--so-space-2xl);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.stats__note:where(:only-child) {
		margin-block-start: 0;
	}
	:where(.stats--tone-inverse) .stats__unit,
	:where(.stats--tone-inverse) .stats__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From tablet, the ledger: every figure shares one start track sized to the widest figure and unit (a quarter of the
	 * measure at most), the sentence beside it on the same baseline and its context under that. The note sits on the
	 * sentence track. */
	@media (min-width: 768px) {
		.stats__body {
			display: grid;
			grid-template-columns: fit-content(25%) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		.stats__grid {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
		}
		.stats__figure {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
		}
		.stats__amount {
			grid-column: 1;
			grid-row: 1;
		}
		.stats__label {
			grid-column: 2;
			grid-row: 1;
		}
		.stats__context {
			grid-column: 2;
			grid-row: 2;
		}
		.stats__note {
			grid-column: 2;
		}
		.stats__note:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	/* The plain ledger stands on the masthead's axis from tablet width: the opening centred, then the figures and their
	 * sentences as one bounded block (the figure track as wide as its figures, the sentences on the reading measure),
	 * each line still reading from its start edge. */
	@media (min-width: 768px) {
		.stats__intro:where(.stats--layout-default *) {
			display: grid;
			justify-items: center;
			text-align: center;
		}
		.stats__body:where(.stats--layout-default *) {
			grid-template-columns: fit-content(25%) minmax(0, var(--so-container-reading));
			justify-content: center;
		}
	}

	@media (min-width: 1024px) {
		/* Three across: the figure, the sentence up to the reading measure, then its context in a third column after it. */
		.stats__body:where(.stats--layout-three-columns *) {
			grid-template-columns: fit-content(25%) minmax(0, var(--so-container-reading)) minmax(0, 1fr);
		}
		.stats__context:where(.stats--layout-three-columns *) {
			grid-column: 3;
			grid-row: 1;
			margin-block-start: 0;
		}

		/* Heading beside figures: the introduction in a start rail, the ledger in the wide column beside it. */
		.stats__inner:where(.stats--layout-split *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		.stats__body:where(.stats--layout-split *) {
			grid-column: 2;
		}
		.stats__body:where(.stats--layout-split *):where(:only-child) {
			grid-column: 1 / -1;
		}
		.stats__heading:where(.stats--layout-split *) {
			max-width: 12em;
		}
	}
</style>
