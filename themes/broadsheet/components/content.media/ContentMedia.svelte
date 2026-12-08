<script>
	/**
	 * Broadsheet's figure with its article: the picture takes a wide row as a 3:2 plate, and a narrow rail beside it holds
	 * its caption lines (the points: who made it, where, where it ran), each opened by a small square mark. With the
	 * picture first, the kicker and headline head the rail and the copy follows under the plate on the reading measure;
	 * with the picture last, the kicker, headline and copy come first and the plate closes the section with its rail, in
	 * the page's reading order too (the plate and its lines follow the actions).
	 * Below desktop the caption lines sit under the plate, and the figure names them as its description. Published, or
	 * in Preview, with no picture, the plate goes: the copy keeps the reading measure and the lines take a narrow end
	 * rail beside it from desktop; the editor keeps the empty plate so a picture can be added.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Eleven nights on the Orchard Street bridge',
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

	const uid = $props.id();
	/** Published, or in Preview, with no picture: the plate goes and the section reads as text. */
	const plain = $derived(!so_editing && !has(image));
	/**
	 * The caption lines follow the plate in reading order, as they do on screen: first thing with Image first, after the
	 * story and its actions with Image last. With no picture they come after the copy, before the actions.
	 */
	const last = $derived(variant_layout === 'media-end');
</script>

{#snippet plate()}
<figure class={['media__frame', so_o?.frame]} aria-describedby={has(points) ? `${uid}-points` : undefined}>
	<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 66vw, 100vw" class={['media__image', so_o?.media]} />
</figure>
{/snippet}

{#snippet lines()}
{#if has(points)}
	<ul class={['media__points', so_o?.points]} id={`${uid}-points`}>
		{#each points as point (point.id)}
			<li class="media__point">
				<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]} aria-hidden="true"></span>
				<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
			</li>
		{/each}
	</ul>
{/if}
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, so_editing && 'media--editing', plain && 'media--plain', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if !last}{@render plate()}{#if !plain}{@render lines()}{/if}{/if}
	{#if has(eyebrow) || has(heading)}
		<div class="media__head">
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
		</div>
	{/if}
	{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
	{#if plain}{@render lines()}{/if}
	{#if has(actionLabel) || has(linkLabel)}
		<div class="media__actions">
			{#if has(actionLabel)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
			{#if has(linkLabel)}
				<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
			{/if}
		</div>
	{/if}
	{#if last}{@render plate()}{#if !plain}{@render lines()}{/if}{/if}
</section>

<style>
	/*
	 * One grid at every size, so the caption lines can sit with the plate wherever the copy is. Below desktop: the plate,
	 * its caption lines, then the kicker, headline, copy and actions (the plate and its lines last with Image last).
	 */
	.media {
		/* The copy's measure: the page's reading measure whole (REVIEW.md D4). */
		--media-measure: var(--so-container-reading);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'figure' 'points' 'head' 'body' 'actions';
		align-items: start;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.media:where(.media--layout-media-end) {
		grid-template-areas: 'head' 'body' 'actions' 'figure' 'points';
	}
	.media:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The plate: square-cornered at 3:2. */
	.media__frame {
		grid-area: figure;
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

	.media__head {
		grid-area: head;
		margin-block-start: var(--so-space-xl);
	}
	:where(.media--layout-media-end) .media__head {
		margin-block-start: 0;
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

	/* The copy, on the reading measure. */
	:where(.media) :global(.media__body) {
		grid-area: body;
		max-width: var(--media-measure);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.media--layout-default:not(:has(.media__head))) :global(.media__body) {
		margin-block-start: var(--so-space-xl);
	}

	/* The caption lines: the label face, small and quiet, each after a small square mark. They take the rail beside the
	   plate, or the plate's width under it, and no measure of their own (REVIEW.md D4). */
	.media__points {
		grid-area: points;
		display: grid;
		row-gap: var(--so-space-xs);
		margin: var(--so-space-sm) 0 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse) .media__points {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.media__point {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		min-width: 0;
		text-wrap: pretty;
	}
	.media__mark {
		flex: none;
		inline-size: 0.4em;
		block-size: 0.4em;
		background-color: currentColor;
		transform: translateY(-0.1em);
	}

	.media__actions {
		grid-area: actions;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-xl);
	}
	:where(.media--layout-media-end) .media__actions {
		margin-block-end: var(--so-space-2xl);
	}
	:where(.media--layout-media-end:not(:has(.media__actions))) :global(.media__body) {
		margin-block-end: var(--so-space-2xl);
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
	 * From desktop, the spread: the plate across two thirds and the rail beside it, its top level with the plate's.
	 * Picture first, the rail holds the kicker, headline and caption lines, and the copy runs under the plate; picture
	 * last, the copy comes first and the rail holds only the caption lines.
	 */
	@media (min-width: 1024px) {
		.media {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr auto auto;
			grid-template-areas:
				'figure head'
				'figure points'
				'figure .'
				'body .'
				'actions .';
			column-gap: var(--so-space-2xl);
		}
		.media:where(.media--layout-media-end) {
			grid-template-rows: auto auto auto auto 1fr;
			grid-template-areas:
				'head .'
				'body .'
				'actions .'
				'figure points'
				'figure .';
		}
		.media__head {
			margin-block-start: 0;
		}
		.media__points:where(.media--layout-default *) {
			margin-block-start: var(--so-space-lg);
		}
		.media__points:where(.media--layout-media-end *) {
			margin-block-start: 0;
		}
		:where(.media--layout-default) :global(.media__body) {
			margin-block-start: var(--so-space-xl);
		}
	}

	/*
	 * Published, or in Preview, with no picture: the plate goes and the story leads. Below desktop the head, the copy,
	 * then the caption lines and the actions; from desktop the copy keeps the reading measure and the caption lines take
	 * a narrow end rail beside it, level with its first line.
	 */
	.media__frame:where(.media--plain *) {
		display: none;
	}
	.media:where(.media--plain) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: none;
		grid-template-areas: 'head' 'body' 'points' 'actions';
	}
	.media__head:where(.media--plain *) {
		margin-block-start: 0;
	}
	.media__points:where(.media--plain *) {
		margin-block-start: var(--so-space-lg);
	}
	.media__actions:where(.media--plain *) {
		margin-block-end: 0;
	}
	:where(.media--plain) :global(.media__body) {
		margin-block-end: 0;
	}
	@media (min-width: 1024px) {
		.media:where(.media--plain) {
			grid-template-columns: minmax(0, var(--media-measure)) minmax(0, 36ch);
			grid-template-areas: 'head head' 'body points' 'actions .';
		}
		:where(.media--plain) :global(.media__body) {
			margin-block-start: var(--so-space-lg);
		}
	}
</style>
