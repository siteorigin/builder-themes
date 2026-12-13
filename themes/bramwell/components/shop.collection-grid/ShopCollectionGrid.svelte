<script>
	/**
	 * Collection grid, plain: a heading and supporting copy, then the collections chosen (else the store's own list, up
	 * to the number set), each with its picture and its title linked to its page. While the store is read, or when
	 * nothing is found or it cannot be reached, it says so, with a button to try again. Its options (tone, and two,
	 * three or four columns) are modifier classes for the theme to design. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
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
		{#if has(heading) || has(lead)}
			<div class={['collection-grid__intro', so_o?.intro]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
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
	/* The section: its tone paints the ground, and prices anywhere in it set in tabular figures. */
	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The heading hangs from one ink rule, as every Bramwell section does. */
	.collection-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 46rem;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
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
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 768px) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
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
	.collection-grid__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
	}
	.collection-grid__title {
		color: inherit;
		text-decoration: underline transparent;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	@media (prefers-reduced-motion: no-preference) {
		.collection-grid__title {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration-color: currentColor;
		}
	}
</style>
