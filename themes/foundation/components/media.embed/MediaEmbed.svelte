<script>
	/**
	 * Embed: content from another site, such as a booking calendar, an audio player or a newsletter form, in a sandboxed
	 * frame under an optional heading.
	 *
	 * The frame (../runtime/EmbedFrame.svelte) takes only the HTTPS address of the content, read from a pasted address
	 * or embed code. Unless the placement turns it off, it loads only when a visitor presses Show. An empty or unusable
	 * address shows nothing.
	 */
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

	let {
		eyebrow = '',
		heading = 'Book a time',
		headingLevel = 'h2',
		lead = '',
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		inset = false,
		align = 'center',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Follow the frame's own test. Keep a place to finish the settings in Edit.
	const shown = $derived(Boolean(so_editing || so_text || parseEmbedUrl(url)));
</script>

{#if shown}
	<section
		class={[
			'embed-section', 'so-section',
			`embed-section--tone-${variant_tone}`,
			size === 'fixed' && 'embed-section--fixed',
			`embed-section--layout-${variant_layout}`,
			`embed-section--align-${align}`,
			inset && 'embed-section--inset',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['embed-section__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['embed-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<div class={['embed-section__media', so_o?.media]}>
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__object', so_o?.frame]} />
			</div>
		</div>
	</section>
{/if}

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
		--embed-split: 4;
		container: embed-wrap / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.embed-section--layout-reading) .embed-section__inner {
		max-width: var(--so-container-reading);
	}
	:where(.embed-section--layout-centered) .embed-section__intro {
		align-items: center;
		text-align: center;
		margin-inline: auto;
	}

	.embed-section__intro {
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
	.embed-section__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.embed-section__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.embed-section__media {
		min-width: 0;
	}
	:where(.embed-section--inset) .embed-section__media {
		padding: min(var(--so-space-lg), 5%);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	:where(.embed-section__media) :global(.embed-section__object) {
		margin-inline: auto;
	}

	/* Keep the introduction first on phones and when a column or enlarged
	   text leaves too little room for the two sides. */
	@media (min-width: 1024px) {
		:where(.embed-section--layout-split) .embed-section__inner:where(:has(> .embed-section__intro)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--embed-split) / 12) minmax(0, 1fr);
		}
		:where(.embed-section--layout-media-first) .embed-section__inner:where(:has(> .embed-section__intro)) {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-2xl)) * var(--embed-split) / 12);
		}
		:where(.embed-section--layout-media-first) .embed-section__media {
			order: -1;
		}
		:where(.embed-section--align-center) .embed-section__intro {
			align-self: center;
		}
		:where(.embed-section--align-end) .embed-section__intro {
			align-self: end;
		}
	}
	@container embed-wrap (width < 56rem) {
		.embed-section__intro,
		.embed-section__media {
			grid-column: 1 / -1;
			order: 0;
		}
	}

	/* A fixed height needs the minimum height of the prompt. A ratio needs
	   an automatic minimum and a non-scrolling frame so it can grow taller.
	   The iframe still gets exactly the dimensions chosen by the author. */
	.embed-section:where(.embed-section--fixed) {
		--prompt-minimum: min-content;
	}
	.embed-section__media :global(div:where(:has(> button, > div:only-child))) {
		container-type: inline-size;
		min-height: var(--prompt-minimum, auto);
		overflow: clip;
	}
	.embed-section__media :global(button) {
		min-height: min-content;
	}
</style>
