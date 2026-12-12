<script>
	/**
	 * Split hero, Solway's opening for a service: a coloured ground, a picture of a person or a place, and the visit card,
	 * one sheet of paper holding the practical facts of a visit (where, how long, how) and the appointment actions, which
	 * always crosses an edge of the picture and the foot of the ground. The closing appointment panel (cta.banner) uses
	 * the same card, so a page opens and closes on the same object.
	 *
	 * The layout says how the three meet from desktop up. Picture last: the picture hangs from the header beside the
	 * words and the card crosses onto its foot. Picture first: the mirror of it. Appointment panel: the
	 * picture fills its half of the opening and the card lies across its lower third. Panorama: centred words, then the picture from edge to edge with the card across its foot.
	 * Headline: the words run the full width, with the card and the picture beneath. Card over picture: the words move
	 * into the card, which stands over the side of a wide picture. A landscape picture beside the words runs off the page's edge.
	 * On a phone and a tablet each is one column, the card overlapping the picture's foot (where the picture leads, the
	 * words and card follow it). With no picture the card hangs from the foot of the ground.
	 *
	 * The strip option drops the card for a quieter opening (a second hero): the facts become a ruled line above the
	 * actions. Facts left empty vanish; with none, the actions sit under the lead on their own. An action waits for both
	 * its words and its link, and a hero with nothing to show is left out of the page; the editor's Edit (so_editing)
	 * keeps it, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Individual counselling',
		heading = 'Counselling for adults who want space to think things through',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Unhurried one-to-one sessions in a quiet room, or online if that suits you better. Start with a short introductory call.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		facts,
		image = { src: null, alt: '' },
		variant_tone = 'opening',
		variant_layout = 'default',
		variant_frame = 'portrait',
		variant_facts = 'card',
		so_text,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	// A fact needs its words: an icon alone says nothing, so a fact without a label is left out.
	const shownFacts = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label)));
	const pictured = $derived(has(image));
	// An action needs both its words and somewhere to go: a label whose link is not set yet is not an action.
	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const acts = $derived(primary || secondary);
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	// The card is drawn only around facts: two buttons on their own need no card.
	const carded = $derived(variant_facts !== 'strip' && shownFacts.length > 0);
	// Card over picture puts the words on the card itself; it needs both a card and a picture to hang it from.
	const plated = $derived(variant_layout === 'plate' && carded && pictured);
	// A full-width headline sets its lead apart, in the column beside the picture.
	const headlined = $derived(variant_layout === 'headline' && pictured);
	// A hero with nothing to show is left out of the page; the editor's Edit (so_editing) keeps it, to be filled.
	const shown = $derived(so_editing || hasCopy || shownFacts.length > 0 || acts || pictured);
</script>

{#snippet words()}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element
			this={headingLevel}
			data-so-text={so_text?.('heading')}
			data-appear={headingEntrance === 'words' ? 'words' : undefined}
			class={['hero__heading', so_o?.heading]}
		>{heading}</svelte:element>
	{/if}
	{#if has(lead) && !headlined}{@render sentence()}{/if}
{/snippet}
{#snippet sentence()}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/snippet}

{#if shown}
<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		`hero--facts-${variant_facts}`,
		carded && 'hero--carded',
		plated && 'hero--plated',
		!pictured && 'hero--bare',
		!pictured && !shownFacts.length && 'hero--plain',
		!so_editing && 'hero--rise',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if hasCopy && !plated}<div class={['hero__content', so_o?.content]}>{@render words()}</div>{/if}
		{#if headlined && has(lead)}{@render sentence()}{/if}
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<!-- Beside the words the picture takes up to about half the screen from desktop up; below, and in the wide layouts, all of it. -->
				<SoImage {image} eager={so_eager} sizes={['panorama', 'plate'].includes(variant_layout) ? '100vw' : '(min-width: 1024px) 50vw, 100vw'} frame={so_px?.media} class={['hero__media', so_o?.media]} />
			</figure>
		{/if}
		{#if shownFacts.length || acts}
			<!-- The visit card: a light surface of its own (so-surface), whatever the section's tone. -->
			<div class={['hero__card', carded && 'so-surface', so_o?.card]}>
				{#if hasCopy && plated}<div class="hero__content">{@render words()}</div>{/if}
				{#if shownFacts.length}
					<ul class={['hero__facts', so_o?.facts]}>
						{#each facts ?? [] as fact (fact.id)}
							{#if shownFacts.includes(fact)}
								<li class={['hero__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									{#if has(fact.icon)}<SoIcon name={fact.icon} class={['hero__fact-icon', so_o?.factIcon]} />{/if}
									<span data-so-text={so_text?.('facts.label', fact.id)} class="hero__fact-label"><bdi>{fact.label}</bdi></span>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if acts}
					<div class={['hero__actions', so_o?.actions]}>
						{#if primary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if secondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={carded ? 'text' : 'secondary'} class={['hero__action', carded && 'hero__action--quiet', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The ground stops short of the section's foot by the tail, so the card and the picture hang over the page below it. */
	.hero {
		--hero-ground: var(--so-color-background);
		--hero-tail: 0px;
		--hero-step: var(--so-space-xl);
		container: hero / inline-size;
		padding-block: 0 var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		overflow-x: clip;
		background: linear-gradient(var(--hero-ground), var(--hero-ground)) top / 100% calc(100% - var(--hero-tail)) no-repeat var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-opening) {
		--hero-ground: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-muted) {
		--hero-ground: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the copy, the picture and the card, a column on a phone and a tablet. From desktop its split is
	   how many of twelve columns the copy takes beside the picture; the owner drags it between the two. */
	.hero__container {
		--hero-split: 7;
		/* What lies between the content's edge and the screen's, for a picture that runs off the page. */
		--hero-edge: calc(var(--so-container-gutter) + max(0px, (100cqw - var(--so-container-content)) / 2));
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Copy part: the eyebrow sits on its heading, the heading on its lead. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		padding-block-start: var(--so-space-xl);
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.hero__eyebrow:where(.hero--tone-opening .hero__eyebrow) {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	.hero__eyebrow:where(.hero--tone-inverse .hero__eyebrow) {
		color: var(--so-color-accent);
	}
	.hero__eyebrow:where(.hero--plated .hero__eyebrow) {
		color: var(--so-color-brand);
	}
	.hero__heading {
		max-width: 15em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 31em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	.hero__lead:where(.hero--tone-opening .hero__lead) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.hero__lead:where(.hero--tone-inverse .hero__lead) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 86%, transparent);
	}
	.hero__lead:where(.hero--plated .hero__lead) {
		color: var(--so-color-muted);
	}

	/* The Card part: the facts, then the actions. Without facts (or in the strip option) it is only a group; with them it
	   is the visit card, a sheet of paper with a fine edge and the theme's one resting shadow. Its inside follows its own
	   width, not the screen's. */
	.hero__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	:where(.hero--carded) .hero__card {
		position: relative;
		z-index: 1;
		container: hero-card / inline-size;
		gap: var(--so-space-md);
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}

	/* The practical facts: a line icon in the brand colour and the words, tabular figures so a duration or a price stays
	   steady. In a narrow card they are rows a hairline apart. */
	.hero__facts {
		display: flex;
		flex-direction: column;
		font-variant-numeric: tabular-nums;
	}
	.hero__fact {
		display: flex;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.hero--carded) .hero__fact {
		padding-block: var(--so-space-sm);
	}
	.hero__fact:where(.hero--carded .hero__fact:first-child) {
		padding-block-start: 0;
	}
	/* A fact that wraps does so evenly rather than leaving one word on a line of its own. */
	.hero__fact-label {
		min-width: 0;
		overflow-wrap: break-word;
		text-wrap: balance;
	}
	.hero__fact:where(.hero--carded .hero__fact + .hero__fact) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.hero__fact) :global(.hero__fact-icon) {
		flex: none;
		width: 1.35em;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse:not(.hero--carded), .hero--tone-opening:not(.hero--carded)) :global(.hero__fact-icon) {
		color: inherit;
	}

	/* The strip: the facts as one ruled line above the actions, hairlines above and below, wrapping on a phone. */
	:where(.hero--facts-strip) .hero__facts {
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block: var(--so-space-md);
		border-block: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}

	/* The Actions part: stacked full width on a phone so a long label never overflows. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
		min-height: 3.25rem;
		padding-inline: 1.1em;
	}
	/* In the card the secondary is a quiet text link beside the one button, its target still 44px tall. */
	:where(.hero__actions) :global(.hero__action--quiet) {
		padding-inline: 0;
		width: fit-content;
		min-inline-size: 44px;
		min-block-size: 44px;
		padding-block: max(0.2em, calc((44px - 1lh) / 2));
	}

	/* A middling card keeps its facts in rows and sets its two actions side by side. */
	@container hero-card (min-width: 24rem) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		:where(.hero__actions) :global(.hero__action) {
			width: fit-content;
		}
	}

	/* A card wide enough sets its facts side by side, a hairline between them, and its actions in a row beneath. Each fact
	   takes the room its words need, so a long one has what a short one leaves. */
	@container hero-card (min-width: 30rem) {
		.hero__facts:where(.hero--carded .hero__facts) {
			display: grid;
			grid-auto-columns: minmax(min-content, auto);
			grid-auto-flow: column;
		}
		.hero__fact:where(.hero--carded .hero__fact) {
			padding-block: 0;
			padding-inline: var(--so-space-lg);
		}
		.hero__fact:where(.hero--carded .hero__fact:first-child) {
			padding-inline-start: 0;
		}
		.hero__fact:where(.hero--carded .hero__fact:last-child) {
			padding-inline-end: 0;
		}
		.hero__fact:where(.hero--carded .hero__fact + .hero__fact) {
			border-block-start: 0;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}
		/* Four facts are two by two, a hairline between the columns. */
		.hero__facts:where(:has(> li:nth-child(4))) {
			grid-auto-flow: row;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: var(--so-space-md);
		}
		.hero__fact:where(.hero__facts:has(> li:nth-child(4)) > li:nth-child(odd)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.hero__actions {
			padding-block-start: var(--so-space-xs);
		}
	}

	/* A card as wide as the page sets the facts and the actions in one row. */
	.hero__card:where(.hero--layout-panorama.hero--carded .hero__card) {
		flex-flow: row wrap;
		align-items: center;
		justify-content: space-between;
	}
	.hero__facts:where(.hero--layout-panorama.hero--carded .hero__facts) {
		flex: 1 1 auto;
	}
	.hero__actions:where(.hero--layout-panorama.hero--carded .hero__actions) {
		flex: 0 1 auto;
		width: auto;
		padding-block-start: 0;
	}

	/* The picture. On a phone and a tablet it runs from edge to edge, and the card crosses its foot. */
	.hero__figure {
		width: auto;
		margin-inline: calc(-1 * var(--hero-edge));
		aspect-ratio: 1 / 1;
		overflow: hidden;
		background: color-mix(in srgb, currentColor 10%, var(--hero-ground));
	}
	:where(.hero--frame-space) .hero__figure {
		aspect-ratio: 4 / 3;
	}
	:where(.hero__figure) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: cover;
		object-position: 50% 4%;
	}
	:where(.hero--frame-space) :global(.hero__media) {
		object-position: 50% 40%;
	}
	/* The panorama crosses the faces of a seated group. */
	:where(.hero--layout-panorama) :global(.hero__media) {
		object-position: 50% 17%;
	}
	/* The headline's picture is the widest strip: it keeps the heads and gives up the floor. */
	:where(.hero--layout-headline) :global(.hero__media) {
		object-position: 50% 4%;
	}
	@media (max-width: 1023.98px) {
		/* A headline's lead stands apart from it in the column, so it gives back most of the column's gap. */
		:where(.hero--layout-headline .hero__container) > .hero__lead {
			margin-block-start: calc(var(--so-space-md) - var(--so-space-xl));
		}
		.hero:where(.hero--carded:not(.hero--bare)) {
			--hero-tail: var(--so-space-3xl);
		}
		.hero__card:where(.hero--carded .hero__figure + .hero__card) {
			margin-block-start: calc(-1 * var(--so-space-xl) - var(--so-space-2xl));
		}
		/* Where the picture leads, it opens the page and the words follow it on the ground. */
		:where(.hero--layout-media-start:not(.hero--bare)) .hero__figure {
			order: -1;
		}
		.hero__card:where(.hero--carded.hero--layout-media-start .hero__figure + .hero__card) {
			margin-block-start: 0;
		}
		:where(.hero--layout-media-start:not(.hero--bare)) .hero__content {
			padding-block-start: 0;
		}
	}

	/* Panorama keeps its centred words at every width. */
	@media (max-width: 1023.98px) {
		.hero__content:where(.hero--layout-panorama .hero__content) {
			align-items: center;
			text-align: center;
		}
	}

	/* Upright, on a phone and a tablet: the appointment card comes straight after the words, and lies over the top of
	   the picture that follows it. */
	@media (max-width: 1023.98px) {
		.hero:where(.hero--layout-upright.hero--carded:not(.hero--bare)) {
			--hero-tail: 0px;
			padding-block-end: 0;
		}
		:where(.hero--layout-upright.hero--carded:not(.hero--bare)) .hero__figure {
			order: 2;
		}
		.hero__card:where(.hero--layout-upright.hero--carded .hero__figure + .hero__card) {
			margin-block: 0 calc(-1 * var(--so-space-xl) - var(--so-space-lg));
		}
		.hero__figure:where(.hero--layout-upright.hero--carded .hero__figure) {
			aspect-ratio: 1 / 1.1;
		}
		/* Words first, with a portrait: the face comes straight after the heading, and the sentence follows the card. */
		.hero:where(.hero--layout-default.hero--frame-portrait.hero--carded:not(.hero--bare)) {
			--hero-tail: 0px;
			padding-block-end: var(--so-space-2xl);
		}
		:where(.hero--layout-default.hero--frame-portrait.hero--carded:not(.hero--bare)) .hero__container {
			row-gap: 0;
		}
		:where(.hero--layout-default.hero--frame-portrait.hero--carded:not(.hero--bare)) .hero__content {
			display: contents;
		}
		:is(.hero__eyebrow, .hero__heading):where(.hero--layout-default.hero--frame-portrait.hero--carded:not(.hero--bare) *) {
			order: -1;
		}
		:where(.hero--layout-default.hero--frame-portrait.hero--carded:not(.hero--bare) .hero__content) > :global(:first-child) {
			margin-block-start: var(--so-space-lg);
		}
		.hero__figure:where(.hero--layout-default.hero--frame-portrait.hero--carded .hero__figure) {
			margin-block-start: var(--so-space-lg);
		}
		.hero__card:where(.hero--layout-default.hero--frame-portrait.hero--carded .hero__figure + .hero__card) {
			margin-block-start: calc(-1 * var(--so-space-3xl));
		}
		.hero__lead:where(.hero--layout-default.hero--frame-portrait.hero--carded:not(.hero--bare) .hero__lead) {
			order: 3;
			margin-block-start: var(--so-space-lg);
		}
	}

	/* With no picture the card hangs from the foot of the ground. */
	.hero:where(.hero--bare.hero--carded) {
		--hero-tail: var(--so-space-3xl);
	}
	.hero:where(.hero--bare:not(.hero--carded)) {
		padding-block-end: var(--so-space-2xl);
	}

	@media (min-width: 768px) {
		.hero__content {
			padding-block-start: var(--so-space-2xl);
		}
		.hero__figure {
			aspect-ratio: 3 / 2;
		}
		:where(.hero--frame-space) .hero__figure {
			aspect-ratio: 16 / 9;
		}
		:where(.hero:not(.hero--carded)) .hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero:not(.hero--carded) .hero__actions) :global(.hero__action) {
			width: fit-content;
		}
	}

	/* From desktop the copy, the picture and the card share the site's grid: the copy's share of twelve scaled to the
	   site's columns and rounded once, so the edges meet the grid's lines. */
	@media (min-width: 1024px) {
		.hero {
			padding-block-end: var(--so-space-2xl);
		}
		/* The room under the card belongs to the next section's rhythm. */
		.hero:where(.hero--carded:not(.hero--bare)) {
			--hero-tail: 6.5rem;
			padding-block-end: var(--so-space-lg);
		}
		.hero__container {
			--hero-columns: max(4, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: minmax(0, 1fr) auto;
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
		}
		/* Picture first is a picture's place: with no picture the copy always leads. */
		:where(.hero--layout-media-start:not(.hero--bare)) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			align-self: end;
			padding-block: var(--so-space-2xl) var(--so-space-xl);
		}
		.hero__card {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
		}
		/* The visit card crosses one column onto the picture, and stands out into the margin by its own inset, so its words
		   and buttons keep the copy's start edge. */
		.hero__card:where(.hero--carded:not(.hero--bare) .hero__card) {
			grid-column: 1 / calc(var(--hero-line) + 1);
			margin-inline-start: calc(-1 * var(--so-space-card-inset, var(--so-space-lg)));
		}

		/* The picture hangs from the header, its foot a step above the card's. */
		.hero__figure {
			grid-row: 1 / -1;
			grid-column: var(--hero-line) / -1;
			align-self: start;
			/* The width is stated so a frame taller than its shape never widens over the words. */
			width: 100%;
			margin-inline: 0;
			aspect-ratio: 4 / 5;
			min-height: max(37.5rem, 100% - var(--hero-step));
			margin-block-end: var(--hero-step);
			border-end-start-radius: var(--so-radius-lg);
			border-end-end-radius: var(--so-radius-lg);
		}
		.hero__figure:where(.hero:not(.hero--carded) .hero__figure) {
			min-height: 100%;
		}
		/* A landscape picture beside the words runs off the page's edge. */
		.hero__figure:where(.hero--frame-space .hero__figure) {
			width: calc(100% + var(--hero-edge));
			aspect-ratio: 4 / 3;
			min-height: max(33rem, 100% - var(--hero-step));
			margin-inline-end: calc(-1 * var(--hero-edge));
			border-end-end-radius: 0;
		}

		/* Its words have the narrower column: a heavy face is held to a size whose longest words still fit it. */
		.hero__heading:where(.hero--layout-media-start:not(.hero--bare) .hero__heading) {
			font-size: min(var(--so-text-display-size), 5cqw);
		}
		:where(.hero--layout-media-start:not(.hero--bare)) .hero__content {
			grid-column: var(--hero-line) / -1;
			padding-inline-start: var(--so-space-lg);
		}
		.hero__card:where(.hero--layout-media-start.hero--carded:not(.hero--bare) .hero__card) {
			grid-column: calc(var(--hero-line) - 1) / -1;
			margin-inline: 0;
		}
		:where(.hero--layout-media-start:not(.hero--bare, .hero--carded)) .hero__card {
			grid-column: var(--hero-line) / -1;
			padding-inline-start: var(--so-space-lg);
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure:where(.hero--layout-media-start.hero--frame-space .hero__figure) {
			margin-inline: calc(-1 * var(--hero-edge)) 0;
			border-end-start-radius: 0;
			border-end-end-radius: var(--so-radius-lg);
		}

		/* Upright: the picture fills its half of the opening, from the header to the foot and out to the page's edge, and
		   the appointment card lies across its lower third, a step out over the words' ground and below it. */
		.hero:where(.hero--layout-upright.hero--carded:not(.hero--bare)) {
			--hero-tail: var(--so-space-2xl);
		}
		.hero__content:where(.hero--layout-upright.hero--carded:not(.hero--bare) .hero__content) {
			grid-row: 1 / -1;
			align-self: center;
			padding-block: var(--so-space-2xl) calc(var(--so-space-2xl) + var(--hero-tail));
			padding-inline-end: var(--so-space-lg);
		}
		.hero__figure:where(.hero--layout-upright.hero--carded .hero__figure) {
			width: calc(100% + var(--hero-edge));
			aspect-ratio: auto;
			height: clamp(36rem, 50cqw, 48rem);
			min-height: 0;
			margin-block-end: var(--hero-tail);
			margin-inline-end: calc(-1 * var(--hero-edge));
			border-radius: 0;
		}
		:where(.hero--layout-upright.hero--carded .hero__figure) :global(.hero__media) {
			object-position: 50% 12%;
		}
		.hero__card:where(.hero--layout-upright.hero--carded:not(.hero--bare) .hero__card) {
			grid-row: 1 / -1;
			grid-column: var(--hero-line) / -1;
			align-self: end;
			margin-inline-start: calc(-1 * var(--so-space-2xl));
		}

		/* Panorama: centred words, the picture from edge to edge beneath them, the card across its foot. */
		.hero:where(.hero--layout-panorama:not(.hero--bare)) {
			--hero-tail: 16rem;
		}
		:where(.hero--layout-panorama:not(.hero--bare)) .hero__container {
			grid-template-rows: auto auto auto;
		}
		.hero__content:where(.hero--layout-panorama:not(.hero--bare) .hero__content) {
			grid-column: 1 / -1;
			align-items: center;
			padding-block: var(--so-space-lg);
			text-align: center;
		}
		.hero__lead:where(.hero--layout-panorama:not(.hero--bare) .hero__lead) {
			max-width: none;
		}
		.hero__figure:where(.hero--layout-panorama .hero__figure) {
			grid-row: 2 / -1;
			grid-column: 1 / -1;
			aspect-ratio: auto;
			width: calc(100% + 2 * var(--hero-edge));
			height: clamp(23rem, 33cqw, 40rem);
			min-height: 0;
			margin-inline: calc(-1 * var(--hero-edge));
			margin-block-end: var(--hero-step);
			border-radius: 0;
		}
		.hero__card:where(.hero--layout-panorama:not(.hero--bare) .hero__card) {
			grid-row: 3;
			grid-column: 1 / -1;
			justify-self: center;
			width: 100%;
			margin-inline: 0;
		}

		/* Headline: the words run the full width; beneath them the card stands at the start and the picture runs off the
		   far edge, the card a column onto it. */
		:where(.hero--layout-headline:not(.hero--bare)) .hero__container {
			grid-template-rows: auto minmax(0, 1fr) auto;
		}
		.hero__content:where(.hero--layout-headline:not(.hero--bare) .hero__content) {
			grid-column: 1 / -1;
			padding-block: var(--so-space-lg) var(--so-space-md);
		}
		:where(.hero--layout-headline:not(.hero--bare) .hero__container) > .hero__lead {
			grid-row: 2;
			grid-column: 1 / span round(max(1, var(--hero-columns) / 3), 1);
			margin-block: 0 var(--so-space-lg);
		}
		.hero__heading:where(.hero--layout-headline:not(.hero--bare) .hero__heading) {
			max-width: none;
		}
		.hero__card:where(.hero--layout-headline.hero--carded:not(.hero--bare) .hero__card) {
			grid-row: 3;
			grid-column: 1 / span round(max(1, var(--hero-columns) * 5 / 12), 1);
			align-self: end;
			margin: 0;
		}
		.hero__figure:where(.hero--layout-headline .hero__figure) {
			grid-row: 2 / -1;
			grid-column: span round(max(1, var(--hero-columns) * 9 / 12), 1) / -1;
			width: calc(100% + var(--hero-edge) - var(--so-space-xl));
			aspect-ratio: auto;
			height: 0;
			min-height: max(clamp(25rem, 34cqw, 38rem), 100% - var(--hero-step));
			margin-inline: var(--so-space-xl) calc(-1 * var(--hero-edge));
			margin-block-end: var(--hero-step);
			border-radius: 0;
			border-start-start-radius: var(--so-radius-lg);
			border-end-start-radius: var(--so-radius-lg);
			clip-path: polygon(var(--so-space-picture-slant, 0px) 0, 100% 0, 100% 100%, 0 100%);
		}
	}

	@media (min-width: 1024px) {
		.hero__figure:where(.hero--layout-headline .hero__figure:dir(rtl)) {
			clip-path: polygon(0 0, calc(100% - var(--so-space-picture-slant, 0px)) 0, 100% 100%, 0 100%);
		}
	}

	/* Card over picture: the picture runs off the page's start edge, and the card, words and all, stands over its far side and hangs from its foot. */
	.hero__figure:where(.hero--plated .hero__figure) {
		order: -1;
	}
	.hero__content:where(.hero--plated .hero__content) {
		padding: 0;
	}
	.hero__heading:where(.hero--plated .hero__heading) {
		font-size: var(--so-text-h1-size);
	}
	@media (min-width: 1024px) {
		.hero__card:where(.hero--plated .hero__card) {
			grid-row: 1 / -1;
			grid-column: span round(max(1, var(--hero-columns) / 2), 1) / -1;
			gap: var(--so-space-lg);
			margin: var(--so-space-xl) 0 0;
		}
		.hero__figure:where(.hero--plated .hero__figure) {
			grid-row: 1 / -1;
			grid-column: 1 / span round(max(1, var(--hero-columns) * 9 / 12), 1);
			width: calc(100% + var(--hero-edge));
			aspect-ratio: auto;
			min-height: max(34rem, 100% - var(--so-space-2xl));
			margin-inline: calc(-1 * var(--hero-edge)) 0;
			border-radius: 0 0 var(--so-radius-lg) 0;
		}
	}

	/* No picture: the copy takes the first columns and the card stands in the last four, crossing the ground's foot. */
	@media (min-width: 1024px) {
		:where(.hero--bare.hero--carded) .hero__container {
			grid-template-rows: auto;
		}
		.hero__content:where(.hero--bare.hero--carded .hero__content) {
			padding-block: var(--so-space-3xl) calc(var(--hero-tail) + var(--so-space-lg));
		}
		.hero__card:where(.hero--bare.hero--carded .hero__card) {
			grid-row: 1;
			grid-column: min(var(--hero-columns), calc(var(--hero-line) + 1)) / -1;
			align-self: end;
		}
		/* Centred words stay centred, the card lying across the ground's foot beneath them. */
		.hero__content:where(.hero--layout-panorama.hero--bare.hero--carded .hero__content) {
			grid-row: 1;
			grid-column: 1 / -1;
			align-items: center;
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
			text-align: center;
		}
		.hero__card:where(.hero--layout-panorama.hero--bare.hero--carded .hero__card) {
			grid-row: 2;
			grid-column: 1 / -1;
			width: 100%;
		}
	}

	/* A short lift-in as the page opens, about 200ms, never in the editor's Edit view or for those who ask for less
	   motion. The card follows the copy by a beat. */
	@media (prefers-reduced-motion: no-preference) {
		:where(.hero--rise) :is(.hero__content, .hero__card) {
			animation: hero-rise 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
		}
		:where(.hero--rise) .hero__card {
			animation-delay: 60ms;
		}
		@keyframes hero-rise {
			from {
				opacity: 0;
				translate: 0 6px;
			}
		}
	}
</style>
