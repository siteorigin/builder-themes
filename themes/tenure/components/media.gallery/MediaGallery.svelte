<script>
	/** Mounted photographs. The album opens with a large print over two rows.
	 * An empty mount stays editable on the canvas. Only pictures count towards the published set.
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
		numbered = false,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_crop = 'landscape',
		variant_mount = 'mat',
		so_editing,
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
	const shown = (item) => has(item.image?.src) || so_editing;
	const count = $derived((images ?? []).filter(shown).length);
	const empty = $derived(!hasIntro && !count && !so_editing);

	// A page link needs words of its own. The image viewer supplies a localised
	// name for opening the full image and takes the caption from the figure.
	const named = (item) => has(item.caption) || (!item.image?.decorative && (has(item.image?.alt) || has(item.image?.fallbackAlt)));
	const action = (item) => {
		if (!has(item.image?.src)) return 'none';
		if (item.action === 'image') return 'image';
		return item.action === 'link' && has(item.link) && named(item) ? 'link' : 'none';
	};
</script>

<section
	class={[
		'gallery', !empty && 'so-section', `gallery--tone-${variant_tone}`, `gallery--layout-${variant_layout}`,
		`gallery--crop-${variant_crop}`, `gallery--mount-${variant_mount}`, numbered && 'gallery--numbered',
		so_o?.root, className
	]}
	hidden={empty}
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
			<ul class={['gallery__grid', so_o?.grid]} role="list">
				{#each images as item (item.id)}
					{#if shown(item)}
						{@const mode = action(item)}
						<li class="gallery__item">
							<SoAction {mode} link={item.link} image={item.image} group={[uid, 'prints']}>
								<figure class={['gallery__figure', so_o?.item, so_oi?.[item.id]?.item]}>
									<div class="gallery__frame">
										<SoImage
											image={mode === 'image' ? thumbnail(item.image) : item.image}
											fallbackAlt={item.image?.fallbackAlt}
											sizes="auto, (min-width: 1024px) 66vw, (min-width: 768px) 50vw, 100vw"
											class={['gallery__image', so_o?.image, so_oi?.[item.id]?.image]}
											data-appear={imageEntrance === 'settle' ? 'settle' : undefined}
											data-appear-stagger={imageEntrance === 'settle' ? `${uid} ${item.id}` : undefined}
										/>
									</div>
									{#if numbered || has(item.caption) || has(item.credit)}
										<figcaption class="gallery__legend">
											{#if has(item.caption)}
												<span data-so-text={so_text?.('images.caption', item.id)} class={['gallery__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</span>
											{/if}
											{#if has(item.credit)}
												{#if has(item.caption)}<span class="so-visually-hidden"> · </span>{/if}
												<span data-so-text={so_text?.('images.credit', item.id)} class={['gallery__credit', so_o?.credit, so_oi?.[item.id]?.credit]}>{item.credit}</span>
											{/if}
										</figcaption>
									{/if}
								</figure>
							</SoAction>
						</li>
					{/if}
				{/each}
			</ul>
		{:else if so_editing}
			<p class="gallery__empty">Choose pictures from Assets to fill this gallery.</p>
		{/if}
	</div>
</section>

<style>
	:where(.gallery) {
		--gallery-mark: var(--so-color-brand);
		--gallery-quiet: var(--so-color-muted);
		--gallery-rule: var(--so-color-border);
	}
	:where(.gallery--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.gallery--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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
		--gallery-mark: var(--so-color-accent);
		--gallery-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--gallery-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.gallery) {
		--gallery-mat: var(--so-color-surface-alt);
	}
	:where(.gallery--tone-muted) {
		--gallery-mat: var(--so-color-background);
	}
	:where(.gallery--tone-inverse) {
		--gallery-mat: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.gallery {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
	}
	.gallery__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: prints / inline-size;
		counter-reset: plate;
		--gallery-mount: 100;
	}
	.gallery__empty {
		padding: var(--so-space-xl);
		border: 1px dashed var(--gallery-rule);
		color: var(--gallery-quiet);
		text-align: center;
	}
	.gallery__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
	}
	.gallery__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--gallery-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.gallery__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.gallery__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.gallery__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	.gallery__item {
		counter-increment: plate;
		min-width: 0;
		break-inside: avoid;
	}
	:where(.gallery__item) :global(.so-action) {
		height: 100%;
	}
	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		height: 100%;
		margin: 0;
	}
	:where(.gallery--mount-mat) .gallery__figure {
		padding: calc(var(--so-space-sm) * var(--gallery-mount) / 100);
		border-radius: var(--so-radius-sm);
		background-color: var(--gallery-mat);
	}
	.gallery__frame {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
		background-color: var(--gallery-mat);
	}
	:where(.gallery__frame) :global(.gallery__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.gallery--crop-portrait) :global(.gallery__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.gallery--crop-square) :global(.gallery__image) {
		aspect-ratio: 1;
	}
	:where(.gallery--crop-whole) :global(.gallery__image) {
		object-fit: contain;
	}
	.gallery__legend {
		position: relative;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-sm);
		color: var(--gallery-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.gallery--numbered) .gallery__legend {
		position: relative;
		grid-template-columns: max-content minmax(0, 1fr);
	}
	:where(.gallery--numbered) .gallery__legend::before {
		content: counter(plate, decimal-leading-zero);
		content: counter(plate, decimal-leading-zero) / '';
		color: var(--gallery-mark);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
	}
	.gallery__caption,
	.gallery__credit {
		grid-column: -2 / -1;
		max-width: 38em;
		white-space: pre-line;
	}
	.gallery__credit {
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.gallery__item) :global(.so-action--image)::after {
		inset-block-start: var(--so-space-md);
		inset-inline-end: var(--so-space-md);
		border-radius: var(--so-radius-sm);
	}
	:where(.gallery__item) :where(:global(a.so-action:not(.so-action--image))) .gallery__caption {
		color: var(--gallery-mark);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-skip-ink: auto;
	}
	/* The arrow is a box of its own, so the caption's underline stays on the words. It counts no width, so it keeps
	   to the last word's line, and draws in the room the caption keeps at its end. */
	:where(.gallery__item) :where(:global(a.so-action:not(.so-action--image))) .gallery__caption {
		padding-inline-end: 1.25em;
	}
	:where(.gallery__item) :where(:global(a.so-action:not(.so-action--image))) .gallery__caption::after {
		content: '→';
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: 0.25em;
	}
	:where(.gallery__item:dir(rtl)) :where(:global(a.so-action:not(.so-action--image))) .gallery__caption::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		.gallery__figure:where(:global(.so-action:hover) > *) {
			outline: 1px solid var(--gallery-mark);
			outline-offset: -1px;
		}
	}

	.gallery__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A single print reads at the width of a letter. A pair shares the page. */
	.gallery__grid:where(:has(> :only-child)) {
		width: 100%;
		max-width: var(--so-container-reading);
	}
	@container prints (min-width: 37rem) {
		.gallery__grid:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container prints (min-width: 57rem) {
		.gallery__grid:where(:has(> :nth-child(3)):not(:has(> :nth-child(4):last-child))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.gallery--layout-pairs) .gallery__grid:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* The opening spread. The two small prints set the height of the large
		   one, including their captions. With four pictures use two pairs. */
		:where(.gallery--layout-album .gallery__grid:has(> :nth-child(3)):not(:has(> :nth-child(4):last-child))) > .gallery__item:where(:first-child) {
			grid-area: 1 / 1 / 3 / 3;
		}
		:where(.gallery--layout-album .gallery__grid:has(> :nth-child(3)):not(:has(> :nth-child(4):last-child)) > :first-child) .gallery__frame {
			position: relative;
			flex: 1;
			min-height: 16rem;
		}
		:where(.gallery--layout-album .gallery__grid:has(> :nth-child(3)):not(:has(> :nth-child(4):last-child)) > :first-child) :global(.gallery__image) {
			position: absolute;
			inset: 0;
			height: 100%;
		}
	}
	@media print {
		.gallery__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

</style>
