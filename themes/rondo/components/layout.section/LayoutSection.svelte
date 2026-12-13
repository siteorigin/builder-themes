<script>
	/**
	 * Section: an empty band with one content area, for an author's own headings, text, pictures and components. Its
	 * options choose the ground, the room above and below, how wide the content runs, how tall the band stands, and
	 * where the content sits in a band taller than it (at its top, in its middle or at its foot), whether a named
	 * height or a Min height in its styles makes the room.
	 */
	let {
		variant_tone = 'default',
		variant_spacing = 'default',
		variant_width = 'default',
		variant_height = 'default',
		variant_position = 'start',
		variant_arrangement = 'stack',
		slot_content = undefined,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'section',
		'so-section',
		`section--tone-${variant_tone}`,
		`section--spacing-${variant_spacing}`,
		`section--width-${variant_width}`,
		`section--height-${variant_height}`,
		`section--position-${variant_position}`,
		`section--arrangement-${variant_arrangement}`,
		so_px?.root && 'so-px',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['section__inner', so_o?.container]}>
		{@render slot_content?.()}
	</div>
</section>

<style>
	.section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.section:where(.section--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.section:where(.section--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* A solid field: the theme's field colour where it has one (violet, ink or plum), else the brand's. */
	.section:where(.section--tone-brand) {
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

	.section:where(.section--spacing-compact) {
		padding-block: max(var(--so-space-2xl), calc(var(--so-space-section) * 0.66));
	}
	.section:where(.section--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.33);
	}
	.section:where(.section--spacing-none) {
		padding-block: 0;
	}

	/* Full width runs edge to edge: no gutter, no measure. */
	.section:where(.section--width-full) {
		padding-inline: 0;
	}

	/*
	 * A band that may stand taller than its content is a column, so its content can sit at the foot or in the middle:
	 * a named height, or a content position chosen for the room a Min height in its styles makes. A band with neither,
	 * its content at the top, stays a plain block.
	 */
	.section:where(
			.section--height-medium,
			.section--height-tall,
			.section--height-screen,
			.section--position-center,
			.section--position-end
		) {
		display: flex;
		flex-direction: column;
	}
	.section:where(.section--height-medium) {
		min-height: 28rem;
	}
	.section:where(.section--height-tall) {
		min-height: 32rem;
	}
	.section:where(.section--height-screen) {
		min-height: calc(100svh - var(--so-header-offset, 4.5rem));
	}
	.section:where(.section--position-end) {
		justify-content: end;
	}
	.section:where(.section--position-center) {
		justify-content: center;
	}

	.section__inner {
		--section-step: 100;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.section--width-reading) > .section__inner {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-full) > .section__inner {
		max-width: 100%;
	}

	/* Fit the columns to this band. In particular a reading-width section never has
	   three narrow cards competing for the same line. */
	@media (min-width: 768px) {
		:where(.section--width-inset) .section__inner {
			padding-inline-start: calc((min(100%, var(--so-container-content)) + var(--so-grid-gutter)) / 4);
		}
		:where(.section--arrangement-pair, .section--arrangement-steps, .section--arrangement-three) .section__inner {
			display: grid;
			align-items: start;
			column-gap: var(--so-grid-gutter);
			grid-template-columns: repeat(auto-fit, minmax(min(100%, (max(100%, 37rem) - var(--so-grid-gutter)) / 2), 1fr));
		}
		:where(.section--arrangement-steps) .section__inner {
			container: section-steps / inline-size;
		}
		@container section-steps (min-width: 37rem) {
			:where(.section--arrangement-steps) .section__inner > :global(:where(:nth-child(even of :not([hidden])))) {
				margin-block-start: calc(var(--so-space-step, var(--so-space-2xl)) * var(--section-step) / 100);
			}
		}
		:where(.section--arrangement-three) .section__inner {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem, (100% - 2 * var(--so-grid-gutter)) / 3)), 1fr));
		}
	}
	@media (min-width: 1024px) {
		.section:where(.section--height-tall) {
			min-height: 40rem;
		}
	}
</style>
