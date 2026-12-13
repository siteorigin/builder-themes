<script>
	/**
	 * Edition preview: a newsletter shows itself before it asks for an address. Three layouts.
	 *
	 * Open (the default) sets the edition as a page of the site: it hangs from one ink rule across the section, its folio
	 * (the kicker, then the issue number in ink and the date, in small tabular figures) stands in the site grid's start rail, and the
	 * headline, deck and excerpt run from the column seam at the reading measure, where every headed band below starts
	 * its text. Narrower, the folio is one line over the page.
	 *
	 * Sheet is the specimen: a paper-white page framed by a 1px rule on the section's ground, the folio as a masthead line
	 * across its top, for a sample shown on its own (a Subscribe page).
	 *
	 * Opening is a page's first screen: the promise set very large on a field of cover ink, and the edition itself, a white
	 * letter, lying on the same field at the end. The letter is as long as it is, so on a wide page the
	 * promise's illustration lies under it, off the page's edge and half under the letter; with no illustration the
	 * promise stays in view while the letter is read past it. Narrower, the promise comes first and the letter under it.
	 *
	 * Either way the excerpt ends on a whole sentence at full contrast rather than fading out, and every part is
	 * optional, so a short specimen (a headline and a deck) is as complete.
	 *
	 * The date is shown as written: this is a label for an edition, not a calendar value.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Sample edition',
		issue = 'No. 14',
		date = '4 December 2026',
		heading = 'How to read a lease in ten minutes',
		headingLevel = 'h2',
		lead = 'Five clauses carry most of the risk. Find them first, read them twice, and leave the rest for the weekend.',
		body = [],
		actionLabel = '',
		actionLink = null,
		note = '',
		promiseKicker = '',
		promise = '',
		promiseLead = '',
		promiseLabel = '',
		promiseLink = null,
		promiseNote = '',
		promiseImage = { assetId: null, alt: '' },
		variant_ink = 'first',
		variant_tone = 'default',
		variant_layout = 'open',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const opening = $derived(variant_layout === 'opening');
	const promised = $derived(opening && (has(promise) || has(promiseLead) || has(promiseLabel)));
	const illustrated = $derived(promised && has(promiseImage));
	const masthead = $derived(has(eyebrow) || has(issue) || has(date));
</script>

<section class={['edition', 'so-section', `edition--tone-${variant_tone}`, `edition--layout-${variant_layout}`, opening && `edition--ink-${variant_ink} edition--spacing-none`, opening && String(promise ?? '').length > 48 && 'edition--long', illustrated && 'edition--illustrated', so_o?.root, className]} id={so_id}>
	<div class={['edition__inner', so_o?.container]}>
		{#if promised}
			<header class={['edition__promise', so_o?.promise]}>
				{#if has(promiseKicker)}<p data-so-text={so_text?.('promiseKicker')} class="edition__promise-kicker">{promiseKicker}</p>{/if}
				{#if has(promise)}<h1 data-so-text={so_text?.('promise')} class={['edition__promise-heading', so_o?.promiseHeading]}>{promise}</h1>{/if}
				{#if has(promiseLead)}<p data-so-text={so_text?.('promiseLead')} class={['edition__promise-lead', so_o?.promiseLead]}>{promiseLead}</p>{/if}
				{#if has(promiseLabel)}
					<SoLink data-so-text={so_text?.('promiseLabel')} link={promiseLink} appearance="primary" class={['edition__promise-action', so_o?.promiseAction]}>{promiseLabel}</SoLink>
				{/if}
				{#if has(promiseNote)}<p data-so-text={so_text?.('promiseNote')} class="edition__promise-note">{promiseNote}</p>{/if}
			</header>
			{#if has(promiseImage)}<SoImage image={promiseImage} eager={so_eager} sizes="(min-width: 64rem) 58vw, 100vw" class={['edition__promise-image', so_o?.promiseImage]} />{/if}
		{/if}
		<div class={['edition__letter', opening && so_o?.letterColumn]}>
			<article class={['edition__sheet', variant_layout !== 'open' && 'so-surface', so_o?.sheet]}>
				{#if masthead}
					<header class={['edition__masthead', so_o?.masthead]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="edition__eyebrow">{eyebrow}</p>{/if}
						{#if has(issue) || has(date)}
							<p class="edition__issue">
								{#if has(issue)}<span data-so-text={so_text?.('issue')} class="edition__number">{issue}</span>{/if}
								{#if has(date)}<span data-so-text={so_text?.('date')} class="edition__date">{date}</span>{/if}
							</p>
						{/if}
					</header>
				{/if}
				{#if has(heading) || has(lead) || has(body) || has(actionLabel) || has(note)}
				<div class={['edition__copy', so_o?.sheetCopy]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['edition__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['edition__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if has(body)}
						<div class="edition__excerpt">
							<SoRichText data-so-text={so_text?.('body')} value={body} class={['edition__body', so_o?.body]} />
						</div>
					{/if}
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['edition__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['edition__note', so_o?.note]}>{note}</p>{/if}
				</div>
				{/if}
			</article>
		</div>
	</div>
</section>

<style>
	/*
	 * The section is the container the edition answers to. Its tone paints the ground and the kicker's colour; an open
	 * edition takes the ground's ink, a sheet is always paper white with the page's ink, whatever the ground.
	 */
	.edition {
		align-content: center;
		container: edition / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.edition--tone-default) {
		--edition-ink: var(--so-color-text);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--edition-kicker: var(--so-color-brand);
		--edition-muted: var(--so-color-muted);
	}
	:where(.edition--tone-muted) {
		--edition-ink: var(--so-color-text);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--edition-kicker: var(--so-color-brand);
		--edition-muted: var(--so-color-muted);
	}
	:where(.edition--tone-inverse) {
		--edition-ink: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--edition-kicker: var(--so-color-accent);
		--edition-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}

	.edition__inner {
		--edition-promise-split: 7;
		--edition-picture-split: 8;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.edition__letter {
		min-width: 0;
	}
	.edition__sheet {
		--edition-folio-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		row-gap: var(--so-space-md);
	}
	/* The page's words, one run with the folio above them until the open page sets the two side by side. */
	.edition__copy {
		display: contents;
	}
	.edition__sheet > *,
	.edition__copy > * {
		min-width: 0;
		max-width: 100%;
	}

	/* Open: the page hangs from one ink rule across the section. */
	.edition__sheet:where(.edition--layout-open .edition__sheet) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}

	/* Sheet: one framed page at the reading measure, paper white on any ground. */
	.edition__sheet:where(.edition--layout-sheet .edition__sheet) {
		max-width: 46rem;
		margin-inline: auto;
		padding: var(--so-space-lg) var(--so-space-md);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--edition-kicker: var(--so-color-brand);
		--edition-muted: var(--so-color-muted);
		--edition-ink: var(--so-color-text);
	}

	/*
	 * Opening: a field of cover ink under the masthead. The section's tone is set aside for the ink; the letter keeps the
	 * page's own paper and ink, and is flat and square, with no edge but its colour.
	 */
	.edition:where(.edition--ink-first) {
		--edition-field: var(--so-color-cover, var(--so-color-brand));
		--edition-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.edition:where(.edition--ink-second) {
		--edition-field: var(--so-color-cover-2, var(--so-color-inverse));
		--edition-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.edition:where(.edition--ink-third) {
		--edition-field: var(--so-color-cover-3, var(--so-color-accent));
		--edition-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.edition:where(.edition--layout-opening) {
		align-content: start;
		padding-block: var(--so-space-lg) var(--so-space-section);
		background-color: var(--edition-field);
		color: var(--edition-on-field);
		--so-surface-ink: var(--edition-on-field);
		--so-surface-ink-text: var(--edition-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--edition-on-field) 86%, var(--edition-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.edition__inner:where(.edition--layout-opening .edition__inner) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
	}
	.edition__promise {
		display: grid;
		justify-items: start;
		align-content: start;
		min-width: 0;
	}
	.edition__promise-kicker {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.edition__promise-heading {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.12);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
		text-wrap: balance;
	}
	.edition__promise-lead {
		max-width: 26em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.edition__promise) :global(.edition__promise-action) {
		margin-block-start: var(--so-space-lg);
	}
	.edition__promise-note {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* The promise's illustration, drawn for the field it lies on, so it has no frame and runs off the page's edge. */
	:where(.edition__inner) :global(.edition__promise-image) {
		inline-size: calc(100% + 2 * var(--so-container-gutter));
		max-inline-size: none;
		margin-block-start: calc(var(--so-space-md) - var(--so-space-xl));
		margin-inline: calc(-1 * var(--so-container-gutter));
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.edition__sheet:where(.edition--layout-opening .edition__sheet) {
		align-content: start;
		padding: var(--so-space-md) var(--so-space-md) var(--so-space-xl);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--edition-kicker: var(--so-color-brand);
		--edition-muted: var(--so-color-muted);
		--edition-ink: var(--so-color-text);
	}

	/* The folio: the kicker, then the issue and its date. In a sheet it is ruled off from the page below. */
	.edition__masthead {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		width: 100%;
	}
	.edition__masthead:where(:is(.edition--layout-sheet, .edition--layout-opening) .edition__masthead) {
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid var(--so-color-text);
	}
	.edition__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--edition-kicker);
	}
	.edition__issue {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--edition-muted);
	}
	.edition__number {
		color: var(--edition-ink);
	}

	.edition__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
	}
	.edition__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The excerpt, at the reading measure: about sixty-five characters a line. */
	.edition__excerpt {
		width: 100%;
		max-width: 32em;
	}
	/* The text is SoRichText's element, so it is reached through :global() from the excerpt that holds it. */
	:where(.edition__excerpt) :global(.edition__body) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.edition__sheet) :global(.edition__action) {
		margin-block-start: var(--so-space-xs);
	}
	.edition__note {
		max-width: 36em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--edition-muted);
	}

	@container edition (min-width: 40rem) {
		.edition__sheet:where(.edition--layout-sheet .edition__sheet) {
			padding: var(--so-space-xl);
			row-gap: var(--so-space-lg);
		}
	}

	/* Opening, on a wide page: the promise on seven columns, held in view; the letter on five, starting under the masthead. */
	@container edition (min-width: 56rem) {
		.edition__inner:where(.edition--layout-opening .edition__inner) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--edition-promise-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: start;
		}
		.edition__promise {
			position: sticky;
			inset-block-start: var(--so-space-lg);
			padding-block-start: var(--so-space-md);
		}
		/*
		 * With a picture the promise runs across the whole field, the picture lies under it on seven columns at its own
		 * shape (nothing cut off), and the letter is a page laid beside it, under the promise's line and its action.
		 */
		.edition__promise:where(.edition--illustrated .edition__promise) {
			display: contents;
		}
		.edition__inner:where(.edition--illustrated .edition__inner) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--edition-picture-split) / 13) minmax(0, 1fr);
			grid-template-rows: auto auto auto auto auto 1fr;
			column-gap: var(--so-space-xl);
			row-gap: 0;
		}
		:where(.edition--illustrated .edition__promise) > :is(.edition__promise-kicker, .edition__promise-heading) {
			grid-column: 1 / -1;
		}
		:where(.edition--illustrated .edition__promise) > :is(.edition__promise-lead, .edition__promise-note) {
			grid-column: 2;
		}
		:where(.edition--illustrated .edition__promise) > :global(.edition__promise-action) {
			grid-column: 2;
			justify-self: start;
		}
		:where(.edition__inner) :global(.edition__promise-image) {
			grid-column: 1;
			grid-row: 3 / span 4;
			inline-size: calc(100% - var(--so-space-lg));
			margin-inline: calc(-1 * var(--so-space-lg)) 0;
			margin-block-start: var(--so-space-sm);
			/* As tall as the first screen has room for under the promise, so what is in the picture is seen at once. */
			max-block-size: max(24rem, 60svh);
			object-fit: contain;
			object-position: 0 0;
		}
		/* A short promise fills its columns, three or four lines of it; a longer one keeps the display size. */
		.edition__promise-heading:where(.edition--layout-opening:not(.edition--long) .edition__promise-heading) {
			font-size: min(calc(var(--so-text-display-size) * 1.5), 6.6cqi);
			line-height: 0.98;
		}
		:where(.edition--layout-opening) .edition__letter {
			grid-column: 2;
			align-self: start;
		}
		.edition__sheet:where(.edition--layout-opening .edition__sheet) {
			position: relative;
			padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-2xl);
			min-block-size: 100svh;
		}
		.edition__promise-heading:where(.edition--illustrated .edition__promise-heading) {
			font-size: min(calc(var(--so-text-display-size) * 2.2), 10.2cqi);
			line-height: 0.92;
		}
		/* In a window no taller than a laptop's the promise leaves the picture under it room on the first screen. */
		@media (max-height: 56rem) {
			.edition__promise-heading:where(.edition--illustrated .edition__promise-heading) {
				font-size: min(calc(var(--so-text-display-size) * 1.7), 10.2cqi);
			}
		}
		.edition__sheet:where(.edition--illustrated .edition__sheet) {
			margin-block-start: var(--so-space-lg);
			padding: var(--so-space-md);
			row-gap: var(--so-space-sm);
			min-block-size: 0;
		}
	}

	/*
	 * Open, from a section 56 rem wide: the site's columns and gutter, the folio stacked in the start rail (a quarter of
	 * the columns to begin with) and the page from the next column line, its headline level with the kicker. The page's
	 * parts are spaced by their own margins.
	 */
	@container edition (min-width: 56rem) {
		.edition__sheet:where(.edition--layout-open .edition__sheet) {
			--edition-columns: max(2, var(--so-grid-columns));
			--edition-rail: round(max(1, min(var(--edition-columns) - 1, var(--edition-columns) * var(--edition-folio-split) / 12)), 1);
			grid-template-columns: repeat(var(--edition-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			align-items: start;
		}
		:where(.edition--layout-open) .edition__masthead {
			grid-column: 1 / span var(--edition-rail);
			flex-direction: column;
			align-items: flex-start;
			justify-content: flex-start;
		}
		:where(.edition--layout-open) .edition__issue {
			flex-direction: column;
			row-gap: var(--so-space-2xs);
		}
		:where(.edition--layout-open) .edition__copy {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-column: calc(var(--edition-rail) + 1) / -1;
			justify-items: start;
			row-gap: inherit;
		}
		:where(.edition--layout-open) :is(.edition__heading, .edition__lead, .edition__excerpt, .edition__note) {
			margin-block-start: var(--so-space-md);
		}
		:where(.edition--layout-open) .edition__excerpt {
			margin-block-start: var(--so-space-lg);
		}
		:where(.edition--layout-open .edition__copy) > :global(.edition__action) {
			margin-block-start: var(--so-space-lg);
		}
		/* With no folio (no kicker, number or date) there is no rail to keep: the page starts on the section's own edge,
		   as a band with no heading does. */
		:where(.edition--layout-open .edition__sheet:not(:has(> .edition__masthead))) > .edition__copy {
			grid-column: 1 / -1;
		}
		/* The page's first part sits level with the kicker. */
		:where(.edition--layout-open) :is(.edition__heading, .edition__lead, .edition__excerpt, .edition__note):where(:first-child) {
			margin-block-start: 0;
		}
	}

	/* With no picture the promise is larger in its own columns and the letter is as long as its words. */
	@container edition (min-width: 56rem) {
		.edition__sheet:where(.edition--layout-opening:not(.edition--illustrated) .edition__sheet) {
			min-block-size: 0;
			padding-block-end: var(--so-space-xl);
		}
		.edition__promise-heading:where(.edition--layout-opening:not(.edition--long, .edition--illustrated) .edition__promise-heading) {
			font-size: min(calc(var(--so-text-display-size) * 1.7), 7.6cqi);
		}
	}
</style>
