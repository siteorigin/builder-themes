<script>
	/**
	 * Split layout, plain: two content areas, Primary then Secondary, for an author's own headings, text, pictures and
	 * components. Its options (the proportions, tone, a divider between them and a Secondary that stays in view) are
	 * modifier classes on the section for the theme to design. It keeps the contract and carries no design: redesign it
	 * in the theme's own language.
	 */
	let {
		variant_ratio = 'equal',
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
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
		`split--ratio-${variant_ratio}`,
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__container', so_o?.container]}>
		<div class={['split__primary', so_o?.primary && 'split__primary--styled', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<!-- The rail holds Secondary: no box of its own, except pinned beside a rule, where it is what stays in view and
		     carries the rule in the gutter, so Secondary's own border and fill stay inside its column. -->
		<div class="split__rail">
			<div class={['split__secondary', so_o?.secondary && 'split__secondary--styled', so_o?.secondary]}>
				{@render slot_secondary?.()}
			</div>
		</div>
	</div>
</section>

<style>
	/*
	 * Broadsheet's split: two columns on one start edge in the proportions chosen, the whole held so its wide column
	 * never runs past the article measure, so running text in either never runs long. In the unequal proportions the
	 * narrow column has a role of its own: at the start (Wide right, Wider right) it is the rail for the section's title
	 * or its facts, beside the article; at the end (Wide left, Wider left) it is the sidebar of notes after it. A column
	 * rule stands in the gutter only when the author asks for one (Hairline between) and both columns hold something;
	 * otherwise space parts them. On a phone they stack, Primary first, parted by space.
	 */
	.split {
		--split-measure: min(var(--so-container-reading), 32rem);
		--split-gap: var(--so-space-2xl);
		/* The columns answer to the room the band gives them, not to the window: a split placed in a narrow slot of a
		   wide page stacks as it would on a phone. */
		container: split / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* A split placed straight in another split's column, on the default tone and not styled itself, is part of that
	   column: it takes no section inset of its own and stands on the column's ground, with that ground's ink for its
	   links, focus rings and pinned table headings (which a tone otherwise resets to the page's). */
	.split:where(.split--tone-default:not([class*='so-o-'])):where(.split__primary > *, .split__secondary > *) {
		padding: 0;
		background-color: transparent;
		color: inherit;
		--so-surface-ink: inherit;
		--so-surface-ink-text: inherit;
		--so-surface-ink-hover: inherit;
		--so-table-pin-fill: inherit;
	}
	.split:where(.split--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.split:where(.split--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split__container {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--split-gap);
	}
	/* Each column stacks what it holds with a line's worth of space. */
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		max-width: var(--split-measure);
	}

	/* Plain prose in either column keeps to a measure of no more than seventy characters a line, unless the author sets
	   its width; headings, media and other blocks keep the column's room. The ch is taken from whichever face is drawing
	   the zero, which until the site's own face arrives can be a wider fallback (Georgia's runs past the column), so
	   29rem holds the same measure meanwhile. */
	:where(.split__primary, .split__secondary) > :global(:is(p, .so-rich)) {
		max-width: min(var(--so-container-reading), 47ch, 29rem);
	}
	/* Paragraphs that follow each other in a column read as one passage, a little closer than the line's worth that sets
	   off its headings and other blocks. Where the author has set the column's own gap, theirs stands. */
	:where(.split__primary:not(.split__primary--styled), .split__secondary:not(.split__secondary--styled)) > :global(p + p) {
		margin-block-start: calc(var(--so-space-md) - var(--so-space-lg));
	}

	/* Stacked (on a phone, or in a narrow slot), a column left empty takes no room. Side by side it keeps its place, so
	   the other keeps its side. (The editor's own copy puts a drop target in an empty column.) */
	@container split (max-width: 41.99rem) {
		.split__primary:where(:empty),
		.split__secondary:where(:empty) {
			display: none;
		}
	}

	.split__rail {
		display: contents;
	}

	/*
	 * From 42rem of room (a tablet's page, or a slot as wide) the columns stand side by side in their proportions,
	 * mirrored for the other side. Each column is its share of the article measure wide, and the grid is only as wide as
	 * the two columns and the gap between them, so the article never runs past its measure and the gutter is the gap set
	 * (the author's own Column gap included): the tracks are flexible, so the grid takes the real gap off before it
	 * shares out the rest. Where the room is narrower the columns give way together, in their proportions. What the
	 * page has left over collects after Secondary, as a page's outer margin does.
	 */
	@container split (min-width: 42rem) {
		.split__container {
			--split-pn: 1;
			--split-sn: 1;
			--split-wide: 1;
			--split-p: 1fr;
			--split-s: 1fr;
			inline-size: fit-content;
			max-inline-size: 100%;
			grid-template-columns: minmax(0, var(--split-p)) minmax(0, var(--split-s));
		}
		.split__container:where(.split--ratio-wide-left > *) {
			--split-pn: 2;
			--split-wide: 2;
			--split-p: 2fr;
		}
		.split__container:where(.split--ratio-wide-right > *) {
			--split-sn: 2;
			--split-wide: 2;
			--split-s: 2fr;
		}
		.split__container:where(.split--ratio-wider-left > *) {
			--split-pn: 3;
			--split-sn: 2;
			--split-wide: 3;
			--split-p: 3fr;
			--split-s: 2fr;
		}
		.split__container:where(.split--ratio-wider-right > *) {
			--split-pn: 2;
			--split-sn: 3;
			--split-wide: 3;
			--split-p: 2fr;
			--split-s: 3fr;
		}
		/* Each column asks for its share of the measure, which sets the grid's width; it never runs past its track. */
		.split__primary {
			inline-size: calc(var(--split-measure) * var(--split-pn) / var(--split-wide));
			max-inline-size: 100%;
		}
		.split__secondary {
			inline-size: calc(var(--split-measure) * var(--split-sn) / var(--split-wide));
			max-inline-size: 100%;
		}
		.split__primary {
			grid-column: 1;
			grid-row: 1;
		}
		.split__secondary {
			grid-column: 2;
			grid-row: 1;
		}
		.split__secondary:where(.split--sticky-pin-secondary *) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
		}

		/*
		 * With a rule between them (and something on both sides), the columns keep their two tracks and the one gutter, the
		 * author's own Column gap included, and the rule stands in the middle of it. The rule is drawn by a box hung off
		 * Secondary's start edge that takes the gutter's width from the Columns gap itself (an empty grid whose one gap is
		 * inherited from the Columns), so it finds the middle of whatever gap is set; the box is moved half its own width
		 * towards Secondary and the rule is its start edge.
		 */
		.split__container:where(.split--divider-line > *):where(:has(> .split__primary:not(:empty)):has(> .split__rail > .split__secondary:not(:empty))) {
			position: relative;
		}
		/* Beside a column that scrolls, the rule runs the height of the taller column, so Secondary's words follow the
		   Columns' alignment like Primary's. */
		.split__container:where(.split--divider-line:not(.split--sticky-pin-secondary) > *):where(:has(> .split__primary:not(:empty)):has(> .split__rail > .split__secondary:not(:empty)))::before {
			content: '';
			position: absolute;
			grid-column: 2;
			grid-row: 1;
			inset-block: 0;
			inset-inline-end: 100%;
			display: grid;
			grid-template-columns: 0 0;
			column-gap: inherit;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
			translate: 50% 0;
		}
		/* Pinned, the rail is what stays in view: it holds Secondary, hangs the rule off its start edge the height of
		   Secondary, and travels with it. */
		.split__rail:where(.split--divider-line.split--sticky-pin-secondary > .split__container:has(> .split__primary:not(:empty)) > *):where(:has(> .split__secondary:not(:empty))) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			display: block;
			grid-column: 2;
			grid-row: 1;
			align-self: start;
			min-width: 0;
			column-gap: inherit;
		}
		.split__rail:where(.split--divider-line.split--sticky-pin-secondary > .split__container:has(> .split__primary:not(:empty)) > *):where(:has(> .split__secondary:not(:empty)))::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-end: 100%;
			display: grid;
			grid-template-columns: 0 0;
			column-gap: inherit;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
			translate: 50% 0;
		}
		.split__secondary:where(.split--divider-line.split--sticky-pin-secondary > .split__container:has(> .split__primary:not(:empty)) > .split__rail > *):where(:not(:empty)) {
			position: static;
		}
		/* Right to left, Secondary is on the other side, so the rule's box moves the other way. */
		.split__container:where(:dir(rtl))::before,
		.split__rail:where(:dir(rtl))::before {
			translate: -50% 0;
		}
	}

	/* From 56rem of room (a desktop page), the gutter opens to the widest space. */
	@container split (min-width: 56rem) {
		.split__container {
			--split-gap: var(--so-space-3xl);
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		.split__secondary:where(.split--sticky-pin-secondary *),
		.split__rail:where(.split--sticky-pin-secondary *) {
			position: static;
		}
	}
</style>
