<script>
	/**
	 * Split layout, Solway's two-column band: Primary and Secondary, for an author's own headings, text, pictures and
	 * components, on the site's twelve tracks. Primary takes the share its split sets, whichever side it sits on from
	 * tablet up; a phone always shows Primary above Secondary. Between them, optionally, a hairline; Secondary can stay in
	 * view beneath the header while a longer Primary scrolls. Each column is a steady stack, and the page's own ground
	 * shows between them: no cards unless the author asks for one.
	 */
	let {
		dividerColor = 'var(--so-color-border)',
		reserveEmpty = false,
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
	// An empty slot gets a drop area in Edit. On the site a single filled side can use the whole row.
	const paired = $derived(reserveEmpty || (slot_primary && slot_secondary));
	const customRule = $derived(dividerColor === 'var(--so-color-border)' ? undefined : dividerColor);
</script>

{#if reserveEmpty || slot_primary || slot_secondary}
<section
	class={[
		'split',
		'so-section',
		`split--tone-${variant_tone}`,
		paired && `split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	style:--split-rule={customRule}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__container', so_o?.container]}>
		{#if reserveEmpty || slot_primary}
			<div class={['split__primary', so_o?.primary]}>
				{@render slot_primary?.()}
			</div>
		{/if}
		{#if reserveEmpty || slot_secondary}
			<div class={['split__secondary', so_o?.secondary]}>
				{@render slot_secondary?.()}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.split {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.split:where(.split--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.split:where(.split--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split:where(.split--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.split:where(.split--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	/* The primary width is a share of twelve, even on a site grid with a different count. */
	.split__container {
		--split-share: 6;
		container: split-columns / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		container-type: inline-size;
	}
	:where(.split__primary, .split__secondary) > :global(*) {
		min-width: 0;
	}
	:where(.split__primary, .split__secondary) > :global(p) {
		max-width: 27em;
	}

	@media (min-width: 768px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.split__primary:where(.split__container > *) {
			grid-column: span var(--split-span);
		}
		.split__secondary:where(.split__container > *) {
			grid-column: span calc(var(--split-columns) - var(--split-span));
		}
		.split__primary:where(.split--side-end .split__primary) {
			order: 1;
		}

		:is(.split__primary, .split__secondary):where(:only-child) {
			grid-column: 1 / -1;
		}

		/* The hairline runs down the gap between the columns, on whichever column is second. */
		.split__secondary:where(.split--divider-line:not(.split--side-end) .split__secondary),
		.split__primary:where(.split--divider-line.split--side-end .split__primary) {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: 1px solid var(--split-rule, color-mix(in srgb, currentColor 18%, var(--so-color-border)));
		}
		:where(.split--tone-inverse, .split--tone-brand, .split--tone-opening) .split__secondary:where(.split--divider-line .split__secondary),
		:where(.split--tone-inverse, .split--tone-brand, .split--tone-opening) .split__primary:where(.split--divider-line .split__primary) {
			border-color: var(--split-rule, color-mix(in srgb, currentColor 24%, transparent));
		}

		/* A Secondary that stays in view sits just beneath the header as the page scrolls. */
		.split__secondary:where(.split--sticky-pin-secondary .split__secondary) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}
	/* At the two furthest splits a tablet would leave a card barely a line wide. Keep the full share for
	   the next size, and stack in reading order until there is room. */
	@container split-columns (width < 56rem) and (style(--split-share: 3) or style(--split-share: 9)) {
		.split__primary,
		.split__secondary {
			grid-column: 1 / -1;
			order: 0;
			position: static;
			padding-inline-start: 0;
			border-inline-start: 0;
		}
	}
</style>
