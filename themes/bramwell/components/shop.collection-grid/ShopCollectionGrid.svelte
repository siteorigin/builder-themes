<script>
	/**
	 * Collection covers under a single rule, or an index with an item number down the start margin.
	 * A missing cover carries the number or initial at display size. When there are no pictures the names stand alone.
	 * One real link around the image and text keeps the whole plate reachable by keyboard or touch.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Browse the ranges',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		showDescription = false,
		imageShape = 'landscape',
		fitImage = false,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const list = collectionList(() => ({ collections, count }));
	const found = $derived(list.value ?? []);
	const index = $derived(variant_layout === 'index');
	const covers = $derived(imageShape !== 'none' && found.some(item => picture(item.image)));
	const sizes = $derived(index ? '25vw' : variant_layout === 'two-columns' ? '(min-width: 400px) 50vw, 100vw'
		: variant_layout === 'four-columns' ? '(min-width: 1024px) 25vw, (min-width: 400px) 50vw, 100vw'
		: '(min-width: 800px) 33vw, (min-width: 400px) 50vw, 100vw');
</script>

<section
	class={[
		'collection-grid', 'so-section',
		`collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`,
		`collection-grid--image-${imageShape}`, fitImage && 'collection-grid--fit',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['collection-grid__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['collection-grid__intro', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class="collection-grid__label">
						{#if has(eyebrow)}<p class={['collection-grid__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ShopNote
			status={list.status === 'idle' ? 'none' : list.status} empty={!found.length} sampled={list.unreached} retry={list.retry}
			loadingMessage={loadingMessage.trim()}
			emptyMessage={emptyMessage.trim() || (list.status === 'idle' ? text().shopUnavailable : '')}
			errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
		/>
		{#if found.length}
			<ul class={['collection-grid__grid', so_o?.grid]}>
				{#each found as item, i (item.id)}
					{@const image = covers && picture(item.image, sizes)}
					{@const number = String(i + 1).padStart(2, '0')}
					<li>
						<a class={['collection-grid__card', so_o?.card]} href={collectionHref(item.handle)}>
							{#if index}<span class="collection-grid__number" aria-hidden="true">{number}</span>{/if}
							{#if covers}
								<span class="collection-grid__plate">
									{#if image}
										<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />
									{:else}
										<span class="collection-grid__missing" aria-hidden="true">{index ? Array.from(item.title.trim())[0] ?? number : number}</span>
									{/if}
								</span>
							{/if}
							<span class="collection-grid__copy">
								<span class={['collection-grid__title', so_o?.cardTitle]}>{item.title}</span>
								{#if showDescription && has(item.description)}
									<span class={['collection-grid__description', so_o?.description]}>{item.description}</span>
								{/if}
							</span>
							<span class="collection-grid__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
		align-content: center;
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.collection-grid :global(p:where(.shop-note__text--quiet)) {
		color: inherit;
	}
	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: collection-grid / inline-size;
	}

	/* One rule across the heading and its explanation. A heading alone can use the whole line. */
	.collection-grid__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.collection-grid__label {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
	}
	.collection-grid__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.collection-grid__heading {
		max-width: 29ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.collection-grid__lead {
		max-width: 52ch;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__eyebrow,
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: inherit;
	}
	@container collection-grid (min-width: 46rem) {
		.collection-grid__intro:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		}
	}

	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container collection-grid (min-width: 22rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container collection-grid (min-width: 46rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container collection-grid (min-width: 56rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	:where(.collection-grid--layout-index) .collection-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	.collection-grid__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-content: start;
		gap: var(--so-space-sm);
		height: 100%;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	.collection-grid__plate {
		grid-column: 1 / -1;
		overflow: clip;
		border-radius: var(--so-radius-sm);
		container-type: inline-size;
	}
	.collection-grid__image,
	.collection-grid__missing {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		background: var(--so-color-surface-alt);
	}
	:where(.collection-grid--image-portrait) .collection-grid__image,
	:where(.collection-grid--image-portrait) .collection-grid__missing {
		aspect-ratio: 4 / 5;
	}
	:where(.collection-grid--image-square) .collection-grid__image,
	:where(.collection-grid--image-square) .collection-grid__missing {
		aspect-ratio: 1;
	}
	:where(.collection-grid--fit) .collection-grid__image {
		object-fit: contain;
	}
	.collection-grid__missing {
		display: grid;
		place-items: center;
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		font-size: min(28cqi, var(--so-text-display-size));
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
	}
	:where(.collection-grid--tone-inverse) .collection-grid__missing {
		color: var(--so-color-text);
		background: var(--so-color-surface-alt);
	}
	.collection-grid__copy {
		display: grid;
		gap: var(--so-space-xs);
	}
	.collection-grid__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-underline-offset: 0.2em;
	}
	.collection-grid__description {
		max-width: 54ch;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.collection-grid__arrow {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.25em;
		height: 1.8em;
	}
	:where(.collection-grid__arrow:dir(rtl)) :global(.so-icon) {
		transform: scaleX(-1);
	}
	.collection-grid__number {
		color: var(--so-color-brand);
		font-weight: var(--so-text-button-weight);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__number {
		color: inherit;
	}
	:where(.collection-grid--layout-index) .collection-grid__card {
		grid-template-columns: 2.5ch minmax(0, 1fr) auto;
		align-items: center;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}
	:where(.collection-grid--layout-index) .collection-grid__card:where(:has(.collection-grid__plate)) {
		grid-template-columns: 2.5ch minmax(0, 1fr) 22%;
	}
	:where(.collection-grid--layout-index) .collection-grid__plate {
		grid-column: 3;
		grid-row: 1;
	}
	@container collection-grid (width < 30rem) {
		:where(.collection-grid--layout-index) .collection-grid__card {
			gap: var(--so-space-xs);
		}
		:where(.collection-grid--layout-index) .collection-grid__title {
			font-size: var(--so-text-h4-size, var(--so-text-lead-size));
			text-decoration: underline;
			text-decoration-color: color-mix(in srgb, currentColor 36%, transparent);
		}
		:where(.collection-grid--layout-index .collection-grid__card:has(.collection-grid__plate)) .collection-grid__arrow {
			display: none;
		}
	}
	@container collection-grid (min-width: 30rem) {
		:where(.collection-grid--layout-index) .collection-grid__card:where(:has(.collection-grid__plate)) {
			grid-template-columns: 3ch minmax(0, 22%) minmax(0, 1fr) auto;
			gap: var(--so-space-lg);
		}
		:where(.collection-grid--layout-index) .collection-grid__plate {
			grid-column: auto;
			grid-row: auto;
		}
	}
	:where(.collection-grid__card:focus-visible) .collection-grid__title {
		text-decoration: underline;
	}
	@media (hover: hover) {
		:where(.collection-grid__card:hover) .collection-grid__title {
			text-decoration: underline;
		}
	}
</style>
