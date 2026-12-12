<script>
	/**
	 * One work of several on a wall, at its own size: its width is so many centimetres of the wall's, so works placed in
	 * one row keep their true proportion to each other and a small print really is the small one. The wall is two metres
	 * across from tablet up and 90 cm on a phone (--work-wall). A work without its sizes hangs as if its longer side
	 * were 40 cm. Its label stands under it, and the whole is one link, its name, when it leads somewhere.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		image = undefined,
		width = 0,
		height = 0,
		unit = 'cm',
		heading = 'The name of the work',
		headingLevel = 'h2',
		series = '',
		link = { type: 'none', target: '' },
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
	const own = $derived(Number(image?.width) > 0 && Number(image?.height) > 0 ? Number(image.width) / Number(image.height) : 1);
	const wide = $derived(measured ? Number(width) : own >= 1 ? 40 : 40 * own);
	const high = $derived(measured ? Number(height) : own >= 1 ? 40 / own : 40);
	const leads = $derived(has(link) && link?.type !== 'none');
</script>

<article class={['work', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger} style:--work-width={wide}>
	{#if has(image) || so_editing === true}
		<div class={['work__picture', so_o?.picture]} style:--work-shape="{wide} / {high}">
			<SoImage {image} eager={so_eager} sizes="(min-width: 768px) {Math.min(100, Math.ceil(wide / 1.8))}vw, {Math.min(100, Math.ceil(wide * 1.1))}vw" class="work__image" />
		</div>
	{/if}
	<div class={['work__label', so_o?.label]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} class={['work__heading', so_o?.heading]}>
				{#if leads}<SoLink {link} class="so-plain-link work__name"><span data-so-text={so_text?.('heading')}>{heading}</span></SoLink>{:else}<span data-so-text={so_text?.('heading')}>{heading}</span>{/if}
			</svelte:element>
		{/if}
		{#if measured}<p class={['work__size', so_o?.size]}>{width} × {height} {unit}</p>{/if}
		{#if has(series) || slot_details}
			<div class={['work__facts', so_o?.facts]}>
				{#if has(series)}<p data-so-text={so_text?.('series')}>{series}</p>{/if}
				{@render slot_details?.()}
			</div>
		{/if}
	</div>
</article>

<style>
	.work {
		--work-wall: 90;
		--work-wall-wide: 200;
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		align-items: start;
		width: max(8.5rem, calc(100cqi * var(--work-width) / var(--work-wall)));
		max-width: 100%;
	}
	/* Measured on the wall, the nearest container, and not on the label, which may need to be wider than a small work. */
	.work__picture {
		width: calc(100cqi * var(--work-width) / var(--work-wall));
		max-width: 100%;
		aspect-ratio: var(--work-shape, 1);
		overflow: clip;
	}
	:where(.work__picture) :global(.work__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 0;
	}
	.work__label {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xs);
	}
	.work__heading {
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
	:where(.work) :global(.work__name)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.work:hover) :global(.work__name) {
			text-decoration-line: underline;
		}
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
		color: var(--so-color-muted);
	}
	@media (min-width: 768px) {
		.work {
			width: max(8.5rem, calc(100cqi * var(--work-width) / var(--work-wall-wide)));
		}
		.work__picture {
			width: calc(100cqi * var(--work-width) / var(--work-wall-wide));
		}
	}
</style>
