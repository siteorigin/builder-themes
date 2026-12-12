<script>
	/**
	 * Product details: one product and the variant a visitor’s options make, shared with every control inside it. The title and
	 * description are always the product’s; its Arrangement says whether the gallery and the controls are built in or the author’s
	 * own blocks, which follow the same options.
	 *
	 * Barrow reads it as one decision, in order: where the product sits in the shop (a breadcrumb), its name and price, the
	 * options with the fact that decides them beside them (a size guide, the dimensions, the ingredients, the grind), the
	 * purchase with the one line on delivery and returns under it, then the description, the facts and the longer answers as
	 * disclosures. Sold out, the purchase row gives way to a route back to the product’s category; with no picture, the
	 * gallery steps aside and the details take one reading column. With no store connected, a page that knows its product
	 * keeps the name, the picture, the facts and the answers, and says the shop is unavailable where the purchase would be.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import ShopDescription from '../runtime/ShopDescription.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopOptions from '../runtime/ShopOptions.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopPurchase from '../runtime/ShopPurchase.svelte';
	import { productDetails, shopOn } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		product = null,
		headingLevel = 'h1',
		trail = [],
		trailLabel = 'Breadcrumb',
		optionStyle = 'buttons',
		thumbnails = 'beside',
		showVendor = false,
		showThumbnails = true,
		showQuantity = true,
		showDescription = true,
		buttonLabel = '',
		choiceNote = '',
		choicePlacement = 'after',
		choiceLinkLabel = '',
		choiceLink = undefined,
		buyNote = 'Delivery options and costs for your address are shown at checkout.',
		buyLinkLabel = '',
		buyLink = undefined,
		soldOutLabel = '',
		notes = [
			{ id: 'note-delivery', title: 'Delivery', body: 'You choose how your order is delivered at checkout, where the options and their cost for your address are shown before you pay.' },
			{ id: 'note-returns', title: 'Returns', body: 'Email us with your order number to start a return. Our returns policy, shown at checkout, says how long you have.' }
		],
		emptyMessage = '',
		awayTitle = '',
		awayPicture = null,
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_content = 'built-in',
		variant_layout = 'split',
		slot_gallery = undefined,
		slot_details = undefined,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const shop = productDetails(() => ({ product }));
	const steps = $derived((Array.isArray(trail) ? trail : []).filter((step) => has(step?.label)));
	// The way on when the chosen option cannot be bought: the last step of the trail, the product's own category, and
	// only while it links somewhere (an earlier step would lead somewhere the label doesn't name).
	const way = $derived(has(steps.at(-1)?.link) ? steps.at(-1) : undefined);
	const soldOut = $derived(shop.state === 'sold-out');
	// Nothing of it can be bought: one line says so, with the way on, in place of choices that would each say it again.
	const gone = $derived(shop.product?.availableForSale === false && !!way && has(soldOutLabel));
	// No store to read: the page shows the product its author named.
	const away = $derived(!shopOn && has(awayTitle));
	const name = $derived(away ? awayTitle : shop.product?.title);
	const built = $derived(variant_content !== 'blocks');
</script>

{#snippet help()}
	{#if has(choiceNote) || (has(choiceLinkLabel) && has(choiceLink))}
		<p class={['product-details__help', `product-details__help--${choicePlacement === 'before' ? 'before' : 'after'}`, so_o?.help]}>
			{#if has(choiceNote)}<span data-so-text={so_text?.('choiceNote')}>{choiceNote}</span>{/if}
			{#if has(choiceLinkLabel) && has(choiceLink)}<SoLink data-so-text={so_text?.('choiceLinkLabel')} link={choiceLink} appearance="link" class="product-details__help-link">{choiceLinkLabel}</SoLink>{/if}
		</p>
	{/if}
{/snippet}

{#if shopOn || has(emptyMessage) || has(awayTitle)}
<section class={['product-details', 'so-section', `product-details--tone-${variant_tone}`, `product-details--content-${variant_content}`, `product-details--layout-${variant_layout}`, soldOut && 'product-details--sold-out', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-details__inner', so_o?.container]}>
		{#if shopOn}
			<ShopNote status={shop.status} sampled={shop.unreached} retry={shop.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{:else if !away}
			<div class="product-details__head">
				<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{text().shopUnavailable}</svelte:element>
				<p data-so-text={so_text?.('emptyMessage')}>{emptyMessage}</p>
				{#if way}<SoLink link={way.link} appearance="text">{way.label}</SoLink>{/if}
			</div>
		{/if}
		{#if shop.product || away}
			<div class={['product-details__columns', away && !has(awayPicture) && 'product-details__columns--unpictured', so_o?.columns]}>
				<!-- The product is named, and priced, before its pictures: first in reading order at every width. From tablet
				     the name sits at the top of the details column, beside the gallery. -->
				<div class="product-details__head">
					{#if steps.length}
						<nav class={['product-details__trail', so_o?.trail]} aria-label={has(trailLabel) ? trailLabel : 'Breadcrumb'}>
							<ol class="product-details__steps">
								{#each steps as step (step.id ?? step.label)}
									<li class="product-details__step">
										{#if has(step.link)}<SoLink data-so-text={so_text?.('trail.label', step.id)} link={step.link} appearance="plain" class="product-details__step-link">{step.label}</SoLink>{:else}<span data-so-text={so_text?.('trail.label', step.id)}>{step.label}</span>{/if}
									</li>
								{/each}
								<li class="product-details__step product-details__step--current" aria-current="page"><span class="product-details__step-name">{name}</span></li>
							</ol>
						</nav>
					{/if}
					{#if showVendor && has(shop.product?.vendor)}<p class={['product-details__vendor', so_o?.vendor]}>{shop.product.vendor}</p>{/if}
					<svelte:element this={headingLevel} class={['product-details__title', so_o?.title]}>{name}</svelte:element>
					{#if built && !away}<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={['product-details__price', so_o?.price]} />{/if}
				</div>
				{#if !away || has(awayPicture)}
					<div class={['product-details__column', 'product-details__column--gallery', so_o?.galleryColumn]}>
						{#if away}<SoImage image={awayPicture} sizes="(min-width: 768px) 50vw, 100vw" class={['product-details__away-picture', so_o?.image]} />
						{:else if variant_content === 'built-in'}<ShopGallery {showThumbnails} beside={thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />{:else}{@render slot_gallery?.()}{/if}
					</div>
				{/if}
				<div class={['product-details__column', 'product-details__column--details', so_o?.details]}>
					{#if away}
						{#if has(emptyMessage)}<p data-so-text={so_text?.('emptyMessage')} class="product-details__away">{emptyMessage}</p>{/if}
					{:else if built && gone}
						<div class="product-details__gone">
							<p class="product-details__gone-note" role="status">{text().shopSoldOut}</p>
							<SoLink data-so-text={so_text?.('soldOutLabel')} link={way.link} appearance="primary">{soldOutLabel}</SoLink>
						</div>
					{:else if built}
						{#if choicePlacement === 'before'}{@render help()}{/if}
						<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
						{#if choicePlacement !== 'before'}{@render help()}{/if}
						<ShopPurchase showQuantity={showQuantity && !soldOut} {buttonLabel} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
						{#if soldOut && has(soldOutLabel) && way}
							<p class="product-details__way">
								<SoLink data-so-text={so_text?.('soldOutLabel')} link={way.link} appearance="plain" class="product-details__way-link"><span>{soldOutLabel}</span><SoIcon name="arrow-right" class="product-details__way-icon" /></SoLink>
							</p>
						{/if}
						{#if !soldOut && (has(buyNote) || (has(buyLinkLabel) && has(buyLink)))}
							<p class={['product-details__assure', so_o?.assure]}>
								{#if has(buyNote)}<span data-so-text={so_text?.('buyNote')}>{buyNote}</span>{/if}
								{#if has(buyLinkLabel) && has(buyLink)}<SoLink data-so-text={so_text?.('buyLinkLabel')} link={buyLink} appearance="link" class="product-details__assure-link">{buyLinkLabel}</SoLink>{/if}
							</p>
						{/if}
					{/if}
					{#if showDescription && !away}<ShopDescription class={so_o?.description} />{/if}
					{@render slot_details?.()}
					{#if has(notes)}
						<div class={['product-details__notes', so_o?.notes]}>
							{#each notes as note (note.id)}
								<details class={['product-details__note', so_o?.note, so_oi?.[note.id]?.note]}>
									<summary class="product-details__note-summary">
										<span data-so-text={so_text?.('notes.title', note.id)} class="product-details__note-title">{note.title}</span>
										<span class="product-details__note-mark" aria-hidden="true"><SoIcon name="plus" class="product-details__note-icon" /></span>
									</summary>
									<div class="product-details__note-body">
										<p data-so-text={so_text?.('notes.body', note.id)} class="product-details__note-text">{note.body}</p>
										{#if has(note.linkLabel) && has(note.link)}<SoLink data-so-text={so_text?.('notes.linkLabel', note.id)} link={note.link} appearance="link" class="product-details__note-link">{note.linkLabel}</SoLink>{/if}
									</div>
								</details>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.product-details {
		padding-block: var(--so-space-lg) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.product-details:where(.product-details--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-details:where(.product-details--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-details__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The Columns part. Its split is how many of twelve columns the gallery takes beside the details in the split
	   layout: half in Barrow, so the whole picture and its thumbnails fit the first screen. */
	.product-details__columns {
		--product-split: 6;
		display: grid;
		gap: var(--so-space-md);
	}
	.product-details__column {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* The details read as a decision, in order: title, price, options, the purchase, then the description, set off from
	   the buying controls by a hairline so the facts never crowd the button. */
	:where(.product-details__column) > :global(.shop-description) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
	}
	.product-details__vendor {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		opacity: 0.78;
	}
	.product-details__title {
		font-family: var(--so-text-h1-family);
		font-size: calc(var(--so-text-h1-size) * 0.8);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.product-details__head) :global(.product-details__price) {
		font-family: var(--so-text-price-family, inherit);
		font-size: var(--so-text-price-size, var(--so-text-lead-size));
		font-weight: var(--so-text-price-weight, 600);
		letter-spacing: var(--so-text-price-tracking, inherit);
	}
	.product-details__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* From tablet the split layout sets the gallery beside the name and the details, the gallery taking its share of
	   twelve and the details the rest, the shares dividing what the gap leaves. The gap between them is the layout's
	   own, so the owner spaces the stacked columns only. */
	@media (min-width: 768px) {
		:where(.product-details--layout-split) .product-details__columns {
			--product-columns: max(2, var(--so-grid-columns));
			--product-span: round(max(1, min(var(--product-columns) - 1, var(--product-columns) * var(--product-split) / 12)), 1);
			grid-template-columns: repeat(var(--product-columns), minmax(0, 1fr));
			grid-template-rows: auto 1fr;
			align-items: start;
			column-gap: 0;
			row-gap: var(--so-space-md);
		}
		/* The name and the controls take the columns after the gallery's, set off from it by the layout's gap. */
		:where(.product-details--layout-split .product-details__columns) > .product-details__head,
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--details {
			grid-column: calc(var(--product-span) + 1) / -1;
			padding-inline-start: var(--so-space-lg);
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__head {
			grid-row: 1;
		}
		/* The gallery stays in view while the long details scroll, so the picture and the buy button are never far apart. */
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--gallery {
			grid-row: 1 / span 2;
			grid-column: 1 / span var(--product-span);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		}
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--details {
			grid-row: 2;
		}
	}
	/* On a tablet the details keep a large gap from the gallery, so the quantity and the button share a row; wide,
	   the gap grows with the page. */
	@media (min-width: 1024px) {
		:where(.product-details--layout-split .product-details__columns) > .product-details__head,
		:where(.product-details--layout-split .product-details__columns) > .product-details__column--details {
			padding-inline-start: var(--so-space-2xl);
		}
	}

	/* Barrow's buy column reads as one decision, in source order: title, price, options, the purchase, a short
	   description of the product, then its facts as a spec sheet. The facts block carries its own hairlines, so the
	   description needs no rule of its own. */
	:where(.product-details__column) > :global(.shop-description) {
		padding-block-start: 0;
		border-block-start: 0;
		/* Prose keeps a reading measure while the controls and facts beside it take the column's full width. */
		max-width: 34em;
		text-wrap: pretty;
	}
	:where(.product-details__column--details) > :global(:not(.shop-options, .shop-buy, .shop-description, .product-details__help, .product-details__assure, .product-details__way)) {
		margin-block-start: var(--so-space-md);
	}
	/* On a phone the product's name still leads every heading below it on the page. */
	.product-details__title {
		font-size: max(calc(var(--so-text-h2-size) * 1.15), calc(var(--so-text-h1-size) * 0.8));
	}
	:where(.product-details__head) :global(.product-details__price) {
		font-variant-numeric: tabular-nums;
	}
	/* The breadcrumb: one quiet line above the name, each step a link back up, the product itself last and plain. The
	   separator is drawn, not read. */
	.product-details__trail {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.product-details__steps {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		/* A trail that wraps leaves room between its lines for each link's 44 px target. */
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.product-details__step {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	.product-details__step:where(:not(:first-child))::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		opacity: 0.6;
	}
	/* The steps back up keep their width; the product's own step is already the heading below it, so on a narrow line it
	   gives way first, ending in an ellipsis. */
	.product-details__step {
		flex: none;
		max-width: 100%;
	}
	.product-details__step--current {
		flex: 1 1 0;
	}
	.product-details__step-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	/* A 44 px target on a line of small text, even for a step as short as "Shop": the padding reaches past the words and
	   the margin takes it back, so the line keeps its spacing. */
	:where(.product-details__step) :global(.product-details__step-link) {
		display: inline-block;
		min-inline-size: 44px;
		padding: 12px 8px;
		margin: -12px -8px;
		color: inherit;
		text-decoration: underline;
		text-decoration-color: transparent;
		text-underline-offset: 0.2em;
		transition: text-decoration-color 150ms ease, color 150ms ease;
	}
	@media (hover: hover) {
		:where(.product-details__step) :global(.product-details__step-link:where(:hover)) {
			color: var(--so-surface-ink, var(--so-color-text));
			text-decoration-color: currentColor;
		}
	}
	:where(.product-details--tone-inverse) .product-details__trail {
		color: inherit;
	}

	/* The fact that decides an option, right under the options: a sentence and its link, in the small text style. */
	.product-details__help,
	.product-details__assure {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: pretty;
	}
	:where(.product-details--tone-inverse) .product-details__help,
	:where(.product-details--tone-inverse) .product-details__assure {
		color: inherit;
	}
	:where(.product-details__help, .product-details__assure) :global(.product-details__help-link),
	:where(.product-details__help, .product-details__assure) :global(.product-details__assure-link) {
		/* A link inside a sentence, beside the controls: its target reaches past the words to 44 px tall, the
		   room given back around it so the line keeps its height. */
		display: inline-block;
		padding-block: calc((44px - 1lh) / 2);
		margin-block: calc((1lh - 44px) / 2);
		color: var(--so-color-text);
		font-weight: var(--so-text-h3-weight);
	}
	:where(.product-details--tone-inverse) :global(.product-details__help-link),
	:where(.product-details--tone-inverse) :global(.product-details__assure-link) {
		color: inherit;
	}
	/* Under the options it reads as their note: as close to the last choice as the help above them is to the first. */
	.product-details__help--after {
		margin-block-start: calc(var(--so-space-xs) - var(--so-space-md));
	}
	/* Placed before the options, the help leads into them: closer to the first option group than to the price. */
	.product-details__help--before {
		color: inherit;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-md));
	}
	/* The delivery line belongs to the purchase above it, so it sits closer to it than the next block. */
	.product-details__assure {
		margin-block-start: calc(var(--so-space-xs) - var(--so-space-md));
	}

	/* Sold out: the button already says so, so the status line above it is left to screen readers, and the quantity is
	   gone. What takes their place is the way back to the product's category. */
	:where(.product-details--sold-out) :global(.shop-buy__stock) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.product-details__way {
		margin: 0;
		margin-block-start: calc(var(--so-space-xs) - var(--so-space-md));
	}
	:where(.product-details__way) :global(.product-details__way-link) {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		color: inherit;
		font-weight: var(--so-text-button-weight);
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.product-details__way) :global(.product-details__way-link:where(:hover)) {
			text-decoration: underline;
		}
	}
	:where(.product-details__way) :global(.product-details__way-icon) {
		flex: none;
		transition: translate 150ms ease;
	}
	@media (hover: hover) {
		:where(.product-details__way) :global(:where(.product-details__way-link:hover) .product-details__way-icon) {
			translate: 0.2em 0;
		}
	}
	:where(:dir(rtl)) :global(.product-details__way-icon) {
		scale: -1 1;
	}
	@media (prefers-reduced-motion: reduce) {
		:where(.product-details__way) :global(.product-details__way-icon) {
			transition: none;
		}
	}

	/* Paragraphs of the store's description are spaced as paragraphs. */
	:where(.product-details__column) > :global(.shop-description > * + *) {
		margin-block-start: var(--so-space-sm);
	}

	/* Delivery, returns and care: native disclosures under the facts, hairline rows in the same ink, each a 48 px row
	   with a mark that turns when it opens. */
	.product-details__notes {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--so-color-border);
	}
	.product-details__note {
		border-block-end: 1px solid var(--so-color-border);
	}
	/* On a dark product page every rule is the same faint ink; after the rules themselves, so it wins over them. */
	:where(.product-details--tone-inverse) .product-details__notes,
	:where(.product-details--tone-inverse) .product-details__note {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	.product-details__note-summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 48px;
		padding-block: var(--so-space-xs);
		cursor: pointer;
		list-style: none;
		font-weight: var(--so-text-h3-weight);
	}
	.product-details__note-summary::-webkit-details-marker {
		display: none;
	}
	.product-details__note-mark {
		display: flex;
		flex: none;
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__note-mark {
		color: inherit;
	}
	.product-details__note-body {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		padding-block-end: var(--so-space-md);
		max-width: 34em;
		color: var(--so-color-muted);
	}
	.product-details__note-text {
		margin: 0;
		white-space: pre-line;
	}
	:where(.product-details__note-body) :global(.product-details__note-link) {
		display: inline-block;
		padding-block: 12px;
		margin-block: -12px;
		color: var(--so-surface-ink, var(--so-color-text));
		font-weight: var(--so-text-h3-weight);
	}
	:where(.product-details--tone-inverse) .product-details__note-body {
		color: inherit;
	}

	/* With no picture the built-in gallery steps aside: no empty frame, and the name and the details take one reading
	   column. Only the built-in one: the author's own gallery column may hold more than a gallery. */
	:where(.product-details__columns:has(.product-details__column--gallery > :global(.shop-gallery > .shop-gallery__frame > div.shop-gallery__image))) > .product-details__column--gallery {
		display: none;
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split .product-details__columns:has(.product-details__column--gallery > :global(.shop-gallery > .shop-gallery__frame > div.shop-gallery__image))) > .product-details__head,
		:where(.product-details--layout-split .product-details__columns:has(.product-details__column--gallery > :global(.shop-gallery > .shop-gallery__frame > div.shop-gallery__image))) > .product-details__column--details {
			grid-column: 1 / -1;
			max-width: 40rem;
			padding-inline-start: 0;
		}
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split) :where(.product-details__columns--unpictured) > .product-details__head,
		:where(.product-details--layout-split) :where(.product-details__columns--unpictured) > .product-details__column--details {
			grid-column: 1 / -1;
			max-width: 40rem;
			padding-inline-start: 0;
		}
	}
	/* With no store connected, the product's own picture stands where its gallery will. */
	:where(.product-details__column--gallery) > :global(.product-details__away-picture) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	.product-details__away {
		margin: 0;
		padding-block: var(--so-space-sm);
		border-block: 1px solid var(--so-color-border);
		font-weight: var(--so-text-h3-weight);
	}
	:where(.product-details--tone-inverse) .product-details__away {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	.product-details__gone {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.product-details__gone-note {
		font-weight: var(--so-text-h3-weight);
	}
</style>
