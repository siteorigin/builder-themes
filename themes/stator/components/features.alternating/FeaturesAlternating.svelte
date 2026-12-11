<script>
	/**
	 * Alternating rows, plain: an eyebrow, a heading and supporting copy, then a list of rows, each an eyebrow, a title,
	 * text and an optional link with a large picture after them, or before them where the row puts its picture at the
	 * start (a modifier class on the row as well). The picture shape is a modifier class on the section for the theme to
	 * design. It keeps the contract and carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="alternating__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{@const pictureFirst = item.side === 'start'}
					<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, so_o?.row, so_oi?.[item.id]?.row]}>
						{#if pictureFirst}
							<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', item.phoneCrop && item.phoneCrop !== 'start' && `alternating__picture--crop-${item.phoneCrop}`, so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						{/if}
						<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
							{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
							{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
							{#if has(item.linkLabel)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
							{/if}
						</div>
						{#if !pictureFirst}
							<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', item.phoneCrop && item.phoneCrop !== 'start' && `alternating__picture--crop-${item.phoneCrop}`, so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: product walkthrough rows. Each row hangs from a hairline with its copy on one side and an interface frame on
	 * the other, the side alternating; the copy keeps its mono index and its related link at the foot. On a phone the
	 * words come first, whichever side the frame is on.
	 */
	:where(.alternating) {
		--alternating-muted: var(--so-color-muted);
		--alternating-line: var(--so-color-border);
		--alternating-mark: var(--so-color-brand);
		--alternating-rule: var(--so-color-text);
	}
	:where(.alternating--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--alternating-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--alternating-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--alternating-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--alternating-mark: var(--so-color-accent);
		--alternating-rule: var(--so-color-on-inverse);
	}

	.alternating {
		padding-block: var(--so-space-section);
	}
	.alternating__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.alternating__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__eyebrow {
		color: var(--alternating-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.alternating__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.alternating__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--alternating-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		.alternating__intro {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		.alternating__eyebrow {
			grid-column: 1 / -1;
		}
		.alternating__heading {
			grid-column: 1;
		}
		.alternating__lead {
			grid-column: 2;
			align-self: end;
			margin-block-start: 0;
		}
	}

	.alternating__rows {
		--alternating-split: 5;
		display: grid;
		counter-reset: alternating;
		border-block-start: 1px solid var(--alternating-rule);
	}
	.alternating__row {
		counter-increment: alternating;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-2xl);
		border-block-end: 1px solid var(--alternating-line);
	}
	.alternating__copy {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: center;
		justify-items: start;
		column-gap: var(--so-space-md);
		min-width: 0;
		order: -1;
	}
	.alternating__copy::before {
		content: counter(alternating, decimal-leading-zero);
		content: counter(alternating, decimal-leading-zero) / '';
		color: var(--alternating-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.alternating__row-eyebrow {
		color: var(--alternating-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.alternating__title {
		grid-column: 1 / -1;
		max-width: 16em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.72);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.alternating__text {
		grid-column: 1 / -1;
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--alternating-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.alternating__copy) :global(.alternating__link) {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-lg);
		margin-inline-start: -1px;
	}
	@media (any-pointer: coarse) {
		:where(.alternating__copy) :global(.alternating__link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	/* The frame: hairline, radius, the one elevation, the top left of the interface showing. Landscape is 16:10, the
	   shape of a laptop screenshot, so a full interface shows whole rather than cut off at its end edge. */
	:where(.alternating__row) :global(.alternating__picture) {
		width: 100%;
		aspect-ratio: 16 / 10;
		border: 1px solid var(--alternating-line);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.alternating--shape-square) .alternating__rows {
		--alternating-shape: 1 / 1;
	}
	:where(.alternating--shape-wide) .alternating__rows {
		--alternating-shape: 16 / 9;
	}
	:where(.alternating--shape-square, .alternating--shape-wide) :global(.alternating__picture) {
		aspect-ratio: var(--alternating-shape);
	}
	:where(.alternating--tone-inverse) :global(.alternating__picture) {
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent), var(--so-shadow-lg);
	}
	:where(.alternating__row) :global(.alternating__picture:where(.so-img--placeholder)) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		box-shadow: none;
		color: var(--alternating-muted);
	}
	:where(.alternating__row) :global(.alternating__picture:where(.so-img--placeholder))::after {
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
		:where(.alternating__row) :global(.alternating__picture:where(:not(.so-img--placeholder))) {
			aspect-ratio: 4 / 5;
			object-fit: cover;
		}
		/* The row's own Phone crop: which part of a wide interface stays in view. */
		:where(.alternating__row) :global(.alternating__picture--crop-main) {
			object-position: 38% 0%;
		}
		:where(.alternating__row) :global(.alternating__picture--crop-end) {
			object-position: 100% 0%;
		}
	}

	/* Side by side from tablet up: the copy takes its share of what the gap leaves. */
	@media (min-width: 768px) {
		.alternating__row {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		.alternating__copy {
			order: 0;
			flex: var(--alternating-split) 1 0;
			min-width: 0;
		}
		:where(.alternating__row) :global(.alternating__picture) {
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
			width: auto;
		}
	}
	@media (min-width: 1024px) {
		.alternating__row {
			gap: var(--so-space-3xl);
		}
	}
</style>
