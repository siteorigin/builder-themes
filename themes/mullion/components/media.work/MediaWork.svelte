<script>
	/**
	 * One work of several on a wall, at its own size: its width is so many centimetres of the wall's, so works placed in
	 * one row keep their true proportion to each other and a small print really is the small one. The wall is two metres
	 * across from tablet up and 90 cm on a phone (--work-wall). A work without its sizes hangs as if its longer side
	 * were 40 cm. A catalogue row puts its label beside it. The name links the whole work when it leads somewhere.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		image = undefined,
		width = 0,
		height = 0,
		unit = 'cm',
		heading = 'Wading Birds, Low Tide',
		headingLevel = 'h2',
		series = '',
		price = '',
		link = { type: 'none', target: '' },
		variant_layout = 'default',
		variant_tone = 'default',
		variant_size = 'default',
		slot_details = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_eager,
		so_editing,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const measured = $derived(Number(width) > 0 && Number(height) > 0);
	const own = $derived(Number(image?.width) > 0 && Number(image?.height) > 0 ? Number(image.width) / Number(image.height) : 0);
	// The measurements set the scale. The file sets the shape, even when the artist measured the frame.
	const shape = $derived(own || (measured ? Number(width) / Number(height) : 1));
	const wide = $derived(measured ? Number(width) : 40 * Math.min(1, shape));
	const label = $derived(has(heading) || measured || has(series) || has(price) || slot_details);
	const row = $derived(variant_layout === 'row' && label);
	const sizes = $derived(row ? '35vw' : variant_size === 'fit' ? '100vw' : `(min-width: 768px) ${Math.min(100, Math.ceil(wide))}vw, ${Math.min(100, Math.ceil(wide * 2.5))}vw`);
</script>

<article class={['work', `work--layout-${variant_layout}`, `work--tone-${variant_tone}`, `work--size-${variant_size}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger} style:--work-width={wide}>
	{#if has(image) || so_editing === true}
		<div class={['work__picture', so_o?.picture]} style:--work-shape={shape}>
			<SoImage {image} eager={so_eager} {sizes} class="work__image" />
		</div>
	{/if}
	{#if label}
		<div class={['work__label', so_o?.label]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} class={['work__heading', so_o?.heading]}>
					<SoLink {link} appearance="plain" class="work__name" data-so-text={so_text?.('heading')}>{heading}</SoLink>
				</svelte:element>
			{/if}
			{#if measured || has(series) || slot_details}
				<div class="work__description">
					{#if measured}<p class={['work__size', so_o?.size]}><bdi dir="ltr">{width} × {height}</bdi>{#if has(unit)}{' '}{unit}{/if}</p>{/if}
					{#if has(series) || slot_details}
						<div class={['work__facts', so_o?.facts]}>
							{#if has(series)}<p data-so-text={so_text?.('series')}>{series}</p>{/if}
							{#if slot_details}<div class="work__extra">{@render slot_details()}</div>{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if has(price)}<p data-so-text={so_text?.('price')} class={['work__price', so_o?.price]}>{price}</p>{/if}
		</div>
	{/if}
</article>

<style>
	.work {
		--work-muted: color-mix(in srgb, currentColor 78%, transparent);
		--work-share: 2;
		--work-wall: 90;
		--work-wall-wide: 200;
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		align-items: start;
		width: max(9rem, calc(100cqi * var(--work-width) / var(--work-wall)));
		max-width: 100%;
		min-width: 0;
	}
	.work:where(:not(:has(.work__picture))) {
		width: fit-content;
		max-width: min(100%, 28em);
	}
	.work:where(.work--size-fit) {
		width: 100%;
	}
	.work:where(:not(:has(> :global(*)))) {
		display: none;
	}
	.work:where(.work--tone-muted, .work--tone-inverse) {
		padding: var(--so-space-sm);
	}
	.work:where(.work--tone-muted) {
		--work-muted: var(--so-color-muted);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.work:where(.work--tone-inverse) {
		--work-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Measured on the wall, the nearest container, and not on the label, which may need to be wider than a small work. */
	.work__picture {
		width: calc(100cqi * var(--work-width) / var(--work-wall));
		max-width: min(100%, calc(var(--work-shape, 1) * 48rem));
		aspect-ratio: var(--work-shape, 1);
		overflow: clip;
	}
	:where(.work__picture) :global(.work__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.work__label {
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xs);
	}
	.work__heading {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.3;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: balance;
	}
	/* The name is the one link, and it reaches over the picture and the label. */
	:where(.work__heading) :global(.work__name) {
		color: inherit;
	}
	:where(.work__heading) :global(.work__name:where(a)) {
		display: block;
		width: fit-content;
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		align-content: center;
	}
	.work:where(:has(:global(a.work__name))) {
		row-gap: var(--so-space-2xs);
	}
	:where(.work) :global(.work__name:where(a))::before {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width, so it
	   keeps to the last word's line, and draws in the room the name keeps at its end. */
	:where(.work--layout-row) :global(.work__name:where(a)) {
		padding-inline-end: 1.25em;
	}
	:where(.work--layout-row) :global(.work__name:where(a))::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
	}
	:where(.work--layout-row) :global(.work__name:where(a:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.work) :global(.work__name:where(a:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	:where(.work--tone-inverse) :global(.work__name:where(a:focus-visible)) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		:where(.work) :global(.work__name:where(a:hover)) {
			text-decoration-line: underline;
			text-underline-offset: 0.18em;
		}
	}
	.work__description {
		display: flex;
		flex-direction: column;
		min-width: 0;
		row-gap: var(--so-space-2xs);
	}
	.work__price {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
	}
	.work__size,
	.work__facts {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.work__facts {
		display: flex;
		flex-direction: column;
		color: var(--work-muted);
	}
	/* A control placed in Details must be reachable above the title link. */
	.work__extra:where(:has(:global(:is(a, button, input, select, textarea, summary, [tabindex])))) {
		position: relative;
		z-index: 1;
	}
	@media (min-width: 768px) {
		.work:where(.work--size-default):where(:has(.work__picture)) {
			width: max(9rem, calc(100cqi * var(--work-width) / var(--work-wall-wide)));
		}
		.work__picture {
			width: calc(100cqi * var(--work-width) / var(--work-wall-wide));
		}
	}
	.work__picture:where(.work--size-fit *) {
		width: 100%;
	}
	/* A price list has a place for the picture at the start of every line.
	   Narrow rows keep all the words together beside the work. */
	.work:where(.work--layout-row) {
		container: work / inline-size;
		width: 100%;
		max-width: none;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		break-inside: avoid;
	}
	.work:where(.work--layout-row:has(.work__picture):has(.work__label)) {
		display: grid;
		grid-template-columns: clamp(min(30%, 7rem), calc(100% * var(--work-share) / 12), 35%) minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-items: center;
	}
	:where(.work--layout-row) .work__picture:where(:not(:only-child)) {
		max-width: min(100%, calc(var(--work-shape, 1) * 14rem));
		justify-self: center;
	}
	:where(.work--layout-row) .work__label {
		width: 100%;
	}
	@container work (min-width: 48rem) {
		.work__label {
			flex-direction: row;
			align-items: baseline;
			column-gap: var(--so-grid-gutter);
		}
		/* Keep the size column in place when a work has no price. */
		.work__heading:where(:not(:only-child)) {
			flex: 0 1 calc(50% - var(--so-grid-gutter));
		}
		.work__heading {
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			letter-spacing: var(--so-text-lead-tracking);
		}
		.work__description {
			flex: 3 1 0;
		}
		.work__price {
			flex: 2 1 0;
			text-align: end;
		}
	}
</style>
