<script>
	/**
	 * Collection grid: the collections chosen, or the store’s own list, each linked to its page.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';

	let {
		heading = 'Shop by collection',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		showDescriptions = false,
		showImages = true,
		imageShape = 'landscape',
		imageFit = 'cover',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const sizes = $derived(
		variant_layout === 'list' ? '200px' :
		variant_layout === 'two-columns' ? '(min-width: 640px) 50vw, 100vw' :
		'(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
	);
	const list = collectionList(() => ({ collections, count }));
	const collections_ = $derived((list.value ?? []).filter((it) => has(it?.title) && has(it.handle)));
</script>

{#if so_editing || list.status !== 'idle'}
	<section
		class={[
			'collection-grid',
			'so-section',
			`collection-grid--tone-${variant_tone}`,
			`collection-grid--layout-${variant_layout}`,
			`collection-grid--shape-${imageShape}`,
			`collection-grid--fit-${imageFit}`,
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', so_o?.container]}>
			{#if has(heading) || has(lead)}
				<div class={['collection-grid__intro', so_o?.intro]}>
					{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<ShopNote
				status={list.status} empty={!collections_.length}
				sampled={list.unreached}
				retry={list.retry}
				loadingMessage={loadingMessage?.trim()}
				emptyMessage={emptyMessage?.trim()}
				errorMessage={errorMessage?.trim()}
				retryLabel={retryLabel?.trim()}
			/>
			{#if collections_.length}
				<ul class={['collection-grid__grid', so_o?.grid]}>
					{#each collections_ as item (item.id)}
						{@const image = showImages && picture(item.image, sizes)}
						<li class={['collection-grid__card', !image && 'collection-grid__card--type', so_o?.card]}>
							{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{/if}
							<div class="collection-grid__body">
								<a class={['collection-grid__title', 'so-stretched-link', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
								{#if showDescriptions && has(item.description)}<p class={['collection-grid__text', so_o?.cardText]}>{item.description}</p>{/if}
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.collection-grid__inner {
		container: shelf / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.collection-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.collection-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.collection-grid__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.collection-grid__grid:where(:has(> :only-child)) {
		max-width: 26rem;
	}
	@container shelf (min-width: 20rem) {
		.collection-grid__grid:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container shelf (min-width: 42rem) {
		:where(.collection-grid:not(.collection-grid--layout-two-columns)) .collection-grid__grid:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}

	@container shelf (min-width: 56rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid:where(:has(> :nth-child(4))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	:where(.collection-grid--layout-list) .collection-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: none;
	}

	.collection-grid__card {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.collection-grid__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.collection-grid__card--type {
		justify-content: center;
		padding: min(8%, var(--so-space-xl));
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	:where(.collection-grid--layout-list) .collection-grid__card {
		padding: var(--so-space-lg) 0 0;
		border-radius: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		background: none;
		gap: var(--so-space-lg);
	}
	:where(.collection-grid--layout-list) .collection-grid__image {
		max-width: 12rem;
	}
	@container shelf (min-width: 23rem) {
		:where(.collection-grid--layout-list) .collection-grid__card:where(:has(.collection-grid__image)) {
			display: grid;
			grid-template-columns: min(30%, 12rem) minmax(0, 1fr);
			align-items: center;
		}
	}
	.collection-grid__text {
		max-width: var(--so-container-reading);
		opacity: 0.82;
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
	}
	:where(.collection-grid--shape-square) .collection-grid__image {
		aspect-ratio: 1;
	}
	:where(.collection-grid--shape-portrait) .collection-grid__image {
		aspect-ratio: 4 / 5;
	}
	:where(.collection-grid--shape-wide) .collection-grid__image {
		aspect-ratio: 16 / 9;
	}
	:where(.collection-grid--shape-original) .collection-grid__image {
		aspect-ratio: auto;
	}
	:where(.collection-grid--fit-contain) .collection-grid__image {
		object-fit: contain;
	}
	.collection-grid__title {
		display: block;
		text-wrap: balance;
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (max-width: 767.98px) {
		.collection-grid__title {
			min-height: 44px;
			align-content: center;
		}
	}
	@media (hover: hover) {
		:where(.collection-grid__card:hover) .collection-grid__title {
			color: var(--so-color-brand);
		}
		:where(.collection-grid--tone-inverse .collection-grid__card:hover) .collection-grid__title {
			color: var(--so-color-accent);
		}
	}
</style>
