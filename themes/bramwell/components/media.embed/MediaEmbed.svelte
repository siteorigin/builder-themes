<script>
	/**
	 * The strong move: the ruled embed. The intro sits in a start rail and the other site's content hangs from one strong
	 * rule in the wide column, in the runtime's sandboxed frame (its Show button names the content and its host, and the
	 * content loads only when a visitor presses it). The frame keeps the runtime's hairline and the theme's radius.
	 */
	import { has } from '../runtime/util.js';
	import { parseEmbedUrl } from '../runtime/embed.js';
	import SoLink from '../runtime/Link.svelte';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Arrange an introductory call',
		headingLevel = 'h2',
		lead = '',
		url = '',
		title = '',
		caption = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,

		actionLabel = '',
		actionLink = null,
		so_editing = false,
		variant_layout = 'rail',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const hasMedia = $derived(so_editing || !!parseEmbedUrl(url));
</script>

{#if hasMedia || hasIntro || so_editing}
<section
	class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, variant_layout === 'rail' && hasIntro && hasMedia && 'embed-section--rail', so_o?.root, className]}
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
				{#if action}
					<SoLink link={actionLink} appearance="link" class={['embed-section__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if hasMedia}
			<div class={['embed-section__main', so_o?.media]}>
				{#if has(title)}<p class="embed-section__name">{title}</p>{/if}
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
				{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['embed-section__caption', so_o?.caption]}>{caption}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.embed-section__inner {
		--embed-section-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.embed-section__intro {
		container: embed-rail / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.embed-section__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.embed-section--tone-inverse) .embed-section__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.embed-section__heading {
		text-wrap: balance;
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.embed-section__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: inherit;
	}

	:where(.embed-section__intro) :global(.embed-section__action) {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		max-width: 100%;
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
	}

	/* The media hangs from one strong rule. */
	.embed-section__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	.embed-section__caption {
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__caption {
		color: inherit;
	}

	/* A narrow rail must still take a full word at tablet-sized desktop widths. */
	@container embed-rail (width < 17rem) {
		.embed-section__heading {
			font-size: min(var(--so-text-h2-size), max(var(--so-text-h3-size), 13cqi));
		}
	}

	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		:where(.embed-section--rail) .embed-section__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--embed-section-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.embed-section--rail) .embed-section__heading {
			max-width: none;
		}
		:where(.embed-section--rail) .embed-section__main {
			grid-column: 2;
		}
	}
	/* Without scripts the frame cannot open. Keep its name and the runtime
	   link to the destination, without an idle button or a blank panel. */
	.embed-section__name {
		display: none;
	}
	@media screen and (scripting: none) {
		.embed-section__name {
			display: block;
			font-weight: var(--so-text-button-weight);
		}
		/* design-lint-allow selector-weight: outweighs the runtime frame's scoped display. */
		.embed-section :global(.so-embed__frame) {
			display: none;
		}
	}
</style>
