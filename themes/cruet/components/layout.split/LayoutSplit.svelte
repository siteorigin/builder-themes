<script>
	/**
	 * Split layout, Cruet's two columns: Primary and Secondary side by side on the site grid from tablet up (Primary taking
	 * the share of twelve columns its split sets), stacked on a phone with Primary on top. The divider option is the theme's
	 * dotted hairline, drawn down the middle of the gutter (and across the gap when stacked); Secondary can stay in view
	 * while a longer Primary scrolls, and Primary can take the second column without changing its place on a phone.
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
		<div class={['split__secondary', so_o?.secondary]}>
			{@render slot_secondary?.()}
		</div>
	</div>
</section>

<style>
	/* Each tone paints its ground and the dotted hairline's colour: tan-brown on the light tones, ivory on the dark. */
	:where(.split--tone-default) {
		--split-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.split--tone-muted) {
		--split-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.split--tone-inverse) {
		--split-rule: color-mix(in srgb, var(--so-color-on-inverse) 40%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/*
	 * The Columns' split: how many of twelve columns Primary takes beside Secondary, from tablet up. Stacked below, Primary
	 * first whichever side it takes above.
	 */
	.split__container {
		--split-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.split__primary,
	.split__secondary {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}

	/* Stacked: the hairline runs across the gap, above Secondary, which keeps one gap of room under it. */
	:where(.split--divider-line) .split__secondary {
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px dotted var(--split-rule);
	}

	@media (min-width: 768px) {
		.split__container {
			--split-columns: 12;
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.split__primary {
			grid-row: 1;
			grid-column: 1 / var(--split-line);
		}
		.split__secondary {
			grid-row: 1;
			grid-column: var(--split-line) / -1;
		}
		/* Primary second: it keeps its columns, at the end. */
		:where(.split--side-end) .split__container {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		:where(.split--side-end) .split__primary {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end) .split__secondary {
			grid-column: 1 / var(--split-line);
		}

		/* Side by side: the hairline stands in the middle of the gutter, on the column that comes second. */
		:where(.split--divider-line) .split__secondary {
			padding-block-start: 0;
			border-block-start: 0;
		}
		:where(.split--divider-line.split--side-start) .split__secondary::before,
		:where(.split--divider-line.split--side-end) .split__primary::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2);
			border-inline-start: 1px dotted var(--split-rule);
			pointer-events: none;
		}

		/* Secondary stays in view under the sticky header while a longer Primary scrolls. */
		:where(.split--sticky-pin-secondary) .split__secondary {
			position: sticky;
			align-self: start;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}
	@media (min-width: 1024px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
		}
	}
</style>
