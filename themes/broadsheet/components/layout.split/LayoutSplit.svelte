<script>
	// Primary stays first in reading order. On a wide page the author can swap the two columns and
	// drag the gutter to adjust Primary's share of the twelve-column grid.
	let {
		variant_tone = 'default',
		variant_side = 'start',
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

	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
</script>

<section
	class={[
		'split',
		'so-section',
		`split--tone-${variant_tone}`,
		`split--side-${variant_side}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__container', so_o?.container]}>
		<div class={['split__primary', styled(so_o?.primary) && 'split__primary--styled', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<!-- The rail holds Secondary: no box of its own, except pinned beside a rule, where it is what stays in view and
		     carries the rule in the gutter, so Secondary's own border and fill stay inside its column. -->
		<div class="split__rail">
			<div class={['split__secondary', styled(so_o?.secondary) && 'split__secondary--styled', so_o?.secondary]}>
				{@render slot_secondary?.()}
			</div>
		</div>
	</div>
</section>

<style>
	/*
	 * Broadsheet's split: two columns on one start edge in the proportions chosen (Primary's share of twelve), the whole
	 * held so its wide column never runs past the article measure, so running text in either never runs long. In the
	 * unequal proportions the narrow column is a rail for facts or notes, on either side of the article. A column
	 * rule stands in the gutter only when the author asks for one (Hairline between) and both columns hold something;
	 * otherwise space parts them. On a phone they stack, Primary first, parted by space.
	 */
	.split {
		align-content: center;
		/* The article measure: the page's reading measure whole, and prose in a column takes its column, no narrower
		   cap of its own (REVIEW.md D4). */
		--split-measure: var(--so-container-reading);
		/* The site grid's gutter (REVIEW.md D18). */
		--split-gap: var(--so-grid-gutter);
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
		--so-surface-link-hover: inherit;
		--so-table-pin-fill: inherit;
	}
	.split:where(.split--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.split:where(.split--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Columns part. Its split is how many of twelve parts Primary takes of what the gap leaves, side by side: equal
	   halves unless the owner drags it. */
	.split__container {
		--split-share: 6;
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
	 * mirrored for the other side. The wider column is the article measure wide and the other its share of that, and the
	 * grid is only as wide as the two columns and the gap between them, so the article never runs past its measure.
	 * Primary's track is its share of twelve of what the gap leaves of the grid's width and Secondary takes the rest, so where the room is narrower the columns give way together,
	 * in their proportions. The two columns together keep the page’s start edge.
	 */
	@container split (min-width: 42rem) {
		.split__container {
			--split-pn: var(--split-share);
			--split-sn: calc(12 - var(--split-share));
			--split-wide: max(var(--split-pn), var(--split-sn));
			inline-size: min(100%, calc(var(--split-measure) * 12 / var(--split-wide) + var(--split-gap)));
			--primary-track: minmax(0, calc((100% - var(--split-gap)) * var(--split-share) / 12));
			--primary-column: 1;
			--secondary-column: 2;
			grid-template-columns: var(--primary-track) minmax(0, 1fr);
		}
		.split__container:where(.split--side-end > *) {
			--primary-column: 2;
			--secondary-column: 1;
			grid-template-columns: minmax(0, 1fr) var(--primary-track);
		}
		/* Each column fills its track, so the line between them is where the share says, also where the author gives the
		   Columns the whole width. */
		.split__primary,
		.split__secondary {
			max-width: none;
		}
		.split__primary {
			grid-column: var(--primary-column);
			grid-row: 1;
		}
		.split__secondary {
			grid-column: var(--secondary-column);
			grid-row: 1;
		}
		.split__secondary:where(.split--sticky-pin-secondary > .split__container > .split__rail > *) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
		}

		/*
		 * With a rule between them (and something on both sides), the columns keep their two tracks and the one gutter, and
		 * the rule stands in the middle of it. The rule is drawn by a box hung off
		 * the second track's start edge that takes the gutter's width from the Columns gap itself (an empty grid whose one gap is
		 * inherited from the Columns), so it finds the middle of whatever gap is set; the box is moved half its own width
		 * towards the second track and the rule is its start edge.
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
			pointer-events: none;
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
			translate: 50% 0;
		}
		/* Pinned, the rail is what stays in view: it holds Secondary, hangs the rule off its start edge the height of
		   Secondary, and travels with it. */
		.split__rail:where(.split--divider-line.split--sticky-pin-secondary > .split__container:has(> .split__primary:not(:empty)) > *):where(:has(> .split__secondary:not(:empty))) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			display: block;
			grid-column: var(--secondary-column);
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
			pointer-events: none;
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
			translate: 50% 0;
		}
		.split__secondary:where(.split--divider-line.split--sticky-pin-secondary > .split__container:has(> .split__primary:not(:empty)) > .split__rail > *):where(:not(:empty)) {
			position: static;
		}
		/* When the pinned rail comes first, the same half-gap starts just beyond its end edge. The
		 * unpinned rule above already stands at the start of the second track, whichever column that is. */
		.split__rail:where(.split--side-end > .split__container > *)::before {
			inset-inline-end: 0;
			border-inline-start: 0;
			border-inline-end: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		/* Translate is physical, so the half-gap moves the other way in right-to-left text. */
		.split__container:where(:dir(rtl))::before,
		.split__rail:where(:dir(rtl))::before {
			translate: -50% 0;
		}
	}

	/* From 56rem of room (a desktop page), the gutter opens to the widest space, unless a column rule parts the columns:
	 * then they keep the site grid's gutter with the rule in its middle (REVIEW.md D18). */
	@container split (min-width: 56rem) {
		.split__container:where(:not(.split--divider-line > *)) {
			--split-gap: var(--so-space-3xl);
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		.split__secondary:where(.split--sticky-pin-secondary > .split__container > .split__rail > *),
		.split__rail:where(.split--sticky-pin-secondary > .split__container > *) {
			position: static;
		}
	}
</style>
