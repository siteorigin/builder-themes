<script>
	/**
	 * Two columns on the site grid. A single marked rule can hold them together, or a hairline part them.
	 * Either can stay in view beside a longer column. On a phone Primary always reads first.
	 */
	let {
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		expandSingle = false,
		markColor = 'var(--so-color-accent)',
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
		expandSingle && 'split--expand',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__inner', so_o?.container]} style:--split-mark={markColor}>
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
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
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

	/* The same short accent that starts the footer rule. The text on either side keeps its own colour. */
	:where(.split--divider-ruled) > .split__inner {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	:where(.split--divider-ruled) > .split__inner::before {
		content: '';
		position: absolute;
		inset-block-start: -2px;
		inset-inline-start: 0;
		width: 3.5rem;
		height: 3px;
		background: var(--split-mark);
	}

	/* When a column is empty, only reserve its place on wider screens if asked. An empty column in
	   the editor contains a drop target, so both sides are still available to fill. */
	:where(.split--expand) > .split__inner > :where(:empty) {
		display: none;
	}
	@media (max-width: 767.98px) {
		.split__primary:where(:empty),
		.split__secondary:where(:empty) {
			display: none;
		}
		:where(.split--divider-line) > .split__inner {
			row-gap: var(--so-space-lg);
		}
		:where(.split--divider-line > .split__inner:not(:has(> :empty))) > .split__primary {
			padding-block-end: var(--so-space-lg);
			border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}
	}

	/* From tablet the two columns lie on the site's grid, a grid gutter apart, so their edges fall on the page's grid
	   lines. Primary's share of twelve is scaled to the site's column count and rounded once to whole columns, never all
	   of them, and Secondary takes the rest, after it or, with Primary on the end side, before it, so on any column
	   count the two fill one row (a one-column site splits in halves). */
	@media (min-width: 768px) {
		.split__inner {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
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

		/* The hairline hangs from the grid line itself, halfway across the gutter. Neither column has to
		   carry it, so a pinned column or one with its own padding still has a full-height divider. */
		:where(.split--divider-line) > .split__inner {
			align-items: stretch;
		}
		:where(.split--divider-line) > .split__inner:where(:not(:has(> :empty)))::after {
			content: '';
			position: absolute;
			grid-column: 1 / var(--split-line);
			inset-block: 0;
			inset-inline-end: calc(var(--so-grid-gutter) / -2);
			border-inline-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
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
		:where(.split--expand > .split__inner:has(> :empty)) > .split__primary,
		:where(.split--expand > .split__inner:has(> :empty)) > .split__secondary {
			grid-column: 1 / -1;
		}

		:where(.split--sticky-pin-primary > .split__inner) > .split__primary,
		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
		}
	}

	/* Printed, both columns flow with the page. */
	@media print {
		:where(.split--sticky-pin-primary > .split__inner) > .split__primary,
		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: static;
		}
	}
</style>
