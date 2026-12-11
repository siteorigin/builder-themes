<script>
	/**
	 * Section: an empty band with one content area, for an author's own headings, text, pictures and components. The
	 * strong move is restraint: a flat band on the page's own grounds, content flush to one start edge on the site's
	 * measure, so whatever an author places in it (a ruled rail, a table, a form) keeps Bramwell's grid. Its options
	 * choose the ground, the room above and below, how wide the content runs, how tall the band stands, and where the
	 * content sits in a band taller than it (at its top, in its middle or at its foot).
	 */
	let {
		variant_tone = 'default',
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

	@media (min-width: 1024px) {
		.section:where(.section--height-tall) {
			min-height: 40rem;
		}
	}
</style>
