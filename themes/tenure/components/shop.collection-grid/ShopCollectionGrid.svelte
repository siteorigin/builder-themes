<script>
	/**
	 * Collection grid: the heading group, then the collections chosen (else the store's own list, up to the number set)
	 * in two, three or four columns, each a picture with 2px corners (linen where it has none) over its serif name. The
	 * whole entry is its name's link; hover turns the name the brand colour. While the store is read, or when nothing is found or
	 * it cannot be reached, it says so, with a button to try again.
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.collection-grid) {
		--collection-grid-rule: var(--so-color-border);
		--collection-grid-edge: var(--so-color-text);
		--collection-grid-mark: var(--so-color-brand);
		--collection-grid-soft: var(--so-color-muted);
		--collection-grid-hover: var(--so-color-brand);
	}
	.collection-grid {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.collection-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-inverse) {
		--collection-grid-rule: color-mix(in srgb, currentColor 20%, transparent);
		--collection-grid-edge: currentColor;
		--collection-grid-mark: var(--so-color-accent);
		--collection-grid-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--collection-grid-hover: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.collection-grid) {
		--collection-grid-cols: 3;
	}
	:where(.collection-grid--layout-two-columns) {
		--collection-grid-cols: 2;
	}
	:where(.collection-grid--layout-four-columns) {
		--collection-grid-cols: 4;
	}

	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.collection-grid__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--collection-grid-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-grid__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.collection-grid__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.collection-grid__heading, .collection-grid__lead) + :global(*) {
		margin-block-start: var(--so-space-2xl);
	}
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.collection-grid__grid {
			column-gap: var(--so-grid-gutter);
		}
	}
	@media (min-width: 1024px) {
		.collection-grid__grid {
			grid-template-columns: repeat(var(--collection-grid-cols), minmax(0, 1fr));
		}
	}
	.collection-grid__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.collection-grid__image {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, currentColor 6%, transparent);
	}
	.collection-grid__title {
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.collection-grid__title {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		.collection-grid__title:where(.collection-grid__card:hover > *) {
			color: var(--collection-grid-hover);
			text-decoration: underline;
		}
	}
</style>
