<script>
	/**
	 * Broadsheet's picture beside its words: a heading, text, a short list of key points with check marks and up to two
	 * actions, all in one column beside a large 3:2 picture from desktop (REVIEW.md D36). The layout says which comes
	 * first, on screen and in the reading order; below desktop they stack in that order.
	 * Published, or in Preview, with no picture, the frame goes and the heading stands beside the rest of the words from
	 * desktop; the editor keeps the empty frame so a picture can be added.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Four issues a year, through your door',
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
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** Published, or in Preview, with no picture: the frame goes and the section reads as text. */
	const plain = $derived(!so_editing && !has(image));
	const last = $derived(variant_layout === 'media-end');
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 55vw, 100vw" class={['media__image', so_o?.media]} />
	</figure>
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, plain && 'media--plain', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__container', so_o?.container]}>
		{#if !last && !plain}{@render picture()}{/if}
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow) || has(heading)}
				<div class="media__head">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(body) || has(points) || has(actionLabel) || has(linkLabel)}
				<div class={['media__copy', so_o?.copy]}>
					{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
					{#if has(points)}
						<ul class={['media__points', so_o?.points]}>
							{#each points as point (point.id)}
								<li class="media__point">
									<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]} aria-hidden="true"></span>
									<span class="media__point-text" data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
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
			{/if}
		</div>
		{#if last && !plain}{@render picture()}{/if}
	</div>
</section>

<style>
	/* A taller minimum height (the Section's handle) centres the picture and the words in it. */
	.media {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* Below desktop: the picture and the words in one column, in the layout's order. The split is how many of twelve
	   parts the picture takes of what the gap leaves beside the words from desktop up: seven unless the owner drags it. */
	.media__container {
		--media-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
	}
	.media:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture: square-cornered at 3:2. */
	.media__frame {
		min-width: 0;
		margin: 0;
	}
	:where(.media__frame) :global(.media__image:where(:not(.so-img--placeholder))) {
		display: block;
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		min-height: 0;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}

	/* The words: one column, the text and the points on the reading measure where the column is wider. */
	.media__content {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		min-width: 0;
	}
	.media__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-reading);
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.media__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__eyebrow {
		color: var(--so-color-accent);
	}
	.media__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}

	:where(.media) :global(.media__body) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* The points: the text's own size and ink, each after a check mark drawn as the theme's check lists draw it. */
	.media__points {
		display: grid;
		row-gap: var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.media__point {
		display: grid;
		grid-template-columns: 1.42em minmax(0, 1fr);
		align-items: start;
		padding-inline-start: 0.33em;
		text-wrap: pretty;
	}
	/* Left to right on every page: a check mark does not mirror. */
	.media__mark {
		direction: ltr;
		justify-self: start;
		inline-size: 0.38em;
		block-size: 0.6em;
		margin-block-start: calc((1lh - 0.76em) / 2);
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		transform: rotate(45deg);
	}
	.media__point-text {
		min-width: 0;
		overflow-wrap: break-word;
	}

	.media__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.media__actions) :global(.media__link) {
		align-self: start;
		min-block-size: 24px;
	}
	@media (any-pointer: coarse) {
		:where(.media__actions) :global(.media__link) {
			min-block-size: 44px;
		}
	}

	@media (min-width: 600px) {
		.media__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--so-space-lg);
		}
		:where(.media__actions) :global(.media__link) {
			align-self: center;
		}
	}

	/*
	 * From desktop, the picture takes the wider column and the words the other, their top level with the picture's: the
	 * picture's share of what the gap leaves, seven of twelve by default, on whichever side the layout puts it. With no
	 * picture, the heading stands beside the text, points and actions.
	 */
	@media (min-width: 1024px) {
		.media__container:where(:not(.media--plain > *)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--media-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.media__container:where(.media--layout-media-end:not(.media--plain) > *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-space-2xl)) * var(--media-split) / 12));
		}
		.media__content:where(.media--plain > * > *):where(:has(> .media__head + .media__copy)) {
			display: grid;
			grid-template-columns: minmax(20rem, 1fr) minmax(0, var(--so-container-reading));
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}
</style>
