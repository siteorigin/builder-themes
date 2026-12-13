<script>
	/**
	 * Broadsheet's "By the numbers": under an opening centred from tablet, large figures side by side in ruled columns,
	 * each over its unit in small capitals and the sentence that explains it (the label), with an optional second line
	 * (the context) as body text in full ink (REVIEW.md D8, D40). The sentences of a row start on one line, whether or not each
	 * figure has a unit. A unit that is only a sign (%) is part of the figure. On a phone the entries stand one under another, the unit
	 * beside its figure. The note on where the figures come from closes the section as small print.
	 *
	 * Layouts: "Four across" (the default) and "Three across" set that many columns from desktop and two from tablet, or
	 * as many as there are figures when there are fewer; "Heading beside figures" holds the introduction in a start rail
	 * beside a ledger, one row a figure: the figure and its unit in a start track, its sentence in the wide column; "Index
	 * of figures" runs the heading along the start edge over one ruled row a figure, each printed large with its sentence
	 * beside it and the first in the brand color, so a page is read by its numbers.
	 *
	 * A figure can lead somewhere (the table it comes from, the report that found it): its sentence is then the link, with
	 * a small arrow, and the pointer can take it from anywhere in the entry.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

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
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const filled = (item) => has(item.value) || has(item.label) || has(item.context);
	const figures = $derived(items?.filter(filled));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** How many figures stand side by side from desktop: none in the ledger and the index. */
	const columns = $derived(Math.min(items?.length ?? 0, variant_layout === 'three-columns' ? 3 : 4));
	const across = $derived(variant_layout === 'split' || variant_layout === 'index' ? 0 : Math.min(columns, figures?.length ?? 0));
	/** A figure too long for a narrow column at the large size: the whole section takes the smaller one. */
	const long = $derived(Boolean(figures?.some((item) => String(item.value ?? '').length > 6)));
	/** A unit with no letter in it, such as %, belongs to its figure. */
	const isSign = (unit) => has(unit) && !/\p{L}/u.test(unit);
	// A figure made up of digits, punctuation and currency symbols is read in the order it was entered.
	const numeric = (value) => /^[\p{Nd}\p{Sc}.,:+−–—\-\u066b\u066c\s]+$/u.test(value);
	/** A figure with a unit under it: every figure keeps that line, so the sentences start level. */
	const units = $derived(Boolean(figures?.some((item) => has(item.value) && has(item.unit) && !isSign(item.unit))));

	// The stylesheet reserves a line for the units. If a unit wraps or a figure is enlarged, let the other
	// figures on that same line keep pace. Only the track changes height, never the elements we measure.
	function alignLabels(grid) {
		if (!figures?.length || across < 2) return;
		const amounts = Array.from(grid.querySelectorAll('.stats__amount'));
		const observer = new ResizeObserver(() => {
			const lines = new Map();
			const rows = amounts.map((amount) => amount.parentElement?.offsetTop);
			for (const [i, amount] of amounts.entries()) {
				const top = rows[i];
				lines.set(top, Math.max(lines.get(top) ?? 0, amount.offsetHeight));
			}
			for (const [i, amount] of amounts.entries()) {
				amount.parentElement?.style.setProperty('--stats-line', lines.get(rows[i]) + 'px');
			}
		});
		for (const amount of amounts) observer.observe(amount);
		return () => {
			observer.disconnect();
			for (const amount of amounts) amount.parentElement?.style.removeProperty('--stats-line');
		};
	}
</script>

<!-- With no figure and no note the visitor sees no section, not a heading over nothing, unless its heading is the page's title. -->
{#if has(figures) || has(note) || so_editing || headingLevel === 'h1'}
<section
	class={['stats', 'so-section', `stats--tone-${variant_tone}`, `stats--layout-${variant_layout}`, across > 0 && `stats--across stats--across-${across}`, units && 'stats--units', long && 'stats--long', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
		{#if has(figures) || has(note)}
			<div class={['stats__body', so_o?.body]}>
				{#if has(figures)}
					<dl class={['stats__grid', so_o?.grid]} {@attach alignLabels}>
						{#each items as item (item.id)}
							{#if filled(item)}
								<div class={['stats__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
									<dt class={['stats__label', so_o?.label, so_oi?.[item.id]?.label]}>
										{#if has(item.label)}
											{#if has(item.link)}
												<SoLink link={item.link} appearance="plain" class="stats__link"><span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span><span class="stats__tail" aria-hidden="true">&#8288;<SoIcon name="arrow-right" class="stats__arrow" /></span></SoLink>
											{:else}
												<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>
											{/if}
										{/if}
									</dt>
									<dd class={['stats__amount', has(item.value) && isSign(item.unit) && 'stats__amount--signed']}>
										<span data-so-text={so_text?.('items.value', item.id)} class={['stats__value', so_o?.value, so_oi?.[item.id]?.value]}>{#if numeric(item.value)}<bdo dir="ltr">{item.value}</bdo>{:else if has(item.value)}{item.value}{:else}—{/if}</span>
										{#if has(item.value) && has(item.unit)}<span data-so-text={so_text?.('items.unit', item.id)} class={[isSign(item.unit) ? 'stats__sign' : 'stats__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>{/if}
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
	/* A taller section than its content (the Section part's minimum height) holds the content on its middle. */
	.stats {
		align-content: center;
		container: stats / inline-size;
		overflow-wrap: anywhere;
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
	/* The Container part. Its split is how many of twelve columns the heading takes beside the figures in the ledger
	 * layout from desktop up; the column gap between them is the layout's own, so the owner's gap is the rows'. */
	.stats__inner {
		--stats-split: 4;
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

	/* One entry under another on a phone, parted by space. */
	.stats__grid {
		--stats-index-share: 5; /* How many of twelve parts of the row a figure takes beside its sentence in the index. */
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
	}
	/* Each entry there is one full-width track: the figure and unit, then the sentence, then its context. */
	.stats__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		align-items: baseline;
		min-width: 0;
	}
	.stats__amount {
		align-self: baseline;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		grid-row: 1;
		margin: 0;
		min-width: 0;
	}
	/* The figure a step over the section's heading, so it is what the eye finds first (REVIEW.md D40). */
	.stats__value,
	.stats__sign {
		min-inline-size: 0;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: anywhere;
	}
	/* In the ledger, and where a figure is too long for a narrow column, the heading's own size. */
	.stats__value:where(.stats--layout-split *, .stats--long *),
	.stats__sign:where(.stats--layout-split *, .stats--long *) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* A sign stands against its figure. */
	.stats__amount:where(.stats__amount--signed) {
		column-gap: 0;
		flex-wrap: nowrap;
	}
	.stats__unit {
		min-inline-size: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.stats__label {
		min-width: 0;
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
	/* The note closes the section as small print. */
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

	/* A figure that leads somewhere: its sentence is the link, and its box reaches over the whole entry. */
	:where(.stats__label) :global(.stats__link) {
		display: block;
		min-block-size: 44px;
		--so-plain-link-line: underline;
	}
	.stats__figure:where(:has(:global(.stats__link:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.stats__label) :global(.stats__link:where(:focus-visible)) {
		outline-color: transparent;
		text-decoration: underline;
	}
	.stats__figure:where(:has(:global(.stats__link))) {
		position: relative;
	}
	:where(.stats__label) :global(.stats__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The arrow holds to the sentence's last word. */
	.stats__tail {
		white-space: nowrap;
	}
	:where(.stats__label) :global(.stats__arrow) {
		display: inline-block;
		inline-size: 0.8em;
		block-size: 0.8em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: -0.05em;
	}
	:where(.stats__label) :global(.stats__arrow:where(:dir(rtl))) {
		scale: -1 1;
	}

	/* The index: one ruled row a figure, printed at the display size, its sentence a standfirst's size beside it. The
	 * first is the page's lead, in the brand color. */
	.stats__heading:where(.stats--layout-index *) {
		max-width: none;
	}
	.stats__grid:where(.stats--layout-index *) {
		row-gap: 0;
	}
	.stats__figure:where(.stats--layout-index *) {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.stats__figure:where(.stats--layout-index *):where(:first-child) {
		border-block-start-color: currentColor;
	}
	.stats__figure:where(.stats--layout-index *):where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.stats__value:where(.stats--layout-index *),
	.stats__sign:where(.stats--layout-index *) {
		font-size: var(--so-text-display-size);
		line-height: 1;
	}
	/* Keep a long index entry within the track beside its explanation. */
	:where(.stats--layout-index.stats--long) .stats__value,
	:where(.stats--layout-index.stats--long) .stats__sign {
		font-size: clamp(var(--so-text-h2-size), 7cqi, var(--so-text-display-size));
	}
	.stats__amount:where(.stats--layout-index .stats__figure:first-child *) {
		color: var(--so-color-brand);
	}
	.stats__amount:where(.stats--layout-index.stats--tone-inverse .stats__figure:first-child *) {
		color: var(--so-color-accent);
	}
	.stats__label:where(.stats--layout-index *) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@container stats (min-width: 42rem) {
		.stats__figure:where(.stats--layout-index *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--stats-index-share) / 12)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			gap: 0 var(--so-grid-gutter);
		}
		/* The figure stands beside both its lines, so its height never opens a gap between them. */
		.stats__amount:where(.stats--layout-index *) {
			grid-row: 1 / span 2;
		}
		.stats__label:where(.stats--layout-index *) {
			grid-column: 2;
			grid-row: 1;
		}
		.stats__context:where(.stats--layout-index *) {
			grid-column: 2;
			grid-row: 2;
			margin-block-start: var(--so-space-xs);
		}
	}

	/* From tablet the figures stand side by side under the centred opening, a column rule between them, a little nearer the text before
	 * it (REVIEW.md D44). */
	@container stats (min-width: 42rem) {
		.stats__inner:where(.stats--across *) {
			row-gap: var(--so-space-2xl);
		}
		.stats__intro:where(.stats--across *) {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.stats__grid:where(.stats--across *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.stats__figure:where(.stats--across *) {
			grid-template-rows: minmax(var(--stats-line, 0px), auto) auto auto;
			position: relative;
			row-gap: 0;
			align-content: start;
		}
		.stats__amount:where(.stats--across *) {
			align-self: start;
		}
		/* Where any figure has a unit under it, every figure keeps the room for one. */
		.stats__amount:where(.stats--across.stats--units *) {
			align-content: start;
			min-block-size: calc(var(--so-text-h1-size) * var(--so-text-h1-line-height) + var(--so-space-xs) + var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height));
		}
		.stats__amount:where(.stats--across.stats--units.stats--long *) {
			min-block-size: calc(var(--so-text-h2-size) * var(--so-text-h2-line-height) + var(--so-space-xs) + var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height));
		}
		.stats__unit:where(.stats--across *) {
			flex-basis: 100%;
			margin-block-start: var(--so-space-xs);
		}
		.stats__label:where(.stats--across *) {
			margin-block-start: var(--so-space-md);
		}
		.stats__context:where(.stats--across *) {
			margin-block-start: var(--so-space-xs);
		}
		.stats__note:where(.stats--across *) {
			margin-inline: auto;
			text-align: center;
		}
		.stats__figure:where(.stats--across *)::after {
			pointer-events: none;
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.stats__figure:where(.stats--across *:nth-child(2n))::after {
			content: '';
		}
		/* One figure alone stands on the opening's axis. */
		.stats__grid:where(.stats--across-1 *) {
			grid-template-columns: minmax(0, var(--so-container-reading));
			justify-content: center;
			text-align: center;
		}
		.stats__amount:where(.stats--across-1 *) {
			justify-content: center;
		}

		/* The ledger: every figure shares one start track sized to the widest figure and unit (a little over a third of the measure at
		 * most), the sentence beside it on the same baseline and its context under that. The note sits on the sentence
		 * track. */
		.stats__body:where(.stats--layout-split *) {
			display: grid;
			grid-template-columns: fit-content(36%) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		.stats__grid:where(.stats--layout-split *),
		.stats__figure:where(.stats--layout-split *) {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
		}
		.stats__label:where(.stats--layout-split *) {
			grid-column: 2;
			grid-row: 1;
		}
		.stats__context:where(.stats--layout-split *) {
			grid-column: 2;
			grid-row: 2;
		}
		.stats__note:where(.stats--layout-split *) {
			grid-column: 2;
		}
		.stats__note:where(.stats--layout-split *):where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	@container stats (min-width: 56rem) {
		.stats__grid:where(.stats--across-3 *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.stats__grid:where(.stats--across-4 *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.stats__figure:where(.stats--across-3 *, .stats--across-4 *)::after {
			content: '';
		}
		.stats__figure:where(.stats--across-3 *:nth-child(3n + 1), .stats--across-4 *:nth-child(4n + 1))::after {
			content: none;
		}

		/* Heading beside figures: the introduction in a start rail, its share of twelve (a third by default), the ledger in
		 * the wide column beside it. */
		.stats__inner:where(.stats--layout-split *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--stats-split) / 12)) minmax(0, 1fr);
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
