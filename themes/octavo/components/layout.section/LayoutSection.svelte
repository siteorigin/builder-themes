<script>
	/**
	 * Section, Octavo: an empty band with one slot for anything.
	 * The one strong move: it is just a measure and a rhythm. The content hangs from the start edge of the publication's
	 * 1240 px column (or the 720 px reading column, which starts on the same edge, or the full width), and the tone,
	 * spacing, height and position options set the room around it. It paints a ground only for Soft background, Dark
	 * and Brand, and never a card.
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
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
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

	/* A cover ink: the section printed on one of the theme's cover fields. */
	.section:where(.section--tone-cover) {
		--section-field: var(--so-color-cover, var(--so-color-brand));
		--section-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.section:where(.section--tone-cover-2) {
		--section-field: var(--so-color-cover-2, var(--so-color-inverse));
		--section-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.section:where(.section--tone-cover-3) {
		--section-field: var(--so-color-cover-3, var(--so-color-accent));
		--section-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.section:where(.section--tone-cover, .section--tone-cover-2, .section--tone-cover-3) {
		background-color: var(--section-field);
		color: var(--section-on-field);
		--so-surface-ink: var(--section-on-field);
		--so-surface-ink-text: var(--section-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--section-on-field) 86%, var(--section-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	/* How quiet small text may go on the brand colour and the first cover ink: on Octavo's red, 74% falls under 4.5:1. */
	.section:where(.section--tone-brand, .section--tone-cover) {
		--so-surface-quiet: 88%;
	}

	/* The room above and below: the theme's section rhythm, tighter, looser, or none (a band that sits flush). */
	.section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		padding-block: var(--so-space-section);
	}
	.section:where(.section--spacing-compact) {
		padding-block: var(--so-space-xl);
	}
	.section:where(.section--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	.section:where(.section--spacing-none) {
		padding-block: 0;
	}

	/* A band taller than its content places it at the top, the middle or the bottom. */
	.section:where(.section--height-medium) {
		min-block-size: min(28rem, 70svh);
	}
	.section:where(.section--height-tall) {
		min-block-size: min(44rem, 90svh);
	}
	.section:where(.section--height-screen) {
		min-block-size: 100svh;
	}
	.section:where(.section--position-center) {
		align-content: center;
	}
	.section:where(.section--position-end) {
		align-content: end;
	}

	/* The content: the publication's column, hung from its start edge, with the page's gutter at each side. */
	/* A column of whatever the section holds, so the gaps the canvas offers on it space the blocks (none by default). */
	.section__container {
		display: flex;
		flex-direction: column;
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The reading width starts on the same edge as the column does, so a reading section lines up with the rest. */
	:where(.section--width-reading) .section__container {
		max-inline-size: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
		margin-inline-start: max(0px, calc((100% - var(--so-container-content) - 2 * var(--so-container-gutter)) / 2));
		margin-inline-end: auto;
	}
	:where(.section--width-full) .section__container {
		max-inline-size: none;
		padding-inline: 0;
	}
</style>
