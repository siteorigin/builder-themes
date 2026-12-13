<script>
	/**
	 * Broadsheet's statement: the headline at the largest display size, an italic standfirst one step below it, the
	 * actions, and the note set as a byline in the label face. Centred, it is a front page's lead under the masthead,
	 * centred on a phone too (REVIEW.md D26); start-aligned, it stands on the page's start edge. In both the
	 * standfirst and byline take the reading measure and the headline is a balanced block no wider than 1.2 times it
	 * (D4, D5). On a front page it carries no kicker, since the masthead already names the publication (D12); an
	 * optional red kicker stays for other pages. Banner runs
	 * the headline across the page, the standfirst and actions side by side under it, in equal halves unless the owner
	 * drags the split between them (the container's leadShare, in twelfths). No picture: the type does the work.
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
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Banner with words for both of its columns: the standfirst, and something after the rule. */
	const hasAction = $derived((has(primaryLabel) && (so_editing || has(primaryLink))) || (has(secondaryLabel) && (so_editing || has(secondaryLink))));
	const empty = $derived(!has(eyebrow) && !has(heading) && !has(lead) && !hasAction && !has(note));
	const columned = $derived(variant_layout === 'banner' && has(lead) && (hasAction || has(note)));
</script>

{#snippet standfirst()}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
{/snippet}

{#snippet closing()}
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
{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		variant_layout === 'default' && 'hero--centred',
		columned && 'hero--columned',
		empty && !so_editing && !so_o?.root && 'hero--empty',
		so_px?.root && 'so-px',
		so_o?.root,
		className
	]}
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
				style:--hero-chars={variant_layout === 'banner' ? String(heading).length : undefined}
			>{heading}</svelte:element>
		{/if}
		{#if columned}
			<div class={['hero__opening', so_o?.bannerLead]}>{@render standfirst()}</div>
			<div class={['hero__aside', so_o?.bannerAside]}>{@render closing()}</div>
		{:else}
			{@render standfirst()}
			{@render closing()}
		{/if}
	</div>
</section>

<style>
	/* The page's lead, with a section's room above and below: the next section follows at the ordinary section gap, so
	   the page has one section gap (REVIEW.md D1, D11). */
	.hero {
		container: statement / inline-size;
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

	/* Centred stands on the page's axis at every width, phones too (REVIEW.md D26); Start on its start edge. The split is
	 * how many of twelve parts of the width Banner's standfirst takes beside the actions from desktop up. */
	.hero__container {
		--hero-banner-split: 6;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		text-align: center;
	}
	.hero__container:where(.hero--layout-start *, .hero--layout-banner *) {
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
		text-wrap: balance;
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
		text-wrap: balance;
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
	.hero__note:where(.hero__lead + *, .hero__aside > :first-child, .hero__actions:empty + *) {
		margin-block-start: var(--so-space-sm);
	}
	/* After the actions the note is practical small print, not a dateline: sentence case on the reading measure. */
	.hero__note:where(.hero__actions:not(:empty) + *) {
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
		:where(.hero--layout-start, .hero--layout-banner) .hero__actions {
			justify-content: start;
		}
	}
	/* Centred on a phone, two actions share the row where both fit and stack at full width where they don't; one alone
	 * keeps its own width (REVIEW.md D26). */
	@media (max-width: 599.98px) {
		.hero__actions:where(.hero--centred *, .hero--layout-banner *) {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
		}
		:where(:is(.hero--centred, .hero--layout-banner) .hero__actions) :global(.hero__action) {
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

	/* Banner: the headline across the page on one line where its length allows, as a paper runs its largest, then the
	 * standfirst and the actions side by side under it, so a figure or an index follows inside the same screen. It runs the
	 * page's width, so the stacked opening's cap does not apply (REVIEW.md D5); one too long for a line at four fifths of
	 * the display size wraps into even lines. Below desktop the parts stack on the start edge, the two sides' words
	 * straight in the one column. */
	.hero__opening,
	.hero__aside {
		display: contents;
	}
	@container statement (min-width: 58rem) {
		.hero__container:where(.hero--layout-banner *) {
			container-type: inline-size;
		}
		.hero__heading:where(.hero--layout-banner *) {
			max-width: none;
			font-size: clamp(calc(var(--so-text-display-size) * 0.8), calc(100cqi / (var(--hero-chars, 36) * 0.46)), var(--so-text-display-size));
		}
		.hero__container:where(.hero--columned *) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - min(15%, var(--so-grid-gutter))) * var(--hero-banner-split) / 12)) minmax(0, 1fr);
			column-gap: min(15%, var(--so-grid-gutter));
			align-items: start;
		}
		.hero__eyebrow:where(.hero--columned *) {
			grid-area: 1 / 1 / auto / -1;
		}
		.hero__heading:where(.hero--columned *) {
			grid-area: 2 / 1 / auto / -1;
		}
		.hero__opening {
			display: block;
			grid-area: 3 / 1;
			min-width: 0;
		}
		/* The actions and the note share the standfirst's height, spaced and aligned as the container's parts are. */
		.hero__aside {
			display: grid;
			grid-area: 3 / 2;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: repeat(2, auto);
			row-gap: inherit;
			align-items: inherit;
			align-self: stretch;
			min-width: 0;
		}
		/* Alone, the note closes level with the standfirst's end, and the actions open level with its start. */
		.hero__aside:where(:not(:has(> .hero__actions:not(:empty)))) {
			grid-template-rows: 1fr auto;
		}
		.hero__aside:where(:not(:has(> .hero__note))) {
			grid-template-rows: auto 1fr;
		}
		.hero__lead:where(.hero--columned *) {
			margin-block-start: var(--so-space-lg);
		}
		.hero__actions:where(.hero--columned *) {
			grid-row: 1;
			margin-block-start: var(--so-space-lg);
		}
		.hero__note:where(.hero--columned *) {
			grid-row: 2;
		}
	}

	/* The editor keeps a button with no destination selectable. A live page drops it and its gap. */
	.hero:where(.hero--empty) {
		display: none;
	}
	.hero__actions:where(:empty) {
		display: none;
	}
	:where(.hero__container) > .hero__lead:where(:first-child),
	:where(.hero__container) > .hero__actions:where(:first-child) {
		margin-block-start: 0;
	}
</style>
