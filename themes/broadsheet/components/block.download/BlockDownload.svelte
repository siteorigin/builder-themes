<script>
	/**
	 * Broadsheet's downloads are a sidebar index, not tiles: the heading as a red small-caps kicker, then each file's
	 * name in the headline face, its format in small capitals with its size beside it on the line under the name, and a
	 * line about it in the reading face, the files parted by space alone. A file with a document behind it is one link
	 * that downloads it under its own file name, through the site's runtime Link; under the pointer its name turns the
	 * links' red.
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

	// A linked row is named by its file's title alone and described by its format and size, so a screen reader reads
	// the name it acts on rather than the whole description. Only a row that links (an anchor) takes a name.
	const uid = $props.id();
	const linked = (item) => typeof item?.file?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(item.file.href);
	const idOf = (item, part) => `${uid}-${item.id}-${part}`;
	const described = (item) => [has(item.format) && idOf(item, 'format'), has(item.size) && idOf(item, 'size')].filter(Boolean).join(' ') || undefined;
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
					<SoLink
						link={item.file}
						card="div"
						class="download__row"
						aria-labelledby={linked(item) && has(item.title) ? idOf(item, 'title') : undefined}
						aria-describedby={linked(item) && has(item.title) ? described(item) : undefined}
					>
						{#if has(item.title)}<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title]} id={idOf(item, 'title')}>{item.title}</p>{/if}
						{#if has(item.format)}<p class={['download__tile', so_o?.tile]} id={idOf(item, 'format')}><span data-so-text={so_text?.('files.format', item.id)} class="download__format">{item.format}</span></p>{/if}
						{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class="download__size" id={idOf(item, 'size')}>{item.size}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class="download__description">{@render prose(item.description)}</p>{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	/*
	 * On the page's own ground the index has no edge or padding, so it shares the column's start edge; the soft and dark
	 * tones paint a ground and hold the index inside it.
	 */
	.download {
		width: 100%;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.download:where(.download--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The heading is the sidebar's kicker. */
	.download__heading {
		max-width: 40em;
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		text-wrap: balance;
	}
	:where(.download--tone-inverse) .download__heading {
		color: var(--so-color-accent);
	}

	.download__list {
		display: grid;
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.download__item {
		min-width: 0;
	}
	/* One file: the name on its own line, then the format and size side by side, then the line about it. A linked file is one link,
	   its own ink, at least 44px tall, and no wider than a reading measure, so its focus ring keeps to the words. */
	:where(.download__item) > :global(.download__row) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		justify-items: start;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		inline-size: fit-content;
		max-inline-size: var(--so-container-reading);
		min-inline-size: 44px;
		min-block-size: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.download__item) > :global(.download__row:where(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	/* A linked file says so beside its name with a small arrow in the link ink, read by no screen reader (the link's own
	   words name it). A file with no link has none. */
	.download__title:where(:global(a) > *)::after {
		content: '→' / '';
		display: inline-block;
		margin-inline-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1;
	}
	/* A link that saves the file says so with an arrow down; one that opens a page, with an arrow the way the text runs. */
	.download__title:where(:global(a[download]) > *)::after {
		content: '↓' / '';
	}
	.download__title:where(:global(a:not([download]):dir(rtl)) > *)::after {
		content: '←' / '';
	}
	/* A file that links is set in the link ink, and its name takes an underline under the pointer, in focus and pressed. */
	.download__title:where(:global(a) > *) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.download__title:where(:global(a:focus-visible) > *, :global(a:active) > *) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
	}
	.download__title {
		grid-column: 1 / -1;
		max-width: 26em;
		margin-block-end: var(--so-space-2xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	@media (hover: hover) {
		.download__title:where(:global(a:hover) > *) {
			color: var(--so-surface-ink, var(--so-color-brand));
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	/* Pressed: the deeper ink (or the ground's own on a dark or brand ground) and a heavier underline; the row stays put. */
	.download__title:where(:global(a:active) > *) {
		color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
		text-decoration-thickness: 2px;
	}
	.download__tile {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.download__size {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	.download__description {
		grid-column: 1 / -1;
		max-width: min(var(--so-container-reading), 45ch);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.download--tone-inverse) .download__size,
	:where(.download--tone-inverse) .download__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
</style>
