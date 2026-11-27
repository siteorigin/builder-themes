<script>
	let {
		variant_ratio = "equal",
		variant_tone = "default",
		variant_divider = "none",
		variant_sticky = "flow",
		slot_primary = undefined,
		slot_secondary = undefined,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-layout-split__root", so_o?.["root"], `so-foundation-layout-split--ratio-${variant_ratio}`, `so-foundation-layout-split--tone-${variant_tone}`, `so-foundation-layout-split--divider-${variant_divider}`, `so-foundation-layout-split--sticky-${variant_sticky}`, className]} id={so_id}>
	<div class={["so-foundation-layout-split__inner", so_o?.["container"], `so-foundation-layout-split--ratio-${variant_ratio}`, `so-foundation-layout-split--divider-${variant_divider}`]}>
		<div class={["so-foundation-layout-split__split-primary", so_o?.["primary"], `so-foundation-layout-split--divider-${variant_divider}`]}>
			{@render slot_primary?.()}
		</div>
		<div class={["so-foundation-layout-split__split-secondary", so_o?.["secondary"], `so-foundation-layout-split--sticky-${variant_sticky}`]}>
			{@render slot_secondary?.()}
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-layout-split__inner) {
		gap: var(--so-space-2xl);
		align-items: start;
		column-gap: var(--so-space-2xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		margin-inline: auto;
		max-width: var(--so-container-content);
		row-gap: var(--so-space-xl);
		width: 100%;
	}
	:global(.so-foundation-layout-split__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-layout-split__split-primary) {
		gap: var(--so-space-md);
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-layout-split__split-secondary) {
		gap: var(--so-space-md);
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-layout-split--tone-inverse.so-foundation-layout-split__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-layout-split--tone-muted.so-foundation-layout-split__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) {
		:global(.so-foundation-layout-split__inner) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		:global(.so-foundation-layout-split--ratio-wide-left.so-foundation-layout-split__inner) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
		:global(.so-foundation-layout-split--ratio-wide-right.so-foundation-layout-split__inner) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}
		:global(.so-foundation-layout-split--ratio-wider-left.so-foundation-layout-split__inner) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
		:global(.so-foundation-layout-split--ratio-wider-right.so-foundation-layout-split__inner) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-layout-split--divider-line.so-foundation-layout-split__inner) {
			row-gap: var(--so-space-lg);
		}
		:global(.so-foundation-layout-split--divider-line.so-foundation-layout-split__split-primary) {
			border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
			padding-block-end: var(--so-space-lg);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-layout-split--divider-line.so-foundation-layout-split__inner) {
			align-items: stretch;
			column-gap: var(--so-space-xl);
		}
		:global(.so-foundation-layout-split--divider-line.so-foundation-layout-split__split-primary) {
			border-inline-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
			padding-inline-end: var(--so-space-xl);
		}
		:global(.so-foundation-layout-split--sticky-pin-secondary.so-foundation-layout-split__split-secondary) {
			align-self: start;
			inset: calc(var(--so-header-offset, 4.5rem) + 1.5rem) auto auto auto;
			position: sticky;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-layout-split--divider-line.so-foundation-layout-split__inner) {
			align-items: stretch;
			column-gap: var(--so-space-xl);
		}
		:global(.so-foundation-layout-split--divider-line.so-foundation-layout-split__split-primary) {
			border-inline-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
			padding-inline-end: var(--so-space-xl);
		}
		:global(.so-foundation-layout-split--sticky-pin-secondary.so-foundation-layout-split__split-secondary) {
			align-self: start;
			inset: calc(var(--so-header-offset, 4.5rem) + 1.5rem) auto auto auto;
			position: sticky;
		}
	}
</style>
