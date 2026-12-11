<script>
	/**
	 * Section, Cruet's paper band: an empty band with one content area for an author's own headings, text, pictures and
	 * components. The tones are paper stocks (the page's cream, the tan alternate, the dark warm brown, rust); the content
	 * area stacks what is placed in it on the space scale and takes one of four measures: the page's, a reading column,
	 * the menu's own narrower one, or the full width. A reading or menu column starts at the page's own start edge, as
	 * a printed page's text block does, so it lines up with the title above it rather than floating in the middle. Spacing, height and where the content sits in a taller band are
	 * options on the section.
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
	/* Each tone paints its ground; the base stylesheet gives buttons and links the colours of that ground. */
	:where(.section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.section--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	/* The band: its rhythm is the section's, its content placed at the top, the middle or the foot of a taller band. */
	.section {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		padding-block: var(--so-space-section);
	}
	.section--position-center {
		justify-content: center;
	}
	.section--position-end {
		justify-content: flex-end;
	}
	.section--spacing-compact {
		padding-block: var(--so-space-2xl);
	}
	.section--spacing-spacious {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	.section--spacing-none {
		padding-block: 0;
	}
	.section--height-medium {
		min-height: 50vh;
	}
	.section--height-tall {
		min-height: 75vh;
	}
	.section--height-screen {
		min-height: 100vh;
		min-height: 100svh;
	}

	/* The content area: what is placed in it stacks on the space scale, at the measure the Width option names. */
	.section__container {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	:where(.section--width-reading .section__container) > :global(*) {
		max-inline-size: var(--so-container-reading);
	}
	:where(.section--width-menu .section__container) > :global(*) {
		max-inline-size: var(--so-container-menu, var(--so-container-content));
	}
	:where(.section--width-full) .section__container {
		max-width: none;
	}
</style>
