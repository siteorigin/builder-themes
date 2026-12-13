<script>
	/**
	 * Collections supplied by the store. The whole card is a link with a visible title below the art.
	 * A numbered plate stands in for a missing cover, even when the folios are off.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture, shopOn } from '../runtime/shop.svelte.js';

	let {
		heading = 'Browse by collection',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		showNumbers = true,
		imageShape = 'book',
		mobileColumns = 'two',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const list = collectionList(() => ({ collections, count }));
	const found = $derived(list.value ?? []);
</script>

{#if shopOn || has(emptyMessage)}
	<section
		class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, mobileColumns === 'one' && 'collection-grid--single', `collection-grid--shape-${imageShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', so_o?.container]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			<ShopNote status={shopOn ? list.status : 'none'} empty={!found.length} sampled={list.unreached} retry={list.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if found.length}
				<ul role="list" class={['collection-grid__grid', so_o?.grid]}>
					{#each found as item, index (item.id)}
						{@const image = imageShape === 'text' ? null : picture(item.image, '(min-width: 1024px) 33vw, 50vw')}
						{@const folio = String(index + 1).padStart(2, '0')}
						<li>
							<a class={['collection-grid__card', so_o?.card]} href={collectionHref(item.handle)}>
								{#if image}
									<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />
								{:else if imageShape !== 'text'}
									<span aria-hidden="true" class={['collection-grid__image', 'collection-grid__plate', so_o?.cardImage]}>{folio}</span>
								{/if}
								<span class="collection-grid__caption">
									{#if showNumbers}<span aria-hidden="true" class={['collection-grid__folio', so_o?.folio]}>{folio}</span>{/if}
									<span class={['collection-grid__title', so_o?.cardTitle]}>{item.title}</span>
								</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.collection-grid) {
		--collection-grid-muted: var(--so-color-muted);
	}
	.collection-grid {
		container-type: inline-size;
		overflow-wrap: anywhere;
		--collection-grid-ratio: 2 / 3;
		--collection-grid-fit: contain;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.collection-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-inverse) {
		--collection-grid-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.collection-grid:where(.collection-grid--shape-portrait, .collection-grid--shape-square, .collection-grid--shape-landscape) {
		--collection-grid-fit: cover;
	}
	.collection-grid:where(.collection-grid--shape-portrait) {
		--collection-grid-ratio: 4 / 5;
	}
	.collection-grid:where(.collection-grid--shape-square) {
		--collection-grid-ratio: 1;
	}
	.collection-grid:where(.collection-grid--shape-landscape) {
		--collection-grid-ratio: 3 / 2;
	}
	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The heading hangs from a hairline. */
	.collection-grid__heading {
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-border-default);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.collection-grid__lead {
		max-width: var(--so-container-reading);
		color: var(--collection-grid-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* Two paperbacks when they fit, or one wider plate at the editor's choice. */
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(var(--collection-grid-columns, 1), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.collection-grid__grid > li {
		min-inline-size: 0;
	}
	.collection-grid__grid > :where(li:only-child) {
		max-inline-size: 24rem;
	}
	@container (min-width: 21rem) {
		:where(.collection-grid:not(.collection-grid--single)) .collection-grid__grid {
			--collection-grid-columns: 2;
		}
	}
	@container (min-width: 36rem) {
		.collection-grid__grid {
			--collection-grid-columns: 2;
		}
	}
	@container (min-width: 46rem) {
		:where(.collection-grid--layout-default, .collection-grid--layout-four-columns) .collection-grid__grid {
			--collection-grid-columns: 3;
		}
	}

	@container (min-width: 62rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			--collection-grid-columns: 4;
		}
	}
	:where(.collection-grid--layout-catalogue) .collection-grid__grid {
		--collection-grid-columns: 1;
		gap: var(--so-space-md);
		max-inline-size: var(--so-container-reading);
	}
	:where(.collection-grid--layout-catalogue) .collection-grid__grid > li {
		border-block-start: var(--so-border-default);
		padding-block-start: var(--so-space-md);
		max-inline-size: none;
	}

	.collection-grid__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-block-size: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	.collection-grid__image {
		display: block;
		inline-size: 100%;
		aspect-ratio: var(--collection-grid-ratio);
		block-size: auto;
		object-fit: var(--collection-grid-fit);
		background-color: var(--so-color-surface-alt);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	.collection-grid__plate {
		display: grid;
		place-items: center;
		color: var(--so-color-text);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
		text-decoration-line: overline underline;
		text-underline-offset: 0.12em;
		text-decoration-thickness: 1px;
	}
	.collection-grid__caption {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-xs);
		border-block-start: var(--so-border-default);
	}
	.collection-grid__folio {
		flex: none;
		color: var(--collection-grid-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		font-variant-numeric: tabular-nums;
	}
	.collection-grid__title {
		min-inline-size: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	@container (max-width: 46rem) {
		.collection-grid__title {
			font-size: var(--so-text-body-size);
		}
	}
	:where(.collection-grid--layout-catalogue) .collection-grid__card {
		flex-direction: row;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.collection-grid--layout-catalogue) .collection-grid__caption {
		border-block-start: 0;
		padding-block-start: 0;
	}
	:where(.collection-grid--layout-catalogue) .collection-grid__image {
		flex: none;
		inline-size: min(25%, 6rem);
	}
	:where(.collection-grid--layout-catalogue) .collection-grid__plate {
		font-size: var(--so-text-h3-size);
	}
	:where(.collection-grid__card:focus-visible) .collection-grid__title {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.collection-grid__card:hover) .collection-grid__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
