<script>
	/**
	 * Split layout, plain: two content areas, Primary then Secondary, for an author's own headings, text, pictures and
	 * components, Primary taking the share of twelve columns its split sets beside Secondary. Its options (tone, a
	 * divider between them, a Secondary that stays in view, and which side Primary takes on wider screens while phones
	 * keep it on top) are modifier classes on the section for the theme to design. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
	 */
	let {
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'split',
		'so-section',
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__container', so_o?.container]}>
		<div class={['split__primary', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<div class={['split__secondary', so_o?.secondary]}>
			{@render slot_secondary?.()}
		</div>
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.split--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.split--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.split--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Columns' split: how many of twelve columns Primary takes beside Secondary, Primary second on the end side.
	 * Plainly: side by side from tablet up on twelve tracks, each across its share; stacked below.
	 */
	:where(.split__container) {
		--split-share: 6;
	}
	@media (min-width: 768px) {
		:where(.split__container) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.split__container > .split__primary) {
			grid-column: span var(--split-share);
			min-width: 0;
		}
		:where(.split__container > .split__secondary) {
			grid-column: span calc(12 - var(--split-share));
			min-width: 0;
		}
		:where(.split--side-end .split__primary) {
			order: 1;
		}
	}
</style>
