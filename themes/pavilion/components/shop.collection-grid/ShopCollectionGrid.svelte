<script>
	/** One link per collection. A mixed set can put its titles and pictures in rows. */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture, shopOn } from '../runtime/shop.svelte.js';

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
		shape = 'wide',
		fit = 'cover',
		phoneColumns = 'auto',
		showDescription = false,
		variant_surface = 'panel',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const list = collectionList(() => ({ collections, count }));
	const found = $derived(list.value ?? []);
	const mixed = $derived(found.some((item) => item.image) && found.some((item) => !item.image));
	const rows = $derived(variant_layout === 'rows' || found.length === 1 || (variant_layout === 'default' && mixed));
	const wide = $derived(showDescription || found.some((item) => item.title.length > 48));
	const phone = $derived(phoneColumns === 'auto' ? wide ? 'one' : 'two' : phoneColumns);
</script>

{#if shopOn}
<section
	class={[
		'collection-grid', 'so-section',
		`collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`,
		`collection-grid--shape-${shape}`, `collection-grid--fit-${fit}`, `collection-grid--phone-${phone}`,
		`collection-grid--surface-${variant_surface}`, rows && 'collection-grid--rows', so_o?.root, className
	]}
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
		<ShopNote status={list.status} empty={!found.length} sampled={list.unreached} retry={list.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
		{#if found.length}
			<ul class={['collection-grid__grid', so_o?.grid]}>
				{#each found as item, index (item.id)}
					{@const image = picture(item.image, rows ? '320px' : '(min-width: 1024px) 33vw, 50vw')}
					{@const described = showDescription && has(item.description)}
					<li class="collection-grid__card">
						<a
							class={['collection-grid__link', so_o?.card]}
							href={collectionHref(item.handle)}
							aria-labelledby={uid + '-name-' + index}
							aria-describedby={described ? uid + '-about-' + index : undefined}
						>
							{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{/if}
							<span class="collection-grid__words">
								<span class={['collection-grid__title', so_o?.cardTitle]}>
									<span id={uid + '-name-' + index} dir="auto">{item.title}</span>
									<span class="collection-grid__arrow" aria-hidden="true"></span>
								</span>
								{#if described}<span id={uid + '-about-' + index} dir="auto" class={['collection-grid__description', so_o?.description]}>{item.description}</span>{/if}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.collection-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		overflow-wrap: anywhere;
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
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
		opacity: 0.82;
	}


	.collection-grid__inner {
		container-type: inline-size;
	}
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	:where(.collection-grid__grid) > li {
		min-width: 0;
	}
	/* Count the room the grid has, including when the site owner narrows its container. */
	@container (max-width: 34rem) {
		:where(.collection-grid--phone-one) .collection-grid__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (max-width: 19.99rem) {
		.collection-grid__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (min-width: 42rem) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.collection-grid--layout-two-columns) .collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 56rem) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	:where(.collection-grid--rows) .collection-grid__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}

	.collection-grid__link {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		height: 100%;
		min-height: 44px;
		text-decoration: none;
		color: inherit;
	}
	:where(.collection-grid--surface-panel) .collection-grid__link {
		padding: var(--so-space-md);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.collection-grid__image {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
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
	:where(.collection-grid--fit-contain) .collection-grid__image {
		object-fit: contain;
	}
	.collection-grid__words {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		flex: 1;
	}
	.collection-grid__title {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A box of its own inside the title's flex item, so the hover underline stays on the words. */
	.collection-grid__arrow::before {
		display: inline-block;
		content: '→';
	}
	.collection-grid__arrow:where(:dir(rtl))::before {
		content: '←';
	}
	.collection-grid__description {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		white-space: pre-line;
	}
	@container (min-width: 21rem) {
		:where(.collection-grid--rows) .collection-grid__link {
			flex-direction: row;
			align-items: center;
		}
		:where(.collection-grid--rows) .collection-grid__image {
			width: min(30%, 12rem);
			flex: none;
		}
	}
	@media (hover: hover) {
		:where(.collection-grid__link:hover) .collection-grid__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
