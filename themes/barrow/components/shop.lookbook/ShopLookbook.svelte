<script>
	/** One uncropped photograph and its key. Each number leads to a row, even on a page without a store. */
	import { has } from '../runtime/util.js';
	import { picture, productGrid, shopOn } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'In the picture',
		headingLevel = 'h2',
		lead = '',
		image = { src: null, alt: '' },
		caption = '',
		products = [],
		showPins = true,
		showPictures = true,
		showPrices = true,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_layout = 'beside',
		variant_tone = 'default',
		so_text,
		so_px,
		so_oi,
		so_o,
		so_id,
		so_appear,
		so_stagger,
		so_eager = false,
		class: className = ''
	} = $props();

	const text = visitorText();
	const uid = $props.id();
	const grid = productGrid(() => ({ source: 'manual', products, pageSize: 48 }));
	const hasStoreRows = $derived(shopOn && products.some((item) => item.product || (grid.sampled && has(item.sampleHandle))));
	const title = $derived(has(heading) || has(lead) || has(eyebrow));

	// Keep each pin tied to its own product if another is missing or the store answers out of order.
	// A sample handle is for a kit preview alone. The live store only receives products the owner picked.
	const rows = $derived.by(() => {
		const result = new Map();
		for (const item of products) {
			const product = !hasStoreRows ? null : grid.products.find((p) => item.product
				? item.product.id === p.id
				: grid.sampled && !grid.unreached && p.handle === item.sampleHandle?.trim());
			// A missing or deleted live product must never borrow the piece that was here before it.
			if (item.product && !product) continue;
			const name = product?.title || item.name;
			if (!has(name)) continue;
			const range = product?.priceRange;
			const money = range?.minVariantPrice;
			const from = !!money && !!range.maxVariantPrice && money.amount !== range.maxVariantPrice.amount;
			result.set(item.id, {
				product, name, money, from,
				// SoLink resolves both the shop route and the author's link against the site base.
				link: product ? { href: `/products/${encodeURIComponent(product.handle)}` } : item.link,
				compareAt: from ? null : product?.compareAtPriceRange?.maxVariantPrice,
				photo: product && picture(product.featuredImage, '4.5rem'),
				number: result.size + 1
			});
		}
		return result;
	});

	// The coordinates are measured on the photograph, so the horizontal axis stays physical in RTL.
	// Leave a clear 44px target around each pin. If two would touch, keep the first and both rows.
	let width = $state(0);
	let height = $state(0);
	let current = $state(null);
	const pins = $derived.by(() => {
		if (!showPins || !has(image)) return [];
		const w = width || 280;
		const h = height || 140;
		if (w < 44 || h < 44) return [];
		const coordinate = (size, value) => Math.max(22, Math.min(size - 22, size * (value ?? 50) / 100));
		const result = [];
		for (const item of products) {
			const row = rows.get(item.id);
			if (!row) continue;
			const x = coordinate(w, item.x);
			const y = coordinate(h, item.y);
			if (!result.some((p) => Math.abs(p.x - x) < 44 && Math.abs(p.y - y) < 44)) {
				result.push({ x, y, item, number: row.number, name: row.name });
			}
		}
		return result;
	});

	function visit(event) {
		if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
		const target = document.getElementById(event.currentTarget.hash.slice(1));
		if (!target) return;
		event.preventDefault();
		target.focus({ preventScroll: true });
		target.scrollIntoView({ block: 'nearest' });
	}
</script>

<section
	class={['lookbook', 'so-section', `lookbook--tone-${variant_tone}`, `lookbook--layout-${variant_layout}`, !has(image) && 'lookbook--no-picture', !rows.size && !hasStoreRows && 'lookbook--no-list', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['lookbook__inner', so_o?.container]}>
		{#if title}
			<div class={['lookbook__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['lookbook__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['lookbook__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['lookbook__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		<figure class={['lookbook__scene', so_o?.scene]}>
			<div class="lookbook__photo" bind:clientWidth={width} bind:clientHeight={height}>
				<SoImage {image} eager={so_eager} sizes={['wide', 'window'].includes(variant_layout) ? '100vw' : '(min-width: 58rem) 58vw, 100vw'} class={['lookbook__image', so_o?.image]} />
				{#each pins as pin (pin.item.id)}
					<a
						href={`#${uid}-piece-${pin.item.id}`}
						class={['lookbook__pin', current === pin.item.id && 'lookbook__pin--active']}
						style:--pin-x={`${pin.item.x ?? 50}%`}
						style:--pin-y={`${pin.item.y ?? 50}%`}
						onpointerenter={() => current = pin.item.id} onpointerleave={() => current = null}
						onfocus={() => current = pin.item.id} onblur={() => current = null}
						onclick={visit}
					>
						<span class="lookbook__number">{pin.number}</span>
						<span class="so-visually-hidden"> {pin.name}</span>
					</a>
				{/each}
			</div>
			{#if has(image) && has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['lookbook__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
		{#if rows.size || hasStoreRows}
			<div class={['lookbook__key', so_o?.key]}>
				{#if hasStoreRows}
					<ShopNote
						status={grid.unreached ? 'error' : grid.status} empty={!rows.size} retry={grid.retry}
						{loadingMessage} {emptyMessage} {errorMessage} {retryLabel}
					/>
				{/if}
				{#if rows.size}
					<ol class={['lookbook__items', so_o?.list]}>
						{#each products as item (item.id)}
							{@const row = rows.get(item.id)}
							{#if row}
								<li
									id={`${uid}-piece-${item.id}`} tabindex="-1"
									class={['lookbook__item', current === item.id && 'lookbook__item--active', so_o?.item, so_oi?.[item.id]?.item]}
									onpointerenter={() => current = item.id} onpointerleave={() => current = null}
									onfocusin={() => current = item.id} onfocusout={() => current = null}
								>
									<SoLink card="div" link={row.link} class="lookbook__row">
										{#if pins.length}<span class="lookbook__index" aria-hidden="true">{row.number}</span>{/if}
										{#if showPictures && (row.photo || (!item.product && has(item.image)))}
											<span class="lookbook__swatch">
												{#if row.photo}
													<img class={['lookbook__thumb', so_o?.thumb, so_oi?.[item.id]?.thumb]} {...row.photo} alt="" loading="lazy" decoding="async" />
												{:else}
													<SoImage image={item.image} sizes="auto, 4.5rem" frame={so_px?.thumb} class={['lookbook__thumb', so_o?.thumb, so_oi?.[item.id]?.thumb]} />
												{/if}
											</span>
										{/if}
										<div class="lookbook__details">
											<div class={['lookbook__name', so_o?.name, so_oi?.[item.id]?.name]}>
												{#if row.product}
													{row.name}
												{:else}
													<span data-so-text={so_text?.('products.name', item.id)}>{row.name}</span>
												{/if}
											</div>
											{#if has(item.note)}<p class={['lookbook__note', so_o?.note, so_oi?.[item.id]?.note]} data-so-text={so_text?.('products.note', item.id)}>{item.note}</p>{/if}
											{#if row.product}
												<div class={['lookbook__terms', so_o?.terms, so_oi?.[item.id]?.terms]}>
													{#if showPrices}<ShopPrice money={row.money} compareAt={row.compareAt} from={row.from} />{/if}
													{#if !row.product.availableForSale}<span>{text().shopSoldOut}</span>{/if}
												</div>
											{/if}
										</div>
									</SoLink>
								</li>
							{/if}
						{/each}
					</ol>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.lookbook {
		container: look / inline-size;
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.lookbook:where(.lookbook--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.lookbook:where(.lookbook--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.lookbook__inner {
		--picture-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		align-items: start;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.lookbook__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.lookbook__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.lookbook--tone-inverse) .lookbook__eyebrow {
		color: var(--so-color-accent);
	}
	.lookbook__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.lookbook__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.lookbook--tone-inverse) .lookbook__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.lookbook__scene {
		margin: 0;
		min-width: 0;
	}
	.lookbook__photo {
		position: relative;
	}
	:where(.lookbook__photo) :global(.lookbook__image) {
		display: block;
		width: 100%;
		height: auto;
	}
	.lookbook__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		margin-block-start: var(--so-space-xs);
	}

	/* A contrasting stop on either light or dark photographs, with a larger hit area. */
	.lookbook__pin {
		position: absolute;
		inset-inline-start: clamp(0px, var(--pin-x) - 22px, 100% - 44px);
		inset-block-start: clamp(0px, var(--pin-y) - 22px, 100% - 44px);
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		text-decoration: none;
	}
	.lookbook__pin:where(:dir(rtl)) {
		inset-inline-start: auto;
		inset-inline-end: clamp(0px, var(--pin-x) - 22px, 100% - 44px);
	}
	.lookbook__number, .lookbook__index {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		display: grid;
		place-items: center;
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
		border-radius: var(--so-radius-pill);
	}
	.lookbook__number {
		width: clamp(26px, 5cqi, 32px);
		aspect-ratio: 1;
		background: var(--so-color-background);
		color: var(--so-color-text);
		border: 1px solid;
	}
	:where(.lookbook__pin:focus, .lookbook__pin--active) .lookbook__number {
		background: var(--so-color-text);
		color: var(--so-color-background);
	}
	.lookbook__pin:where(:focus-visible) {
		outline: 2px solid var(--so-color-text);
		outline-offset: -4px;
		border-radius: var(--so-radius-pill);
	}
	:where(.lookbook__pin:focus-visible) .lookbook__number {
		outline: 2px solid var(--so-color-background);
		outline-offset: 3px;
	}

	.lookbook__key {
		min-width: 0;
	}
	.lookbook__items {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.lookbook__item {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		min-height: 48px;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		container: piece / inline-size;
	}
	.lookbook__index {
		flex: none;
		inline-size: 2em;
		aspect-ratio: 1;
		border: 1px solid;
	}
	:where(.lookbook__item--active, .lookbook__item:focus-within, .lookbook__item:target) .lookbook__index {
		background: var(--so-color-text);
		color: var(--so-color-background);
	}
	:where(.lookbook--tone-inverse :is(.lookbook__item--active, .lookbook__item:focus-within, .lookbook__item:target)) .lookbook__index {
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	.lookbook__swatch {
		flex: none;
		inline-size: clamp(3rem, 20cqi, 4.5rem);
		aspect-ratio: 4 / 5;
		overflow: clip;
		background: var(--so-color-surface-alt);
	}
	:where(.lookbook__swatch) :global(.lookbook__thumb) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.lookbook__details {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: var(--so-space-xs);
	}
	.lookbook__name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-weight: var(--so-text-h3-weight);
	}
	.lookbook__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.lookbook__terms {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
		font-weight: var(--so-text-h3-weight);
	}
	.lookbook__terms:where(:empty) {
		display: none;
	}
	:where(.lookbook__item) :global(.lookbook__row) {
		display: flex;
		flex: 1;
		align-items: center;
		gap: inherit;
		min-width: 0;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:global(:where(a.lookbook__row)) .lookbook__name {
		text-decoration: underline;
		text-underline-offset: 0.22em;
		text-decoration-thickness: 1px;
	}
	@media (hover: hover) {
		:global(:where(a.lookbook__row:hover)) .lookbook__name {
			text-decoration-thickness: 2px;
		}
	}
	@container piece (width < 17rem) {
		.lookbook__swatch {
			display: none;
		}
	}
	@container piece (min-width: 24rem) {
		.lookbook__details {
			grid-template-columns: minmax(0, 1fr) fit-content(40%);
			column-gap: var(--so-space-sm);
		}
		.lookbook__note {
			grid-column: 1;
		}
		.lookbook__terms {
			grid-row: 1 / span 2;
			grid-column: 2;
			flex-direction: column;
			align-items: end;
			align-self: center;
			text-align: end;
		}
	}

	/* Keep the picture whole at every size. A wide scene has a horizontal key below it. */
	:where(.lookbook--layout-wide, .lookbook--layout-window, .lookbook--no-picture) .lookbook__items {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		column-gap: var(--so-grid-gutter);
	}
	/* A shop window joins its title band to the edge-to-edge scene. Only the title and key take gutters. */
	.lookbook:where(.lookbook--layout-window) {
		padding-inline: var(--so-space-campaign-inset, 0px);
		padding-block-start: var(--so-space-campaign-inset, 0px);
	}
	:where(.lookbook--layout-window) .lookbook__inner {
		max-width: none;
		gap: 0;
	}
	:where(.lookbook--layout-window) .lookbook__intro {
		padding: clamp(var(--so-space-lg), 4cqi, var(--so-space-section)) var(--so-container-gutter);
		max-width: none;
	}
	:where(.lookbook--layout-window.lookbook--tone-default) .lookbook__intro {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	:where(.lookbook--layout-window.lookbook--tone-default) :is(.lookbook__lead, .lookbook__eyebrow) {
		color: inherit;
	}
	:where(.lookbook--layout-window) .lookbook__lead {
		max-width: 36em;
	}
	:where(.lookbook--layout-window) :is(.lookbook__caption, .lookbook__key) {
		padding-inline: var(--so-container-gutter);
	}
	:where(.lookbook--layout-window) .lookbook__key {
		margin-block-start: var(--so-space-md);
	}
	@container look (min-width: 54rem) {
		:where(.lookbook--layout-window) .lookbook__intro:where(:has(.lookbook__heading):has(.lookbook__lead)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.lookbook--layout-window .lookbook__intro:has(.lookbook__heading):has(.lookbook__lead)) .lookbook__heading {
			grid-column: 1;
		}
		:where(.lookbook--layout-window .lookbook__intro:has(.lookbook__heading):has(.lookbook__lead)) .lookbook__lead {
			grid-column: 2;
		}
		:where(.lookbook--layout-beside, .lookbook--layout-end) .lookbook__inner:where(:has(.lookbook__key, .lookbook__intro)) {
			--columns: max(2, var(--so-grid-columns));
			--span: round(max(1, min(var(--columns) - 1, var(--columns) * var(--picture-share) / 12)), 1);
			--edge: calc(var(--span) + 1);
			grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
		}
		:where(.lookbook--layout-end) .lookbook__inner {
			--edge: calc(var(--columns) - var(--span) + 1);
		}
		:where(.lookbook:not(.lookbook--layout-wide, .lookbook--layout-window, .lookbook--no-picture)) .lookbook__scene {
			grid-column: 1 / var(--edge);
			grid-row: 1 / span 2;
		}
		:where(.lookbook:not(.lookbook--layout-wide, .lookbook--layout-window, .lookbook--no-picture)) :is(.lookbook__intro, .lookbook__key) {
			grid-column: var(--edge) / -1;
		}
		:where(.lookbook--layout-end:not(.lookbook--no-picture)) .lookbook__scene {
			grid-column: var(--edge) / -1;
		}
		:where(.lookbook--layout-end:not(.lookbook--no-picture)) :is(.lookbook__intro, .lookbook__key) {
			grid-column: 1 / var(--edge);
		}
		:where(.lookbook--no-picture) .lookbook__inner {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto;
		}
	}
	:global(:where(html:not([data-so-editing]))) :where(.lookbook--no-picture) .lookbook__scene,
	:global(:where(html:not([data-so-editing]))) .lookbook:where(.lookbook--no-picture.lookbook--no-list:not(:has(.lookbook__intro))) {
		display: none;
	}
</style>
