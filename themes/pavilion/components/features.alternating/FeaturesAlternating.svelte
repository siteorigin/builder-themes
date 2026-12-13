<script>
	/**
	 * Alternating rows: an eyebrow, a heading and supporting copy, then rows separated by a hairline, each a short
	 * label, a title, text and an optional link beside a picture, the picture on whichever side the row says. The
	 * shape of the pictures (landscape, square or wide) is the section's. A phone stacks each row with its picture
	 * after the text. A row with no picture is a ruled row from 768px: its label and title in the narrower first column,
	 * its text and link in the wider second; only the editor's Edit view keeps a quiet frame in the picture's place, for a
	 * picture to be dropped on.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A week at the hall',
		headingLevel = 'h2',
		lead = 'There’s always room at the table. Stop in for lunch, a repair or a morning in the garden.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * Each row's title sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	// Count only published cells when sharing the last row. In Edit, empty items stay available to fill.
	const visible = (item) => !!so_editing || has(item.eyebrow) || has(item.title) || has(item.text) || has(item.image) || (has(item.linkLabel) && has(item.link));
	const cards = $derived((items ?? []).filter(visible));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** Whether a row shows a picture (or, in Edit, the frame one is dropped on). */
	const pictured = (item) => has(item.image) || !!so_editing;
	/** No row has a picture: the list is ruled rows throughout, one space between them. */
	const textOnly = $derived(cards.length > 0 && !cards.some(pictured));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || cards.length || so_editing}
<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if cards.length > 0}
			<ul role="list" class={['alternating__rows', textOnly && 'alternating__rows--text', so_o?.rows]}>
				{#each items as item (item.id)}
					{#if visible(item)}
						{@const pictureFirst = item.side === 'start'}
						{@const withPicture = pictured(item)}
						<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, !withPicture && 'alternating__row--text', so_o?.row, so_oi?.[item.id]?.row]}>
							{#if withPicture && pictureFirst}
								<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
							{/if}
							{#if so_editing || has(item.eyebrow) || has(item.title) || has(item.text) || (has(item.linkLabel) && has(item.link))}
								<div class={['alternating__copy', !has(item.eyebrow) && !has(item.title) && 'alternating__copy--body', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{@render prose(item.eyebrow)}</p>{/if}
									{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
									{#if has(item.linkLabel) && has(item.link)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['alternating__link', so_o?.rowLink, so_oi?.[item.id]?.rowLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if withPicture && !pictureFirst}
								<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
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
	.alternating {
		align-content: center;
		--alternating-rule: var(--so-color-border);
		--alternating-label: var(--so-surface-ink, var(--so-color-brand));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.alternating:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--alternating-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--alternating-label: var(--so-color-accent);
	}

	.alternating__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44em;
	}
	.alternating__eyebrow,
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--alternating-label);
	}
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.alternating__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.alternating--tone-inverse) .alternating__lead {
		color: var(--so-color-on-inverse);
	}

	/* The rows: one hairline above each, so they read as a ruled list rather than a stack of cards. */
	/* The Rows' split: how many of twelve columns each row's copy takes beside its picture. */
	.alternating__rows {
		--alternating-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.alternating__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--alternating-rule);
	}
	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.alternating__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
		max-width: 20em;
	}
	.alternating__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:where(.alternating--tone-inverse) .alternating__text {
		color: var(--so-color-on-inverse);
	}
	:where(.alternating__copy) :global(.alternating__link) {
		min-height: 44px;
		padding-block: var(--so-space-xs);
		margin-block-end: calc(-1 * var(--so-space-xs));
	}

	/* The picture follows the text on a phone, whichever side its row names. */
	:where(.alternating__row) :global(.alternating__picture) {
		order: 1;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
		border: 1px solid var(--alternating-rule);
	}
	:where(.alternating--shape-square .alternating__row) :global(.alternating__picture) {
		aspect-ratio: 1 / 1;
	}
	:where(.alternating--shape-wide .alternating__row) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}
	/* No picture chosen, in the editor's Edit view only: a quiet frame in the section's own tones. */
	:where(.alternating__row) :global(.alternating__picture:where(.so-img--placeholder)) {
		min-height: 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-muted .alternating__row) :global(.alternating__picture:where(.so-img--placeholder)) {
		background: var(--so-color-surface);
	}
	:where(.alternating--tone-inverse .alternating__row) :global(.alternating__picture:where(.so-img--placeholder)) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}

	/* From 768px the row is the copy beside its picture, sharing what the gap leaves; side picks the order. */
	@media (min-width: 768px) {
		.alternating__rows {
			gap: var(--so-space-2xl);
		}
		.alternating__row {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
			padding-block-start: var(--so-space-2xl);
		}
		.alternating__copy {
			flex: var(--alternating-split) 1 0;
		}
		:where(.alternating__row) :global(.alternating__picture) {
			order: 0;
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
		}

		/*
		 * A row with no picture is a ruled row: the label and title in the first column, the text and link in the
		 * second, wider one, taking the Rows' split (the narrower share, so the title column never outgrows the
		 * text). The title and the text each span into the next row, so neither column pushes the other's last line
		 * down: the link follows the text, the title follows its label.
		 */
		:where(.alternating__row--text) .alternating__copy {
			flex: 1 1 auto;
			display: grid;
			grid-template-columns:
				calc((100% - var(--so-space-2xl)) * min(var(--alternating-split), 12 - var(--alternating-split)) / 12)
				minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			align-items: start;
			justify-items: start;
			column-gap: var(--so-space-2xl);
			row-gap: var(--so-space-sm);
		}
		:where(.alternating__row--text) .alternating__row-eyebrow {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.alternating__row--text) .alternating__title {
			grid-column: 1;
			grid-row: 2 / span 2;
		}
		/* No label: the title starts the row. */
		:where(.alternating__row--text) .alternating__title:where(:first-child) {
			grid-row: 1 / span 3;
		}
		:where(.alternating__row--text) .alternating__text {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.alternating__row--text .alternating__copy) :global(.alternating__link) {
			grid-column: 2;
			grid-row: 3;
		}
		/* No text: the link starts the second column. */
		:where(.alternating__row--text .alternating__copy) :global(.alternating__link:where(.alternating__title + *)) {
			grid-row: 1 / span 3;
		}
		/* A cleared title leaves no empty column beside the words. */
		:where(.alternating__row--text) .alternating__copy:where(.alternating__copy--body) {
			display: flex;
		}
		:where(.alternating__row) :global(.alternating__picture:where(:only-child)) {
			max-width: var(--so-container-reading);
		}
		/* Ruled rows throughout: one space above and below each hairline, as on a phone. */
		.alternating__rows:where(.alternating__rows--text) {
			gap: var(--so-space-xl);
		}
		:where(.alternating__rows--text) .alternating__row {
			padding-block-start: var(--so-space-xl);
		}
	}

	/* Beside a large picture a title steps up, and its text reads at the body size. */
	@media (min-width: 1024px) {
		:where(.alternating__row:not(.alternating__row--text)) .alternating__title {
			font-size: calc(1.3 * var(--so-text-h3-size));
			line-height: 1.15;
		}
	}
</style>
