<script>
	/**
	 * Section, plain: an empty band with one content area for an author's own headings, text, pictures and components.
	 * Its options (tone, spacing, width, height and where the content sits) are modifier classes on the section for
	 * the theme to design. It keeps the contract and carries no design: redesign it in the theme's own language.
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
	<div class={['section__container', so_o?.container && 'section__container--styled', so_o?.container]}>
		{@render slot_content?.()}
	</div>
</section>

<style>
	/*
	 * Broadsheet's open band: the author's own headings, text, pictures and components on one start edge, the edge every
	 * Broadsheet section's type stands on, stacked with a line's worth of space between them. A band opens once, with one
	 * line: a label in the Eyebrow style or a heading, never a kicker stacked over a heading (REVIEW.md D11). Each tone
	 * paints its ground; the spacing, width, height and position options are the band's room, never a box inside it.
	 */
	.section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.section:where(.section--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.section:where(.section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.section:where(.section--tone-brand) {
		background-color: var(--so-color-brand);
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
	/* The page's first section, on the standard spacing, is the page's lead (a newsletter's sign-up, an author's own
	   opening): a section's room above, a section's and half again below, the front page's one major break before what
	   follows (REVIEW.md D1, D11). A spacing the author chose stands. */
	.section:where(.section--spacing-default):where(:global(main) > :first-child) {
		padding-block-end: calc(var(--so-space-section) * 1.5);
	}
	/* Full width runs edge to edge: no gutter, no measure. */
	.section:where(.section--width-full) {
		padding-inline: 0;
	}

	/*
	 * A band that may stand taller than its content is a column, so its content can sit at the foot or in the middle:
	 * a named height, or a content position chosen for the room a Min height in its styles makes.
	 */
	.section:where(.section--height-medium, .section--height-tall, .section--height-screen, .section--position-center, .section--position-end) {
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
	.section:where(.section--position-center) {
		justify-content: center;
	}
	.section:where(.section--position-end) {
		justify-content: end;
	}

	/* The content on the site's content width, or on the reading measure at the same start edge. */
	.section__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.section__container:where(.section--width-reading > *) {
		max-width: var(--so-container-reading);
		margin-inline: max(0px, calc((100% - var(--so-container-content)) / 2)) auto;
	}
	/* A form alone on the reading measure stands on the page's axis, so it is not stranded at the start of a wide band;
	 * its own lines keep their start edge. */
	.section__container:where(.section--width-reading > *):where(:has(> :global(.so-form:only-child))) {
		margin-inline: auto;
	}
	.section__container:where(.section--width-full > *) {
		max-width: 100%;
	}
	/* Plain prose placed at the content or the reading width takes the reading measure whole, unless the author sets
	   its width; media and other blocks keep the container's room (REVIEW.md D4). */
	:where(.section--width-default > .section__container, .section--width-reading > .section__container) > :global(:is(p, .so-rich)) {
		max-width: var(--so-container-reading);
	}
	/* A heading that opens the band is no wider than 1.2 times the reading measure the text under it takes, so the eye
	   drops from it straight into that text (REVIEW.md D5). */
	:where(.section--width-default > .section__container) > :global(:where(h1, h2, h3):first-child) {
		max-width: calc(1.2 * var(--so-container-reading));
	}
	/* Paragraphs that follow each other read as one passage, a little closer than the line's worth that sets off headings,
	   actions and other blocks. Where the author has set the container's own layout or gap, theirs stands. */
	:where(.section__container:not(.section__container--styled)) > :global(p + p) {
		margin-block-start: calc(var(--so-space-md) - var(--so-space-lg));
	}
	/* A heading between passages belongs to the one after it: more room above it than the line's worth, and close over
	   the text it opens. A heading that opens the band, and a gap the author has set, stay as they are. */
	:where(.section__container:not(.section__container--styled)) > :global(:where(p, .so-rich) + :is(h2, h3, h4, h5, h6)) {
		margin-block-start: calc(var(--so-space-xl) - var(--so-space-lg));
	}
	:where(.section__container:not(.section__container--styled)) > :global(:where(p, .so-rich) + :where(h2, h3, h4, h5, h6) + :is(p, .so-rich)) {
		margin-block-start: calc(var(--so-space-sm) - var(--so-space-lg));
	}

	@media (min-width: 1024px) {
		.section:where(.section--height-tall) {
			min-height: 40rem;
		}
	}
</style>
