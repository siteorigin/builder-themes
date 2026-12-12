<script>
	/**
	 * Collection grid: a heading and supporting copy, then the collections chosen (else the store's own list, up
	 * to the number set), each with its picture and its title linked to its page. While the store is read, or when
	 * nothing is found or it cannot be reached, it says so, with a button to try again. Its options (tone, and two,
	 * three or four columns) are modifier classes for the theme to design.
	 * The move: collections as a plain grid of 4:5 hairline-framed pictures, each with its title in sans under it,
	 * no overlay and no shadow.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';

	let {
		heading = 'Collections',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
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

	const list = collectionList(() => ({ collections, count }));
	const found = $derived(list.value ?? []);
</script>

<section
	class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]}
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
						{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{:else}<div class={['collection-grid__image', so_o?.cardImage]}></div>{/if}
						<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:where(.collection-grid) {
		--collection-grid-muted: var(--so-color-muted);
	}
	.collection-grid {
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
	/* Two columns on a phone; the Columns option sets the wider ones. */
	.collection-grid__grid {
		--collection-grid-columns: 2;
		display: grid;
		grid-template-columns: repeat(var(--collection-grid-columns), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.collection-grid__grid > li {
		min-width: 0;
	}
	@media (min-width: 768px) {
		:where(.collection-grid--layout-default) .collection-grid__grid {
			--collection-grid-columns: 3;
		}
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			--collection-grid-columns: 3;
		}
	}
	@media (min-width: 1024px) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			--collection-grid-columns: 4;
		}
	}
	.collection-grid__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
	}
	.collection-grid__title {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
