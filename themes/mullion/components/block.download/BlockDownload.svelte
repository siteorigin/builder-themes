<script>
	/**
	 * Downloads: a heading and a ruled list of files, the way a sheet lists its drawings. Each row is one link that
	 * downloads the file: its name at the start, its format and size at the end, a line about it underneath. The name is
	 * underlined on hover, where a click lands.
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
					<SoLink link={item.file} card="div" class={['download__row', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]}>{item.title}</p>{/if}
						{#if has(item.format)}<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile]}>{item.format}</p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size">{item.size}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.download {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		--download-quiet: color-mix(in srgb, currentColor 70%, transparent);
		--download-line: color-mix(in srgb, currentColor 14%, transparent);
		--download-rule: currentColor;
	}
	.download:where(.download--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.download:where(.download--tone-inverse) {
		--download-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--download-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--download-rule: var(--so-color-on-inverse);
		padding: var(--so-space-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.download__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* One firm rule at the head and a hairline under each file, like the list of drawings on a sheet. */
	.download__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--download-rule);
	}
	.download__item {
		border-block-end: 1px solid var(--download-line);
	}
	/* The whole row is the link: the title and what it is at the start, the size at the end, the line about it under. */
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		grid-template-areas: 'title tile size' 'text text text';
		align-items: baseline;
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		color: inherit;
		text-decoration: none;
	}
	.download__title {
		grid-area: title;
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.download__tile,
	.download__size {
		margin-inline-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--download-quiet);
	}
	.download__tile {
		grid-area: tile;
	}
	.download__size {
		grid-area: size;
	}
	.download__description {
		grid-area: text;
		max-width: 38em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--download-quiet);
	}
	@media (hover: hover) {
		.download__title {
			text-decoration: underline;
			text-decoration-color: transparent;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.download__item:hover) .download__title {
			text-decoration-color: currentColor;
		}
	}
</style>
