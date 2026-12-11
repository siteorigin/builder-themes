<script>
	/**
	 * Embed, a booking card on a paper mat: a masthead-ruled introduction, then content from another site (a reservation
	 * calendar, an audio player, a newsletter form) in the site's runtime frame, set in the same 1px-edged margin as
	 * Cruet's pictures. The frame's own text-first Show button and "Open on the site" link are kept as the runtime draws them.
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
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const usable = $derived(has(url));
</script>

<!-- With no address to play there is nothing to show a visitor, so the section is left out (kept in the editor). -->
{#if usable || so_editing}
	<section
		class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['embed-section__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['embed-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="embed-section__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<div class={['embed-section__mat', !usable && 'embed-section__mat--bare']}>
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
			</div>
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
		padding-block: var(--so-space-section);
	}
	.embed-section__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The masthead rule: a 2px ink line over a hairline, like the head of a printed menu. */
	.embed-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.embed-section__intro::before {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-end: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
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
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.embed-section__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/*
	 * The mat. The runtime frame rounds itself to the large radius and draws its own hairline: here the mat's small
	 * one, so the frame's edge is the mat's inner border. Its icon (a brand disc elsewhere) takes the same small corner.
	 */
	.embed-section__mat {
		--so-radius-lg: var(--so-radius-sm);
		min-inline-size: 0;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.embed-section--tone-inverse) .embed-section__mat {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	/* Nothing usable to show: the frame draws nothing, so there is no empty mat or gap either. */
	.embed-section__mat--bare {
		padding: 0;
		background: none;
		border: 0;
	}
	/* An address the player or frame cannot use draws nothing as well: an empty mat is never shown. */
	.embed-section__mat:where(:empty) {
		display: none;
	}
</style>
