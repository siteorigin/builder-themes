<script>
	/**
	 * Broadsheet's notice: no panel and no rules, only type and space. Start-aligned (the default), the kicker and a large headline
	 * take the wide column, and the one-line microcopy (the supporting text) with the action and its text link take the
	 * narrow one, parted by a generous gutter, the narrow column's last line level with the headline's. Centred, the same
	 * notice stands in one column in the middle of the page, like a house notice between two stories. Generous space
	 * above and below, more than a section's, so the notice reads as the page's last word.
	 *
	 * Owner's override (house taste over the brief's first draft): no column rule between the two columns; the gutter
	 * alone parts them. The tone paints the section's ground: there is no inset panel on the brand colour.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Subscriptions',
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
			<div class="cta__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if hasAside}
			<div class="cta__aside">
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(primaryLabel) || has(secondaryLabel)}
					<div class="cta__actions">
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
	/* A section's room above and below; the section before it gives up its closing padding, so the gap is one section's. */
	.cta {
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
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xl);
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

	.cta__eyebrow {
		margin-block-end: var(--so-space-md);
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

	/* The microcopy: the standfirst's italic, quiet, on a short measure. */
	.cta__lead {
		max-width: min(var(--so-container-reading), 40ch);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	/* In the notice the lead is a short measure on a phone, on the start edge; from tablet it is centred and balanced on
	 * the notice's axis, as short as a deck. */
	.cta__lead:where(.cta--layout-default *) {
		max-width: min(100%, var(--so-container-reading), 30ch);
		text-align: start;
	}
	@media (min-width: 600px) {
		.cta__lead:where(.cta--layout-default *) {
			max-width: min(var(--so-container-reading), 48ch);
			text-align: center;
			text-wrap: balance;
		}
	}
	:where(.cta--tone-inverse) .cta__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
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
		margin-block-start: var(--so-space-lg);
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

	/* Start-aligned from desktop: the headline in the wide column, the microcopy and action in the narrow one, the
	 * narrow column's last line level with the headline's last line. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-start *) {
			display: grid;
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			column-gap: var(--so-space-2xl);
			align-items: end;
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
