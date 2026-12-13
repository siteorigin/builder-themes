<script>
	/**
	 * Downloads: a hairline panel with a heading and one ruled row for each file. A file with a document behind it is
	 * one link that downloads it under its own file name, through the site's runtime Link: its row has the format in a
	 * small tile, the name, the size and a line about it, and a down arrow at the end. Nothing sits around it for the
	 * column or slot it is in.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Downloads',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['download', `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(files)}
		<ul class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				<li class="download__item">
					<SoLink link={item.file} card="div" class={['download__row', so_o?.row]}>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<div class="download__mark"><p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p></div>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}<div class="download__about"><p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description]}>{@render prose(item.description)}</p></div>{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.download {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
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

	/* Ruled rows: a hairline across the top of each one, the heading's own space above the first. */
	.download__list {
		display: flex;
		flex-direction: column;
	}
	.download__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	/*
	 * The row: the format tile in the first column, the name, size and line about it stacked in the second, the arrow at
	 * the end. Placed by line, so a file with no format simply starts at the first column.
	 */
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		column-gap: 0;
		align-items: start;
		min-height: 44px;
		padding-block: var(--so-space-md);
	}
	:where(.download__item) :global(.download__row)::after {
		content: '↓';
		content: '↓' / '';
		grid-column: 3;
		grid-row: 1;
		align-self: center;
		padding-inline-start: var(--so-space-md);
		color: var(--so-color-muted);
		font-size: var(--so-text-lead-size);
		line-height: 1;
	}
	/* The tile and the line about a file each stand in a cell of their own, so a width set on them is their own. */
	.download__mark {
		grid-column: 1;
		grid-row: 1 / span 3;
	}
	.download__about {
		grid-column: 2;
		grid-row: 3;
		min-width: 0;
	}
	.download__tile {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		margin-inline-end: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, currentColor 6%, transparent);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-small-size);
		line-height: 1;
		font-weight: var(--so-text-eyebrow-weight);
			}
	.download__title {
		grid-column: 2;
		grid-row: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: 1.35;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.download__size {
		grid-column: 2;
		grid-row: 2;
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
	:where(.download--tone-inverse) :is(.download__size, .download__description),
	:where(.download--tone-inverse .download__item) :global(.download__row)::after {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* A row with a file is a link: pointing at it or focusing it lights its name and arrow. */
	@media (prefers-reduced-motion: no-preference) {
		.download__title {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(:global(a.download__row:hover)) .download__title {
			color: var(--so-color-brand);
		}
		:where(.download--tone-inverse :global(a.download__row:hover)) .download__title {
			color: var(--so-color-accent);
		}
	}
	:where(:global(a.download__row:focus-within)) .download__title {
		color: var(--so-color-brand);
	}
	:where(.download--tone-inverse :global(a.download__row:focus-within)) .download__title {
		color: var(--so-color-accent);
	}
</style>
