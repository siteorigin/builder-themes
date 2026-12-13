<script>
	/**
	 * The store's collections, in order. A set with no artwork reads as a numbered index. An
	 * occasional gap in a run of pictures gets its own plate with the number in display type.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';

	let {
		heading = 'Shop by collection',
		headingLevel = 'h2',
		lead = '',
		stepped = true,
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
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

	const list = collectionList(() => ({ collections, count }));
	const cards = $derived((list.value ?? []).filter(item => has(item.title) && has(item.handle)));
	const sizes = $derived(variant_layout === 'two-columns' ? '50vw' : variant_layout === 'four-columns' ? '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw' : '(min-width: 768px) 33vw, 50vw');
	const index = $derived(variant_layout === 'index' || !cards.some(item => picture(item.image, sizes)));
</script>

<section class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, index && 'collection-grid--index', !index && stepped && 'collection-grid--stepped', so_editing && 'collection-grid--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['collection-grid__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="collection-grid__intro">
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ShopNote status={list.status} empty={!cards.length} sampled={list.unreached} retry={list.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
		{#if cards.length}
			<ul class={['collection-grid__grid', so_o?.grid]} role="list">
				{#each cards as item, i (item.id)}
					{@const image = index ? null : picture(item.image, sizes)}
					<li class={['collection-grid__card', so_o?.card]}>
						{#if image}
							<!-- Part of the same link. Its collection name already labels the picture. -->
							<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />
						{:else}
							<span class={['collection-grid__number', !index && 'collection-grid__image', !index && so_o?.cardImage]} aria-hidden="true" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
						{/if}
						<a class={['collection-grid__title', 'so-stretched-link', so_o?.cardTitle]} href={collectionHref(item.handle)}>
							<span>{item.title}</span>
							<svg class="collection-grid__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12h19m-8-8 8 8-8 8" /></svg>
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
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
		overflow-wrap: anywhere;
		container: collections / inline-size;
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
	.collection-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.collection-grid__intro > * {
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
	}
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container collections (min-width: 39rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container collections (min-width: 56rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.collection-grid__card {
		position: relative;
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: 0;
		background: var(--so-color-surface-alt);
	}
	.collection-grid__number {
		display: grid;
		place-items: center;
		font-family: var(--so-text-h2-family);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		font-size: clamp(var(--so-text-h3-size), 8cqi, var(--so-text-h1-size));
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.collection-grid__title {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--so-space-xs);
		align-items: center;
		min-block-size: 44px;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-xs);
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.collection-grid__arrow {
		width: 1em;
		height: 1em;
		justify-self: end;
	}
	.collection-grid__arrow:where(:global([dir='rtl'] *)) {
		transform: scaleX(-1);
	}
	:where(.collection-grid:not(.collection-grid--editing)) .collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.collection-grid:not(.collection-grid--editing)) .collection-grid__title:where(:focus-visible) {
		outline: none;
	}
	.collection-grid__title:where(:focus-visible)::after {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	.collection-grid__card:where(:only-child) {
		grid-column: 1 / -1;
		max-inline-size: 36rem;
	}
	:where(.collection-grid--stepped) .collection-grid__card:where(:nth-child(even)) {
		margin-block-start: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
	}
	@container collections (max-width: 17.49rem) {
		.collection-grid__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.collection-grid--stepped) .collection-grid__card {
			margin-block-start: 0;
		}
	}
	@container collections (max-width: 30rem) {
		.collection-grid__title {
			font-size: var(--so-text-body-size);
		}
	}
	/* Close an odd pair with the name beside the picture. */
	@container collections (min-width: 17.5rem) and (max-width: 38.99rem) {
		:where(.collection-grid:not(.collection-grid--index)) .collection-grid__card:where(:last-child:nth-child(odd):not(:only-child)) {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-md);
			align-items: start;
		}
	}
	:where(.collection-grid--index) .collection-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	:where(.collection-grid--index) .collection-grid__card {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block: var(--so-space-sm);
		max-inline-size: none;
	}
	:where(.collection-grid--index) .collection-grid__number {
		font-size: var(--so-text-eyebrow-size);
		background: none;
		color: inherit;
	}
	:where(.collection-grid--index) .collection-grid__title {
		border: none;
		padding: 0;
		font-size: var(--so-text-subhead-size, var(--so-text-h3-size));
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
			text-decoration-thickness: 0.065em;
		}
	}
</style>
