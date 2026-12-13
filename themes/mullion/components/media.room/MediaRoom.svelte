<script>
	/**
	 * One room of several, as a band from one edge of the window to the other: its picture, then up to three
	 * finishes side by side, the main one broad, the second narrower and the accent a sliver, so a list of rooms is read by colour before it is read by name. On a
	 * phone the picture lies over the finishes. The name and the place stand under the band, at the page's own edge, and
	 * the whole is one link, its name, when it leads somewhere.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		image = undefined,
		mainFinish = undefined,
		secondFinish = undefined,
		accentFinish = undefined,
		heading = 'The name of the room',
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

	const shown = $derived(
		[
			{ id: 'main', image: mainFinish },
			{ id: 'second', image: secondFinish },
			{ id: 'accent', image: accentFinish }
		].filter((finish) => has(finish.image))
	);
	const pictured = $derived(has(image) || so_editing === true);
	const leads = $derived(has(link) && link?.type !== 'none');
</script>

<article class={['room', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if pictured || has(shown)}
		<div class={['room__band', !(pictured && has(shown)) && 'room__band--one', so_o?.band]}>
			{#if pictured}
				<div class={['room__picture', so_o?.picture]}><SoImage {image} eager={so_eager} sizes="(min-width: 768px) 60vw, 130vw" class="room__image" /></div>
			{/if}
			{#if has(shown)}
				<div class={['room__finishes', so_o?.finishes]}>
					{#each shown as finish (finish.id)}
						<div class={['room__finish', `room__finish--${finish.id}`, so_o?.finish]}><SoImage image={{ ...finish.image, alt: '' }} eager={so_eager} sizes="(min-width: 768px) 40vw, 80vw" class="room__image" /></div>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
	<div class={['room__label', so_o?.label]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} class={['room__heading', so_o?.heading]}>
				{#if leads}<SoLink {link} class="so-plain-link room__name"><span data-so-text={so_text?.('heading')}>{heading}</span></SoLink>{:else}<span data-so-text={so_text?.('heading')}>{heading}</span>{/if}
			</svelte:element>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['room__note', so_o?.note]}>{note}</p>{/if}
	</div>
</article>

<style>
	.room {
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
	}
	.room__band {
		--room-picture-split: 6;
		--room-main-part: 6;
		--room-second-part: 3;
		--room-accent-part: 1;
		--so-space-mount: 0px;
		display: grid;
		grid-template-rows: auto 5rem;
	}
	.room__band:where(.room__band--one) {
		grid-template-rows: auto;
	}
	.room__picture {
		aspect-ratio: 3 / 2;
		min-width: 0;
		object-fit: cover;
		object-position: 50% 70%;
		overflow: clip;
	}
	.room__finishes {
		display: flex;
		min-width: 0;
		min-height: 5rem;
	}
	.room__finish {
		flex: var(--room-main-part) 1 0;
		min-width: 0;
		overflow: clip;
		object-fit: cover;
		background: var(--so-color-surface-alt);
	}
	.room__finish:where(.room__finish--second) {
		flex-grow: var(--room-second-part);
	}
	.room__finish:where(.room__finish--accent) {
		flex-grow: var(--room-accent-part);
	}
	:where(.room__picture, .room__finish) :global(.room__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: inherit;
		object-position: inherit;
		border-radius: 0;
	}
	.room__label {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.room__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.room__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	/* The name is the one link, and it reaches over the band. */
	:where(.room__heading) :global(.room__name) {
		color: inherit;
	}
	:where(.room) :global(.room__name)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.room:hover) :global(.room__name) {
			text-decoration-line: underline;
		}
	}
	@media (min-width: 768px) {
		.room__band {
			grid-template-columns: calc(100% * var(--room-picture-split) / 12) minmax(0, 1fr);
			grid-template-rows: clamp(15rem, 29vw, 30rem);
		}
		.room__band:where(.room__band--one) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: clamp(15rem, 29vw, 30rem);
		}
		.room__picture {
			aspect-ratio: auto;
		}
	}
</style>
