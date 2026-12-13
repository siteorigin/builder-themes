<script>
	/**
	 * A shop pair: keep the same primary story first on a phone even when its picture is on the other side on
	 * the site grid. A sticky secondary column can hold a care note or order details alongside a longer story.
	 */
	let {
		expandSingle = false,
		variant_align = 'start',
		variant_spacing = 'default',
		variant_gutter = 'default',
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
		`split--align-${variant_align}`,
		`split--spacing-${variant_spacing}`,
		`split--gutter-${variant_gutter}`,
		expandSingle && 'split--expand',
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__inner', so_o?.container]}>
		{#if variant_divider === 'line' && slot_primary && slot_secondary}
			<span class="split__rule" aria-hidden="true"></span>
		{/if}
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
		container: split-band / inline-size;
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

	.split:where(.split--spacing-compact) {
		padding-block: max(var(--so-space-2xl), calc(var(--so-space-section) * 0.66));
	}
	.split:where(.split--spacing-none) {
		padding-block: 0;
	}

	.split__inner {
		--split-share: 6;
		--split-gutter: var(--so-grid-gutter);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.split--divider-line) > .split__inner {
		row-gap: var(--so-space-lg);
	}
	:where(.split--gutter-wide) > .split__inner {
		--split-gutter: var(--so-space-2xl);
	}
	:where(.split--gutter-shelf) > .split__inner {
		--split-gutter: var(--so-space-shelf-gap, var(--so-space-xs));
		row-gap: var(--split-gutter);
	}
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* The editor places a drop target in an empty column. Only a truly empty slot collapses. */
	.split__primary:where(:empty),
	.split__secondary:where(:empty) {
		display: none;
	}
	.split__rule {
		grid-row: 2;
		height: 1px;
		background: color-mix(in srgb, currentColor 24%, transparent);
		pointer-events: none;
	}
	:where(.split__inner:has(> .split__primary:empty, > .split__secondary:empty)) > .split__rule {
		display: none;
	}

	/* The handle counts tracks. Keep whole tracks even on an odd grid. A wide gutter on a dense grid can use
	   at most three quarters of the row, leaving the rest for its columns. A split inside a narrow slot stacks. */
	@media (min-width: 768px) {
		@container split-band (min-width: 42rem) {
			.split__inner {
				--split-columns: max(2, var(--so-grid-columns));
				--split-span: round(clamp(1, var(--split-columns) * var(--split-share) / 12, var(--split-columns) - 1), 1);
				--split-line: calc(var(--split-span) + 1);
				--split-gap: min(var(--split-gutter), 75% / var(--split-columns));
				position: relative;
				grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
				column-gap: var(--split-gap);
			}
			:where(.split--side-end) > .split__inner {
				--split-line: calc(var(--split-columns) - var(--split-span) + 1);
			}
			:where(.split--align-center) > .split__inner {
				align-items: center;
			}
			:where(.split--align-end) > .split__inner {
				align-items: end;
			}

			.split__primary {
				grid-column: 1 / var(--split-line);
			}
			.split__secondary {
				grid-column: var(--split-line) / -1;
			}
			:where(.split--side-end > .split__inner) > .split__primary {
				order: 1;
				grid-column: var(--split-line) / -1;
			}
			:where(.split--side-end > .split__inner) > .split__secondary {
				grid-column: 1 / var(--split-line);
			}
			:where(.split--expand > .split__inner:has(> .split__secondary:empty)) > .split__primary,
			:where(.split--expand > .split__inner:has(> .split__primary:empty)) > .split__secondary {
				grid-column: 1 / -1;
			}

			/* The centre of the gap from either side, without making the two columns the same height. */
			.split__rule {
				grid-row: auto;
				position: absolute;
				inset-block: 0;
				inset-inline-start: calc((100% + var(--split-gap)) * (var(--split-line) - 1) / var(--split-columns) - var(--split-gap) / 2);
				height: auto;
				width: 1px;
			}
			:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
				align-self: start;
			}
		}
	}

	/* Printed, the pinned column takes its place after the other. */
	@media print {
		:where(.split--sticky-pin-secondary > .split__inner) > .split__secondary {
			position: static;
		}
	}
</style>
