<script>
	/**
	 * Broadsheet's variant selector, set as an order form's index: the options of the product in the Product details
	 * section around it, each on a line of its own, its name in small caps in a narrow start column (the value chosen
	 * under it, quieter) and its values beside it in the wide one, from the same first line: square buttons in the label
	 * face, a dropdown on a short measure, or swatches. The chosen value takes full ink on a shallow fill, as the section
	 * tabs do. Sold-out and unavailable values say so. Under 26rem of its own width the name sits above its values.
	 * Outside that section it tells the editor where it belongs and shows visitors nothing.
	 *
	 * The runtime draws the controls and its own rules weigh more than a block's, so these styles add only what it leaves
	 * to the theme: the name is lifted into its column, and the values make room for it. The runtime's borders on the
	 * values are too faint and out of a block's reach, so while the placement leaves the Option value unstyled its
	 * resting edge is an outline at 3:1 over them; an Option value with its own Border (or none) keeps that instead.
	 */
	import { tick } from 'svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		variant_presentation = 'buttons',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	/** Whether the placement styles a part itself; the editor's own part markers do not count. */
	const own = (part) => /(^|\s)so-o-/.test(so_o?.[part] ?? '');

	/**
	 * The index's rail holds three lines of a name. One placement holds for the whole selector: if any option's name,
	 * with any of its values under it, would run longer, every name sits above its values instead. It is weighed against
	 * every value, not the one chosen, so choosing never moves the names; it is measured again only when the product,
	 * the selector's width or the fonts change. Each part is marked itself: Chromium can leave a part inside the size
	 * container styled as before when only an ancestor's attribute changes.
	 */
	let root = $state();
	function fit() {
		const groups = [...(root?.querySelectorAll('.shop-options__group') ?? [])];
		const parts = groups.flatMap((group) => [group, ...group.querySelectorAll('.shop-options__legend, .shop-options__chosen, .shop-options__values, .shop-options__select')]);
		for (const part of parts) part.removeAttribute('data-name-above');
		let above = false;
		for (const group of groups) {
			const name = group.querySelector('.shop-options__legend');
			if (above || !name || getComputedStyle(name).position !== 'absolute') continue;
			// A hidden copy of the name, in the same place, tried with each value under it in turn.
			const probe = name.cloneNode(true);
			probe.removeAttribute('id');
			probe.setAttribute('aria-hidden', 'true');
			probe.style.visibility = 'hidden';
			group.append(probe);
			const said = probe.querySelector('.shop-options__chosen');
			const bottom = group.getBoundingClientRect().bottom + 0.5;
			for (const value of said ? [...group.querySelectorAll('.shop-options__name')].map((n) => n.textContent) : ['']) {
				if (said) said.textContent = value;
				if (probe.getBoundingClientRect().bottom > bottom) above = true;
				if (above) break;
			}
			probe.remove();
		}
		if (above) for (const part of parts) part.setAttribute('data-name-above', '');
	}
	$effect(() => {
		if (!root || typeof ResizeObserver === 'undefined') return;
		let width = -1;
		const watch = new ResizeObserver(([entry]) => {
			if (entry.contentRect.width === width) return;
			width = entry.contentRect.width;
			fit();
		});
		watch.observe(root);
		document.fonts?.ready.then(fit);
		return () => watch.disconnect();
	});
	$effect(() => {
		void shop?.product;
		tick().then(fit);
	});
</script>

<div bind:this={root} class={['variant-selector', `variant-selector--presentation-${variant_presentation}`, !own('option') && 'variant-selector--edged', !own('legend') && 'variant-selector--index', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopOptions presentation={variant_presentation} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} swatchClass={so_o?.swatch} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* The selector measures itself, so the index follows the room it is given, not the screen. */
	.variant-selector {
		container-type: inline-size;
		inline-size: 100%;
		min-width: 0;
		row-gap: var(--so-space-md);
	}
	/* The options stand apart by the Options' own gap; each Option's gap spaces its name and values. */
	/* design-lint-allow selector-weight: the runtime ShopOptions spaces its groups at two classes; a tag and two classes outweighs it by one element so the Options gap reaches them */
	:where(.variant-selector) :global(div.shop-options.shop-options) {
		gap: inherit;
	}
	/* Each option's name, a small-caps kicker; the value chosen under it, quieter. */
	:where(.variant-selector) :global(.shop-options__legend) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.variant-selector) :global(.shop-options__chosen) {
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	/*
	 * The index, once the selector is 26rem wide: the name lifted into a start rail level with the first line of values,
	 * which move over to make room for it, a medium space between. The runtime lays each option out as a column its
	 * rules keep, and a fieldset's legend is no item of it, so the rail is drawn out of the flow: each option keeps the
	 * height of three lines of the name's type, the value chosen wraps under the name, and a dropdown keeps to the room
	 * left beside the rail. An Option name with its own style can be any size, so it keeps the name above its values
	 * instead, and so, for every option at once, does a selector where any name and one of its values would run past
	 * the option (measured in the script). Logical
	 * sides, so a right-to-left page mirrors it.
	 */
	@container (min-width: 26rem) {
		:where(.variant-selector--index) :global(.shop-options__group) {
			position: relative;
			min-block-size: calc(var(--so-space-sm) + 3 * var(--so-text-eyebrow-line-height) * var(--so-text-eyebrow-size));
		}
		/*
		 * The name keeps its own direction, so a colon after a name in another script stays with it, and both its lines
		 * keep to the page's start edge of the rail. Chromium aligns a plaintext line by its own direction even under
		 * match-parent, so the name and the value chosen also stand as a column whose items keep to that edge.
		 */
		:where(.variant-selector--index) :global(.shop-options__legend) {
			position: absolute;
			inset-block-start: var(--so-space-sm);
			inset-inline-start: 0;
			display: flex;
			flex-direction: column;
			align-items: start;
			inline-size: 9rem;
			unicode-bidi: plaintext;
			text-align: match-parent;
		}
		/* The value chosen wraps in the rail; a pair too long for its three lines moves every name above the values. */
		:where(.variant-selector--index) :global(.shop-options__chosen) {
			display: block;
			overflow-wrap: anywhere;
		}
		:where(.variant-selector--index) :global(.shop-options__values),
		:where(.variant-selector--index) :global(.shop-options__select) {
			margin-inline-start: calc(9rem + var(--so-space-md));
		}
		/* Where a name runs past the rail's three lines (marked by the script), every name sits above its values instead. */
		:where(.variant-selector--index) :global(.shop-options__group:where([data-name-above])) {
			position: static;
			min-block-size: auto;
		}
		:where(.variant-selector--index) :global(.shop-options__legend:where([data-name-above])) {
			position: static;
			display: block;
			inline-size: auto;
		}
		:where(.variant-selector--index) :global(.shop-options__chosen:where([data-name-above])) {
			display: inline;
		}
		:where(.variant-selector--index) :global(.shop-options__values:where([data-name-above])),
		:where(.variant-selector--index) :global(.shop-options__select:where([data-name-above])) {
			margin-inline-start: 0;
		}
	}
	/* The values: square buttons in the label face; a dropdown never wider than its longest sensible value. */
	:where(.variant-selector) :global(.shop-options__value),
	:where(.variant-selector) :global(.shop-options__select) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.variant-selector) :global(.shop-options__select) {
		max-inline-size: min(100%, 32ch);
	}
	/*
	 * The unseen radio covers the whole value, centred on it and reaching past its edge (one of its own as heavy as the
	 * smallest space, too), so the target is at least 44 px each way.
	 */
	:where(.variant-selector) :global(label.shop-options__value input) {
		inset: calc(-1 * var(--so-space-2xs));
		inline-size: auto;
		block-size: auto;
		min-inline-size: 44px;
		min-block-size: 44px;
	}
	/* Chosen: full ink on a shallow fill of the ground's own ink. */
	:where(.variant-selector) :global(.shop-options__value:where(:has(input:checked))) {
		background-color: color-mix(in srgb, currentColor 8%, transparent);
	}
	:where(.variant-selector) :global(.shop-options__note) {
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	/* Unstyled values: a resting edge at 3:1 on any ground, full ink when chosen. */
	:where(.variant-selector--edged) :global(.shop-options__value),
	:where(.variant-selector--edged) :global(.shop-options__select) {
		outline: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		outline-offset: -1px;
	}
	:where(.variant-selector--edged) :global(.shop-options__value:where(:has(input:checked))) {
		outline-color: currentColor;
	}
	/* The dropdown's keyboard focus, which the resting edge would otherwise hide. */
	:where(.variant-selector) :global(.shop-options__select:where(:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* In the index, a dropdown keeps to the room left beside the rail. */
	@container (min-width: 26rem) {
		:where(.variant-selector--index) :global(.shop-options__select) {
			max-inline-size: min(100% - 9rem - var(--so-space-md), 32ch);
		}
		:where(.variant-selector--index) :global(.shop-options__select:where([data-name-above])) {
			max-inline-size: min(100%, 32ch);
		}
	}
</style>
