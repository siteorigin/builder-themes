<script>
	/**
	 * The part of a product the copy describes, on a quiet stage beside a ruled list of points and two optional
	 * actions. A phone screen keeps its own shape in a bezel, or rises from the foot of the product stage.
	 *
	 * With no picture, a published section is the copy alone on the start edge; the empty frame stays in the editor's
	 * Edit, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Plans',
		heading = 'Keep the plan and the work in the same place',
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
		variant_shape = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const framed = $derived(has(image) || !!so_editing);
	const hasChecks = $derived(points?.some((point) => so_editing || has(point.text)));
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const related = $derived(has(linkLabel) && (so_editing || has(link)));
	const title = $derived(has(eyebrow) || has(heading));
	const details = $derived(has(body) || hasChecks || action || related);
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<SoImage {image} eager={so_eager} sizes={variant_shape === 'phone' && variant_tone === 'stage' ? '(min-width: 768px) 528px, 100vw' : variant_shape === 'phone' ? '(min-width: 768px) 288px, 280px' : '(min-width: 768px) 100vw, 180vw'} class={['media__image', so_o?.media]} />
	</figure>
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, `media--shape-${variant_shape}`, !framed && 'media--bare', !framed && title && details && 'media--divided', !title && !details && 'media--picture', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if framed && variant_layout !== 'media-end'}{@render picture()}{/if}
		{#if title || details}
			<div class={['media__content', so_o?.content]}>
				{#if title}
					<div class={['media__heading-column', so_o?.headingColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if details}
					<div class={['media__body-column', so_o?.bodyColumn]}>
						{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
						{#if hasChecks}
							<ul class={['media__points', so_o?.points]}>
								{#each points as point (point.id)}
									{#if so_editing || has(point.text)}
										<li class={['media__point', so_o?.point, so_oi?.[point.id]?.point]}>
											<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>
											<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						{/if}
						{#if action || related}
							<div class={['media__actions', so_o?.actions]}>
								{#if action}
									<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
								{/if}
								{#if related}
									<div class="media__link-slot">
										<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
									</div>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if framed && variant_layout === 'media-end'}{@render picture()}{/if}
	</div>
</section>

<style>
	/*
	 * The move: copy beside an interface frame. The picture sits on a quiet stage and is cropped by its end and foot, as a
	 * window sliding out of it; the points are a ruled list under the text.
	 */
	:where(.media) {
		--media-muted: var(--so-color-muted);
		--media-line: var(--so-color-border);
		--media-mark: currentColor; /* a mark, not an action: ink on light, the mint marker on dark */
		--media-rule: var(--so-color-text);
	}
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--media-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--media-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--media-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--media-mark: var(--so-color-accent);
		--media-rule: var(--so-color-on-inverse);
	}

	:where(.media--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 88% 115%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink-secondary-edge: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 55%, transparent);
		--media-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--media-line: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 28%, transparent);
		--media-mark: var(--so-color-on-stage, var(--so-color-on-brand));
		--media-rule: var(--so-color-on-stage, var(--so-color-on-brand));
	}

	.media {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.media__inner {
		--media-split: 7;
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.media__content {
		--media-text-split: 6;
		display: grid;
		justify-items: start;
		align-content: center;
		min-width: 0;
	}
	.media__heading-column,
	.media__body-column {
		display: contents;
	}
	.media__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--media-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.media__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:global(.media__body) {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--media-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.media__points {
		width: 100%;
		max-width: 30em;
		margin-block-start: var(--so-space-lg);
		border-block-end: 1px solid var(--media-line);
	}
	.media__point {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--media-line);
	}
	.media__mark {
		display: grid;
		place-items: center;
		height: 1lh;
		color: var(--media-mark);
	}
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}
	/* A text link's own transparent edge would indent it a pixel from the start edge. The slot takes the offset, not the
	   link: on the link it narrows the slot a pixel, the link's max-width follows, and the label wraps beside free space. */
	.media__link-slot {
		display: flex;
		position: relative;
		inset-inline-start: -1px;
	}
	@media (any-pointer: coarse) {
		:where(.media__actions) :global(.media__link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	/* The stage and its frame. The stage is a tint with no edge of its own, as the screenshot hero's is, so the window
	   inside it is the one frame. */
	.media__frame {
		display: flex;
		flex-direction: column;
		padding-block-start: calc(var(--so-space-stage-inset, 2rem) * 1.25);
		padding-inline-start: calc(var(--so-space-stage-inset, 2rem) * 1.25);
		overflow: hidden;
		min-width: 0;
		border-radius: calc(var(--so-radius-frame, var(--so-radius-lg)) + var(--so-space-2xs));
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
	}
	:where(.media--tone-inverse) .media__frame {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		max-width: 100%;
		aspect-ratio: 16 / 10;
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-block-end: 0;
		border-inline-end: 0;
		border-start-start-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		object-fit: cover;
		object-position: top left;
	}
	:where(.media__frame) :global(.media__image:where(.so-img--placeholder)) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		border-inline-end: 1px solid var(--media-line);
		border-end-start-radius: 0;
		border-end-end-radius: 0;
		border-start-end-radius: var(--so-radius-md);
		margin-inline-end: var(--so-space-lg);
		box-shadow: none;
		color: var(--media-muted);
	}
	:where(.media__frame) :global(.media__image:where(.so-img--placeholder))::after {
		content: 'Image';
		content: 'Image' / '';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	/* On a phone the picture keeps its whole frame and is cropped to 4:5 from its top-left corner (the focal point the
	   image's own position can move), as the screenshot hero does: the interface shows at twice the size a full-width
	   picture would, with no edge running off the screen. */
	@media (max-width: 767.98px) {
		:where(.media__frame) :global(.media__image:where(:not(.so-img--placeholder))) {
			width: 100%;
			aspect-ratio: 4 / 5;
			object-fit: cover;
		}
		/* On the stage the picture is the answer, so a phone shows the whole of it. */
		:where(.media--tone-stage.media--shape-default .media__frame) :global(.media__image:where(:not(.so-img--placeholder))) {
			aspect-ratio: 16 / 10;
		}
	}

	/* From tablet up the two sit side by side on the site grid; the picture's share is the Container's split. */
	@media (min-width: 768px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line-at: calc(var(--media-span) + 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line-at);
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line-at) / -1;
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line-at: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line-at) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line-at);
		}
		/* No picture: the copy keeps the start edge and its own measures, across the row. */
		:where(.media--bare) .media__content {
			grid-column: 1 / -1;
		}
	}
	/* The phone keeps the screenshot's shape, with the same limits as the device hero. */
	:where(.media--shape-phone) .media__frame {
		container-type: inline-size;
		align-items: center;
		padding: var(--so-space-lg) var(--so-space-md);
	}
	:where(.media--shape-phone .media__frame) :global(.media__image) {
		width: min(17.5rem, 100%);
		aspect-ratio: auto 9 / 16;
		object-fit: cover;
		object-position: top;
		border: calc(var(--so-space-2xs) * 1.5) solid var(--so-color-inverse);
		border-radius: var(--so-radius-device, 2.75rem);
		background: var(--so-color-inverse);
		box-shadow: var(--so-shadow-sm);
	}
	:where(.media--shape-phone:not(.media--tone-stage) .media__frame) :global(.media__image) {
		min-height: min(150cqi, 27rem);
		max-height: min(240cqi, 43.2rem);
	}
	:where(.media--tone-inverse.media--shape-phone .media__frame) :global(.media__image) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
		background: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
	}
	:where(.media--shape-phone .media__frame) :global(.media__image:where(.so-img--placeholder)) {
		margin: 0;
		border: 1px solid var(--media-line);
		background: var(--so-color-surface);
	}
	@media (max-width: 767.98px) {
		:where(.media--shape-phone .media__frame) :global(.media__image:where(:not(.so-img--placeholder))) {
			width: min(17.5rem, 100%);
			aspect-ratio: auto 9 / 16;
		}
	}
	@media (min-width: 768px) {
		:where(.media--shape-phone) .media__frame {
			align-self: stretch;
			justify-content: center;
			padding-block: var(--so-space-2xl);
		}
		:where(.media--shape-phone .media__frame) :global(.media__image) {
			width: min(18rem, 100%);
		}
	}
	/* A phone screen on the stage: no panel round it and no device. The screen stands on the section's foot, large enough
	   to read from across the room and cropped by that foot, so the part the words talk about is what shows. */
	.media:where(.media--tone-stage.media--shape-phone:not(.media--bare)) {
		padding-block-end: 0;
		overflow: clip;
	}
	.media__inner:where(.media--tone-stage.media--shape-phone *) {
		row-gap: var(--so-space-lg);
	}
	.media__content:where(.media--tone-stage.media--shape-phone *) {
		padding-block-end: var(--so-space-section);
	}
	.media__heading:where(.media--tone-stage.media--shape-phone *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.media__frame:where(.media--tone-stage.media--shape-phone *) {
		padding: 0;
		border-radius: 0;
		background: none;
		overflow: visible;
	}
	:where(.media--tone-stage.media--shape-phone .media__frame) :global(.media__image:where(:not(.so-img--placeholder))) {
		width: 100%;
		aspect-ratio: 4 / 5;
		border: 0;
		border-radius: calc(var(--so-radius-frame, var(--so-radius-lg)) * 1.5) calc(var(--so-radius-frame, var(--so-radius-lg)) * 1.5) 0 0;
		box-shadow: var(--so-shadow-lg);
	}
	@media (max-width: 767.98px) {
		.media__content:where(.media--tone-stage.media--shape-phone *) {
			padding-block-end: 0;
		}
	}
	@media (min-width: 768px) {
		.media__frame:where(.media--tone-stage.media--shape-phone *) {
			align-self: end;
			justify-content: end;
		}
		:where(.media--tone-stage.media--shape-phone .media__frame) :global(.media__image:where(:not(.so-img--placeholder))) {
			width: min(33rem, 100%);
			aspect-ratio: 4 / 5;
		}
	}

	/* A landscape interface beside its copy would be too small to read on a tablet: it takes the full measure. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.media__inner:where(:not(.media--shape-phone *)) {
			grid-template-columns: minmax(0, 1fr);
		}
		:is(.media__frame, .media__content):where(:not(.media--shape-phone *)) {
			grid-row: auto;
			grid-column: 1;
		}
	}

	/* An image can be the whole section. */
	.media__frame:where(.media--picture *) {
		grid-column: 1 / -1;
	}

	/* No picture: the heading takes one side of the row and what it introduces the other, so no column stands empty. */
	@media (min-width: 768px) {
		.media__content:where(.media--divided *) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--media-text-split) / 12) minmax(0, 1fr);
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--so-space-2xl);
			align-content: start;
		}
		.media__heading-column:where(.media--divided *),
		.media__body-column:where(.media--divided *) {
			display: grid;
			grid-row: 1 / -1;
			grid-template-rows: subgrid;
			justify-self: stretch;
			justify-items: start;
			min-width: 0;
		}
		.media__heading-column { grid-column: 1; }
		.media__body-column { grid-column: 2; }
		:where(.media--divided .media__heading-column) .media__eyebrow {
			grid-row: 1;
		}
		:where(.media--divided .media__heading-column) .media__heading {
			grid-row: 2 / span 3;
		}
		:where(.media--divided .media__body-column) :global(.media__body) {
			grid-row: 2;
			margin-block-start: 0;
		}
		:where(.media--divided .media__body-column) .media__points {
			grid-row: 3;
		}
		:where(.media--divided .media__body-column) .media__actions {
			grid-row: 4;
			align-self: start;
		}
	}
</style>
