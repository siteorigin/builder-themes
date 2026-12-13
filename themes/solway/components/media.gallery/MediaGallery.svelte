<script>
	/**
	 * A quiet gallery. A solo photograph has its own space beside the introduction. The grid balances short
	 * collections. A contact sheet, pairs and a panorama over smaller pictures are three other ways to show them.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		images = [],
		imageEntrance = 'none',
		framing = 'auto',
		showCaptions = true,
		so_eager = false,
		singleOnPhone = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The pictures a visitor sees: those chosen. In the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(images) ? images : []).filter((item) => so_editing || has(item?.image)));
	// A linked picture needs a name. Decorative pictures without captions are never empty links.
	const named = (item) => has(item.caption) || (!item.image?.decorative && (has(item.image?.alt) || has(item.image?.fallbackAlt)));
	// Spread a short collection over the fewest rows, with as few empty positions as possible.
	const feature = $derived(variant_layout === 'lead' && shown.length > 1);
	const rest = $derived(shown.length - (feature ? 1 : 0));
	function columns(count, limit) {
		const rows = Math.ceil(count / limit);
		return rows ? Math.ceil(count / rows) : 1;
	}
	const wide = $derived(columns(rest, variant_layout === 'tight' ? 6 : variant_layout === 'wide' ? 2 : 4));
	const medium = $derived(columns(rest, variant_layout === 'tight' ? 4 : variant_layout === 'wide' ? 2 : 3));
</script>

<!-- A gallery with no pictures yet is left out, unless its heading is the page's own title. -->
{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', 'so-container', so_o?.container]} data-solo={shown.length === 1 || undefined}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul class={['gallery__grid', so_o?.grid]} role="list"
				style:--gallery-wide={wide} style:--gallery-medium={medium}
				style:--gallery-small={singleOnPhone || rest < 2 ? 1 : 2}
				data-lead={feature || undefined}
			>
				{#each images ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const mode = item.action === 'link' && (!has(item.link) || !named(item)) ? 'none' : item.action}
						<li class="gallery__item">
							<SoAction {mode} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class={['gallery__frame', so_o?.frame, so_oi?.[item.id]?.frame]} data-framing={framing}>
										<SoImage
											image={mode === 'image' ? thumbnail(item.image) : item.image}
											eager={so_eager && shown[0] === item}
											sizes="auto, 100vw"
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
											data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
										/>
										{#if mode === 'link'}<span class="gallery__badge" aria-hidden="true"><SoIcon name="arrow-up-right" /></span>{/if}
									</div>
									{#if has(item.caption)}
										<figcaption data-so-text={so_text?.('images.caption', item.id)}
											class={['gallery__caption', !showCaptions && 'so-visually-hidden', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
									{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.gallery) {
		--sx-quiet: var(--so-color-muted);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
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
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.gallery {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	:where(.gallery--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.gallery--tone-opening) .gallery__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		color: var(--so-color-accent);
	}
	.gallery__inner {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-xl);
		container-type: inline-size;
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.gallery__intro {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: var(--so-container-reading);
	}
	.gallery__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.gallery__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.gallery__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.gallery__lead {
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.gallery__grid {
		display: grid;
		grid-template-columns: repeat(var(--gallery-small), minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	.gallery__item {
		min-width: 0;
	}
	.gallery__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		align-content: start;
	}
	/* The photograph can zoom inside the frame. The caption and the action mark stay still. */
	.gallery__frame {
		aspect-ratio: 4 / 3;
		width: 100%;
		border-radius: var(--so-radius-md);
		overflow: hidden;
		background: var(--sx-panel);
		position: relative;
	}
	.gallery__frame:where([data-framing='landscape']) {
		aspect-ratio: 3 / 2;
	}
	.gallery__frame:where([data-framing='portrait']) {
		aspect-ratio: 4 / 5;
	}
	.gallery__frame:where([data-framing='square']) {
		aspect-ratio: 1;
	}
	:where(.gallery__frame) :global(.gallery__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.gallery__frame[data-framing='whole']) :global(.gallery__image) {
		object-fit: contain;
	}
	.gallery__caption {
		max-width: 27em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	.gallery__badge {
		display: grid;
		place-items: center;
		position: absolute;
		inset-block-start: var(--so-space-xs);
		inset-inline-end: var(--so-space-xs);
		width: 2.25rem;
		height: 2.25rem;
		border-radius: var(--so-radius-pill);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.gallery__badge:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	@media print {
		.gallery__badge {
			display: none;
		}
	}
	:where(.gallery--layout-tight) .gallery__grid {
		gap: var(--so-space-xs);
	}
	:where(.gallery--layout-tight) .gallery__frame:where([data-framing='auto']) {
		aspect-ratio: 1;
		border-radius: var(--so-radius-sm);
	}
	:where(.gallery__grid[data-lead]) .gallery__item:where(:first-child) {
		grid-column: 1 / -1;
	}
	:where(.gallery__grid[data-lead] .gallery__item:first-child) .gallery__frame:where([data-framing='auto']) {
		aspect-ratio: 16 / 9;
	}
	:where(.gallery__inner[data-solo]) .gallery__grid {
		max-width: var(--so-container-reading);
		width: 100%;
		min-width: 0;
	}
	@container (max-width: 18rem) {
		.gallery__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (min-width: 40rem) {
		.gallery__grid {
			grid-template-columns: repeat(var(--gallery-medium), minmax(0, 1fr));
		}
	}
	@container (min-width: 56rem) {
		.gallery__grid {
			grid-template-columns: repeat(var(--gallery-wide), minmax(0, 1fr));
		}
		:where(.gallery--layout-default, .gallery--layout-lead, .gallery--layout-wide) .gallery__grid {
			gap: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		.gallery__inner:where([data-solo]) {
			flex-flow: row wrap;
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.gallery__inner[data-solo]) .gallery__intro {
			flex: 4 1 min(100%, 16rem);
		}
		:where(.gallery__inner[data-solo]) .gallery__grid {
			flex: 6 1 min(100%, 24rem);
		}
	}
</style>
