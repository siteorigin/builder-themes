<script>
	/**
	 * Downloads, Solway's list of files: a heading, then a row for each file, its format in a small tinted tile, its name,
	 * its size and a line about it. A file with a document behind it is one link that downloads it under its own file
	 * name, through the site's runtime Link, and the whole row is the target. The rows are plain hairlines on the page.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Forms and guides',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;

	// A paper copy needs collection instructions. A download needs a name and an actual file.
	const shown = $derived((files ?? []).filter((item) => so_editing || (has(item.title) && (has(item.file) || has(item.paperNote)))));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown.length || so_editing}
<div class={['download', `download--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if shown.length}
		<ul role="list" class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				{#if shown.includes(item)}
					<li class="download__item">
						<SoLink link={item.file} card="div" class={['download__row', so_o?.fileRow, so_oi?.[item.id]?.fileRow]}>
							{#if has(item.file) && has(item.format)}
								<span dir="auto" data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}>{item.format}</span>
							{/if}
							<div class="download__copy">
								<div class="download__details">
									<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>
									{#if has(item.file) && has(item.size)}
										<span dir="auto" data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}>{item.size}</span>
									{/if}
								</div>
								{#if has(item.description)}
									<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>
								{/if}
								{#if !has(item.file) && has(item.paperNote)}
									<p data-so-text={so_text?.('files.paperNote', item.id)} class={['download__note', so_o?.paperNote, so_oi?.[item.id]?.paperNote]}>{@render prose(item.paperNote)}</p>
								{/if}
							</div>
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</div>
{/if}

<style>
	.download {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		color: var(--so-color-text);
	}
	.download:where(.download--tone-muted, .download--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
	}
	.download:where(.download--tone-muted) {
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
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
	}
	.download__list {
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.download__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	/* The format can move above a long title. A compact row still makes one large link. */
	:where(.download__item) :global(.download__row) {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-sm);
		align-items: center;
		min-height: 4rem;
		padding-block: var(--so-space-sm);
	}
	.download__copy {
		flex: 1 1 min(100%, 10rem);
		min-width: 0;
	}
	.download__details {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-sm);
		align-items: baseline;
		justify-content: space-between;
	}
	.download__tile {
		display: grid;
		place-items: center;
		min-inline-size: min(3rem, 100%);
		max-inline-size: 100%;
		min-block-size: 3rem;
		overflow-wrap: anywhere;
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-brand) 11%, transparent);
		color: var(--so-color-brand-strong);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		text-transform: uppercase;
	}
	:where(.download--tone-inverse) .download__tile {
		background: color-mix(in srgb, var(--so-color-on-inverse) 14%, transparent);
		color: var(--so-color-on-inverse);
	}
	.download__title {
		max-width: 27em;
		font-weight: var(--so-text-button-weight);
		overflow-wrap: anywhere;
	}
	.download__size {
		max-width: 100%;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	.download__description,
	.download__note {
		max-width: 27em;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.download--tone-inverse) .download__size,
	:where(.download--tone-inverse) .download__description,
	:where(.download--tone-inverse) .download__note {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	:where(:global(.download__row[href])) .download__title {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
	}
	@media (hover: hover) {
		:where(:global(.download__row[href]:hover)) .download__title {
			text-decoration-color: currentColor;
		}
	}

	/* The open version sits directly on the containing band's ground, even on a dark or brand band. */
	.download:where(.download--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.download--tone-default) .download__size,
	:where(.download--tone-default) .download__description,
	:where(.download--tone-default) .download__note {
		color: inherit;
	}
	:where(.download--tone-default) .download__tile {
		background: transparent;
		border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
		color: inherit;
	}
</style>
