<script>
	/**
	 * A documents list: a serif heading, then the documents as ruled rows under a one-pixel ink rule, each its serif
	 * title over a line on what it is for, with its format and size at the end edge. A row with a document behind it is
	 * one link (the whole row) that downloads it under its own file name, its title turning to the link colour on
	 * hover; a row with none is a plain ruled row of words, its format and size under its title rather than in the
	 * download column at the end edge, so nothing in it asks to be clicked. A narrow column puts the format and size
	 * under the title too. A block:
	 * it takes the ground it is placed on, and paints one of its own only in the linen or deep tone.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Documents to read before we meet',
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
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['download', `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(files)}
		<ul class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				<li class={['download__item', !item.file?.href && 'download__item--plain']}>
					<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow]}>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description]}>{@render prose(item.description)}</p>{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	:where(.download) {
		--download-rule: var(--so-color-border);
		--download-edge: var(--so-color-text);
		--download-quiet: var(--so-color-muted);
		--download-mark: var(--so-surface-ink, var(--so-color-brand));
	}
	.download {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* Linen and deep are grounds of their own, so they keep their contents off their edges. */
	/* Paper paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.download--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* In a linen section the list lies on the linen itself, flush with the section's edges: no paper panel on it. */
	:global(:where(.so-section[class*='--tone-muted'])) :where(.download--tone-default) {
		background-color: transparent;
	}
	:where(.download--tone-muted) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.download--tone-inverse) {
		--download-rule: color-mix(in srgb, currentColor 22%, transparent);
		--download-edge: currentColor;
		--download-quiet: color-mix(in srgb, currentColor 80%, transparent);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.download__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}

	.download__list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--download-edge);
	}
	.download__item {
		border-block-end: 1px solid var(--download-rule);
	}

	/* Each row: the title and its line at the start, the format and size under the title in a narrow column. */
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-areas: 'title title' 'description description' 'format size';
		align-items: baseline;
		column-gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		color: inherit;
		text-decoration: none;
	}
	.download__title {
		grid-area: title;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.download__description {
		grid-area: description;
		max-width: 36em;
		margin-block-start: var(--so-space-2xs);
		color: var(--download-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.download__tile,
	.download__size {
		margin-block-start: var(--so-space-xs);
		color: var(--download-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	/* The format in tracked capitals, and the size after it on the same line. */
	.download__tile {
		grid-area: format;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.download__size {
		grid-area: size;
	}
	/* A document to download: an arrow after its title, a box of its own so the hover underline stays on the words. It
	   counts no width, so it keeps to the last word's line, and draws in the room the title keeps at its end. */
	:where(:global(a.download__row)) .download__title {
		padding-inline-end: calc(var(--so-space-xs) + var(--so-text-body-size));
	}
	:where(:global(a.download__row)) .download__title::after {
		content: '\2193';
		content: '\2193' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
		color: var(--download-mark);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
	}
	@media (hover: hover) {
		:where(:global(a.download__row:hover)) .download__title {
			color: var(--download-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.18em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.download__title {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/* Wide enough: the format and size stand at the end edge, level with the title. */
	@container (min-width: 30rem) {
		:where(.download__item) :global(.download__row) {
			grid-template-columns: minmax(0, 1fr) auto auto;
			grid-template-areas: 'title format size' 'description format size';
			column-gap: var(--so-space-lg);
		}
		.download__tile {
			margin-block-start: 0;
		}
		.download__size {
			grid-area: size;
			min-width: 4.5em;
			margin-block-start: 0;
			text-align: end;
		}
		/* A row with no document keeps the narrow layout: nothing stands in the download column. */
		:where(.download__item--plain) :global(.download__row) {
			grid-template-columns: auto minmax(0, 1fr);
			grid-template-areas: 'title title' 'description description' 'format size';
			column-gap: var(--so-space-xs);
		}
		:where(.download__item--plain) .download__tile,
		:where(.download__item--plain) .download__size {
			min-width: 0;
			margin-block-start: var(--so-space-xs);
			text-align: start;
		}
	}
</style>
