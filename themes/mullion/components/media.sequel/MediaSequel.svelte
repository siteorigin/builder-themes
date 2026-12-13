<script>
	/**
	 * Two pictures from one story, side by side on one line: the one everybody sat still for, and the one just after.
	 * Both are whole and as tall as each other, so each pair takes the shape its own pictures give it. The name stands
	 * over them and what was happening under each. On a phone the first is small with its words beside it, and the
	 * second has the whole width. All of it is one link, its name, when it leads somewhere.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		image = undefined,
		firstNote = '',
		nextImage = undefined,
		nextNote = '',
		heading = 'Cold Water',
		headingLevel = 'h2',
		note = '',
		link = { type: 'none', target: '' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_eager,
		so_editing,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	// A picture's width over its height; one that does not say is taken as 3:2, the shape of a film frame.
	const shape = (picture) => (Number(picture?.width) > 0 && Number(picture?.height) > 0 ? Number(picture.width) / Number(picture.height) : 1.5);
	const first = $derived(has(image) || so_editing === true);
	const next = $derived(has(nextImage));
</script>

<article class={['sequel', `sequel--tone-${variant_tone}`, `sequel--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading) || has(note)}
		<div class={['sequel__label', so_o?.label]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} class={['sequel__heading', so_o?.heading]}>
					<SoLink {link} appearance="plain" class="sequel__name" data-so-text={so_text?.('heading')}>{heading}</SoLink>
				</svelte:element>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['sequel__note', so_o?.note]}>{note}</p>{/if}
		</div>
	{/if}
	{#if first || next}
		<div
			class={['sequel__pair', !(first && next) && 'sequel__pair--one', so_o?.pair]}
			style:--sequel-shapes={(first ? shape(image) : 0) + (next ? shape(nextImage) : 0)}
		>
			{#if first}
				<figure class={['sequel__moment', 'sequel__moment--first', so_o?.moment]} style:--sequel-shape={shape(image)}>
					<div class={['sequel__picture', so_o?.picture]}><SoImage {image} eager={so_eager} sizes={next && variant_layout !== 'stack' ? '(min-width: 768px) 70vw, 100vw' : '100vw'} class="sequel__image" /></div>
					{#if has(image) && has(firstNote)}<figcaption data-so-text={so_text?.('firstNote')} class={['sequel__words', so_o?.words]}>{firstNote}</figcaption>{/if}
				</figure>
			{/if}
			{#if next}
				<figure class={['sequel__moment', so_o?.moment]} style:--sequel-shape={shape(nextImage)}>
					<div class={['sequel__picture', so_o?.picture]}><SoImage image={nextImage} eager={so_eager} sizes={first && variant_layout !== 'stack' ? '(min-width: 768px) 70vw, 100vw' : '100vw'} class="sequel__image" /></div>
					{#if has(nextNote)}<figcaption data-so-text={so_text?.('nextNote')} class={['sequel__words', so_o?.words]}>{nextNote}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	{/if}
</article>

<style>
	.sequel {
		--sequel-muted: color-mix(in srgb, currentColor 78%, transparent);
		container: sequel / inline-size;
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		min-width: 0;
	}
	.sequel:where(:not(:has(> :global(*)))) {
		display: none;
	}
	.sequel:where(.sequel--tone-muted, .sequel--tone-inverse) {
		padding: var(--so-space-md);
	}
	.sequel:where(.sequel--tone-muted) {
		--sequel-muted: var(--so-color-muted);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.sequel:where(.sequel--tone-inverse) {
		--sequel-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.sequel__label {
		min-width: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
	}
	.sequel__heading {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.sequel__note,
	.sequel__words {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--sequel-muted);
	}
	.sequel__pair {
		--sequel-first-split: 46;
		--so-space-mount: 0px;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
		min-width: 0;
	}
	.sequel__moment {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	.sequel__picture {
		aspect-ratio: var(--sequel-shape);
		max-width: min(100%, calc(var(--sequel-shape) * 42rem));
		min-width: 0;
		overflow: clip;
	}
	:where(.sequel__picture) :global(.sequel__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* The name is the one link, and it reaches over both pictures. */
	:where(.sequel__heading) :global(.sequel__name) {
		color: inherit;
	}
	:where(.sequel__heading) :global(.sequel__name:where(a)) {
		display: block;
		width: fit-content;
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		align-content: center;
	}
	.sequel:where(:has(:global(a.sequel__name))) {
		row-gap: var(--so-space-2xs);
	}
	:where(.sequel) :global(.sequel__name)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.sequel) :global(.sequel__name:where(a:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	:where(.sequel--tone-inverse) :global(.sequel__name:where(a:focus-visible)) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		:where(.sequel) :global(.sequel__name:where(a:hover)) {
			text-decoration-line: underline;
			text-underline-offset: 0.18em;
		}
	}
	@container sequel (width < 42rem) {
		.sequel__moment:where(.sequel--layout-default .sequel__pair:not(.sequel__pair--one) > .sequel__moment--first):where(:has(.sequel__words)) {
			display: grid;
			grid-template-columns: calc(var(--sequel-first-split) * 1%) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			align-items: end;
		}
	}
	@container sequel (min-width: 42rem) {
		/* No taller than a screen, however upright the two are. */
		.sequel__pair:where(.sequel--layout-default *, .sequel--layout-match *) {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
			max-width: calc(var(--sequel-shapes) * 42rem);
		}
		.sequel__moment:where(.sequel--layout-default *, .sequel--layout-match *) {
			flex: var(--sequel-shape) 1 0;
		}
	}
</style>
