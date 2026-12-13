<script>
	/**
	 * Downloads: documents to take away as ruled rows under a heavy ink rule, each with a square lime tile (its format in
	 * the label face, or ruled lines when none is given), its name, size and a line about it. A row with a file is one
	 * link that downloads it, marked with a downward arrow; from a wide block the rows run in two columns. The muted and
	 * dark tones are solid fields.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Before our first call',
		headingLevel = 'h3',
		files = [],
		variant_tone = 'default',
		variant_layout = 'auto',
		onlyLinked = false,
		so_editing,
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const visible = (file) => so_editing === true || (has(file.title) && (!onlyLinked || has(file.file)));
	const count = $derived(files.filter(visible).length);

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['download', `download--${variant_layout}`, variant_tone !== 'default' && `download--tone-${variant_tone}`, so_o?.root, className]}
	hidden={!has(heading) && !count && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(files)}
		<ul hidden={!count} class={['download__list', count > 1 && 'download__list--many', so_o?.list]}>
			{#each files as item (item.id)}
				<li class="download__item" hidden={!visible(item)}>
					<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow, so_oi?.[item.id]?.fileRow]}>
						<div class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}>
							{#if has(item.format)}
								<span data-so-text={so_text?.('files.format', item.id)} class="download__format">{item.format}</span>
							{:else}
								<span class="download__page" aria-hidden="true">
									<span class="download__page-line"></span>
									<span class="download__page-line"></span>
									<span class="download__page-line"></span>
								</span>
							{/if}
						</div>
						<div class="download__text">
							<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>
							{#if has(item.size)}<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}>{item.size}</p>{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>{/if}
						</div>
						{#if has(item.file)}
							<div class="download__glyph-line"><SoIcon name="arrow-right" class="download__glyph" /></div>
						{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.download {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.download:where(.download--tone-muted, .download--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start: 0;
	}
	.download:where(.download--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.download__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	/* Rows, two columns from a wide card. */
	.download__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
	}
	@container (min-width: 720px) {
		:where(.download--auto) .download__list--many {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	:where(.download__item) :global(.download__row) {
		display: flex;
		align-items: start;
		height: 100%;
		gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	@container (width < 480px) {
		:where(.download__item) :global(.download__row) {
			gap: var(--so-space-sm);
		}
	}

	/* The file's tile: a page with its format at the foot, or ruled lines when the format isn't given. */
	.download__tile {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: end;
		flex-shrink: 0;
		width: 3.25rem;
		max-inline-size: 32%;
		min-height: 3.25rem;
		text-align: center;
		padding-block: var(--so-space-xs);
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-text);
	}
	:where(.download--compact) .download__tile {
		min-height: 0;
		padding-block: var(--so-space-2xs);
		background: none;
		color: inherit;
		border: 1px solid currentColor;
	}
	:where(.download--compact .download__item) :global(.download__row) {
		align-items: center;
		padding-block: var(--so-space-xs);
	}
	.download__format {
		max-width: 100%;
		unicode-bidi: isolate;
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.download__page {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-2xs);
		width: 24px;
		margin-block-end: var(--so-space-2xs);
	}
	.download__page-line {
		width: 100%;
		height: 1px;
		background: currentColor;
	}
	.download__page-line:where(:last-child) {
		width: 60%;
	}

	.download__text {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		min-width: 0;
	}
	.download__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.download__size {
		unicode-bidi: plaintext;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.download__description {
		max-width: 30em;
		margin-block-start: var(--so-space-2xs);
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.download--tone-inverse) .download__size,
	:where(.download--tone-inverse) .download__description {
		color: var(--so-color-on-inverse);
	}

	/* One line of the name tall, so the arrow sits level with its first line; turned to point down. */
	.download__glyph-line {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.download__glyph-line) :global(.download__glyph) {
		width: 20px;
		height: 20px;
		rotate: 90deg;
		color: var(--so-surface-ink, var(--so-color-muted));
	}
	:where(.download--tone-inverse .download__glyph-line) :global(.download__glyph) {
		color: var(--so-color-on-inverse);
	}

	/* A row with a file is a link: pointing at it or focusing it lights its name and arrow. */
	@media (prefers-reduced-motion: no-preference) {
		.download__title,
		:where(.download__glyph-line) :global(.download__glyph) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(:global(a.download__row:hover)) .download__title,
		:where(.download__item :global(a.download__row:hover)) :global(.download__glyph) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
		:where(.download--tone-inverse :global(a.download__row:hover)) .download__title,
		:where(.download--tone-inverse :global(a.download__row:hover)) :global(.download__glyph) {
			color: var(--so-color-accent);
		}
	}
	:where(:global(a.download__row:focus-within)) .download__title,
	:where(.download__item :global(a.download__row:focus-within)) :global(.download__glyph) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.download--tone-inverse :global(a.download__row:focus-within)) .download__title,
	:where(.download--tone-inverse :global(a.download__row:focus-within)) :global(.download__glyph) {
		color: var(--so-color-accent);
	}
	.download:where([hidden]),
	.download__list:where([hidden]) {
		display: none;
	}
</style>
