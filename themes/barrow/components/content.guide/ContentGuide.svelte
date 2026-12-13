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
	 * - Care label: a tall detail at the end edge beside the title and short, ruled notes.
	 *
	 * The text is one rich text throughout: headings, paragraphs and lists in any order make a good page in each of
	 * them. With no picture its room closes up. `foot` holds what comes after the last line.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Reading the back of a shirt',
		headingLevel = 'h2',
		lead = '',
		image = null,
		body = [],
		caption = '',
		linkLabel = '',
		link = null,
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		variant_layout = 'plain',
		slot_foot = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_px = undefined,
		so_eager = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Clearing the field can leave an empty paragraph or an empty list.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && (value.type === 'image' || value.type === 'hr' || readable(value.spans ?? value.items ?? value.rows ?? value.text));
	const pictured = $derived(has(image));
	// Where the picture stands in the reading: before the text, or after it as its close.
	const portrait = $derived(variant_layout === 'room' || variant_layout === 'label');
	const opens = $derived(portrait || variant_layout === 'landscape');
	const closing = $derived(has(link) && has(linkLabel));
</script>

{#snippet picture()}
	{#if pictured}
		<figure class={['guide__plate', so_o?.plate]}>
			<div class={['guide__picture', so_o?.picture]} style:--guide-mat={wholePicture ? mat : undefined}>
				<SoImage {image} eager={so_eager} frame={so_px?.image} sizes={portrait ? '(min-width: 1024px) 50vw, 100vw' : '100vw'} class={['guide__image', so_o?.image]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['guide__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	{/if}
{/snippet}

<section
	class={['guide', 'so-section', `guide--layout-${variant_layout}`, !pictured && 'guide--unpictured', wholePicture && 'guide--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['guide__inner', so_o?.container]}>
		{#if variant_layout === 'landscape'}{@render picture()}{/if}
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['guide__head', so_o?.head]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['guide__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['guide__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['guide__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if portrait}{@render picture()}{/if}
		{#if readable(body) || closing}
			<div class={['guide__content', so_o?.content]}>
				{#if readable(body)}
					<SoRichText data-so-text={so_text?.('body')} value={body} class={['guide__body', so_o?.body]} />
				{/if}
				{#if closing}
					<div class="guide__action">
						<SoLink link={link} appearance="text" class={['guide__link', so_o?.link]} data-so-text={so_text?.('linkLabel')}>{linkLabel}</SoLink>
					</div>
				{/if}
			</div>
		{/if}
		{#if !opens}{@render picture()}{/if}
		{#if slot_foot}<div class={['guide__foot', so_o?.foot]}>{@render slot_foot()}</div>{/if}
	</div>
</section>

<style>
	.guide {
		container: guide / inline-size;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The Container part. Leave room: how many twelfths of the page the picture takes, and how far in from it the text
	   starts, as a percentage of what is left. The place first: how far across the page the story hangs. */
	.guide__inner {
		--guide-edge: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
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
	.guide__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		margin-block-end: var(--so-space-xs);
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
		overflow-wrap: anywhere;
	}
	.guide__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: calc(var(--so-text-lead-size) * 1.16);
		line-height: 1.4;
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.guide__plate {
		min-width: 0;
		margin: 0;
	}
	.guide__picture {
		width: 100%;
		overflow: clip;
		background: var(--guide-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	.guide__caption {
		padding: var(--so-space-xs) var(--guide-edge) var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.guide--layout-room) .guide__caption,
	:where(.guide--layout-label) .guide__caption {
		padding-inline: var(--so-container-gutter);
	}
	:where(.guide--whole) .guide__picture {
		--guide-fit: contain;
	}
	.guide__action {
		margin-block-start: var(--so-space-lg);
	}
	.guide__action:where(:first-child) {
		margin-block-start: 0;
	}
	:where(.guide__action) :global(.guide__link) {
		max-width: 100%;
		min-height: 44px;
		color: inherit;
	}

	:where(.guide__picture) :global(.guide__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: var(--guide-fit, cover);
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
	:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))::before),
	:where(.guide--layout-plain .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))::after) {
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
	@container guide (min-width: 48rem) {
		:where(.guide--layout-plain) .guide__head {
			padding-block: var(--so-space-section) var(--so-space-2xl);
		}
		:where(.guide--layout-plain) .guide__heading {
			font-size: calc(var(--so-text-display-size) * 1.2);
		}
		:where(.guide--layout-plain) .guide__content {
			padding-block: var(--so-space-section);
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
			translate: 0 -0.12em;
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
	:where(.guide--layout-room) .guide__plate {
		width: 74%;
	}
	:where(.guide--layout-room) .guide__picture {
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
	:where(.guide--layout-room .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))::before),
	:where(.guide--layout-room .guide__content) :global(.guide__body > * > li:where(:has(> strong:first-child))::after) {
		content: none;
	}
	:where(.guide--layout-room .guide__content) :global(.guide__body > * > li > strong:where(:first-child)) {
		display: block;
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-stat-size) * 1.2 * var(--guide-bold) / 100), 20cqi);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		margin-block-end: var(--so-space-xs);
	}
	@container guide (min-width: 48rem) {
		:where(.guide--layout-room) .guide__heading {
			font-size: calc(var(--so-text-display-size) * 1.25);
		}
		:where(.guide--layout-room) .guide__head {
			padding-block: var(--so-space-2xl);
		}
		.guide__inner:where(.guide--layout-room:not(.guide--unpictured) *) {
			grid-template-columns: minmax(0, calc(100% * var(--guide-picture) / 12)) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			align-items: start;
		}
		:where(.guide--layout-room) .guide__head {
			grid-column: 1 / -1;
		}
		:where(.guide--layout-room) .guide__plate {
			grid-row: 2 / span 2;
			width: 100%;
			position: sticky;
			inset-block-start: var(--so-header-offset, 4.5rem);
			margin-block-end: var(--so-space-section);
		}
		/* The gap: as deliberate as the one it describes. Nothing stands in it at any width. */
		:where(.guide--layout-room:not(.guide--unpictured)) .guide__content,
		:where(.guide--layout-room:not(.guide--unpictured)) .guide__foot {
			grid-column: 2;
			max-width: calc(34em + var(--guide-edge) + var(--guide-room) * 1%);
			padding-inline: calc(var(--guide-room) * 1%) var(--guide-edge);
		}
		:where(.guide--layout-room:not(.guide--unpictured)) .guide__content {
			padding-block: 0 var(--so-space-2xl);
		}
		:where(.guide--layout-room .guide__content) :global(.guide__body > * > li > strong:where(:first-child)) {
			font-size: min(calc(var(--so-text-stat-size) * 1.7 * var(--guide-bold) / 100), 20cqi);
		}
	}

	/* ---- Across the counter ---- */
	.guide:where(.guide--layout-counter) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-table-pin-fill: var(--so-color-inverse);
		--guide-secondary: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.guide--layout-counter) .guide__head {
		padding-block: var(--so-space-xl) var(--so-space-lg);
	}
	:where(.guide--layout-counter) .guide__lead {
		color: var(--guide-secondary);
	}
	:where(.guide--layout-counter) .guide__content {
		padding-block: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > p) {
		max-width: 34em;
		color: var(--guide-secondary);
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > :is(ul, ol)) {
		gap: var(--so-space-lg);
		margin-block: var(--so-space-lg);
		padding: 0;
		list-style: none;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 1.02 * var(--guide-bold) / 100);
		line-height: 1.38;
		word-spacing: 0.07em;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > * > li) {
		padding-inline-start: 0;
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body > * > li::before),
	:where(.guide--layout-counter .guide__content) :global(.guide__body > * > li::after) {
		content: none;
	}
	:where(.guide--layout-counter .guide__content) :global(.guide__body strong) {
		outline: 0.07em solid var(--so-color-campaign, var(--so-color-background));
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
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--so-table-pin-fill: initial;
	}
	@container guide (min-width: 48rem) {
		:where(.guide--layout-counter) .guide__head {
			padding-block: var(--so-space-section) var(--so-space-xl);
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
	@container guide (min-width: 48rem) {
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
			padding-block: var(--so-space-section) var(--so-space-2xl);
		}
		/* The opening takes the page's width; what follows hangs from the middle of it. */
		:where(.guide--layout-landscape .guide__content) :global(.guide__body > *) {
			max-width: 34em;
			margin-inline-start: calc(var(--guide-story) * 1%);
		}
		:where(.guide--layout-landscape .guide__content) :global(.guide__body > p:where(:first-child)) {
			max-width: 24em;
			margin-block-end: var(--so-space-section);
			margin-inline-start: 0;
		}
		:where(.guide--layout-landscape) .guide__foot {
			padding-inline-start: calc(var(--guide-edge) + (100% - 2 * var(--guide-edge)) * var(--guide-story) / 100);
		}
	}

	/* Care label. A portrait by the outside edge and one ruled column of notes. */
	:where(.guide--layout-label) .guide__head {
		padding-block: var(--so-space-2xl) var(--so-space-xl);
	}
	:where(.guide--layout-label) .guide__picture {
		aspect-ratio: 4 / 5;
	}
	:where(.guide--layout-label) .guide__content {
		padding-block: var(--so-space-xl);
	}
	:where(.guide--layout-label) .guide__foot {
		padding-block-end: var(--so-space-section);
	}
	:where(.guide--layout-label .guide__content) :global(.guide__body > :is(h2, h3, h4)) {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
		font-size: var(--so-text-h3-size);
	}
	:where(.guide--layout-label .guide__content) :global(.guide__body),
	:where(.guide--layout-room.guide--unpictured .guide__content) :global(.guide__body) {
		max-width: 34em;
	}
	:where(.guide--layout-room.guide--unpictured) .guide__content,
	:where(.guide--layout-room.guide--unpictured) .guide__foot {
		padding-inline-start: var(--guide-edge);
	}
	@container guide (min-width: 54rem) {
		.guide__inner:where(.guide--layout-label:not(.guide--unpictured) *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(100% * var(--guide-picture) / 12));
			grid-template-rows: auto auto 1fr;
			align-items: start;
		}
		:where(.guide--layout-label) .guide__plate {
			grid-row: 1 / span 3;
			grid-column: 2;
			position: sticky;
			inset-block-start: var(--so-header-offset, 4.5rem);
		}
		:where(.guide--layout-label:not(.guide--unpictured)) .guide__head,
		:where(.guide--layout-label:not(.guide--unpictured)) .guide__content,
		:where(.guide--layout-label:not(.guide--unpictured)) .guide__foot {
			grid-column: 1;
			padding-inline-end: var(--so-space-2xl);
		}
		:where(.guide--layout-label) .guide__head {
			padding-block-end: 0;
		}
		:where(.guide--layout-label) .guide__heading {
			font-size: min(var(--so-text-display-size), 5cqi);
		}
	}
	@container guide (width < 36rem) {
		.guide__heading {
			font-size: min(var(--so-text-display-size), max(var(--so-text-h2-size), 10cqi));
		}
	}
	@media print {
		.guide__plate {
			position: static;
		}
		.guide__head,
		.guide__plate {
			break-inside: avoid;
		}
	}
</style>
