<script>
	/**
	 * Section: an empty band with one content area, for an author's own headings, text, pictures and components. Its
	 * options choose a stack, a shelf or a spaced grid, the ground, the width and height of the band, and
	 * where the content sits in a band taller than it (at its top, in its middle or at its foot), whether a named
	 * height or a Min height in its styles makes the room.
	 */
	let {
		variant_tone = 'default',
		variant_layout = 'stack',
		variant_spacing = 'default',
		variant_width = 'default',
		variant_height = 'default',
		variant_position = 'start',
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
		`section--layout-${variant_layout}`,
		`section--spacing-${variant_spacing}`,
		`section--width-${variant_width}`,
		`section--height-${variant_height}`,
		`section--position-${variant_position}`,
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
	.section:where(.section--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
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

	/* A shelf can sit as close to the next row of goods as the pieces on that shelf sit to one another. */
	.section:where(.section--spacing-shelf) {
		padding-block: var(--so-space-shelf-gap, var(--so-space-xs));
	}

	/* An inset notice keeps its ground inside the same edges as a row of products. */
	.section:where(.section--width-inset) {
		max-width: min(var(--so-container-content), 100% - 2 * var(--so-container-gutter));
		margin-inline: auto;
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
		--section-tile: 18;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* One block fills the shelf. More wrap as soon as each would have less than its preferred width. */
	:where(.section--layout-shelf, .section--layout-grid) > .section__inner {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--section-tile) * 1rem), 1fr));
	}
	:where(.section--layout-shelf) > .section__inner {
		gap: var(--so-space-shelf-gap, var(--so-space-xs));
	}
	:where(.section--layout-shelf, .section--layout-grid) > .section__inner > :global(:where(*)) {
		min-width: 0;
	}
	:where(.section--width-reading) > .section__inner {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-full) > .section__inner {
		max-width: 100%;
	}

	@media (min-width: 1024px) {
		.section:where(.section--height-tall) {
			min-height: 40rem;
		}
	}
</style>
