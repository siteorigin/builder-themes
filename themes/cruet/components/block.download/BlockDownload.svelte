<script>
	/**
	 * Downloads, Cruet's printed index: a paper panel whose heading sits over a ruled list. Each file is one row (the whole
	 * row is the link): a small ruled tile with its format, then the name and its line, and the size at the far end, rows
	 * divided by dotted hairlines. The same list can run in columns when the space allows. A file with a document behind it downloads under its own file name, through the site's
	 * runtime Link. Its tone is a modifier class (paper, soft band or the dark brown).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Menus to download',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_oi,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const listed = $derived(files?.some((item) => has(item.title) || has(item.description)));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(heading) || listed || so_editing}
<div class={['download', `download--layout-${variant_layout}`, `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if listed}
		<ul class={['download__list', so_o?.list]}>
			{#each files ?? [] as item (item.id)}
				{#if has(item.title) || has(item.description)}
					<li class="download__item">
						<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow, so_oi?.[item.id]?.fileRow]}>
							<div class={['download__details', so_o?.fileDetails, so_oi?.[item.id]?.fileDetails]}>
								{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>{/if}
								{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}><bdi>{item.size}</bdi></p>{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>{/if}
							</div>
							{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}>{item.format}</p>{/if}
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</div>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.download) {
		--download-ground: var(--so-color-surface);
		--download-ink: var(--so-color-text);
		--download-quiet: var(--so-color-muted);
		--download-edge: var(--so-color-border);
		--download-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--download-mark: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.download--tone-muted) {
		--download-ground: var(--so-color-surface-alt);
	}
	:where(.download--tone-inverse) {
		--download-ground: var(--so-color-inverse);
		--download-ink: var(--so-color-on-inverse);
		--download-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--download-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--download-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--download-mark: var(--so-color-accent);
	}
	.download {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border: 1px solid var(--download-edge);
		border-block-start: 3px double var(--download-ink);
		border-radius: var(--so-radius-sm);
		background-color: var(--download-ground);
		color: var(--download-ink);
	}
	.download__heading {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.download__list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.download__item {
		border-block-end: 1px dotted var(--download-rule);
	}
	.download__item:where(:last-child) {
		border-block-end: 0;
	}
	/* The details follow their own column width, including inside a narrow sidebar on a wide screen. */
	:where(.download--layout-grid) .download__list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	:where(.download--layout-grid) .download__item {
		border-block-end: 0;
		border-block-start: 1px dotted var(--download-rule);
	}
	.download__item {
		container-type: inline-size;
		min-inline-size: 0;
	}

	/* One row is one target: only a file with a destination reads as a link. */
	:where(.download__item) :global(.download__row) {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		align-items: center;
		block-size: 100%;
		min-block-size: 44px;
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: none;
	}
	/* The words and the size, as tall as the tile beside them however wide it is. */
	.download__details {
		display: grid;
		flex: 1 1 min(100%, 10rem);
		align-self: stretch;
		grid-template-columns: minmax(0, 1fr) fit-content(16ch);
		grid-template-areas: 'title size' 'description size';
		column-gap: 0;
		row-gap: var(--so-space-2xs);
		align-items: center;
		min-inline-size: 0;
	}
	/* A name with no line under it keeps level with the names above. */
	.download__details:where(:not(:has(> .download__description))) {
		align-content: center;
	}
	.download__title {
		grid-area: title;
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
		font-weight: var(--so-text-menu-item-weight, 600);
		overflow-wrap: anywhere;
	}
	.download__tile {
		display: flex;
		order: -1;
		flex: none;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		inline-size: fit-content;
		min-inline-size: min(100%, 3.25rem);
		max-inline-size: min(100%, 8rem);
		min-block-size: 3.25rem;
		margin: 0;
		padding: var(--so-space-2xs);
		border: 1px solid var(--download-rule);
		border-radius: var(--so-radius-sm);
		color: var(--download-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		text-align: center;
		overflow-wrap: anywhere;
	}
	.download__size {
		grid-area: size;
		margin: 0;
		margin-inline-start: var(--so-space-md);
		color: var(--download-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: anywhere;
	}
	.download__description {
		grid-area: description;
		margin: 0;
		color: var(--download-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:global(:where(a.download__row)) .download__title,
	:global(:where(a.download__row)) .download__description:where(:not(.download__title ~ *)) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:global(:where(a.download__row:hover)) .download__title {
			text-decoration-color: currentColor;
		}
	}
	@container (max-width: 28rem) {
		:where(.download__item) :global(.download__row) {
			align-items: start;
		}
		.download__details {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'title' 'size' 'description';
			align-items: start;
		}
		.download__size {
			margin-inline-start: 0;
		}
	}
</style>
