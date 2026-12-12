<script>
	/**
	 * Split hero. The strong move: a restrained statement beside one relevant picture at 3:2, with the two or three facts
	 * a visitor decides on (when, where, who it is for) in a ruled strip above a single primary action, a quiet route
	 * after it and one practical line on a hairline beneath. The strip is Pavilion's ruled panel at its smallest: label
	 * over value, cells parted by hairlines, stacked as rows on a phone; a fact with no value is left out. The
	 * copy always comes first in the markup, so a phone reads the statement and the action before the picture, and
	 * Image first only swaps the columns from tablet up. With no picture the section does not leave an empty frame:
	 * it becomes a type-first statement across the page, the same words on the same grid, and its facts come straight
	 * after the heading (beside the statement from desktop up), so a phone reads when and where on the first screen.
	 * The copy takes the share of twelve columns its split sets beside the picture.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open Hands Initiative',
		heading = 'Practical help, close to home',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Food, advice and company for neighbours, run by local volunteers.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Open Tuesday to Saturday, 9:00 to 16:00. No appointment needed.',
		facts = [],
		image = { src: null, alt: '' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi = undefined,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	/** Only the facts that say something: an empty value hides its cell, label and all. */
	const factRows = $derived((facts ?? []).filter((fact) => has(fact?.value)));
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note) || factRows.length > 0);
	// No picture chosen: no frame either, and the copy takes the page's width as a statement.
	const pictured = $derived(!!image?.src);
	/** A hero with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasCopy || pictured || !!so_editing);
</script>

{#if shown}
<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		pictured ? 'hero--pictured' : 'hero--type',
		factRows.length > 0 && 'hero--facts',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if hasCopy}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
				<!-- Type-first, the facts are the event's card: they follow the statement straight away, so a phone reads
				     when and where before the supporting sentence (from desktop they sit in their own rail either way). -->
				{#if factRows.length && !pictured}
					<dl class={['hero__facts', so_o?.facts]}>
						{#each facts ?? [] as fact (fact.id)}
							{#if factRows.includes(fact)}
								<div class={['hero__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									<dt data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</dt>
									<dd data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{fact.value}</dd>
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if factRows.length && pictured}
					<dl class={['hero__facts', so_o?.facts]}>
						{#each facts ?? [] as fact (fact.id)}
							{#if factRows.includes(fact)}
								<div class={['hero__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									<dt data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</dt>
									<dd data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{fact.value}</dd>
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if hasPrimary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if hasSecondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['hero__action', 'hero__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 50vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the copy, then the picture, in a column up to desktop. Its row gap spaces them stacked; its
	   split is how many of twelve columns the copy takes beside the picture from tablet up. Seven by default: the
	   statement and its facts lead, and the picture supports them rather than matching them. */
	.hero__container {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Copy part: its own gap is a label to heading step; every larger step is the element's own top margin. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}

	.hero__eyebrow {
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

	.hero__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.hero__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Facts part: Pavilion's ruled panel at its smallest. A phone reads the facts as rows, each parted by a hairline;
	   from 600 px they sit side by side, two or three cells parted by vertical hairlines between one rule above and one
	   below. The label is small and quiet, the value is in ink at reading size, figures tabular so times line up. */
	.hero__facts {
		display: grid;
		width: 100%;
		max-width: 40em;
		margin-block-start: var(--so-space-lg);
		border-block: 1px solid var(--so-color-border);
	}
	.hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding-block: var(--so-space-sm);
	}
	.hero__fact:where(:not(:first-child)) {
		border-block-start: 1px solid var(--so-color-border);
	}
	.hero__fact-label,
	.hero__fact-value {
		margin: 0;
	}
	.hero__fact-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-muted);
	}
	.hero__fact-value {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.4;
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		white-space: pre-line;
		text-wrap: pretty;
		font-variant-numeric: tabular-nums;
	}
	:where(.hero--tone-muted, .hero--tone-inverse) .hero__facts,
	:where(.hero--tone-muted, .hero--tone-inverse) .hero__fact:where(:not(:first-child)) {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.hero--tone-inverse) .hero__fact-label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The primary action on its own line, then the route: a quiet text link with its arrow. A phone stretches the
	   primary across the page; the route keeps its 44 px height as a target. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs) var(--so-space-lg);
		width: 100%;
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}
	/* The route is a plain link drawn as a label and an arrow: the theme's text button, minus its cascade ties. */
	:where(.hero__actions) :global(.hero__route) {
		display: inline-block;
		align-self: start;
		width: auto;
		min-height: 44px;
		padding-block: 0.8em;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
		text-align: start;
	}
	/* A route with no primary button before it: its words, not its padding, are what the eye measures from, so it is
	   pulled into its padding to sit a button's step from the facts and the note, its 44 px target kept. */
	:where(.hero__actions) :global(.hero__route:where(:only-child)) {
		margin-block: -0.8em;
	}
	:where(.hero__actions) :global(.hero__route)::after {
		display: inline-block;
		content: '→';
		content: '→' / '';
		margin-inline-start: 0.4em;
	}
	:where(.hero__actions) :global(.hero__route:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__actions) :global(.hero__route:where(:hover)) {
			color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The practical line: one small sentence on a hairline, the way a noticeboard states its hours. */
	.hero__note {
		width: 100%;
		max-width: 34em;
		margin-block-start: var(--so-space-lg);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--so-color-border);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-muted) .hero__note {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.hero--tone-inverse) .hero__note {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Image container part: 3:2, its picture filling it with a 10 px corner and a hairline, never a shadow. */
	.hero__figure {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		border-radius: var(--so-radius-md);
	}
	:where(.hero__figure) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 4%, transparent);
	}

	/* Type-first and stacked, the facts are the heading's own card, a step closer than the lead would sit, and the
	   supporting sentence follows them at that step, so the actions reach the first screen of a phone. */
	@media (max-width: 1023.98px) {
		.hero__facts:where(.hero--type .hero__heading + *) {
			margin-block-start: var(--so-space-md);
		}
		.hero__lead:where(.hero--type .hero__facts + *) {
			margin-block-start: var(--so-space-md);
		}
		.hero__actions:where(.hero--type .hero__lead + *) {
			margin-block-start: var(--so-space-md);
		}
	}

	/* No picture: the copy is a statement across the page, the heading held to a line length that reads. */
	:where(.hero--type) .hero__heading {
		max-width: 16em;
	}
	:where(.hero--type) .hero__content {
		max-width: 52rem;
	}
	/* No picture and no facts: nothing stands beside the statement, so from desktop the heading takes a statement's
	   measure across the page, its lines balanced, rather than the split's column; the lead and the note below keep
	   their reading measure. */
	@media (min-width: 1024px) {
		:where(.hero--type:not(.hero--facts)) .hero__content {
			max-width: none;
		}
		:where(.hero--type:not(.hero--facts)) .hero__heading {
			max-width: 20em;
			text-wrap: balance;
		}
	}

	/* On a phone each fact is one row, the label in a narrow column beside its value, so the facts cost three short lines
	   and the actions stay on the first screen. */
	@media (max-width: 599.98px) {
		.hero__fact {
			display: grid;
			grid-template-columns: minmax(5.5rem, 30%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
			padding-block: var(--so-space-xs);
		}
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero__actions) :global(.hero__route) {
			align-self: auto;
		}
		.hero__facts {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		.hero__fact {
			padding-inline: var(--so-space-md);
		}
		.hero__fact:where(:first-child) {
			padding-inline-start: 0;
		}
		.hero__fact:where(:not(:first-child)) {
			border-block-start: 0;
			border-inline-start: 1px solid var(--so-color-border);
		}
		:where(.hero--tone-muted, .hero--tone-inverse) .hero__fact:where(:not(:first-child)) {
			border-inline-start-color: color-mix(in srgb, currentColor 22%, transparent);
		}
	}

	/* On a tablet the copy beside the picture is too narrow for three cells side by side, so the facts are the phone's
	   rows again, label beside value, under the text. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.hero--pictured) .hero__facts {
			grid-auto-flow: row;
		}
		:where(.hero--pictured) .hero__fact {
			display: grid;
			grid-template-columns: minmax(5.5rem, 30%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
			padding-block: var(--so-space-xs);
			padding-inline: 0;
		}
		:where(.hero--pictured) .hero__fact:where(:not(:first-child)) {
			border-inline-start: 0;
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.hero--pictured:is(.hero--tone-muted, .hero--tone-inverse)) .hero__fact:where(:not(:first-child)) {
			border-block-start-color: color-mix(in srgb, currentColor 22%, transparent);
		}
	}

	/* From tablet the copy and the picture sit side by side across whole columns, the copy's share of twelve scaled
	   to the site's column count and rounded once, so their edges meet the grid's lines. A tablet keeps the split
	   rather than stacking, so the picture stays a restrained support beside the statement (not a page-wide band
	   pushing the next section off the screen) and Image first still reads as a choice. Image first puts the copy's
	   columns last: the markup keeps the copy first, so phones still read it before the picture. */
	@media (min-width: 768px) {
		:where(.hero--pictured) .hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: center;
		}
		:where(.hero--layout-media-start.hero--pictured) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--pictured) .hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--pictured) .hero__figure {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start.hero--pictured) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start.hero--pictured) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		/* With no copy, the picture alone takes a reading width rather than leaving a column empty. */
		:where(.hero--pictured) .hero__figure:where(:only-child) {
			grid-column: 1 / -1;
			justify-self: center;
			width: min(100%, var(--so-container-reading));
		}
	}

	/* No picture but facts: from desktop the facts take the picture's side, stacked as rows of the ruled panel beside the
	   statement, so the first screen has no empty column and the facts are the second thing the eye lands on. */
	@media (min-width: 1024px) {
		:where(.hero--type.hero--facts) .hero__content {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
			max-width: none;
		}
		:where(.hero--type.hero--facts) .hero__content > :global(*) {
			grid-column: 1;
		}
		:where(.hero--type.hero--facts) .hero__facts {
			grid-column: 2;
			grid-row: 1 / span 5;
			align-self: center;
			grid-auto-flow: row;
			max-width: none;
			margin-block-start: 0;
			padding-inline: var(--so-space-lg);
			background: var(--so-color-surface);
			border: 1px solid var(--so-color-border);
			border-radius: var(--so-radius-md);
		}
		:where(.hero--type.hero--facts) .hero__fact {
			padding: var(--so-space-md) 0;
		}
		:where(.hero--type.hero--facts) .hero__fact:where(:not(:first-child)) {
			border-inline-start: 0;
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.hero--type.hero--facts) .hero__fact-value {
			font-size: var(--so-text-lead-size);
			line-height: 1.35;
		}
		/* On a dark ground the card is the inverse panel, a shade off the ground with a light hairline, so its words keep
		   the ground's light ink rather than sitting light on a white card. */
		:where(.hero--tone-inverse.hero--type.hero--facts) .hero__facts {
			background: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
			border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		}
		:where(.hero--tone-inverse.hero--type.hero--facts) .hero__fact:where(:not(:first-child)) {
			border-block-start-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		}
	}

	/* Printed stacked, the copy and the picture are a column, not a one-column grid. */
	@media print and (not (min-width: 768px)) {
		.hero__container {
			align-items: stretch;
		}
	}
</style>
