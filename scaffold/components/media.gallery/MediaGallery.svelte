<script>
	/**
	 * Gallery, plain: an eyebrow, a heading and supporting copy, then a list of pictures, each with an optional caption.
	 * It keeps the contract and carries no design: redesign it in the theme's own language.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const settle = $derived(imageEntrance === 'settle');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="gallery__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(images)}
			<ul class={['gallery__grid', so_o?.grid]}>
				{#each images as item (item.id)}
					<!-- Chromium names a link by nothing inside a figure, so a figure that a link wraps is presentational. -->
					{@const href = item.action === 'link' ? item.link?.href : ''}
					{@const wrapped = !!href || (item.action === 'image' && !!item.image?.src)}
					{@const alt = item.image?.decorative ? '' : String(item.image?.alt ?? '').trim()}
					{@const caption = String(item.caption ?? '').trim()}
					{@const picture = item.action === 'image' ? thumbnail(item.image) : item.image}
					<li class="gallery__item">
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
							<figure role={wrapped ? 'presentation' : undefined} class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
								<div class={['gallery__frame', so_o?.frame]}>
									<SoImage
										image={wrapped && alt && alt === caption ? { ...picture, alt: '' } : picture}
										sizes="auto, 100vw"
										class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
										data-appear={settle ? 'settle' : undefined}
										data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
									/>
								</div>
								{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
								<!-- With neither words for the picture nor a caption, the link is named by where it goes. -->
								{#if href && !alt && !caption}<span class="so-visually-hidden">{href}</span>{/if}
							</figure>
						</SoAction>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.gallery--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.gallery--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The grid's split: how many of twelve columns the first picture of a pair takes beside the other. */
	:where(.gallery__grid) {
		--gallery-split: 7;
	}
	@media (min-width: 768px) {
		:where(.gallery__grid:has(> :nth-child(2):last-child)) {
			display: flex;
		}
		:where(.gallery__grid > .gallery__item:first-child:nth-last-child(2)) {
			flex: var(--gallery-split) 1 0;
			min-width: 0;
		}
		:where(.gallery__grid > .gallery__item:nth-child(2):last-child) {
			flex: calc(12 - var(--gallery-split)) 1 0;
			min-width: 0;
		}
	}
</style>
