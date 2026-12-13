<script>
	/**
	 * Section: a plain band with one column for the owner's own headings, text, pictures and components. Tone, spacing,
	 * width (content, reading column, or edge to edge), height and where the content
	 * sits in a taller band are options; nothing is drawn but the ground.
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
	<div class={['section__container', so_o?.container]}>
		{@render slot_content?.()}
	</div>
</section>

<style>
	.section {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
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
		padding-block: var(--so-space-2xl);
	}
	.section:where(.section--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	.section:where(.section--spacing-none) {
		padding-block: 0;
	}
	/* Full width runs edge to edge: no gutter, no measure. */
	.section:where(.section--width-full) {
		padding-inline: 0;
	}

	/* A band that may stand taller than its content is a column, so its content can sit at the foot or in the middle:
	   a named height, or a content position chosen for the room a Min height in its styles makes. A band with neither,
	   its content at the top, stays a plain block. */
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
		min-height: 40rem;
	}
	.section:where(.section--height-screen) {
		min-height: calc(100svh - var(--so-header-offset, 4.5rem));
	}
	.section:where(.section--position-center) {
		justify-content: center;
	}
	.section:where(.section--position-end) {
		justify-content: end;
	}

	/* A narrow column aligns with either edge of the page grid or sits between them. */
	.section__container {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.section--width-reading) > .section__container {
		max-width: var(--so-container-reading);
		margin-inline: max(0px, calc((100% - var(--so-container-content)) / 2)) auto;
	}
	:where(.section--width-reading-center) > .section__container {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-reading-end) > .section__container {
		max-width: var(--so-container-reading);
		margin-inline: auto max(0px, calc((100% - var(--so-container-content)) / 2));
	}
	:where(.section--width-full) > .section__container {
		max-width: 100%;
	}
</style>
