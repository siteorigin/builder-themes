<script>
	/**
	 * Edition preview: a newsletter shows itself before it asks for an address. The strong move is the specimen sheet: a
	 * paper-white page framed by a 1px rule on the section's ground, a masthead line across its top (the kicker at the
	 * start, the issue and its date in small tabular figures at the end), then the headline, the deck and an excerpt set
	 * in the reading serif at the reading measure. When the edition has somewhere to go, the excerpt fades out into the
	 * link to the full edition. Every part is optional, so a short specimen (a headline and a deck) is as complete.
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
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const masthead = $derived(has(eyebrow) || has(issue) || has(date));
	// The excerpt fades into the link to the full edition, so it fades only where there is one.
	const fades = $derived(has(body) && has(actionLabel));
</script>

<section class={['edition', 'so-section', `edition--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	<div class="edition__inner">
		<article class={['edition__sheet', 'so-surface', so_o?.sheet]}>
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
				<div class={['edition__excerpt', fades && 'edition__excerpt--fade']}>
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
	 * The section is the container the sheet answers to. Its tone paints the ground the sheet sits on; the sheet is
	 * always paper white with the page's ink, whatever the ground.
	 */
	.edition {
		container: edition / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.edition--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.edition--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.edition--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.edition__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The sheet: one framed page at the reading measure, with the masthead across its top. */
	.edition__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		row-gap: var(--so-space-md);
		max-width: 46rem;
		margin-inline: auto;
		padding: var(--so-space-lg) var(--so-space-md);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.edition__sheet > * {
		min-width: 0;
		max-width: 100%;
	}

	/* The masthead line: the kicker, then the issue and its date, ruled off from the page below. */
	.edition__masthead {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		width: 100%;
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
		color: var(--so-color-brand);
	}
	.edition__issue {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		margin-inline-start: auto;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	.edition__number {
		color: var(--so-color-text);
	}

	.edition__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.edition__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-text);
	}

	/* The excerpt, at the reading measure; faded out at its foot when the link to the full edition follows it. */
	.edition__excerpt {
		width: 100%;
		max-width: 36em;
	}
	.edition__excerpt--fade {
		-webkit-mask-image: linear-gradient(to bottom, black max(0%, calc(100% - 5rem)), transparent);
		mask-image: linear-gradient(to bottom, black max(0%, calc(100% - 5rem)), transparent);
	}
	/* The text is SoRichText's element, so it is reached through :global() from the excerpt that holds it. */
	:where(.edition__excerpt) :global(.edition__body) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-text);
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
		color: var(--so-color-muted);
	}

	@container edition (min-width: 40rem) {
		.edition__sheet {
			padding: var(--so-space-xl);
			row-gap: var(--so-space-lg);
		}
	}
</style>
