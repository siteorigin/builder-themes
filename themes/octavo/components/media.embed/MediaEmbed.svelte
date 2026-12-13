<script>
	/**
	 * Embed section.
	 * The move: a narrow introduction rail hung from a hairline beside the hairline frame on the site grid
	 * (stacked on a phone); the frame's own link to the source always shows, so a blocked embed leaves a way in.
	 *
	 * The frame is sandboxed and takes only the HTTPS address of the content, read from a pasted address or embed code.
	 * Unless the placement turns it off (`clickToLoad`), it loads only when a visitor presses Show. An empty or unusable
	 * address shows nothing.
	 */
	import { has } from '../runtime/util.js';
	import { parseEmbedUrl } from '../runtime/embed.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		caption = '',
		variant_layout = 'rail',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const empty = $derived(!parseEmbedUrl(url));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	// The notice can outgrow this minimum. The runtime sizes the live frame.
	const floor = $derived(size === 'fixed'
		? `${Math.max(100, Math.min(1600, Number(height) || 480))}px`
		: size === '1:1' ? '100cqi' : size === '4:3' ? '75cqi' : '56.25cqi');
</script>

{#if hasIntro || !empty || so_editing}
	<section
		class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, size === 'fixed' && height <= 200 && 'embed-section--compact', `embed-section--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['embed-section__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['embed-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if !empty || so_editing}
				<figure style:--embed-floor={floor} class={['embed-section__main', so_o?.media]}>
					<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
					{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-section__caption', so_o?.caption]}>{caption}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.embed-section) {
		--embed-section-muted: var(--so-color-muted);
	}
	/* The section is the container its rail answers to, measured inside the page's gutters, as every headed band's is. */
	.embed-section {
		overflow-wrap: anywhere;
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.embed-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-inverse) {
		--embed-section-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-section__main {
		min-width: 0;
		margin: 0;
	}
	.embed-section__main:where(:empty) {
		display: none;
	}
	.embed-section__inner {
		--embed-section-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The rail's words: a kicker over a plain sans heading, under the rail's ink rule, as every headed band's are. */
	.embed-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.embed-section__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.embed-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.embed-section__lead {
		color: var(--embed-section-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The frame is drawn by the runtime's EmbedFrame, so it is reached through :global; the runtime's rules weigh two classes, these three. */
	/* design-lint-allow-component selector-weight: the runtime's frame rules weigh two classes (its own and Svelte's scope), so the skin that restyles them weighs three; a placement's styles on a part are important and still win */

	.embed-section :global(.so-embed__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.embed-section :global(.so-embed__icon) {
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border-radius: 0;
		background: transparent;
		color: var(--so-color-brand);
	}
	.embed-section :global(.so-embed__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.embed-section :global(.so-embed__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-size: var(--so-text-body-size);
	}
	.embed-section :global(.so-embed__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 1;
		color: var(--so-color-muted);
	}
	.embed-section :global(.so-embed__links) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.embed-section :global(.so-embed__open) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	/*
	 * The magazine layout: the introduction in the rail every headed band shares (a quarter of the columns by default), the frame
	 * from the next column line, the seam every band's content starts on.
	 */
	@container (min-width: 56rem) {
		:where(.embed-section--layout-rail) .embed-section__inner:where(:has(> .embed-section__main)) {
			--embed-section-columns: max(2, var(--so-grid-columns));
			--embed-section-rail: round(max(1, min(var(--embed-section-columns) - 1, var(--embed-section-columns) * var(--embed-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--embed-section-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.embed-section--layout-rail) .embed-section__intro:where(:not(:only-child)) {
			grid-column: 1 / span var(--embed-section-rail);
			min-width: 0;
			max-width: none;
			align-self: start;
		}
		:where(.embed-section--layout-rail) .embed-section__main {
			grid-column: calc(var(--embed-section-rail) + 1) / -1;
		}
		:where(.embed-section--layout-rail) .embed-section__main:where(:only-child) {
			grid-column: 1 / span round(var(--embed-section-columns) * 3 / 4, 1);
		}
	}

	:where(.embed-section--layout-stack) .embed-section__inner {
		max-inline-size: var(--so-container-reading);
	}
	.embed-section__caption {
		margin-block-start: var(--so-space-xs);
		max-inline-size: 60ch;
		color: var(--embed-section-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The runtime sets an inline ratio or height for the embedded page.
	   Only its notice gets a flexible height, until the visitor loads it. */
	@media screen {
		.embed-section :global(.so-embed) {
			container-type: inline-size;
		}
		.embed-section :global(.so-embed__frame:has(> .so-embed__show)) {
			container-type: normal;
			aspect-ratio: auto !important;
			height: auto !important;
			min-block-size: max(100px, var(--embed-floor));
		}
		.embed-section:where(.embed-section--compact) :global(.so-embed__show) {
			padding: var(--so-space-2xs) var(--so-space-sm);
			gap: var(--so-space-2xs);
		}
		.embed-section:where(.embed-section--compact) :global(.so-embed__icon) {
			display: none;
		}
	}
</style>
