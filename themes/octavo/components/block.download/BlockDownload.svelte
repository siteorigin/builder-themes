<script>
	/**
	 * Downloads, Octavo: a ruled list of files.
	 * The one strong move: each file is a hairline-ruled row with its format in a small square tile, its name in sans
	 * and its size and a line about it in small muted type, the whole row one link; the name underlines under the
	 * pointer. It has nothing around it for the column, slot or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Downloads',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		variant_layout = 'tiles',
		unavailableLabel = 'Unavailable',
		so_oi,
		so_editing,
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
	const visible = (item) => has(item.title) && (has(item.file) || has(unavailableLabel));
	const listed = $derived(Array.isArray(files) && files.some(visible));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(heading) || listed || so_editing}
	<div class={['download', `download--tone-${variant_tone}`, `download--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if listed}
			<ul role="list" class={['download__list', so_o?.list]}>
				{#each files as item (item.id)}
					{#if visible(item)}
						{@const tile = variant_layout === 'tiles' && has(item.format) && String(item.format).length <= 5}
						<li class={['download__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<SoLink link={item.file} card="div" class={['download__row', tile && 'download__row--tile', so_o?.row]}>
								<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>
								{#if tile}
									<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>
								{/if}
								{#if (!tile && has(item.format)) || has(item.size) || !has(item.file)}
									<p class={['download__meta', so_o?.meta]}>
										{#if !tile && has(item.format)}
											<bdi data-so-text={so_text?.('files.format', item.id)}>{item.format}</bdi>
										{/if}
										{#if has(item.size)}<bdi data-so-text={so_text?.('files.size', item.id)}>{item.size}</bdi>{/if}
										{#if !has(item.file)}<span>{unavailableLabel}</span>{/if}
									</p>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description]}>{@render prose(item.description)}</p>
								{/if}
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/*
	 * Each tone paints its ground from the core tokens, so the base stylesheet's link and button colours for that ground
	 * hold. The plain tone's is the page's own, so on a page it shows nothing but its rule; Soft background and Dark add padding.
	 */
	:where(.download--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.download--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.download--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.download {
		overflow-wrap: anywhere;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-start: 1px solid currentColor;
	}
	.download:where(.download--tone-muted, .download--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start-color: transparent;
	}
	.download__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	.download__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.download__item) :global(.download__row) {
		--download-col: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs, 0.25rem);
		align-items: start;
		padding-block: var(--so-space-md);
		min-block-size: 2.75rem;
	}
	:where(.download__item) :global(.download__row--tile) {
		--download-col: 2;
		grid-template-columns: min(30%, 4em) minmax(0, 1fr);
	}
	.download__tile {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		grid-column: 1;
		grid-row: 1 / span 3;
		display: grid;
		place-items: center;
		min-inline-size: 0;
		inline-size: 100%;
		min-block-size: 3.5em;
		padding: var(--so-space-2xs, 0.25rem);
		text-align: center;
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-sm);
	}
	.download__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
		grid-column: var(--download-col);
		min-inline-size: 0;
		font-size: var(--so-text-body-size);
	}
	.download__meta, .download__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		grid-column: var(--download-col) / -1;
		min-inline-size: 0;
		color: var(--so-color-muted);
	}
	.download__meta {
		font-variant-numeric: tabular-nums;
	}
	:where(.download__meta) > bdi:where(:not(:last-child))::after {
		content: ',';
	}
	.download__description {
		max-inline-size: 44em;
	}
	:where(.download--tone-inverse) .download__meta,
	:where(.download--tone-inverse) .download__description {
		color: inherit;
	}
	:where(.download__item :global(a)) .download__title {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.download__item :global(a:hover)) .download__title {
			text-decoration-thickness: 2px;
		}
	}
	/* In a wide slot the size sits at the outer edge, level with the name. */
	@container (min-width: 32rem) {
		:where(.download__item) :global(.download__row):where(:has(.download__meta)) {
			grid-template-columns: minmax(0, 1fr) fit-content(34%);
		}
		:where(.download__item) :global(.download__row--tile):where(:has(.download__meta)) {
			grid-template-columns: 4em minmax(0, 1fr) fit-content(34%);
		}
		.download__meta {
			grid-column: calc(var(--download-col) + 1);
			grid-row: 1;
			text-align: end;
		}
	}
</style>