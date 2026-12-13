<script>
	/**
	 * A product walkthrough with numbered steps. Each step pairs the text with a screenshot, a phone or a
	 * command and its output. A narrow-screen picture can stand in for a missing main picture.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From the first task to the final review',
		headingLevel = 'h2',
		lead = 'Three views of the same plan, each doing one job. Follow a project from kickoff to sign-off.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), or at the section's own level
	 * when it has no heading, so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const linkShown = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	const copyShown = (item) => has(item.eyebrow) || has(item.title) || has(item.text) || linkShown(item);
	const rowShown = (item) => so_editing || copyShown(item) || has(item.code) || has(item.image) || has(item.imagePhone);
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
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
					<div class={['alternating__title-column', so_o?.titleColumn]}><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element></div>
				{/if}
				{#if has(lead)}<div class={['alternating__lead-column', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		{#if items?.some(rowShown)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{#if rowShown(item)}
						{@const picture = has(item.image) ? item.image : item.imagePhone}
						<li class={['alternating__row', `alternating__row--side-${item.side === 'start' ? 'start' : 'end'}`, !has(item.code) && !has(picture) && !so_editing && 'alternating__row--bare', so_o?.row, so_oi?.[item.id]?.row]}>
							{#if so_editing || copyShown(item)}
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
									{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
									{#if linkShown(item)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(item.code)}
								<!-- Code reads left to right whatever the page's direction; a line wider than the panel scrolls inside
								     it, so the panel is focusable and named for the keyboard. -->
								<div class={['alternating__code', so_o?.rowCode, so_oi?.[item.id]?.rowCode]} dir="ltr" role="region" aria-label={has(item.title) ? item.title : 'Code'} tabindex="0">
									<pre class={['alternating__pre', so_o?.codePadding, so_oi?.[item.id]?.codePadding]}><code data-so-text={so_text?.('items.code', item.id)} class="alternating__code-text">{#if so_editing}{item.code}{:else}{#each String(item.code).split('\n') as line, l}{#if l}{'\n'}{/if}{#if /^[$>] /.test(line)}<b class="alternating__prompt">{line}</b>{:else}{line}{/if}{/each}{/if}</code></pre>
								</div>
							{:else if !has(picture) && !so_editing}
								<!-- No picture: a published row is its copy alone; the empty frame stays in Edit, to be filled. -->
							{:else if variant_shape === 'phone' || (!has(item.image) && has(item.imagePhone))}
								<div class={['alternating__stage', so_o?.rowStage, so_oi?.[item.id]?.rowStage]}>
									<SoImage image={picture} sizes="(min-width: 768px) 288px, 280px" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
								</div>
							{:else}
								<div class={['alternating__field', so_o?.rowStage, so_oi?.[item.id]?.rowStage]}>
									<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', has(item.imagePhone) && 'alternating__picture--wide', item.phoneCrop && item.phoneCrop !== 'start' && `alternating__picture--crop-${item.phoneCrop}`, so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
									{#if has(item.imagePhone)}
										<!-- A plain width, not `auto`: a lazy picture sized `auto` has no natural shape to be shown whole at. -->
										<SoImage image={item.imagePhone} sizes="100vw" fallbackAlt={item.image?.alt ?? ''} class={['alternating__picture', 'alternating__picture--phone', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: a product walkthrough. Each row is one wide soft stage with a close view of the interface raised on it,
	 * and its copy beside it, the side alternating; the copy keeps its mono index and its related link at the foot. On a
	 * phone the words come first, whichever side the picture is on.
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
		align-content: center;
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
	.alternating__title-column, .alternating__lead-column { display: contents; }
	.alternating__intro {
		--alternating-title-split: 7;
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
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--alternating-title-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.alternating__eyebrow {
			grid-column: 1 / -1;
		}
		.alternating__title-column {
			display: flow-root;
			grid-column: 1;
		}
		.alternating__lead-column {
			display: flow-root;
			grid-column: 2;
			align-self: end;
		}
		.alternating__lead {
			margin-block-start: 0;
		}
	}

	.alternating__rows {
		--alternating-split: 4;
		display: grid;
		row-gap: var(--so-space-3xl);
		counter-reset: alternating;
	}
	.alternating__row {
		counter-increment: alternating;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.alternating__copy {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: center;
		justify-items: start;
		column-gap: var(--so-space-md);
		min-width: 0;
	}
	.alternating__copy::before {
		content: counter(alternating, decimal-leading-zero);
		content: counter(alternating, decimal-leading-zero) / '';
		color: var(--alternating-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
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
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.76);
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

	/* The stage: a soft field, the frame raised on it and running off its foot. */
	.alternating__field {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		padding: calc(var(--so-space-stage-inset, 2rem) * 1.25) calc(var(--so-space-stage-inset, 2rem) * 1.25) 0;
		border-radius: calc(var(--so-radius-frame, var(--so-radius-lg)) + var(--so-space-2xs));
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
	}
	:where(.alternating--tone-inverse) .alternating__field {
		background-color: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		background-image: none;
	}
	/* The frame: a fine edge, the one elevation, the top left of the interface showing. Landscape is 16:10, the
	   shape of a laptop screenshot, so a full interface shows whole rather than cut off at its end edge. */
	:where(.alternating__row) :global(.alternating__picture:where(:not(.alternating__picture--phone))) {
		aspect-ratio: 16 / 10;
	}
	:where(.alternating__row) :global(.alternating__picture) {
		width: 100%;
		max-width: 100%;
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-block-end: 0;
		border-start-start-radius: var(--so-radius-frame, var(--so-radius-lg));
		border-start-end-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		object-fit: cover;
		object-position: top left;
	}
	:where(.alternating--shape-square) .alternating__rows {
		--alternating-shape: 1 / 1;
	}
	:where(.alternating--shape-wide) .alternating__rows {
		--alternating-shape: 16 / 9;
	}
	:where(.alternating--shape-square, .alternating--shape-wide) :global(.alternating__picture:where(:not(.alternating__picture--phone))) {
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
		:where(.alternating__row) :global(.alternating__picture:where(:not(.so-img--placeholder, .alternating__picture--phone))) {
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

	/* Code: the code surface's ground and ink in the frame's radius and hairline, flat. Its type fits a 40-column line
	   (a terminal sample's width) to the panel, between small and body size, so a phone keeps every column of a table
	   readable; a longer line scrolls inside the panel. */
	.alternating__code {
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		overflow-x: auto;
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		text-align: start;
	}
	:where(.alternating--tone-inverse) .alternating__code {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, var(--so-color-inverse));
	}
	/* What was typed stands out from what came back. */
	.alternating__prompt {
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-accent);
	}
	/* The first sample is the section's picture: on the product stage, larger, its command in the stage's own ink. */
	.alternating__code:where(.alternating__row:first-child *) {
		border-color: transparent;
		background: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.alternating__prompt:where(.alternating__row:first-child *) {
		color: inherit;
	}
	.alternating__code:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* The inset narrows with the panel, so a phone gives the line the width rather than the margin. */
	.alternating__pre {
		--alternating-inset: clamp(var(--so-space-md), 6cqi, var(--so-space-lg));
		margin: 0;
		padding: var(--alternating-inset);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: clamp(calc(var(--so-text-small-size) * 0.93), (100cqi - 2 * var(--alternating-inset)) / 24, var(--so-text-body-size));
		line-height: 1.6;
		white-space: pre;
		tab-size: 4;
	}
	.alternating__code-text {
		font: inherit;
		font-variant-ligatures: none;
	}

	/* Side by side from desktop up (from tablet up for phone screens, which keep their size beside the copy): the copy
	   takes its share of what the gap leaves. A landscape frame stays under its copy on a tablet, where beside it the
	   interface would be too small to read. */
	@media (min-width: 1024px) {
		.alternating__row {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		/* The copy comes first in the markup (it is what the row says); a row with its picture at the start shows it first. */
		.alternating__row--side-start {
			flex-direction: row-reverse;
		}
		.alternating__copy {
			flex: var(--alternating-split) 1 0;
			min-width: 0;
		}
		.alternating__field {
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
		}
		.alternating__code {
			flex: calc(12 - var(--alternating-split)) 1 0;
			width: auto;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.alternating--shape-phone) .alternating__row {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		/* The copy comes first in the markup (it is what the row says); a row with its picture at the start shows it first. */
		:where(.alternating--shape-phone) .alternating__row--side-start {
			flex-direction: row-reverse;
		}
		:where(.alternating--shape-phone) .alternating__copy {
			flex: var(--alternating-split) 1 0;
			min-width: 0;
		}
		:where(.alternating--shape-phone .alternating__row) :global(.alternating__picture) {
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
			width: auto;
		}
		:where(.alternating--shape-phone) .alternating__code {
			flex: calc(12 - var(--alternating-split)) 1 0;
			width: auto;
		}
	}

	/* Phone screens: each picture shown whole at its own proportions (9:16 until it has them) in the device hero's frame (a slim dark
	   edge, generous corners, flat), standing on the same quiet stage, never cropped to a landscape box. The phone keeps a size
	   whose interface text reads (18rem wide beside the copy, 17.5rem on a phone, as the device hero's) and the stage takes the picture's
	   share of the row. */
	.alternating__stage {
		container-type: inline-size;
		display: flex;
		justify-content: center;
		align-items: center;
		min-width: 0;
		padding: var(--so-space-lg) var(--so-space-md);
		border-radius: calc(var(--so-radius-frame, var(--so-radius-lg)) + var(--so-space-2xs));
		background-color: var(--so-color-stage-soft, var(--so-color-surface-alt));
	}
	:where(.alternating--tone-inverse) .alternating__stage {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	:where(.alternating__stage) :global(.alternating__picture) {
		width: min(17.5rem, 100%);
		min-height: min(150cqi, 27rem);
		max-height: min(240cqi, 43.2rem);
		aspect-ratio: auto 9 / 16;
		object-fit: cover;
		object-position: top;
		border: calc(var(--so-space-2xs) * 1.5) solid var(--so-color-inverse);
		border-radius: var(--so-radius-device, 2.75rem);
		background: var(--so-color-inverse);
		box-shadow: var(--so-shadow-sm);
	}
	:where(.alternating--tone-inverse .alternating__stage) :global(.alternating__picture) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
		background: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
	}
	:where(.alternating__stage) :global(.alternating__picture:where(.so-img--placeholder)) {
		background: var(--so-color-surface);
		border-color: var(--alternating-line);
		border-width: 1px;
	}
	@media (max-width: 767.98px) {
		:where(.alternating__stage) :global(.alternating__picture:where(:not(.so-img--placeholder))) {
			aspect-ratio: auto 9 / 16;
		}
	}
	/* A phone is taller than a landscape frame, so its rows sit closer: the row's own rhythm steps down one. */
	:where(.alternating--shape-phone) .alternating__row {
		padding-block: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		.alternating__stage {
			flex: calc(12 - var(--alternating-split)) 1 0;
			align-self: stretch;
			padding-block: var(--so-space-lg);
		}
		:where(.alternating__stage) :global(.alternating__picture) {
			flex: none;
			width: min(18rem, 100%);
		}
	}

	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.alternating__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* A picture of its own for phones, shown whole in place of the wide one. */
	@media (max-width: 767.98px) {
		:where(.alternating__field) :global(.alternating__picture--wide) {
			display: none;
		}
	}
	@media (min-width: 768px) {
		:where(.alternating__field) :global(.alternating__picture--phone) {
			display: none;
		}
	}

	/* No picture: the rows close up into a ruled list, the title on one side and its text on the other. */
	.alternating__row:where(.alternating__row--bare) {
		padding-block: var(--so-space-lg) 0;
		border-block-start: 1px solid var(--alternating-line);
	}
	.alternating__rows:where(:has(> .alternating__row--bare)):where(:not(:has(> :not(.alternating__row--bare)))) {
		row-gap: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		.alternating__copy:where(.alternating__row--bare *) {
			grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
			align-content: start;
		}
		.alternating__title:where(.alternating__row--bare *) {
			grid-area: 2 / 1 / span 2 / span 2;
		}
		.alternating__text:where(.alternating__row--bare *) {
			grid-area: 2 / 3;
			margin-block-start: var(--so-space-xs);
		}
		:where(.alternating__row--bare) :global(.alternating__link) {
			grid-area: 3 / 3;
			margin-block-start: var(--so-space-md);
		}
	}
	@media (min-width: 1024px) {
		.alternating__code-text:where(.alternating__row:first-child *) {
			font-size: calc(var(--so-text-body-size) * 1.12);
			font-weight: var(--so-text-eyebrow-weight);
		}
	}
</style>
