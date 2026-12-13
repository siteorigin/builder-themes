<script>
	/**
	 * The visit card can cross one track of the picture. A whole picture, or one above the story, keeps
	 * its edges clear. Without a picture the words and the list share the available width, with actions
	 * below the points, or under the words when there are none.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A practice that takes its time',
		headingLevel = 'h2',
		body = [],
		points,
		showIcons = true,
		pointIcon = 'check',
		pointColor = 'var(--so-color-brand)',
		showWholePicture = false,
		variant_details = 'card',
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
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

	const withPicture = $derived(has(image));
	const hasBody = $derived(body?.some((block) => block.spans ? block.spans.some((span) => has(span.text)) : has(block)));
	const withWords = $derived(has(eyebrow) || has(heading) || hasBody);
	const hasPoints = $derived(points?.some((point) => has(point?.text) || so_editing));
	const carded = $derived(variant_details === 'card' && hasPoints);
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasLink = $derived(has(linkLabel) && has(link));
	const extras = $derived(hasPoints || hasAction || hasLink);
	const side = $derived(withPicture && variant_layout !== 'stacked' && (withWords || extras));
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<SoImage {image} eager={so_eager} sizes={side ? '(min-width: 1024px) 70vw, 100vw' : '100vw'} class={['media__image', so_o?.media]} />
	</figure>
{/snippet}

{#if withWords || withPicture || extras || so_editing}
<section
	class={[
		'media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`,
		side && 'media--side', carded && 'media--carded', showWholePicture && 'media--whole',
		withWords && 'media--words', extras && 'media--details', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if withWords || so_editing}
			<div class={['media__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if hasBody}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			</div>
		{/if}
		{#if withPicture}{@render picture()}{/if}
		{#if extras}
			<!-- A card only when there are points for it to hold. -->
			<div class={['media__extras', carded && 'media__card', carded && 'so-surface', so_o?.extras]}>
				{#if hasPoints}
					<ul role="list" style:--media-mark={pointColor} class={['media__points', so_o?.points]}>
						{#each points ?? [] as point (point.id)}
							{#if has(point.text) || so_editing}
								<li class="media__point">
									{#if showIcons && has(pointIcon)}
										<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name={pointIcon} /></span>
									{/if}
									<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if hasAction || hasLink}
					<div class={['media__actions', so_o?.actions]}>
						{#if hasAction}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
						{#if hasLink}
							<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.media {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.media:where(.media--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.media:where(.media--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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

	/* The frame and the text share the site grid. On a narrow placement they each span all the tracks. */
	.media__inner {
		--media-split: 6;
		--media-text-split: 7;
		--media-overlap: 1;
		--media-columns: max(2, var(--so-grid-columns));
		--media-span: round(clamp(1, var(--media-columns) * var(--media-split) / 12, var(--media-columns) - 1), 1);
		--media-text-span: round(clamp(1, var(--media-columns) * var(--media-text-split) / 12, var(--media-columns) - 1), 1);
		--media-gutter: min(var(--so-grid-gutter), 40% / var(--media-columns));
		--media-line: calc(var(--media-span) + 1);
		container: story / inline-size;
		display: grid;
		grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
		column-gap: var(--media-gutter);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.media--layout-media-end) .media__inner {
		--media-line: calc(var(--media-columns) - var(--media-span) + 1);
	}
	.media__inner > :where(*) {
		grid-column: 1 / -1;
		min-width: 0;
	}
	:where(.media:not(.media--carded)) .media__inner {
		row-gap: var(--so-space-md);
	}
	.media__frame {
		margin: 0;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:where(.media__frame) :global(.media__image) {
		width: 100%;
		height: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		object-position: 50% 25%;
	}
	:where(.media--whole) .media__frame {
		background: var(--so-color-surface-alt);
	}
	:where(.media--whole) :global(.media__image) {
		object-fit: contain;
		object-position: center;
	}
	:where(.media:not(.media--side)) .media__frame {
		order: -1;
	}
	:where(.media:not(.media--side)) :global(.media__image) {
		aspect-ratio: 2 / 1;
	}
	.media__extras {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	@container story (width < 58rem) {
		.media__frame:where(.media--side:not(.media--carded) *) {
			order: 1;
		}
		.media__card:where(.media--side:not(.media--whole) *) {
			margin-block-start: calc(-1 * var(--so-space-xl) - var(--so-space-2xl) * var(--media-overlap));
			margin-inline: min(4cqi, var(--so-space-md));
		}
	}

	/* The visit card's paper, edge and shadow, as in the page's opening. */
	.media__card {
		position: relative;
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}

	.media__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.media__content) > .media__eyebrow {
		margin-block-end: calc(var(--so-space-sm) * -1);
	}
	:where(.media__content) :global(.media__body) {
		max-width: 27em;
	}
	:where(.media--tone-inverse) :global(.media__body) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 90%, var(--so-color-inverse));
	}

	@container story (width >= 58rem) {
		:where(.media--side) .media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
			align-self: center;
		}
		:where(.media--side) :is(.media__content, .media__extras) {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
			align-self: center;
			padding-inline-start: var(--so-space-xl);
		}
		:where(.media--side.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--side.media--layout-media-end) :is(.media__content, .media__extras) {
			grid-column: 1 / var(--media-line);
			padding-inline: 0 var(--so-space-xl);
		}
		:where(.media--side.media--details.media--words) .media__frame {
			grid-row: 1 / span 2;
		}
		:where(.media--side.media--details.media--words) .media__content {
			align-self: end;
		}
		:where(.media--side.media--details.media--words) .media__extras {
			grid-row: 2;
			align-self: start;
		}
		/* The visit card may cross one track of the picture. Keep all of a picture visible when requested. */
		:where(.media--side.media--carded:not(.media--whole)) .media__frame {
			align-self: stretch;
			margin-block-end: var(--so-space-xl);
		}
		:where(.media--side) .media__card {
			--cross: calc(-1 * (100% + var(--so-grid-gutter)) * var(--media-overlap) / (var(--media-columns) - var(--media-span)));
			padding-inline: var(--so-space-card-inset, var(--so-space-lg));
		}
		:where(.media--side:not(.media--whole)) .media__card {
			margin-inline-start: var(--cross);
		}
		:where(.media--side.media--layout-media-end:not(.media--whole)) .media__card {
			margin-inline: calc(-1 * min(var(--so-space-card-inset, var(--so-space-lg)), var(--so-container-gutter))) var(--cross);
		}
		/* Below a wide picture, or without one, give each column a job and collapse any empty side. */
		:where(.media:not(.media--side).media--words.media--details) .media__content {
			grid-column: 1 / span var(--media-text-span);
			align-self: center;
		}
		:where(.media:not(.media--side).media--words.media--details) .media__extras {
			grid-column: calc(var(--media-text-span) + 1) / -1;
			align-self: center;
		}
		.media__content:where(.media:not(.media--side, .media--details) *:has(.media__heading, .media__eyebrow):has(:global(.media__body))) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
		}
		:where(.media:not(.media--side, .media--details) .media__content) > * {
			grid-column: 1;
		}
		:where(.media:not(.media--side, .media--details) .media__content:has(.media__heading, .media__eyebrow)) > :global(.media__body) {
			grid-row: 1 / span 2;
			grid-column: 2;
		}
	}
	:where(.media:not(.media--side, .media--words)) .media__extras {
		max-width: var(--so-container-reading);
	}

	/* Points: a check labels each one, level with its first line. */
	.media__points {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 27em;
	}
	.media__point {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
	}
	.media__mark {
		display: flex;
		flex: none;
		align-items: center;
		height: 1lh;
		color: var(--so-color-brand);
	}
	.media__mark:where(.media__card *) {
		color: var(--media-mark);
	}
	.media__mark:where(.media--tone-inverse:not(.media--carded) .media__mark) {
		color: var(--so-color-accent);
	}

	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-md);
		margin-block-start: var(--so-space-sm);
	}
	:where(.media__actions) :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-inline-size: min(100%, 44px);
		max-inline-size: 100%;
	}
	.media:where(.media--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.media--tone-opening) .media__eyebrow,
	:where(.media--tone-opening:not(.media--carded)) .media__mark {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.media--tone-opening) :global(.media__body) {
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	@container story (width < 44rem) {
		:where(.media__actions) :global(.media__action) {
			width: 100%;
		}
	}
</style>
