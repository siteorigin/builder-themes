<script>
	/**
	 * A story block (where it came from, how it is made, the room it is served in): a 3:2 picture on a paper mat beside a
	 * column of copy with a short italic note, then a dotted list of points and up to two actions. No masthead rule over
	 * the copy (that belongs to the page's masthead, its menu and its visiting facts); with Image last the picture takes
	 * the end side from desktop up.
	 *
	 * With no picture there is no mat. From desktop up the copy is set as a spread instead: the eyebrow, heading and
	 * text in a reading column at the start, and the italic note, the points and the actions beside it, across a dotted
	 * vertical rule. With no note or points the text itself stands beside the heading, as in the rail below. Below
	 * desktop it is one column.
	 *
	 * The `parking` layout is an empty space with the invitation in it: two painted lines down its sides and a wheel stop
	 * across its head, the far end open, the heading as large as the space allows and the picture parked between the lines.
	 *
	 * The `rail` layout is for a short passage set without a picture: the eyebrow and heading in a rail at the start, and
	 * the text with its note, points and actions beside them across the dotted vertical, like a ruled section of a
	 * printed menu. With a picture it is the `media-end` layout: the text, then the picture.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our bread',
		heading = 'Baked every morning before we open',
		headingLevel = 'h2',
		body = [],
		note = 'Cooked on the day, in small batches.',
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

	const pictured = $derived(has(image));
	const detailed = $derived(has(note) || has(points) || has(actionLabel) || has(linkLabel));
	/** What goes beside the text in a spread: a note or points. Actions alone follow the text in its column. */
	const beside = $derived(has(note) || has(points));
	const headed = $derived(has(eyebrow) || has(heading) || has(body));
	/** The rail: the head alone at the start, the text going with the detail beside it (only without a picture). */
	const rail = $derived(!pictured && (has(eyebrow) || has(heading)) && (variant_layout === 'rail' ? has(body) || detailed : has(body) && !beside));
	const spread = $derived(rail || (beside && headed));
	/** The picture after the copy: the media-end layout, and the rail's when it has one. */
	const pictureLast = $derived(variant_layout === 'media-end' || variant_layout === 'rail');
</script>

{#snippet text()}
	{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
{/snippet}

{#snippet picture()}
	{#if pictured}
		<figure class={['media__frame', so_o?.frame]}>
			<SoImage {image} eager={so_eager} sizes="100vw" class={['media__image', so_o?.media]} />
		</figure>
	{/if}
{/snippet}

{#snippet ways()}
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
{/snippet}

<section
	class={[
		'media',
		'so-section',
		`media--tone-${variant_tone}`,
		`media--layout-${variant_layout}`,
		!pictured && variant_layout !== 'parking' && (spread ? 'media--spread' : 'media--column'),
		rail && 'media--rail',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if variant_layout === 'parking'}
		<div class={['media__inner', 'media__bay', so_o?.container]}>
			<div class={['media__content', 'media__bay-words', so_o?.content]}>
			<div class={['media__head', 'media__bay-head', so_o?.head]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['media__note', so_o?.note]}>{note}</p>{/if}
			</div>
			{#if has(body) || has(points) || has(actionLabel) || has(linkLabel)}
				<div class={['media__detail', 'media__bay-foot', so_o?.detail]}>
					{@render text()}
					{#if has(points)}
						<ul class={['media__points', so_o?.points]} role="list">
							{#each points as point (point.id)}
								<li class="media__point">
									<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" class="media__check" /></span>
									<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
								</li>
							{/each}
						</ul>
					{/if}
					{@render ways()}
				</div>
			{/if}
			</div>
			{@render picture()}
		</div>
	{:else}
		<div class={['media__inner', so_o?.container]}>
			{#if !pictureLast}{@render picture()}{/if}
			<div class={['media__content', so_o?.content]}>
				<div class={['media__head', so_o?.head]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if !rail}{@render text()}{/if}
				</div>
				{#if detailed || rail}
					<div class={['media__detail', so_o?.detail]}>
						{#if rail}{@render text()}{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['media__note', so_o?.note]}>{note}</p>{/if}
						{#if has(points)}
							<ul class={['media__points', so_o?.points]} role="list">
								{#each points as point (point.id)}
									<li class="media__point">
										<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" class="media__check" /></span>
										<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
									</li>
								{/each}
							</ul>
						{/if}
						{@render ways()}
					</div>
				{/if}
			</div>
			{#if pictureLast}{@render picture()}{/if}
		</div>
	{/if}
</section>

<style>
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.media {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The Container's split: how many of twelve columns the picture takes beside the copy, on the site grid from desktop up. */
	.media__inner {
		--media-split: 7;
		--media-rule: color-mix(in srgb, currentColor 40%, transparent);
		display: grid;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	@media (min-width: 1024px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
			padding-inline-start: var(--so-space-xl);
		}
		:where(.media--layout-media-end, .media--layout-rail) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end, .media--layout-rail) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end, .media--layout-rail) .media__content {
			grid-column: 1 / var(--media-line);
			padding-inline: 0 var(--so-space-xl);
		}
	}
	/* The picture: 3:2 on a paper mat. */
	.media__frame {
		min-inline-size: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.media--tone-inverse) .media__frame {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.media__frame) :global(.media__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		min-block-size: 0;
		object-fit: cover;
	}
	:where(.media__frame) :global(.so-img--placeholder) {
		display: grid;
		place-items: center;
		border: 0;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: color-mix(in srgb, currentColor 55%, transparent);
	}

	/* The copy: the eyebrow, heading, text, an italic note and the points. */
	.media__content {
		--media-head-share: 5;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
	}
	.media__head,
	.media__detail {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: stretch;
		min-inline-size: 0;
	}
	.media__eyebrow {
		margin: 0 0 var(--so-space-xs);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.media__heading {
		max-inline-size: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.media__head, .media__detail) > :global(.media__body) {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-md);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.media--tone-default, .media--tone-muted) :global(.media__body) {
		color: var(--so-color-muted);
	}
	/* A short note in the display italic, like a line pencilled on a menu: set off by a dotted rule. */
	.media__note {
		align-self: stretch;
		max-inline-size: 32em;
		margin-block-start: var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dotted var(--media-rule);
		font-family: var(--so-text-h3-family);
		font-style: italic;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-body-weight);
		color: var(--so-surface-ink, var(--so-color-brand-strong));
	}
	:where(.media--tone-muted, .media--tone-default) .media__note {
		color: var(--so-color-text);
	}
	.media__points {
		align-self: stretch;
		display: grid;
		margin-block-start: var(--so-space-lg);
	}
	.media__point {
		display: flex;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-start: 1px dotted var(--media-rule);
	}
	.media__point:where(:last-child) {
		border-block-end: 1px dotted var(--media-rule);
	}
	.media__mark {
		display: inline-flex;
		flex: none;
		color: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}
	:where(.media__mark) :global(.media__check) {
		inline-size: 1em;
		block-size: 1em;
		transform: translateY(0.15em);
	}
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-xl);
	}
	:where(.media__actions) > :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		padding-inline: 0;
	}
	/*
	 * No picture, from desktop up. A spread: the heading and text in a reading column at the start, the note, points and
	 * actions beside them across a dotted vertical rule, each column starting at the top, the heading's column as wide as
	 * the Copy column's split sets it. With nothing to set beside the text, one reading column.
	 */
	@media (min-width: 1024px) {
		:where(.media--spread, .media--column) .media__content {
			grid-column: 1 / -1;
			padding-inline: 0;
		}
		:where(.media--column) .media__content {
			max-inline-size: var(--so-container-reading);
		}
		:where(.media--spread) .media__content {
			--media-head-line: calc(round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-head-share) / 12)), 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.media--spread) .media__head {
			grid-column: 1 / var(--media-head-line);
		}
		:where(.media--spread) .media__detail {
			grid-column: var(--media-head-line) / -1;
			align-self: stretch;
			padding-inline-start: var(--so-grid-gutter);
			border-inline-start: 1px dotted var(--media-rule);
		}
		/* In the rail the text opens the column beside the head, level with the eyebrow. */
		:where(.media--rail .media__detail) > :global(.media__body:where(:first-child)) {
			margin-block-start: 0;
		}
		:where(.media--spread) .media__note:where(:first-child) {
			margin-block-start: 0;
			padding-block-start: 0;
			border-block-start: 0;
		}
		:where(.media--spread) :is(.media__points, .media__actions):where(:first-child) {
			margin-block-start: 0;
		}
		:where(.media--spread .media__points:first-child) .media__point:where(:first-child) {
			padding-block-start: 0;
			border-block-start: 0;
		}
	}

	/*
	 * The parking space: painted lines in the accent down both sides, open at the near end, a wheel stop at its head. What
	 * is parked in it is the picture, from line to line.
	 */
	.media__bay {
		--bay-line: clamp(7px, 1.1vw, 14px);
		--bay-paint: var(--so-color-accent);
		container-type: inline-size;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		position: relative;
		box-sizing: border-box;
		inline-size: calc(100% - 2 * clamp(0.875rem, 4vw, 2rem));
		max-inline-size: 54rem;
		margin-inline: auto;
		padding: calc(clamp(1rem, 3vw, 1.75rem) + var(--so-space-xl)) 0 var(--so-space-lg);
		border-inline: var(--bay-line) solid var(--bay-paint);
	}
	:where(.media--tone-default, .media--tone-muted) .media__bay {
		--bay-paint: currentColor;
	}
	/* The wheel stop. */
	.media__bay::before {
		content: '';
		position: absolute;
		inset-block-start: 0;
		inset-inline: 22%;
		block-size: clamp(0.8rem, 2vw, 1.4rem);
		background-color: var(--bay-paint);
		clip-path: polygon(3% 0, 97% 0, 100% 100%, 0 100%);
	}
	.media__bay-words {
		display: contents;
	}
	.media__bay-head,
	.media__bay-foot {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-inline: var(--so-space-md);
		text-align: center;
	}
	:where(.media__bay-head) .media__heading {
		max-inline-size: 7em;
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.35), 15.5cqi);
		line-height: 0.92;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.media__bay-head) .media__note {
		align-self: center;
		max-inline-size: 24em;
		margin-block-start: var(--so-space-lg);
		padding: 0;
		border: 0;
		color: inherit;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: normal;
		text-wrap: balance;
	}
	:where(.media__bay) .media__frame {
		grid-area: auto;
		order: 1;
		margin: var(--so-space-lg) 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
	}
	:where(.media__bay .media__frame) :global(.media__image) {
		aspect-ratio: 16 / 10;
	}
	.media__bay-foot {
		order: 2;
	}
	:where(.media__bay:not(:has(.media__frame))) .media__bay-foot {
		margin-block-start: var(--so-space-md);
	}
	:where(.media__bay-foot) > :global(.media__body) {
		margin-block-start: 0;
		max-inline-size: 30em;
		color: inherit;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: balance;
	}
	:where(.media__bay-foot) :global(.media__body p) {
		text-wrap: balance;
	}
	:where(.media__bay-foot) .media__points {
		text-align: start;
	}
	:where(.media__bay-foot) .media__actions {
		justify-content: center;
		margin-block-start: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		:where(.media__bay .media__frame) :global(.media__image) {
			aspect-ratio: 2 / 1;
		}
	}
</style>
