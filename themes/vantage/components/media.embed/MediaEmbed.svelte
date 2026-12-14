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
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
			</div>
		</div>
	</section>
{/if}

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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

	:where(.embed-section__inner) {
		--embed-split: 4;
	}
	@media (min-width: 768px) {
		:where(.embed-section--layout-split .embed-section__inner, .embed-section--layout-media-first .embed-section__inner) {
			display: flex;
		}
		:where(.embed-section__inner > .embed-section__intro) {
			flex: var(--embed-split) 1 0;
			min-width: 0;
		}
		:where(.embed-section__inner > .embed-section__media) {
			flex: calc(12 - var(--embed-split)) 1 0;
			min-width: 0;
		}
		:where(.embed-section--layout-media-first .embed-section__intro) {
			order: 1;
		}
	}
</style>
