<script>
	let {
		variant_tone = "default",
		variant_spacing = "default",
		variant_width = "default",
		variant_height = "default",
		variant_position = "end",
		slot_content = undefined,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-layout-section__root", so_o?.["root"], `so-foundation-layout-section--tone-${variant_tone}`, `so-foundation-layout-section--spacing-${variant_spacing}`, `so-foundation-layout-section--width-${variant_width}`, `so-foundation-layout-section--height-${variant_height}`, `so-foundation-layout-section--position-${variant_position}`, className]} id={so_id}>
	<div class={["so-foundation-layout-section__inner", so_o?.["container"], `so-foundation-layout-section--width-${variant_width}`]}>
		{@render slot_content?.()}
	</div>
</section>

<style>
	:global(.so-foundation-layout-section__inner) {
		gap: var(--so-space-lg);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-layout-section__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-layout-section--tone-brand.so-foundation-layout-section__root) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:global(.so-foundation-layout-section--tone-inverse.so-foundation-layout-section__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-layout-section--tone-muted.so-foundation-layout-section__root) {
		background: var(--so-color-surface-alt);
	}
	:global(.so-foundation-layout-section--spacing-compact.so-foundation-layout-section__root) {
		padding-block: max(var(--so-space-2xl), calc(var(--so-space-section) * 0.66));
	}
	:global(.so-foundation-layout-section--spacing-none.so-foundation-layout-section__root) {
		padding-block: 0;
	}
	:global(.so-foundation-layout-section--spacing-spacious.so-foundation-layout-section__root) {
		padding-block: calc(var(--so-space-section) * 1.33);
	}
	:global(.so-foundation-layout-section--width-full.so-foundation-layout-section__inner) {
		max-width: 100%;
	}
	:global(.so-foundation-layout-section--width-full.so-foundation-layout-section__root) {
		padding-inline: 0;
	}
	:global(.so-foundation-layout-section--width-reading.so-foundation-layout-section__inner) {
		max-width: var(--so-container-reading);
	}
	:global(.so-foundation-layout-section--height-medium.so-foundation-layout-section__root) {
		display: flex;
		flex-direction: column;
		min-height: 28rem;
	}
	:global(.so-foundation-layout-section--height-screen.so-foundation-layout-section__root) {
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--so-header-offset, 4.5rem));
	}
	:global(.so-foundation-layout-section--height-tall.so-foundation-layout-section__root) {
		display: flex;
		flex-direction: column;
		min-height: 32rem;
	}
	:global(.so-foundation-layout-section--position-center.so-foundation-layout-section__root) {
		justify-content: center;
	}
	:global(.so-foundation-layout-section--position-end.so-foundation-layout-section__root) {
		justify-content: end;
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-layout-section--height-tall.so-foundation-layout-section__root) {
			min-height: 40rem;
		}
	}
</style>
