<script>
	/**
	 * Downloads, Bramwell: a ruled list of documents. Under one ink rule each file is a row: a small square format tag,
	 * the name over its one-line description, the size in tabular figures and, only when a file stands behind the row,
	 * an arrow. The whole row is the link; a row without a file is plain text, with no action to press.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Before we meet',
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
				<li class="download__item">
					<SoLink link={item.file} card="div" class={['download__row', so_o?.row]}>
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						<div class="download__text">
							{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class="download__description">{@render prose(item.description)}</p>{/if}
						</div>
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} dir="auto" class="download__size">{item.size}</p>{/if}
						{#if has(item.file)}<span class="download__glyph-line"><SoIcon name="arrow-right" class="download__glyph" /></span>{/if}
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
		gap: var(--so-space-sm);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-xs);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted) {
		border-color: transparent;
		background: var(--so-color-surface-alt);
	}
	.download:where(.download--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.download__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	/* One ink rule over the list, hairlines between the rows. */
	.download__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid color-mix(in srgb, currentColor 80%, transparent);
	}
	.download__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.download__item:where(:last-child) {
		border-block-end: 0;
	}
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto 1.25em;
		grid-template-areas: 'tile text size glyph';
		align-items: start;
		column-gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-sm);
	}
	/* Without a format tag the text takes its place at the start edge. */
	:where(.download__item) :global(.download__row):where(:not(:has(.download__tile))) {
		grid-template-columns: minmax(0, 1fr) auto 1.25em;
		grid-template-areas: 'text size glyph';
	}

	/* The format sits in a small square tag, the only boxed thing in the row. */
	.download__tile {
		grid-area: tile;
		width: 3.75rem;
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
		border-radius: var(--so-radius-sm);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-align: center;
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.download--tone-inverse) .download__tile {
		color: var(--so-color-accent);
	}

	.download__text {
		grid-area: text;
		min-width: 0;
	}
	.download__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-decoration: underline transparent;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
	}
	.download__description {
		max-width: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.download__size {
		grid-area: size;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	:where(.download--tone-inverse) .download__description,
	:where(.download--tone-inverse) .download__size {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* One line of the name tall, so the arrow sits level with its first line; turned to point down. */
	.download__glyph-line {
		display: flex;
		align-items: center;
		grid-area: glyph;
		height: calc(var(--so-text-body-size) * var(--so-text-body-line-height));
		font-size: var(--so-text-body-size);
	}
	:where(.download__glyph-line) :global(.download__glyph) {
		rotate: 90deg;
		color: var(--so-color-muted);
	}
	:where(.download--tone-inverse .download__glyph-line) :global(.download__glyph) {
		color: inherit;
	}

	/* A narrow list drops the size under the name and keeps the arrow at the end. */
	@container (width < 480px) {
		:where(.download__item) :global(.download__row) {
			grid-template-areas: 'tile text glyph' '. size glyph';
			grid-template-columns: auto minmax(0, 1fr) 1.25em;
			column-gap: var(--so-space-sm);
		}
		:where(.download__item) :global(.download__row):where(:not(:has(.download__tile))) {
			grid-template-columns: minmax(0, 1fr) 1.25em;
			grid-template-areas: 'text glyph' 'size glyph';
		}
		.download__size {
			margin-block-start: var(--so-space-2xs);
		}
	}

	/* A row with a file is a link: pointing at it tints the row, underlines the name and nudges the arrow. */
	@media (prefers-reduced-motion: no-preference) {
		:where(.download__item) :global(a.download__row) {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.download__title {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.download__glyph-line) :global(.download__glyph) {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.download__item) :global(.download__row):where(a:hover) {
			background-color: color-mix(in srgb, currentColor 4%, transparent);
		}
		:where(:global(a.download__row:hover)) .download__title {
			text-decoration-color: currentColor;
		}
		:where(.download__item :global(a.download__row:hover)) :global(.download__glyph) {
			translate: 0 2px;
			color: inherit;
		}
	}
</style>
