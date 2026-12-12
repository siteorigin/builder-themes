<script>
	/**
	 * Guide: a piece of advice or a short story, from its title to its last line. It is what a collection's entries
	 * open on (collections/guide.ts), and reads just as well on a page of its own.
	 *
	 * Each layout belongs to the way its subject is read:
	 * - Plain language: the title on the page, then one open field of the campaign colour in which every term, a heading
	 *   or the bold words that begin a list item, stands large beside its explanation. The picture closes the field.
	 * - Leave room: the picture runs off the page's start edge and the text keeps its distance, as a table does from a
	 *   sofa. The bold figure that begins a list item is set as large as the furniture it measures.
	 * - Across the counter: dark ground, the lists as instructions to read with a kettle in hand, a solid piece of the
	 *   campaign colour behind each bold phrase. The picture waits until the work is done, and the page's own ground
	 *   comes back under it for what follows.
	 * - The place first: the picture the width of the page, the name very large under it, then a reading column.
	 *
	 * The text is one rich text throughout: headings, paragraphs and lists in any order make a good page in each of
	 * them. With no picture its room closes up. `foot` holds what comes after the last line.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'A short title for the guide',
		headingLevel = 'h2',
		lead = '',
		image = null,
		body = [],
		variant_layout = 'plain',
		slot_foot = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_eager = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	// Where the picture stands in the reading: before the text, or after it as its close.
	const opens = $derived(variant_layout === 'room' || variant_layout === 'landscape');
</script>

{#snippet picture()}
	{#if pictured}
		<div class={['guide__picture', so_o?.picture]}>
			<SoImage {image} eager={so_eager} sizes={variant_layout === 'room' ? '(min-width: 1024px) 42vw, 80vw' : '100vw'} class={['guide__image', so_o?.image]} />
		</div>
	{/if}
{/snippet}

<section
	class={['guide', 'so-section', `guide--layout-${variant_layout}`, !pictured && 'guide--unpictured', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['guide__inner', so_o?.container]}>
		{#if variant_layout === 'landscape'}{@render picture()}{/if}
		{#if has(heading) || has(lead)}
			<div class={['guide__head', so_o?.head]}>
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['guide__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['guide__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if variant_layout === 'room'}{@render picture()}{/if}
		{#if has(body)}
			<div class={['guide__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['guide__body', so_o?.body]} />
			</div>
		{/if}
		{#if !opens}{@render picture()}{/if}
		{#if slot_foot}<div class={['guide__foot', so_o?.foot]}>{@render slot_foot()}</div>{/if}
	</div>
</section>

<style>
	.guide {
		/* The line the page's content starts on, for the grounds and pictures that run past it to the page's edge. */
		--guide-edge: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The Container part. Leave room: how many twelfths of the page the picture takes, and how far in from it the text
	   starts, as a percentage of what is left. The place first: how far across the page the story hangs. */
	.guide__inner {
		--guide-picture: 5;
		--guide-room: 24;
		--guide-story: 42;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: 100%;
		margin-inline: auto;
	}
	.guide__head,
	.guide__content,
	.guide__foot {
		min-width: 0;
		padding-inline: var(--guide-edge);
	}
	/* The Text column part: how wide the terms stand in Plain language, and how large the bold words are set, 100 being
	   as drawn. */
	.guide__content {
		--guide-term: 40;
		--guide-bold: 100;
	}
	.guide__heading {
		max-width: 16em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.guide__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-sm);
		font-size: calc(var(--so-text-lead-size) * 1.16);
		line-height: 1.4;
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	:where(.guide__picture) :global(.guide__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.guide__content) :global(.guide__body) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.guide__content) :global(.guide__body > :is(h2, h3, h4)) {
		margin-block: var(--so-space-xl) var(--so-space-xs);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	:where(.guide__content) :global(.guide__body > :where(:first-child)) {
		margin-block-start: 0;
	}
	:where(.guide__content) :global(.guide__body img) {
		border-radius: var(--so-radius-md);
	}
	.guide__foot {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* ---- Plain language ---- */
	:where(.guide--layout-plain) .guide__head {
		padding-block: var(--so-space-2xl) var(--so-space-xl);
	}
	:where(.guide--layout-plain) .guide__content {
		padding-block: var(--so-space-xl);
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	/* The sentence before the first term says what the list is for, at the size of the terms. */
	:where(.guide--layout-plain .guide__content) :global(.guide__body > p:where(:first-child)) {
		max-width: 26em;
		margin-block-end: var(--so-space-xl);
		font-size: calc(var(--so-text-lead-size) * 1.16);
	}
	:where(.guide--layout-plain .guide__content) :global(.guide__body > :is(ul, ol):where(:has(> li > strong:first-child))) {
		gap: var(--so-space-lg);
		margin-block: var(--so-space-lg);
		padding: 0;
		list-style: none;
	}
	:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))) {
		padding-inline-start: 0;
	}
	:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))::before) {
		content: none;
	}
	:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li > strong:where(:first-child)) {
		display: block;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 1.1 * var(--guide-bold) / 100);
		line-height: 1.12;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.guide--layout-plain) .guide__picture {
		aspect-ratio: 4 / 3;
	}
	:where(.guide--layout-plain) .guide__foot {
		padding-block: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		:where(.guide--layout-plain) .guide__head {
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
		}
		:where(.guide--layout-plain) .guide__heading {
			font-size: calc(var(--so-text-display-size) * 1.2);
		}
		:where(.guide--layout-plain) .guide__content {
			padding-block: var(--so-space-3xl);
		}
		/* Terms in one column, what they mean in the other, whichever way the writer sets them. */
		:where(.guide--layout-plain .guide__content) :global(.guide__body) {
			display: grid;
			grid-template-columns: minmax(0, calc(var(--guide-term) * 1%)) minmax(0, 1fr);
			align-items: first baseline;
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > *) {
			grid-column: 2;
			max-width: 34em;
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > :is(h2, h3, h4)) {
			grid-column: 1;
			margin-block: var(--so-space-xl) 0;
			padding-inline-end: var(--so-space-lg);
			font-size: calc(var(--so-text-h2-size) * 1.1);
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > :is(h2, h3, h4) + *) {
			margin-block-start: var(--so-space-xl);
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > p:where(:first-child)),
		:where(.guide--layout-plain .guide__content) :global(.guide__body > :is(ul, ol):where(:has(> li > strong:first-child))) {
			grid-column: 1 / -1;
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > :is(ul, ol):where(:has(> li > strong:first-child))) {
			max-width: none;
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))) {
			display: flow-root;
			padding-inline-start: calc(var(--guide-term) * 1%);
		}
		:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li > strong:where(:first-child)) {
			float: inline-start;
			width: calc(100% * var(--guide-term) / (100 - var(--guide-term)));
			margin-inline-start: calc(-100% * var(--guide-term) / (100 - var(--guide-term)));
			margin-block-start: -0.15em;
			padding-inline-end: var(--so-space-lg);
		}
		:where(.guide--layout-plain) .guide__picture {
			aspect-ratio: 5 / 2;
		}
	}

	/* ---- Leave room ---- */
	:where(.guide--layout-room) .guide__head {
		padding-block: var(--so-space-xl) var(--so-space-lg);
	}
	:where(.guide--layout-room) .guide__picture {
		width: 74%;
		aspect-ratio: 4 / 5;
	}
	/* The text starts well in from the picture's edge, so the two never share a side. */
	:where(.guide--layout-room) .guide__content,
	:where(.guide--layout-room) .guide__foot {
		padding-inline-start: calc(var(--guide-edge) + 14%);
	}
	/* The large words never outgrow their column, however narrow it is made: no word breaks in two. */
	:where(.guide--layout-room) .guide__content {
		container-type: inline-size;
		padding-block: var(--so-space-xl);
	}
	:where(.guide--layout-room) .guide__foot {
		padding-block-end: var(--so-space-section);
	}
	:where(.guide--layout-room .guide__content) :global(.guide__body > :is(ul, ol):where(:has(> li > strong:first-child))) {
		gap: var(--so-space-lg);
		margin-block: var(--so-space-lg);
		padding: 0;
		list-style: none;
	}
	:where(.guide--layout-room .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))) {
		padding-inline-start: 0;
	}
	:where(.guide--layout-room .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))::before) {
		content: none;
	}
	:where(.guide--layout-room .guide__content) :global(.guide__body > * > li > strong:where(:first-child)) {
		display: block;
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-stat-size) * 1.2 * var(--guide-bold) / 100), 20cqi);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		margin-block-end: var(--so-space-2xs);
	}
	@media (min-width: 768px) {
		:where(.guide--layout-room) .guide__heading {
			font-size: calc(var(--so-text-display-size) * 1.25);
		}
		:where(.guide--layout-room) .guide__head {
			padding-block: var(--so-space-2xl);
		}
		.guide__inner:where(.guide--layout-room *) {
			grid-template-columns: minmax(0, calc(100% * var(--guide-picture) / 12)) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			align-items: start;
		}
		:where(.guide--layout-room) .guide__head {
			grid-column: 1 / -1;
		}
		:where(.guide--layout-room) .guide__picture {
			grid-row: 2 / span 2;
			width: 100%;
			position: sticky;
			inset-block-start: var(--so-header-offset, 4.5rem);
			margin-block-end: var(--so-space-section);
		}
		/* The gap: as deliberate as the one it describes. Nothing stands in it at any width. */
		:where(.guide--layout-room) .guide__content,
		:where(.guide--layout-room) .guide__foot {
			grid-column: 2;
			max-width: calc(34em + var(--guide-edge) + var(--guide-room) * 1%);
			padding-inline: calc(var(--guide-room) * 1%) var(--guide-edge);
		}
		:where(.guide--layout-room) .guide__content {
			padding-block: 0 var(--so-space-2xl);
		}
		:where(.guide--layout-room .guide__content) :global(.guide__body > * > li > strong:where(:first-child)) {
			font-size: min(calc(var(--so-text-stat-size) * 1.7 * var(--guide-bold) / 100), 20cqi);
		}
	}

	/* ---- Across the counter ---- */
	.guide:where(.guide--layout-counter) {
		--so-color-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.guide--layout-counter) .guide__head {
		padding-block: var(--so-space-xl) var(--so-space-lg);
	}
	:where(.guide--layout-counter) .guide__lead {
		color: var(--so-color-muted);
	}
	:where(.guide--layout-counter) .guide__content {
		padding-block: var(--so-space-md) var(--so-space-2xl);
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > p) {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > :is(ul, ol)) {
		gap: var(--so-space-md);
		margin-block: var(--so-space-lg);
		padding: 0;
		list-style: none;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 1.02 * var(--guide-bold) / 100);
		line-height: 1.32;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > * > li) {
		padding-inline-start: 0;
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > * > li::before) {
		content: none;
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body strong) {
		padding: 0.02em 0.22em 0.08em;
		background: var(--so-color-campaign, var(--so-color-background));
		color: var(--so-color-text);
		font-weight: inherit;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	:where(.guide--layout-counter) .guide__picture {
		aspect-ratio: 4 / 3;
	}
	:where(.guide--layout-counter) .guide__foot {
		padding-block: var(--so-space-xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	@media (min-width: 768px) {
		:where(.guide--layout-counter) .guide__head {
			padding-block: var(--so-space-3xl) var(--so-space-xl);
		}
		:where(.guide--layout-counter) .guide__heading {
			font-size: calc(var(--so-text-display-size) * 1.35);
		}
		:where(.guide--layout-counter .guide__content) :global(.guide__body > :is(ul, ol)) {
			max-width: 24em;
			margin-block: var(--so-space-xl);
			font-size: calc(var(--so-text-h2-size) * 1.12 * var(--guide-bold) / 100);
		}
		:where(.guide--layout-counter) .guide__picture {
			aspect-ratio: 5 / 2;
		}
	}

	/* ---- The place first ---- */
	:where(.guide--layout-landscape) .guide__picture {
		aspect-ratio: 1 / 1;
	}
	:where(.guide--layout-landscape) .guide__head {
		padding-block: var(--so-space-lg) var(--so-space-xl);
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	:where(.guide--layout-landscape) .guide__heading {
		line-height: 0.98;
	}
	:where(.guide--layout-landscape) .guide__content {
		padding-block: var(--so-space-2xl) var(--so-space-xl);
	}
	:where(.guide--layout-landscape) .guide__foot {
		padding-block-end: var(--so-space-section);
	}
	:where(.guide--layout-landscape .guide__content) :global(.guide__body > p:where(:first-child)) {
		margin-block-end: var(--so-space-xl);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.92);
		line-height: 1.28;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	@media (min-width: 768px) {
		:where(.guide--layout-landscape) .guide__picture {
			aspect-ratio: 16 / 7;
		}
		:where(.guide--layout-landscape) .guide__head {
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		:where(.guide--layout-landscape) .guide__heading {
			font-size: calc(var(--so-text-display-size) * 1.7);
		}
		:where(.guide--layout-landscape) .guide__content {
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
		}
		/* The opening takes the page's width; what follows hangs from the middle of it. */
		:where(.guide--layout-landscape .guide__content) :global(.guide__body > *) {
			max-width: 34em;
			margin-inline-start: calc(var(--guide-story) * 1%);
		}
		:where(.guide--layout-landscape .guide__content) :global(.guide__body > p:where(:first-child)) {
			max-width: 24em;
			margin-block-end: var(--so-space-3xl);
			margin-inline-start: 0;
		}
		:where(.guide--layout-landscape) .guide__foot {
			padding-inline-start: calc(var(--guide-edge) + (100% - 2 * var(--guide-edge)) * var(--guide-story) / 100);
		}
	}
</style>
