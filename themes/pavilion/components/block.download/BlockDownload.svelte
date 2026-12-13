<script>
	/**
	 * A document’s name, format and size form one link. The file arrow belongs to a real download.
	 * A web resource gets the usual forward arrow and an unlinked name stays a plain note.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Downloads',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_oi,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const ready = $derived(files?.some((item) => has(item.title)));
	// A long format such as “Large print PDF” belongs below the title, where it can wrap.
	const tiled = (format) => has(format) && Array.from(format.trim()).length <= 5;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if ready || so_editing}
<div class={['download', `download--tone-${variant_tone}`, `download--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if ready}
		<ul class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				{#if has(item.title)}
					<li class={['download__item', has(item.file) && 'download__item--linked', variant_layout !== 'compact' && tiled(item.format) && 'download__item--tile']}>
						<SoLink link={item.file} card="div" class={['download__row', so_o?.row, so_oi?.[item.id]?.row]}>
							<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>
							{#if has(item.format)}
								<div class="download__mark">
									<p data-so-text={so_text?.('files.format', item.id)} dir="auto" class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}>{item.format}</p>
								</div>
							{/if}
							{#if has(item.size)}
								<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}><bdi>{item.size}</bdi></p>
							{/if}
							{#if has(item.description)}
								<div class="download__about">
									<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>
								</div>
							{/if}
							{#if has(item.file)}
								<svg class={['download__arrow', !item.file.download && 'download__arrow--forward']} aria-hidden="true" viewBox="0 0 24 24">
									<path d={item.file.download ? 'M12 3v13m-6-6 6 6 6-6M4 19v2h16v-2' : 'M3 12h17m-7-7 7 7-7 7'} fill="none" stroke="currentColor" stroke-width="2" />
								</svg>
							{/if}
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</div>
{/if}

<style>
	.download {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		padding: min(7%, var(--so-space-lg));
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.download:where(.download--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.download__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	.download__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.download__item {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	@container (min-width: 42rem) {
		:where(.download--layout-grid) .download__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.download--layout-grid) .download__item:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}

	/* The first and last columns fold away without a tile or an action. */
	:where(.download__item) :global(.download__row) {
		display: grid;
		container-type: inline-size;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: start;
		align-content: start;
		min-height: 44px;
		height: 100%;
		min-width: 0;
		padding-block: var(--so-space-md);
		outline-color: currentColor;
	}
	:where(.download--layout-compact .download__item) :global(.download__row) {
		padding-block: var(--so-space-xs);
	}
	.download__arrow {
		grid-column: 3;
		grid-row: 1;
		align-self: center;
		width: 1.1em;
		height: 1.1em;
		margin-inline-start: var(--so-space-sm);
	}
	.download__arrow--forward:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	.download__mark {
		grid-column: 2;
		grid-row: 2;
		min-width: 0;
	}
	.download__tile {
		--file-size: 64;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
		text-align: start;
	}
	:where(.download--tone-inverse) .download__tile {
		color: var(--so-color-accent);
	}
	/* A narrow slot or a wide row inset can leave too little room for a tile. */
	@container (min-width: 16rem) {
		:where(.download__item--tile) .download__mark {
			grid-column: 1;
			grid-row: 1 / span 4;
			margin-inline-end: var(--so-space-md);
		}
		:where(.download__item--tile) .download__tile {
			display: grid;
			place-items: center;
			width: calc(var(--file-size) * 1px);
			min-height: calc(var(--file-size) * 1px);
			border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
			border-radius: var(--so-radius-sm);
			background: color-mix(in srgb, currentColor 6%, transparent);
			text-align: center;
		}
	}

	.download__about {
		grid-column: 2;
		grid-row: 4;
		min-width: 0;
	}
	.download__title {
		grid-column: 2;
		grid-row: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.download__size {
		grid-column: 2;
		grid-row: 3;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
	}
	.download__description {
		max-width: 32em;
		margin-block-start: var(--so-space-2xs);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.download--tone-inverse) :is(.download__size, .download__description) {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}
	:where(.download__item--linked) .download__title {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
		transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.download__item--linked:hover) .download__title {
			text-decoration-color: currentColor;
			text-decoration-thickness: 2px;
		}
	}
	:where(.download__item--linked:focus-within) .download__title {
		text-decoration-color: currentColor;
		text-decoration-thickness: 2px;
	}
</style>
