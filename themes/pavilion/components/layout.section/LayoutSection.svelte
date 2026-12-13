<script>
	/**
	 * Section. An empty band with one content area for an author's own headings, text, pictures and components, on
	 * Pavilion's grounds: the page's soft neutral, the alternate, the dark band and the brand. Its options are tone,
	 * spacing, width, height, where the content sits, and a frame: with Ruled panel the content area is one white panel
	 * on a hairline, the theme's device for a set of related facts, which is how an author makes an information block
	 * of their own. The panel is a light surface of its own, so the buttons and links inside it take the
	 * light ground's colours even in a dark band.
	 */
	let {
		variant_tone = 'default',
		variant_spacing = 'default',
		variant_width = 'default',
		variant_height = 'default',
		variant_position = 'start',
		variant_frame = 'none',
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
		`section--frame-${variant_frame}`,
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

	/* A compact band keeps two thirds of a section's air (never under 48 px); a spacious one a third more. */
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

	/* The Container part: a column of whatever is placed in it, a large step apart (a heading and its text sit closer
	   by the components' own spacing). */
	.section__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.section--width-reading) > .section__container {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-full) > .section__container {
		max-width: 100%;
	}

	/* A white board carries its own button, link, focus and table colours even on a dark band.
	   The optional top edge picks up the highlight used for dates. */
	:where(.section--frame-panel) > .section__container,
	:where(.section--frame-marked) > .section__container {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--so-table-pin-fill: var(--so-color-surface);
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.section--frame-marked) > .section__container {
		border-block-start: var(--so-space-xs) solid var(--so-color-accent);
	}
	:where(.section--frame-panel.section--width-full, .section--frame-marked.section--width-full) > .section__container {
		border-inline: 0;
		border-radius: 0;
	}
	@media (min-width: 768px) {
		:where(.section--frame-panel, .section--frame-marked) > .section__container {
			padding: var(--so-space-xl);
		}
	}
	@media (min-width: 1024px) {
		.section:where(.section--height-tall) {
			min-height: 40rem;
		}
	}
</style>
