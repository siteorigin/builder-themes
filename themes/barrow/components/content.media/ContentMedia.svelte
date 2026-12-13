<script>
	/** A story beside one picture. A detail can carry its own material sample in place of a check. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A closer look at the field shirt',
		headingLevel = 'h2',
		body = [],
		points = [],
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		caption = '',
		phoneOrder = 'copy',
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		variant_width = 'inset',
		variant_points = 'checks',
		variant_tone = 'default',
		so_px = undefined,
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

	// Clearing the field can leave an empty paragraph or an empty list.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && (value.type === 'image' || value.type === 'hr' || readable(value.spans ?? value.items ?? value.rows ?? value.text));
	const filled = (point) => has(point.label) || has(point.text);
	const hasPoints = $derived(points?.some(filled));
	const hasBody = $derived(readable(body));
	const action = $derived(has(actionLabel) && has(actionLink));
	const linked = $derived(has(linkLabel) && has(link));
	const hasCopy = $derived(has(eyebrow) || has(heading) || hasBody || hasPoints || action || linked);
</script>

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, `media--width-${variant_width}`, `media--points-${variant_points}`, phoneOrder === 'image' && 'media--picture-first', !hasCopy && 'media--no-copy', !has(image) && 'media--no-picture', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if hasBody}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			{#if hasPoints}
				<ul class={['media__points', so_o?.points]}>
					{#each points as point (point.id)}
						{#if filled(point)}
							<li class="media__point">
								{#if has(point.image)}
									<span class="media__swatch">
										<SoImage image={point.image} sizes="auto, 4rem" frame={so_px?.sample} class={['media__sample', so_o?.sample, so_oi?.[point.id]?.sample]} />
									</span>
								{:else if variant_points === 'checks'}
									<span aria-hidden="true" class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" /></span>
								{/if}
								<span class="media__description">
									{#if has(point.label)}<span data-so-text={so_text?.('points.label', point.id)} class={['media__label', so_o?.label, so_oi?.[point.id]?.label]}>{point.label}</span>{/if}
									{#if has(point.text)}<span data-so-text={so_text?.('points.text', point.id)} class={['media__point-text', so_o?.detail, so_oi?.[point.id]?.detail]}>{point.text}</span>{/if}
								</span>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
			{#if action || linked}
				<div class={['media__actions', so_o?.actions]}>
					{#if action}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if linked}
						<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		<figure class={['media__frame', so_o?.frame]}>
			<div class={['media__well', so_o?.well]} style:--media-fit={wholePicture ? 'contain' : undefined} style:--media-mat={wholePicture ? mat : undefined}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 56rem) 66vw, 100vw" frame={so_px?.media} class={['media__image', so_o?.media]} />
			</div>
			{#if has(image) && has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	.media {
		container: story / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.media:where(.media--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The owner drags the split between picture and copy in whole columns. */
	.media__inner {
		--media-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* One gap spaces the copy. The text, details and buttons each add
	   the rest of their own space to it. */
	.media__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.media__eyebrow {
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.media__content) :global(.media__body) {
		margin-block-start: calc(var(--so-space-md) - var(--so-space-xs));
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse .media__content) :global(.media__body) {
		color: var(--so-color-on-inverse);
		opacity: 0.85;
	}

	.media__points {
		container: details / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		max-width: 36em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.media__point {
		display: flex;
		align-items: start;
		gap: var(--so-space-sm);
	}
	:where(.media--points-rows) .media__points {
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.media--points-rows) .media__point {
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.media__point:where(:has(.media__swatch)) {
		align-items: center;
	}
	.media__mark {
		display: flex;
		align-items: center;
		flex: none;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}
	.media__description {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		min-width: 0;
	}
	.media__label {
		font-weight: var(--so-text-button-weight);
	}
	@container details (min-width: 22rem) {
		.media__description:where(:has(.media__label):has(.media__point-text)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: var(--so-space-sm);
		}
	}
	.media__swatch {
		position: relative;
		overflow: hidden;
		flex: none;
		width: min(22%, 4rem);
		aspect-ratio: 1;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.media__swatch) :global(.media__sample),
	:where(.media__well) :global(.media__image) {
		display: block;
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: var(--media-fit, cover);
	}
	.media__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		width: 100%;
		margin-block-start: var(--so-space-md);
	}
	:where(.media__actions) :global(.media__action),
	:where(.media__actions) :global(.media__link) {
		max-width: 100%;
		min-height: 44px;
		white-space: normal;
	}
	:where(.media__actions) :global(.media__link) {
		width: fit-content;
		text-align: start;
	}
	.media__points:where(:first-child),
	.media__actions:where(:first-child),
	:where(.media__content) :global(.media__body:where(:first-child)) {
		margin-block-start: 0;
	}
	.media__frame {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.media__well {
		position: relative;
		overflow: hidden;
		aspect-ratio: 4 / 3;
		background: var(--media-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.media__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.media--width-edge) .media__well {
		border-radius: 0;
	}
	:where(.media--width-edge) .media__inner {
		gap: 0;
		max-width: none;
	}
	.media:where(.media--width-edge) {
		padding: 0;
	}
	:where(.media--width-edge) .media__content {
		padding: var(--so-space-2xl) var(--so-container-gutter);
	}
	:where(.media--width-edge) .media__caption {
		margin: 0;
		padding: var(--so-space-sm) var(--so-container-gutter);
	}
	@container story (width < 52rem) {
		:where(.media--picture-first) .media__frame {
			order: -1;
		}
	}
	@container story (min-width: 36rem) {
		.media__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--so-space-md);
		}
	}
	/* A split lands on whole grid lines, including when the picture changes sides. */
	@container story (min-width: 52rem) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		.media__frame {
			grid-column: 1 / var(--media-line);
			grid-row: 1;
		}
		.media__content {
			grid-column: var(--media-line) / -1;
			grid-row: 1;
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
		}
		:where(.media--width-edge) .media__content {
			padding: clamp(var(--so-space-md), 4cqi, var(--so-space-2xl));
		}
		:where(.media--width-edge) .media__frame {
			align-self: stretch;
		}
		:where(.media--width-edge) .media__well {
			flex: 1 0 auto;
		}
	}
	:global(:where(html:not([data-so-editing]))) :where(.media--no-picture) .media__frame,
	:global(:where(html:not([data-so-editing]))) :where(.media--no-copy) .media__content,
	:global(:where(html:not([data-so-editing]))) .media:where(.media--no-copy.media--no-picture) {
		display: none !important;
	}
	:global(:where(html:not([data-so-editing]))) :where(.media--no-picture) .media__content {
		grid-column: 1 / -1;
		width: 100%;
		max-width: var(--so-container-reading);
	}
	:global(:where(html:not([data-so-editing]))) :where(.media--no-copy) .media__frame {
		grid-column: 1 / -1;
	}
	:where(.media--no-copy) .media__well {
		aspect-ratio: 16 / 9;
	}
</style>
