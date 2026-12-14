<script>
	/**
	 * Split hero, Cruet's masthead: the opening of a page as a printed menu's front. The copy (eyebrow, heading,
	 * supporting text and up to two actions) sits straight on the paper beside a picture on a thin paper mat (Image
	 * first puts the picture at the start). The copy takes the share of twelve site-grid columns its split sets, from
	 * desktop up; below that the copy comes first and the picture follows.
	 *
	 * - The `masthead` layout sets the heading at display size, stacked beside a picture that fills the other side of the
	 *   opening to its full height. The other layouts set it a size down over the double rule, beside a 3:2 picture.
	 * - The `banquet` layout lays the picture across the whole opening, a table seen from above with food round its edges,
	 *   and sets the words on paper or on the bare cloth in the middle of it. A phone is the other way up, so it can have a picture of
	 *   its own, as tall as the table seems from there: the words keep to its bare middle and the links follow on linen.
	 * - The `tablecloth` layout sets the words on the bare part of one wide picture, such as a table seen from above: the
	 *   picture runs to the window's edge at the end and fades into the page's ground under the words, so they always
	 *   stand on the ground's own colour whatever the picture is.
	 * - The `menu` layout is a printed menu laid open beside the dish: the picture runs large to the window's edge, and
	 *   the words are a page of their own inside a keyline, centred over the double rule, with the dish's price set as
	 *   large as a heading at the end of its dotted line.
	 * - The `forkful` layout brings a fork in from the window's end edge with the dish wound round it, and sets the heading
	 *   in the clear space under its handle, the dish and its price on the line below. Its picture is a cut-out three times as
	 *   wide as tall, the food in its first third and nothing under the handle. Other pictures sit above the dish.
	 * - With a dish, the one in the picture is set between the heading and the text as the menu sets it: its name, a
	 *   dotted leader and its price, the supporting text reading as its description.
	 * - With facts (the hours, the address, a phone number) every layout closes on the service strip: one ruled band
	 *   across the page with the facts in a line and the actions at its end. On a phone the action opens the strip.
	 * - With no picture there is no picture side: the heading runs across the page over the double rule, then the
	 *   supporting text at the start and the actions and service note at the end.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Dinner, Tuesday to Sunday',
		heading = 'Seasonal plates from an open kitchen',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A short menu that follows the market, a long table by the window and a kitchen you can watch. Walk in, or hold a table for the evening.',
		dishName = '',
		dishPrice = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		links = [],
		facts = [],
		actionPosition = 'strip',
		image = { src: null, alt: '' },
		forkPicture = 'auto',
		banquetBackdrop = 'paper',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		phoneImage = { assetId: null, alt: '' },
		so_oi,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	/** The laid table has a picture of its own for a phone. */
	const tall = $derived(variant_layout === 'banquet' && pictured && has(phoneImage));
	const backed = $derived(variant_layout === 'banquet' && pictured && banquetBackdrop === 'paper');
	const separateLinks = $derived(tall && !backed);
	/** Only the 3:1 artwork has space under the handle. Keep ordinary replacements clear of the words. */
	const cutout = $derived(variant_layout === 'forkful' && pictured && forkPicture === 'auto'
		&& image.height > 0 && Math.abs(image.width / image.height - 3) < 0.02);
	/** The practical links, each shown only with both its words and its destination. */
	const menuLinks = $derived(variant_layout === 'serving' || variant_layout === 'tablecloth');
	const serviceLinks = $derived((Array.isArray(links) ? links : []).filter((item) => has(item?.linkLabel) && has(item?.link)));
	const headed = $derived(has(eyebrow) || has(heading) || has(dishName));
	const actioned = $derived((has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
	/** With facts, the opening closes on the service strip, which can carry the actions too. */
	const stripped = $derived((facts ?? []).some((item) => has(item.text)));
	const onStrip = $derived(stripped && actionPosition === 'strip');
	const inCopy = $derived(actioned && !onStrip);
	/** A price in words rather than figures, or a long one, needs a line of its own on a phone. */
	const price = $derived(String(dishPrice ?? '').trim());
	const wordedPrice = $derived(price.length > 8 || !/\p{N}/u.test(price) || /\p{L}.*\s/u.test(price));
	const worded = $derived(headed || has(lead) || inCopy || has(note) || has(serviceLinks));
	/** Without a picture, just the short offer and its menu links can sit side by side. */
	const paired = $derived(menuLinks && !pictured && has(heading) && has(lead) && !has(eyebrow) && !has(dishName)
		&& (has(note) || has(serviceLinks)));
	/** The picture comes before the copy: beside it at the start, above it on a phone. */
	const pictureFirst = $derived(['media-start', 'serving', 'tablecloth', 'banquet', 'menu', 'forkful'].includes(variant_layout));
	/** The letters in the heading's longest word, so the menu page can set it whole inside its frame. A script written
	 *  without spaces breaks anywhere, so the count stops at 18. */
	const longest = $derived(Math.min(18, Math.max(10, ...String(heading ?? '').split(/[\s-]+/).map((word) => word.length))));
</script>

{#snippet buttons()}
	<div class={['hero__actions', so_o?.actions]}>
		{#if has(primaryLabel) && has(primaryLink)}
			<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
		{/if}
		{#if has(secondaryLabel) && has(secondaryLink)}
			<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
		{/if}
	</div>
{/snippet}

{#snippet picture()}
	{#if pictured}
		<figure class={['hero__figure', so_o?.figure]}>
			<!-- Only one of the two is ever seen, and the other asks for its smallest file. -->
			{#if tall}<SoImage image={phoneImage} eager={so_eager} sizes="(min-width: 640px) 1px, 100vw" class={['hero__media', 'hero__media--phone', so_o?.phoneMedia]} />{/if}
			<SoImage {image} eager={so_eager} sizes={tall ? '(max-width: 639px) 1px, max(100vw, 178vh)' : variant_layout === 'banquet' ? 'max(100vw, 178vh)' : cutout ? '(max-width: 767.98px) 225vw, 100vw' : '100vw'} frame={so_px?.media} class={['hero__media', so_o?.media]} />
		</figure>
	{/if}
{/snippet}

{#snippet linkList()}
	<ul class={['hero__links', so_o?.links]} role="list">
		{#each links as item (item.id)}
			{#if has(item.linkLabel) && has(item.link)}
				<li>
					<SoLink data-so-text={so_text?.('links.linkLabel', item.id)} link={item.link} appearance="text"
						class={['hero__link', so_o?.serviceLink]}>
						{item.linkLabel}{#if menuLinks}<span aria-hidden="true" class="hero__chevron so-link__icon"></span>{/if}
					</SoLink>
				</li>
			{/if}
		{/each}
	</ul>
{/snippet}

{#snippet service()}
	{#if has(note) || has(serviceLinks)}
		<div class="hero__service">
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			{#if has(serviceLinks)}
				{@render linkList()}
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet head()}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element
			this={headingLevel}
			data-so-text={so_text?.('heading')}
			data-appear={headingEntrance === 'words' ? 'words' : undefined}
			class={['hero__heading', so_o?.heading]}
		>{heading}</svelte:element>
	{/if}
{/snippet}

<section
	hidden={!worded && !pictured && !stripped && !so_editing}
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		pictured ? 'hero--picture' : 'hero--bare',
		tall && 'hero--tall',
		backed && 'hero--backed',
		cutout && 'hero--cutout',
		paired && 'hero--paired',
		!pictured && !has(lead) && 'hero--bare-unled',
		!worded && 'hero--unworded',
		stripped && 'hero--stripped', (stripped || variant_tone === 'default') && 'hero--spacing-none',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--hero-figures={variant_layout === 'menu' && !wordedPrice ? Math.max(3, price.length) : undefined}
	style:--hero-word={variant_layout === 'menu' ? longest : undefined}
>
	<div class={['hero__container', so_o?.container]}>
		{#if pictureFirst}{@render picture()}{/if}
		{#if worded}
			<div class={['hero__content', so_o?.content]}>
				{@render head()}
				{#if has(dishName)}
					<p class={['hero__dish', has(dishPrice) && 'hero__dish--priced', wordedPrice && 'hero__dish--worded', so_o?.dish]}>
						<span data-so-text={so_text?.('dishName')} class="hero__dish-name">{dishName}</span>
						{#if has(dishPrice)}<bdi data-so-text={so_text?.('dishPrice')} class="hero__dish-price">{dishPrice}</bdi>{/if}
					</p>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if inCopy}{@render buttons()}{/if}
				{#if !separateLinks}{@render service()}{/if}
			</div>
		{/if}
		{#if separateLinks}{@render service()}{/if}
		{#if !pictureFirst}{@render picture()}{/if}
	</div>
	{#if stripped}
		<div class="hero__strip">
			<div class={['hero__strip-inner', so_o?.strip]}>
				<ul class="hero__facts" role="list">
					{#each facts as item (item.id)}
						{#if has(item.text)}
							<li class={['hero__fact', so_o?.fact, so_oi?.[item.id]?.fact]}>
								{#if has(item.label)}
									<p data-so-text={so_text?.('facts.label', item.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[item.id]?.factLabel]}>{item.label}</p>
								{/if}
								<p class={['hero__fact-text', so_o?.factText, so_oi?.[item.id]?.factText]}>
									<SoLink link={item.link} appearance="plain" class="hero__fact-link"><bdi dir={/^[+()\p{Nd} .:–-]+$/u.test(item.text) ? 'ltr' : 'auto'} data-so-text={so_text?.('facts.text', item.id)}>{item.text}</bdi></SoLink>
								</p>
							</li>
						{/if}
					{/each}
				</ul>
				{#if onStrip && actioned}{@render buttons()}{/if}
			</div>
		</div>
	{/if}
</section>

<style>
	/*
	 * Each tone paints its ground and the paper values the card and the mat read: on the light tones
	 * the card and mat are the paper-white panel colour, on the dark tone they are the ground tinted by its own text.
	 */
	:where(.hero--tone-default) {
		--hero-card: var(--so-color-surface);
		--hero-edge: color-mix(in srgb, currentColor 34%, transparent);
		--hero-ink: var(--so-color-on-opening, var(--so-color-text));
		--hero-quiet: var(--so-color-opening-muted, var(--so-color-muted));
		--hero-label: var(--so-color-opening-accent, var(--so-color-brand));
		--so-surface-ink: var(--so-color-opening-accent, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-opening-accent, var(--so-color-on-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-opening, var(--so-color-background)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		background-color: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.hero--tone-muted) {
		--hero-card: var(--so-color-surface);
		--hero-edge: var(--so-color-border);
		--hero-ink: var(--so-color-text);
		--hero-quiet: var(--so-color-muted);
		--hero-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		--hero-card: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--hero-ink: var(--so-color-on-inverse);
		--hero-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--hero-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.hero {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/*
	 * The Container's split: how many of twelve columns the copy takes beside the picture, from desktop up. Stacked
	 * below that, the copy first.
	 */
	.hero__container {
		--hero-split: 5;
		--hero-table-edge: 20;
		display: grid;
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The copy, straight on the paper: no card, so the page reads as one masthead, not two boxes. */
	.hero__content {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}

	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--hero-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	.hero__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	/* In one column (below desktop) a masthead's heading runs the column, so its rule meets the picture's edge. */
	@media (max-width: 1023.98px) {
		:where(.hero--bare) .hero__heading {
			max-width: none;
			text-wrap: balance;
		}
	}
	/* The masthead rule under the heading: a heavy ink line over a hairline, the heading's width. */
	.hero__heading::after {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-start: var(--so-space-md);
		border-block-start: 2px solid var(--hero-ink);
		border-block-end: 1px solid var(--hero-edge);
	}

	/* The service note: one practical line (hours, address) under the actions, on a dotted hairline, in small type,
	   and under it an optional line of practical links, each a 44 px target. */
	.hero__service {
		align-self: stretch;
		max-width: 34em;
		margin: var(--so-space-lg) 0 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 38%, transparent);
	}
	.hero__links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
		margin: var(--so-space-2xs) 0 0;
		padding: 0;
		list-style: none;
	}
	:where(.hero__links) :global(.hero__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
	.hero__note {
		margin: 0;
		color: var(--hero-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: pretty;
	}

	.hero__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--hero-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: balance;
	}

	.hero__actions {
		min-inline-size: 0;
		max-inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-lg);
		align-self: stretch;
	}
	/* On a phone the actions stack full width, as Cruet's other heroes set them, so a long label never leaves a
	   ragged pair. */
	@media (max-width: 767.98px) {
		.hero__actions {
			flex-direction: column;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
	}

	/* The picture on its mat: a paper margin, a hairline, and a second hairline inside the picture's own edge. */
	/* How much of the opening's width the tablecloth picture reaches across, in hundredths. */
	.hero__figure {
		--hero-photo-reach: 72;
		overflow: hidden;
		display: flex;
		align-self: stretch;
		justify-self: stretch;
		min-width: 0;
		aspect-ratio: 3 / 2;
		padding: var(--so-space-mat, var(--so-space-xs));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--hero-edge);
		border-radius: var(--so-radius-md);
		background: var(--hero-card);
	}
	/* The runtime image is its own element, reached from the figure at one class of weight. */
	:where(.hero__figure) :global(.hero__media) {
		flex: 1 1 auto;
		width: 100%;
		min-width: 0;
		height: 100%;
		aspect-ratio: inherit;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		outline: min(1px, var(--so-space-mat, 1px)) solid color-mix(in srgb, var(--hero-ink) 16%, transparent);
		outline-offset: -1px;
	}

	/* Below desktop the copy comes first and the picture follows it, a step further down. */
	:where(.hero--picture) .hero__figure {
		margin-block-start: var(--so-space-md);
	}
	@media (min-width: 1024px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: stretch;
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			align-self: center;
			padding-inline-end: var(--so-space-lg);
		}
		:where(.hero--picture) .hero__figure {
			margin-block-start: 0;
		}
		.hero__figure {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
			padding-inline: var(--so-space-lg) 0;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		/*
		 * No picture: the masthead across the whole width. The heading is set at display size over the double rule, which
		 * runs the full measure; the supporting text takes the start columns and the actions and service note the end.
		 */
		:where(.hero--bare) .hero__content,
		:where(.hero--bare.hero--layout-media-start) .hero__content {
			--hero-bare-line: calc(round(var(--hero-columns) * 7 / 12, 1) + 1);
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
			align-self: auto;
			padding-inline: 0;
		}
		:where(.hero--bare) :is(.hero__eyebrow, .hero__heading) {
			grid-column: 1 / -1;
		}
		:where(.hero--bare) .hero__heading {
			max-width: none;
			font-family: var(--so-text-display-family);
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
			text-wrap: balance;
		}
		:where(.hero--bare) .hero__heading::after {
			margin-block-start: var(--so-space-lg);
		}
		:where(.hero--bare) .hero__lead {
			grid-column: 1 / var(--hero-bare-line);
			grid-row: span 2;
			margin-block-start: var(--so-space-lg);
		}
		:where(.hero--bare) :is(.hero__actions, .hero__service) {
			grid-column: var(--hero-bare-line) / -1;
		}
		/* With no supporting text, the actions and note stay at the start rather than across an empty column. */
		:where(.hero--bare-unled) :is(.hero__actions, .hero__service) {
			grid-column: 1 / var(--hero-bare-line);
		}
		:where(.hero--bare) .hero__actions {
			margin-block-start: var(--so-space-lg);
		}
	}

	/* The dish in the picture, set as the menu sets it. */
	.hero__dish {
		display: flex;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		align-self: stretch;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	.hero__dish-name {
		min-inline-size: 0;
	}
	/* With no picture the dish and its description keep to the start columns, under the heading's rule. */
	@media (min-width: 1024px) {
		.hero__dish:where(.hero--bare *) {
			grid-column: 1 / var(--hero-bare-line);
		}
	}
	.hero__dish--priced::before {
		content: '';
		order: 1;
		flex: 1 1 1.5em;
		border-block-end: 2px dotted color-mix(in srgb, currentColor 50%, transparent);
	}
	.hero__dish-price {
		min-inline-size: 0;
		order: 2;
		flex: none;
		white-space: nowrap;
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* A price in words ("Market price, ask your server") wraps at the end of the line, and goes under the dish on a phone. */
	.hero__dish--worded :where(.hero__dish-price) {
		flex: 0 1 auto;
		max-inline-size: 45%;
		white-space: normal;
		text-align: end;
	}
	@media (max-width: 767.98px) {
		.hero__dish--worded {
			display: block;
		}
		.hero__dish--worded::before {
			content: none;
		}
		.hero__dish--worded :where(.hero__dish-price) {
			display: block;
			max-inline-size: none;
			text-align: start;
		}
		.hero__dish {
			margin-block-start: var(--so-space-sm);
			font-size: var(--so-text-menu-item-size, var(--so-text-lead-size));
		}
		.hero__dish--priced::before {
			flex-basis: 0.75em;
		}
	}
	:where(.hero__dish) + .hero__lead {
		margin-block-start: var(--so-space-2xs);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/*
	 * The service strip: the hours, the address and the page's actions as one ruled line that closes the opening. A band
	 * in the theme's service colour (the brand colour on a theme without one), hung from the double rule drawn in its
	 * own ink. Its buttons, links and focus rings take the colours of the band they sit on.
	 */
	.hero__strip {
		--strip-ink: var(--so-color-on-service, var(--so-color-on-brand));
		--strip-ground: var(--so-color-service, var(--so-color-brand));
		--so-surface-ink: var(--so-color-service-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-service-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--strip-ground));
		--so-surface-ink-secondary: var(--strip-ink);
		--so-surface-ink-secondary-edge: color-mix(in srgb, var(--strip-ink) 62%, transparent);
		background-color: var(--strip-ground);
		color: var(--strip-ink);
	}
	.hero__strip::before {
		content: '';
		display: block;
		block-size: 6px;
		border-block-start: 2px solid var(--strip-ground);
		border-block-end: 1px solid color-mix(in srgb, var(--strip-ink) 55%, transparent);
	}
	.hero__strip-inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding: var(--so-space-lg) var(--so-container-gutter);
	}
	.hero__facts {
		list-style: none;
		padding: 0;
		min-inline-size: 0;
		max-inline-size: 100%;
		display: grid;
		gap: var(--so-space-md);
		margin: 0;
	}
	.hero__fact {
		overflow-wrap: anywhere;
		min-inline-size: 0;
	}
	.hero__fact-label {
		margin: 0;
		margin-block-end: var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.hero__fact-text {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-lead-size);
		line-height: 1.25;
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		font-variant-numeric: lining-nums;
		white-space: pre-line;
	}
	:where(.hero__fact-text) :global(.hero__fact-link:where(a)) {
		display: inline-block;
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-sm) * -1);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
	}
	@media (hover: hover) {
		:where(.hero__fact-text) :global(.hero__fact-link:where(a:hover)) {
			text-decoration-color: currentColor;
		}
	}
	:where(.hero__strip) .hero__actions {
		margin-block-start: 0;
	}
	@media (max-width: 767.98px) {
		/* On a phone the action opens the strip, the facts ruled off one under another beneath it. */
		:where(.hero__strip) .hero__actions {
			order: -1;
			flex-flow: row wrap;
			gap: var(--so-space-xs);
		}
		:where(.hero__strip .hero__actions) :global(.hero__action) {
			flex: 1 1 auto;
			inline-size: auto;
		}
		:where(.hero__strip) .hero__facts {
			gap: 0;
		}
		:where(.hero__strip) .hero__strip-inner {
			reading-flow: flex-visual;
			gap: var(--so-space-md);
		}
		.hero__fact {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: center;
			column-gap: var(--so-space-md);
			min-block-size: 44px;
			border-block-start: 1px dotted color-mix(in srgb, currentColor 55%, transparent);
		}
		:where(.hero__fact) .hero__fact-text:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.hero__fact) .hero__fact-label {
			margin-block-end: 0;
		}
		/* Each linked fact is a row of its own height, so no two targets meet. */
		:where(.hero__fact-text) :global(.hero__fact-link:where(a)) {
			display: flex;
			align-items: center;
			min-block-size: 44px;
			padding-block: var(--so-space-2xs);
			margin-block: 0;
		}
	}
	@media (min-width: 768px) {
		.hero__facts {
			flex: 0 1 auto;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, auto);
			justify-content: start;
			gap: 0;
		}
		.hero__fact {
			padding-inline: var(--so-space-lg);
			border-inline-start: 1px dotted color-mix(in srgb, currentColor 55%, transparent);
		}
		.hero__fact:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.hero__strip) .hero__actions {
			align-items: center;
		}
		.hero__strip-inner {
			flex-flow: row wrap;
			align-items: center;
			justify-content: space-between;
			padding-block: var(--so-space-md) calc(var(--so-space-md) + var(--so-space-2xs));
		}
	}

	/*
	 * The masthead layout: the heading at the display size, stacked large beside a picture that takes the other half of
	 * the opening and the whole of its height, so the first screen is the name of the dish, the dish, and (with facts)
	 * the strip under them. The heading's size gives way to its own column, so a long word never breaks in two.
	 */
	:where(.hero--layout-masthead.hero--picture) .hero__content {
		container-type: inline-size;
		align-items: stretch;
	}
	:where(.hero--layout-masthead.hero--picture) .hero__heading {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 16.5cqi);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.hero--layout-masthead.hero--picture) .hero__heading::after {
		content: none;
	}
	.hero:where(.hero--layout-masthead.hero--picture) {
		padding-block-start: clamp(var(--so-space-lg), 2.6vw, var(--so-space-xl));
	}
	@media (max-width: 767.98px) {
		:where(.hero--layout-masthead.hero--picture) .hero__container {
			row-gap: var(--so-space-md);
		}
		:where(.hero--layout-masthead.hero--picture) .hero__figure {
			aspect-ratio: 8 / 5;
			margin-block-start: 0;
		}
		.hero__strip-inner {
			padding-block-start: var(--so-space-md);
		}
	}
	.hero:where(.hero--stripped) {
		padding-block-end: 0;
	}
	:where(.hero--stripped) .hero__container {
		padding-block-end: var(--so-space-xl);
	}
	@media (max-width: 767.98px) {
		:where(.hero--stripped.hero--layout-masthead) .hero__container {
			padding-block-end: var(--so-space-md);
		}
	}
	@media (min-width: 1024px) {
		:where(.hero--layout-masthead.hero--picture) .hero__container {
			min-block-size: clamp(30rem, 100svh - 12.7rem, 37.3rem);
		}
		:where(.hero--layout-masthead.hero--picture) .hero__content {
			padding-inline-end: var(--so-space-md);
		}
		:where(.hero--layout-masthead.hero--picture) .hero__figure {
			aspect-ratio: auto;
		}
		:where(.hero--layout-masthead.hero--picture.hero--stripped) .hero__container {
			padding-block-end: var(--so-space-xl);
		}
	}

	/*
	 * The serving layout: the picture fills the start of the opening from the header down and runs on to the window's
	 * edge; beside it the heading at the display size and, under the actions, the links as lines of a menu, each in the
	 * menu's own type on a dotted rule, so the way into the menus is as plain to see as the request.
	 */
	.hero:where(.hero--layout-serving.hero--picture) {
		padding-block-start: 0;
		overflow-x: clip;
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__content {
		container-type: inline-size;
		align-items: stretch;
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__heading {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 15cqi);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__heading::after {
		content: none;
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__lead {
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__service {
		max-width: none;
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__links {
		display: grid;
		gap: 0;
		margin-block-start: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
	}
	:where(.hero--layout-serving, .hero--layout-tablecloth) .hero__links > :where(li) {
		border-block-end: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
	}
	:where(:is(.hero--layout-serving, .hero--layout-tablecloth) .hero__links) :global(.hero__link) {
		display: flex;
		inline-size: 100%;
		min-block-size: 52px;
		text-align: start;
		padding: var(--so-space-2xs) 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		color: inherit;
		text-decoration: none;
	}
	/* The arrow at the line's end, where a menu has its price. */
	.hero__chevron {
		flex: none;
		inline-size: 0.45em;
		block-size: 0.45em;
		margin-inline: auto var(--so-space-2xs);
		border-block-start: 2px solid var(--hero-label);
		border-inline-end: 2px solid var(--hero-label);
		rotate: 45deg;
	}
	.hero__chevron:where(:dir(rtl)) {
		rotate: -45deg;
	}
	@media (hover: hover) {
		:where(:is(.hero--layout-serving, .hero--layout-tablecloth) .hero__links) :global(.hero__link:where(:hover)) {
			color: var(--hero-label);
		}
	}
	:where(.hero--layout-serving) .hero__figure {
		margin: 0 calc(var(--so-container-gutter) * -1);
		padding: 0;
		border: 0;
		border-radius: 0;
		aspect-ratio: 5 / 4;
	}
	:where(.hero--layout-serving .hero__figure) :global(.hero__media) {
		border-radius: 0;
		outline: 0;
	}
	.hero:where(.hero--layout-serving) {
		padding-block-end: var(--so-space-xl);
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--layout-serving) {
			padding-block-end: 0;
		}
		:where(.hero--layout-serving.hero--picture) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
			min-block-size: clamp(34rem, 100svh - 5.6rem, 44rem);
		}
		:where(.hero--layout-serving) .hero__content {
			padding-block: var(--so-space-2xl);
		}
		:where(.hero--layout-serving.hero--picture) .hero__content {
			grid-column: var(--hero-line) / -1;
			padding-inline: var(--so-space-xl) 0;
		}
		:where(.hero--layout-serving) .hero__figure {
			position: relative;
			grid-column: 1 / var(--hero-line);
			aspect-ratio: auto;
			margin: 0;
			margin-inline-start: calc((100vw - min(100vw, var(--so-container-content) + 2 * var(--so-container-gutter))) / -2 - var(--so-container-gutter));
		}
		/* It takes the height the words give the row, and none of its own. */
		:where(.hero--layout-serving .hero__figure) :global(.hero__media) {
			block-size: 0;
			min-block-size: 100%;
		}
	}
	/*
	 * The tablecloth layout: one wide picture, its bare part under the words. It runs from the header down and on to the
	 * window's edge, and its inner side fades into the ground, so the heading, the action and the links are read on plain
	 * colour and what is on the table reaches across towards them. It stands on the page's own ground, not the opening's.
	 */
	:where(.hero--layout-tablecloth.hero--tone-default) {
		--hero-ink: var(--so-color-text);
		--hero-quiet: var(--so-color-muted);
		--hero-label: var(--so-color-brand);
		--hero-edge: var(--so-color-border);
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-text: var(--so-color-on-brand);
		--so-surface-ink-hover: var(--so-color-brand-strong);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--layout-tablecloth.hero--picture) {
		position: relative;
		padding-block: 0 var(--so-space-xl);
		overflow-x: clip;
	}
	:where(.hero--layout-tablecloth) .hero__figure {
		margin: 0 calc(var(--so-container-gutter) * -1);
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		aspect-ratio: 6 / 5;
	}
	:where(.hero--layout-tablecloth .hero__figure) :global(.hero__media) {
		border-radius: 0;
		outline: 0;
		object-position: 86% 50%;
		mask-image: linear-gradient(to bottom, currentColor 78%, transparent);
	}
	/* On a phone the words start on the cloth the picture fades into. */
	:where(.hero--layout-tablecloth.hero--picture) .hero__container {
		row-gap: 0;
	}
	:where(.hero--layout-tablecloth) .hero__content {
		position: relative;
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--layout-tablecloth.hero--picture) {
			padding-block: 0;
		}
		:where(.hero--layout-tablecloth.hero--picture) .hero__container {
			min-block-size: clamp(34rem, 100svh - 5.6rem, 46rem);
		}
		:where(.hero--layout-tablecloth.hero--picture) .hero__content {
			padding-block: var(--so-space-2xl);
			/* Leave a little space between the words and the fade. */
			padding-inline-end: var(--so-space-2xl);
		}
		:where(.hero--layout-tablecloth.hero--picture) .hero__figure {
			position: absolute;
			inset-block: 0;
			inset-inline-end: 0;
			inline-size: calc(1% * var(--hero-photo-reach));
			margin: 0;
			aspect-ratio: auto;
		}
		:where(.hero--layout-tablecloth .hero__figure) :global(.hero__media) {
			/* Let a wide text column push the fade out to its own edge, including with a narrow site grid. */
			--copy-edge: calc((var(--hero-span) / var(--hero-columns) - 0.5) * min(100vw, var(--so-container-content)));
			--fade: max(17%, 100% - 50vw + var(--copy-edge) - var(--so-space-lg));
			object-position: 100% 50%;
			mask-image: linear-gradient(to right, transparent var(--fade), currentColor calc(var(--fade) + 19%));
		}
		:where(.hero--layout-tablecloth .hero__figure) :global(.hero__media:where(:dir(rtl))) {
			/* The picture is not mirrored, so its busy side is the one by the words: it starts to show beyond them. */
			mask-image: linear-gradient(to left, transparent max(27%, var(--fade)), currentColor max(46%, var(--fade) + 19%));
		}
	}

	/*
	 * The banquet layout: the whole opening is one laid table seen from above, dishes coming in from every edge, and the
	 * words stand on the bare cloth in the middle of it. The opening takes the picture's own shape, so the cloth grows
	 * with the window; on a phone the picture is as tall as the opening, so dishes lie above the words and below them.
	 */
	.hero:where(.hero--layout-banquet.hero--picture) {
		position: relative;
		padding-block: 0;
		overflow: clip;
	}
	:where(.hero--layout-banquet.hero--picture) .hero__container {
		--banquet-height: clamp(37rem, 100svh - 5.2rem, 50rem);
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-block-size: var(--banquet-height);
		padding-block: calc(var(--banquet-height) * var(--hero-table-edge) / 100) calc(var(--banquet-height) * var(--hero-table-edge) / 100 + var(--so-space-md));
	}
	:where(.hero--layout-banquet.hero--picture) .hero__figure {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 50%;
		inline-size: 100vw;
		margin: 0;
		margin-inline-start: -50vw;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		aspect-ratio: auto;
	}
	:where(.hero--layout-banquet .hero__figure) :global(.hero__media) {
		border-radius: 0;
		outline: 0;
	}
	:where(.hero--layout-banquet.hero--picture) .hero__content {
		position: relative;
		container-type: inline-size;
		align-items: center;
		inline-size: 100%;
		max-inline-size: 40rem;
		margin-inline: auto;
		padding-inline: 0;
		text-align: center;
	}
	:where(.hero--layout-banquet) .hero__heading {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.hero--layout-banquet) .hero__heading::after {
		content: none;
	}
	:where(.hero--layout-banquet.hero--picture) .hero__lead {
		max-inline-size: 26em;
		margin-block-start: var(--so-space-md);
		color: inherit;
		text-wrap: balance;
	}
	:where(.hero--layout-banquet.hero--picture) .hero__actions {
		align-self: center;
		flex-flow: row wrap;
		justify-content: center;
		margin-block-start: var(--so-space-md);
	}
	:where(.hero--layout-banquet.hero--picture .hero__actions) :global(.hero__action) {
		inline-size: auto;
	}
	:where(.hero--layout-banquet.hero--picture) .hero__service {
		max-inline-size: none;
		margin-block-start: var(--so-space-md);
		padding-block-start: 0;
		border-block-start: 0;
	}
	/* The ways into the menus, in the menus' own type, one after another on the cloth. */
	:where(.hero--layout-banquet.hero--picture) .hero__links {
		display: flex;
		flex-flow: row wrap;
		justify-content: center;
		gap: 0 var(--so-space-md);
	}
	:where(.hero--layout-banquet.hero--picture .hero__links) :global(.hero__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		color: inherit;
	}
	@media (min-width: 1024px) {
		:where(.hero--layout-banquet.hero--picture) .hero__container {
			--banquet-height: min(56.25vw, max(40rem, 100svh - 5.2rem, 44vw));
		}
		:where(.hero--layout-banquet.hero--picture) .hero__content {
			max-inline-size: 56vw;
		}
		/* Two lines of an ordinary heading, so the cloth has room for what follows it. */
		:where(.hero--layout-banquet.hero--picture) .hero__heading {
			font-size: min(var(--so-text-display-size), 10.35cqi);
		}
		/* On one line, so each is underlined rather than followed by an arrow. */
		:where(.hero--layout-banquet.hero--picture .hero__links) :global(.hero__link) {
			--so-btn-arrow-room: 0px;
			text-decoration: underline dotted 1px;
			text-underline-offset: 0.3em;
		}
		:where(.hero--layout-banquet.hero--picture .hero__links) :global(.hero__link)::after {
			display: none;
		}
	}

	:where(.hero--layout-banquet.hero--picture.hero--tall:not(.hero--backed)) .hero__service {
		position: relative;
		text-align: center;
	}
	:where(.hero--tall .hero__figure) :global(.hero__media--phone) {
		display: none;
	}
	/* On a phone the table stands upright: the picture keeps its own shape and the words its bare middle, and the ways
	   into the menus follow on linen. Longer words make the opening taller, and the picture grows with them. */
	@media (max-width: 639.98px) {
		:where(.hero--tall .hero__figure) :global(.hero__media--phone) {
			display: block;
		}
		:where(.hero--tall .hero__figure) :global(.hero__media:where(:not(.hero__media--phone))) {
			display: none;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall) .hero__container {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0;
			min-block-size: 0;
			padding-block: 0;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall) .hero__figure {
			position: relative;
			grid-area: 1 / 1;
			contain: size;
			overflow: clip;
		}
		:where(.hero--tall .hero__figure) :global(.hero__media--phone) {
			inline-size: 100%;
			block-size: 100%;
			object-fit: cover;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall) .hero__content {
			grid-area: 1 / 1;
			justify-content: center;
			max-inline-size: 78vw;
			min-block-size: 180vw;
			padding-block: 39vw 33vw;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall) .hero__heading {
			font-size: min(calc(var(--so-text-display-size) * 1.1), 14cqi);
			line-height: 1;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall:not(.hero--backed)) .hero__service {
			margin-block-start: 0;
			padding-block: var(--so-space-lg) var(--so-space-md);
			background-color: var(--so-color-background);
			border-image: conic-gradient(var(--so-color-background) 0 0) 0 fill / 0 / 0 100vw;
			color: var(--so-color-text);
			text-align: start;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall:not(.hero--backed)) .hero__note {
			margin: 0;
			color: var(--so-color-muted);
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall:not(.hero--backed)) .hero__links {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			justify-content: stretch;
			gap: 0;
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall:not(.hero--backed) .hero__links) > :where(li + li) {
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.hero--layout-banquet.hero--picture.hero--tall:not(.hero--backed) .hero__links) :global(.hero__link) {
			justify-content: space-between;
			inline-size: 100%;
			min-block-size: 3.25rem;
			font-size: var(--so-text-h3-size);
		}
	}

	/* A menu card protects the type on a photograph without a clear middle. */
	:where(.hero--backed) .hero__content {
		padding: var(--so-space-lg);
		background-color: var(--so-color-opening, var(--so-color-background));
		outline: 1px solid var(--hero-edge);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	:where(.hero--backed.hero--tone-muted) .hero__content {
		background-color: var(--so-color-surface-alt);
	}
	:where(.hero--backed.hero--tone-inverse) .hero__content {
		background-color: var(--so-color-inverse);
	}
	@media (max-width: 639.98px) {
		:where(.hero--backed.hero--tall) .hero__content {
			max-inline-size: 100%;
			min-block-size: 0;
			margin-block: 32vw;
		}
	}
	@media (min-width: 768px) {
		:where(.hero--backed) .hero__content {
			padding: var(--so-space-xl);
		}
	}

	/* The forkful: the fork across the opening from the window's end edge, the words in the clear space under its handle. */
	.hero:where(.hero--layout-forkful.hero--picture) {
		padding-block-start: var(--so-space-sm);
		overflow-x: clip;
	}
	.hero__container:where(.hero--layout-forkful.hero--picture *) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.hero--layout-forkful.hero--picture) :is(.hero__figure, .hero__content) {
		grid-area: auto / 1;
		margin-block-start: 0;
	}
	:where(.hero--layout-forkful.hero--picture) .hero__figure {
		aspect-ratio: 2 / 1;
	}
	.hero__container:where(.hero--cutout *) {
		--fork-wide: 225vw; /* The picture's `sizes` says the same. */
		row-gap: var(--so-space-xs);
		padding-block-end: var(--so-space-lg);
	}
	:where(.hero--cutout) .hero__figure {
		inline-size: var(--fork-wide);
		margin: 0;
		margin-inline-start: calc(-4vw - var(--so-container-gutter));
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		aspect-ratio: 3 / 1;
	}
	:where(.hero--cutout) .hero__figure:where(:dir(rtl)) {
		scale: -1 1;
	}
	:where(.hero--cutout .hero__figure) :global(.hero__media) {
		border-radius: 0;
		outline: 0;
		object-fit: contain;
	}
	:where(.hero--layout-forkful.hero--picture) .hero__content {
		position: relative;
	}
	:where(.hero--layout-forkful.hero--picture) .hero__heading {
		max-width: 11em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.hero__heading:where(.hero--layout-forkful.hero--picture *)::after {
		content: none;
	}
	:where(.hero--layout-forkful.hero--picture) .hero__dish {
		margin-block-start: var(--so-space-md);
	}
	@media (min-width: 768px) {
		.hero__container:where(.hero--cutout *) {
			--fork-wide: 100vw;
			container-type: inline-size;
			max-width: none;
			padding-inline: 0;
			row-gap: 0;
		}
		:where(.hero--cutout) .hero__figure {
			grid-area: 1 / 1;
			align-self: start;
			margin-inline: 0;
		}
		:where(.hero--cutout) .hero__content {
			/* A third of the picture's height is above the foot of the handle; the words begin just under it. */
			grid-area: 1 / 1;
			align-self: start;
			margin-block-start: calc(var(--fork-wide) / 3 * 0.37);
			padding-inline: 33vw max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		}
		:where(.hero--layout-forkful.hero--picture) .hero__heading {
			max-width: none;
			font-size: min(calc(var(--so-text-display-size) * 1.1), 6.6cqi);
		}
	}

	/*
	 * The menu layout: the dish and the page of the menu it is on. The picture runs from the header down to the strip and
	 * on to the window's edge; the page beside it has a keyline inside its edge, the heading centred over the double rule
	 * and the dish under it, its price as large as a heading.
	 */
	.hero:where(.hero--layout-menu.hero--picture) {
		padding-block-start: 0;
		overflow-x: clip;
	}
	.hero__container:where(.hero--layout-menu.hero--picture *) {
		row-gap: 0;
		padding-block-end: var(--so-space-md);
	}
	:where(.hero--layout-menu) .hero__figure {
		margin: 0 calc(var(--so-container-gutter) * -1);
		padding: 0;
		border: 0;
		border-radius: 0;
		aspect-ratio: 3 / 2;
	}
	:where(.hero--layout-menu .hero__figure) :global(.hero__media) {
		border-radius: 0;
		outline: 0;
	}
	:where(.hero--layout-menu.hero--picture) .hero__content {
		position: relative;
		container-type: inline-size;
		align-items: stretch;
		padding: var(--so-space-lg) var(--so-space-md) var(--so-space-md);
		background-color: var(--so-color-opening, var(--so-color-background));
		/* On a phone the page lies over the foot of the picture. */
		margin-block-start: calc(var(--so-space-xl) * -1);
	}
	:where(.hero--layout-menu.hero--picture.hero--tone-muted) .hero__content {
		background-color: var(--so-color-surface-alt);
	}
	:where(.hero--layout-menu.hero--picture.hero--tone-inverse) .hero__content {
		background-color: var(--so-color-inverse);
	}
	/* The keyline: a heavy line and a hairline inside it, as round a printed menu. */
	:where(.hero--layout-menu.hero--picture) .hero__content::before {
		content: '';
		position: absolute;
		inset: 0;
		border: 1px solid var(--hero-ink);
		outline: 1px solid var(--hero-edge);
		outline-offset: -6px;
		pointer-events: none;
	}
	:where(.hero--layout-menu.hero--picture) :is(.hero__eyebrow, .hero__heading) {
		text-align: center;
	}
	:where(.hero--layout-menu.hero--picture) .hero__heading {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 16.5cqi, 165cqi / var(--hero-word, 10));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.hero--layout-menu.hero--picture) .hero__dish {
		align-items: last baseline;
		margin-block-start: var(--so-space-md);
	}
	.hero__dish-price:where(.hero--layout-menu.hero--picture .hero__dish:not(.hero__dish--worded) *) {
		color: var(--hero-label);
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.5), 81cqi / var(--hero-figures, 3));
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.hero--layout-menu.hero--picture .hero__dish--priced) + .hero__lead {
		margin-block-start: var(--so-space-xs);
	}
	/* The page is too narrow for a price in words beside the dish, so it goes under it at every width. */
	:where(.hero--layout-menu.hero--picture) .hero__dish--worded {
		display: block;
	}
	.hero__dish--worded:where(.hero--layout-menu.hero--picture *)::before {
		content: none;
	}
	.hero__dish-price:where(.hero--layout-menu.hero--picture .hero__dish--worded *) {
		display: block;
		max-inline-size: none;
		color: var(--hero-label);
		text-align: start;
	}
	:where(.hero--layout-menu.hero--picture) .hero__lead {
		max-width: 24em;
	}
	@media (min-width: 768px) {
		:where(.hero--layout-menu.hero--picture) .hero__content {
			padding: var(--so-space-xl) var(--so-space-xl) var(--so-space-lg);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.hero--layout-menu) .hero__figure {
			aspect-ratio: 2 / 1;
		}
	}
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-menu.hero--picture *) {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
			min-block-size: clamp(30rem, 100svh - 11.4rem, 40rem);
			padding-block-end: 0;
		}
		:where(.hero--layout-menu.hero--picture) .hero__content {
			grid-column: var(--hero-line) / -1;
			align-self: stretch;
			justify-content: center;
			margin-block: var(--so-space-md);
			padding: var(--so-space-lg);
		}
		:where(.hero--layout-menu) .hero__figure {
			position: relative;
			grid-column: 1 / var(--hero-line);
			aspect-ratio: auto;
			margin: 0;
			margin-inline-start: calc((100vw - min(100vw, var(--so-container-content) + 2 * var(--so-container-gutter))) / -2 - var(--so-container-gutter));
		}
		:where(.hero--layout-menu .hero__figure) :global(.hero__media) {
			block-size: 0;
			min-block-size: 100%;
		}
	}

	/* Serving or Tablecloth with a short offer and no picture: the words at the start and the action with its menu lines at the end, level from the top. */
	@media (min-width: 1024px) {
		.hero:where(.hero--paired) {
			padding-block: var(--so-space-lg);
		}
		.hero__content:where(.hero--paired *) {
			grid-template-rows: auto 1fr auto;
		}
		.hero__heading:where(.hero--paired *),
		.hero__lead:where(.hero--paired *) {
			grid-column: 1 / var(--hero-bare-line);
			grid-row: 3;
		}
		.hero__heading:where(.hero--paired *) {
			grid-row: 1 / span 2;
		}
		.hero__actions:where(.hero--paired *) {
			grid-row: 1;
			margin-block-start: var(--so-space-xs);
		}
		.hero__service:where(.hero--paired *) {
			grid-row: 2 / span 2;
			margin-block-start: var(--so-space-md);
		}
	}

	/* A picture alone fills the row. A strip alone takes no space above it. */
	.hero:where(.hero--unworded.hero--bare.hero--stripped) {
		padding-block: 0;
	}
	:where(.hero--unworded.hero--bare) .hero__container {
		display: none;
	}
	:where(.hero--unworded.hero--picture:not(.hero--cutout)) .hero__container {
		display: block;
		min-block-size: 0;
		padding-block: 0;
	}
	:where(.hero--unworded:is(.hero--layout-serving, .hero--layout-menu, .hero--layout-banquet, .hero--layout-tablecloth)) .hero__container {
		max-width: none;
		padding-inline: 0;
	}
	:where(.hero--unworded.hero--picture:not(.hero--cutout)) .hero__figure {
		position: relative;
		inset: auto;
		inline-size: 100%;
		margin: 0;
		aspect-ratio: 16 / 9;
	}
	:where(.hero--unworded.hero--layout-tablecloth .hero__figure) :global(.hero__media) {
		mask-image: none;
	}
	@media (max-width: 639.98px) {
		:where(.hero--unworded.hero--tall) .hero__figure {
			aspect-ratio: 5 / 8;
		}
	}
</style>
