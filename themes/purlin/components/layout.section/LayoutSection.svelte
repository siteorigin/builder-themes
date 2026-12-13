<script>
	/** A band for the site owner’s own content, aligned to the same edges as the job sheets. */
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
	/*
	 * A plain band for an author's own content: tone, spacing, width, height and where the content sits. The content
	 * area is the page's container, so everything inside starts on the same edge as the sections around it.
	 */
	.section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.section:where(.section--tone-muted) { background-color: var(--so-color-surface-alt); }
	.section:where(.section--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	.section:where(.section--tone-brand) { background-color: var(--so-color-brand); color: var(--so-color-on-brand); }
	.section:where(.section--spacing-compact) { padding-block: var(--so-space-2xl); }
	.section:where(.section--spacing-spacious) { padding-block: calc(var(--so-space-section) * 1.4); }
	.section:where(.section--spacing-none) { padding-block: 0; }
	:where(.section--height-medium) { min-height: 28rem; }
	:where(.section--height-tall) { min-height: 40rem; }
	:where(.section--height-screen) { min-height: 100svh; }
	:where(.section--position-center) { align-content: center; }
	:where(.section--position-end) { align-content: end; }
	.section__container {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	:where(.section--width-reading) .section__container { max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter)); }
	:where(.section--width-full) .section__container { max-width: none; padding-inline: 0; }
</style>
