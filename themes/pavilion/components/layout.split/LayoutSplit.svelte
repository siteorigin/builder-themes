<script>
	/**
	 * An introduction can span both sides. The primary column leads in reading order on either side,
	 * and the optional panel keeps its own light surface. An editor drop target also counts as content.
	 */
	let {
		edgeColor,
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		variant_spacing = 'default',
		slot_intro = undefined,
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

{#if slot_primary || slot_secondary || slot_intro || so_editing}
<section
	class={[
		'split',
		'so-section',
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		`split--spacing-${variant_spacing}`,
		so_o?.root,
		className
	]}
	style:--split-edge={variant_divider === 'marked' && edgeColor ? edgeColor : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__container', so_o?.container]}>
		<div class={['split__intro', so_o?.intro]}>
			{@render slot_intro?.()}
		</div>
		<div class={['split__primary', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<div class={['split__secondary', so_o?.secondary]}>
			{@render slot_secondary?.()}
		</div>
	</div>
</section>
{/if}

<style>
	.split {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the columns centres them in the band; with none set, this does nothing. */
		align-content: center;
		overflow-wrap: anywhere;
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

	.split:where(.split--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.split:where(.split--spacing-compact) {
		padding-block: max(var(--so-space-2xl), calc(var(--so-space-section) * 0.66));
	}
	.split:where(.split--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.33);
	}
	.split:where(.split--spacing-none) {
		padding-block: 0;
	}

	/* The Container part: its row gap spaces the columns stacked on a phone; from tablet up its column gap is the site
	   grid's gutter. Its split is how many of twelve columns Primary takes beside Secondary from tablet up: the owner
	   drags it between the two. */
	.split__container {
		--split-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.split__intro,
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}

	/* Intro and a single filled column span the board. A missing column leaves neither panel nor rule. */
	.split__intro {
		grid-column: 1 / -1;
	}
	.split__intro:where(:empty),
	.split__primary:where(:empty),
	.split__secondary:where(:empty) {
		display: none;
	}

	/* The secondary panel carries its own ink, even on a brand or inverse band. */
	:where(.split--divider-panel) .split__secondary,
	:where(.split--divider-marked) .split__secondary {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--so-table-pin-fill: var(--so-color-surface);
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.split--divider-marked) .split__secondary {
		border-block-start: var(--so-space-xs) solid var(--split-edge, var(--so-color-accent));
	}

	@media (max-width: 767.98px) {
		:where(.split--divider-line) > .split__container {
			row-gap: var(--so-space-lg);
		}
		:where(.split--divider-line) .split__primary:where(:has(+ .split__secondary:not(:empty))) {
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
		:where(.split--divider-panel, .split--divider-marked) .split__secondary {
			padding: min(3vw, var(--so-space-xl));
		}

		/* A hairline the full height of the taller column, down the middle of the gutter between the two: Primary
		   reaches half a gutter into it and draws the line on that edge, so both columns' content keeps to its grid
		   lines. */
		:where(.split--divider-line) > .split__container {
			align-items: stretch;
		}
		:where(.split--divider-line:not(.split--side-end) > .split__container) > .split__primary:where(:has(+ .split__secondary:not(:empty))) {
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
		:where(.split--divider-line.split--side-end > .split__container) > .split__primary:where(:has(+ .split__secondary:not(:empty))) {
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 - 1px);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}

		:where(.split--sticky-pin-secondary > .split__container) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-md));
			align-self: start;
		}
		.split__primary:where(:has(+ .split__secondary:empty)),
		:where(.split__primary:empty) + .split__secondary {
			grid-column: 1 / -1;
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		:where(.split--sticky-pin-secondary > .split__container) > .split__secondary {
			position: static;
		}
	}
</style>
