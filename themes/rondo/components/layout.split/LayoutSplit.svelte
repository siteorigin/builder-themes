<script>
	/** The same two slots on every screen. Only the grid changes their visual order. */
	let {
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		variant_single = 'fill',
		variant_align = 'start',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_editing,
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
		`split--single-${variant_single}`,
		`split--align-${variant_align}`,
		so_o?.root,
		className
	]}
	hidden={!slot_primary && !slot_secondary && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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

	/* A solid field: the theme's field colour where it has one (violet, ink or plum), else the brand's. */
	.split:where(.split--tone-brand) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-table-pin-fill: var(--so-color-field, var(--so-color-brand));
		--so-surface-action: var(--so-color-field-action, var(--so-color-on-field, var(--so-color-on-brand)));
		--so-surface-action-text: var(--so-color-on-field-action, var(--so-color-field, var(--so-color-brand)));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--so-color-field, var(--so-color-brand)));
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.split:where(.split--divider-line) {
		--split-rule: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		--split-rule-width: 1px;
	}
	.split:where(.split--divider-rule) {
		--split-rule: var(--so-space-rule, 2px) solid currentColor;
		--split-rule-width: var(--so-space-rule, 2px);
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

	/* The editor supplies a drop target in a blank slot. On the page an unused
	   column only reserves space when the site owner chooses to keep it. */
	@media (max-width: 767.98px) {
		.split__primary:where(:empty),
		.split__secondary:where(:empty) {
			display: none;
		}
		:where(.split--divider-line, .split--divider-rule) > .split__inner {
			row-gap: var(--so-space-lg);
		}
		:where(.split--divider-line, .split--divider-rule) > :where(.split__inner:has(.split__secondary:not(:empty))) > .split__primary {
			padding-block-end: var(--so-space-lg);
			border-block-end: var(--split-rule);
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
			position: relative;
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

		/* Place the rule directly on the grid. Neither column needs a negative
		   margin, and the rule keeps its full height even beside a pinned slot. */
		:where(.split--divider-line, .split--divider-rule) > .split__inner:where(:not(:has(> :empty)))::before {
			content: '';
			position: absolute;
			grid-column: var(--split-line) / -1;
			inset-block: 0;
			inset-inline-start: calc((var(--split-gutter) + var(--split-rule-width)) / -2);
			border-inline-start: var(--split-rule);
			pointer-events: none;
		}
		:where(.split--align-center) .split__inner {
			align-items: center;
		}
		:where(.split--align-end) .split__inner {
			align-items: end;
		}

		:where(.split--side-end > .split__inner) > .split__primary {
			order: 1;
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end > .split__inner) > .split__secondary {
			grid-column: 1 / var(--split-line);
		}
		:where(.split--single-fill > .split__inner) > .split__primary:where(:empty),
		:where(.split--single-fill > .split__inner) > .split__secondary:where(:empty) {
			display: none;
		}
		:where(.split--single-fill > .split__inner:has(> :empty)) > .split__primary,
		:where(.split--single-fill > .split__inner:has(> :empty)) > .split__secondary {
			grid-column: 1 / -1;
		}

		:where(.split--sticky-pin-primary > .split__inner) > .split__primary,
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
		:where(.split--sticky-pin-primary > .split__inner) > .split__primary,
		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: static;
		}
	}
</style>
