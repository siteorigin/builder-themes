<script>
	/**
	 * Embed: the heading group in a start rail under an ink rule, the content from another site (a booking calendar,
	 * a newsletter form) in the wide column beside it; stacked on phones and tablets.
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.embed-section) {
		--embed-section-rule: var(--so-color-border);
		--embed-section-edge: var(--so-color-text);
		--embed-section-mark: var(--so-color-brand);
		--embed-section-soft: var(--so-color-muted);
	}
	.embed-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.embed-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-inverse) {
		--embed-section-rule: color-mix(in srgb, currentColor 20%, transparent);
		--embed-section-edge: currentColor;
		--embed-section-mark: var(--so-color-accent);
		--embed-section-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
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
		--embed-section-split: 4;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.embed-section__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
		margin-block-end: var(--so-space-2xl);
	}
	.embed-section__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--embed-section-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.embed-section__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.embed-section__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	:where(.embed-section__inner) :global(.embed-section__frame) {
		width: 100%;
	}

	/* From desktop up, the intro hangs in a start rail under an ink rule, the frame in the wide column beside it. */
	@media (min-width: 1024px) {
		.embed-section__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--embed-section-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.embed-section__intro {
			min-width: 0;
			max-width: none;
			margin-block-end: 0;
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--embed-section-edge);
		}
		.embed-section__main {
			grid-column: 2;
		}
		.embed-section__main:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
