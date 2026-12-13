<script>
	/**
	 * Alternating rows: a service paired with a human photograph, the sides taking turns down the page. Each row is the
	 * name and what the service is, and the visit card again, crossing one column onto the picture's lower edge with the
	 * practical details (who it suits, how long, what format) and one action. A row with a picture and no details keeps
	 * its action under the words, and a row without a picture keeps its copy in a reading column of its own, so no empty half is left behind. A row with
	 * nothing to show is left out, and a section with none is left out of the page; the editor's Edit (so_editing) keeps
	 * them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What a visit involves',
		headingLevel = 'h2',
		lead = 'Two of the ways we work with people, and what each one is like in the room.',
		suitsLabel = 'Who it suits',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		variant_details = 'card',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each row's title sits one level below the section's heading (Heading 6 at most); with the section's heading
	 * cleared it takes that heading's level itself, so the outline skips none either way. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A row with something to show: a name, words, a picture, a detail or an action. */
	const usable = (item) =>
		has(item?.eyebrow) || has(item?.title) || has(item?.text) || has(item?.suits) || has(item?.duration) ||
		has(item?.format) || has(item?.fee) || has(item?.image) || (has(item?.linkLabel) && has(item?.link));
	/** The rows a visitor sees; in the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || usable(item)));
	const hasDetails = (item) => has(item.suits) || has(item.duration) || has(item.format) || has(item.fee);
	const tells = (item) => has(item.eyebrow) || has(item.title) || has(item.text);
	const acts = (item) => has(item.linkLabel) && has(item.link);
	/** A service can carry its own side. Automatic rows alternate in the order visitors see. */
	const starts = (item) => has(item.image) && (item.side === 'start' || (item.side !== 'end' && shown.indexOf(item) % 2 === 1));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet visit(item)}
	{#if hasDetails(item)}
		<div class={['alternating__details', so_o?.rowDetails]}>
			{#if has(item.suits)}
				<p class="alternating__suits">{#if has(suitsLabel)}<span data-so-text={so_text?.('suitsLabel')} class="alternating__suits-label">{suitsLabel}</span> {/if}<span data-so-text={so_text?.('items.suits', item.id)}>{@render prose(item.suits)}</span></p>
			{/if}
			{#if has(item.duration) || has(item.format) || has(item.fee)}
				<ul role="list" class="alternating__facts">
					{#if has(item.duration)}<li class="alternating__fact"><SoIcon name="clock" class="alternating__fact-icon" /><span data-so-text={so_text?.('items.duration', item.id)} class="alternating__fact-label"><bdi>{@render prose(item.duration)}</bdi></span></li>{/if}
					{#if has(item.format)}<li class="alternating__fact"><SoIcon name="layers" class="alternating__fact-icon" /><span data-so-text={so_text?.('items.format', item.id)} class="alternating__fact-label"><bdi>{@render prose(item.format)}</bdi></span></li>{/if}
					{#if has(item.fee)}<li class="alternating__fact"><SoIcon name="tag" class="alternating__fact-icon" /><span data-so-text={so_text?.('items.fee', item.id)} class="alternating__fact-label"><bdi>{@render prose(item.fee)}</bdi></span></li>{/if}
				</ul>
			{/if}
		</div>
	{/if}
	{#if acts(item)}
		<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
	{/if}
{/snippet}

<!-- A section with no row to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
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
		{#if shown.length}
			<ul role="list" class={['alternating__rows', so_o?.rows]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const pictureStart = starts(item)}
						{@const carded = variant_details === 'card' && hasDetails(item) && tells(item)}
						<!-- A row with the visit card keeps its words first in the page, whichever side they stand: the card follows the picture it crosses. -->
						{@const pictureFirst = pictureStart && !carded}
						<li class={['alternating__row', `alternating__row--side-${pictureStart ? 'start' : 'end'}`, !has(item.image) && 'alternating__row--text', carded && 'alternating__row--carded', so_o?.row, so_oi?.[item.id]?.row]}>
							{#if pictureFirst}
								<div class={['alternating__frame', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
									<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
								</div>
							{/if}
							{#if tells(item) || hasDetails(item) || acts(item) || so_editing}
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
									{#if has(item.title) || so_editing}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
									{#if !carded}{@render visit(item)}{/if}
								</div>
							{/if}
							{#if has(item.image) && !pictureFirst}
								<div class={['alternating__frame', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
									<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
								</div>
							{/if}
							{#if carded}
								<div class={['alternating__card', 'so-surface', so_o?.rowCard, so_oi?.[item.id]?.rowCard]}>
									{@render visit(item)}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.alternating {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.alternating:where(.alternating--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.alternating__inner {
		container: services / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.alternating__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse) .alternating__eyebrow {
		color: var(--so-color-accent);
	}
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.alternating__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse) .alternating__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Rows' split: how many of twelve columns each row's copy takes beside its picture, from tablet up. The copy
	   keeps its share whichever side the picture takes, so the rows' text lines up down the page by turns. */
	.alternating__rows {
		--alternating-split: 5;
		--alternating-overlap-scale: 1;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.alternating__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.alternating__frame {
		order: -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:where(.alternating__frame) :global(.alternating__picture) {
		display: block;
		min-height: 100%;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
	}
	:where(.alternating--shape-portrait) :global(.alternating__picture) {
		aspect-ratio: 4 / 5;
	}
	:where(.alternating--shape-square) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}
	@container services (width >= 42rem) {
		.alternating__row:where(:not(.alternating__row--carded)) {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.alternating__row:not(.alternating__row--carded)) .alternating__copy {
			flex: var(--alternating-split) 1 0;
			min-width: 0;
		}
		:where(.alternating__row:not(.alternating__row--carded)) .alternating__frame {
			order: 0;
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
			width: auto;
		}
		:where(.alternating__row--text) .alternating__copy {
			flex: 0 1 40rem;
		}
	}

	/* A row with the visit card. Stacked, the words lead, then the picture with the card crossing its foot. From desktop
	   the words and the card share the copy's side of the site's grid, and the card takes one column more, onto the
	   picture, standing out into the margin by its own inset when it is at the page's start. */
	:where(.alternating__row--carded) .alternating__frame {
		order: 0;
	}
	.alternating__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		margin-block-start: calc(-1 * var(--so-space-lg) - var(--so-space-2xl) * var(--alternating-overlap-scale));
		margin-inline: var(--so-space-md);
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}
	@container services (width >= 58rem) {
		.alternating__row:where(.alternating__row--carded) {
			--alternating-columns: max(3, var(--so-grid-columns));
			--alternating-span: round(max(1, min(var(--alternating-columns) - 2, var(--alternating-columns) * var(--alternating-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--alternating-columns), minmax(0, 1fr));
			grid-template-rows: 1fr auto;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-lg);
		}
		.alternating__copy:where(.alternating__row--carded .alternating__copy) {
			grid-row: 1;
			grid-column: 1 / span var(--alternating-span);
			align-self: end;
			padding-block-start: var(--so-space-lg);
			padding-inline-end: var(--so-space-lg);
		}
		:where(.alternating__row--carded) .alternating__frame {
			grid-row: 1 / span 2;
			grid-column: calc(var(--alternating-span) + 1) / -1;
			align-self: stretch;
			margin-block-end: var(--so-space-lg);
		}
		.alternating__card {
			grid-row: 2;
			grid-column: 1 / span var(--alternating-span);
			/* Express one extra track against the width of the copy, so the slider works between whole tracks too. */
			--cross: calc(-1 * (100% + var(--so-grid-gutter)) * var(--alternating-overlap-scale) / var(--alternating-span));
			margin-block: 0;
			margin-inline: calc(-1 * min(var(--so-container-gutter), var(--so-space-card-inset, var(--so-space-lg)))) var(--cross);
		}
		.alternating__copy:where(.alternating__row--carded.alternating__row--side-start .alternating__copy) {
			grid-column: calc(var(--alternating-columns) - var(--alternating-span) + 1) / -1;
			padding-inline: var(--so-space-lg) 0;
		}
		:where(.alternating__row--carded.alternating__row--side-start) .alternating__frame {
			grid-column: 1 / calc(var(--alternating-columns) - var(--alternating-span) + 1);
		}
		.alternating__card:where(.alternating__row--side-start .alternating__card) {
			grid-column: calc(var(--alternating-columns) - var(--alternating-span) + 1) / -1;
			margin-inline: var(--cross) 0;
		}
	}

	/* With no picture the card stands beside the words, on the page's other side. */
	.alternating__card:where(.alternating__row--text .alternating__card) {
		margin: 0;
	}
	@container services (width >= 42rem) {
		.alternating__row:where(.alternating__row--text.alternating__row--carded) {
			display: grid;
			grid-template-columns: min(calc((100% - var(--so-space-2xl)) * (var(--alternating-split) + 2) / 12), 100% - 18rem - var(--so-space-2xl)) minmax(0, 1fr);
			grid-template-rows: auto;
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		:is(.alternating__copy, .alternating__card):where(.alternating__row--text.alternating__row--carded *) {
			grid-row: 1;
			grid-column: 1;
			align-self: center;
			padding-inline: 0;
		}
		.alternating__card:where(.alternating__row--text.alternating__row--carded .alternating__card) {
			grid-column: 2;
			padding: var(--so-space-card-inset, var(--so-space-lg));
		}
	}

	/* The copy: what it is, then the practical details under a hairline, then the one action. */
	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
	}
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: var(--so-color-accent);
	}
	.alternating__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.alternating__text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse) .alternating__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.alternating__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		align-self: stretch;
		max-width: 27em;
		margin-block: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.alternating__details:where(.alternating__card .alternating__details) {
		max-width: none;
		margin: 0;
		padding: 0;
		border: 0;
	}
	/* Who it suits, the same everywhere Solway lists services: a small label in the brand colour over the words at
	   reading size, as weighty as the description above it, since it is what tells one service from the next. */
	.alternating__suits-label {
		display: block;
		color: var(--so-color-brand);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.alternating--tone-inverse) .alternating__suits-label {
		color: var(--so-color-accent);
	}
	.alternating__suits-label:where(.alternating__card *) {
		color: var(--so-color-brand);
	}
	.alternating__facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse .alternating__copy) .alternating__facts {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.alternating__facts:where(.alternating__card *) {
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-text);
	}
	/* Each a line icon in the brand colour, level with its first line. */
	.alternating__fact {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__fact-label {
		min-width: 0;
	}
	:where(.alternating__fact) :global(.alternating__fact-icon) {
		flex: none;
		width: 1.25em;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse .alternating__copy .alternating__fact) :global(.alternating__fact-icon) {
		color: var(--so-color-accent);
	}
	/* A fingertip tall, the arrow still on the label's line. */
	:where(.alternating__copy) :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-inline-size: min(100%, 44px);
		max-inline-size: 100%;
		margin-block: 0;
	}
	:where(.alternating__card) :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-inline-size: min(100%, 44px);
		max-inline-size: 100%;
		margin-block-end: calc(-1 * var(--so-space-xs));
	}
	.alternating:where(.alternating--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.alternating--tone-opening) :is(.alternating__eyebrow, .alternating__row-eyebrow),
	:where(.alternating--tone-opening .alternating__copy) .alternating__suits-label,
	:where(.alternating--tone-opening .alternating__copy) :global(.alternating__fact-icon) {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.alternating--tone-opening) :is(.alternating__lead, .alternating__text),
	:where(.alternating--tone-opening .alternating__copy) .alternating__facts {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.alternating__details:where(:first-child) {
		margin-block-start: 0;
		border: 0;
		padding-block-start: 0;
	}
	.alternating__details:where(:last-child) {
		margin-block-end: 0;
	}
</style>
