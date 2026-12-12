<script>
	/**
	 * Content with image, plain: a large picture, then an eyebrow, a heading, rich text, a list of check-marked points
	 * and up to two actions (the picture after them with Image last). It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'About the work',
		heading = 'A local plumber who does the job properly',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** A visitor sees the picture only when one is chosen; the editor keeps its placeholder so one can be. */
	const pictured = $derived(Boolean(image?.src || so_text));
</script>

{#snippet picture()}
	{#if pictured}
	<figure class={['media__frame', so_o?.frame]}>
		<SoImage {image} eager={so_eager} sizes="100vw" class={['media__image', so_o?.media]} />
	</figure>
	{/if}
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, !pictured && 'media--bare', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if variant_layout !== 'media-end'}{@render picture()}{/if}
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			{#if has(points)}
				<ul class={['media__points', so_o?.points]}>
					{#each points as point (point.id)}
						<li class="media__point">
							<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>
							<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
						</li>
					{/each}
				</ul>
			{/if}
			{#if has(actionLabel) || has(linkLabel)}
				<div class={['media__actions', so_o?.actions]}>
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if has(linkLabel)}
						<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		{#if variant_layout === 'media-end'}{@render picture()}{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's picture-and-copy section: a squared 4:3 work photograph beside the copy on the site grid from 1024 px
	 * (its share is the split), stacked below. Points are a plain checklist with square marks.
	 */
	:where(.media--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.media--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.media--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --media-rule: color-mix(in srgb, currentColor 24%, transparent); --media-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.media { align-content: center; padding-block: var(--so-space-section); }
	.media__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.media__inner { --media-split: 7; align-items: center; }
	.media__frame { margin: 0; min-width: 0; overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	:where(.media__frame) :global(.media__image) { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
	:where(.media__frame) :global(img.media__image) { display: block; }
	.media__content { --media-heading-split: 5; display: grid; align-content: center; justify-items: start; gap: var(--so-space-md); min-width: 0; }
	.media__eyebrow {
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
	.media__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}	/* As a page's title the heading takes the page title's size. */
	.media__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	:where(.media__content) :global(.media__body) { max-width: 36em; }
	.media__points { display: grid; gap: var(--so-space-sm); margin: 0; padding: 0; list-style: none; }
	.media__point { display: flex; align-items: flex-start; gap: var(--so-space-sm); }
	.media__mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		margin-block-start: calc((1lh - 1.375rem) / 2);
		/* The solid square every Purlin "included" tick uses (rich text's check lists and the scope's lists too): a mark,
		   not an empty box to tick. */
		border-radius: var(--so-radius-sm);
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	@media (forced-colors: active) { .media__mark { border: 1px solid CanvasText; } }
	:where(.media__mark) :global(.so-icon) { width: 0.95rem; height: 0.95rem; }
	.media__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-sm) var(--so-space-md); margin-block-start: var(--so-space-xs); }
	:where(.media__actions) :global(.media__link) { padding-block: var(--so-space-sm); padding-inline: 0; }

	@media (max-width: 599.98px) {
		.media__actions { flex-direction: column; align-items: stretch; }
		:where(.media__actions) :global(.so-btn--primary) { width: 100%; }
	}
	/* Stacked on a tablet the picture is a band, not a screenful: 4:3 across the whole width would fill the screen. */
	@media (min-width: 600px) and (max-width: 1023.98px) {
		:where(.media__frame) :global(.media__image) { aspect-ratio: 16 / 9; }
	}
	@media (min-width: 1024px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.media__frame { grid-row: 1; grid-column: 1 / var(--media-line); }
		.media__content { grid-row: 1; grid-column: var(--media-line) / -1; }
		:where(.media--layout-media-end) .media__inner { --media-line: calc(var(--media-columns) - var(--media-span) + 1); }
		:where(.media--layout-media-end) .media__frame { grid-column: var(--media-line) / -1; }
		:where(.media--layout-media-end) .media__content { grid-column: 1 / var(--media-line); }
		/* With no picture the copy keeps a reading column at the start edge rather than half a row. */
		:where(.media--bare) .media__content { grid-column: 1 / -1; max-width: 48rem; }
		/* With no picture the heading keeps the start side and the words take the end, so neither half stands empty. */
		.media__content:where(.media--bare :has(> .media__heading)) { grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--media-heading-split) / 12) minmax(0, 1fr); column-gap: var(--so-space-2xl); max-width: none; }
		.media__content:where(.media--bare :has(> .media__heading)) > :global(*) { grid-column: 2; }
		.media__content:where(.media--bare :has(> .media__heading))::before { content: ''; grid-column: 2; grid-row: 1; }
		:where(.media--bare .media__content) > .media__eyebrow { grid-column: 1; grid-row: 1; }
		:where(.media--bare .media__content) > .media__heading { grid-column: 1; grid-row: 2 / span 3; }
	}
	@media (forced-colors: active) { .media__eyebrow::before { background: Highlight; } }
</style>
