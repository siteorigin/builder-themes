<script>
	/**
	 * Gallery: pictures in a grid, each with an optional caption. A picture can open full size in the page's image
	 * viewer (one viewer for the whole gallery, stepping from picture to picture), follow a link, or do nothing.
	 * With the Settle in image entrance, each picture settles in the first time it scrolls into view, the ones that
	 * come into view together one after another (the site's entrances: one still on screen as the page opens, a
	 * printout, a page without scripts and a visitor who asks for reduced motion simply show it).
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Recent projects',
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Two or four pictures, which three columns would leave a row short of; from desktop they sit two to a row. */
	const paired = $derived(Array.isArray(images) && (images.length === 2 || images.length === 4));
	/** Three pictures, which two columns would leave a row short of; from tablets they sit in one row of three. */
	const trio = $derived(Array.isArray(images) && images.length === 3);
	const sizes = $derived(
		paired ? '(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw' : trio ? '(min-width: 1024px) 400px, (min-width: 768px) 33vw, 100vw' : '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw'
	);
</script>

<section class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="gallery__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(images)}
			<ul class={['gallery__grid', paired && 'gallery__grid--paired', trio && 'gallery__grid--trio', so_o?.grid]}>
				{#each images as item (item.id)}
					<li class="gallery__item">
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
							<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
								<!-- A picture that opens full size shows a smaller copy here, so the full one loads only when opened. -->
								<SoImage
									image={item.action === 'image' ? thumbnail(item.image) : item.image}
									{sizes}
									class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
									data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
									data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
								/>
								{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
							</figure>
						</SoAction>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.gallery {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.gallery:where(.gallery--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.gallery:where(.gallery--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.gallery__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.gallery__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		color: var(--so-color-accent);
	}
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.gallery__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	/* One column on phones, two on tablets, three from desktop; three pictures are a row of three from tablets, and two or four stay in two columns. */
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: var(--so-space-lg);
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	:where(.gallery__figure) :global(.gallery__image) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.gallery__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}

	:where(.gallery--tone-inverse) .gallery__lead,
	:where(.gallery--tone-inverse) .gallery__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three pictures make one row of three rather than two and one alone. */
		.gallery__grid:where(.gallery__grid--trio) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.gallery__lead {
			margin-block-start: var(--so-space-md);
		}
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Two or four pictures stay in two columns, so no row ends on an empty space. */
		.gallery__grid:where(.gallery__grid--paired) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
