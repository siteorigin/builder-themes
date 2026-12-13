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
	import SoLink from '../runtime/Link.svelte';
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
		linkLabel = '',
		link = null,
		slot_info = undefined,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasFrame = $derived(!!parseEmbedUrl(url));
	const hasLink = $derived(has(linkLabel) && has(link));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasLink || !!slot_info);
	const empty = $derived(!hasFrame && !hasLink && !slot_info && !has(lead));
</script>

<section class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, empty && 'embed-section--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div
		class={[
			'embed-section__inner',
			variant_layout === 'beside' && hasFrame && hasIntro && 'embed-section__inner--pair',
			variant_layout === 'reading' && 'embed-section__inner--reading',
			so_o?.container
		]}
	>
		{#if hasIntro}
			<div class={['embed-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
				{#if slot_info}<div class="embed-section__info">{@render slot_info()}</div>{/if}
				{#if hasLink}<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['embed-section__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
			</div>
		{/if}
		<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
	</div>
</section>

<style>
	.embed-section {
		container: embed-section / inline-size;
		overflow-wrap: anywhere;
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

	/* Edit keeps the provider's setup note. Visitors get a location, useful copy or an alternative link. */
	:global(:where(html:not([data-so-editing]))) .embed-section--empty {
		display: none !important;
	}
	.embed-section__inner {
		--frame-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.embed-section__inner:where(.embed-section__inner--reading) {
		max-width: var(--so-container-reading);
	}
	@container embed-section (min-width: 52rem) {
		.embed-section__inner {
			gap: var(--so-space-2xl);
		}
		.embed-section__inner:where(.embed-section__inner--pair) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--frame-split) / 12) minmax(0, 1fr);
		}
	}
	.embed-section__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.embed-section__info {
		width: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-md);
	}
	:where(.embed-section__intro) > :global(.embed-section__link) {
		margin-block-start: var(--so-space-xs);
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
		text-wrap: balance;
	}
	.embed-section__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 54ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
</style>
