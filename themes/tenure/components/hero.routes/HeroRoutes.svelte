<script>
	/**
	 * The question a visitor is already asking, across the whole page, and under it the ways on, each shown as a thing
	 * rather than a person: pictures edge to edge on one ground, each with its destination set beneath. A picture and
	 * its words are one link. On a phone the pictures stand two across. A way without a picture keeps its words; with no
	 * pictures at all the ways are a ruled row of names.
	 *
	 * As a path, one picture holds every way: it runs from near at the left to far at the right, the question stands in
	 * the ground above it, and the names climb beside it, each across from its own place along the way and pressed
	 * there too. On a phone the names follow the picture in the same order.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Independent financial planning',
		heading = 'Where do you want to get to?',
		headingLevel = 'h1',
		lead = 'We help families and business owners plan for what comes next.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		items,
		image = null,
		pathArt = 'auto',
		showDetails = true,
		variant_layout = 'default',
		variant_tone = 'inverse',
		so_text,
		so_editing,
		so_eager = false,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const secondary = $derived(has(secondaryLabel) && (so_editing || has(secondaryLink)));
	const hasActions = $derived(primary || secondary);
	const asPath = $derived(variant_layout === 'path' && has(image));
	const ways = $derived((Array.isArray(items) ? items : []).filter((item) =>
		has(item?.label) || (showDetails && has(item?.text)) || (!asPath && has(item?.image))
	));
	const pictures = $derived(asPath ? 0 : ways.filter((item) => has(item.image)).length);
	const row = $derived(pictures > 1 && pictures === ways.length);
	const alone = $derived(pictures === 1 && ways.length === 1);
	const plates = $derived(pictures > 0 && !row && !alone);
	// The rising path fits a three-by-two cut-out. A different photograph takes a frame beside the names.
	const climb = $derived(asPath && pathArt !== 'photo' && image.width > 0 && image.width * 2 === image.height * 3);
	const present = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || asPath || ways.length);
	const sizes = $derived(plates ? '112px' : alone ? '(min-width: 768px) 33vw, 100vw'
		: `(min-width: 768px) ${Math.ceil(100 / Math.max(ways.length, 1))}vw, 50vw`);
</script>

<section
	class={[
		'ways',
		'so-section',
		`ways--tone-${variant_tone}`,
		row && 'ways--pictured',
		plates && 'ways--plates',
		alone && 'ways--one',
		asPath && 'ways--path',
		asPath && image.height > image.width && 'ways--portrait',
		asPath && (climb ? 'ways--climb' : 'ways--photo'),
		!pictures && !asPath && 'ways--plain',
		!present && 'ways--empty',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['ways__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['ways__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['ways__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(lead) || hasActions}
			<div class={['ways__row', so_o?.introRow]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['ways__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['ways__actions', so_o?.actions]}>
						{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['ways__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
						{#if secondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['ways__more', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	{#if asPath}<SoImage {image} eager={so_eager} sizes={climb ? '(min-width: 1024px) 72vw, 112vw' : '(min-width: 768px) 50vw, 100vw'} class={['ways__path', so_o?.path]} />{/if}
	{#if ways.length}
		<ul role="list" class={['ways__list', so_o?.list]}>
			{#each items ?? [] as item (item.id)}
				{#if ways.includes(item)}
					<li class={['ways__item', so_o?.item]}>
						{#if !asPath && has(item.image)}<SoImage image={item.image} eager={so_eager} {sizes} class={['ways__picture', so_o?.picture, so_oi?.[item.id]?.picture]} />{/if}
						<div class={['ways__words', so_o?.words]}>
							{#if has(item.label)}
								<p class={['ways__label', so_o?.label, so_oi?.[item.id]?.label]}>
									<SoLink link={item.link} appearance="plain" class="ways__link"><span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span></SoLink>
								</p>
							{/if}
							{#if showDetails && has(item.text)}
								<p class={['ways__text', so_o?.text, so_oi?.[item.id]?.text]}>
									{#if !has(item.label) && has(item.link)}
										<SoLink link={item.link} appearance="plain" class="ways__link"><span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span></SoLink>
									{:else}
										<span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span>
									{/if}
								</p>
							{/if}
						</div>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</section>

<style>
	.ways {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: space-between;
		padding-block: var(--so-space-lg);
		overflow-wrap: anywhere;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.ways) {
		--ways-mark: var(--so-color-brand);
		--ways-ring: var(--so-color-focus);
	}
	:where(.ways--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.ways--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.ways--tone-inverse) {
		--ways-mark: var(--so-color-accent);
		--ways-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.ways__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.ways__eyebrow {
		color: var(--ways-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.ways__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1.08;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.ways__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	.ways__lead {
		max-width: 32em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.ways__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
	}

	.ways__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		margin: var(--so-space-sm) 0 0;
		padding: 0;
		list-style: none;
	}
	/* Names alone keep to the page's edges; pictures run to the screen's. */
	.ways__list:where(:not(.ways--pictured) > .ways__list) {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
	}
	.ways__list:where(.ways--pictured .ways__list) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		row-gap: var(--so-space-md);
	}
	.ways__item {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
	}

	:where(.ways__item) :global(.ways__picture) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 8 / 7;
		object-fit: cover;
	}
	.ways__words {
		display: grid;
		align-content: start;
		row-gap: var(--so-space-2xs);
		padding-inline: var(--so-container-gutter) var(--so-space-sm);
	}
	.ways__words:where(.ways--pictured .ways__words) {
		justify-items: center;
		padding-inline: var(--so-space-sm);
		text-align: center;
	}
	.ways__label {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.15;
		text-wrap: balance;
	}
	:where(.ways__words) :global(.ways__link:where(a)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: inherit;
		text-decoration: underline;
		text-decoration-color: var(--ways-mark);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}
	/* The picture and its words are one target. */
	:where(.ways__words) :global(.ways__link:where(a)::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.ways__words) :global(.ways__link:where(a:focus-visible)) {
		outline: none;
	}
	:where(.ways__words) :global(.ways__link:where(a:focus-visible)::after) {
		outline: 2px solid var(--ways-ring);
		outline-offset: 2px;
	}
	:where(.ways--pictured .ways__words) :global(.ways__link:where(a:focus-visible)::after) {
		outline-offset: -3px;
	}
	.ways__text {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: balance;
	}

	@media (hover: hover) {
		:where(.ways__words) :global(.ways__link:where(a:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.ways__item) :global(.ways__picture) {
			transition: transform 400ms cubic-bezier(0.2, 0, 0, 1);
		}
		/* A pair about to set off: the picture under the pointer takes a short step up the page. */
		:where(.ways__item:hover:has(:global(a))) :global(.ways__picture) {
			transform: translateY(-0.5rem);
		}
	}
	@media (max-width: 559.98px) {
		:where(.ways__actions) :global(.ways__action) {
			width: 100%;
		}
		.ways__actions {
			flex: 1 1 100%;
		}
	}
	@media (min-width: 768px) {
		:where(.ways__item) :global(.ways__picture) {
			aspect-ratio: 1 / 1;
		}
		.ways__inner {
			row-gap: var(--so-space-md);
		}
		.ways__heading {
			font-size: calc(var(--so-text-display-size) * 1.36);
			padding-block-end: var(--so-space-2xs);
		}
		.ways__list {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-columns: none;
		}
		.ways__list:where(.ways--pictured .ways__list) {
			grid-template-columns: none;
		}
	}

	/* A single plate belongs beside its words. Where only some have a picture, give every route a ruled row. */
	.ways:where(.ways--empty) {
		padding-block: 0;
	}
	.ways__list:where(.ways--one .ways__list, .ways--plates .ways__list, .ways--plain .ways__list) {
		margin-block-start: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
	}
	.ways__item:where(.ways--plain .ways__item, .ways--plates .ways__item, .ways--one .ways__item) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 36%, transparent);
		padding-block: var(--so-space-md);
	}
	.ways__words:where(.ways--plain .ways__words, .ways--plates .ways__words, .ways--one .ways__words) {
		padding-inline: 0 var(--so-space-md);
	}
	.ways__item:where(.ways--plates .ways__item:has(:global(.ways__picture))) {
		grid-template-columns: min(26%, 7rem) minmax(0, 1fr);
		align-items: center;
		column-gap: var(--so-space-md);
	}
	@media (min-width: 768px) {
		.ways__item:where(.ways--one .ways__item) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			align-items: center;
			column-gap: var(--so-grid-gutter);
		}
		.ways__list:where(.ways--plates .ways__list) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-flow: row;
			column-gap: var(--so-grid-gutter);
		}
	}
	@media (max-width: 767.98px) {
		.ways__item:where(.ways--pictured .ways__item:nth-child(3):last-child) {
			grid-column: 1 / -1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
		}
	}
	/* The shared picture sits beside the names. A rising path runs to the edge and into the distance. */
	/* The section measures itself for the climb below, so it takes its placement's whole width rather than its own. */
	.ways:where(.ways--climb) {
		container: ways / inline-size;
		width: 100%;
		overflow: clip;
	}
	:where(.ways--path) :global(.ways__path) {
		display: block;
		width: 100%;
		height: auto;
		margin-block-start: var(--so-space-lg);
	}
	:where(.ways--climb) :global(.ways__path) {
		width: 112%;
		max-width: none;
		margin-block-start: calc(-1 * var(--so-space-sm));
		margin-inline-start: -8%;
		mask-image: linear-gradient(to bottom, transparent, var(--so-color-text) 12%);
		pointer-events: none;
	}
	:where(.ways--climb:dir(rtl)) :global(.ways__path) {
		transform: scaleX(-1);
	}
	.ways__list:where(.ways--path .ways__list) {
		margin-block-start: var(--so-space-md);
		padding-inline: var(--so-container-gutter);
		row-gap: var(--so-space-sm);
		grid-auto-flow: row;
	}
	.ways__words:where(.ways--path .ways__words) {
		padding-inline: 0;
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.ways__list:where(.ways--climb .ways__list) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	:where(.ways--portrait) :global(.ways__path) {
		object-position: 50% 20%;
	}
	:where(.ways--photo) :global(.ways__path) {
		max-height: 70svh;
		object-fit: cover;
	}
	@media (min-width: 768px) {
		.ways:where(.ways--photo:has(.ways__list)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			row-gap: var(--so-space-lg);
		}
		.ways__inner:where(.ways--photo .ways__inner) {
			grid-column: 1 / -1;
		}
		:where(.ways--photo:has(.ways__list)) :global(.ways__path) {
			margin-block-start: 0;
			aspect-ratio: 5 / 4;
		}
		.ways__list:where(.ways--photo .ways__list) {
			margin-block-start: 0;
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-lg);
		}
	}

	@media (min-width: 64rem) {
		.ways:where(.ways--climb) {
			--ways-path: min(72vw, 84rem);
			padding-block-end: 0;
		}
		/* Stacked under the picture, the last name keeps room for its focus ring above the section's edge. */
		.ways__list:where(.ways--climb .ways__list) {
			padding-block-end: var(--so-space-lg);
		}
		/* Climb only where the section has room for the path and the farthest name beside it, so a placement in a
		   narrow column keeps its routes stacked under the picture instead of clipping them. */
		@container ways (inline-size >= calc(min(72vw, 84rem) + 12rem)) {
			.ways__inner:where(.ways--climb .ways__inner) {
				position: relative;
				z-index: 1;
			}
			/* Overlap only as far as the path leaves clear. Long copy pushes the whole picture down. */
			.ways__row:where(.ways--climb .ways__row) {
				flex-flow: column nowrap;
				align-self: start;
				align-items: flex-start;
				justify-content: flex-start;
				gap: var(--so-space-sm);
				width: calc(var(--ways-path) * 0.36);
				margin-block-end: min(0px, calc(var(--so-space-lg) - var(--ways-path) * 0.19));
			}
			.ways__lead:where(.ways--climb .ways__lead) {
				font-size: var(--so-text-body-size);
				line-height: var(--so-text-body-line-height);
			}
			.ways__actions:where(.ways--climb .ways__actions) {
				gap: var(--so-space-2xs) var(--so-space-md);
			}
			:where(.ways--climb) :global(.ways__path) {
				grid-area: 2 / 1;
				align-self: start;
				width: var(--ways-path);
				margin-block-start: calc(-1 * var(--so-space-lg));
				margin-inline-start: 0;
				/* Keep a replacement picture clear of the words on both sides of the curve. */
				clip-path: polygon(88% 0, 100% 0, 100% 13%, 96% 22%, 86% 35%, 74% 55%, 62% 79%, 57% 100%, 0 100%, 0 65%, 20% 44%, 44% 30%, 80% 10%);
			}
			/* The four steps track the picture. Each can grow with the words in it, and carry the next with it. */
			.ways__list:where(.ways--climb .ways__list) {
				grid-area: 2 / 1;
				grid-template-columns: minmax(0, 1fr);
				grid-template-rows: repeat(3, minmax(calc(var(--ways-path) * 0.142), auto)) auto;
				align-content: start;
				align-items: start;
				max-width: none;
				margin: calc(-1 * var(--so-space-lg)) 0 0;
				padding-block: calc(var(--ways-path) * 0.1) var(--so-space-md);
				padding-inline: 0 var(--so-container-gutter);
				row-gap: 0;
				pointer-events: none;
			}
			.ways__item:where(.ways--climb .ways__item) {
				margin-inline-start: calc(var(--ways-path) * var(--way-x));
				padding-block-end: var(--so-space-sm);
				max-width: 22rem;
				pointer-events: auto;
			}
			.ways__item:where(.ways--climb .ways__item:nth-child(1)) {
				--way-x: 0.63;
				grid-row: 4;
			}
			.ways__item:where(.ways--climb .ways__item:nth-child(2)) {
				--way-x: 0.75;
				grid-row: 3;
			}
			.ways__item:where(.ways--climb .ways__item:nth-child(3)) {
				--way-x: 0.87;
				grid-row: 2;
			}
			.ways__item:where(.ways--climb .ways__item:nth-child(4)) {
				--way-x: 1;
				grid-row: 1;
			}
			@media (min-width: 96rem) {
				.ways__row:where(.ways--climb .ways__row) {
					margin-block-end: 0;
				}
			}
		}
	}
</style>
