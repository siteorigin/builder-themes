<script>
	/**
	 * Split layout: two areas side by side from tablet up, in the chosen proportions, Primary first or, with the end
	 * side, last. A hairline can part them, and Secondary can stay in view while a longer Primary scrolls. Phones stack
	 * them, Primary first whichever side it takes on wider screens.
	 */
	let {
		variant_ratio = 'equal',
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
		`split--ratio-${variant_ratio}`,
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

	.split__inner {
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
		:where(.split--divider-line > .split__inner) > .split__primary {
			padding-block-end: var(--so-space-lg);
			border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}
	}

	@media (min-width: 768px) {
		.split__inner {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		:where(.split--ratio-wide-left) > .split__inner {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
		:where(.split--ratio-wide-right) > .split__inner {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}
		:where(.split--ratio-wider-left) > .split__inner {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
		:where(.split--ratio-wider-right) > .split__inner {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}

		/* A hairline the full height of the taller column, between the two. */
		:where(.split--divider-line) > .split__inner {
			align-items: stretch;
			column-gap: var(--so-space-xl);
		}
		:where(.split--divider-line:not(.split--side-end) > .split__inner) > .split__primary {
			padding-inline-end: var(--so-space-xl);
			border-inline-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}

		/* Primary on the end side: Secondary takes the first column, so whichever column the proportions widen keeps its
		   side, and the hairline moves to Primary's other edge, still between the two. The markup keeps Primary first, so
		   phones still stack it on top. */
		:where(.split--side-end > .split__inner) > .split__primary {
			order: 1;
		}
		:where(.split--divider-line.split--side-end > .split__inner) > .split__primary {
			padding-inline-start: var(--so-space-xl);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}

		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
			align-self: start;
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: static;
		}
	}
</style>
