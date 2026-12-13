<script>
	/**
	 * Broadsheet's downloads are a sidebar index, not tiles: the heading, then each file's name in the
	 * headline face at the text's size, its format in small capitals with its size beside it on the line under the name, and a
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
		note = '',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// A linked row is named by its file's title alone and described by its format and size, so a screen reader reads
	// the name it acts on rather than the whole description. Only a row that links (an anchor) takes a name.
	const uid = $props.id();
	const filled = (item) => has(item.title) || has(item.description) || has(item.format) || has(item.size);
	const hasFiles = $derived(files?.some(filled));
	const linked = (item) => typeof item?.file?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(item.file.href);
	const idOf = (item, part) => `${uid}-${item.id}-${part}`;
	const described = (item) => [has(item.format) && idOf(item, 'format'), has(item.size) && idOf(item, 'size')].filter(Boolean).join(' ') || undefined;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['download', `download--tone-${variant_tone}`, `download--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if hasFiles}
		<ul role="list" class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				{#if filled(item)}
					<li class="download__item">
						<SoLink
							link={has(item.title) ? item.file : null}
							card="div"
							class={['download__row', so_o?.fileRow, so_oi?.[item.id]?.fileRow]}
							aria-labelledby={linked(item) && has(item.title) ? idOf(item, 'title') : undefined}
							aria-describedby={linked(item) && has(item.title) ? described(item) : undefined}
						>
							{#if has(item.title)}
								<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]} id={idOf(item, 'title')}>{item.title}</p>
							{/if}
							{#if has(item.format) || has(item.size)}
								<div class="download__meta">
									{#if has(item.format)}
										<p data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]} id={idOf(item, 'format')}>{item.format}</p>
									{/if}
									{#if has(item.size)}
										<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]} id={idOf(item, 'size')}>{item.size}</p>
									{/if}
								</div>
							{/if}
							{#if has(item.description)}
								<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>
							{/if}
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
	{#if has(note)}
		<p data-so-text={so_text?.('note')} class={['download__note', so_o?.note]}>{@render prose(note)}</p>
	{/if}
</div>

<style>
	/*
	 * On the page's own ground the index has no edge or padding, so it shares the column's start edge; the soft and dark
	 * tones paint a ground and hold the index inside it.
	 */
	.download {
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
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

	/* The heading in the headline face, in the ground's own ink, over names a step below it (REVIEW.md D25). */
	.download__heading:where(:not(:last-child)) {
		margin-block-end: var(--so-space-md);
	}
	.download__heading {
		max-width: 26em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}

	.download__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-reading);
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
		display: flex;
		flex-direction: column;
		align-items: start;
		row-gap: var(--so-space-2xs);
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.download__item) > :global(.download__row:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.download__meta {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-xs);
		max-width: 100%;
	}

	/* A linked file says so beside its name with a small arrow in its ink, read by no screen reader (the link's own
	   words name it). A file with no link has none. */
	.download__title:where(:global(a) > *) {
		position: relative;
		padding-inline-end: 1.4em;
	}
	.download__title:where(:global(a) > *)::after {
		position: absolute;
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
	/* A file's name is a heading that links: it answers the pointer in the link ink alone, never an underline, so it
	   stays a headline (REVIEW.md D9); the row's focus ring marks it in focus. */
	.download__title {
		max-width: min(100%, 30em);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	@media (hover: hover) {
		.download__title:where(:global(a:hover) > *) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	/* Pressed: the deeper ink (or the ground's own on a dark or brand ground); the row stays put. */
	.download__title:where(:global(a:active) > *) {
		color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
	}
	.download__tile {
		margin: 0;
		max-width: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.download__size,
	.download__note {
		max-width: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	/* The line about a file is a sentence the reader reads: body text in full ink on the reading measure (REVIEW.md D4,
	   D8); the size beside the format stays small print. */
	.download__description {
		max-width: 100%;
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	.download__description:where(:not(:first-child)) {
		margin-block-start: var(--so-space-2xs);
	}
	.download__note {
		max-width: var(--so-container-reading);
		font-style: italic;
		white-space: pre-line;
	}
	.download__note:where(.download__list + *) {
		margin-block-start: var(--so-space-md);
	}
	:where(.download--tone-inverse) .download__note,
	:where(.download--tone-inverse) .download__size {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* In the index the title and file details share a line where they fit. The description
	   takes the measure below. The rule goes with its row, including when an entry is empty. */
	.download__list:where(.download--layout-index *) {
		row-gap: 0;
	}
	.download__item:where(.download--layout-index *) {
		border-block-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
	}
	.download__item:where(.download--layout-index :first-child) {
		border-block-start-color: currentColor;
	}
	.download__item:where(.download--layout-index :last-child) {
		border-block-end: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
	}
	:where(.download--layout-index) :global(.download__row) {
		flex-flow: row wrap;
		align-items: baseline;
		justify-content: space-between;
		column-gap: var(--so-space-md);
		width: 100%;
		padding-block: var(--so-space-md);
	}
	.download__description:where(.download--layout-index *) {
		flex-basis: 100%;
	}
</style>
