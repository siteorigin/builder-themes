<script>
	/**
	 * Collection grid, Cruet's shelf of plates: the heading hangs from the masthead's double rule over a grid of
	 * collections, each a 4:3 picture on a thin paper mat with its title below as a menu-category line (the whole plate is
	 * the link). With no picture the mat is a ruled paper panel. While the store is read, or when nothing is found or it
	 * cannot be reached, it says so, with a button to try again. Its options (tone, and two, three or four columns) are
	 * modifier classes.
	 */
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture, shopOn } from '../runtime/shop.svelte.js';

	let {
		eyebrow = '',
		heading = 'Shop by collection',
		headingLevel = 'h2',
		lead = '',
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		unavailableMessage = '',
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
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && list.status !== 'idle');
</script>

{#if available || has(unavailableMessage)}
	<section
		class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', so_o?.container]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['collection-grid__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if available}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
				<ShopNote
					status={list.status}
					empty={!found.length}
					sampled={list.unreached}
					retry={list.retry}
					loadingMessage={has(loadingMessage) ? loadingMessage : ''}
					emptyMessage={has(emptyMessage) ? emptyMessage : ''}
					errorMessage={has(errorMessage) ? errorMessage : ''}
					retryLabel={has(retryLabel) ? retryLabel : ''}
				/>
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
			{:else}
				<p data-so-text={so_text?.('unavailableMessage')} class={['collection-grid__unavailable', so_o?.unavailable]}>{unavailableMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.collection-grid) {
		--collection-grid-ink: var(--so-color-text);
		--collection-grid-quiet: var(--so-color-muted);
		--collection-grid-edge: var(--so-color-border);
		--collection-grid-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--collection-grid-ground: var(--so-color-surface);
		--collection-grid-field: color-mix(in srgb, var(--so-color-text) 62%, transparent);
	}
	:where(.collection-grid--tone-muted) {
		--collection-grid-ground: var(--so-color-surface);
	}
	:where(.collection-grid--tone-inverse) {
		--collection-grid-ink: var(--so-color-on-inverse);
		--collection-grid-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--collection-grid-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--collection-grid-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--collection-grid-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--collection-grid-field: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.collection-grid {
		overflow-wrap: anywhere;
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
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.collection-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	/* The section head hangs from the masthead's double rule: eyebrow, heading and a line of lead. */
	.collection-grid__eyebrow {
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--collection-grid-ink);
		color: var(--collection-grid-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.collection-grid__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.collection-grid__eyebrow) + .collection-grid__heading {
		margin-block-start: calc(-1 * var(--so-space-xs));
	}
	.collection-grid__heading:where(:first-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--collection-grid-ink);
	}
	.collection-grid__lead {
		margin: 0;
		max-inline-size: 60ch;
		color: var(--collection-grid-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	/* The grid: one column on a phone, two from a small tablet, then the layout's own count. */
	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 520px) {
		.collection-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 900px) {
		:where(.collection-grid--layout-default) .collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		:where(.collection-grid--layout-four-columns) .collection-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.collection-grid__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	.collection-grid__image {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		box-sizing: border-box;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--collection-grid-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--collection-grid-ground);
	}
	/* The title is the link, and its ::after stretches over the whole plate, so the picture is a target too. */
	.collection-grid__title {
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px dotted var(--collection-grid-rule);
		color: inherit;
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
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
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	.collection-grid__unavailable {
		max-inline-size: 38em;
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
</style>
