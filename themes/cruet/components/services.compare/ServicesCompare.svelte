<script>
	/**
	 * A few offers (kinds of event, services, packages) compared on the same few facts, set like a printed price list:
	 * the column heads over an ink rule, a row per offer on dotted hairlines, the offer's name in the display face and
	 * linked to its own page, and each fact in its own aligned column, so the eye reads across a row and down a column.
	 *
	 * Every row is a list item holding a heading and a description list, so each value keeps its label whatever the
	 * width: on a wide box the labels are spoken but not shown (the column heads show them once, and are hidden from
	 * screen readers so nothing is read twice); on a narrow one each row becomes a short entry with its facts as label and
	 * value lines. A fact with no label has no column; a missing value shows a dash, so a gap reads as a gap.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Events we cater',
		heading = 'Four kinds of event, side by side',
		headingLevel = 'h2',
		lead = 'How many guests, how the food is served and how much notice we need. Each kind of event has its own page.',
		nameLabel = 'Event',
		labelOne = 'Usual size',
		labelTwo = 'How it is served',
		labelThree = 'Notice we need',
		items = [],
		note = '',
		linkLabel = '',
		link = { type: 'none', target: '' },
		actionLabel = '',
		actionLink = { type: 'none', target: '' },
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const NEXT = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6', h6: 'h6' };
	const itemLevel = $derived(has(heading) ? (NEXT[headingLevel] ?? 'h3') : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	/** The facts that have a label, in order: each is a column. */
	const facts = $derived(
		[
			{ key: 'one', label: labelOne, field: 'labelOne' },
			{ key: 'two', label: labelTwo, field: 'labelTwo' },
			{ key: 'three', label: labelThree, field: 'labelThree' }
		].filter((f) => has(f.label))
	);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasLink = $derived(has(link) && has(linkLabel));
	const hasAction = $derived(has(actionLink) && has(actionLabel));
	const hasFoot = $derived(has(note) || hasAction);
	/**
	 * The entries a visitor sees: one with nothing a visitor would read is left out (a value under a column with no
	 * label is not shown). The editor keeps every one, to fill in.
	 */
	const shown = $derived(
		(Array.isArray(items) ? items : []).filter((item) => so_editing || has(item?.title) || has(item?.summary) || facts.some((fact) => has(item?.[fact.key])))
	);
	const rows = $derived(shown.length > 0);
</script>

<!-- With no entries there is nothing to compare, so the section is left out (kept in the editor). -->
{#if rows || so_editing}
	<section class={['compare', 'so-section', `compare--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
		<div class={['compare__container', so_o?.container]}>
			{#if hasIntro || hasLink}
				<div class={['compare__head', so_o?.head]}>
					{#if hasIntro}
						<div class="compare__intro">
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if hasLink}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['compare__more', so_o?.link]}>{linkLabel}</SoLink>{/if}
				</div>
			{/if}
			{#if has(items)}
				<div class={['compare__table', `compare__table--facts-${facts.length}`, so_o?.table]}>
					<!-- The column heads, shown once on a wide box. Each value's own label carries the words to a screen reader. -->
					<div class="compare__columns" aria-hidden="true">
						<span data-so-text={so_text?.('nameLabel')} class="compare__column">{nameLabel}</span>
						{#each facts as fact (fact.key)}
							<span data-so-text={so_text?.(fact.field)} class="compare__column">{fact.label}</span>
						{/each}
					</div>
					<ul class="compare__rows" role="list">
						{#each items ?? [] as item (item.id)}
							{#if shown.includes(item)}
								<li class={['compare__row', so_o?.row, so_oi?.[item.id]?.row]}>
									<div class="compare__name">
										{#if has(item.title) || so_editing}
										<svelte:element this={itemLevel} class={['compare__title', so_o?.title, so_oi?.[item.id]?.title]}>
											{#if has(item.link) && has(item.title)}
												<SoLink link={item.link} appearance="plain" class="compare__link"><span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span></SoLink>
											{:else}
												<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
											{/if}
										</svelte:element>
										{/if}
										{#if has(item.summary)}<p data-so-text={so_text?.('items.summary', item.id)} class={['compare__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>{item.summary}</p>{/if}
									</div>
									{#if facts.length}
										<dl class="compare__facts">
											{#each facts as fact (fact.key)}
												<div class="compare__fact">
													<dt class="compare__label">{fact.label}</dt>
													<dd class="compare__value">
														{#if has(item[fact.key])}<span data-so-text={so_text?.(`items.${fact.key}`, item.id)} dir="auto">{item[fact.key]}</span>{:else}—{/if}
													</dd>
												</div>
											{/each}
										</dl>
									{/if}
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
			{#if hasFoot}
				<div class={['compare__foot', so_o?.foot]}>
					{#if has(note)}
						<div class="compare__print">
							<p data-so-text={so_text?.('note')} class={['compare__note', so_o?.note]}>{note}</p>
						</div>
					{/if}
					{#if hasAction}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['compare__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.compare {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The colours the parts read, set at no weight so the tone below can restate them. */
	:where(.compare) {
		--compare-rule: color-mix(in srgb, currentColor 38%, transparent);
		--compare-quiet: var(--so-color-muted);
	}
	.compare:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}

	/* The container decides the layout from its own width, so the comparison reads the same in a narrow column. */
	.compare__container {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The head: the intro at the start; the way to every offer's own page closes it, under the lead on a phone and at
	   the end of the lead's line on a wide box. */
	.compare__head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--so-space-sm) var(--so-space-xl);
	}
	.compare__intro {
		display: flex;
		flex: 1 1 28rem;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.compare__head) :global(.compare__more) {
		min-block-size: 44px;
		align-content: center;
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
		max-width: 26ch;
	}
	.compare__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--compare-quiet);
		max-width: 54ch;
		text-wrap: pretty;
	}

	/* The table: an ink rule over the column heads (or the first row), dotted hairlines between rows, ink at the foot. */
	.compare__table {
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid currentColor;
	}
	.compare__columns {
		display: none;
	}
	.compare__rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.compare__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--compare-rule);
	}
	.compare__row:where(:first-child) {
		border-block-start: 0;
	}
	.compare__name {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.compare__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	/* The name is the row's link: the arrow on its last word says so at rest, and the pointer or focus underlines the
	   words. Its inline padding makes a 44 px target from the font size alone, so it holds in any theme's type, and
	   moves no line. */
	:where(.compare__title) :global(.compare__link) {
		padding-block: calc((44px - 1em) / 2);
		color: inherit;
		text-decoration: none;
	}
	:where(.compare__title) :global(.compare__link)::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		margin-inline-start: 0.3em;
		color: var(--so-color-brand);
	}
	:where(.compare__title) :global(.compare__link:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.compare__title) :global(.compare__link:where(:focus-visible)) {
		text-decoration-line: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: var(--so-color-brand);
		text-underline-offset: 0.22em;
	}
	@media (hover: hover) {
		:where(.compare__title) :global(.compare__link:where(:hover)) {
			text-decoration-line: underline;
			text-decoration-thickness: 1px;
			text-decoration-color: var(--so-color-brand);
			text-underline-offset: 0.22em;
		}
	}
	.compare__summary {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-quiet);
		max-width: 40ch;
		text-wrap: pretty;
	}

	/* Narrow: each fact a line of its own, the label small beside (or over) its value. */
	.compare__facts {
		display: grid;
		margin: 0;
	}
	.compare__fact {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-xs);
		border-block-start: 1px dotted var(--compare-rule);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.compare__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--compare-quiet);
	}
	.compare__value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* From a phone's width: label and value on one line, the labels' column as wide as its longest label (up to two
	   fifths of the row), so every value in an entry starts on one edge. A narrower box keeps the label over its value. */
	@container (min-width: 20rem) {
		.compare__facts {
			grid-template-columns: fit-content(40%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
		}
		.compare__fact {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
	}

	/* Wide: one grid for the heads and every row, so each fact sits in a column of its own. */
	@container (min-width: 46rem) {
		:where(.compare__table) {
			--compare-template: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr));
		}
		:where(.compare__table--facts-2) {
			--compare-template: minmax(0, 1.4fr) repeat(2, minmax(0, 1fr));
		}
		:where(.compare__table--facts-1) {
			--compare-template: minmax(0, 1.4fr) minmax(0, 1fr);
		}
		:where(.compare__table--facts-0) {
			--compare-template: minmax(0, 1fr);
		}
		.compare__table {
			display: grid;
			grid-template-columns: var(--compare-template);
			column-gap: var(--so-space-lg);
		}
		.compare__columns,
		.compare__rows,
		.compare__row,
		.compare__facts {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
		}
		.compare__columns {
			padding-block: var(--so-space-sm);
			border-block-end: 1px solid currentColor;
		}
		.compare__column {
			font-family: var(--so-text-eyebrow-family);
			font-size: var(--so-text-eyebrow-size);
			line-height: var(--so-text-eyebrow-line-height);
			font-weight: var(--so-text-eyebrow-weight);
			letter-spacing: var(--so-text-eyebrow-tracking);
			text-transform: var(--so-text-eyebrow-transform);
			color: var(--compare-quiet);
		}
		.compare__row {
			align-items: baseline;
			gap: 0;
			column-gap: var(--so-space-lg);
			padding-block: var(--so-space-lg);
		}
		/* The phone's label column gap is the table's gap here, so each value starts under its column head. */
		.compare__facts {
			grid-column: 2 / -1;
			column-gap: var(--so-space-lg);
		}
		.compare__fact {
			grid-column: auto;
			display: block;
			padding-block: 0;
			border-block-start: 0;
		}
		/* The column head names the value; the label stays for screen readers. */
		.compare__label {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}

	/* The foot: the small print at the start, the way on to a quote at the end of the same line where both fit. */
	.compare__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	/* The small print takes the room the button leaves, and keeps its own measure inside it. */
	.compare__print {
		flex: 1 1 22rem;
		min-inline-size: 0;
	}
	.compare__note {
		max-width: 52ch;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--compare-quiet);
		text-wrap: pretty;
	}

</style>
