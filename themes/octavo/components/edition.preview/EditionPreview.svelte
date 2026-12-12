<script>
	/**
	 * Edition preview: a newsletter shows itself before it asks for an address. Two layouts.
	 *
	 * Open (the default) sets the edition as a page of the site: it hangs from one ink rule across the section, its folio
	 * (the kicker, then the issue number in ink and the date, in small tabular figures) stands in the site grid's start rail, and the
	 * headline, deck and excerpt run from the column seam at the reading measure, where every headed band below starts
	 * its text. Narrower, the folio is one line over the page.
	 *
	 * Sheet is the specimen: a paper-white page framed by a 1px rule on the section's ground, the folio as a masthead line
	 * across its top, for a sample shown on its own (a Subscribe page).
	 *
	 * Either way the excerpt ends on a whole sentence at full contrast rather than fading out, and every part is
	 * optional, so a short specimen (a headline and a deck) is as complete.
	 *
	 * The date is shown as written: this is a label for an edition, not a calendar value.
	 */
	import { has } from '../runtime/util.js';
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
		variant_tone = 'default',
		variant_layout = 'open',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const masthead = $derived(has(eyebrow) || has(issue) || has(date));
</script>

<section class={['edition', 'so-section', `edition--tone-${variant_tone}`, `edition--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	<div class="edition__inner">
		<article class={['edition__sheet', variant_layout === 'sheet' && 'so-surface', so_o?.sheet]}>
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
		</article>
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
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.edition__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		row-gap: var(--so-space-md);
	}
	.edition__sheet > * {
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
	.edition__masthead:where(.edition--layout-sheet .edition__masthead) {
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

	/*
	 * Open, from a section 56 rem wide: the site's columns and gutter, the folio stacked in the start rail (a quarter of
	 * the columns) and the page from the next column line, its headline level with the kicker. The folio spans the
	 * page's rows; the page's parts are spaced by their own margins, so rows a short specimen leaves empty take no room.
	 */
	@container edition (min-width: 56rem) {
		.edition__sheet:where(.edition--layout-open .edition__sheet) {
			--edition-columns: max(2, var(--so-grid-columns));
			--edition-rail: round(max(1, var(--edition-columns) / 4), 1);
			grid-template-columns: repeat(var(--edition-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			align-items: start;
		}
		:where(.edition--layout-open) .edition__masthead {
			grid-column: 1 / span var(--edition-rail);
			grid-row: 1 / span 5;
			flex-direction: column;
			align-items: flex-start;
			justify-content: flex-start;
		}
		:where(.edition--layout-open) .edition__issue {
			flex-direction: column;
			row-gap: var(--so-space-2xs);
		}
		:where(.edition--layout-open) :is(.edition__heading, .edition__lead, .edition__excerpt, .edition__note) {
			grid-column: calc(var(--edition-rail) + 1) / -1;
			margin-block-start: var(--so-space-md);
		}
		:where(.edition--layout-open) .edition__excerpt {
			margin-block-start: var(--so-space-lg);
		}
		:where(.edition--layout-open .edition__sheet) > :global(.edition__action) {
			grid-column: calc(var(--edition-rail) + 1) / -1;
			margin-block-start: var(--so-space-lg);
		}
		/* With no folio (no kicker, number or date) there is no rail to keep: the page starts on the section's own edge,
		   as a band with no heading does. */
		:where(.edition--layout-open .edition__sheet:not(:has(> .edition__masthead))) > :is(.edition__heading, .edition__lead, .edition__excerpt, .edition__note),
		:where(.edition--layout-open .edition__sheet:not(:has(> .edition__masthead))) > :global(.edition__action) {
			grid-column: 1 / -1;
		}
		/* The page's first part sits level with the kicker. */
		:where(.edition--layout-open) :is(.edition__heading, .edition__lead, .edition__excerpt, .edition__note):where(.edition__masthead + *, :first-child) {
			margin-block-start: 0;
		}
	}
</style>
