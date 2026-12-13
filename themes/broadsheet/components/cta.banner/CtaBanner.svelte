<script>
	/**
	 * Broadsheet's notice: no panel and no rules, only type and space. Start-aligned, a large headline takes the wide
	 * column, and the one-line microcopy (the supporting text) with the action and its text link take the
	 * narrow one, parted by a generous gutter, the narrow column's last line level with the headline's. Centred, the same
	 * notice stands in one column in the middle of the page, like a house notice between two stories. Generous space
	 * above and below, more than a section's, so the notice reads as the page's last word. It opens with one line, the
	 * headline, and no kicker over it (REVIEW.md D11); the microcopy takes the reading measure, never a narrower cap of
	 * its own (D4).
	 *
	 * Owner's override (house taste over the brief's first draft): no column rule between the two columns; the gutter
	 * alone parts them. The tone paints the section's ground: there is no inset panel on the brand colour.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Four issues a year, and the whole archive while you wait',
		headingLevel = 'h2',
		lead = 'Posted to your door each quarter. Cancel any time.',
		primaryLabel = 'Subscribe for $80 a year',
		primaryLink = { type: 'email', target: 'hello@example.com' },
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'start',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasHead = $derived(has(eyebrow) || has(heading));
	const hasAside = $derived(has(lead) || has(primaryLabel) || has(secondaryLabel));
</script>

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
		{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
		{#if hasHead}
			<div class={['cta__head', so_o?.head]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if hasAside}
			<div class={['cta__aside', so_o?.aside]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(primaryLabel) || has(secondaryLabel)}
					<div class={['cta__actions', so_o?.actions]}>
						{#if has(primaryLabel)}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if has(secondaryLabel)}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* A section's room above and below; the base stylesheet joins it to a neighbour on its ground (one section gap). On
	 * a ground of its own it keeps the whole of it inside both edges, so a toned notice is an even band whose edges are
	 * larger than the gaps inside it (REVIEW.md D1, D3). */
	.cta {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta:where(.cta--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.cta:where(.cta--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The panel is only the measure: no ground, no edge and no corners of its own (an author may still give it some). */
	.cta__panel {
		--cta-split: 7;
		display: flex;
		flex-direction: column;
		align-items: start;
		/* A taller minimum height, set by the owner, centres the notice in it. */
		justify-content: center;
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* Centred from tablet width, on the masthead's axis; on a phone it shares the page's start edge. */
	@media (min-width: 600px) {
		:where(.cta--layout-default) .cta__panel {
			align-items: center;
			text-align: center;
		}
	}
	.cta__head,
	.cta__aside {
		display: flex;
		flex-direction: column;
		align-items: inherit;
		min-width: 0;
	}
	/* The notice is an opening whose gaps open up going down (REVIEW.md D19): the label `space.lg` over the headline, the
	 * headline `space.md` over the standfirst and the standfirst `space.xl` over the button, so the standfirst reads
	 * with the headline above it rather than with the button; with no standfirst the button keeps `space.xl` under the
	 * headline. */
	.cta__panel:where(:not(:has(.cta__lead))) {
		row-gap: var(--so-space-xl);
	}

	.cta__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}

	/* The headline at the page-title size, balanced so no word is left alone on the last line. */
	.cta__heading {
		max-width: 18em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	/* The centred notice closes a page rather than opening one: a section heading's size, under the lead story's. */
	.cta__heading:where(.cta--layout-default *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}

	/* The microcopy: the standfirst's italic on the reading measure (REVIEW.md D4), in the ground's own ink (D8). */
	.cta__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: balance;
	}
	/* In the notice the lead is on the start edge on a phone; from tablet it is centred and balanced on the notice's
	 * axis. */
	.cta__lead:where(.cta--layout-default *) {
		text-align: start;
	}
	@media (min-width: 600px) {
		.cta__lead:where(.cta--layout-default *) {
			text-align: center;
			text-wrap: balance;
		}
	}

	/* Stacked full width on a phone, the text link under the button; a row from tablet up. */
	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-md);
		width: 100%;
	}
	.cta__actions:where(.cta__lead + *) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.cta__actions) :global(.cta__action) {
		width: 100%;
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.cta__actions) :global(.cta__link) {
		align-self: center;
		min-block-size: 24px;
	}
	:where(.cta--layout-start .cta__actions) :global(.cta__link) {
		align-self: start;
	}
	@media (pointer: coarse) {
		:where(.cta__actions) :global(.cta__link) {
			min-block-size: 44px;
		}
	}

	@media (min-width: 600px) {
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: center;
			column-gap: var(--so-space-lg);
			width: auto;
		}
		:where(.cta--layout-start) .cta__actions {
			justify-content: start;
		}
		:where(.cta__actions) :global(.cta__action) {
			width: auto;
		}
		:where(.cta__actions) :global(.cta__link) {
			align-self: center;
		}
	}

	/* Start-aligned from desktop: the headline in the wide column, the microcopy and action in the narrow one, both
	 * starting on one line, so the headline is read first and the microcopy never stands above it. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-start *) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--cta-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
			align-content: center;
		}
		.cta__head:where(.cta--layout-start *) {
			grid-column: 1;
			align-items: start;
		}
		.cta__aside:where(.cta--layout-start *) {
			grid-column: 2;
			align-items: start;
		}
		/* Without a headline the narrow column would stand alone at the start: it takes the full measure instead. */
		.cta__aside:where(.cta--layout-start *):where(:only-child) {
			grid-column: 1 / -1;
		}
		.cta__heading:where(.cta--layout-start *) {
			max-width: 16em;
		}
		/* Balanced in its column, so the microcopy's last line is never one stray word. */
		.cta__lead:where(.cta--layout-start *) {
			text-wrap: balance;
		}
	}
</style>
