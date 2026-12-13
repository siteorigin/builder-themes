<script>
	/**
	 * A drawing register with a short note for each file. A linked row is
	 * one target. Format and size drop below the title in narrow columns.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Downloads',
		headingLevel = 'h3',
		files,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const rows = $derived((files ?? []).some((item) => has(item.title)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	// Only a block that paints its own background starts a new colour scheme.
	const ground = $derived(variant_tone === 'default' ? 'plain' : `tone-${variant_tone}`);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div hidden={!rows && !so_editing} class={['download', `download--layout-${variant_layout}`, `download--${ground}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['download__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(files)}
		<ul role="list" class={['download__list', so_o?.list]}>
			{#each files as item (item.id)}
				{#if has(item.title) || so_editing}
					<li class="download__item">
						<SoLink link={item.file} card="div" class={['download__row', so_o?.row, so_oi?.[item.id]?.row]}>
							<div class="download__line">
								<p data-so-text={so_text?.('files.title', item.id)} class={['download__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>
								{#if has(item.format) || has(item.size)}
									<div class="download__details">
										{#if has(item.format)}<p dir="auto" data-so-text={so_text?.('files.format', item.id)} class={['download__tile', so_o?.tile, so_oi?.[item.id]?.tile]}>{item.format}</p>{/if}
										{#if has(item.size)}<p dir="auto" data-so-text={so_text?.('files.size', item.id)} class={['download__size', so_o?.size, so_oi?.[item.id]?.size]}>{item.size}</p>{/if}
									</div>
								{/if}
							</div>
							{#if has(item.description)}<p data-so-text={so_text?.('files.description', item.id)} class={['download__description', so_o?.description, so_oi?.[item.id]?.description]}>{@render prose(item.description)}</p>{/if}
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</div>

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.download:where(:not([hidden])) {
		display: flex;
	}
	.download {
		overflow-wrap: anywhere;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		--download-line: color-mix(in srgb, currentColor 14%, transparent);
		--download-rule: currentColor;
	}
	.download:where(.download--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.download:where(.download--tone-inverse) {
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
		min-width: 0;
		border-block-end: 1px solid var(--download-line);
	}
	:where(.download--layout-grid) .download__list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		column-gap: var(--so-space-lg);
		border-block-start: 0;
	}
	:where(.download--layout-grid) .download__item {
		border-block-start: 1px solid var(--download-rule);
		border-block-end: 0;
	}
	:where(.download__item) :global(.download__row) {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xs);
		min-height: max(44px, 100%);
		padding-block: var(--so-space-md);
		color: inherit;
		outline-color: currentColor;
		text-decoration: none;
	}
	.download__line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-md);
	}
	.download__details {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-md);
		max-width: 100%;
	}
	.download__title {
		flex: 1 1 14rem;
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.download__tile,
	.download__size {
		max-width: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		opacity: 0.78;
	}
	.download__description {
		max-width: 38em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.78;
	}
	/* Keep the link apparent to touch users and leave an unlinked file plain. */
	:where(.download__item :global(a)) .download__title {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
		transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.download__item :global(a:hover)) .download__title {
			text-decoration-color: currentColor;
			text-decoration-thickness: max(2px, 0.125em);
		}
	}
</style>
