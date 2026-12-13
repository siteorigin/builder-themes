<script>
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'To read before you come',
		headingLevel = 'h3',
		files,
		variant_layout = 'rows',
		variant_tone = 'default',
		so_text,
		so_editing = false,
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
	const hasRows = $derived(files?.some((item) => has(item.title)));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasRows || (has(heading) && headingLevel === 'h1') || so_editing}
	<div class={['download', variant_tone === 'plain' ? 'download--plain' : `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if hasRows}
			<ul class={['download__list', variant_layout === 'grid' && 'download__list--grid', so_o?.list]}>
				{#each files as item (item.id)}
					{#if has(item.title)}
						<li class={['download__item', has(item.file) && 'download__item--linked']}>
							<SoLink link={item.file} card="div" class={['download__row', so_o?.row, so_oi?.[item.id]?.row]}>
								{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
								{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
								{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size]}>{item.size}</p>{/if}
								{#if has(item.description)}<p class={['download__description', so_o?.description]}><span data-so-text={so_text?.('files.description', item.id)}>{@render prose(item.description)}</span></p>{/if}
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
	.download {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		margin: 0;
		--download-rule: var(--so-color-border);
		--download-muted: var(--so-color-muted);
		--download-accent: var(--so-color-brand);
	}
	.download:where(.download--plain) {
		--download-rule: color-mix(in srgb, currentColor 26%, transparent);
		--download-muted: currentColor;
		--download-accent: currentColor;
		color: inherit;
	}
	.download:where(.download--tone-default) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--download-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--download-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.download:where(.download--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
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
	}
	.download__list:where(.download__list--grid) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	.download__item {
		container: file / inline-size;
		border-block-start: 1px solid var(--download-rule);
	}
	/* A file is one ruled row: its name at the start, its format and size at the end edge, its description beneath. */
	:where(.download__item) :global(.download__row) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		min-height: 44px;
		padding-block: var(--so-space-sm);
		height: 100%;
		align-content: start;
	}
	.download__title {
		flex: 1 1 100%;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.download__tile {
		max-width: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--download-accent);
	}
	.download__size {
		max-width: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--download-muted);
		font-variant-numeric: tabular-nums;
	}
	.download__description {
		flex-basis: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--download-muted);
	}
	.download__description > :where(span) {
		display: block;
		max-width: 40em;
	}
	@container file (min-width: 23rem) {
		.download__title {
			flex-basis: 12rem;
		}
	}
	:where(.download__item--linked) .download__title {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
	}
	@media (hover: hover) {
		:where(.download__item--linked:hover) .download__title {
			text-decoration-color: currentColor;
		}
	}
</style>
