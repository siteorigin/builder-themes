<script>
	/**
	 * Collection grid: a heading and supporting copy, then the collections chosen (else the store's own list, up to the
	 * number set), each with its picture and its title linked to its page. While the store is read, or when nothing is found
	 * or it cannot be reached, it says so, with a button to try again. Its options (tone, and two, three or four columns)
	 * are modifier classes. Mullion hangs each title under its picture as a caption, the whole picture and title one target,
	 * the heading in the first columns and its line in the later ones.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';

	let {
		heading = 'Collections',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		storeNotice = [],
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		phoneColumns = 'pair',
		variant_fit = 'cover',
		pictureShape = 'landscape',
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

{#if list.status !== 'idle' || has(storeNotice)}
	<section
		class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--phone-${phoneColumns}`, `collection-grid--fit-${variant_fit}`, `collection-grid--shape-${pictureShape}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', so_o?.container]}>
			{#if list.status !== 'idle'}
				{#if has(heading) || has(lead)}
					<div class="collection-grid__intro">
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				<ShopNote status={list.status} empty={!found.length} sampled={list.unreached} retry={list.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if found.length}
					<ul role="list" class={['collection-grid__grid', so_o?.grid]}>
						{#each found as item (item.id)}
							{@const image = picture(item.image, variant_layout === 'rows' ? 'auto, 10rem' : 'auto, (min-width: 768px) 50vw, 100vw')}
							<li class={['collection-grid__card', so_o?.card]}>
								<!-- The title names the link, so the picture beside it is decorative. -->
								{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{/if}
								<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
							</li>
						{/each}
					</ul>
				{/if}
			{:else}
				<SoRichText data-so-text={so_text?.('storeNotice')} value={storeNotice} class={['collection-grid__notice', so_o?.notice]} />
			{/if}
		</div>
	</section>
{/if}

<style>
	.collection-grid {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--collection-grid-rule: var(--so-color-border);
		--collection-grid-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		--collection-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--collection-grid-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.collection-grid__inner {
		container: catalogue / inline-size;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.collection-grid__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.collection-grid__heading {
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
	@container catalogue (min-width: 40rem) {
		.collection-grid__intro:where(:has(.collection-grid__heading)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.collection-grid__heading {
			grid-column: 1 / 8;
		}
		:where(.collection-grid__intro:has(.collection-grid__heading)) .collection-grid__lead {
			grid-column: 8 / -1;
			grid-row: 1;
			align-self: end;
		}
	}

	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A picture on a fixed ratio with its title under it as a caption; the title's link covers the picture too. */
	.collection-grid__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		background: var(--so-color-surface-alt);
	}
	.collection-grid__title {
		display: block;
		min-height: 44px;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.collection-grid__title::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		.collection-grid__title:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.collection-grid__title:where(:focus-visible) {
		outline-offset: 2px;
	}
	.collection-grid__title:where(:focus-visible)::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* Two across only when both pictures and their labels have enough room.
	   The count follows the space available inside a column or a full section. */
	@container catalogue (min-width: 20rem) {
		:where(.collection-grid--phone-pair) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container catalogue (min-width: 40rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container catalogue (min-width: 56rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.collection-grid__grid > li {
		min-width: 0;
	}
	.collection-grid__grid > li:where(:only-child) {
		grid-column: 1 / -1;
		width: min(100%, 24rem);
	}
	:where(.collection-grid--layout-rows) .collection-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		border-block-end: 1px solid var(--collection-grid-rule);
	}
	:where(.collection-grid--layout-rows) .collection-grid__grid > li {
		width: 100%;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--collection-grid-rule);
	}
	:where(.collection-grid--shape-square) .collection-grid__image {
		aspect-ratio: 1;
	}
	:where(.collection-grid--shape-upright) .collection-grid__image {
		aspect-ratio: 4 / 5;
	}
	:where(.collection-grid--fit-contain) .collection-grid__image {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.collection-grid--layout-rows) .collection-grid__card {
		display: grid;
		grid-template-columns: min(30%, 10rem) minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-items: end;
	}
	:where(.collection-grid--layout-rows) .collection-grid__title {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A collection without a picture becomes a ruled title. */
	.collection-grid__card:where(:not(:has(img))) {
		border-block-start: 1px solid var(--collection-grid-rule);
		padding-block-start: var(--so-space-md);
	}
	:where(.collection-grid__card:not(:has(img))) .collection-grid__title {
		grid-column: 1 / -1;
	}
	.collection-grid__grid:where(:not(:has(img))) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	:where(.collection-grid__grid:not(:has(img))) .collection-grid__card {
		width: 100%;
		padding-block-end: var(--so-space-md);
	}
	:where(.collection-grid) :global(.collection-grid__notice) {
		max-width: var(--so-container-reading);
	}
</style>
