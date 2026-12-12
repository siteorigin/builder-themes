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
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, so_o?.root, className]}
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
		<div class={['embed-section__main', so_o?.media]}>
			<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
		</div>
	</div>
</section>

<style>
	:where(.embed-section) {
		--embed-section-muted: var(--so-color-muted);
	}
	/* The section is the container its rail answers to, measured inside the page's gutters, as every headed band's is. */
	.embed-section {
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
		.embed-section__inner {
			--embed-section-columns: max(2, var(--so-grid-columns));
			--embed-section-rail: round(max(1, min(var(--embed-section-columns) - 1, var(--embed-section-columns) * var(--embed-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--embed-section-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.embed-section__intro {
			grid-column: 1 / span var(--embed-section-rail);
			min-width: 0;
			max-width: none;
			align-self: start;
		}
		.embed-section__main {
			grid-column: calc(var(--embed-section-rail) + 1) / -1;
		}
		.embed-section__main:where(:only-child) {
			grid-column: 1 / span round(var(--embed-section-columns) * 3 / 4, 1);
		}
	}
</style>
