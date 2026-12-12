<script>
	/**
	 * Embed, plain: an eyebrow, a heading and supporting copy, then content from another site (a booking calendar, an
	 * audio player, a newsletter form) in the site's runtime frame. It keeps the contract and carries no design: redesign
	 * it in the theme's own language.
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
		<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
	</div>
</section>

<style>
	:where(.embed-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--embed-section-muted: var(--so-color-muted);
		--embed-section-accent: var(--so-color-brand);
		--embed-section-rule: var(--so-color-border);
	}
	:where(.embed-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--embed-section-muted: var(--so-color-muted);
		--embed-section-accent: var(--so-color-brand);
		--embed-section-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.embed-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--embed-section-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--embed-section-accent: var(--so-color-accent);
		--embed-section-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.embed-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.embed-section__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.embed-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.embed-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--embed-section-accent);
	}
	.embed-section__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.embed-section__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--embed-section-muted);
	}

	:where(.embed-section__inner) :global(.embed-section__frame) {
		border-radius: var(--so-radius-sm);
		overflow: hidden;
		border: 1px solid var(--embed-section-rule);
	}
</style>
