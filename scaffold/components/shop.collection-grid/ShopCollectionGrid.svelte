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
		showDescriptions = false,
		showImages = true,
		imageShape = 'landscape',
		imageFit = 'cover',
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

	const sizes = $derived(
		variant_layout === 'list' ? '200px' :
		variant_layout === 'two-columns' ? '(min-width: 640px) 50vw, 100vw' :
		'(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
	);
	const list = collectionList(() => ({ collections, count }));
	const found = $derived((list.value ?? []).filter((it) => has(it?.title) && has(it.handle)));
</script>

{#if so_editing || list.status !== 'idle'}
	<section
		class={[
			'collection-grid',
			'so-section',
			`collection-grid--tone-${variant_tone}`,
			`collection-grid--layout-${variant_layout}`,
			`collection-grid--shape-${imageShape}`,
			`collection-grid--fit-${imageFit}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['collection-grid__inner', so_o?.container]}>
			<div class={['collection-grid__intro', so_o?.intro]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
			<ShopNote
				status={list.status} empty={!found.length}
				sampled={list.unreached}
				retry={list.retry}
				loadingMessage={loadingMessage?.trim()}
				emptyMessage={emptyMessage?.trim()}
				errorMessage={errorMessage?.trim()}
				retryLabel={retryLabel?.trim()}
			/>
			{#if found.length}
				<ul class={['collection-grid__grid', so_o?.grid]}>
					{#each found as item (item.id)}
						{@const image = showImages && picture(item.image, sizes)}
						<li class={['collection-grid__card', !image && 'collection-grid__card--type', so_o?.card]}>
							{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{/if}
							<div class="collection-grid__body">
								<a class={['collection-grid__title', 'so-stretched-link', so_o?.cardTitle]} href={collectionHref(item.handle)}>{item.title}</a>
								{#if showDescriptions && has(item.description)}<p class={['collection-grid__text', so_o?.cardText]}>{item.description}</p>{/if}
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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
</style>
