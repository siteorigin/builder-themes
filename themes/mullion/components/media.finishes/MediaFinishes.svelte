<script>
	/**
	 * The finishes of a room, laid edge to edge in the amounts the room uses them: the first takes its share of the whole
	 * from one side to the other, and the rest divide what it leaves, each as tall as its own share. So a single small
	 * colour is as small here as it is in the room. Under them, the room's name with the finishes named in the same order.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Red Galley',
		headingLevel = 'h1',
		lead = '',
		note = '',
		finishes = [],
		showSwatches = false,
		variant_tone = 'default',
		variant_layout = 'board',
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

	// A finish with no share yet counts as one part, so a new one is seen as soon as it has its picture.
	const part = (finish) => Math.max(0.5, Number(finish?.share) || 1);
	const materials = $derived(Array.isArray(finishes) ? finishes : []);
	const shown = $derived(materials.filter((finish) => has(finish?.image) || so_editing === true));
	const named = $derived(materials.some((finish) => has(finish?.name)));
	const first = $derived(shown.length ? part(shown[0]) : 1);
	const rest = $derived(shown.slice(1).reduce((sum, finish) => sum + part(finish), 0));
	// At least 1fr per track. A lone half-part would otherwise leave half the row unpainted.
	const rows = $derived(shown.slice(1).map((finish) => `minmax(0, ${2 * part(finish)}fr)`).join(' '));
</script>

<section class={['finishes', 'so-section', `finishes--tone-${variant_tone}`, `finishes--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(shown)}
		<div
			class={['finishes__board', shown.length === 1 && 'finishes__board--one', so_o?.board]}
			style:--finishes-first="{first}fr"
			style:--finishes-rest="{rest || 1}fr"
			style:--finishes-rows={rows || 'minmax(0, 1fr)'}
		>
			{#each finishes as finish (finish.id)}
				{#if shown.includes(finish)}
					<div class={['finishes__piece', so_o?.piece, so_oi?.[finish.id]?.piece]}>
						<SoImage image={finish.image} eager={so_eager && finish === shown[0]} sizes={finish === shown[0] ? '(min-width: 768px) 75vw, 100vw' : '(min-width: 768px) 40vw, 100vw'} class="finishes__image" />
					</div>
				{/if}
			{/each}
		</div>
	{/if}
	{#if has(heading) || has(lead) || named || has(note)}
		<div class={['finishes__title', so_o?.container]}>
			{#if has(heading) || has(lead)}
				<div class={['finishes__name', so_o?.titleColumn]}>
					{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['finishes__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['finishes__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if named || has(note)}
				<div class={['finishes__key', so_o?.key]}>
					{#if named}
						<ul class={['finishes__names', so_o?.names]} role="list">
							{#each finishes as finish (finish.id)}
								{#if has(finish.name)}
									<li class={['finishes__finish', so_o?.finish, so_oi?.[finish.id]?.finish]}>
										{#if showSwatches && has(finish.image)}
											<SoImage image={{ ...finish.image, alt: '' }} sizes="32px" class="finishes__swatch" />
										{/if}
										<span data-so-text={so_text?.('finishes.name', finish.id)}>{finish.name}</span>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['finishes__note', so_o?.note]}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.finishes {
		container: finishes / inline-size;
		--finishes-quiet: var(--so-color-muted);
		padding-block: 0 var(--so-space-2xl);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.finishes:where(:not(:has(> :global(*)))) {
		display: none;
	}
	.finishes:where(.finishes--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.finishes:where(.finishes--tone-inverse) {
		--finishes-quiet: color-mix(in srgb, currentColor 78%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The board. On a phone the first finish lies across the top and the rest stand side by side under it; from tablet up
	   it stands at the start and they lie over one another beside it. The areas are the shares either way. */
	.finishes__board {
		--so-space-mount: 0px;
		display: grid;
		grid-template-rows: minmax(0, var(--finishes-first, 1fr)) minmax(0, var(--finishes-rest, 1fr));
		grid-template-columns: var(--finishes-rows, minmax(0, 1fr));
		aspect-ratio: 7 / 8;
		max-height: 62svh;
		width: 100%;
		overflow: clip;
	}
	.finishes__board:where(.finishes__board--one) {
		grid-template-rows: minmax(0, 1fr);
	}
	.finishes__piece {
		min-width: 0;
		min-height: 0;
		overflow: clip;
		background: var(--so-color-surface-alt);
	}
	.finishes__piece:where(:first-child) {
		grid-column: 1 / -1;
	}
	:where(.finishes__piece) :global(.finishes__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 0;
	}

	/* Equal samples keep the small accents large enough to compare textures. */
	.finishes__board:where(.finishes--layout-samples *) {
		display: flex;
	}
	.finishes__piece:where(.finishes--layout-samples *) {
		flex: 1 1 0;
	}

	.finishes__title {
		--finishes-split: 7;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-block-start: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
	}
	.finishes__title:where(:first-child) {
		padding-block-start: var(--so-space-2xl);
	}
	.finishes__name,
	.finishes__key {
		min-width: 0;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
	}
	.finishes__heading {
		max-width: 12em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.finishes__lead {
		max-width: 28em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.finishes__names {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.finishes__finish {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.finishes__finish) :global(.finishes__swatch) {
		--so-space-mount: 0px;
		align-self: start;
		flex: none;
		width: 1em;
		height: 1em;
		margin-block-start: calc((1lh - 1em) / 2);
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.finishes__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--finishes-quiet);
	}
	@container finishes (min-width: 42rem) {
		.finishes__board {
			grid-template-rows: var(--finishes-rows, minmax(0, 1fr));
			grid-template-columns: minmax(0, var(--finishes-first, 1fr)) minmax(0, var(--finishes-rest, 1fr));
			aspect-ratio: 12 / 5;
			max-height: 68svh;
		}
		.finishes__board:where(.finishes__board--one) {
			grid-template-columns: minmax(0, 1fr);
		}
		.finishes__piece:where(:first-child) {
			grid-column: 1;
			grid-row: 1 / -1;
		}
		.finishes__title {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--finishes-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.finishes__name:where(:only-child),
		.finishes__key:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
