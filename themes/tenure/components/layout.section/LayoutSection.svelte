<script>
	/** The general-purpose content slot. A background, minimum height or
	 * intentional band of space can be the entire design, even without text.
	 */
	let {
		ink = 'var(--so-color-accent)',
		variant_frame = 'plain',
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
		'section--frame-' + variant_frame,
		`section--tone-${variant_tone}`,
		`section--spacing-${variant_spacing}`,
		`section--width-${variant_width}`,
		`section--height-${variant_height}`,
		`section--position-${variant_position}`,
		so_px?.root && 'so-px',
		so_o?.root,
		className
	]}
	style:--section-ink={ink}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['section__container', so_o?.container]}>
		{@render slot_content?.()}
	</div>
</section>

<style>
	.section {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow-wrap: anywhere;
		align-content: start;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.section--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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

	/* Spacing: the section's air, two thirds of it, half again, or none. */
	.section:where(.section--spacing-compact) {
		padding-block: calc(var(--so-space-section) * 0.6);
	}
	.section:where(.section--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	.section:where(.section--spacing-none) {
		padding-block: 0;
	}

	/* Height: a band taller than its content, which sits at the top, the middle or the bottom. */
	:where(.section--height-medium) {
		min-height: 28rem;
	}
	:where(.section--height-tall) {
		min-height: 40rem;
	}
	:where(.section--height-screen) {
		min-height: max(0px, calc(100svh - var(--so-header-offset, 0px)));
	}
	.section:where(.section--position-center) {
		align-content: center;
	}
	.section:where(.section--position-end) {
		align-content: end;
	}

	.section__container {
		--section-frame-padding: 100;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.section--width-reading, .section--width-aligned) .section__container {
		max-width: var(--so-container-reading);
	}
	:where(.section--width-full) .section__container {
		max-width: none;
	}
	.section:where(.section--width-full) {
		padding-inline: 0;
	}
	.section:where(.section--width-aligned) {
		grid-template-columns: minmax(0, var(--so-container-content));
		justify-content: center;
	}
	:where(.section--width-aligned) .section__container {
		margin-inline-start: 0;
	}

	/* The extra line is decorative. The ink rule follows the words even
	   when an owner changes the fine rule to the colour of the paper. */
	:where(.section--frame-rules) .section__container {
		padding-block: calc(var(--so-space-lg) * var(--section-frame-padding) / 100);
		border-block: 1px solid currentColor;
	}
	:where(.section--frame-rules) .section__container::before {
		content: '';
		position: absolute;
		pointer-events: none;
		inset-inline: 0;
		inset-block: var(--so-space-2xs);
		border-block: 1px solid var(--section-ink);
	}
	:where(.section--frame-inset) .section__container {
		padding: min(8%, calc(var(--so-space-xl) * var(--section-frame-padding) / 100));
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
	}
	@media print {
		.section {
			min-height: auto;
		}
	}
</style>
