<script>
	/**
	 * Alternating rows: a service paired with a human photograph, the sides taking turns down the page. Each row is the
	 * name and what the service is, the practical details (who it suits, how long, what format) and one action. A row
	 * without a picture keeps its copy in a reading column of its own, so no empty half is left behind. A row with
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
		has(item?.format) || has(item?.image) || (has(item?.linkLabel) && has(item?.link));
	/** The rows a visitor sees; in the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || usable(item)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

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
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const pictureFirst = item.side === 'start' && has(item.image)}
						<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, !has(item.image) && 'alternating__row--text', so_o?.row, so_oi?.[item.id]?.row]}>
							{#if pictureFirst}<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />{/if}
							<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
								{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
								{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
								{#if has(item.suits) || has(item.duration) || has(item.format)}
									<div class="alternating__details">
										{#if has(item.suits)}
											<p class="alternating__suits"><span class="alternating__suits-label">{suitsLabel}</span> <span data-so-text={so_text?.('items.suits', item.id)}>{@render prose(item.suits)}</span></p>
										{/if}
										{#if has(item.duration) || has(item.format)}
											<ul class="alternating__facts">
												{#if has(item.duration)}<li class="alternating__fact"><SoIcon name="clock" class="alternating__fact-icon" /><span data-so-text={so_text?.('items.duration', item.id)} class="alternating__fact-label">{@render prose(item.duration)}</span></li>{/if}
												{#if has(item.format)}<li class="alternating__fact"><SoIcon name="layers" class="alternating__fact-icon" /><span data-so-text={so_text?.('items.format', item.id)} class="alternating__fact-label">{@render prose(item.format)}</span></li>{/if}
											</ul>
										{/if}
									</div>
								{/if}
								{#if has(item.linkLabel)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
								{/if}
							</div>
							{#if has(item.image) && !pictureFirst}<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />{/if}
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
		max-width: 34em;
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.alternating__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	:where(.alternating__row) :global(.alternating__picture) {
		order: -1;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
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
	@media (min-width: 768px) {
		.alternating__rows {
			gap: var(--so-space-3xl);
		}
		.alternating__row {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.alternating__row) .alternating__copy {
			flex: var(--alternating-split) 1 0;
			min-width: 0;
		}
		:where(.alternating__row) :global(.alternating__picture) {
			order: 0;
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
			width: auto;
		}
		:where(.alternating__row--text) .alternating__copy {
			flex: 0 1 40rem;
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
		max-width: 30em;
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
		max-width: 30em;
		margin-block: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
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
	.alternating__facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse) .alternating__facts {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* Each icon on Solway's small accent-washed tile, as the service guide's panels and the facts panel set them: a
	   1.85em tile with the glyph on its middle, the words beside it level with that middle. */
	.alternating__fact {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__fact-label {
		padding-block-start: max(0px, calc((1.85em - 1lh) / 2));
	}
	:where(.alternating__fact) :global(.alternating__fact-icon) {
		flex: none;
		box-sizing: content-box;
		width: 1.05em;
		height: 1.05em;
		padding: calc((1.85em - 1.05em) / 2);
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--so-color-brand-strong) 12%, transparent);
		color: var(--so-color-brand-strong);
	}
	/* On a dark ground the tile takes the section's light ink, as the service guide's list does there. */
	:where(.alternating--tone-inverse .alternating__fact) :global(.alternating__fact-icon) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		box-shadow: none;
		color: var(--so-color-on-inverse);
	}
	/* A fingertip tall, the arrow still on the label's line. */
	:where(.alternating__copy) :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block: calc(var(--so-space-md) * -1) 0;
	}
</style>
