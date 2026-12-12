<script>
	/**
	 * Broadsheet's statement: the headline at the largest display size, an italic standfirst one step below it, the
	 * actions, and the note set as a byline in the label face. Centred, it is a front page's lead under the masthead,
	 * centred on a phone too (REVIEW.md D26); start-aligned, it stands on the page's start edge. In both the
	 * standfirst and byline take the reading measure and the headline is a balanced block no wider than 1.2 times it
	 * (D4, D5). On a front page it carries no kicker, since the masthead already names the publication (D12); an
	 * optional red kicker stays for other pages. Banner runs the headline across the
	 * page over two ruled columns, the standfirst and the actions. No picture: the type does the work.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Long reads, short weeks',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Six essays on the crossings that hold a city together: its bridges, its river at night and the reading rooms that stay open late.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Issue 14, published 4 December',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Banner with words for both of its columns: the standfirst, and something after the rule. */
	const columned = $derived(variant_layout === 'banner' && has(lead) && (has(primaryLabel) || has(secondaryLabel) || has(note)));
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, variant_layout !== 'start' && 'hero--centred', columned && 'hero--columned', so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element
				this={headingLevel}
				data-so-text={so_text?.('heading')}
				data-appear={headingEntrance === 'words' ? 'words' : undefined}
				class={['hero__heading', so_o?.heading]}
			>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if has(primaryLabel) || has(secondaryLabel)}
			<div class={['hero__actions', so_o?.actions]}>
				{#if has(primaryLabel)}
					<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
				{/if}
				{#if has(secondaryLabel)}
					<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	/* The page's lead, with a section's room above and below: the next section follows at the ordinary section gap, so
	   the page has one section gap (REVIEW.md D1, D11). */
	.hero {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	/* Centred stands on the page's axis at every width, phones too (REVIEW.md D26); Start on its start edge. */
	.hero__container {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		text-align: center;
	}
	.hero__container:where(.hero--layout-start *) {
		align-items: start;
		text-align: start;
	}

	/* The opening's parts open up going down (REVIEW.md D19): the label `space.lg` over the headline, the headline
	 * `space.md` over the standfirst, the standfirst `space.xl` over its actions. */
	.hero__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}

	/* The lead headline: a balanced block no wider than 1.2 times the standfirst's measure, so the eye drops from it
	 * straight into the standfirst (REVIEW.md D5). */
	.hero__heading {
		max-width: calc(1.2 * var(--so-container-reading));
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	/* Start-aligned, the hero is an article's or a section's front, not a statement: its headline is Heading 1, so it
	 * stands 4.3 times its 14 px label rather than 5 (REVIEW.md D7). */
	:where(.hero--layout-start) .hero__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: pretty;
	}

	/* The standfirst: the reading face in italic, one step below the headline, on the reading measure taken whole
	 * (REVIEW.md D4), in the ground's own ink (D8). */
	.hero__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* Stacked full width on a phone; a row from tablet up. Centred shares a row on a phone too, where it fits (below). */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}

	/* The note is the dateline: the tracked label face with even figures, quiet, close under the standfirst when no
	 * actions come between. */
	.hero__note {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.hero__note:where(.hero__lead + *) {
		margin-block-start: var(--so-space-sm);
	}
	/* After the actions the note is practical small print, not a dateline: sentence case on the reading measure. */
	.hero__note:where(.hero__actions + *) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	/* On the dark and brand grounds the note, small print, is the ground's own text colour, softened by mixing, not
	 * opacity. */
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) .hero__note {
		color: var(--so-color-on-brand);
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero--layout-start) .hero__actions {
			justify-content: start;
		}
	}
	/* On a tablet the start-aligned headline nearly fills the page, so its last line could hold one word: balanced there. */
	@media (min-width: 600px) and (max-width: 1023.98px) {
		:where(.hero--layout-start) .hero__heading {
			text-wrap: balance;
		}
	}

	/* Centred on a phone, two actions share the row where both fit and stack at full width where they don't; one alone
	 * keeps its own width (REVIEW.md D26). */
	@media (max-width: 599.98px) {
		.hero__actions:where(.hero--centred *) {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
		}
		:where(.hero--centred .hero__actions) :global(.hero__action) {
			flex: 1 1 auto;
			width: auto;
		}
		:where(.hero--centred .hero__actions) :global(.hero__action:where(:only-child)) {
			flex: 0 1 auto;
		}
	}

	/* Centred, the deck is one group on the axis under the headline, so its lines are balanced: the standfirst on its
	 * reading measure, the actions and the note under it. */
	.hero__lead:where(.hero--centred *),
	.hero__note:where(.hero--centred *) {
		text-wrap: balance;
	}

	/* Banner: the headline centred across the page, and under it two columns of type parted by a column rule, the
	 * standfirst before the rule, the actions and their note after it. The standfirst does not sit under the headline on
	 * its axis, so the stacked opening's cap does not apply (REVIEW.md D5). Below desktop, or with nothing for the second
	 * column, it is the Centred layout. */
	@media (min-width: 1024px) {
		.hero__heading:where(.hero--layout-banner *) {
			max-width: none;
		}
		.hero__container:where(.hero--columned *) {
			position: relative;
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: repeat(3, auto) 1fr;
			column-gap: var(--so-grid-gutter);
			align-items: start;
			text-align: start;
		}
		.hero__eyebrow:where(.hero--columned *) {
			grid-area: 1 / 1 / auto / -1;
			justify-self: center;
		}
		.hero__heading:where(.hero--columned *) {
			grid-area: 2 / 1 / auto / -1;
			justify-self: center;
			margin-block-end: var(--so-space-2xl);
			text-align: center;
		}
		.hero__lead:where(.hero--columned *) {
			grid-area: 3 / 1 / span 2;
			margin-block-start: 0;
			text-wrap: pretty;
		}
		.hero__actions:where(.hero--columned *) {
			grid-area: 3 / 2;
			justify-content: start;
			margin-block-start: 0;
		}
		.hero__note:where(.hero--columned *) {
			grid-area: 4 / 2;
			text-wrap: pretty;
		}
		/* The column rule, a seventh of the gutter nearer the text before it (REVIEW.md D44). */
		.hero__container:where(.hero--columned *)::after {
			content: '';
			grid-area: 3 / 2 / span 2;
			align-self: stretch;
			justify-self: start;
			margin-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
	}
</style>
