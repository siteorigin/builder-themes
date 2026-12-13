<script>
	/**
	 * A print on a linen mount beside the words, above the ledger, or across the page with a plaque at
	 * its foot. With no photograph the points take the second column. Supporting material follows the
	 * words it qualifies, above the links and on the same ground.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Before you decide',
		heading = 'Ask for the fee in writing',
		headingLevel = 'h2',
		body = [],
		points,
		markers = 'check',
		image = { src: null, alt: '' },
		caption = '',
		showWhole = false,
		showMat = true,
		supplement = [],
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
		so_editing,
		class: className = ''
	} = $props();

	/** With no picture the published section is the words alone, on the start edge; the editor keeps the frame to fill. */
	const pictured = $derived(has(image) || so_editing);
	const primary = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const secondary = $derived(has(linkLabel) && (has(link) || so_editing));
	const list = $derived((points ?? []).filter((point) => has(point.text)));
	const numbers = $derived(new Map(list.map((point, index) => [point.id, String(index + 1).padStart(2, '0')])));
	const copy = $derived(has(eyebrow) || has(heading) || has(body) || primary || secondary || has(supplement));
	const words = $derived(copy || list.length > 0);
	const plaque = $derived(variant_layout.startsWith('plaque') && words && pictured);
	const spread = $derived(variant_layout === 'spread' || (pictured && !words));
	const empty = $derived(!pictured && !words);
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<div class="media__clip">
			<SoImage {image} eager={so_eager} sizes={plaque || spread ? '100vw' : '(min-width: 768px) 60vw, 100vw'} class={['media__image', so_o?.media]} />
		</div>
		{#if !variant_layout.startsWith('plaque') && has(image) && has(caption)}
			<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>
		{/if}
	</figure>
{/snippet}

<section
	class={[
		'media',
		!empty && 'so-section',
		!empty && `media--tone-${variant_tone}`,
		!plaque && variant_layout.startsWith('plaque') ? 'media--layout-default' : `media--layout-${variant_layout}`,
		(!pictured || spread) && 'media--ledger',
		!copy && 'media--points-only',
		spread && 'media--spread',
		!plaque && showWhole && 'media--whole',
		!plaque && !showMat && 'media--unmounted',
		so_o?.root,
		className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if pictured && variant_layout !== 'media-end'}{@render picture()}{/if}
		{#if words}
			<div class={['media__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
				{#if list.length}
					<ul role="list" class={['media__points', so_o?.points]}>
						{#each points as point (point.id)}
							{#if has(point.text)}
								<li class={['media__point', so_o?.point, so_oi?.[point.id]?.point]}>
									{#if markers !== 'plain'}
										<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]} aria-hidden="true">
											{#if markers === 'check'}<SoIcon name="check" />{:else}{numbers.get(point.id)}{/if}
										</span>
									{/if}
									<span data-so-text={so_text?.('points.text', point.id)} class={['media__point-text', so_o?.pointText, so_oi?.[point.id]?.pointText]}>{point.text}</span>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if has(supplement)}
					<SoRichText data-so-text={so_text?.('supplement')} value={supplement} class={['media__supplement', so_o?.supplement]} />
				{/if}
				{#if primary || secondary}
					<div class={['media__actions', so_o?.actions]}>
						{#if primary}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
						{#if secondary}
							<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured && variant_layout === 'media-end'}{@render picture()}{/if}
	</div>
</section>

<style>
	.media {
		display: grid;
		align-content: center;
		grid-template-columns: minmax(0, 1fr);
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.media:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.media) {
		--media-mark: var(--so-color-brand);
		--media-mat: var(--so-color-surface-alt);
		--media-rule: var(--so-color-border);
		--media-plaque: var(--so-color-background);
	}
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.media--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--media-mat: var(--so-color-background);
		--media-plaque: var(--so-color-surface-alt);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--media-mark: var(--so-color-accent);
		--media-mat: color-mix(in srgb, currentColor 8%, transparent);
		--media-plaque: var(--so-color-inverse);
		--media-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.media__inner {
		--media-panel-share: 6;
		--media-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		column-gap: var(--so-grid-gutter);
		/* The words and the picture start on one line, so long words never leave the picture floating half-way down. */
		align-items: start;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The picture on a linen mat, like a print in a mount: a ground, never a ruled box. */
	.media__frame {
		min-width: 0;
		margin: 0;
		padding: var(--so-space-md);
		border-radius: var(--so-radius-sm);
		background-color: var(--media-mat);
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	.media__clip {
		overflow: hidden;
	}
	.media__caption {
		max-width: 48em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.media--whole .media__frame) :global(.media__image) {
		object-fit: contain;
	}
	.media__content {
		justify-content: center;
		container: account / inline-size;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.media__eyebrow {
		color: var(--media-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.media__eyebrow) + .media__heading {
		margin-block-start: var(--so-space-xs);
	}
	.media__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.media__content) :global(.media__body) {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* The points as a short ledger: an ink rule at its head, a hairline under each, a small check in the brand colour. */
	.media__points {
		align-self: stretch;
		max-width: 32em;
		margin: var(--so-space-lg) 0 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.media__point {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--media-rule);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.media__mark {
		display: inline-flex;
		align-items: center;
		flex: none;
		height: 1lh;
		color: var(--media-mark);
		font-variant-numeric: tabular-nums;
	}
	:where(.media__mark) :global(.so-icon) {
		width: 1em;
		height: 1em;
	}

	.media__point-text {
		min-width: 0;
	}
	:where(.media__content) :global(.media__supplement) {
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.media__actions {
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}

	:where(.media__content) :global(.media__body:where(:first-child)),
	:where(.media__content) :global(.media__supplement:where(:first-child)),
	:is(.media__points, .media__actions):where(:first-child) {
		margin-block-start: 0;
	}
	@container account (width < 26rem) {
		:where(.media__actions) :global(.media__action) {
			width: 100%;
		}
	}
	@media (min-width: 48rem) {
		.media__frame {
			padding: var(--so-space-lg);
		}
	}
	:where(.media--unmounted) .media__frame {
		padding: 0;
		background-color: transparent;
	}
	:where(.media--spread .media__frame) :global(.media__image) {
		aspect-ratio: 2 / 1;
	}
	/* Side by side from desktop up: the picture takes its share of twelve columns, the words the rest. */
	@media (min-width: 64rem) {
		.media__inner {
			--media-panel: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-panel-share) / 12)), 1);
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / span var(--media-span);
		}
		.media__content {
			grid-row: 1;
			grid-column: calc(var(--media-span) + 1) / -1;
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: calc(var(--media-columns) - var(--media-span) + 1) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--spread) .media__frame {
			grid-column: 1 / -1;
		}
		:where(.media--spread) .media__content {
			grid-row: 2;
		}
		.media__content:where(.media--ledger .media__content) {
			grid-column: 1 / -1;
			max-width: var(--so-container-reading);
		}
		/* With no picture but a ledger of points, the points take the picture's side: the words on the start edge, the
		   ledger beside them from the eyebrow's line, so the section spans the band as a pictured one does. */
		.media__content:where(.media--ledger:not(.media--points-only) .media__content:has(.media__points)) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			grid-template-rows: auto auto auto auto 1fr;
			grid-template-areas: 'eyebrow points' 'heading points' 'body points' 'supplement points' 'actions points';
			column-gap: calc(2 * var(--so-grid-gutter));
			align-items: start;
			max-width: none;
		}
		:where(.media--ledger:not(.media--points-only)) .media__eyebrow {
			grid-area: eyebrow;
		}
		:where(.media--ledger:not(.media--points-only)) .media__heading {
			grid-area: heading;
		}
		:where(.media--ledger .media__content) :global(.media__body) {
			grid-area: body;
		}
		:where(.media--ledger:not(.media--points-only)) .media__points {
			grid-area: points;
			max-width: none;
			margin-block-start: 0;
		}
		:where(.media--ledger .media__content) :global(.media__supplement) {
			grid-area: supplement;
		}
		:where(.media--ledger:not(.media--points-only)) .media__actions {
			grid-area: actions;
		}
	}
	/* The plaque: the picture runs the width of the page and the words stand on its foot, on a panel of the section's
	   own ground. */
	.media:where(.media--layout-plaque, .media--layout-plaque-end) {
		padding-block: 0;
	}
	.media__inner:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__inner) {
		row-gap: 0;
	}
	.media__frame:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__frame) {
		margin-inline: calc(-1 * var(--so-container-gutter));
		padding: 0;
		border-radius: 0;
		background: none;
	}
	:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__frame) :global(.media__image) {
		aspect-ratio: 3 / 2;
	}
	.media__content:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__content) {
		position: relative;
		padding-block: var(--so-space-section);
	}
	/* Until a laptop's width the picture keeps a field of its own and the panel stands across its foot. */
	@media (width < 64rem) {
		.media__content:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__content) {
			margin-block-start: calc(-1 * var(--so-space-lg));
			margin-inline: calc(var(--so-space-sm) - var(--so-container-gutter));
			padding: var(--so-space-xl) calc(var(--so-container-gutter) - var(--so-space-sm)) var(--so-space-section);
			background-color: var(--media-plaque);
		}
	}
	@media (48rem <= width < 64rem) {
		:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__frame) :global(.media__image) {
			aspect-ratio: 2 / 1;
		}
		.media__content:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__content) {
			margin-block-start: calc(-1 * var(--so-space-2xl));
			margin-inline: 0;
			padding: var(--so-space-2xl) var(--so-space-2xl) var(--so-space-section);
		}
	}
	@media (min-width: 64rem) {
		:where(.media--layout-plaque, .media--layout-plaque-end) .media__clip {
			height: 100%;
		}
		.media:where(:is(.media--layout-plaque, .media--layout-plaque-end)) {
			position: relative;
			isolation: isolate;
			align-content: end;
			min-height: clamp(38rem, 52vw, 54rem);
			padding-block-start: var(--so-space-section);
		}
		.media__frame:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__frame) {
			position: absolute;
			z-index: -1;
			inset: 0;
			/* Laid on the section, which is a grid itself: no row or column of it holds the picture. */
			grid-area: auto;
			margin: 0;
		}
		:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__frame) :global(.media__image) {
			height: 100%;
			aspect-ratio: auto;
		}
		.media__content:where(:is(.media--layout-plaque, .media--layout-plaque-end) .media__content) {
			padding: min(var(--so-space-plaque, var(--so-space-2xl)), 10%);
			background-color: var(--media-plaque);
			outline: var(--so-border-plaque, 0 solid transparent);
			outline-offset: calc(-1 * var(--so-space-xs));
		}
		.media__content:where(.media--layout-plaque-end .media__content) {
			justify-self: stretch;
		}
	}
	@media (min-width: 64rem) {
		.media__content:where(.media--layout-plaque .media__content) {
			grid-column: 1 / calc(var(--media-panel) + 1);
			width: auto;
		}
		.media__content:where(.media--layout-plaque-end .media__content) {
			grid-column: calc(var(--media-columns) - var(--media-panel) + 1) / -1;
			width: auto;
		}
	}
</style>
