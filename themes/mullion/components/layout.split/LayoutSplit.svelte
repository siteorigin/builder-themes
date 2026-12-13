<script>
	/**
	 * Split: two columns, Primary then Secondary, for the owner's own headings, text, pictures and components. Primary
	 * takes seven of twelve columns by default (the owner can drag the divider anywhere from three to nine), the pair lies on
	 * the site grid, and an optional hairline runs between them. Secondary can stay in view while Primary scrolls. Phones
	 * stack them, Primary on top. A column whose content draws nothing (a gallery with no pictures chosen, say) is left
	 * out, and the other takes the whole row.
	 */
	let {
		so_editing,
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
		so_editing && 'split--editing',
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__measure', so_o?.measure]}>
		<div class={['split__container', so_o?.container]}>
			<div class={['split__primary', so_o?.primary]}>
				{@render slot_primary?.()}
			</div>
			<div class={['split__secondary', so_o?.secondary]}>
				{@render slot_secondary?.()}
			</div>
		</div>
	</div>
</section>

<style>
	.split {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the columns centres them in the band; with none set, this does nothing. */
		align-content: center;
		--split-line-color: var(--so-color-border);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* A section placed in a column fills the column from its top edge: its own band padding would offset it from its
	   neighbour. A section's scoped root outweighs this rule, so Mullion's sections also read --nested-band, which a
	   column sets to nothing. */
	:where(.split__primary, .split__secondary) > :global(.so-section) {
		padding: 0;
		align-content: start;
	}

	.split:where(.split--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.split:where(.split--tone-inverse) {
		--split-line-color: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split__measure {
		container: split / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Container part. Its row gap spaces the columns when they stack; in a wide band the column gap is the site
	   grid's gutter. Its split is how many of twelve columns Primary takes beside Secondary: seven by default. */
	.split__container {
		--split-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
	}
	.split__primary,
	.split__secondary {
		--nested-band: 0px;
		--nested-ground: transparent;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}

	/* A column that draws nothing on the page (left empty, or holding a gallery with no pictures chosen yet) takes no
	   room: stacked on a phone it takes no gap, and from tablet up the other column spans the row rather than keeping
	   its side beside a hole. */
	.split__primary:where(:empty),
	.split__secondary:where(:empty) {
		display: none;
	}
	.split:where(:not(.split--editing):not(:has(.split__primary > :global(*), .split__secondary > :global(*)))) {
		display: none;
	}
	@container split (width < 42rem) {
		:where(.split--divider-line > .split__measure) > .split__container {
			row-gap: var(--so-space-lg);
		}
		:where(.split--divider-line > .split__measure > .split__container:has(> .split__secondary:not(:empty))) > .split__primary {
			padding-block-end: var(--so-space-lg);
			border-block-end: 1px solid var(--split-line-color);
		}
	}

	/* With enough room the two columns lie on the site's grid, a gutter apart, so their edges fall on the page's grid lines.
	   Primary's share of twelve is scaled to the site's column count and rounded to whole columns, never all of
	   them; Secondary takes the rest, after it or, with Primary on the end side, before it. */
	@container split (width >= 42rem) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			/* On a smaller canvas reserve roughly a third of the tracks for each side.
			   A five-column grid can then never strand a card on a single track. */
			--split-min: round(up, (var(--split-columns) - 0.5) / 3, 1);
			--split-span: clamp(var(--split-min), round(var(--split-columns) * var(--split-share) / 12, 1), var(--split-columns) - var(--split-min));
			--split-edge: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.split--side-end > .split__measure) > .split__container {
			--split-edge: calc(var(--split-columns) - var(--split-span) + 1);
		}
		.split__primary {
			grid-column: 1 / var(--split-edge);
		}
		.split__secondary {
			grid-column: var(--split-edge) / -1;
		}

		/* The optional hairline runs the full height of the taller column, down the middle of the gutter between the
		   two: the column nearer the start reaches half a gutter into it and draws the line on that edge, so both
		   columns' content keeps to its grid lines. */
		:where(.split--divider-line > .split__measure) > .split__container {
			align-items: stretch;
		}
		:where(.split--divider-line:not(.split--side-end) > .split__measure > .split__container:has(> .split__secondary:not(:empty))) > .split__primary {
			margin-inline-end: calc(var(--so-grid-gutter) / -2);
			padding-inline-end: calc(var(--so-grid-gutter) / 2 - 1px);
			border-inline-end: 1px solid var(--split-line-color);
		}

		/* Primary on the end side: Secondary takes the first columns, Primary keeps its share at the end, and the
		   hairline moves to Primary's other edge. The markup keeps Primary first, so phones still stack it on top. */
		:where(.split--side-end > .split__measure > .split__container) > .split__primary {
			order: 1;
			grid-column: var(--split-edge) / -1;
		}
		:where(.split--side-end > .split__measure > .split__container) > .split__secondary {
			grid-column: 1 / var(--split-edge);
		}
		:where(.split--divider-line.split--side-end > .split__measure > .split__container:has(> .split__secondary:not(:empty))) > .split__primary {
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 - 1px);
			border-inline-start: 1px solid var(--split-line-color);
		}

		:where(.split--sticky-pin-secondary > .split__measure > .split__container) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
		}

		/* The column beside an empty one spans the row (after the side rules, at their weight). */
		:where(.split__container:has(> :empty)) > .split__primary,
		:where(.split__container:has(> :empty)) > .split__secondary {
			grid-column: 1 / -1;
		}
	}

	@container split (width >= 60rem) {
		.split__container {
			--split-min: round(up, (var(--split-columns) - 0.5) / 4, 1);
		}
	}

	/* Let both columns flow in print. */
	@media print {
		:where(.split--sticky-pin-secondary > .split__measure > .split__container) > .split__secondary {
			position: static;
		}
	}
</style>
