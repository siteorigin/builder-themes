<script>
	/**
	 * Section: a band with one content area for an author's own headings, text, pictures and components. Its options
	 * (tone, spacing, width, height and where the content sits) are modifier classes on the section. The content sits on
	 * the page's shared start edge at every width, and a stack with a gap until the author lays it out otherwise.
	 */
	let {
		stageRings = 'end',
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
		variant_tone === 'stage' && `section--rings-${stageRings}`,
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
	/*
	 * Tones paint the band; a brand band is the one place the brand colour is a ground. Spacing, width, height and
	 * position are one option each. The root's side padding is the page's shared start edge (the gutter, or the margin
	 * a 1240px content width leaves), so a reading column or a content column starts where every other section does.
	 */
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
	/* The product stage as a band, for a page's closing action. */
	:where(.section--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.section--rings-end:dir(rtl)) {
		--section-origin: 18%;
	}
	:where(.section--rings-center) {
		--section-origin: 50%;
	}
	:where(.section--rings-center, .section--rings-end) {
		background-image: repeating-radial-gradient(
			circle at var(--section-origin, 82%) 130%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	/* The base is at no specificity, so the option rules below (spacing, position) can change it. */
	:where(.section) {
		/* A root taller than its content places it by Content position (the main axis of a column). */
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
	}
	:where(.section--spacing-compact) {
		padding-block: calc(var(--so-space-section) * 0.5);
	}
	:where(.section--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	:where(.section--spacing-none) {
		padding-block: 0;
	}
	:where(.section--width-full) {
		padding-inline: 0;
	}
	:where(.section--height-medium) {
		min-height: 24rem;
	}
	:where(.section--height-tall) {
		min-height: 36rem;
	}
	:where(.section--height-screen) {
		min-height: 100vh;
		min-height: 100svh;
	}
	:where(.section--position-center) {
		justify-content: center;
	}
	:where(.section--position-end) {
		justify-content: flex-end;
	}

	/* Headings an author places take the theme's scale until their own styles say otherwise. */
	.section__container > :global(:where(h1)) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.section__container > :global(:where(h2)) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.section__container > :global(:where(h3)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.section__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
	}
	/* Reading width starts at the shared edge rather than centring, so a heading above it and the text line up. */
	:where(.section--width-reading) .section__container {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-full) .section__container {
		max-width: none;
	}
</style>
