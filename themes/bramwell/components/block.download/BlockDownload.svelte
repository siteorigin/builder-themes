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
		linkedOnly = false,
		unlinkedNote = 'Available on request',
		showFormat = true,
		showSize = true,
		variant_layout = 'rows',
		so_editing = false,
		so_oi,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A destination alone must never leave a visitor an unlabelled link. Keep unfinished
	// rows available for editing, and give the author a choice about publishing a list of titles.
	const shown = $derived((files ?? []).filter((item) =>
		so_editing || ((has(item.title) || has(item.description)) && (has(item.file) || !linkedOnly))
	));
	const requestList = $derived(!linkedOnly && has(unlinkedNote) && shown.every(item => !has(item.file)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- Give a long file name natural breaks without changing the text copied from it. -->
{#snippet filename(name)}
	{#each name.split('_') as piece, i (i)}{#if i > 0}_<wbr />{/if}{piece}{/each}
{/snippet}

{#if shown.length || so_editing}
<div
	class={['download', `download--tone-${variant_tone}`, `download--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if requestList}
		<p data-so-text={so_text?.('unlinkedNote')} class={['download__notice', so_o?.notice]}>{unlinkedNote}</p>
	{/if}
	{#if shown.length}
		<ul class={['download__list', so_o?.list]} role="list">
			{#each files as item (item.id)}
				{#if shown.includes(item)}
					{@const tagged = showFormat && has(item.format)}
					{@const linked = has(item.file)}
					{@const needsRoom = tagged && (item.format.length > 5 || /\S{28}/.test(item.title))}
					<li class={['download__item', so_o?.item, so_oi?.[item.id]?.item]}>
						<SoLink link={item.file} card="div" class={['download__row', tagged && 'download__row--tag', needsRoom && 'download__row--long', so_o?.row]}>
							{#if tagged}
								<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}><bdi>{item.format}</bdi></p>
							{/if}
							<div class="download__text">
								{#if has(item.title)}
									<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]}>{@render filename(item.title)}</p>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>
								{/if}
								{#if !requestList && !linked && !linkedOnly && has(unlinkedNote)}
									<p class={['download__notice', so_o?.notice]}>{unlinkedNote}</p>
								{/if}
							</div>
							{#if showSize && has(item.size)}
								<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}><bdi>{item.size}</bdi></p>
							{/if}
							{#if linked}
								<span class="download__glyph-line"><SoIcon name="arrow-right" class="download__glyph" /></span>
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
		gap: var(--so-space-sm);
		min-width: 0;
		overflow-wrap: anywhere;
		width: 100%;
		padding: var(--so-space-md) min(8%, var(--so-space-lg)) var(--so-space-xs);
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

	/* Give each document its own measure. A small panel and a tile in a full-width
	   library then have the same order without asking which viewport they are on. */
	.download__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 1px solid currentColor;
	}
	:where(.download--layout-columns) .download__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem, 28%)), 1fr));
		column-gap: var(--so-space-lg);
	}
	.download__item {
		container: document / inline-size;
		min-width: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.download--layout-rows) .download__item:where(:last-child) {
		border-block-end: 0;
	}
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'text glyph' 'size glyph';
		align-items: start;
		align-content: start;
		min-height: 44px;
		height: 100%;
		padding-block: var(--so-space-sm);
		column-gap: var(--so-space-sm);
	}
	:where(.download__item) :global(.download__row--tag) {
		grid-template-areas: 'tile glyph' 'text text' 'size size';
	}
	@container document (min-width: 15rem) {
		:where(.download__item) :global(.download__row--tag) {
			grid-template-columns: min(4.2em, 30%) minmax(0, 1fr) auto;
			grid-template-areas: 'tile text glyph' 'tile size glyph';
		}
	}
	@container document (min-width: 30rem) {
		:where(.download__item) :global(.download__row) {
			grid-template-columns: minmax(0, 1fr) fit-content(25%) auto;
			grid-template-areas: 'text size glyph';
			column-gap: var(--so-space-md);
		}
		:where(.download__item) :global(.download__row--tag) {
			grid-template-columns: 4.2em minmax(0, 1fr) fit-content(25%) auto;
			grid-template-areas: 'tile text size glyph';
		}
	}

	/* Longer labels, such as “Spreadsheet”, sit above the title while the column is narrow. */
	@container document (width < 40rem) {
		:where(.download__item) :global(.download__row--long) {
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas: 'tile glyph' 'text text' 'size size';
		}
	}
	@container document (min-width: 40rem) {
		:where(.download__item) :global(.download__row--long) {
			grid-template-columns: fit-content(30%) minmax(0, 1fr) fit-content(25%) auto;
		}
	}

	/* The format sits in a small square tag, the only boxed thing in the row. */
	.download__tile {
		grid-area: tile;
		min-width: min(4rem, 100%);
		width: fit-content;
		max-width: 100%;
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

	@container document (width < 15rem) {
		.download__tile {
			margin-block-end: var(--so-space-xs);
		}
	}
	@container document (15rem <= width < 40rem) {
		:where(:global(.download__row--long)) .download__tile {
			margin-block-end: var(--so-space-xs);
		}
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
		min-width: 0;
		text-wrap: balance;
	}
	:where(.download--tone-inverse) .download__description,
	:where(.download--tone-inverse) .download__size {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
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

	@container document (width < 30rem) {
		.download__size {
			margin-block-start: var(--so-space-2xs);
		}
	}
	:where(.download__text) .download__notice {
		margin-block-start: var(--so-space-2xs);
	}
	.download__notice {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	:where(.download__item) :global(.download__row:where(:focus-visible)) {
		outline-offset: 1px;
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
		:where(.download__item) :global(.download__row:where(a:hover)) {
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
