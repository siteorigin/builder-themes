<script>
	/**
	 * An embed: an intro, then content from another site (a booking calendar, an audio player, a newsletter form) in
	 * the site's runtime frame, a hairline on 10px corners. The frame is sandboxed and takes only the HTTPS address of
	 * the content, read from a pasted address or embed code. Unless the placement turns it off (`clickToLoad`), it loads
	 * only when a visitor presses Show. An empty or unusable address shows nothing.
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.embed-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* The runtime draws its frames on the large radius; inside this section they take the theme's medium one (10px). */
	.embed-section__inner {
		--so-radius-lg: var(--so-radius-md);
	}
</style>
