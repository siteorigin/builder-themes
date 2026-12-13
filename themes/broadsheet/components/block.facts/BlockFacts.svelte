<script>
	/**
	 * Broadsheet's key facts are a sidebar's fact list, not a box: the heading as a red small-caps kicker, in a narrow
	 * rail at the start of a wide block with a column rule between it and the list (above the list in a narrow one),
	 * then each label in quiet small capitals with its value in the reading face, grouped by space alone. Labels beside values is
	 * a two-column list, the labels' column as wide as the longest needs (up to sixteen characters) and each label on its value's
	 * first baseline; labels above values stacks each pair; the grid sets the pairs in columns. A value links somewhere
	 * when it has a link and shows a dash when it is empty. In a narrow column the two-column list stacks its pairs.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'The magazine at a glance',
		headingLevel = 'h3',
		items,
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
	// A clock range in a value ("09:00–17:00", in any digits, Arabic-Indic too) reads from its start time whichever way
	// the page runs; the words around it keep running their own way (dir="auto").
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(items)}
		<dl class={['facts__list', so_o?.list]}>
			{#each items as item (item.id)}
				<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
					<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
					<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
					     reads as written, while an Arabic date still reads right to left. -->
					<dd class="facts__value">
						{#if !has(item.value)}
							—
						{:else if has(item.link)}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={[so_o?.value, so_oi?.[item.id]?.value]} dir="auto">{@render prose(item.value)}</SoLink>
						{:else}
							<span data-so-text={so_text?.('items.value', item.id)} class={[so_o?.value, so_oi?.[item.id]?.value]} dir="auto">{@render prose(item.value)}</span>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	/*
	 * On the page's own ground the list has no edge or padding, so it shares the column's start edge; the soft and dark
	 * tones paint a ground and hold the list inside it. The root measures its own width, so the list folds in a narrow
	 * column whatever the screen.
	 */
	.facts {
		/* The rail and the list: the rail stays empty, and so takes no width, until a wide block moves the kicker in. */
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		container-type: inline-size;
		width: 100%;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--facts-rule: var(--so-color-border);
		--facts-link-hover: var(--so-surface-link-hover, var(--so-color-brand-strong));
	}
	.facts:where(.facts--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.facts:where(.facts--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--facts-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
	}

	/* The heading is the sidebar's kicker. */
	.facts__heading {
		grid-column: 1 / -1;
		max-width: 40em;
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		text-wrap: balance;
	}
	:where(.facts--tone-inverse) .facts__heading {
		color: var(--so-color-accent);
	}

	/* Every layout starts as pairs stacked down the column, each label over its value. */
	.facts__list {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		margin: 0;
	}
	.facts__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	.facts__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.facts--tone-inverse) .facts__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.facts__value {
		max-width: var(--so-container-reading);
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: pre-line;
		text-wrap: pretty;
	}
	/* A linked value stands alone: at least 24px tall, and 44px on a touch screen. It is a block only as wide as its
	   words, so they, a time range set apart in it and the arrow after it run as ordinary text, wrapping together with
	   their spaces; its first line sits at the top of the target, as far from the label as a plain value's, and gives
	   the row its baseline, so a label stays level with the first line of a value that wraps. */
	:where(.facts__value) :global(.so-plain-link) {
		display: block;
		position: relative;
		box-sizing: border-box;
		inline-size: fit-content;
		max-inline-size: 100%;
		/* The arrow's room, after the last word. */
		padding-inline-end: 1.3em;
		color: var(--so-surface-ink, var(--so-color-brand));
		min-block-size: 24px;
		/* Already in the red at rest, a value is not a heading: the theme's plain link answers the pointer with its
		   underline here, as REVIEW.md D9 leaves to a component that needs one. */
		--so-plain-link-line: underline;
		/* And in the deeper red on light grounds, as every link already in the red (REVIEW.md D22). */
		--so-surface-link-hover: var(--facts-link-hover);
	}
	/* Underlined under the pointer (the theme's plain link, with the line set above) and in focus, and more heavily
	   while pressed; a small arrow after it says it goes somewhere, out of the flow so the line marks the words alone
	   (REVIEW.md D21). */
	:where(.facts__value) :global(.so-plain-link:where(:focus-visible)) {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	:where(.facts__value) :global(.so-plain-link:where(:active)) {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}
	:where(.facts__value) :global(.so-plain-link)::after {
		content: '→' / '';
		position: absolute;
		margin-inline-start: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		/* A whole line of the value's own, so the smaller arrow stands level with the words. */
		line-height: calc(var(--so-text-body-size) * var(--so-text-body-line-height));
	}
	:where(.facts__value) :global(.so-plain-link:where(:dir(rtl)))::after {
		content: '←' / '';
	}
	@media (any-pointer: coarse) {
		:where(.facts__value) :global(.so-plain-link) {
			min-block-size: 44px;
		}
	}

	/* Stacked on a touch screen, a linked value's 44px target already holds the space under it: the next pair follows
	   a small step after it rather than the list's usual one. */
	@media (any-pointer: coarse) {
		.facts__row:where(.facts--layout-stacked .facts__row:has(:global(.so-plain-link)) + *) {
			margin-block-start: calc(var(--so-space-xs) - var(--so-space-md));
		}
		@container (width < 24rem) {
			.facts__row:where(.facts--layout-default .facts__row:has(:global(.so-plain-link)) + *) {
				margin-block-start: calc(var(--so-space-xs) - var(--so-space-md));
			}
		}
	}

	/* The grid: the pairs in as many columns as fit, each at least eleven rems wide. */
	.facts__list:where(.facts--layout-grid *) {
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
		gap: var(--so-space-lg);
	}

	/* Labels beside values, with room for both: two columns, the labels' as wide as the longest needs up to sixteen
	   characters (or a little over a third of the list); a longer label wraps. */
	@container (width >= 24rem) {
		.facts__list:where(.facts--layout-default *) {
			grid-template-columns: fit-content(min(36%, 16ch)) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-sm);
		}
		.facts__row:where(.facts--layout-default *) {
			grid-template-columns: subgrid;
			grid-column: 1 / -1;
			align-items: baseline;
		}
	}

	/* A wide block sets the kicker in a narrow rail at the start, ruled off from the list by a hairline as tall as the
	   list and a little nearer the kicker (REVIEW.md D44), the way a paper's sidebar labels its column. */
	@container (width >= 40rem) {
		.facts__heading {
			grid-column: 1;
			align-self: stretch;
			/* As wide as the kicker needs, up to a narrow rail's width, so a long one keeps to a few lines; a short step
			   down, so it sits on the first label's line. */
			inline-size: fit-content;
			max-inline-size: calc(min(17rem, 30cqi) - var(--so-grid-gutter) / 7);
			padding-block-start: var(--so-space-2xs);
			margin-block-end: 0;
			margin-inline-end: calc(var(--so-grid-gutter) / 2 + var(--so-grid-gutter) / 7);
			padding-inline-end: calc(var(--so-grid-gutter) / 2 - var(--so-grid-gutter) / 7);
			border-inline-end: 1px solid var(--facts-rule);
		}
		.facts__list:where(.facts__heading + *) {
			grid-column: 2;
		}
	}
</style>
