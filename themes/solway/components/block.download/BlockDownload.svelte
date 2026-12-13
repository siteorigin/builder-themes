<script>
	/**
	 * Downloads, Solway's list of files: a heading, then a row for each file, its format in a small tinted tile, its name,
	 * its size and a line about it. A file with a document behind it is one link that downloads it under its own file
	 * name, through the site's runtime Link, and the whole row is the target. The rows are plain hairlines on the page.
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
					<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow]}>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class="download__description">{@render prose(item.description)}</p>{/if}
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
		gap: var(--so-space-sm);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted, .download--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
	}
	.download:where(.download--tone-muted) {
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.download:where(.download--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.download__heading {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.86);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.download__list {
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.download__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	/* A row: the format tile, then the name and the size, with the line about the file under them, and an arrow at the end. */
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas:
			'tile title size'
			'tile description description';
		column-gap: var(--so-space-sm);
		align-items: center;
		min-height: 64px;
		padding-block: var(--so-space-sm);
	}
	.download__tile {
		grid-area: tile;
		display: grid;
		grid-template-columns: fit-content(7ch);
		place-content: center;
		place-items: center;
		inline-size: 3rem;
		min-inline-size: max-content;
		overflow-wrap: anywhere;
		block-size: 3rem;
		min-block-size: min-content;
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-brand) 11%, transparent);
		color: var(--so-color-brand-strong);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		text-transform: uppercase;
	}
	:where(.download--tone-inverse) .download__tile {
		background: color-mix(in srgb, var(--so-color-on-inverse) 14%, transparent);
		color: var(--so-color-on-inverse);
	}
	.download__title {
		grid-area: title;
		font-weight: var(--so-text-button-weight);
		overflow-wrap: anywhere;
	}
	.download__size {
		grid-area: size;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.download__description {
		grid-area: description;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.download--tone-inverse) .download__size,
	:where(.download--tone-inverse) .download__description {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	@media (hover: hover) {
		:where(:global(.download__row:hover)) > .download__title {
			text-decoration: underline;
			text-underline-offset: 0.25em;
		}
	}

	/* The open version sits directly on the containing band's ground, even on a dark or brand band. */
	.download:where(.download--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.download--tone-default) .download__size,
	:where(.download--tone-default) .download__description {
		color: inherit;
	}
	:where(.download--tone-default) .download__tile {
		background: transparent;
		border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
		color: inherit;
	}
</style>
