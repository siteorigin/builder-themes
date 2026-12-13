<script>
	/**
	 * Opening statement (hero.centered keeps its ID for the contract; Octavo's is start-aligned, never centred).
	 *
	 * The strong move: a sans headline and a serif deck hung from the masthead's own strong rule, so a page opens like a
	 * masthead statement rather than a banner, with no second rule of its own stacked under the first. Stacked it is a
	 * kicker, the headline, the deck, one primary action with an optional text link, and a small note. "Deck beside"
	 * (layout start) sets the deck and actions in the columns beside the headline, on the site grid, level with it. No
	 * badge, no gradient, no centred paragraph.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'About the magazine',
		heading = 'Everyday design, looked at closely',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Field Notes Quarterly is a small magazine about the signs, objects and places we use without noticing. Four issues a year, each written by someone who went and looked.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Free to read online. Print copies of each issue go out by post.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Edit keeps unfinished buttons visible so the owner can give them a destination.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasDeck = $derived(has(lead) || hasActions || has(note));
	const hasContent = $derived(has(eyebrow) || has(heading) || hasDeck);
</script>

{#if hasContent || so_px?.root || so_editing}
	<section
		class={[
			'hero',
			'so-section',
			`hero--tone-${variant_tone}`,
			`hero--layout-${variant_layout}`,
			has(heading) && hasDeck && 'hero--paired',
			so_px?.root && 'so-px',
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
		<div class={['hero__container', so_o?.container]}>
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['hero__title', so_o?.titleColumn]}>
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
							class={['hero__heading', so_o?.heading]}
						>{heading}</svelte:element>
					</div>
				{/if}
				{#if hasDeck}
					<div class={['hero__deck', so_o?.deckColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--hero-muted: var(--so-color-muted);
		--hero-kicker: var(--so-color-brand);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-muted: var(--so-color-muted);
		--hero-kicker: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-muted: var(--so-color-on-inverse);
		--hero-kicker: var(--so-color-accent);
	}
	:where(.hero--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--hero-muted: var(--so-color-on-brand);
		--hero-kicker: var(--so-color-on-brand);
	}

	/* Compact: a statement, not a banner. */
	.hero {
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-2xl);
	}
	.hero__container {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The statement, under the masthead's rule rather than one of its own. */
	.hero__content {
		--hero-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		align-content: start;
	}
	/* The heading, then everything under it: stacked, they read as one column at the Content's own spacing. */
	.hero__title,
	.hero__deck {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: inherit;
		row-gap: inherit;
		justify-self: stretch;
		min-width: 0;
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--hero-kicker);
	}
	/* A display line of about thirty-five characters, so a longer promise wraps above its deck rather than running past it. */
	.hero__heading {
		max-width: 18em;
		overflow-wrap: anywhere;
		text-wrap: balance;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	.hero__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The button and the text link share a baseline, so the link's words sit level with the button's label. */
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		max-inline-size: 100%;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}
	/* The text link keeps a 44px target. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	.hero__note {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	.hero__deck:where(:first-child) > :where(:first-child) {
		margin-block-start: 0;
	}

	/*
	 * Deck beside: the heading takes its share of the site grid's columns, less one empty column where there is room, so
	 * the deck stays close to the words it follows; the deck, actions and note take the rest. A site of eight or sixteen
	 * columns keeps the same proportions. Both start on the same row, under the kicker when there is one. Stacked below
	 * desktop.
	 */
	@container (min-width: 64rem) {
		:where(.hero--layout-start.hero--paired) .hero__content {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-start.hero--paired) .hero__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.hero--layout-start.hero--paired) .hero__title {
			--hero-inset: clamp(0, var(--hero-span) - 1, 1);
			grid-column: 1 / span var(--hero-span);
			align-content: start;
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--hero-inset) / var(--hero-span));
		}
		/* Beside a longer heading, a deck of three parts opens out to its height; one or two stay together at the top. */
		:where(.hero--layout-start.hero--paired) .hero__deck:where(:not(:has(> :nth-child(3)))) {
			align-content: start;
		}
		:where(.hero--layout-start.hero--paired) .hero__deck {
			grid-column: calc(var(--hero-span) + 1) / -1;
		}
		:where(.hero--layout-start.hero--paired .hero__deck) > :is(.hero__lead, .hero__actions, .hero__note):where(:first-child) {
			margin-block-start: 0;
		}
	}
</style>
