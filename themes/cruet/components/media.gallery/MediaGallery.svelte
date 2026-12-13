<script>
	/**
	 * Gallery, a contact sheet: a short introduction, then pictures on one 3:2 ratio, each on a thin paper mat
	 * with its caption set beneath it in the mat's lower margin. Three columns, then two, then one. No hover zoom: a
	 * picture that does something (opens, links) only darkens its mat's edge.
	 *
	 * The window sets the pictures as panes of one window, two to a row between dark bars, each caption on the bar under
	 * its pane and a sill along the foot: one view at two times of day.
	 *
	 * The panorama sets long pictures one under another, each two and a half times as wide as it is tall. A wide window
	 * shows them whole; on a phone each is longer than the screen and is followed along with a finger (or, once it has
	 * the focus, the arrow keys), its caption staying put under it over a line that shows how far along it you are.
	 *
	 * What a click on a picture does is the runtime Action's: open it full size in the page's image viewer (one viewer
	 * for the whole gallery, stepping from picture to picture, which loads the full-size file only then, so the list
	 * shows a smaller copy), follow its link, or nothing. With the Settle in entrance each picture is marked for the
	 * site's entrances, the ones that come into view together one after another.
	 *
	 * An entry without a picture is never an empty frame. In a set where others have pictures it keeps their shape as a
	 * paper panel with its caption set in italic over a printer's ornament, like a table card, which opens and links
	 * nowhere; one with neither picture nor caption is left out. With no pictures at all the gallery draws nothing on the
	 * site, since captions mean nothing without them, unless its heading is the page's title, which stays. As it is
	 * edited it keeps its place and lists its captions, each on a dotted rule after an olive diamond.
	 */
	import { has, thumbnail } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Around the kitchen',
		heading = 'A look inside',
		headingLevel = 'h2',
		lead = 'The room, the bench and the first loaves of the morning, as we found them this week.',
		images = [],
		imageEntrance = 'none',
		variant_tone = 'default',
		variant_layout = 'even',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const settle = $derived(imageEntrance === 'settle');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Whether any entry has a picture, and the entries to show: with no pictures at all, the captions only as it is edited. */
	const pictured = $derived((Array.isArray(images) ? images : []).some((item) => has(item?.image)));
	const shown = $derived(pictured || so_editing ? (Array.isArray(images) ? images : []).filter((item) => has(item?.image) || has(item?.caption)) : []);
	/** Pictures longer than a phone's screen: one that opens nothing takes the focus itself, so the keys can move along it. */
	const long = $derived(variant_layout === 'panorama' && pictured);
	/** The large first picture, where the layout has one: it spans rows of the grid, so its cell can be made taller. */
	const opener = $derived(variant_layout === 'lead' && pictured && shown.length > 2 ? shown[0] : undefined);
</script>

{#if shown.length > 0 || so_editing || (hasIntro && headingLevel === 'h1')}
	<section
		class={['gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`, shown.length > 0 && !pictured && 'gallery--text', so_o?.root, className]}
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
			{#if shown.length > 0}
				<ul class={['gallery__grid', so_o?.grid]} role="list">
					{#each images ?? [] as item (item.id)}
						{#if shown.includes(item)}
							{#if has(item.image)}
								<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
								<li class={['gallery__item', item.action !== 'none' && 'gallery__item--live', item === opener && so_o?.leadCell]} tabindex={long && item.action === 'none' ? 0 : undefined}>
									<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, 'photos']}>
										<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
											<SoImage
												image={item.action === 'image' ? thumbnail(item.image) : item.image}
												sizes="auto, 100vw"
												class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
												data-appear={settle ? 'settle' : undefined}
												data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
											/>
											{#if has(item.caption)}<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption]}>{item.caption}</figcaption>{/if}
										</figure>
									</SoAction>
								</li>
							{:else}
								<li class={['gallery__item', item === opener && so_o?.leadCell]}>
									<div class={['gallery__card', so_o?.item, so_oi?.[item.id]?.item]}>
										<p data-so-text={so_text?.('images.caption', item.id)} class={['gallery__text', so_o?.caption]}>{item.caption}</p>
										<span class="gallery__ornament" aria-hidden="true"></span>
									</div>
								</li>
							{/if}
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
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
	.gallery {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.gallery__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The introduction: eyebrow, heading and lead, stacked at the start edge. */
	.gallery__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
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
	/* On a dark band the eyebrow takes the accent, as every Cruet section's does. */
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		color: var(--so-color-accent);
	}
	.gallery__heading {
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.gallery__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		text-wrap: balance;
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* One ratio, three columns on a desktop, two on a tablet (three for a set of three) and one on a phone. */
	.gallery__grid {
		--gallery-bar: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	@media (min-width: 560px) {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Three pictures (or six, or nine) take three columns from a tablet, so a row never ends on a lone picture. */
	@media (min-width: 720px) {
		.gallery__grid:where(:has(> :last-child:nth-child(3n))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 960px) {
		.gallery__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Two pictures share the row in halves rather than leaving a third of it empty, and four stand in two pairs
		   rather than three and one alone. */
		.gallery__grid:where(:has(> :nth-child(2):last-child), :has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* One picture alone is shown at a reading width from the start edge, under the heading, not in a third of a row. */
	@media (min-width: 560px) {
		.gallery__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, min(100%, 46rem));
		}
	}
	.gallery__item {
		display: grid;
		min-inline-size: 0;
	}
	/* The link or button around a picture fills its cell, so every mat in a row ends level whatever its caption. */
	:where(.gallery__item) :global(.so-action) {
		display: grid;
		min-inline-size: 0;
	}
	/* The mat: a paper margin with a hairline edge, deeper beneath the picture, where the caption sits. */
	.gallery__figure {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		padding: var(--so-space-mat, var(--so-space-xs));
		/* The paper is drawn only where there is a mat: at 0 it has no width, and the caption stands on the ground. */
		background: linear-gradient(var(--mat-paper, var(--so-color-surface)) 0 0) 0 0 / calc(var(--so-space-mat, 1px) * 9999) 100% no-repeat;
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.gallery--tone-inverse) .gallery__figure {
		--mat-paper: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.gallery__figure) :global(.gallery__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: 0;
	}
	.gallery__caption {
		color: var(--so-color-muted);
		/* A short note under a picture is the one place Cruet sets a line in italic, as a menu does for an origin. */
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-wrap: pretty;
	}
	:where(.gallery--tone-inverse) .gallery__caption {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	/*
	 * An entry without a picture among pictured ones: the mat holds a tinted panel the pictures' shape, with the caption
	 * in italic over two hairlines and an olive diamond, as a table card sets a dish's name.
	 */
	.gallery__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		justify-items: center;
		gap: var(--so-space-sm);
		/* The cell's width, and on a phone the caption's height: a panel the size of a photograph would hold one line. */
		inline-size: 100%;
		min-inline-size: 0;
		padding: var(--so-space-xl) var(--so-space-lg);
		text-align: center;
		background: var(--so-color-surface-alt);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		box-shadow: inset 0 0 0 var(--so-space-xs) var(--so-color-surface);
	}
	/* In columns the card takes its row's height, the pictured entries' mats beside it setting it. */
	@media (min-width: 560px) {
		.gallery__card {
			min-block-size: 10rem;
		}
	}
	:where(.gallery--tone-muted) .gallery__card {
		background: var(--so-color-background);
	}
	:where(.gallery--tone-inverse) .gallery__card {
		background: color-mix(in srgb, currentColor 5%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		box-shadow: none;
	}
	.gallery__text {
		max-inline-size: 18em;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-style: italic;
		text-wrap: balance;
	}
	.gallery__ornament {
		position: relative;
		inline-size: min(6rem, 50%);
		block-size: var(--so-space-sm);
		border-block: 1px solid color-mix(in srgb, currentColor 30%, transparent);
	}
	.gallery__ornament::before {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline: 0;
		inline-size: 7px;
		block-size: 7px;
		margin-inline: auto;
		transform: translateY(-50%) rotate(45deg);
		background: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.gallery--tone-inverse) .gallery__ornament::before {
		background: var(--so-color-accent);
	}

	/*
	 * Large first picture: it takes two of the three columns and the height of the two beside it, and any more run in
	 * threes beneath. On a phone it has the full width, with the rest in pairs under it.
	 */
	:where(.gallery--layout-lead:not(.gallery--text)) .gallery__grid:where(:has(> :nth-child(3))) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	:where(.gallery--layout-lead:not(.gallery--text)) .gallery__item:where(:first-child:not(:nth-last-child(-n + 2))) {
		grid-column: 1 / -1;
	}
	@media (min-width: 720px) {
		:where(.gallery--layout-lead:not(.gallery--text)) .gallery__grid:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.gallery--layout-lead:not(.gallery--text)) .gallery__item:where(:first-child:not(:nth-last-child(-n + 2))) {
			grid-row: span 2;
			grid-column: span 2;
		}
		:where(.gallery--layout-lead:not(.gallery--text) .gallery__item:first-child:not(:nth-last-child(-n + 2))) .gallery__figure {
			grid-template-rows: minmax(0, 1fr) auto;
			align-content: stretch;
		}
		/* The two beside it set the height: the large picture asks for none of its own. */
		:where(.gallery--layout-lead:not(.gallery--text) .gallery__item:first-child:not(:nth-last-child(-n + 2)) .gallery__figure) :global(.gallery__image) {
			aspect-ratio: auto;
			block-size: 0;
			min-block-size: 100%;
		}
	}

	/*
	 * The window: the pictures are its panes, the same size, between bars in the dark ground, with a sill in the brand's
	 * colour standing out past it. The words are centred over it.
	 */
	:where(.gallery--layout-window) .gallery__inner {
		gap: var(--so-space-xl);
	}
	:where(.gallery--layout-window) .gallery__intro {
		align-items: center;
		text-align: center;
	}
	:where(.gallery--layout-window) .gallery__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		max-inline-size: 15em;
		text-wrap: balance;
	}
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__grid {
		--window-bar: calc(clamp(0.5rem, 1.1vw, 0.9rem) * var(--gallery-bar) / 100);
		position: relative;
		inline-size: 100%;
		max-inline-size: 66rem;
		margin-inline: auto;
		margin-block-end: clamp(1rem, 2.2vw, 1.75rem);
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--window-bar);
		padding: var(--window-bar);
		background-color: var(--so-color-inverse);
	}
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 1fr);
		max-inline-size: 36rem;
	}
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__grid::after {
		content: '';
		position: absolute;
		inset-block-start: 100%;
		inset-inline: calc(var(--so-container-gutter) * -0.5);
		block-size: clamp(1rem, 2.2vw, 1.75rem);
		background-color: var(--so-color-brand);
	}
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__figure {
		--mat-paper: transparent;
		position: relative;
		grid-template-rows: auto 1fr;
		gap: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
	}
	:where(.gallery--layout-window:not(.gallery--text) .gallery__figure) :global(.gallery__image) {
		aspect-ratio: 4 / 7;
	}
	/* The bar across each pane, at a third of its height: the pane's own light stands over it. */
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__figure::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset-inline: 0;
		inset-block-start: 24%;
		block-size: calc(var(--window-bar) * 0.75);
		background-color: var(--so-color-inverse);
		pointer-events: none;
	}
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__caption {
		padding: var(--so-space-xs) var(--so-space-2xs) 0;
		color: var(--so-color-on-inverse);
		text-align: center;
		text-wrap: balance;
	}
	:where(.gallery--layout-window:not(.gallery--text)) .gallery__card {
		min-block-size: 100%;
		border-radius: 0;
		color: var(--so-color-text);
	}
	@media (min-width: 768px) {
		:where(.gallery--layout-window:not(.gallery--text) .gallery__figure) :global(.gallery__image) {
			aspect-ratio: 5 / 6;
		}
		:where(.gallery--layout-window:not(.gallery--text)) .gallery__caption {
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
		}
	}

	/*
	 * The panorama: one long picture under another. On a phone the picture runs past the screen's edge and its cell is
	 * what moves; the caption keeps to the screen, over the line that shows the place along the picture.
	 */
	.gallery:where(.gallery--layout-panorama) {
		padding-block-start: var(--so-space-2xl);
	}
	:where(.gallery--layout-panorama) .gallery__inner {
		gap: var(--so-space-xl);
	}
	:where(.gallery--layout-panorama) .gallery__intro {
		container-type: inline-size;
		gap: var(--so-space-lg);
	}
	:where(.gallery--layout-panorama) .gallery__heading {
		max-inline-size: none;
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.5), 18.5cqi);
		line-height: 0.95;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.gallery--layout-panorama:not(.gallery--text)) .gallery__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	:where(.gallery--layout-panorama:not(.gallery--text)) .gallery__figure {
		gap: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		overflow: visible;
	}
	:where(.gallery--layout-panorama .gallery__figure) :global(.gallery__image) {
		aspect-ratio: 5 / 2;
	}
	:where(.gallery--layout-panorama:not(.gallery--text)) .gallery__caption {
		padding-block-start: var(--so-space-sm);
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-style: normal;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	@media (max-width: 767.98px) {
		.gallery__item:where(.gallery--layout-panorama:not(.gallery--text) *):where(:has(.gallery__figure)) {
			display: block;
			margin-inline: calc(var(--so-container-gutter) * -1);
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}
		:where(.gallery--layout-panorama .gallery__item) :global(.so-action) {
			display: block;
			inline-size: max-content;
			outline-offset: -4px;
		}
		:where(.gallery--layout-panorama:not(.gallery--text)) .gallery__figure {
			display: block;
			inline-size: max-content;
		}
		:where(.gallery--layout-panorama .gallery__figure) :global(.gallery__image) {
			inline-size: 200vw;
			max-inline-size: none;
		}
		:where(.gallery--layout-panorama:not(.gallery--text)) .gallery__caption {
			position: sticky;
			inset-inline-start: 0;
			box-sizing: border-box;
			inline-size: 100vw;
			padding-inline: var(--so-container-gutter);
			text-align: start;
		}
		/* The first picture says it goes on: an arrow at the end of its caption, gone once it has been followed. */
		.gallery__caption:where(.gallery--layout-panorama:not(.gallery--text) .gallery__item:first-child *)::before {
			content: '→';
			content: '→' / '';
			float: inline-end;
			color: var(--so-color-brand);
		}
		.gallery__caption:where(.gallery--layout-panorama:not(.gallery--text) .gallery__item:first-child *):where(:dir(rtl))::before {
			content: '←';
			content: '←' / '';
		}
		@supports (animation-timeline: scroll(nearest inline)) {
			.gallery__caption:where(.gallery--layout-panorama:not(.gallery--text) .gallery__item:first-child *)::before {
				animation: gallery-followed linear both;
				animation-timeline: scroll(nearest inline);
			}
			:where(.gallery--layout-panorama:not(.gallery--text)) .gallery__caption::after {
				content: '';
				display: block;
				block-size: 3px;
				margin-block-start: var(--so-space-sm);
				background:
					linear-gradient(var(--so-color-brand), var(--so-color-brand)) 0 50% / 50% 3px no-repeat,
					linear-gradient(var(--so-color-border), var(--so-color-border)) 0 50% / 100% 1px no-repeat;
				animation: gallery-along linear both;
				animation-timeline: scroll(nearest inline);
			}
		}
	}
	/* Moved by the reader's own finger, never by itself. */
	@keyframes gallery-followed {
		60%,
		100% {
			opacity: 0;
		}
	}
	@keyframes gallery-along {
		to {
			background-position: 100% 50%, 0 50%;
		}
	}

	/*
	 * No pictures at all: a list of the captions in the same columns, each opening on a dotted rule with an olive
	 * diamond, the caption in italic beneath. No panel, no mat: nothing that reads as a frame waiting for a photograph.
	 */
	:where(.gallery--text) .gallery__grid {
		row-gap: var(--so-space-lg);
	}
	:where(.gallery--text) .gallery__card {
		position: relative;
		justify-items: start;
		align-content: start;
		min-block-size: 0;
		padding: var(--so-space-sm) 0 0;
		text-align: start;
		background: none;
		border: 0;
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
		border-radius: 0;
		box-shadow: none;
	}
	:where(.gallery--text) .gallery__card::before {
		content: '';
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		inline-size: 7px;
		block-size: 7px;
		transform: translateY(-50%) rotate(45deg);
		background: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.gallery--tone-inverse.gallery--text) .gallery__card::before {
		background: var(--so-color-accent);
	}
	:where(.gallery--text) .gallery__text {
		max-inline-size: none;
		text-wrap: pretty;
	}
	:where(.gallery--text) .gallery__ornament {
		display: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		.gallery__figure {
			transition: border-color 160ms ease;
		}
	}
	@media (hover: hover) {
		:where(.gallery__item--live:hover) .gallery__figure {
			border-color: color-mix(in srgb, currentColor 55%, transparent);
		}
	}
</style>
