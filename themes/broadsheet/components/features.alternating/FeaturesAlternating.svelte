<script>
	/**
	 * Broadsheet's dispatches: under a centred opening, each row sets its words beside a large picture in equal columns,
	 * the picture on alternating sides unless the author specifies a side. A row's category stands over its title in the small print's grey, so the
	 * title reads first and the red stays with the label that opens a section (REVIEW.md D32). A row with no picture sets
	 * its title beside its text instead. On a phone the picture follows the words. Each picture can carry a credit under its frame.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Three dispatches from the winter issue',
		headingLevel = 'h2',
		lead = 'Shorter pieces from the field, each written where it happened.',
		firstSide = 'end',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_oi,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** Published, or in Preview, a row with no picture is words alone; the editor keeps its frame so one can be added. */
	const pictured = (item) => so_editing || has(item.image);
	const article = (item) => has(item.text) || has(item.byline) || (has(item.linkLabel) && (so_editing || has(item.link)));
	const written = (item) => has(item.eyebrow) || has(item.title) || article(item);
	const visible = $derived(items?.some((item) => pictured(item) || written(item)));

	// Count pictures rather than rows. Keeping a text-only dispatch in the middle needn't break the rhythm.
	const illustrated = $derived(items?.filter((item) => has(item.image)).map((item) => item.id) ?? []);
	function side(item, index) {
		if (item.side === 'start' || item.side === 'end') return item.side;
		const place = has(item.image) ? illustrated.indexOf(item.id) : index;
		return place % 2 === 0 ? firstSide : firstSide === 'end' ? 'start' : 'end';
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
	<ul role="list" hidden={!visible} class={['alternating__rows', so_o?.rows]}>
		{#each items as item, i (item.id)}
			<li
				hidden={!pictured(item) && !written(item)}
				data-picture={pictured(item) ? side(item, i) : 'none'}
				class={['alternating__row', so_o?.row, so_oi?.[item.id]?.row]}
			>
				<div hidden={!written(item)} class={['alternating__copy', so_o?.copy, so_oi?.[item.id]?.copy]}>
					{#if has(item.eyebrow)}
						<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowCategory, so_oi?.[item.id]?.rowCategory]}>{item.eyebrow}</p>
					{/if}
					{#if has(item.title)}
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
					{/if}
					<div class="alternating__story" hidden={!article(item)}>
						{#if has(item.text)}
							<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>
						{/if}
						{#if has(item.byline)}
							<p data-so-text={so_text?.('items.byline', item.id)} class={['alternating__byline', so_o?.rowByline, so_oi?.[item.id]?.rowByline]}>{item.byline}</p>
						{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['alternating__link', so_o?.rowLink, so_oi?.[item.id]?.rowLink]}>{item.linkLabel}</SoLink>
						{/if}
					</div>
				</div>
				{#if pictured(item)}
					<figure class="alternating__figure" data-shape={has(item.image) ? variant_shape : 'default'}>
						<div class={['alternating__frame', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
							<SoImage image={item.image} eager={so_eager && i === 0} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						</div>
						{#if has(item.image) && has(item.caption)}
							<figcaption data-so-text={so_text?.('items.caption', item.id)} class={['alternating__caption', so_o?.rowCaption, so_oi?.[item.id]?.rowCaption]}>{item.caption}</figcaption>
						{/if}
					</figure>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.alternating {
		padding-block: var(--so-space-section);
		/* A taller minimum height, set by the owner, centres the content; at its own height it changes nothing. */
		align-content: center;
		overflow-wrap: anywhere;
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.alternating:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.alternating__eyebrow,
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* A category that repeats down the rows is a detail of each: the small print's grey, never the red (REVIEW.md D32). */
	.alternating__row-eyebrow {
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.alternating__eyebrow:where(:has(~ :not([hidden]))) {
		margin-block-end: var(--so-space-lg);
	}
	:where(.alternating--tone-inverse) .alternating__eyebrow {
		color: var(--so-color-accent);
	}
	/* The heading no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.alternating__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.alternating__lead:where(.alternating__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.alternating__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: italic;
		text-wrap: pretty;
	}


	/* With no opening, start directly on the first dispatch. The opening sits closer to its rows
	   than they sit to each other (REVIEW.md D1, D32). */
	.alternating__rows {
		--alternating-split: 6;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.alternating__rows:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
	}
	.alternating__rows:where(:not([hidden])),
	.alternating__row:where(:not([hidden])),
	.alternating__copy:where(:not([hidden])) {
		display: grid;
	}
	.alternating__row {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-grid-gutter);
		min-width: 0;
	}
	.alternating__copy {
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		min-width: 0;
		row-gap: var(--so-space-md);
	}
	.alternating__story:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-sm);
	}
	/* A title large enough to take a category (REVIEW.md D25). */
	.alternating__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: pretty;
	}
	.alternating__text {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	.alternating__text, .alternating__byline, .alternating__caption {
		white-space: pre-line;
	}
	.alternating__byline, .alternating__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.alternating__story) :global(.alternating__link) {
		min-block-size: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}

	.alternating__figure {
		min-width: 0;
		margin: 0;
	}
	.alternating__frame {
		overflow: hidden;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-md);
	}
	:where(.alternating__figure[data-shape='square']) .alternating__frame {
		aspect-ratio: 1;
	}
	:where(.alternating__figure[data-shape='wide']) .alternating__frame {
		aspect-ratio: 2 / 1;
	}
	:where(.alternating__figure[data-shape='portrait']) .alternating__frame {
		aspect-ratio: 4 / 5;
	}
	:where(.alternating__frame) > :global(.alternating__picture) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.alternating__figure:where([data-shape='original']) {
		max-width: 100%;
		justify-self: center;
	}
	:where(.alternating__figure[data-shape='original']) .alternating__frame {
		aspect-ratio: auto;
	}
	:where(.alternating__figure[data-shape='original']) :global(.alternating__picture) {
		display: block;
		width: auto;
		max-width: 100%;
		height: auto;
		max-height: 40rem;
		object-fit: contain;
	}
	.alternating__caption {
		contain: inline-size;
		margin-block-start: var(--so-space-xs);
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.alternating--tone-inverse) .alternating__caption {
		color: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		.alternating__eyebrow, .alternating__heading, .alternating__lead {
			margin-inline: auto;
			text-align: center;
		}
		.alternating__rows:where(:has(.alternating__figure)) {
			row-gap: var(--so-space-3xl);
		}
		.alternating__rows:where(:not(:first-child):has(.alternating__figure)) {
			margin-block-start: var(--so-space-2xl);
		}
		.alternating__row:where(:not([data-picture='none']):has(.alternating__copy:not([hidden]))) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--alternating-split) / 12)) minmax(0, 1fr);
			align-items: center;
		}
		.alternating__row:where([data-picture='start']:has(.alternating__copy:not([hidden]))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-grid-gutter)) * var(--alternating-split) / 12));
		}
		:where(.alternating__row[data-picture='start']) .alternating__figure {
			order: -1;
		}

		/* Without a picture, pair the heading with the story only when both exist. */
		:where(.alternating__row[data-picture='none']) .alternating__copy:where(:has(.alternating__title + .alternating__story:not([hidden]))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: first baseline;
		}
		:where(.alternating__row[data-picture='none']) .alternating__row-eyebrow {
			grid-column: 1 / -1;
		}
	}
</style>
