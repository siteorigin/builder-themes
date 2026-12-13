<script>
	/**
	 * Section, Solway's blank band: one content area for an author's own headings, text, pictures and components, on
	 * a calm ground. Its options set the ground (page, soft, dark, brand or opening), the spacing above and below, the width of
	 * the content (the site's content width, a reading column, or edge to edge), the band's height and where the content
	 * sits in a band taller than it. Content is stacked with a steady gap and nothing in it is centred unless the author
	 * says so.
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
	.section:where(.section--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.section:where(.section--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.section:where(.section--spacing-compact) {
		padding-block: clamp(var(--so-space-lg), 1.1rem + 1.6vw, var(--so-space-2xl));
	}
	.section:where(.section--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.4);
	}
	.section:where(.section--spacing-none) {
		padding-block: 0;
	}

	.section:where(.section--height-medium) {
		min-height: 28rem;
	}
	.section:where(.section--height-tall) {
		min-height: 40rem;
	}
	.section:where(.section--height-screen) {
		min-height: 100svh;
	}
	.section:where(.section--position-center) {
		align-content: center;
	}
	.section:where(.section--position-end) {
		align-content: end;
	}

	/* The content: one stack with a steady gap, as wide as the Width option says. */
	.section__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.section__container) > :global(*) {
		min-width: 0;
	}
	/* Keep loose paragraphs readable. A placed component or a full-width band chooses its own measure. */
	:where(.section:not(.section--width-full) .section__container) > :global(p) {
		max-width: 27em;
	}
	/* Align the reading column to the site's start edge or centre it without changing text alignment. */
	.section__container:where(.section--width-reading .section__container) {
		max-width: var(--so-container-reading);
		margin-inline-start: max(0px, calc((100% - var(--so-container-content)) / 2));
		margin-inline-end: auto;
	}
	.section__container:where(.section--width-reading-center .section__container) {
		max-width: var(--so-container-reading);
	}
	.section:where(.section--width-full) {
		padding-inline: 0;
	}
	.section__container:where(.section--width-full .section__container) {
		max-width: none;
	}
</style>
