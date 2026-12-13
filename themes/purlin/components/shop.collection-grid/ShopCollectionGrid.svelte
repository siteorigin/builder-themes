<script>
	/** Collections on the same rules as the job directory. The title names the link, even without a photo. */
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
</script>

{#if (shopOn && list.status !== 'idle') || so_editing}
<section
	class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['collection-grid__inner', so_o?.container]}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
		<ShopNote status={list.status} empty={!found.length} sampled={list.unreached} retry={list.retry} loadingMessage={loadingMessage?.trim() || ''} emptyMessage={emptyMessage?.trim() || ''} errorMessage={errorMessage?.trim() || ''} retryLabel={retryLabel?.trim() || ''} />
		{#if found.length}
			<ul class={['collection-grid__grid', so_o?.grid]}>
				{#each found as item (item.id)}
					{@const image = picture(item.image, '(min-width: 1024px) 33vw, 50vw')}
					<li class={['collection-grid__card', so_o?.card]}>
						<!-- The title names the link, so the picture beside it is decorative. -->
						{#if image}
							<div class="collection-grid__frame">
								<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />
							</div>
						{/if}
						<a class={['collection-grid__title', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's collection grid: a heading and a line of copy at the start, then each collection as a squared 3:2
	 * picture with its name under a hairline, the whole card one link. Two columns on a phone, three from tablet (two or
	 * four by option). Collections without a photo keep their name and link in the same grid.
	 */
	:where(.collection-grid--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.collection-grid--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.collection-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.collection-grid { container-type: inline-size; align-content: center; padding-block: var(--so-space-section); }
	.collection-grid__inner {
		display: grid;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.collection-grid__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.collection-grid__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.collection-grid__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.collection-grid--tone-inverse) .collection-grid__lead { color: color-mix(in srgb, currentColor 82%, transparent); }
	.collection-grid__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	.collection-grid__grid:where(:first-child) { margin-block-start: 0; }
	.collection-grid__card {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__card { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	.collection-grid__frame { overflow: hidden; border-radius: var(--so-radius-md); }
	.collection-grid__image {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface-alt);
	}
	:where(.collection-grid--tone-muted) .collection-grid__image { background-color: var(--so-color-surface); }
	.collection-grid__title {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.25;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		color: inherit;
		text-decoration: none;
		text-wrap: balance;
	}
	/* The whole card is the link's target; the focus ring stays on the title. */
	.collection-grid__title::after { content: ''; position: absolute; inset: 0; z-index: 1; }
	@media (hover: hover) {
		.collection-grid__title:where(:hover) { text-decoration: underline; text-underline-offset: 0.2em; }
	}
	@container (max-width: 23rem) {
		.collection-grid__grid { grid-template-columns: minmax(0, 1fr); }
	}
	@container (min-width: 768px) {
		.collection-grid__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.collection-grid--layout-two-columns) .collection-grid__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container (min-width: 1024px) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	.collection-grid__grid:where(:has(> :only-child)) { grid-template-columns: minmax(0, 24rem); }
	@container (min-width: 40rem) {
		.collection-grid__grid:where(:has(> :nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
</style>
