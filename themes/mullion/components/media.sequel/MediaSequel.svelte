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
		heading = 'The name of the story',
		headingLevel = 'h2',
		note = '',
		link = { type: 'none', target: '' },
		so_text,
		so_o = undefined,
		so_oi,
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
	const leads = $derived(has(link) && link?.type !== 'none');
</script>

<article class={['sequel', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['sequel__label', so_o?.label]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} class={['sequel__heading', so_o?.heading]}>
				{#if leads}<SoLink {link} class="so-plain-link sequel__name"><span data-so-text={so_text?.('heading')}>{heading}</span></SoLink>{:else}<span data-so-text={so_text?.('heading')}>{heading}</span>{/if}
			</svelte:element>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['sequel__note', so_o?.note]}>{note}</p>{/if}
	</div>
	{#if first || next}
		<div
			class={['sequel__pair', !(first && next) && 'sequel__pair--one', so_o?.pair]}
			style:--sequel-shapes={(first ? shape(image) : 0) + (next ? shape(nextImage) : 0)}
		>
			{#if first}
				<figure class={['sequel__moment', 'sequel__moment--first', so_o?.moment]} style:--sequel-shape={shape(image)}>
					<div class={['sequel__picture', so_o?.picture]}><SoImage {image} eager={so_eager} sizes="(min-width: 768px) 60vw, 60vw" class="sequel__image" /></div>
					{#if has(firstNote)}<figcaption data-so-text={so_text?.('firstNote')} class={['sequel__words', so_o?.words]}>{firstNote}</figcaption>{/if}
				</figure>
			{/if}
			{#if next}
				<figure class={['sequel__moment', so_o?.moment]} style:--sequel-shape={shape(nextImage)}>
					<div class={['sequel__picture', so_o?.picture]}><SoImage image={nextImage} eager={so_eager} sizes="(min-width: 768px) 60vw, 100vw" class="sequel__image" /></div>
					{#if has(nextNote)}<figcaption data-so-text={so_text?.('nextNote')} class={['sequel__words', so_o?.words]}>{nextNote}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	{/if}
</article>

<style>
	.sequel {
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		min-width: 0;
	}
	.sequel__label {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
	}
	.sequel__heading {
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
		color: var(--so-color-muted);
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
		min-width: 0;
		overflow: clip;
	}
	:where(.sequel__picture) :global(.sequel__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 0;
	}
	/* The name is the one link, and it reaches over both pictures. */
	:where(.sequel__heading) :global(.sequel__name) {
		color: inherit;
	}
	:where(.sequel) :global(.sequel__name)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.sequel:hover) :global(.sequel__name) {
			text-decoration-line: underline;
		}
	}
	@media (max-width: 767.98px) {
		.sequel__moment:where(.sequel__pair:not(.sequel__pair--one) > .sequel__moment--first) {
			display: grid;
			grid-template-columns: calc(var(--sequel-first-split) * 1%) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			align-items: end;
		}
	}
	@media (min-width: 768px) {
		/* No taller than a screen, however upright the two are. */
		.sequel__pair {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
			max-width: calc(var(--sequel-shapes) * 42rem);
		}
		.sequel__moment {
			flex: var(--sequel-shape) 1 0;
		}
	}
</style>
