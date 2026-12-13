<script>
	/**
	 * Keep the Builder's multi-picture picker and viewer. Wall, strip and numbered
	 * trail share the same actions. Missing pictures leave no holes outside Edit.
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
		pictureFit = 'cover',
		showCaptions = true,
		columns = '3',
		stageRings = 'center',
		variant_tone = 'default',
		variant_shape = 'landscape',
		variant_arrangement = 'wall',
		so_text,
		so_editing = false,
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
	const count = $derived(so_editing ? images.length : images.filter((item) => has(item.image)).length);
	const trail = $derived(variant_arrangement === 'trail');
	const strip = $derived(variant_arrangement === 'strip');
	const screens = $derived(variant_shape === 'screen');
	const cols = $derived(count === 4 && columns === '3' ? 2 : Math.min(Number(columns), count));
	const thirds = $derived(trail && (count === 3 || count === 5 || count === 6 || count === 9));
	const labeled = (item) => (showCaptions && has(item.caption)) ||
		(!item.image?.decorative && (has(item.image?.alt) || has(item.image?.fallbackAlt)));

	// A sliver of the next picture counts as visible to Tab. Bring the whole
	// focused link into the strip, in either direction, without moving a pointer.
	function track(list) {
		if (so_editing || (!strip && !trail)) return;
		function focus(event) {
			const target = event.target.closest('a.so-action');
			if (!target?.matches(':focus-visible') || list.scrollWidth <= list.clientWidth) return;
			const box = list.getBoundingClientRect();
			const link = target.getBoundingClientRect();
			if (link.left < box.left + 5 || link.right > box.right - 5) {
				target.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'instant' });
			}
		}
		// Let the arrow keys reach pictures with no link of their own.
		function measure() {
			const scrolls = list.scrollWidth > list.clientWidth + 1 && getComputedStyle(list).overflowX === 'auto';
			if (scrolls && list.querySelector('li > figure')) list.tabIndex = 0;
			else list.removeAttribute('tabindex');
		}
		const observer = new ResizeObserver(measure);
		observer.observe(list);
		list.addEventListener('focusin', focus);
		return () => {
			observer.disconnect();
			list.removeEventListener('focusin', focus);
			list.removeAttribute('tabindex');
		};
	}
</script>

{#if count || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'gallery', 'so-section', `gallery--tone-${variant_tone}`, `gallery--shape-${variant_shape}`, `gallery--arrangement-${variant_arrangement}`,
		!screens && pictureFit === 'contain' && 'gallery--fit',
		variant_tone === 'stage' && `gallery--rings-${stageRings}`, so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['gallery__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['gallery__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['gallery__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['gallery__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['gallery__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul
				class={[
					'gallery__grid', count === 1 && 'gallery__grid--single',
					strip && 'gallery__strip', strip && so_o?.strip,
					!strip && !trail && 'gallery__wall',
					so_o?.grid
				]}
				aria-label={has(heading) ? heading : undefined}
				style:--gallery-columns={cols}
				class:gallery__grid--thirds={thirds}
				{@attach track}
			>
				{#each images as item (item.id)}
					{#if so_editing || has(item.image)}
						{@const captioned = showCaptions && has(item.caption)}
						{@const action = item.action === 'link' && !labeled(item) && !so_editing ? 'none' : item.action}
						<li class="gallery__item">
							<SoAction mode={action} link={item.link} image={item.image} group={[uid, 'photos']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class={['gallery__picture', so_o?.picture, so_oi?.[item.id]?.picture]}>
										<SoImage
											image={action === 'image' ? thumbnail(item.image) : item.image}
											sizes="auto, 100vw"
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={settle ? 'settle' : undefined}
											data-appear-stagger={settle ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if captioned || trail}
										<figcaption
											aria-hidden={!captioned ? 'true' : undefined}
											class={[
												'gallery__caption', action === 'image' && 'gallery__caption--action',
												!captioned && 'gallery__caption--empty', so_o?.caption, so_oi?.[item.id]?.caption
											]}
										>
											{#if captioned}<span data-so-text={so_text?.('images.caption', item.id)} class="gallery__caption-text">{item.caption}</span>{/if}
										</figcaption>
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.gallery__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xs);
	}
	.gallery__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__eyebrow {
		color: var(--so-color-accent);
	}
	.gallery__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.gallery__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.gallery--tone-inverse) .gallery__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	:where(.gallery) {
		--gallery-mark: var(--so-color-brand);
		--gallery-on-mark: var(--so-color-on-brand);
		--gallery-rule: color-mix(in srgb, currentColor 14%, transparent);
		--gallery-surface: var(--so-color-surface);
	}
	:where(.gallery--tone-inverse) {
		--gallery-mark: var(--so-color-accent);
		--gallery-on-mark: var(--so-color-inverse);
	}
	/* Each picture sits in an interface frame: a hairline, the large radius, a white surface and a mono caption bar. */
	.gallery__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		margin: 0;
		overflow: hidden;
		border: 1px solid var(--gallery-rule);
		border-radius: var(--so-radius-lg);
		background-color: var(--gallery-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.gallery--tone-inverse) .gallery__figure {
		box-shadow: none;
	}
	.gallery__picture {
		overflow: clip;
		width: 100%;
		max-width: 100%;
		align-self: start;
		margin-inline: auto;
	}
	:where(.gallery__figure) :global(.gallery__image) {
		display: grid;
		place-items: center;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: top left;
		background-color: var(--so-color-surface-alt);
	}
	:where(.gallery--fit .gallery__figure) :global(.gallery__image) {
		object-fit: contain;
		object-position: center;
	}
	.gallery__caption {
		padding: var(--so-space-md);
		border-block-start: 1px solid var(--gallery-rule);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	/* A picture that opens full size carries the zoom badge at the caption's end: the caption keeps clear of it. */
	.gallery__caption-text { display: block; }
	:where(.gallery__caption--action) .gallery__caption-text {
		padding-inline-end: calc(2rem + var(--so-space-xs));
	}
	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.gallery__grid:where(:focus-visible) { outline-offset: -2px; }
	.gallery__item {
		min-width: 0;
	}
	:where(.gallery__item) :global(.so-action) {
		height: 100%;
	}
	.gallery__figure {
		height: 100%;
	}
	@media (hover: hover) {
		.gallery__figure:where(:global(a.so-action:hover) *) {
			border-color: var(--so-color-brand);
		}
	}
	@media (min-width: 640px) {
		.gallery__wall {
			grid-template-columns: repeat(min(2, var(--gallery-columns)), minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.gallery__wall {
			grid-template-columns: repeat(var(--gallery-columns), minmax(0, 1fr));
			gap: var(--so-grid-gutter);
		}
	}
	.gallery__wall:where(.gallery__grid--single) {
		max-width: 54rem;
		width: 100%;
	}
	:where(.gallery__wall.gallery__grid--single) :global(.gallery__image) {
		aspect-ratio: auto;
	}
	/* Keep a common screen shape along a trail, including for a mix of tablet
	   and phone shots. The image itself is always visible in full. */
	:where(.gallery--shape-screen .gallery__figure) :global(.gallery__image) {
		aspect-ratio: 9 / 16;
		object-fit: contain;
		object-position: center;
	}
	.gallery__picture:where(.gallery--shape-screen *) {
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	.gallery__figure:where(.gallery--shape-screen .gallery__wall *) {
		padding-block-start: var(--so-space-lg);
		border-color: transparent;
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
		box-shadow: none;
	}
	.gallery__figure:where(.gallery--shape-screen .gallery__wall *):where(:not(:has(.gallery__caption))) {
		padding-block-end: var(--so-space-lg);
	}
	.gallery__picture:where(.gallery--shape-screen .gallery__wall *) {
		width: min(16rem, calc(100% - 2 * var(--so-space-lg)));
	}
	.gallery__caption:where(.gallery--shape-screen *) {
		border-block-start: 0;
		padding-block: var(--so-space-lg);
		color: var(--so-color-text);
	}

	:where(.gallery--rings-end) { --gallery-rings: 85%; }
	:where(.gallery--rings-end:dir(rtl)) { --gallery-rings: 15%; }
	:where(.gallery--rings-center, .gallery--rings-end) {
		background-image: repeating-radial-gradient(
			circle at var(--gallery-rings, 50%) 70%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.gallery--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		--gallery-mark: var(--so-color-stage-action, var(--so-color-on-brand));
		--gallery-on-mark: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.gallery__eyebrow:where(.gallery--tone-stage *), .gallery__lead:where(.gallery--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.gallery__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.gallery__heading:where(h1):where(.gallery--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.gallery__figure:where(.gallery--tone-stage *) {
		box-shadow: none;
	}
	.gallery__figure:where(.gallery--tone-stage.gallery--shape-screen *) {
		padding-block-start: 0;
		background-color: transparent;
		color: inherit;
	}
	.gallery__caption:where(.gallery--tone-stage.gallery--shape-screen *) {
		color: inherit;
	}

	/* Strip: one row from the page's start edge out past its end, so the last picture in view is cut by the screen's
	   edge and says there is more; it scrolls sideways and stops on a picture. */
	.gallery:where(.gallery--arrangement-strip) {
		overflow: clip;
	}
	.gallery__strip {
		--gallery-bleed: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		justify-content: start;
		gap: var(--so-space-lg);
		margin-inline: calc(var(--gallery-bleed) * -1);
		padding-inline: var(--gallery-bleed);
		/* Room for a focus ring and the pictures' shadow inside the scrolling box. */
		padding-block: var(--so-space-xs) var(--so-space-md);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--gallery-bleed);
		scrollbar-width: thin;
		scrollbar-color: color-mix(in srgb, currentColor 45%, transparent) transparent;
	}
	.gallery__item:where(.gallery--arrangement-strip *) {
		flex: 0 0 min(78vw, 30rem);
		scroll-snap-align: start;
	}
	.gallery__item:where(.gallery--arrangement-strip.gallery--shape-screen *) {
		flex-basis: clamp(13.5rem, 32vw, 21.5rem);
	}
	.gallery__figure:where(.gallery--arrangement-strip.gallery--shape-screen *) {
		overflow: visible;
		border: none;
		background-color: transparent;
		color: inherit;
	}
	.gallery__caption:where(.gallery--arrangement-strip.gallery--shape-screen *) {
		padding: var(--so-space-md) 0 0;
		color: inherit;
	}
	.gallery__item:where(.gallery__strip.gallery__grid--single *) {
		flex-basis: min(100%, 46rem);
	}
	.gallery__item:where(.gallery--shape-screen .gallery__strip.gallery__grid--single *) {
		flex-basis: min(100%, 21.5rem);
	}

	/* Trail: every picture in view at once, each a numbered stop on one line that runs under the row, out past the
	   page's end and into the next. The last stop ends it. */
	.gallery:where(.gallery--arrangement-trail) {
		overflow: clip;
	}
	.gallery__grid:where(.gallery--arrangement-trail *) {
		counter-reset: stop;
		display: grid;
		align-items: stretch;
	}
	@media screen and (max-width: 767.98px) {
		/* One row along the line, the next stop always showing at the screen's edge. */
		.gallery__grid:where(.gallery--arrangement-trail *) {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: min(74vw, 20rem);
			justify-content: start;
			column-gap: var(--so-space-lg);
			max-width: none;
			margin-inline: calc(var(--so-container-gutter) * -1);
			padding-inline: var(--so-container-gutter);
			/* Room for a focus ring inside the scrolling box. */
			padding-block: var(--so-space-xs);
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scroll-snap-type: x proximity;
			scroll-padding-inline: var(--so-container-gutter);
			scrollbar-width: thin;
			scrollbar-color: color-mix(in srgb, currentColor 45%, transparent) transparent;
		}
		.gallery__item:where(.gallery--arrangement-trail *) {
			scroll-snap-align: start;
		}
	}
	.gallery__item:where(.gallery--arrangement-trail *) {
		counter-increment: stop;
	}
	.gallery__figure:where(.gallery--arrangement-trail *) {
		padding-block-start: 0;
		overflow: visible;
		border: 0;
		background: none;
		box-shadow: none;
		color: inherit;
	}
	.gallery__picture:where(.gallery--arrangement-trail *) { border-radius: var(--so-radius-lg); }
	.gallery__caption:where(.gallery--arrangement-trail *) {
		--stop: 2.5rem;
		position: relative;
		padding: 0;
		border: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	/* The words keep the stop's room themselves, so no padding on the caption brings them under it. */
	.gallery__caption-text:where(.gallery--arrangement-trail *) {
		padding-block-start: calc(var(--stop) + var(--so-space-lg));
	}
	.gallery__caption:where(.gallery--arrangement-trail .gallery__caption--empty) {
		min-height: calc(var(--stop) + var(--so-space-md));
	}
	:where(.gallery__item:has(.gallery__caption--empty)) :global(.so-action--image)::after {
		inset-block: var(--so-space-xs) auto;
	}
	.gallery__caption:where(.gallery--arrangement-trail *)::before {
		content: counter(stop) / '';
		position: absolute;
		z-index: 1;
		inset-block-start: var(--so-space-md);
		inset-inline-start: 0;
		display: grid;
		place-items: center;
		width: var(--stop);
		height: var(--stop);
		border-radius: var(--so-radius-pill);
		background-color: var(--gallery-mark);
		color: var(--gallery-on-mark);
		font-size: var(--so-text-body-size);
		line-height: 1;
	}
	.gallery__caption:where(.gallery--arrangement-trail *)::after {
		content: '';
		position: absolute;
		inset-block-start: calc(var(--so-space-md) + var(--stop) / 2 - 2px);
		inset-inline-start: 0;
		width: calc(100% + var(--so-space-lg));
		border-block-start: 4px solid var(--gallery-mark);
	}
	.gallery__caption:where(.gallery--arrangement-trail .gallery__item:last-child *)::after {
		content: none;
	}
	@media (min-width: 768px) {
		.gallery__grid:where(.gallery--arrangement-trail *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-2xl);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.gallery__caption:where(.gallery--arrangement-trail .gallery__item:nth-child(even):not(:last-child) *)::after {
			width: calc(100% + 50vw);
		}
	}
	@media (min-width: 1024px) {
		.gallery__grid:where(.gallery--arrangement-trail *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.gallery__grid:where(.gallery__grid--thirds) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A row's last stop sends the line out past the page. */
		.gallery__caption:where(.gallery__grid--thirds .gallery__item:nth-child(3n):not(:last-child) *)::after,
		.gallery__caption:where(.gallery--arrangement-trail .gallery__grid:not(.gallery__grid--thirds) .gallery__item:nth-child(4n):not(:last-child) *)::after {
			width: calc(100% + 50vw);
		}
	}
	@media print, screen and (scripting: none) {
		.gallery__strip, .gallery__grid:where(.gallery--arrangement-trail *) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-flow: row;
			margin: 0;
			padding: 0;
			overflow: visible;
		}
		.gallery__item { break-inside: avoid; }
		.gallery__grid:where(.gallery__grid--single) { grid-template-columns: minmax(0, 1fr); }
		.gallery__caption:where(.gallery--arrangement-trail *)::after { content: none; }
	}
	@media screen and (scripting: none) and (max-width: 639.98px) {
		.gallery__strip, .gallery__grid:where(.gallery--arrangement-trail *) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
