<script>
	/**
	 * The shelves in a shop. A whole picture and its caption are one link. A collection without a
	 * cover keeps its name, and a shop with few shelves gives each a little more room.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture, shopOn } from '../runtime/shop.svelte.js';

	let {
		eyebrow = '',
		heading = 'Collections',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_picture = 'portrait',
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

{#if shopOn}
	<section
		class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]}
		data-picture={variant_picture}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', 'so-container', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['collection-grid__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['collection-grid__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<ShopNote status={list.status} empty={!found.length} sampled={list.unreached} retry={list.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
			{#if found.length}
				<ul class={['collection-grid__grid', so_o?.grid]}>
					{#each found as item (item.id)}
						{@const image = variant_picture === 'none' ? null : picture(item.image, variant_layout === 'list' ? '160px' : '(min-width: 1024px) 40vw, (min-width: 544px) 50vw, 100vw')}
						<li class="collection-grid__item">
							<a class={['collection-grid__card', 'so-plain-link', so_o?.card]} href={collectionHref(item.handle)}>
								{#if image}
									<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />
								{/if}
								<span class={['collection-grid__title', so_o?.cardTitle]}>{item.title}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	.collection-grid {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.collection-grid:where(.collection-grid--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.collection-grid__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.collection-grid__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.collection-grid__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.collection-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.collection-grid__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		color: var(--sx-quiet);
	}
	.collection-grid__grid {
		display: grid;
		width: 100%;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	@media (min-width: 34rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.collection-grid__grid:where(:has(> li:only-child)) {
		max-width: 25rem;
		grid-template-columns: minmax(0, 1fr);
	}
	.collection-grid__grid:where(:has(> li:nth-child(2):last-child)) {
		max-width: 52rem;
	}
	@media (min-width: 768px) {
		.collection-grid__grid:where(:has(> li:nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	:where(.collection-grid--layout-list) .collection-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		max-width: var(--so-container-reading);
		border-block-start: 1px solid var(--sx-rule);
	}
	:where(.collection-grid--layout-list) .collection-grid__item {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	.collection-grid__card {
		display: grid;
		gap: var(--so-space-sm);
		align-content: start;
		align-items: center;
		min-height: 44px;
		color: inherit;
	}
	.collection-grid__image {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}
	:where(.collection-grid[data-picture='square']) .collection-grid__image {
		aspect-ratio: 1;
	}
	:where(.collection-grid[data-picture='wide']) .collection-grid__image {
		aspect-ratio: 3 / 2;
	}
	.collection-grid__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		align-content: center;
		min-height: 44px;
		overflow-wrap: anywhere;
	}
	:where(.collection-grid--layout-list) .collection-grid__card {
		display: flex;
		gap: var(--so-space-md);
	}
	:where(.collection-grid--layout-list) .collection-grid__image {
		width: clamp(5rem, 27%, 10rem);
		border-radius: var(--so-radius-md);
	}
	.collection-grid__card:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.collection-grid__card:hover) .collection-grid__title {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	/* A lone missing photograph in a row of covers gets a text panel of the same height. */
	@media (min-width: 34rem) {
		:where(.collection-grid:not(.collection-grid--layout-list) .collection-grid__grid:has(:global(img))) .collection-grid__item:where(:not(:has(:global(img)))) :where(.collection-grid__card) {
			height: 100%;
			align-content: center;
			justify-content: center;
			padding: var(--so-space-lg);
			border-block: 1px solid var(--sx-rule);
			background: color-mix(in srgb, currentColor 4%, transparent);
		}
	}
</style>
