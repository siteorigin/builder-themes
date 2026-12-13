<script>
	let {
		placement = 'center',
		edges = 'none',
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
	<div class={[
		'section__container',
		`section__container--${placement}`,
		(edges === 'top' || edges === 'both') && 'section__container--top',
		(edges === 'bottom' || edges === 'both') && 'section__container--bottom',
		so_o?.container
	]}>
		{@render slot_content?.()}
	</div>
</section>

<style>
	.section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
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

	.section__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.section__container:where(.section__container--start) {
		margin-inline-start: 0;
	}
	.section__container:where(.section__container--end) {
		margin-inline-end: 0;
	}
	.section__container:where(.section__container--top) {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
	}
	.section__container:where(.section__container--bottom) {
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 32%, transparent);
	}
	:where(.section--width-reading) > .section__container {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-full) > .section__container {
		max-width: 100%;
	}

	/* What an author places in the band reads in the theme's own type: titles in the display face, and a quiet measure. */
	:where(.section__container) > :global(h1) {
		font: var(--so-text-h1-weight) var(--so-text-h1-size) / var(--so-text-h1-line-height) var(--so-text-h1-family);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.section__container) > :global(h2) {
		font: var(--so-text-h2-weight) var(--so-text-h2-size) / var(--so-text-h2-line-height) var(--so-text-h2-family);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.section__container) > :global(h3) {
		font: var(--so-text-h3-weight) var(--so-text-h3-size) / var(--so-text-h3-line-height) var(--so-text-h3-family);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.section--width-default .section__container) > :global(h1),
	:where(.section--width-default .section__container) > :global(h2) {
		max-width: 22ch;
	}

	@media (min-width: 1024px) {
		.section:where(.section--height-tall) {
			min-height: 40rem;
		}
	}
</style>
