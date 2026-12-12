<script>
	/**
	 * Numbered rows: a section of rows, each a short essay with an optional 3:2 picture on one side.
	 *
	 * The strong move: each row hangs from a strong rule and opens with its number, kicker, a sans title and serif text,
	 * with the picture on the row's side (its own `side`, alternated by the author) at the share the Rows' split sets;
	 * a row with no picture simply keeps its text column, so nothing is stranded. Stacked, the picture follows the text.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Three ways to read',
		heading = 'Pick the one that suits your week',
		headingLevel = 'h2',
		lead = 'The magazine comes out in print four times a year. Everything in it, and a little more, is also online.',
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
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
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
					{@const pictured = has(item.image)}
					<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, !pictured && 'alternating__row--bare', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if pictureFirst && pictured}
							<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						{/if}
						<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
							{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
							{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
							{#if has(item.linkLabel)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
							{/if}
						</div>
						{#if !pictureFirst && pictured}
							<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.alternating--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--alternating-rule: var(--so-color-border);
		--alternating-muted: var(--so-color-muted);
		--alternating-kicker: var(--so-color-brand);
	}
	:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--alternating-rule: var(--so-color-border);
		--alternating-muted: var(--so-color-muted);
		--alternating-kicker: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--alternating-rule: color-mix(in srgb, currentColor 30%, transparent);
		--alternating-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--alternating-kicker: var(--so-color-accent);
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
	.alternating__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.alternating__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--alternating-kicker);
	}
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.alternating__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * The Rows' split: how many of twelve columns each row's copy takes beside its picture. Stacked below tablet; from
	 * there, each takes its share of what the gap leaves.
	 */
	.alternating__rows {
		--alternating-split: 5;
		counter-reset: alternating;
		display: grid;
	}
	.alternating__row {
		counter-increment: alternating;
		display: grid;
		row-gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block-start: 1px solid currentColor;
	}
	.alternating__copy {
		display: grid;
		justify-items: start;
		align-content: start;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__copy::before {
		content: counter(alternating, decimal-leading-zero);
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
		color: var(--alternating-muted);
	}
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--alternating-kicker);
	}
	.alternating__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		max-width: 22em;
		text-transform: var(--so-text-h2-transform);
	}
	.alternating__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 30em;
	}

	/* A text link keeps a 44px target. */
	:where(.alternating__copy) :global(.alternating__link:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	:where(.alternating__row) :global(.alternating__picture) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.alternating--shape-square) :global(.alternating__picture) {
		aspect-ratio: 1 / 1;
	}
	:where(.alternating--shape-wide) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}

	@media (min-width: 768px) {
		.alternating__row {
			display: flex;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.alternating__row) > .alternating__copy {
			flex: var(--alternating-split) 1 0;
		}
		:where(.alternating__row) > :global(.alternating__picture) {
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
		}
		/* No picture: the text keeps a reading measure at the start, so no column is left stranded. */
		:where(.alternating__row--bare) > .alternating__copy {
			flex: 0 1 40em;
		}
	}
</style>
