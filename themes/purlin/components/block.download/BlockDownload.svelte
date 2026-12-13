<script>
	/**
	 * Downloads: a heading, then a list of files, each with its name, its format, its size and a line about it.
	 * A file with a document behind it is one link that downloads it under its own file name, through the site's
	 * runtime Link. It has nothing around it for the column, slot or design it is placed in.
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
					<SoLink link={item.file} card="div" class={['download__row', so_o?.row]}>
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
	/*
	 * Purlin's downloads: a document list as ruled rows. Each row is one link: a square format tile (PDF, DOCX) at the
	 * start, the file's name and its line beside it, the size at the end. The tile fills with brand colour on hover and
	 * focus. White with a hairline edge by default.
	 */
	:where(.download--tone-default) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.download--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.download--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.download { --download-rule: var(--so-color-border); display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; padding: var(--so-space-lg); border-radius: var(--so-radius-md); }
	.download--tone-default { border: 1px solid var(--so-color-border); }
	.download--tone-inverse { --download-rule: color-mix(in srgb, currentColor 24%, transparent); }
	.download__heading {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.download__heading::before { content: ''; flex: none; width: 0.4em; height: 0.4em; background: var(--so-color-accent); }
	.download__list { display: grid; margin: 0; padding: 0; list-style: none; min-width: 0; }
	.download__item {
		--download-cols: minmax(0, 1fr) auto;
		--download-areas: 'title size' 'description description';
		border-block-start: 1px solid var(--download-rule);
		min-width: 0;
	}
	/* A row with a format tile keeps a column for it. */
	.download__item:where(:has(.download__tile)) {
		--download-cols: 3.25rem minmax(0, 1fr) auto;
		--download-areas: 'tile title size' 'tile description description';
	}
	:where(.download__item) :global(.download__row) {
		display: grid;
		grid-template-columns: var(--download-cols);
		grid-template-areas: var(--download-areas);
		align-items: center;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		min-width: 0;
		color: inherit;
		text-decoration: none;
	}
	.download__tile {
		grid-area: tile;
		align-self: start;
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: 1;
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: uppercase;
		color: var(--so-surface-ink, var(--so-color-brand));
		overflow: hidden;
	}
	.download__title { grid-area: title; font-weight: var(--so-text-h3-weight); line-height: var(--so-text-body-line-height); overflow-wrap: anywhere; }
	.download__size { grid-area: size; font-size: var(--so-text-small-size); font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--so-color-muted); }
	.download__description { grid-area: description; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); }
	:where(.download--tone-inverse) .download__size, :where(.download--tone-inverse) .download__description { color: color-mix(in srgb, currentColor 78%, transparent); }
	@media (max-width: 479.98px) {
		.download { padding: var(--so-space-md); }
		.download__item { --download-cols: minmax(0, 1fr); --download-areas: 'title' 'size' 'description'; }
		.download__item:where(:has(.download__tile)) { --download-cols: 2.75rem minmax(0, 1fr); --download-areas: 'tile title' 'tile size' 'tile description'; }
		:where(.download__item) :global(.download__row) { column-gap: var(--so-space-sm); }
		.download__tile { width: 2.75rem; height: 2.75rem; }
	}
	@media (prefers-reduced-motion: no-preference) {
		.download__tile { transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease; }
	}
	@media (hover: hover) {
		:where(.download__item :global(a.download__row:hover)) .download__tile {
			border-color: var(--so-color-brand);
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
		}
		:where(.download--tone-inverse .download__item :global(a.download__row:hover)) .download__tile { border-color: var(--so-color-on-inverse); background: var(--so-color-on-inverse); color: var(--so-color-inverse); }
		:where(.download__item :global(a.download__row:hover)) .download__title { text-decoration: underline; text-underline-offset: 0.2em; }
	}
	:where(.download__item :global(a.download__row:focus-visible)) .download__tile { border-color: var(--so-color-brand); background: var(--so-color-brand); color: var(--so-color-on-brand); }
	:where(.download--tone-inverse .download__item :global(a.download__row:focus-visible)) .download__tile { border-color: var(--so-color-on-inverse); background: var(--so-color-on-inverse); color: var(--so-color-inverse); }
</style>
