<script>
	/**
	 * Split layout: two areas side by side from tablet up, Primary across the share of twelve columns the owner drags
	 * (half by default), first or, with the end side, last, on the site's grid lines. A ruled line can part them, and
	 * Secondary can stay in view while a longer Primary scrolls. Phones stack them, Primary first whichever side it
	 * takes on wider screens. Square and flat: the area styles an owner sets (a field, a rule) are all the decoration.
	 */
	let {
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'split',
		'so-section',
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__inner', so_o?.container]}>
		<div class={['split__primary', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<div class={['split__secondary', so_o?.secondary]}>
			{@render slot_secondary?.()}
		</div>
	</div>
</section>

<style>
	.split {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the columns centres them in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.split:where(.split--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.split:where(.split--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: its row gap spaces the columns stacked on a phone; from tablet up its column gap is the site
	   grid's gutter. Its split is how many of twelve columns Primary takes beside Secondary from tablet up: the owner
	   drags it between the two. */
	.split__inner {
		--split-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl) var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}

	/* Stacked on a phone, a column left empty takes no gap. From tablet up it keeps its place, so what is in the other
	   column keeps its side. (The editor's own copy puts a drop target in an empty column.) */
	@media (max-width: 767.98px) {
		.split__primary:where(:empty),
		.split__secondary:where(:empty) {
			display: none;
		}
		:where(.split--divider-line) > .split__inner {
			row-gap: var(--so-space-lg);
		}
		:where(.split--divider-line > .split__inner:has(.split__secondary:not(:empty))) > .split__primary {
			padding-block-end: var(--so-space-lg);
			border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		}
	}

	/* From tablet the two columns lie on the site's grid, a grid gutter apart, so their edges fall on the page's grid
	   lines. Primary's share of twelve is scaled to the site's column count and rounded once to whole columns, never all
	   of them, and Secondary takes the rest, after it or, with Primary on the end side, before it, so on any column
	   count the two fill one row (a one-column site splits in halves). */
	@media (min-width: 768px) {
		.split {
			container-type: inline-size;
		}
		.split__inner {
			--split-columns: max(2, var(--so-grid-columns));
			/* Keep the divider and gutter together even if the requested gaps alone would use the full width. */
			--split-gutter: min(var(--so-grid-gutter), min(100cqi, var(--so-container-content)) * 0.85 / var(--split-columns));
			--split-min: 1;
			--split-span: clamp(var(--split-min), round(var(--split-columns) * var(--split-share) / 12, 1), var(--split-columns) - var(--split-min));
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--split-gutter);
		}
		:where(.split--side-end) > .split__inner {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		.split__primary {
			grid-column: 1 / var(--split-line);
		}
		.split__secondary {
			grid-column: var(--split-line) / -1;
		}

		/* A hairline the full height of the taller column, down the middle of the gutter between the two: Primary
		   reaches half a gutter into it and draws the line on that edge, so both columns' content keeps to its grid
		   lines. */
		:where(.split--divider-line) > .split__inner {
			align-items: stretch;
		}
		:where(.split--divider-line:not(.split--side-end) > .split__inner) > .split__primary {
			margin-inline-end: calc(var(--split-gutter) / -2);
			padding-inline-end: max(0px, var(--split-gutter) / 2 - 1px);
			border-inline-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		}

		/* Primary on the end side: Secondary takes the first column, Primary keeping its share on the other side, and
		   the hairline moves to Primary's other edge, still between the two. The markup keeps Primary first, so
		   phones still stack it on top. */
		:where(.split--side-end > .split__inner) > .split__primary {
			order: 1;
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end > .split__inner) > .split__secondary {
			grid-column: 1 / var(--split-line);
		}
		:where(.split--divider-line.split--side-end > .split__inner) > .split__primary {
			margin-inline-start: calc(var(--split-gutter) / -2);
			padding-inline-start: max(0px, var(--split-gutter) / 2 - 1px);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		}

		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
		}
	}

	/* On a tablet, rounding a quarter of a five-column site down to one track would leave a
	   padded note almost no space to set type. Round each side’s minimum up to a quarter. */
	@container (width < 54rem) {
		.split__inner {
			--split-min: round(up, var(--split-columns) / 4, 1);
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: static;
		}
	}
</style>
