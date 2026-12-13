<script>
	/**
	 * The service guide. A heading, then a panel for each service, built like a small visit card: a picture (3:2, when it
	 * has one), the service's name, what it is and who it suits, then a tinted foot holding what a visitor wants before
	 * they ask: the person they would usually see (a small square portrait and a name), how long it takes and in what
	 * format (on the theme's accent-washed icon tiles), and the way in. The link's target covers the whole panel. Each
	 * detail leaves cleanly when it is empty, so a service with only a name and a sentence is still a complete panel. In
	 * two columns a lone last panel runs the full width, its foot beside its text. The List layout drops the panels for
	 * hairline rows, for a long menu of services compared by their details. An entry with nothing to show is left out,
	 * and a guide with none is left out of the page; the editor's Edit (so_editing) keeps them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How we can help',
		headingLevel = 'h2',
		lead = 'Each service starts with a conversation. Here is what we offer, who it suits and what to expect.',
		suitsLabel = 'Who it suits',
		personLabel = 'Usually with',
		items,
		showIcons = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each service's title sits one level below the section's heading (Heading 6 at most); with
	 * the section's heading cleared it takes that heading's level itself, so the outline skips none either way. */
	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const panels = $derived(variant_layout !== 'list');
	/** A service with something to show: a name, words, a picture or a detail. */
	const usable = (item) =>
		has(item?.title) || has(item?.description) || has(item?.suits) || (panels && has(item?.image)) ||
		has(item?.duration) || has(item?.format) || has(item?.person) || (has(item?.linkLabel) && has(item?.link));
	/** The services a visitor sees; in the editor's Edit every entry stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || usable(item)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00A0\u202F]*[–—-][ \t\u00A0\u202F]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- A guide with no service to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, !hasIntro && 'features--bare', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<!-- role="list": the reset's list-style: none would otherwise cost the list its count in Safari. -->
			<ul role="list" class={['features__grid', so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const pictured = panels && has(item.image)}
						{@const linked = has(item.linkLabel) && has(item.link)}
						{@const facts = has(item.duration) || has(item.format)}
						{@const footed = facts || has(item.person) || linked}
						<li class={['features__card', panels && 'so-surface', pictured && 'features__card--pictured', linked && 'features__card--linked', !footed && 'features__card--footless', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if pictured}
								<span class="features__frame">
									<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</span>
							{/if}
							{#if has(item.title) || has(item.description) || has(item.suits) || (!pictured && showIcons && panels && has(item.icon))}
							<div class={['features__body', so_o?.cardBody]}>
								{#if !pictured && showIcons && panels && has(item.icon)}
									<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
								{/if}
								{#if has(item.title)}
									<svelte:element this={itemHeading} id={`${uid}-${item.id}-title`} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
								{#if has(item.suits)}
									<p class="features__suits"><span class="features__suits-label">{suitsLabel}</span> <span data-so-text={so_text?.('items.suits', item.id)}>{@render prose(item.suits)}</span></p>
								{/if}
							</div>
							{/if}
							{#if footed}
								<div class={['features__details', so_o?.cardDetails]}>
									{#if facts}
										<ul role="list" class="features__facts">
											{#if has(item.duration)}<li class="features__fact"><SoIcon name="clock" class="features__fact-icon" /><span data-so-text={so_text?.('items.duration', item.id)} class="features__fact-label"><bdi>{@render prose(item.duration)}</bdi></span></li>{/if}
											{#if has(item.format)}<li class="features__fact"><SoIcon name="layers" class="features__fact-icon" /><span data-so-text={so_text?.('items.format', item.id)} class="features__fact-label"><bdi>{@render prose(item.format)}</bdi></span></li>{/if}
										</ul>
									{/if}
									{#if has(item.person) || linked}
										<div class="features__way">
											{#if has(item.person)}
												<p class="features__person">
													{#if has(item.personImage)}<SoImage image={item.personImage} sizes="96px" class="features__portrait" />{/if}
													<span class="features__person-text"><span class="features__person-label">{personLabel}</span> <span data-so-text={so_text?.('items.person', item.id)} class="features__person-name">{item.person}</span></span>
												</p>
											{/if}
											{#if linked}
												<!-- Named by its own words, then the service's name, so a list of links says where each one goes. -->
												<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link" id={`${uid}-${item.id}-link`} aria-labelledby={has(item.title) ? `${uid}-${item.id}-link ${uid}-${item.id}-title` : undefined}>{item.linkLabel}</SoLink>
											{/if}
										</div>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.features {
		/* The ring sits outside the card. Take its colour here, before a light card resets the surface ink. */
		--features-ring: var(--so-surface-ink, var(--so-color-focus));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.features:where(.features--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.features__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.features__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__eyebrow {
		color: var(--so-color-accent);
	}
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Container's split, in the sticky-split layout: how many of twelve columns the heading takes beside the panels
	   (desktop up, on the site's grid). The heading stays in view while the panels pass. Below that the heading stands
	   above the panels, which run two across, so it is never squeezed into a narrow rail. */
	.features__inner {
		--features-split: 5;
	}
	@media (min-width: 1024px) {
		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro {
			grid-column: 1 / span var(--features-span);
			max-width: none;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: calc(var(--features-span) + 1) / -1;
		}
	}

	/* The panels: one column on a phone, two on a tablet, three on a desktop. Each panel spans three rows of the grid
	   (picture, words, foot) and takes them as a subgrid, so the feet in a row of panels start on one line whatever
	   each one holds. */
	.features__grid {
		--features-lone-picture-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		row-gap: 0;
		margin-block-end: calc(var(--so-space-md) * -1);
	}
	:where(.features--bare.features--layout-sticky-split) .features__grid {
		grid-column: 1 / -1;
	}
	@media (min-width: 768px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			margin-block-end: calc(var(--so-space-lg) * -1);
		}
	}
	@media (min-width: 1024px) {
		.features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-two-columns, .features--layout-sticky-split) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* A panel: a white visit card on a tint or the page, hairline rather than shadow. The picture runs to its edges; the
	   name, the words and who it suits come first, the tinted foot last. */
	.features__card {
		position: relative;
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		row-gap: 0;
		min-width: 0;
		margin-block-end: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (min-width: 768px) {
		.features__card {
			margin-block-end: var(--so-space-lg);
		}
	}
	/* The picture's own box takes the shared row: without one, Firefox sizes the row by the photograph's natural height.
	   Where a panel places the picture itself (below), the box steps aside. */
	.features__frame {
		display: block;
		grid-row: 1;
		min-width: 0;
	}
	:where(.features__card) :global(.features__image) {
		grid-row: 1;
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
		border-start-start-radius: calc(var(--so-radius-md) - 1px);
		border-start-end-radius: calc(var(--so-radius-md) - 1px);
	}
	.features__body {
		grid-row: 2;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
	}
	/* A panel with no foot still stretches to its neighbours', so a row keeps one bottom edge; its words sit at the top. */
	.features__card:where(.features__card--footless) {
		display: flex;
		flex-direction: column;
	}
	/* A guide that pictures some services and not others gives up the shared rows (a picture's row would leave the
	   unpictured panels' words floating under an empty band): each panel stacks its own picture, words and foot, and
	   the panels of a row still stretch to one height, the white words taking the slack, so the tinted feet end on one
	   line. Panels alike (all pictured, or none) keep the shared rows. */
	.features__card:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > :not(.features__card--footless)) {
		display: flex;
		flex-direction: column;
	}
	.features__body:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > * > *) {
		flex: 1 0 auto;
	}
	.features__details:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > * > *) {
		margin-block-start: auto;
	}
	/* Without a picture the words start at the panel's top edge. */
	.features__body:where(.features__card:not(.features__card--pictured) > *) {
		grid-row: 1 / span 2;
	}
	/* An icon, when the panel shows one, a plain line mark in the brand colour as the practical facts have. */
	:where(.features__body) :global(.features__icon) {
		width: 1.75em;
		height: 1.75em;
		margin-block-end: var(--so-space-sm);
		color: var(--so-color-brand);
	}
	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		hyphens: manual;
	}
	.features__text {
		max-width: 27em;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	/* Who it suits, the same everywhere Solway lists services: a small label in the brand colour, then the words at
	   reading size, as weighty as the description above it, since it is what tells one service from the next. */
	.features__suits {
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		text-wrap: pretty;
	}
	.features__suits-label {
		display: block;
		color: var(--so-color-brand);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}

	/* The foot: the visit card's practical half, on a soft tint under a hairline. How long and in what format first,
	   then one line with who you would see at the start and the way in at the end. When the feet of a row are taller
	   than one needs, its facts stay at the top and the way in goes to the bottom, so both line up across the row. */
	.features__details {
		grid-row: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
		border-end-start-radius: calc(var(--so-radius-md) - 1px);
		border-end-end-radius: calc(var(--so-radius-md) - 1px);
		background: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-surface));
	}
	/* With nothing but the way in, the foot is no foot: the link sits under the words, untinted. */
	.features__details:where(:not(:has(.features__person, .features__facts))) {
		padding-block-start: 0;
		border-block-start: 0;
		background: none;
	}
	/* The practical facts: each icon on Solway's small accent-washed tile, the words beside it on the tile's middle.
	   Side by side when the space allows two 10rem columns, stacked when it does not; since that depends on the width
	   alone, every panel or row in a section sets them the same way. */
	.features__facts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
		max-width: 30rem;
		gap: var(--so-space-xs) var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.features__fact {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.features__fact-label {
		min-width: 0;
	}
	:where(.features__fact) :global(.features__fact-icon) {
		flex: none;
		width: 1.25em;
		height: 1lh;
		color: var(--so-color-brand);
	}
	/* The way in: who you would see (a small square portrait, the theme's 1:1 for a small team entry, beside "Usually
	   with" and a name) at the start, the link at the end, both a fingertip tall; they wrap onto two lines when the
	   panel is narrow. */
	.features__way {
		margin-block-start: auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.features__person {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-width: 0;
		min-height: 2.75rem;
	}
	:where(.features__person) :global(.features__portrait) {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-sm);
	}
	.features__person-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.features__person-label {
		color: var(--so-color-muted);
	}
	.features__person-name {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* The link's target is stretched over the whole panel (the text link's arrow is its ::after, so the stretch is the
	   ::before). The focus ring goes round the panel, in the section's own ink on a dark ground. */
	/* The base keeps a text link inline-block (so a wrapped label keeps its arrow on its last word); the padding makes
	   it a fingertip tall with its words on the box's middle, level with the portrait beside it, and the negative
	   margin gives that height back to the layout, so a link on a line of its own sits as close to the foot's edge as
	   the first fact does to the other. */
	:where(.features__way) :global(.features__link) {
		padding-block: max(0px, calc((2.75rem - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 2.75rem) / 2));
	}
	:where(.features__card--linked) :global(.features__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--so-radius-md);
	}
	:where(.features__card--linked) :global(.features__link):where(:focus-visible) {
		outline: none;
	}
	:where(.features__card--linked) :global(.features__link):where(:focus-visible)::before {
		outline: 2px solid var(--features-ring);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.features__card:where(.features__card--linked:hover) {
			border-color: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-border));
		}
		:where(.features__card--linked:hover) :global(.features__link) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	/* A press shows on the words, without movement, on any theme: a transformed link becomes the box its stretched
	   target is drawn in, so a press that scaled it would pull the target in from the panel's edges and the release
	   would miss. Important because a host theme's press rule (`:is(a, button).so-btn:active`) outweighs one class. */
	:where(.features__card--linked) :global(.features__link:where(:active)) {
		transform: none !important;
	}
	/* The pressed underline comes after the hover rule, so it wins while both apply. */
	:where(.features__card--linked:active) :global(.features__link) {
		text-decoration: underline;
		text-decoration-thickness: max(2px, 0.125em);
		text-underline-offset: 0.2em;
	}

	/* Side by side, a pictured panel in such a guide opens with its picture small (the theme's 1:1 for a small entry, as
	   a team's compact card does) beside the service's name, so every name in a row starts on one line and no
	   unpictured panel is left with a picture's height of white. The words run the full width beneath; the tinted
	   foot still ends on the row's line. On a phone, one panel to a row, the picture keeps its full width. A lone
	   panel (below) sets its own picture beside its words instead. */
	@media (min-width: 768px) {
		.features__card:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured) {
			display: grid;
			grid-template-columns: var(--so-space-lg) 4.5rem minmax(0, 1fr) var(--so-space-lg);
			grid-template-rows: var(--so-space-lg) auto auto auto minmax(var(--so-space-lg), 1fr) auto;
		}
		:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured) .features__frame {
			display: contents;
		}
		:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured) :global(.features__image) {
			grid-column: 2;
			grid-row: 2;
			align-self: start;
			aspect-ratio: 1;
			border-radius: var(--so-radius-sm);
		}
		.features__body:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured > *) {
			display: contents;
		}
		.features__title:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured *) {
			grid-column: 3 / -2;
			grid-row: 2;
			align-self: start;
			padding-inline-start: var(--so-space-md);
		}
		.features__text:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured *) {
			grid-column: 2 / -2;
			grid-row: 3;
			margin-block-start: var(--so-space-md);
		}
		.features__suits:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured *) {
			grid-column: 2 / -2;
			grid-row: 4;
			margin-block-start: var(--so-space-md);
		}
		.features__details:where(.features__grid:has(> .features__card--pictured):has(> .features__card:not(.features__card--pictured)) > .features__card--pictured > *) {
			grid-column: 1 / -1;
			grid-row: 6;
		}
	}

	/* A lone panel (the only one, or the last of an odd number wherever the panels run two across: the two-column and
	   sticky-split layouts from tablet up, the default layout on a tablet) runs the full width. Its words take two
	   columns, the name and what it is in the first and who it suits in the second, each starting where the panels
	   above start their words; the foot runs under both, how long and how in the first column, who you would see and
	   the way in the second. With a picture, the picture takes the first half and the rest the second. The same rules
	   twice: from tablet up for the layouts that stay two across, and on a tablet alone for the default layout, which
	   runs three across from desktop up. */
	@media (min-width: 768px) {
		.features__card:where(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)) {
			--features-lone-gap: calc(var(--so-space-lg) * 3 + 2px);
			grid-column: 1 / -1;
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__body:where(:has(> .features__suits)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-flow: dense;
			align-content: start;
			column-gap: var(--features-lone-gap);
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__suits {
			grid-column: 2;
			grid-row: 1 / span 3;
			margin: 0;
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__details {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			column-gap: var(--features-lone-gap);
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__way {
			grid-column: 2;
			margin-block-start: 0;
		}
		/* With no facts to fill the first column, who you would see starts at the panel's edge. */
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__way:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)) :global(.features__link) {
			margin-inline-start: auto;
		}
		/* With a picture: the picture in the first half, the words and the foot in the second (in a guide that pictures
		   only some services too, so the small-picture arrangement above is set back here). */
		.features__card:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) {
			display: grid;
			grid-row: span 1;
			grid-template-rows: 1fr auto;
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--features-lone-picture-share) / 12) minmax(0, 1fr);
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) .features__frame {
			display: contents;
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) :global(.features__image) {
			grid-row: 1 / -1;
			grid-column: 1;
			align-self: stretch;
			height: 100%;
			aspect-ratio: auto;
			min-height: 14rem;
			border-radius: 0;
			border-start-start-radius: calc(var(--so-radius-md) - 1px);
			border-end-start-radius: calc(var(--so-radius-md) - 1px);
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) .features__body {
			display: flex;
			grid-row: 1;
			grid-column: 2;
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) .features__title {
			align-self: auto;
			padding-inline-start: 0;
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) .features__text {
			margin-block-start: 0;
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) .features__suits {
			margin-block-start: var(--so-space-xs);
		}
		:where(:is(.features:not(.features--layout-list) .features__card:only-child, :is(.features--layout-two-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd)).features__card--pictured) .features__details {
			grid-row: 2;
			grid-column: 2;
			border-end-start-radius: 0;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.features__card:where(.features--layout-default .features__card:last-child:nth-child(odd)) {
			--features-lone-gap: calc(var(--so-space-lg) * 3 + 2px);
			grid-column: 1 / -1;
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__body:where(:has(> .features__suits)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-flow: dense;
			align-content: start;
			column-gap: var(--features-lone-gap);
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__suits {
			grid-column: 2;
			grid-row: 1 / span 3;
			margin: 0;
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__details {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			column-gap: var(--features-lone-gap);
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__way {
			grid-column: 2;
			margin-block-start: 0;
		}
		/* With no facts to fill the first column, who you would see starts at the panel's edge. */
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)):not(.features__card--pictured)) .features__way:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.features--layout-default .features__card:last-child:nth-child(odd)) :global(.features__link) {
			margin-inline-start: auto;
		}
		/* With a picture: the picture in the first half, the words and the foot in the second (in a guide that pictures
		   only some services too, so the small-picture arrangement above is set back here). */
		.features__card:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) {
			display: grid;
			grid-row: span 1;
			grid-template-rows: 1fr auto;
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--features-lone-picture-share) / 12) minmax(0, 1fr);
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) .features__frame {
			display: contents;
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) :global(.features__image) {
			grid-row: 1 / -1;
			grid-column: 1;
			align-self: stretch;
			height: 100%;
			aspect-ratio: auto;
			min-height: 14rem;
			border-radius: 0;
			border-start-start-radius: calc(var(--so-radius-md) - 1px);
			border-end-start-radius: calc(var(--so-radius-md) - 1px);
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) .features__body {
			display: flex;
			grid-row: 1;
			grid-column: 2;
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) .features__title {
			align-self: auto;
			padding-inline-start: 0;
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) .features__text {
			margin-block-start: 0;
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) .features__suits {
			margin-block-start: var(--so-space-xs);
		}
		:where(:is(.features--layout-default .features__card:last-child:nth-child(odd)).features__card--pictured) .features__details {
			grid-row: 2;
			grid-column: 2;
			border-end-start-radius: 0;
		}
	}

	/* On a phone the panel tightens a step, so five services are not five screens. */
	@media (max-width: 479.98px) {
		.features__body {
			padding: var(--so-space-md) var(--so-space-md) var(--so-space-md);
		}
		.features__details {
			padding-inline: var(--so-space-md);
		}
		.features__details:where(:has(.features__person, .features__facts)) {
			padding-block: var(--so-space-sm);
		}
		/* Who you would see, then the way in beneath, in every panel alike. */
		.features__way {
			flex-direction: column;
			align-items: start;
		}
	}

	/* The List layout: no panels. Hairline rows for a longer menu compared by its details: the name, what it is and who
	   it suits at the start, the facts and the way in in a column at the end, untinted. The whole row is the link. */
	:where(.features--layout-list) .features__grid {
		display: block;
		margin: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.features--layout-list) .features__card {
		display: grid;
		grid-template-rows: none;
		gap: var(--so-space-sm) var(--so-space-xl);
		margin: 0;
		padding-block: var(--so-space-lg);
		background: none;
		color: inherit;
		border: 0;
		border-radius: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.features--layout-list) .features__body {
		grid-row: auto;
		padding: 0;
	}
	:where(.features--layout-list) .features__details {
		grid-row: auto;
		gap: var(--so-space-xs);
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
	}
	:where(.features--layout-list) .features__way {
		justify-content: start;
	}
	:where(.features--layout-list) :global(.features__link)::before {
		border-radius: 0;
	}
	@media (hover: hover) {
		:where(.features--layout-list) .features__card:where(.features__card--linked:hover) {
			border-color: color-mix(in srgb, currentColor 16%, transparent);
			background: color-mix(in srgb, var(--so-color-surface) 45%, transparent);
		}
		:where(.features--layout-list.features--tone-inverse) .features__card:where(.features__card--linked:hover) {
			background: color-mix(in srgb, var(--so-color-on-inverse) 8%, transparent);
		}
	}
	/* From tablet the rows share two columns: the words, and the details at the end, as wide as the widest row's details
	   need (up to 20rem), so the lengths and formats line up down the list with no empty strip beside them. A row with
	   no details gives its words both columns. */
	@media (min-width: 768px) {
		:where(.features--layout-list) .features__grid {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(20rem);
			column-gap: var(--so-space-xl);
		}
		:where(.features--layout-list) .features__card {
			grid-column: 1 / -1;
			grid-row: auto;
			grid-template-columns: subgrid;
			align-items: start;
		}
		.features__body:where(.features--layout-list .features__card--footless > *) {
			grid-column: 1 / -1;
		}
		:where(.features--layout-list) .features__details {
			padding-block-start: 0.3em;
		}
		/* Stacked, so a column of rows lines its lengths and formats up. */
		:where(.features--layout-list) .features__facts {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* From desktop a row reads across: the name, what it is and who it suits, the details and the way in. */
	@media (min-width: 1024px) {
		:where(.features--layout-list) .features__body:where(:has(> .features__title):has(> :is(.features__text, .features__suits))) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-auto-flow: dense;
			align-content: start;
			column-gap: var(--so-space-xl);
		}
		:where(.features--layout-list) .features__title {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		:where(.features--layout-list) :is(.features__text, .features__suits) {
			grid-column: 2;
		}
		:where(.features--layout-list .features__body) :global(.features__icon) {
			grid-column: 1;
		}
	}
	@media (max-width: 767.98px) {
		:where(.features--layout-list) .features__card {
			padding-block: var(--so-space-md);
		}
	}
	/* On a phone a List row's facts stand one to a line, so a long format is not squeezed beside a short length; from
	   480px they are two fixed columns, the length a little narrower than the format, so every row puts the format in
	   the same place. */
	@media (max-width: 479.98px) {
		:where(.features--layout-list) .features__facts {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (min-width: 480px) and (max-width: 767.98px) {
		:where(.features--layout-list) .features__facts:where(:has(> li + li)) {
			grid-template-columns: minmax(0, 9fr) minmax(0, 11fr);
		}
	}
	/* On a dark ground the rows keep the section's own ink: hairlines a step firmer, the labels, glyphs and tiles in the
	   light ink rather than the accent. */
	:where(.features--layout-list.features--tone-inverse) .features__grid,
	:where(.features--layout-list.features--tone-inverse) .features__card {
		border-color: color-mix(in srgb, currentColor 26%, transparent);
	}
	:where(.features--layout-list.features--tone-inverse) .features__text,
	:where(.features--layout-list.features--tone-inverse) .features__person-label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.features--layout-list.features--tone-inverse) .features__suits-label {
		color: var(--so-color-on-inverse);
	}
	:where(.features--layout-list.features--tone-inverse) :global(.features__fact-icon) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		color: var(--so-color-on-inverse);
	}
</style>
