<script>
	/**
	 * The frame accepts a single HTTPS address. A visitor can open the original without loading it here.
	 */
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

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
		variant_tone = 'default',
		variant_layout = 'stacked',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const ready = $derived(parseEmbedUrl(url));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if ready || so_editing}
<section
	class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, `embed-section--layout-${variant_layout}`, so_o?.root, className]}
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
		<figure data-size={size} class={['embed-section__content', so_o?.content]}>
			<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-section__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the frame, its links and the Show button belong to the runtime and carry its scoped styles. */
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.embed-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.embed-section:where(.embed-section--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.embed-section:where(.embed-section--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-section__inner {
		--embed-section-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.embed-section__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.embed-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.embed-section--tone-inverse) .embed-section__eyebrow {
		color: var(--so-color-accent);
	}
	.embed-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.embed-section__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	.embed-section__content {
		--so-radius-lg: var(--so-radius-board, var(--so-radius-md));
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		max-width: 60rem;
		min-width: 0;
		margin: 0;
	}
	.embed-section__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__caption {
		color: var(--so-color-on-inverse);
	}

	:where(.embed-section--layout-centered) .embed-section__inner {
		align-items: center;
	}
	:where(.embed-section--layout-centered) .embed-section__intro {
		align-items: center;
		text-align: center;
	}
	/* Flex shares divide only what the chosen gap leaves. With no words the content keeps its full width. */
	@media (min-width: 768px) {
		:where(.embed-section--layout-beside) .embed-section__inner:where(:has(.embed-section__intro)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.embed-section--layout-beside) .embed-section__intro {
			flex: var(--embed-section-share) 1 0;
		}
		:where(.embed-section--layout-beside .embed-section__inner:has(.embed-section__intro)) .embed-section__content {
			flex: calc(12 - var(--embed-section-share)) 1 0;
		}
	}

	:where(.embed-section--layout-centered) :global(.embed-section__frame) {
		align-self: center;
	}
	/* Keep the directions or original address close to the frame. */
	.embed-section :global(.so-embed) {
		gap: var(--so-space-xs);
	}

	/* Visitors see this face of the board before asking to load the other site. */
	.embed-section :global(.so-embed__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		background-image: repeating-linear-gradient(to bottom, transparent 0 31px, color-mix(in srgb, currentColor 5%, transparent) 31px 32px);
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-section :global(.so-embed__links) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.embed-section :global(.so-embed__open) {
		color: var(--so-color-brand);
		font-weight: var(--so-text-eyebrow-weight);
		max-width: 100%;
		min-height: 44px;
	}
	/* The requested height belongs to the loaded frame. Until then make room for the whole title and host. */
	.embed-section :global(.so-embed__frame:has(> .so-embed__show)) {
		box-sizing: content-box;
		width: auto;
		container-type: normal;
		overflow: clip;
		min-height: auto;
	}
	.embed-section__content:where([data-size="fixed"]) :global(.so-embed__frame:has(> .so-embed__show)) {
		min-height: min-content;
	}
	.embed-section :global(.so-embed__show) {
		--pavilion-action-hover: var(--so-color-brand-strong);
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__show) {
		--pavilion-action-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
	/* The mark is a plain glyph in the brand colour (the lime cue on the dark ground), not a badge. */
	.embed-section :global(.so-embed__icon) {
		width: 2.25rem;
		height: 2.25rem;
		margin-block-end: 0;
		padding: 0;
		border-radius: 0;
		background: none;
		color: var(--so-color-brand);
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__icon) {
		color: var(--so-color-accent);
	}
	.embed-section :global(.so-embed__title) {
		order: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.embed-section :global(.so-embed__note) {
		order: 2;
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-text);
		opacity: 1;
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__note) {
		color: var(--so-color-on-inverse);
	}
	/* The label is drawn as the theme's primary button: the whole frame is the one target, this is what it says. */
	.embed-section :global(.so-embed__label) {
		order: 3;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		max-width: 100%;
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button);
		background: var(--pavilion-action-fill, var(--so-color-brand));
		color: var(--so-color-on-brand);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.embed-section :global(.so-embed__show:active .so-embed__label) {
		background: var(--so-color-brand-strong);
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__open) {
		color: var(--so-color-on-inverse);
	}
	.embed-section :global(.so-embed__open:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__label) {
		background: var(--pavilion-action-fill, var(--so-color-on-inverse));
		color: var(--so-color-inverse);
	}
	.embed-section:where(.embed-section--tone-inverse) :global(.so-embed__show:active .so-embed__label) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
</style>
