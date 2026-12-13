<script>
	/**
	 * Downloads: a heading, then a ruled row for each file with its format in a mono tile, its name, a line about it and
	 * its size. A file with a document behind it is one link that downloads it under its own file name, through the
	 * site's runtime Link, and its row ends in an arrow; a row with no file yet is plain.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Downloads',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		so_text,
		so_oi,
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
					<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow, so_oi?.[item.id]?.fileRow]}>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}
							<div class="download__description-cell">
								<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>
							</div>
						{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	/*
	 * A ruled list on one panel: a header, then a row for each file with its format in a mono tile, the name and a
	 * line about it, the size in mono and a download arrow where the file is linked. The tone paints the panel.
	 */
	:where(.download--tone-default) {
		--download-ground: var(--so-color-surface);
		background-color: var(--download-ground);
		color: var(--so-color-text);
		border: var(--so-border-default);
	}
	:where(.download--tone-muted) {
		--download-ground: var(--so-color-surface-alt);
		background-color: var(--download-ground);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 8%, var(--so-color-surface-alt));
	}
	:where(.download--tone-inverse) {
		--download-ground: var(--so-color-inverse);
		background-color: var(--download-ground);
		color: var(--so-color-on-inverse);
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 14%, var(--so-color-inverse));
	}
	:where(.download) {
		--download-muted: var(--so-color-muted);
		--download-rule: color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.download--tone-inverse) {
		--download-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.download {
		display: grid;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	.download__heading {
		padding: var(--so-space-md) var(--so-space-lg);
		border-block-end: 1px solid var(--download-rule);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.download__list {
		display: grid;
		min-width: 0;
	}
	.download__item {
		min-width: 0;
	}
	.download__item:where(:not(:first-child)) {
		border-block-start: 1px solid var(--download-rule);
	}
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto auto;
		align-items: center;
		padding: var(--so-space-md) var(--so-space-lg);
		color: inherit;
		text-decoration: none;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* The format tile: a square label in mono, drawn like a file's own icon. */
	.download__tile {
		grid-column: 1;
		grid-row: 1 / span 2;
		align-self: start;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		margin-inline-end: var(--so-space-md);
		border: 1px solid var(--download-rule);
		border-radius: var(--so-radius-md);
		background-color: color-mix(in srgb, currentColor 6%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: 1;
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.download__title {
		grid-column: 2;
		grid-row: 1;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.download__description-cell {
		grid-column: 2;
		grid-row: 2;
	}
	.download__description {
		max-width: 32em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--download-muted);
	}
	.download__size {
		grid-column: 3;
		grid-row: 1 / span 2;
		margin-inline-start: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		color: var(--download-muted);
	}
	/* A linked row ends in a download arrow. */
	:where(.download__item) :global(a.download__row)::after {
		content: '↓';
		content: '↓' / '';
		grid-column: 4;
		grid-row: 1 / span 2;
		margin-inline-start: var(--so-space-md);
		color: var(--download-muted);
	}
	@media (hover: hover) {
		:where(.download__item) :global(a.download__row):where(:hover) {
			background-color: color-mix(in srgb, currentColor 5%, transparent);
		}
		:where(.download__item) :global(a.download__row):where(:hover)::after {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	/* Phones: the size drops under the name so the row keeps its width. */
	@media (max-width: 479.98px) {
		:where(.download__item) :global(.download__row) {
			padding-inline: var(--so-space-md);
		}
		.download__heading {
			padding-inline: var(--so-space-md);
		}
		.download__size {
			grid-column: 2;
			grid-row: 3;
			margin-inline-start: 0;
		}
	}
</style>
