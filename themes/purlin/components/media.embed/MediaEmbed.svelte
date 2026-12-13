<script>
	/** An outside frame measured against its own column. Only a supported address can make a frame on the page. */
	import { parseEmbedUrl } from '../runtime/embed.js';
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
		variant_layout = 'stacked',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if parseEmbedUrl(url) || so_editing}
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
		<EmbedFrame {url} title={has(title) ? title : heading} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's embed: the heading at the start edge and the runtime's frame beneath, never wider than 64rem.
	 */
	:where(.embed-section--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.embed-section--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.embed-section--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.embed-section) {
		--embed-section-rule: var(--so-color-border);
		--embed-section-quiet: var(--so-color-muted);
		--embed-section-field: var(--so-color-surface);
	}
	.embed-section {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.embed-section--tone-inverse) {
		--embed-section-rule: color-mix(in srgb, currentColor 26%, transparent);
		--embed-section-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--embed-section-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.embed-section__inner {
		--embed-section-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.embed-section__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.embed-section__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.embed-section__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.embed-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.embed-section__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.embed-section__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--embed-section-quiet); text-wrap: pretty; }

	/* The runtime draws the frame, loading the host only when asked; here it only sits in the section. */
	:where(.embed-section__inner) > :global(.embed-section__frame) { max-width: 64rem; }
	@media (forced-colors: active) { .embed-section__eyebrow::before { background: Highlight; } }
	@container (min-width: 56rem) {
		:where(.embed-section--layout-split) .embed-section__inner:where(:has(.embed-section__intro)) {
			--tracks: max(2, var(--so-grid-columns));
			--rail: round(max(1, min(var(--tracks) - 1, var(--tracks) * var(--embed-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--tracks), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.embed-section--layout-split) .embed-section__intro { grid-column: 1 / span var(--rail); }
		:where(.embed-section--layout-split .embed-section__intro) + :global(*) { grid-column: calc(var(--rail) + 1) / -1; }
	}
	:where(.embed-section) :global(.so-embed__icon) { border-radius: var(--so-radius-sm); }
	:where(.embed-section--tone-inverse) :global(.so-embed__icon) {
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, var(--so-color-inverse));
	}
</style>
