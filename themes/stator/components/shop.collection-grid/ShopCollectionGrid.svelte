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
				{#each found as item, i (item.id)}
					{@const image = picture(item.image, '(min-width: 1024px) 33vw, 50vw')}
					<li class={['collection-grid__card', so_o?.card]}>
						<!-- The title names the link, so the picture beside it is decorative. -->
						{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{:else}<div class={['collection-grid__image', so_o?.cardImage]}></div>{/if}
						<div class={['collection-grid__row', so_o?.cardBody]}>
							<span class="collection-grid__index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
							<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
							<span class="collection-grid__arrow" aria-hidden="true">→</span>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	/* Tone options paint the ground from core tokens, at no specificity. */
	:where(.collection-grid--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.collection-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.collection-grid__inner {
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
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.collection-grid__lead {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 560px) {
		.collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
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
	/* One tile: a picture on one ratio, then a ruled row with a mono index, the linked title and an arrow. */
	.collection-grid__card {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: top left;
		border-block-end: var(--so-border-default);
		background: var(--so-color-surface-alt);
	}
	/* No picture: a quiet frame with a mono label. */
	.collection-grid__image:where(div) {
		display: grid;
		place-items: center;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-grid__image:where(div)::after {
		content: 'Image';
	}
	.collection-grid__row {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		padding: var(--so-space-sm) var(--so-space-md);
	}
	.collection-grid__index,
	.collection-grid__arrow {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.collection-grid__title {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		flex: 1;
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	/* The whole tile is the link's target; its focus ring is drawn around the tile. */
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.collection-grid__title:where(:focus-visible) {
		outline: none;
	}
	.collection-grid__card:where(:has(:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.collection-grid__card {
			transition: border-color 0.15s ease;
		}
		.collection-grid__card:where(:hover) {
			border-color: color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
		}
		.collection-grid__card:where(:hover) .collection-grid__arrow {
			color: var(--so-color-brand);
		}
	}
	:where(.collection-grid--tone-inverse) .collection-grid__card {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__image {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}
	:where(.collection-grid--tone-inverse) :is(.collection-grid__index, .collection-grid__arrow) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
	@media (hover: hover) {
		:where(.collection-grid--tone-inverse .collection-grid__card:hover) .collection-grid__arrow {
			color: var(--so-color-on-inverse);
		}
	}
</style>
