<script>
	/**
	 * Each volume keeps its full cover. While the art is still at the printer, its
	 * number, title and note make a cover in type. The same text can run below
	 * the picture in a catalogue. Only a named volume can be a link.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A year of the quarterly',
		headingLevel = 'h2',
		lead = '',
		columns = 4,
		items,
		variant_tone = 'default',
		variant_layout = 'covers',
		variant_format = 'issue',
		so_eager = false,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const words = (item) => has(item.number) || has(item.title) || has(item.note);
	const visible = (item) => has(item.cover) || words(item);
	const name = (item) => [item.number, item.title, item.note].filter(has).join(' · ');
	const count = $derived(items?.filter(visible).length ?? 0);
	const across = $derived(Math.min(columns, count));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if so_editing || intro || count}
	<section
		class={['shelf', 'so-section', `shelf--tone-${variant_tone}`, `shelf--format-${variant_format}`, `shelf--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shelf__measure', so_o?.measure]}>
			{#if intro}
				<div class={['shelf__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['shelf__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shelf__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shelf__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if count}
				<ul role="list" data-across={across} class={['shelf__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if visible(item)}
							{@const plate = has(item.cover)}
							{@const caption = !plate || variant_layout === 'catalogue'}
							{@const named = words(item) || (!item.cover?.decorative && has(item.cover?.alt))}
							<li class={['shelf__volume', so_o?.volume, so_oi?.[item.id]?.volume]}>
								<SoLink card="div" class="shelf__book" link={named ? item.link : null}>
									{#if plate}
										<SoImage image={item.cover} fallbackAlt={caption ? '' : name(item)} eager={so_eager} sizes="auto, (min-width: 768px) 33vw, 50vw" class={['shelf__cover', so_o?.cover, so_oi?.[item.id]?.cover]} />
									{/if}
									{#if words(item)}
										<div hidden={!caption} class={['shelf__words', !plate && 'shelf__words--jacket', so_o?.words, so_oi?.[item.id]?.words]}>
											{#if has(item.number)}<p data-so-text={so_text?.('items.number', item.id)} class={['shelf__number', so_o?.number, so_oi?.[item.id]?.number]}>{item.number}</p>{/if}
											{#if has(item.title)}<p data-so-text={so_text?.('items.title', item.id)} class={['shelf__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>{/if}
											{#if has(item.note)}<p data-so-text={so_text?.('items.note', item.id)} class={['shelf__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>{/if}
										</div>
									{/if}
								</SoLink>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	.shelf {
		--shelf-ratio: 4 / 5;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.shelf:where(.shelf--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.shelf:where(.shelf--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.shelf:where(.shelf--format-book) {
		--shelf-ratio: 2 / 3;
	}
	.shelf:where(.shelf--format-square) {
		--shelf-ratio: 1;
	}
	.shelf__measure {
		container: shelf / inline-size;
		width: 100%;
		margin-inline: auto;
	}
	.shelf__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	.shelf__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.shelf--tone-inverse) .shelf__eyebrow {
		color: var(--so-color-accent);
	}
	.shelf__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.shelf__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.shelf__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: var(--so-container-reading);
		font-style: italic;
		text-wrap: pretty;
	}

	/* Fit the width available to the shelf, with at least room for a narrow
	   paperback. A single cover never grows to the width of the page. */
	.shelf__list {
		--shelf-spacing: 100;
		--shelf-across: 1;
		--shelf-gap: calc(var(--so-space-md) * var(--shelf-spacing) / 100);
		display: grid;
		grid-template-columns: repeat(var(--shelf-across), minmax(0, 1fr));
		gap: var(--shelf-gap);
		align-items: start;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.shelf__list:where(.shelf--layout-catalogue *) {
		row-gap: var(--so-space-xl);
	}
	@container shelf (width < 35rem) {
		.shelf__list {
			--shelf-gap: calc(var(--so-space-sm) * var(--shelf-spacing) / 100);
		}
	}
	.shelf__list:where(.shelf__intro + *) {
		margin-block-start: var(--so-space-xl);
	}
	@container shelf (min-width: 18rem) {
		.shelf__list:where(:not([data-across='1'])) {
			--shelf-across: 2;
		}
	}
	@container shelf (min-width: 34rem) {
		.shelf__list:where([data-across='3'], [data-across='5'], [data-across='6']) {
			--shelf-across: 3;
		}
	}
	@container shelf (min-width: 38rem) {
		.shelf__list:where([data-across='4']) {
			--shelf-across: 4;
		}
	}
	@container shelf (min-width: 56rem) {
		.shelf__list:where([data-across='5']) {
			--shelf-across: 5;
		}
	}
	@container shelf (min-width: 65rem) {
		.shelf__list:where([data-across='6']) {
			--shelf-across: 6;
		}
	}
	.shelf__volume {
		container: volume / inline-size;
		min-inline-size: 0;
		max-inline-size: 30rem;
	}
	.shelf__list:where([data-across='1']) {
		max-inline-size: 24rem;
	}
	.shelf__list:where([data-across='2']) {
		max-inline-size: calc(60rem + var(--shelf-gap));
	}
	:where(.shelf__volume) :global(.shelf__book) {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	:where(.shelf__volume) :global(.shelf__cover) {
		display: block;
		width: 100%;
		aspect-ratio: var(--shelf-ratio);
		object-fit: contain;
		object-position: center bottom;
	}
	/* The jacket can grow taller than the other volumes. No title is cropped. */
	.shelf__words:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
	}
	.shelf__words:where(.shelf__words--jacket) {
		width: 100%;
		min-block-size: calc(100cqi / (var(--shelf-ratio)));
		justify-content: end;
		border: 1px solid currentColor;
		padding: var(--so-space-sm);
	}
	.shelf__number {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.shelf__number:where(.shelf__words--jacket *) {
		margin-block-end: auto;
	}
	.shelf__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	:where(:global(a.shelf__book)) .shelf__title {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.15em;
	}
	.shelf__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		white-space: pre-line;
		text-wrap: pretty;
	}
	@container volume (min-width: 15rem) {
		.shelf__words:where(.shelf__words--jacket) {
			padding: var(--so-space-lg);
		}
		.shelf__title:where(.shelf__words--jacket *) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
	}
	/* Links to an issue are a single target, even if both cover and caption show. */
	:where(.shelf__volume) :global(a.shelf__book:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.shelf__volume) :global(a.shelf__book:where(:hover:not(:focus-visible))) {
			outline: 1px solid currentColor;
			outline-offset: 3px;
		}
	}
	@media print {
		.shelf__volume {
			break-inside: avoid;
		}
	}
</style>
