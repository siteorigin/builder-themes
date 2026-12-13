<script>
	/**
	 * Embed: an eyebrow, a heading and supporting copy, then content from another site (a booking calendar, an
	 * audio player, a newsletter form) in the site's runtime frame.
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
		introPosition = 'top',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const source = $derived(parseEmbedUrl(url));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if so_editing || source || (headingLevel === 'h1' && has(heading))}
<section
	class={[
		'embed-section', 'so-section', `embed-section--tone-${variant_tone}`,
		`embed-section--layout-${variant_layout}`, `embed-section--intro-${introPosition}`,
		size === 'fixed' && 'embed-section--fixed',
		size === 'fixed' && height <= 200 && 'embed-section--compact',
		so_o?.root, className
	]}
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
		{#if so_editing || source}
			<div class={['embed-section__main', so_o?.media]}>
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.embed-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.embed-section__inner {
		--embed-section-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container-type: inline-size;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.embed-section__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.embed-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__eyebrow {
		color: var(--so-color-accent);
	}
	.embed-section__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.embed-section__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/* The runtime draws its own frame; the theme adds the one shadow and sets its words in mono. */
	:where(.embed-section__inner) :global(.so-embed__frame) {
		box-shadow: var(--so-shadow-md);
	}
	:where(.embed-section--tone-inverse) :global(.so-embed__frame) {
		box-shadow: none;
	}
	:where(.embed-section__inner) :global(.so-embed__label),
	:where(.embed-section__inner) :global(.so-embed__note),
	:where(.embed-section__inner) :global(.so-embed__open) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	:where(.embed-section__inner) :global(.so-embed__label) {
		text-transform: uppercase;
	}

	/* While the prompt is present its words set a minimum, even at the
	   shortest player height. The runtime ships its own sizing rules after
	   this stylesheet in thumbnails. Only override the prompt, never the
	   loaded frame or the part an author can size. */
	@media screen {
		.embed-section :global(:where(.so-embed__frame:has(> .so-embed__show))) {
			container-type: normal !important;
			min-height: auto !important;
			overflow: clip !important;
		}
		.embed-section--fixed :global(:where(.so-embed__frame:has(> .so-embed__show))) {
			min-height: max-content !important;
		}
		.embed-section :global(:where(.so-embed__show)) {
			position: static !important;
			height: auto !important;
			min-height: max-content;
		}
		/* Without scripting the host link is the way in. Keep it near the title. */
		:where(:global(:root:not(.so-js))) .embed-section :global(:where(.so-embed__frame)) {
			aspect-ratio: auto !important;
			height: auto !important;
			min-height: auto !important;
		}
		.embed-section--compact :global(:where(.so-embed__icon)) {
			display: none;
		}
		.embed-section--compact :global(:where(.so-embed__show)) {
			gap: var(--so-space-2xs);
			padding: var(--so-space-sm);
		}
	}
	:where(.embed-section--layout-above) .embed-section__intro {
		justify-items: center;
		text-align: center;
	}
	.embed-section__intro,
	.embed-section__main {
		grid-column: 1 / -1;
		min-width: 0;
	}
	/* A placement can be much narrower than the site. The two sides share
	   one row only when the container has room and both have content. */
	@media (min-width: 1024px) {
		:where(.embed-section--layout-default, .embed-section--layout-media-start) .embed-section__inner:where(:has(> .embed-section__intro):has(> .embed-section__main)) {
			--embed-section-columns: max(2, var(--so-grid-columns));
			--embed-section-rail: round(max(1, min(var(--embed-section-columns) - 1, var(--embed-section-columns) * var(--embed-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--embed-section-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 3%);
			align-items: start;
		}
		@container (min-width: 46rem) {
			:where(.embed-section--layout-default) .embed-section__intro:where(:not(:only-child)) {
				grid-column: 1 / span var(--embed-section-rail);
			}
			:where(.embed-section--layout-default) .embed-section__main:where(:not(:only-child)) {
				grid-column: calc(var(--embed-section-rail) + 1) / -1;
			}
			:where(.embed-section--layout-media-start) .embed-section__intro:where(:not(:only-child)) {
				grid-column: calc(var(--embed-section-columns) - var(--embed-section-rail) + 1) / -1;
				grid-row: 1;
			}
			:where(.embed-section--layout-media-start) .embed-section__main:where(:not(:only-child)) {
				grid-column: 1 / span calc(var(--embed-section-columns) - var(--embed-section-rail));
				grid-row: 1;
			}
			:where(.embed-section--intro-center:not(.embed-section--layout-above)) .embed-section__intro {
				align-self: center;
			}
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 480px) {
		@container (min-width: 46rem) {
			:where(.embed-section--intro-sticky:not(.embed-section--layout-above)) .embed-section__intro:where(:not(:only-child)) {
				position: sticky;
				top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}
</style>
