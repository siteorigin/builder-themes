<script>
	/**
	 * Embed: content from another site, such as a booking calendar, an audio player or a newsletter form, in a sandboxed
	 * frame under an optional heading. The frame has a heavy square edge and steps in from the edge beneath the
	 * statement, its Show control a violet square and a marker-face label.
	 *
	 * The frame (../runtime/EmbedFrame.svelte) takes only the HTTPS address of the content, read from a pasted address
	 * or embed code. Unless the placement turns it off, it loads only when a visitor presses Show. An empty or unusable
	 * address shows nothing.
	 */
	import { has } from '../runtime/util.js';
	import { parseEmbedUrl } from '../runtime/embed.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Book an intro call',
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
	const empty = $derived(!hasIntro && !parseEmbedUrl(url));
</script>

<section class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, empty && 'embed-section--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['embed-section__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['embed-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
	</div>
</section>

<style>
	.embed-section {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.embed-section__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.embed-section__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.embed-section__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.embed-section__lead {
		max-width: 34rem;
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
		opacity: 0.8;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in beneath it, to the far side. */
	@media (min-width: 1024px) {
		.embed-section__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-sm);
		}
		.embed-section__eyebrow,
		.embed-section__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.embed-section__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 6 / 12, 1) + 1) / -1;
		}
	}

	/* The square frame reserves room for the provider's name as well as the work. */
	.embed-section__inner :global(div:where(.so-embed__frame)) {
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
	}
	/* A fixed height applies to the loaded frame. Before activation, allow enough height for
	   the button, even when a 100px player has a long title or the text is enlarged. */
	.embed-section__inner :global(div:where(.so-embed__frame:has(.so-embed__show))) {
		container-type: inline-size;
		min-height: min-content;
	}
	.embed-section__inner :global(div:where(.so-embed__show--waiting)) {
		position: static;
		height: auto;
		text-align: start;
	}
	.embed-section__inner :global(button:where(.so-embed__show)) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
		text-align: start;
	}
	.embed-section__inner :global(button:where(.so-embed__show:focus-visible)) {
		outline: 3px solid currentColor;
		outline-offset: -6px;
	}
	.embed-section__inner :global(svg:where(.so-embed__icon)) {
		width: 4rem;
		height: 4rem;
		padding: var(--so-space-sm);
		border-radius: 0;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.embed-section__inner :global(span:where(.so-embed__label, .so-embed__note)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-inline-size: 100%;
		opacity: 1;
	}
	.embed-section__inner :global(span:where(.so-embed__title)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.embed-section__inner :global(p:where(.so-embed__links)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.embed-section__inner :global(a:where(.so-embed__open)) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.embed-section__inner :global(button:where(.so-embed__show:hover) svg:where(.so-embed__icon)) {
			background: var(--so-color-brand-strong);
		}
	}

	/* From desktop the frame steps in from the edge, a column or two under the statement. */
	@media (min-width: 1024px) {
		.embed-section__inner {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
		}
		.embed-section__intro {
			grid-column: 1 / -1;
		}
		:where(.embed-section__inner) :global(.embed-section__frame) {
			grid-column: calc(round(var(--so-grid-columns) / 6, 1) + 1) / -1;
		}
		:where(.embed-section__inner) :global(.embed-section__frame):where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	:global(:where(html:not([data-so-editing]))) .embed-section--empty {
		display: none !important;
	}
</style>
