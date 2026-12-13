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
	 *
	 * Side by side and stacked suit any shop. The other five layouts each belong to a trade, and open on the one fact it
	 * sells by (the statement), set as large as a picture: clothes order across the top, over a garment as wide as the
	 * page allows; furniture stands between its measurement and its finish; skin care reads as an unfolded label; coffee
	 * hangs its tasting notes over a dark counter. Equipment pairs a specification with the order on a test bench. The description, facts and answers follow below the opening.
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
		statement = '',
		statementNote = '',
		choiceNote = '',
		choicePlacement = 'after',
		choiceLinkLabel = '',
		choiceLink = undefined,
		buyNote = 'Delivery options and costs for your address are shown at checkout.',
		buyLinkLabel = '',
		buyLink = undefined,
		soldOutLabel = '',
		soldOutNote = '',
		nearestLink = undefined,
		nearestPicture = null,
		notes = [
			{ id: 'note-delivery', title: 'Delivery', body: 'Enter your address at checkout to see delivery options and costs before you pay.' },
			{ id: 'note-returns', title: 'Returns', body: 'Have your order number and the name of the piece handy when you contact the shop about a return.' }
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
	// Where a sold-out product sends its shopper: the link of its own, or else back to the category.
	const exit = $derived(has(nearestLink) ? nearestLink : way?.link);
	const soldOut = $derived(shop.state === 'sold-out');
	// Nothing of it can be bought: one line says so, with the way on, in place of choices that would each say it again.
	const gone = $derived(shop.product?.availableForSale === false && !!exit && has(soldOutLabel));
	// No store to read: the page shows the product its author named.
	const away = $derived(!shopOn && has(awayTitle));
	const name = $derived(away ? awayTitle : shop.product?.title);
	const facing = $derived(has(statement) || has(statementNote));
	// Switching arrangement and filling the slots are separate edits. Keep each built-in part
	// until the owner puts something in that particular slot.
	const built = $derived(variant_content !== 'blocks' || !slot_details);
	const ownGallery = $derived(variant_content !== 'built-in' && !!slot_gallery);
	const hasAnswer = (note) => has(note.title) && (has(note.body) || (has(note.linkLabel) && has(note.link)));
	const pictured = $derived(!away || has(awayPicture));
	const trade = $derived(['order', 'bay', 'label', 'counter', 'bench'].includes(variant_layout));

	// Tabbing into a partly visible thumbnail can leave most of the keyboard ring outside the rail.
	function revealPicture(event) {
		if (!ownGallery && event.target.matches('.shop-gallery__thumbnail:focus-visible')) {
			event.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
		}
	}
</script>

{#snippet help()}
	{#if has(choiceNote) || (has(choiceLinkLabel) && has(choiceLink))}
		<p class={['product-details__help', `product-details__help--${choicePlacement === 'before' ? 'before' : 'after'}`, so_o?.help]}>
			{#if has(choiceNote)}<span data-so-text={so_text?.('choiceNote')}>{choiceNote}</span>{/if}
			{#if has(choiceLinkLabel) && has(choiceLink)}<SoLink data-so-text={so_text?.('choiceLinkLabel')} link={choiceLink} appearance="link" class="product-details__help-link">{choiceLinkLabel}</SoLink>{/if}
		</p>
	{/if}
{/snippet}

{#snippet naming()}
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
	<svelte:element this={headingLevel} class={['product-details__title', name?.length > 40 && 'product-details__title--long', so_o?.title]}>{name}</svelte:element>
	{#if built && !away}<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} class={['product-details__price', so_o?.price]} />{/if}
{/snippet}

{#snippet pictures()}
	{#if away}<SoImage image={awayPicture} sizes="(min-width: 768px) 50vw, 100vw" class={['product-details__away-picture', so_o?.image]} />
	{:else if !ownGallery}<ShopGallery {showThumbnails} beside={showThumbnails && thumbnails === 'beside' && !trade} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailClass={so_o?.thumbnail} />{:else}{@render slot_gallery?.()}{/if}
{/snippet}

<!-- The choices and the purchase, or what stands in their place: no store yet, or nothing left to buy. -->
{#snippet buying()}
	{#if away}
		{#if variant_layout === 'bench'}{@render help()}{/if}
		{#if has(emptyMessage)}<p data-so-text={so_text?.('emptyMessage')} class="product-details__away">{emptyMessage}</p>{/if}
	{:else if built && gone}
		<div class={['product-details__gone', has(soldOutNote) && 'product-details__gone--told', has(nearestPicture) && 'product-details__gone--pictured']}>
			{#if has(nearestPicture)}<span class="product-details__gone-picture"><SoImage image={nearestPicture} sizes="160px" class="product-details__gone-image" /></span>{/if}
			<p class="product-details__gone-note" role="status">{text().shopSoldOut}</p>
			{#if has(soldOutNote)}<p data-so-text={so_text?.('soldOutNote')} class="product-details__gone-why">{soldOutNote}</p>{/if}
			<SoLink data-so-text={so_text?.('soldOutLabel')} link={exit} appearance="primary">{soldOutLabel}</SoLink>
		</div>
	{:else if built}
		{#if choicePlacement === 'before'}{@render help()}{/if}
		<ShopOptions presentation={optionStyle} rootClass={so_o?.options} optionClass={so_o?.option} />
		{#if choicePlacement !== 'before'}{@render help()}{/if}
		<div class="product-details__buy">
			<ShopPurchase showQuantity={showQuantity && !soldOut} buttonLabel={buttonLabel.trim()} rootClass={so_o?.purchase} buttonClass={so_o?.button} />
			{#if soldOut && has(soldOutLabel) && exit}
				<p class="product-details__way">
					<SoLink data-so-text={so_text?.('soldOutLabel')} link={exit} appearance="plain" class="product-details__way-link"><span>{soldOutLabel}</span><SoIcon name="arrow-right" class="product-details__way-icon" /></SoLink>
				</p>
			{/if}
			{#if !soldOut && (has(buyNote) || (has(buyLinkLabel) && has(buyLink)))}
				<p class={['product-details__assure', so_o?.assure]}>
					{#if has(buyNote)}<span data-so-text={so_text?.('buyNote')}>{buyNote}</span>{/if}
					{#if has(buyLinkLabel) && has(buyLink)}<SoLink data-so-text={so_text?.('buyLinkLabel')} link={buyLink} appearance="link" class="product-details__assure-link">{buyLinkLabel}</SoLink>{/if}
				</p>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet telling()}
	{#if showDescription && !away}<ShopDescription class={so_o?.description} />{/if}
{/snippet}

<!-- The one fact the trade sells by. -->
{#snippet fact()}
	{#if has(statement)}<p data-so-text={so_text?.('statement')} class={['product-details__statement', statement.length > 60 && 'product-details__statement--long', so_o?.statement]}>{statement}</p>{/if}
	{#if has(statementNote)}<p data-so-text={so_text?.('statementNote')} class={['product-details__statement-note', so_o?.statementNote]}>{statementNote}</p>{/if}
{/snippet}

{#if shopOn || has(emptyMessage) || has(awayTitle)}
<section class={['product-details', 'so-section', `product-details--tone-${variant_tone}`, `product-details--content-${variant_content}`, `product-details--layout-${variant_layout}`, trade && 'product-details--trade', soldOut && 'product-details--sold-out', so_o?.root, className]} id={so_id} onfocusin={revealPicture} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
				{#if variant_layout === 'order'}
					<!-- The order stands over the garment on the page, so it comes before it in reading and keyboard order too. -->
					<div class="product-details__stage">
						<div class={['product-details__head', so_o?.orderName]}>{@render naming()}</div>
						<div class={['product-details__order', so_o?.orderPanel, so_o?.buyPanel]}>{@render buying()}{#if !built}{@render slot_details?.()}{/if}</div>
						{#if pictured}<div class={['product-details__column', 'product-details__column--gallery', so_o?.orderGallery, so_o?.galleryColumn]}>{@render pictures()}</div>{/if}
					</div>
				{:else if variant_layout === 'bench'}
					<!-- Keep the fit or connection with the controls. The picture and order share one row of the bench. -->
					<div class={['product-details__stage', 'product-details__bench', so_o?.bench]}>
						<div class={['product-details__head', so_o?.benchHead]}>{@render naming()}</div>
						{#if pictured}
							<div class={['product-details__column', 'product-details__column--gallery', so_o?.benchGallery, so_o?.galleryColumn]}>{@render pictures()}</div>
						{/if}
						<div class={['product-details__order', so_o?.benchOrder, so_o?.buyPanel]}>
							{#if facing}<div class={['product-details__fact', so_o?.factPanel]}>{@render fact()}</div>{/if}
							{@render buying()}
							{#if !built}{@render slot_details?.()}{/if}
						</div>
					</div>
				{:else if variant_layout === 'counter'}
					<div class="product-details__stage">
						<div class={['product-details__floor', so_o?.floor]}>
							<div class="product-details__head">{@render naming()}</div>
							<div class="product-details__face">
								{#if pictured}<div class={['product-details__column', 'product-details__column--gallery', so_o?.counterGallery, so_o?.galleryColumn]}>{@render pictures()}</div>{/if}
								{#if facing}<div class={['product-details__fact', so_o?.counterFact, so_o?.factPanel]}>{@render fact()}</div>{/if}
							</div>
							<div class={['product-details__order', so_o?.buyPanel]}>{@render buying()}{#if !built}{@render slot_details?.()}{/if}</div>
						</div>
					</div>
				{:else if trade}
					<div class="product-details__stage">
						<div class="product-details__floor">
							<div class="product-details__head">{@render naming()}</div>
							<div class={['product-details__face', so_o?.face]}>
								{#if pictured}<div class={['product-details__column', 'product-details__column--gallery', variant_layout === 'label' ? so_o?.labelGallery : so_o?.bayGallery, so_o?.galleryColumn]}>{@render pictures()}</div>{/if}
								<!-- A label with no list to print takes the description. -->
								{#if facing || variant_layout === 'label'}<div class={['product-details__fact', variant_layout === 'label' ? so_o?.labelFact : so_o?.bayFact, so_o?.factPanel]}>{#if variant_layout === 'label' && !facing}{@render telling()}{:else}{@render fact()}{/if}</div>{/if}
							</div>
							<div class={['product-details__order', so_o?.buyPanel]}>
								{#if variant_layout === 'bay'}{@render telling()}{/if}
								{@render buying()}{#if !built}{@render slot_details?.()}{/if}
							</div>
						</div>
					</div>
				{:else}
					<!-- The product is named, and priced, before its pictures: first in reading order at every width. From tablet
					     the name sits at the top of the details column, beside the gallery. -->
					<div class="product-details__head">{@render naming()}</div>
					{#if pictured}<div class={['product-details__column', 'product-details__column--gallery', variant_layout === 'split' && so_o?.splitGallery, so_o?.galleryColumn]}>{@render pictures()}</div>{/if}
				{/if}
				<!-- What follows the opening. Beside a garment it runs down as catalogue copy, so no picture stands over a gap. -->
				<div class={['product-details__column', !trade && 'product-details__column--details', trade && (variant_layout === 'order' ? 'product-details__copy' : 'product-details__more'), so_o?.details]}>
					{#if facing && (!trade || variant_layout === 'order')}<div class={['product-details__fact', so_o?.factPanel]}>{@render fact()}</div>{/if}
					{#if !trade}{@render buying()}{/if}
					{#if !trade || variant_layout === 'order' || variant_layout === 'counter' || variant_layout === 'bench' || (variant_layout === 'label' && facing)}{@render telling()}{/if}
					{#if slot_details && (!trade || built)}
						{#if trade}<div class="product-details__facts">{@render slot_details()}</div>{:else}{@render slot_details()}{/if}
					{/if}
					{#if notes?.some(hasAnswer)}
						<div class={['product-details__notes', so_o?.notes]}>
							{#each notes as note (note.id)}
								{#if hasAnswer(note)}
									<details class={['product-details__note', so_o?.note, so_oi?.[note.id]?.note]}>
										<summary class={['product-details__note-summary', so_o?.noteSummary, so_oi?.[note.id]?.noteSummary]}>
											<span data-so-text={so_text?.('notes.title', note.id)} class="product-details__note-title">{note.title}</span>
											<span class="product-details__note-mark" aria-hidden="true"><SoIcon name="plus" class="product-details__note-icon" /></span>
										</summary>
										<div class="product-details__note-body">
											{#if has(note.body)}<p data-so-text={so_text?.('notes.body', note.id)} class="product-details__note-text">{note.body}</p>{/if}
											{#if has(note.linkLabel) && has(note.link)}<SoLink data-so-text={so_text?.('notes.linkLabel', note.id)} link={note.link} appearance="link" class="product-details__note-link">{note.linkLabel}</SoLink>{/if}
										</div>
									</details>
								{/if}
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
	   layout: half in Barrow, so the whole picture and its thumbnails fit the first screen. The trades have their own: the
	   name beside the order and the garment beside its copy (Order on top), and the middle bay (Measured), 100 being as
	   drawn. */
	.product-details__columns {
		--product-split: 6;
		--product-order-name: 4;
		--product-order-gallery: 8;
		--product-bay-picture-scale: 100;
		display: grid;
		gap: var(--so-space-md);
	}
	/* --product-description-scale is how wide the description stands beside the facts under a trade's opening, 100 being
	   as drawn. */
	.product-details__column {
		--product-description-scale: 100;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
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
	:where(.product-details__column--details) > :global(:not(.shop-options, .shop-buy, .shop-description, .product-price, .product-purchase, .variant-selector, .product-details__help, .product-details__assure, .product-details__way)) {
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
		min-block-size: 44px;
		padding: var(--so-space-sm) var(--so-space-xs);
		margin: calc(-1 * var(--so-space-sm)) calc(-1 * var(--so-space-xs));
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
		min-height: 44px;
		max-width: 100%;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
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
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: 48px;
		padding-block: var(--so-space-sm);
		cursor: pointer;
		list-style: none;
		font-weight: var(--so-text-h3-weight);
	}
	.product-details__note-summary::-webkit-details-marker {
		display: none;
	}
	.product-details__note-mark {
		display: flex;
		align-items: center;
		height: 1lh;
		flex: none;
		color: var(--so-color-muted);
	}
	:where(.product-details--tone-inverse) .product-details__note-mark {
		color: inherit;
	}
	:where(.product-details__note[open]) .product-details__note-mark {
		color: inherit;
	}
	@media (hover: hover) {
		.product-details__note-summary:where(:hover) {
			color: var(--so-surface-ink, var(--so-color-brand));
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.product-details__note-body {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-xs) var(--so-space-md);
		max-width: 34em;
		color: var(--so-color-muted);
	}
	.product-details__note-text {
		margin: 0;
		white-space: pre-line;
	}
	:where(.product-details__note-body) :global(.product-details__note-link) {
		display: inline-block;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
		color: var(--so-surface-ink, var(--so-color-text));
		font-weight: var(--so-text-h3-weight);
	}
	:where(.product-details--tone-inverse) .product-details__note-body {
		color: inherit;
	}

	/* With no picture the built-in gallery steps aside: no empty frame, and the name and the details take one reading
	   column. A slot with other content stays in view even when its product has no pictures. */
	:where(.product-details__columns:has(.product-details__column--gallery > :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image))) > .product-details__column--gallery {
		display: none;
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-split .product-details__columns:has(.product-details__column--gallery > :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image))) > :is(.product-details__head, .product-details__column--details),
		:where(.product-details--layout-split) :where(.product-details__columns--unpictured) > .product-details__head,
		:where(.product-details--layout-split) :where(.product-details__columns--unpictured) > .product-details__column--details {
			grid-column: 1 / -1;
			max-width: 40rem;
			padding-inline-start: 0;
			margin-inline: auto;
			width: 100%;
		}
	}
	/* With no store connected, the product's own picture stands where its gallery will. */
	:where(.product-details__column--gallery) :global(.product-details__away-picture) {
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
	/* With something to say about it, the two words are the headline of the panel and the rules go. */
	.product-details__gone:where(.product-details__gone--told) {
		padding-block: 0;
		border: 0;
	}
	:where(.product-details__gone--told) .product-details__gone-note {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* What is nearest to it, seen: the picture stands beside the words. */
	.product-details__gone:where(.product-details__gone--pictured) {
		display: grid;
		grid-template-columns: clamp(5.5rem, 26%, 8rem) minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		column-gap: var(--so-space-md);
		justify-items: start;
	}
	:where(.product-details__gone--pictured) .product-details__gone-note {
		grid-column: 1 / -1;
	}
	:where(.product-details__gone--pictured) > .product-details__gone-picture {
		grid-column: 1;
		grid-row: 2 / span 2;
		display: block;
		width: 100%;
	}
	:where(.product-details__gone--pictured) :global(.product-details__gone-image) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.product-details__gone--pictured) > :global(.so-btn) {
		grid-column: 2;
	}
	@media (min-width: 768px) {
		/* On the counter's long bar the two words take the start and what is nearest stands after them. */
		.product-details__gone:where(.product-details__gone--pictured):where(.product-details--layout-counter *) {
			grid-template-columns: minmax(0, 5fr) 6rem minmax(0, 6fr);
			grid-template-rows: auto 1fr;
		}
		:where(.product-details--layout-counter .product-details__gone--pictured) > .product-details__gone-picture {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.product-details--layout-counter .product-details__gone--pictured) .product-details__gone-note {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		:where(.product-details--layout-counter .product-details__gone--pictured) > :global(:is(.product-details__gone-why, .so-btn)) {
			grid-column: 3;
		}
	}
	.product-details__gone-why {
		max-width: 26rem;
		text-wrap: pretty;
	}

	/* ---- The five trades ---------------------------------------------------------------------------------------------
	   One opening (the stage, its ground the width of the page) and what follows it (more). The stage's floor is a grid of
	   the name, the order, and the face: the picture and the fact, which each layout sets in its own proportion. */
	.product-details:where(.product-details--trade) {
		padding: 0;
	}
	.product-details__inner:where(.product-details--trade *) {
		gap: 0;
		max-width: none;
	}
	/* Loading, empty and error messages keep the page's gutter. */
	:where(.product-details--trade .product-details__inner) > :global(:not(.product-details__columns)) {
		margin: var(--so-space-xl) var(--so-container-gutter);
	}
	.product-details__columns:where(.product-details--trade *) {
		row-gap: 0;
	}
	.product-details__stage {
		/* Measured from the page rather than the column, so every bay starts on the header's line on a wide screen. */
		--stage-gutter: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2 - var(--so-space-campaign-inset, 0px)));
		margin-inline: var(--so-space-campaign-inset, 0px);
	}
	.product-details__stage:where(.product-details--layout-bay *, .product-details--layout-label *, .product-details--layout-counter *) {
		--so-color-muted: color-mix(in srgb, var(--so-color-text) 86%, var(--so-color-campaign, var(--so-color-surface-alt)));
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	.product-details__floor {
		--product-counter-gallery: 4;
		display: grid;
		width: 100%;
	}
	@media (max-width: 767.98px) {
		/* On a phone the price shares the name's line while there is room for both. */
		.product-details__head:where(.product-details__stage *) {
			flex-flow: row wrap;
			align-items: baseline;
			justify-content: space-between;
			column-gap: var(--so-space-md);
		}
		:where(.product-details__stage) :is(.product-details__trail, .product-details__vendor) {
			flex-basis: 100%;
			/* A long name ends in an ellipsis rather than widening the page. */
			min-width: 0;
		}
	}
	.product-details__order {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.product-details__buy {
		display: contents;
	}
	.product-details__buy:where(.product-details__stage *) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.product-details__face {
		--product-label-gallery: 3;
		--product-bay-gallery: 8;
		min-width: 0;
	}
	.product-details__statement,
	.product-details__statement-note {
		margin: 0;
		overflow-wrap: break-word;
	}
	.product-details__statement {
		font-family: var(--so-text-display-family);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	:where(.product-details--layout-split, .product-details--layout-stacked) .product-details__statement {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: none;
	}
	/* What follows the opening: the description in a larger voice, and beside it the facts and the answers. */
	.product-details__more {
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.product-details__facts {
		min-width: 0;
	}
	:where(.product-details__more, .product-details__copy) > :global(.shop-description) {
		max-width: 22em;
		font-size: calc(var(--so-text-h2-size) * 0.72);
		line-height: 1.35;
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	:where(.product-details__more, .product-details__copy) > :global(.shop-description > * + *) {
		margin-block-start: 0.7em;
	}
	@media (min-width: 900px) {
		.product-details__more {
			grid-template-columns: 5fr 6fr;
			column-gap: var(--so-space-3xl, 6rem);
			align-items: start;
		}
		.product-details__more:where(:has(> :global(.shop-description))) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl, 6rem)) * 5 / 11 * var(--product-description-scale) / 100)) minmax(0, 1fr);
		}
		/* With a description the facts and the answers share the column beside it; without one they stand side by side. */
		:where(.product-details__more:has(> :global(.shop-description))) > :is(.product-details__facts, .product-details__notes) {
			grid-column: 2;
		}
		:where(.product-details__more) > :global(.shop-description) {
			grid-row: 1 / span 2;
		}
		:where(.product-details__more) > .product-details__notes:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* Order on top: the whole order in one white band, then the garment as large as the page allows, the copy down its side.
	   One grid holds them all, so the opening's own boxes step aside. */
	.product-details__columns:where(.product-details--layout-order *) {
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-block: var(--so-space-md) var(--so-space-section);
	}
	.product-details__stage:where(.product-details--layout-order *) {
		display: contents;
	}
	:is(.product-details__head, .product-details__order):where(.product-details--layout-order *) {
		padding-inline: var(--so-container-gutter);
	}
	.product-details__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-inline: var(--so-container-gutter);
	}
	/* The store's own words are the catalogue's headline here: its first sentence large, the rest at reading size. */
	:where(.product-details__copy) > :global(:where(.shop-description) > :first-child) {
		font-size: calc(var(--so-text-h2-size) * 1.05);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: 1.16;
		text-wrap: balance;
	}
	:where(.product-details__copy) > :global(.shop-description > * + *) {
		margin-block-start: 0.9em;
		font-size: var(--so-text-lead-size);
	}
	:where(.product-details--layout-order) .product-details__statement {
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
	}
	.product-details__column--gallery:where(.product-details--layout-order *, .product-details--layout-bay *, .product-details--layout-counter *) {
		position: relative;
	}
	/* On another site's theme the store's controls can wrap by default. A single row keeps
	   the pictures clear of the product copy in each trade layout. */
	.product-details__column--gallery:where(.product-details--trade *) > :global(:where(.shop-gallery) > ul) {
		flex-wrap: nowrap;
		overflow-x: auto;
		padding: var(--so-space-2xs);
	}
	/* A picture that runs to an edge has no corners; its other pictures stand on it, at its foot. */
	:where(:is(.product-details--layout-order, .product-details--layout-bay, .product-details--layout-counter) .product-details__column--gallery) :global(:is(.shop-gallery__image, .product-details__away-picture)) {
		--so-radius-sm: 0px;
		--so-radius-picture: 0px;
	}
	:where(:is(.product-details--layout-order, .product-details--layout-bay, .product-details--layout-counter) .product-details__column--gallery) > :global(:where(.shop-gallery) > .shop-gallery__thumbnails) {
		position: absolute;
		inset-block-end: var(--so-space-md);
		inset-inline: var(--so-space-md);
	}
	@media (min-width: 768px) {
		.product-details__columns:where(.product-details--layout-order *) {
			/* Twelve columns for the owner's split, the first four drawn wider here, so that the name has room. */
			--order-track: calc((100% - 11 * var(--so-space-md)) / 12);
			grid-template-columns: repeat(4, calc((5 * var(--order-track) + var(--so-space-md)) / 4)) repeat(8, calc((7 * var(--order-track) - var(--so-space-md)) / 8));
			align-items: start;
			row-gap: var(--so-space-lg);
			padding-block-start: var(--so-space-lg);
		}
		.product-details__head:where(.product-details--layout-order *) {
			grid-column: 1 / span var(--product-order-name);
		}
		.product-details__order:where(.product-details--layout-order *) {
			grid-column: calc(var(--product-order-name) + 1) / -1;
			padding-inline-start: 0;
		}
		:where(.product-details--layout-order) .product-details__title {
			font-size: calc(var(--so-text-h1-size) * 1.08);
		}
		.product-details__column--gallery:where(.product-details--layout-order *),
		.product-details__copy {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.product-details__columns:where(.product-details--layout-order *) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.product-details__column--gallery:where(.product-details--layout-order *) {
			grid-column: 1 / span var(--product-order-gallery);
		}
		.product-details__copy {
			grid-column: calc(var(--product-order-gallery) + 1) / -1;
			align-self: stretch;
			justify-content: space-between;
			padding-block-start: var(--so-space-xs);
			padding-inline-start: var(--so-space-xl);
		}
		/* No picture: the copy takes its room, in two columns' width. */
		.product-details__copy:where(.product-details__stage:not(:has(.product-details__column--gallery)) + *, .product-details__stage:has(.product-details__column--gallery > :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image)) + *) {
			grid-column: 1 / span 8;
			padding-inline-start: var(--so-container-gutter);
		}
	}
	/* A long name beside the order, or over the measurement, is set smaller, so it reads in a few lines. */
	@media (min-width: 768px) {
		.product-details__title--long:where(.product-details--layout-order *) {
			font-size: calc(var(--so-text-h1-size) * 0.82);
		}
	}
	@media (min-width: 1024px) {
		.product-details__title--long:where(.product-details--layout-bay *) {
			font-size: calc(var(--so-text-h1-size) * 0.66);
		}
	}
	@media (min-width: 1100px) {
		/* Wide enough for the choices and the purchase side by side. */
		.product-details__order:where(.product-details--layout-order *, .product-details--layout-label *, .product-details--layout-counter *):where(:has(.product-details__buy)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(18rem, 20rem);
			grid-template-rows: auto 1fr;
			gap: var(--so-space-md) var(--so-space-xl);
			align-items: start;
		}
		/* Size beside colour, size beside grind: one row, so what stands under the order starts sooner. */
		.product-details__order:where(.product-details--layout-order *, .product-details--layout-counter *) {
			--options-flow: row wrap;
		}
		.product-details__buy:where(.product-details--layout-order *, .product-details--layout-label *, .product-details--layout-counter *) {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}

	/* Measured: one room in three bays, the piece standing between its size and its finish. */
	.product-details__floor:where(.product-details--layout-bay *) {
		gap: var(--so-space-md) 0;
		padding-block: var(--so-space-md) var(--so-space-xl);
	}
	:where(.product-details--layout-bay .product-details__floor) > .product-details__head,
	:where(.product-details--layout-bay .product-details__floor) > .product-details__order {
		padding-inline: var(--stage-gutter);
	}
	.product-details__face:where(.product-details--layout-bay *) {
		display: grid;
		/* Sixteen columns, so that eight twelfths of them are the eleven the piece stands on. */
		--bay-line: calc(17 - round(16 * var(--product-bay-gallery) / 12, 1));
		grid-template-columns: repeat(16, minmax(0, 1fr));
	}
	:where(.product-details--layout-bay .product-details__face) > .product-details__column--gallery {
		grid-column: var(--bay-line) / -1;
		grid-row: 1;
	}
	.product-details__fact:where(.product-details--layout-bay *) {
		grid-column: 1 / var(--bay-line);
		grid-row: 1;
		display: flex;
		flex-direction: column;
		justify-content: end;
		gap: var(--so-space-xs);
		padding-inline: var(--so-container-gutter) var(--so-space-xs);
	}
	:where(.product-details--layout-bay) .product-details__statement {
		/* A figure over its unit: as wide as the bay at every size of it. */
		font-size: calc(var(--so-text-stat-size) * 1.36);
		line-height: 0.86;
	}
	:where(.product-details--layout-bay) .product-details__statement--long {
		font-size: var(--so-text-h3-size);
		line-height: 1.2;
	}
	:where(.product-details--layout-bay) .product-details__statement-note {
		max-width: 16em;
		font-size: var(--so-text-small-size);
		line-height: 1.4;
		text-wrap: pretty;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		/* A tablet keeps the measurement beside the piece and sets the order under them in two halves. */
		:where(.product-details--layout-bay) .product-details__statement {
			font-size: calc(var(--so-text-stat-size) * 2.3);
		}
		:where(.product-details--layout-bay) .product-details__statement-note {
			font-size: var(--so-text-lead-size);
		}
		.product-details__order:where(.product-details--layout-bay *):where(:has(> :global(.shop-description))) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
			column-gap: var(--so-space-xl);
		}
		:where(.product-details--layout-bay .product-details__order) > :global(.shop-description) {
			grid-row: 1 / span 4;
		}
		:where(.product-details--layout-bay .product-details__order) > :global(:not(.shop-description)) {
			grid-column: 2;
		}
	}
	@media (min-width: 1024px) {
		.product-details__floor:where(.product-details--layout-bay *) {
			grid-template-columns: minmax(0, 3.2fr) minmax(0, calc(100% * 5 / 12.2 * var(--product-bay-picture-scale) / 100)) minmax(0, 4fr);
			grid-template-rows: auto 1fr;
			gap: 0;
			padding: 0;
		}
		.product-details__face:where(.product-details--layout-bay *) {
			display: contents;
		}
		:where(.product-details--layout-bay .product-details__floor) > .product-details__head {
			grid-column: 1;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--stage-gutter) var(--so-space-md);
		}
		.product-details__fact:where(.product-details--layout-bay *) {
			grid-column: 1;
			grid-row: 2;
			padding-block: var(--so-space-xl) var(--so-space-lg);
			padding-inline: var(--stage-gutter) var(--so-space-md);
		}
		:where(.product-details--layout-bay) .product-details__statement {
			font-size: calc(var(--so-text-stat-size) * 2.3);
		}
		:where(.product-details--layout-bay) .product-details__statement--long {
			font-size: var(--so-text-h2-size);
		}
		:where(.product-details--layout-bay) .product-details__statement-note {
			font-size: var(--so-text-lead-size);
		}
		.product-details__column--gallery:where(.product-details--layout-bay *) {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.product-details--layout-bay .product-details__floor) > .product-details__order {
			grid-column: 3;
			grid-row: 1 / span 2;
			justify-content: end;
			padding-block: var(--so-space-lg);
			padding-inline: var(--so-space-xl) var(--stage-gutter);
		}
		/* What it is at the top of the room, the choices on its floor. */
		:where(.product-details--layout-bay .product-details__order) > :global(.shop-description) {
			margin-block-end: auto;
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
		}
	}

	/* Label: a white sheet on the campaign ground, the ingredients its largest words. */
	.product-details__floor:where(.product-details--layout-label *) {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding: var(--so-space-sm);
	}
	:where(.product-details--layout-label .product-details__floor) > * {
		padding-inline: var(--so-space-md);
		background: var(--so-color-surface);
	}
	:where(.product-details--layout-label .product-details__floor) > .product-details__head {
		padding-block: var(--so-space-md);
	}
	.product-details__face:where(.product-details--layout-label *) {
		display: flow-root;
	}
	:where(.product-details--layout-label .product-details__face) > .product-details__column--gallery {
		float: inline-start;
		width: min(38%, 15rem);
		margin-inline-end: var(--so-space-md);
		margin-block-end: var(--so-space-sm);
	}
	:where(.product-details--layout-label) .product-details__statement {
		font-size: calc(var(--so-text-h2-size) * 0.82);
		line-height: 1.2;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: none;
		text-wrap: wrap;
	}
	:where(.product-details--layout-label .product-details__fact) > :global(.shop-description) {
		font-size: calc(var(--so-text-h2-size) * 0.85);
		line-height: 1.3;
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.product-details--layout-label) .product-details__statement-note {
		margin-block-start: var(--so-space-sm);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	:where(.product-details--layout-label .product-details__floor) > .product-details__order {
		padding-block: var(--so-space-lg) var(--so-space-md);
	}
	@media (min-width: 768px) {
		.product-details__floor:where(.product-details--layout-label *) {
			padding: var(--so-space-lg) var(--so-container-gutter);
		}
		:where(.product-details--layout-label .product-details__floor) > * {
			padding-inline: var(--so-space-xl);
		}
		:where(.product-details--layout-label .product-details__floor) > .product-details__head {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: baseline;
			padding-block: var(--so-space-lg);
		}
		:where(.product-details--layout-label) .product-details__trail {
			grid-column: 1 / -1;
		}
		:where(.product-details--layout-label) .product-details__statement {
			font-size: calc(var(--so-text-h2-size) * 1.34);
		}
		:where(.product-details--layout-label) .product-details__title {
			font-size: calc(var(--so-text-display-size) * 1.06);
			line-height: var(--so-text-display-line-height);
		}
		.product-details__face:where(.product-details--layout-label *) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--product-label-gallery) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.product-details--layout-label .product-details__face) > .product-details__column--gallery {
			float: none;
			width: auto;
			margin: 0;
		}
	}

	/* The picture floats beside the ingredients. Put extra angles under both so ten pictures
	   never keep the buying controls a screen away. */
	@media (max-width: 767.98px) {
		.product-details__face:where(.product-details--layout-label *):where(:has(> .product-details__column--gallery > :global(.shop-gallery > .shop-gallery__thumbnails))) {
			position: relative;
			padding-block-end: calc(60px + var(--so-space-lg));
		}
		:where(.product-details--layout-label .product-details__face > .product-details__column--gallery) > :global(:where(.shop-gallery) > .shop-gallery__thumbnails) {
			position: absolute;
			inset-block-end: 0;
			inset-inline: var(--so-space-md);
		}
	}

	/* Test bench. The figure sits on the shop's picture mat. The socket or fit is printed between
	   two rules, immediately over the order. A separate gallery slot keeps its own proportions. */
	:where(.product-details--layout-bench) .product-details__inner {
		container: equipment / inline-size;
	}
	.product-details__bench {
		--bench-share: 5;
		--bench-inset: clamp(var(--so-space-md), 4cqi, var(--so-space-section));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	:where(.product-details--tone-default) .product-details__bench {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		color: var(--so-color-text);
		--so-color-muted: color-mix(in srgb, var(--so-color-text) 88%, var(--so-color-campaign, var(--so-color-surface-alt)));
	}
	:where(.product-details__bench) .product-details__title {
		overflow-wrap: anywhere;
	}
	:where(.product-details__bench) .product-details__head {
		padding: var(--so-space-md) min(var(--so-container-gutter), 6cqi);
	}
	:where(.product-details__bench) .product-details__order {
		padding: var(--so-space-lg) min(var(--so-container-gutter), 6cqi);
	}
	:where(.product-details__bench) .product-details__column--gallery {
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
		align-self: stretch;
		justify-content: center;
	}
	:where(.product-details__bench) :global(:is(.shop-gallery__image, .product-details__away-picture)) {
		aspect-ratio: 4 / 5;
		object-fit: contain;
		--gallery-fit: contain;
		border-radius: 0;
	}
	:where(.product-details__bench) .product-details__fact {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		padding-block: var(--so-space-md);
		border-block: 2px solid currentColor;
	}
	:where(.product-details__bench) .product-details__statement {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: none;
		overflow-wrap: anywhere;
	}
	:where(.product-details__bench) .product-details__statement-note {
		flex: 1 1 14em;
		min-width: 0;
		max-width: 34em;
		overflow-wrap: anywhere;
	}
	:where(.product-details__bench) .product-details__column--gallery:where(:has(> :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image))) {
		display: none;
	}
	@container equipment (min-width: 48rem) {
		.product-details__bench {
			--bench-columns: max(2, var(--so-grid-columns));
			--bench-line: calc(round(max(1, min(var(--bench-columns) - 1, var(--bench-columns) * var(--bench-share) / 12)), 1) + 1);
			grid-template-columns: repeat(var(--bench-columns), minmax(0, 1fr));
			grid-template-rows: minmax(0, 1fr) auto auto minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.product-details__bench) .product-details__column--gallery {
			grid-row: 1 / -1;
			grid-column: 1 / var(--bench-line);
		}
		:where(.product-details__bench) :is(.product-details__head, .product-details__order) {
			grid-column: var(--bench-line) / -1;
			padding-inline: max(0px, calc(var(--bench-inset) - var(--so-grid-gutter))) max((100cqi - var(--so-container-content)) / 2, var(--bench-inset));
		}
		:where(.product-details__bench) .product-details__head {
			grid-row: 2;
			padding-block: var(--so-space-lg) 0;
		}
		:where(.product-details__bench) .product-details__order {
			grid-row: 3;
		}
		:where(.product-details__bench) .product-details__title {
			font-size: var(--so-text-h1-size);
		}
		:where(.product-details__columns--unpictured .product-details__bench) :is(.product-details__head, .product-details__order),
		:where(.product-details__bench:has(.product-details__column--gallery > :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image))) :is(.product-details__head, .product-details__order) {
			grid-column: 1 / -1;
			width: 100%;
			max-width: 46rem;
			margin-inline: auto;
			padding-inline: min(var(--so-container-gutter), 6cqi);
		}
	}

	/* Counter: the tasting notes over the page, the bag beside them, and the order on a dark counter below. */
	/* Twelve columns, of which the picture takes the owner's share from the far side. On a phone they are drawn so that
	   three to six of them give it 30, 40, 45 and 50 hundredths of the page: the notes always keep half. */
	.product-details__floor:where(.product-details--layout-counter *) {
		--counter-line: calc(13 - var(--product-counter-gallery));
		grid-template-columns: repeat(6, minmax(0, 25fr)) repeat(2, minmax(0, 15fr)) repeat(4, minmax(0, 30fr));
	}
	:where(.product-details--layout-counter .product-details__floor) > .product-details__head {
		grid-column: 1 / -1;
		grid-row: 1;
		padding-block: var(--so-space-md);
		padding-inline: var(--stage-gutter);
	}
	/* The picture and the notes stand on the floor's own columns. */
	.product-details__face:where(.product-details--layout-counter *) {
		display: contents;
	}
	:where(.product-details--layout-counter .product-details__face) > .product-details__column--gallery {
		grid-column: var(--counter-line) / -1;
		grid-row: 2;
		align-self: end;
	}
	.product-details__fact:where(.product-details--layout-counter *) {
		grid-column: 1 / var(--counter-line);
		grid-row: 2;
		align-self: end;
		padding-block-end: var(--so-space-md);
		padding-inline: var(--stage-gutter) var(--so-space-sm);
	}
	:where(.product-details--layout-counter) .product-details__statement {
		font-size: var(--so-text-display-size);
		line-height: 0.94;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: wrap;
	}
	:where(.product-details--layout-counter) .product-details__statement--long {
		font-size: var(--so-text-h2-size);
	}
	:where(.product-details--layout-counter) .product-details__statement-note {
		margin-block-start: var(--so-space-sm);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
	}
	:where(.product-details--layout-counter .product-details__floor) > .product-details__order {
		grid-column: 1 / -1;
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-block: var(--so-space-lg);
		padding-inline: var(--stage-gutter);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.product-details--layout-counter .product-details__order) :is(.product-details__help, .product-details__assure),
	:where(.product-details--layout-counter .product-details__order) :global(:is(.product-details__help-link, .product-details__assure-link)) {
		color: inherit;
	}
	@media (min-width: 768px) {
		:where(.product-details--layout-counter) .product-details__statement {
			font-size: calc(var(--so-text-display-size) * 1.5);
		}
		:where(.product-details--layout-counter) .product-details__statement--long {
			font-size: var(--so-text-h1-size);
		}
		/* The name and the notes hang at the start; the picture runs the height of the poster, to the page's edge. */
		.product-details__floor:where(.product-details--layout-counter *) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.product-details--layout-counter .product-details__floor) > .product-details__head {
			grid-column: 1 / var(--counter-line);
			padding-block: var(--so-space-lg) var(--so-space-xl);
		}
		.product-details__fact:where(.product-details--layout-counter *) {
			padding-block-end: var(--so-space-lg);
		}
		:where(.product-details--layout-counter .product-details__face) > .product-details__column--gallery {
			grid-row: 1 / span 2;
			align-self: stretch;
		}
	}

	/* No tasting notes: the name is the poster. */
	:where(.product-details--layout-counter .product-details__stage:not(:has(.product-details__statement))) .product-details__title {
		font-size: calc(var(--so-text-display-size) * 1.15);
		line-height: 1;
	}
	@media (max-width: 1023.98px) {
		/* A small picture keeps clear of its thumbnails: they stand under it. */
		:where(:is(.product-details--layout-bay, .product-details--layout-counter) .product-details__column--gallery) > :global(:where(.shop-gallery) > .shop-gallery__thumbnails) {
			position: static;
			padding-block-end: var(--so-space-xs);
		}
	}

	@media (max-width: 429.98px) {
		/* Beside its picture on a phone, the longest tasting note keeps its comma. */
		:where(.product-details--layout-counter) .product-details__statement:where(:not(.product-details__statement--long)) {
			font-size: calc(var(--so-text-display-size) * 0.84);
		}
	}
	@media (max-width: 359.98px) {
		/* The narrowest phones: a unit and a long ingredient stay whole words. */
		:where(.product-details--layout-bay) .product-details__statement:where(:not(.product-details__statement--long)) {
			font-size: calc(var(--so-text-stat-size) * 1.05);
		}
		:where(.product-details--layout-counter) .product-details__statement {
			font-size: var(--so-text-h2-size);
		}
		:where(.product-details--layout-label) .product-details__statement {
			font-size: var(--so-text-lead-size);
		}
		:where(.product-details--layout-label .product-details__face) > .product-details__column--gallery {
			width: 30%;
		}
	}

	/* No picture: the fact takes its room. */
	.product-details__column--gallery:where(.product-details__face *):where(:has(> :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image))) {
		display: none;
	}
	.product-details__fact:where(.product-details__face:has(> .product-details__column--gallery > :global(:is(.product-gallery, .shop-gallery):only-child div.shop-gallery__image)) *),
	.product-details__fact:where(.product-details__columns--unpictured .product-details__stage *) {
		grid-column: 1 / -1;
	}
</style>
