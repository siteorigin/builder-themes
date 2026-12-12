<script>
	/**
	 * Split hero, Solway's opening for a service. The heading names the service and who it is for, and a lead says what
	 * happens next. Below them sits the visit card: the practical facts of a visit (where, how long, how) and the
	 * appointment actions gathered into one white card, the same material as the closing appointment panel (cta.banner),
	 * so a page opens and closes on the same object. On a wide screen the card crosses from the copy onto the lower edge
	 * of the portrait (4:5) or the picture of the space (5:4) beside it; on a phone and a tablet the picture follows it,
	 * its frame tucked under the card's lower edge. With no picture the section is one tinted panel and the card stands
	 * beside the copy, so there is never an empty box: a photograph is the owner's to add.
	 *
	 * The strip option drops the card for a quieter opening (an inner page, a second hero): the facts become a ruled
	 * line above the actions. Facts left empty vanish; with none, the actions sit under the lead on their own. An action
	 * waits for both its words and its link, and a hero with nothing to show is left out of the page; the editor's Edit
	 * (so_editing) keeps it, to be filled.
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
		variant_tone = 'default',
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
	// A hero with nothing to show is left out of the page; the editor's Edit (so_editing) keeps it, to be filled.
	const shown = $derived(so_editing || hasCopy || shownFacts.length > 0 || acts || pictured);
</script>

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
		!pictured && 'hero--bare',
		!pictured && !shownFacts.length && 'hero--plain',
		!so_editing && 'hero--rise',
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
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shownFacts.length || acts}
			<!-- The visit card: a light surface of its own (so-surface), whatever the section's tone. -->
			<div class={['hero__card', carded && 'so-surface', so_o?.card]}>
				{#if shownFacts.length}
					<ul class={['hero__facts', so_o?.facts]}>
						{#each facts ?? [] as fact (fact.id)}
							{#if shownFacts.includes(fact)}
								<li class={['hero__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									{#if has(fact.icon)}<SoIcon name={fact.icon} class={['hero__fact-icon', so_o?.factIcon]} />{/if}
									<span data-so-text={so_text?.('facts.label', fact.id)} class="hero__fact-label">{fact.label}</span>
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
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<!-- The picture takes about 42% of the content width from desktop up, and the whole width below. -->
				<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 480px, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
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

	/* The Container part: the copy, the card and the picture, a column on a phone and a tablet. From desktop its split
	   is how many of twelve columns the copy takes beside the picture; the owner drags it between the two. */
	.hero__container {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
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
		max-width: 17em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 86%, transparent);
	}

	/* The Card part: the facts, then the actions. Without facts (or in the strip option) it is only a group; with
	   them it is the visit card, a white surface with a hairline and the theme's one resting shadow, lifted above the
	   picture it overlaps. Its inside follows its own width, not the screen's. */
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
		gap: var(--so-space-xs);
		padding: var(--so-space-xs) var(--so-space-md) var(--so-space-sm);
		border: 1px solid color-mix(in srgb, var(--so-color-border) 70%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	/* On the dark tone the light card already has its edge, so it rests flat. */
	:where(.hero--carded.hero--tone-inverse) .hero__card {
		border-color: transparent;
		box-shadow: none;
	}

	/* The practical facts: an icon on its small accent-washed tile and the words, tabular figures so a duration or a
	   price stays steady. In a narrow card they are rows a hairline apart. */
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
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	:where(.hero--carded) .hero__fact {
		padding-block: var(--so-space-xs);
	}
	/* The words' first line sits on the middle of the icon's tile (2.05em tall), however many lines they run to, and
	   a fact that wraps does so evenly rather than leaving one word on a line of its own. */
	.hero__fact-label {
		padding-block-start: max(0px, calc((2.05em - 1lh) / 2));
		text-wrap: balance;
	}
	.hero__fact:where(.hero--carded .hero__fact + .hero__fact) {
		border-block-start: 1px solid var(--so-color-border);
	}
	/* Solway's mark: each fact's icon on a small softly squared tile washed with the warm accent, the one place the
	   accent meets a light ground. */
	:where(.hero__fact) :global(.hero__fact-icon) {
		flex: none;
		box-sizing: content-box;
		width: 1.15em;
		height: 1.15em;
		padding: 0.45em;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--so-color-brand-strong) 12%, transparent);
		color: var(--so-color-brand-strong);
	}
	:where(.hero--tone-inverse:not(.hero--carded)) :global(.hero__fact-icon) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
		color: var(--so-color-accent);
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
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}
	/* In the card the secondary is a quiet text link beside the one button, its target still 44px tall. */
	:where(.hero__actions) :global(.hero__action--quiet) {
		width: fit-content;
		min-inline-size: 44px;
		min-block-size: 44px;
		padding-block: max(0.2em, calc((44px - 1lh) / 2));
	}

	/* On a phone the card tightens a step, so the photograph's subject comes up the first screen: the fact rows (words,
	   not targets) take a smaller step apart and the two actions sit closer, each still a fingertip tall. */
	@media (max-width: 479.98px) {
		:where(.hero--carded) .hero__fact {
			padding-block: var(--so-space-2xs);
		}
		.hero__actions {
			gap: var(--so-space-xs);
		}
	}

	/* A card wide enough sets its facts side by side, a hairline between them, and its actions in a row beneath a
	   hairline of their own. Each fact takes the room its words need, so a long one has what a short one leaves; the
	   first starts and the last ends on the card's own padding. */
	@container hero-card (min-width: 30rem) {
		.hero__facts {
			display: grid;
			grid-auto-columns: minmax(min-content, auto);
			grid-auto-flow: column;
		}
		.hero__fact {
			padding-inline: var(--so-space-md);
		}
		.hero__fact:where(:first-child) {
			padding-inline-start: 0;
		}
		.hero__fact:where(:last-child) {
			padding-inline-end: 0;
		}
		.hero__fact:where(.hero--carded .hero__fact + .hero__fact) {
			border-block-start: 0;
			border-inline-start: 1px solid var(--so-color-border);
		}
		/* One fact sits beside the actions rather than above them. */
		.hero__facts:where(:has(> li:only-child)) {
			display: block;
		}
		/* Four facts are two by two, a hairline between the columns and between the rows. */
		.hero__facts:where(:has(> li:nth-child(4))) {
			grid-auto-flow: row;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.hero__fact:where(.hero__facts:has(> li:nth-child(4)) > li:nth-child(odd)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.hero__fact:where(.hero__facts:has(> li:nth-child(4)) > li:nth-child(even)) {
			padding-inline-end: 0;
		}
		.hero__fact:where(.hero__facts:has(> li:nth-child(4)) > li:nth-child(n + 3)) {
			border-block-start: 1px solid var(--so-color-border);
		}
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.hero__actions) :global(.hero__action) {
			width: fit-content;
		}
		/* Beside a single fact the actions need no rule of their own. */
		.hero__actions:where(.hero__facts:has(> li:only-child) ~ .hero__actions) {
			width: auto;
			padding-block-start: 0;
			border-block-start: 0;
		}
	}

	/* The picture container: a portrait on a phone is square and shows the whole face, then the frame the variant sets.
	   Under a visit card its top edge slides beneath the card (below). */
	.hero__figure {
		width: 100%;
		aspect-ratio: 1 / 1;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-brand) 10%, var(--so-color-surface-alt));
	}
	:where(.hero--carded) .hero__container {
		row-gap: var(--so-space-lg);
	}
	:where(.hero--frame-space) .hero__figure {
		aspect-ratio: 3 / 2;
	}
	:where(.hero__figure) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: cover;
		object-position: 50% 28%;
		border-radius: inherit;
	}
	:where(.hero--frame-space) :global(.hero__media) {
		object-position: 50% 50%;
	}

	/* Stacked (a phone and a tablet), the picture follows the visit card and its top edge slides a step beneath it,
	   inset by the same step on both sides so its corners are hidden under the card's straight edge. What slides
	   under is the frame, not the photograph: the step is padding, so the photograph starts at the card's edge and
	   nothing in it, a head least of all, is ever covered. The frame's ratio is the photograph's (the padding sits
	   outside it), so the step never flattens the picture. Its crop keeps the top of the picture for the same reason. */
	@media (max-width: 1023.98px) {
		:where(.hero--carded) .hero__figure {
			--hero-tuck: var(--so-space-lg);
			box-sizing: content-box;
			width: auto;
			margin-block-start: calc(-1 * var(--so-space-lg) - var(--hero-tuck));
			margin-inline: var(--so-space-lg);
			padding-block-start: var(--hero-tuck);
		}
		:where(.hero--carded .hero__figure) :global(.hero__media) {
			border-start-start-radius: 0;
			border-start-end-radius: 0;
			object-position: 50% 0%;
		}
	}

	/* Without a picture the whole container is the quiet tinted panel, so the section reads as an introduction rather
	   than as something missing. */
	:where(.hero--bare:not(.hero--plain)) .hero__container {
		--hero-pad-end: var(--so-space-md);
		padding: var(--so-space-lg) var(--so-space-md) var(--hero-pad-end);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-brand) 7%, var(--so-color-surface-alt));
	}
	:where(.hero--bare.hero--tone-muted:not(.hero--plain)) .hero__container {
		background: color-mix(in srgb, var(--so-color-brand) 8%, var(--so-color-background));
	}
	:where(.hero--bare.hero--tone-inverse:not(.hero--plain)) .hero__container {
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
	}
	/* With no picture the visit card crosses the panel's foot instead of the picture's edge: it hangs a step below the
	   panel, which keeps that step free beneath it. */
	:where(.hero--bare.hero--carded) .hero__container {
		--hero-hang: var(--so-space-xl);
		margin-block-end: var(--hero-hang);
	}
	:where(.hero--bare.hero--carded) .hero__card {
		margin-block-end: calc(-1 * var(--hero-pad-end, var(--so-space-md)) - var(--hero-hang, 0px));
	}

	@media (min-width: 768px) {
		/* On a tablet the picture runs under the copy at 4:3 (a space at 3:2), so it never grows taller than the page.
		   The card keeps to the copy's measure, unless a picture runs under it: then it spans the picture, which it
		   overhangs evenly on both sides. */
		.hero__figure {
			aspect-ratio: 4 / 3;
		}
		:where(.hero--frame-space) .hero__figure {
			aspect-ratio: 3 / 2;
		}
		:where(.hero--carded) .hero__card {
			max-width: 40rem;
			padding: var(--so-space-sm) var(--so-space-lg) var(--so-space-lg);
		}
		:where(.hero--carded:not(.hero--bare)) .hero__card {
			max-width: none;
		}
		/* A card holding a single fact lays the fact and the actions in one row. */
		:where(.hero--carded) .hero__card:where(:has(> .hero__facts > li:only-child):has(> .hero__actions)) {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			column-gap: var(--so-space-lg);
			padding-block: var(--so-space-md);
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
		/* On a tablet the panel keeps a step less air, so a three-column visit card keeps its facts to a line or two. */
		:where(.hero--bare:not(.hero--plain)) .hero__container {
			--hero-pad-end: var(--so-space-xl);
			padding: var(--so-space-xl);
		}
	}

	/* From desktop the copy and the picture sit side by side on the site's grid: the copy's share of twelve scaled to
	   the site's columns and rounded once, so the edges meet the grid's lines. The copy is the first row, the card the
	   second; the picture spans both, its foot a step above the card's, and the visit card reaches one column across
	   its edge. */
	@media (min-width: 1024px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			/* Without a card the copy and the actions are one block between two empty flexible rows, centred against the
			   picture; with a card they sit at the foot, the card meeting the picture's lower edge. */
			grid-template-rows: minmax(0, 1fr) auto auto minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
		}
		:where(.hero--carded) .hero__container {
			grid-template-rows: minmax(0, 1fr) auto;
		}
		/* Picture first is a picture's place: with no picture the copy always leads. */
		:where(.hero--layout-media-start:not(.hero--bare)) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__content {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--carded) .hero__content {
			grid-row: 1;
			align-self: end;
		}
		.hero__card {
			grid-row: 3;
			grid-column: 1 / var(--hero-line);
			align-self: start;
			margin-block-start: var(--so-space-xl);
		}
		/* The card's edge stands out into the margin by its own padding, so its words and buttons keep the copy's
		   start edge. */
		:where(.hero--carded) .hero__card {
			grid-row: 2;
			max-width: none;
			align-self: end;
			margin-block-start: var(--so-space-lg);
			margin-inline-start: calc(-1 * var(--so-space-lg));
		}
		:where(.hero--carded:not(.hero--bare)) .hero__card {
			grid-column: 1 / calc(var(--hero-line) + 1);
		}
		.hero__figure {
			grid-row: 1 / -1;
			grid-column: var(--hero-line) / -1;
			align-self: center;
			aspect-ratio: 4 / 5;
		}
		:where(.hero--carded) .hero__figure {
			align-self: end;
			margin-block: 0 var(--so-space-lg);
			margin-inline: 0;
		}
		/* A space (a room, a session) is 5:4 beside the copy: tall enough to hold its own against the words and the
		   card, and still wide enough that a scene of two people keeps them both in the frame. */
		:where(.hero--frame-space) .hero__figure {
			aspect-ratio: 5 / 4;
		}
		:where(.hero--layout-media-start:not(.hero--bare)) :is(.hero__content, .hero__card) {
			grid-column: var(--hero-line) / -1;
		}
		/* Picture first, the card reaches back one column over the picture, and its words and actions start where the
		   copy does: the inset is that column and its gutter, a share of the card's own width. */
		:where(.hero--layout-media-start.hero--carded:not(.hero--bare)) .hero__card {
			grid-column: calc(var(--hero-line) - 1) / -1;
			margin-inline: 0 calc(-1 * var(--so-space-lg));
			padding-inline-start: calc((100% + var(--so-grid-gutter)) / (var(--hero-span) + 1));
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}

		/* No picture: the copy takes the panel's first columns and the visit card stands in the rest, beside it. */
		:where(.hero--bare:not(.hero--plain)) .hero__container {
			--hero-pad-end: var(--so-space-3xl);
			padding: var(--so-space-3xl) var(--so-space-2xl);
		}
		:where(.hero--bare.hero--carded) .hero__container {
			--hero-hang: var(--so-space-2xl);
		}
		:where(.hero--bare.hero--carded) .hero__content {
			grid-column: 1 / var(--hero-line);
			align-self: center;
		}
		:where(.hero--bare.hero--carded) .hero__card {
			grid-row: 1 / -1;
			/* The empty track between them gives way before the card's last track does. */
			grid-column: min(var(--hero-columns), calc(var(--hero-line) + 1)) / -1;
			margin-inline: 0;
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
