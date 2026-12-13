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
		variant_layout = 'default',
		variant_tone = 'inverse',
		so_text,
		so_eager = false,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const asPath = $derived(variant_layout === 'path' && has(image));
	const pictured = $derived(!asPath && (items ?? []).some((item) => has(item?.image)));
</script>

<section
	class={['ways', 'so-section', `ways--tone-${variant_tone}`, pictured && 'ways--pictured', asPath && 'ways--path', so_o?.root, className]}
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
						{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance={variant_tone === 'inverse' ? 'light' : 'primary'} class={['ways__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
						{#if has(secondaryLabel)}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['ways__more', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	{#if asPath}<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 72vw, 112vw" class={['ways__path', so_o?.path]} />{/if}
	{#if has(items)}
		<ul role="list" class={['ways__list', so_o?.list]}>
			{#each items as item (item.id)}
				<li class={['ways__item', so_o?.item]}>
					{#if !asPath && has(item.image)}<SoImage image={item.image} eager={so_eager} sizes="(min-width: 768px) 25vw, 50vw" class={['ways__picture', so_o?.picture, so_oi?.[item.id]?.picture]} />{/if}
					<div class={['ways__words', so_o?.words]}>
						{#if has(item.label)}<p class={['ways__label', so_o?.label, so_oi?.[item.id]?.label]}><SoLink link={item.link} appearance="plain" class="ways__link"><span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span></SoLink></p>{/if}
						{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['ways__text', so_o?.text, so_oi?.[item.id]?.text]}>{item.text}</p>{/if}
					</div>
				</li>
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
		grid-template-rows: auto 1fr;
	}
	/* A way without a picture stands its words on the same line as the others'. */
	.ways__words:where(:only-child) {
		grid-row: 2;
		align-self: end;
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
	:where(.ways__label) :global(.ways__link) {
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
	:where(.ways__label) :global(.ways__link::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.ways__label) :global(.ways__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.ways__label) :global(.ways__link:where(:focus-visible)::after) {
		outline: 2px solid var(--ways-ring);
		outline-offset: -4px;
	}
	.ways__text {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: balance;
	}

	@media (hover: hover) {
		:where(.ways__label) :global(.ways__link:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.ways__item) :global(.ways__picture) {
			transition: transform 400ms cubic-bezier(0.2, 0, 0, 1);
		}
		/* A pair about to set off: the picture under the pointer takes a short step up the page. */
		:where(.ways__item:hover) :global(.ways__picture) {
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
			padding-block-end: 0.06em;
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

	/* The path keeps to the screen's left edge, where it comes from, and fades out where it goes. */
	.ways:where(.ways--path) {
		position: relative;
		overflow: clip;
	}
	:where(.ways--path) :global(.ways__path) {
		display: block;
		width: 112%;
		max-width: none;
		height: auto;
		margin-block-start: calc(-1 * var(--so-space-sm));
		margin-inline-start: -8%;
		mask-image: linear-gradient(to bottom, transparent, var(--so-color-text) 12%);
		pointer-events: none;
	}
	.ways__list:where(.ways--path .ways__list) {
		margin-block-start: var(--so-space-md);
		padding-inline: var(--so-container-gutter);
	}
	.ways__words:where(.ways--path .ways__words) {
		padding-inline: 0;
	}
	.ways__item:where(.ways--path .ways__item + .ways__item) {
		margin-block-start: var(--so-space-xs);
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.ways__list:where(.ways--path .ways__list) {
			grid-auto-flow: row;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@media (min-width: 1024px) {
		.ways:where(.ways--path) {
			--ways-path: min(72vw, 84rem);
			padding-block-end: 0;
		}
		.ways__inner:where(.ways--path .ways__inner) {
			position: relative;
			z-index: 1;
		}
		/* The words under the question keep to the ground the path leaves free. */
		.ways__row:where(.ways--path .ways__row) {
			flex-flow: column nowrap;
			align-items: flex-start;
			justify-content: flex-start;
			gap: var(--so-space-sm);
			width: calc(var(--ways-path) * 0.36);
			height: 0;
		}
		.ways__lead:where(.ways--path .ways__lead) {
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		.ways__actions:where(.ways--path .ways__actions) {
			gap: var(--so-space-2xs) var(--so-space-md);
		}
		:where(.ways--path) :global(.ways__path) {
			width: var(--ways-path);
			margin-block-start: calc(-1 * var(--so-space-lg));
			margin-inline-start: 0;
		}
		/* The names climb on the far side of the path, each across from its own place. */
		.ways__list:where(.ways--path .ways__list) {
			position: absolute;
			inset-block-end: 0;
			inset-inline: 0;
			display: block;
			height: calc(var(--ways-path) * 0.6667);
			max-width: none;
			margin: 0;
			padding: 0;
			pointer-events: none;
		}
		.ways__item:where(.ways--path .ways__item) {
			position: absolute;
			inset-block-start: var(--way-y);
			inset-inline: calc(var(--ways-path) * var(--way-x)) var(--so-container-gutter);
			margin: 0;
			max-width: 22rem;
			pointer-events: auto;
		}
		.ways__item:where(.ways--path .ways__item:nth-child(1)) {
			--way-x: 0.62;
			--way-y: 80%;
		}
		.ways__item:where(.ways--path .ways__item:nth-child(2)) {
			--way-x: 0.74;
			--way-y: 57%;
		}
		.ways__item:where(.ways--path .ways__item:nth-child(3)) {
			--way-x: 0.86;
			--way-y: 36%;
		}
		.ways__item:where(.ways--path .ways__item:nth-child(n + 4)) {
			--way-x: 0.98;
			--way-y: 15%;
		}
	}
</style>
