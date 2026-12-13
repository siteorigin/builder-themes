<script>
	/** Documents download under their library names. A regular link opens a guide online. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Fit and care',
		headingLevel = 'h3',
		files = [],
		linkedOnly = false,
		variant_tone = 'default',
		variant_layout = 'grid',
		variant_mark = 'tile',
		so_oi = undefined,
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

	function visible(item) {
		return has(item.title) && (!linkedOnly || has(item.file));
	}
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['download', `download--tone-${variant_tone}`, `download--layout-${variant_layout}`, `download--mark-${variant_mark}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading) && (!linkedOnly || files.some(visible))}
		<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if files.some(visible)}
		<ul class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				{#if visible(item)}
					<li class="download__item">
						<SoLink link={item.file} card="div" class={['download__row', so_o?.row, so_oi?.[item.id]?.row]}>
							<div class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}>
								{#if has(item.format)}
									<span data-so-text={so_text?.('files.format', item.id)} class={['download__format', so_o?.format, so_oi?.[item.id]?.format]}>{item.format}</span>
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
								{#if has(item.size)}
									<p data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}>{item.size}</p>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>
								{/if}
							</div>
							{#if has(item.file)}
								<div class={['download__glyph-line', !item.file?.download && 'download__forward']}>
									<SoIcon name={item.file?.download ? 'download' : 'arrow-right'} class="download__glyph" />
								</div>
							{/if}
						</SoLink>
					</li>
				{/if}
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
		overflow-wrap: anywhere;
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:global(:where(html:not([data-so-editing]))) .download:where(:not(:has(*))) {
		display: none;
	}
	/* A transparent edge keeps the card the same size as the bordered one beside it. */
	.download:where(.download--tone-muted) {
		border: 1px solid transparent;
		background: var(--so-color-surface-alt);
	}
	.download:where(.download--tone-inverse) {
		border: 1px solid transparent;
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
		gap: var(--so-space-xs) var(--so-space-xl);
	}
	@container (min-width: 45rem) {
		:where(.download--layout-grid) .download__list:where(:has(.download__item + .download__item)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	:where(.download__item) :global(.download__row) {
		display: flex;
		align-items: start;
		gap: var(--so-space-md);
		width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	@container (width < 30rem) {
		:where(.download__item) :global(.download__row) {
			gap: var(--so-space-xs);
		}
	}

	/* The file's tile: a page with its format at the foot, or ruled lines when the format isn't given. */
	.download__tile {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: end;
		flex-shrink: 0;
		width: 3.5rem;
		min-height: 4rem;
		padding: var(--so-space-2xs);
		padding-block-end: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		border-radius: var(--so-radius-sm);
	}
	:where(.download--mark-text) .download__tile {
		order: 1;
		width: auto;
		max-width: 26%;
		min-height: 1lh;
		justify-content: center;
		padding: 0;
		border: none;
		background: transparent;
	}
	:where(.download--mark-text) .download__tile:where(:has(.download__page)) {
		display: none;
	}
	.download__format {
		max-width: 100%;
		text-align: center;
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.download--tone-inverse) .download__format {
		color: var(--so-color-accent);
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
		background: color-mix(in srgb, currentColor 22%, transparent);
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
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.download__description {
		max-width: 30em;
		margin-block-start: var(--so-space-2xs);
		color: var(--so-color-muted);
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
		opacity: 0.84;
	}

	/* One line of the name tall, so the arrow sits level with its first line. */
	.download__glyph-line {
		display: flex;
		align-items: center;
		order: 2;
		flex-shrink: 0;
		height: 1lh;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.download__glyph-line) :global(.download__glyph) {
		width: 20px;
		height: 20px;
		color: var(--so-color-muted);
	}
	:where(.download__forward:dir(rtl)) :global(.download__glyph) {
		scale: -1 1;
	}
	@container (width < 14rem) {
		:where(.download__item) :global(.download__row) {
			flex-wrap: wrap;
		}
		.download__text {
			order: 3;
			flex-basis: 100%;
		}
		.download__glyph-line {
			margin-inline-start: auto;
		}
	}
	:where(.download--tone-inverse .download__glyph-line) :global(.download__glyph) {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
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
			color: var(--so-color-brand);
		}
		:where(.download--tone-inverse :global(a.download__row:hover)) .download__title,
		:where(.download--tone-inverse :global(a.download__row:hover)) :global(.download__glyph) {
			color: var(--so-color-accent);
		}
	}
	:where(:global(a.download__row:focus-within)) .download__title,
	:where(.download__item :global(a.download__row:focus-within)) :global(.download__glyph) {
		color: var(--so-color-brand);
	}
	:where(.download--tone-inverse :global(a.download__row:focus-within)) .download__title,
	:where(.download--tone-inverse :global(a.download__row:focus-within)) :global(.download__glyph) {
		color: var(--so-color-accent);
	}
</style>
