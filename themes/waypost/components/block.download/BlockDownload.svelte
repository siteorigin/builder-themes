<script>
	/**
	 * Downloads, plain: a heading, then a list of files, each with its name, its format, its size and a line about it.
	 * A file with a document behind it is one link that downloads it under its own file name, through the site's
	 * runtime Link. Its tone is a modifier class for the theme to design, and it has nothing around it for the column,
	 * slot or design it is placed in. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'To read before you come',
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
					<SoLink link={item.file} card="div" class={['download__row', so_o?.row, so_oi?.[item.id]?.row]}>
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
	/* Waypost: square, ruled and token-only. A block sits inside a column or slot, so it carries no section padding. */

	.download {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		margin: 0;
	--download-rule: var(--so-color-border);
	--download-muted: var(--so-color-muted);
	--download-accent: var(--so-color-brand);
	}
	.download:where(.download--tone-default) {
		padding: var(--so-space-lg);
		border: 1px solid var(--download-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--download-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.download:where(.download--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--download-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--download-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--download-accent: var(--so-color-accent);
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
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--download-rule);
	}
	.download__item {
		border-block-end: 1px solid var(--download-rule);
	}
	/* A file is one ruled row: its name at the start, its format and size at the end edge, its description beneath. */
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		grid-template-areas: 'title tile size' 'description description description';
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		min-height: 44px;
		padding-block: var(--so-space-sm);
	}
	.download__title {
		grid-area: title;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.download__tile {
		grid-area: tile;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--download-accent);
	}
	.download__size {
		grid-area: size;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--download-muted);
		font-variant-numeric: tabular-nums;
	}
	.download__description {
		grid-area: description;
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--download-muted);
	}
	@media (hover: hover) {
		:where(.download__item:hover) .download__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
			text-decoration-thickness: 1px;
		}
	}
</style>
