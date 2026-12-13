<script>
	/**
	 * Store collections, chosen individually or in store order. The title names the whole card. Keep the
	 * hairline and title when the shop has no pictures, with no empty frame at the head of every card.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture, shopOn } from '../runtime/shop.svelte.js';

	let {
		heading = 'Collections',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		showPictures = true,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		shape = 'landscape',
		fitPictures = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const list = collectionList(() => ({ collections, count }));
	const found = $derived(list.value ?? []);
	const pictured = $derived(showPictures && found.some((item) => picture(item.image)));
	const ratios = { portrait: '4 / 5', square: '1', landscape: '3 / 2' };
</script>

{#if shopOn || so_editing}
	<section
		class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, fitPictures && 'collection-grid--fit', so_o?.root, className]}
		style:--product-shape={ratios[shape]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', so_o?.container]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			<ShopNote status={list.status} empty={!found.length} sampled={list.unreached} retry={list.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if found.length}
				<ul class={['collection-grid__grid', so_o?.grid]}>
					{#each found as item (item.id)}
						{@const image = picture(item.image, '(min-width: 1024px) 33vw, 50vw')}
						<li class={['collection-grid__card', so_o?.card]}>
							<!-- The title names the link, so the picture beside it is decorative. -->
							{#if pictured}
								{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{:else}<div class={['collection-grid__image', so_o?.cardImage]}></div>{/if}
							{/if}
							<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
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
	:where(.collection-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--collection-grid-muted: var(--so-color-muted);
		--collection-grid-rule: var(--so-color-border);
	}
	:where(.collection-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--collection-grid-muted: var(--so-color-muted);
		--collection-grid-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.collection-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--collection-grid-muted: var(--so-color-on-inverse);
		--collection-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.collection-grid__heading {
		max-width: 22ch;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.collection-grid__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--collection-grid-muted);
	}

	/* Start with a single useful column when the available width or large type calls for one.
	   A short shelf uses only as many columns as there are items. */
	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	@container (min-width: 20rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 42rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@container (min-width: 58rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.collection-grid__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container (min-width: 42rem) {
		:where(.collection-grid--layout-two-columns) .collection-grid__grid,
		.collection-grid__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.collection-grid__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 28rem);
	}

	/* A collection: a 3:2 picture over a hairline and its name in the display face, the whole card one link. */
	.collection-grid__card {
		position: relative;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		aspect-ratio: var(--product-shape, 3 / 2);
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-text) 8%, transparent);
	}
	:where(.collection-grid--fit) .collection-grid__image {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	.collection-grid__title {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--collection-grid-rule);
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
		text-decoration: none;
	}
	.collection-grid__card:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}
	:where(.collection-grid--tone-inverse) .collection-grid__card:where(:has(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	:where(.collection-grid__card:has(:focus-visible)) .collection-grid__title:where(:focus-visible) {
		outline: none;
	}
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
</style>
