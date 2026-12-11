<script>
	/**
	 * Split layout. Two content areas, Primary then Secondary, for an author's own headings, text, pictures and
	 * components, Primary taking the share of twelve columns its split sets beside Secondary. Options: tone, the
	 * divider between the columns (none, a hairline, or Ruled panel, which sets Secondary in a white information
	 * panel on a hairline, the theme's way of holding facts beside the main text), a Secondary that stays in view as
	 * the page scrolls, and which side Primary takes on wider screens while phones keep it on top. The panel is a light
	 * surface of its own (so-surface), so buttons and links inside it take the light ground's colours on any tone.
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
	<div class={['split__container', so_o?.container]}>
		<div class={['split__primary', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<div class={['split__secondary', variant_divider === 'panel' && 'so-surface', so_o?.secondary]}>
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
	.split__container {
		--split-share: 7;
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

	/* Ruled panel: Secondary as one white panel on a hairline with 10 px corners and no shadow. Its padding is the
	   panel's own; it keeps its ink on a dark band. */
	.split__secondary:where(.so-surface) {
		padding: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}

	/* Stacked on a phone, a column left empty takes no gap. From tablet up it keeps its place, so what is in the other
	   column keeps its side. (The editor's own copy puts a drop target in an empty column.) */
	@media (max-width: 767.98px) {
		.split__primary:where(:empty),
		.split__secondary:where(:empty) {
			display: none;
		}
		:where(.split--divider-line) > .split__container {
			row-gap: var(--so-space-lg);
		}
		:where(.split--divider-line > .split__container) > .split__primary {
			padding-block-end: var(--so-space-lg);
			border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}
	}

	/* From tablet the two columns lie on the site's grid, a grid gutter apart, so their edges fall on the page's grid
	   lines. Primary's share of twelve is scaled to the site's column count and rounded once to whole columns, never all
	   of them, and Secondary takes the rest, after it or, with Primary on the end side, before it. */
	@media (min-width: 768px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.split--side-end) > .split__container {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		.split__primary {
			grid-column: 1 / var(--split-line);
		}
		.split__secondary {
			grid-column: var(--split-line) / -1;
		}
		.split__secondary:where(.so-surface) {
			padding: var(--so-space-xl);
		}

		/* A hairline the full height of the taller column, down the middle of the gutter between the two: Primary
		   reaches half a gutter into it and draws the line on that edge, so both columns' content keeps to its grid
		   lines. */
		:where(.split--divider-line) > .split__container {
			align-items: stretch;
		}
		:where(.split--divider-line:not(.split--side-end) > .split__container) > .split__primary {
			margin-inline-end: calc(var(--so-grid-gutter) / -2);
			padding-inline-end: calc(var(--so-grid-gutter) / 2 - 1px);
			border-inline-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}

		/* Primary on the end side: Secondary takes the first column, Primary keeping its share on the other side, and
		   the hairline moves to Primary's other edge, still between the two. The markup keeps Primary first, so phones
		   still stack it on top. */
		:where(.split--side-end > .split__container) > .split__primary {
			order: 1;
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end > .split__container) > .split__secondary {
			grid-column: 1 / var(--split-line);
		}
		:where(.split--divider-line.split--side-end > .split__container) > .split__primary {
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 - 1px);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}

		:where(.split--sticky-pin-secondary > .split__container) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
			align-self: start;
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		:where(.split--sticky-pin-secondary > .split__container) > .split__secondary {
			position: static;
		}
	}
</style>
