<script>
	/**
	 * The people a visitor will meet, each one a small visit card in the hero card's language: a 4:5 portrait, the name
	 * and role, a short bio and any credentials the owner supplies, then a tinted foot holding what a nervous first-timer
	 * wants to know before they ask: what this person sees people for, the days they are in, and the way to them (a
	 * named link whose target covers the card). In a row of cards the names, the tinted feet and the links each start on
	 * one line. In a narrow place, or where only some people have portraits, each card opens with a small square portrait
	 * beside the name, so three people are not three screens and no name sits a portrait's height below another's.
	 *
	 * The other layouts have no cards. The roster is a compact directory read across, a hairline between people. Open
	 * hangs tall portraits at different heights, the words beneath. Centred has round portraits with the words down the
	 * middle. The profile layout sets one person's portrait beside
	 * their name, then the same practical details as one framed panel, then the full biography, for a solo practice or a lead practitioner; one
	 * person alone has the details on the visit card, crossing the portrait's foot as in the page's opening. Every
	 * detail leaves cleanly when it is empty; a person without a portrait starts with their name, with no empty frame.
	 * A person with nothing to show is left out, and a team with no one is left out of the page; the editor's Edit
	 * (so_editing) keeps them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The people you will see',
		headingLevel = 'h2',
		lead = '',
		focusLabel = 'Sees people for',
		daysLabel = 'Days',
		people,
		showPortraits = true,
		variant_content = 'full',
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

	const uid = $props.id();
	/** Each person's name sits one level below the section's heading (Heading 6 at most); with
	 * the section's heading cleared it takes that heading's level itself, so the outline skips none either way. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A portrait is shown when something names it: its own description, or else the person's name. */
	const pictures = (person) => showPortraits && has(person?.portrait) && (has(person.portrait?.alt) || has(person.name));
	/** A person with something to show: a name, a role, words, a detail or a portrait. */
	const hasBio = (person) => variant_content === 'full' && (has(person?.bio) || has(person?.credentials));
	const hasFacts = (person) => variant_content !== 'names' && (has(person?.focus) || has(person?.days));
	const usable = (person) => has(person?.name) || has(person?.role) || hasBio(person) || hasFacts(person) || pictures(person);
	/** The people a visitor sees; in the editor's Edit every entry stays, so an empty one can be filled. The count and
	 * the portrait classes are taken from this one list. */
	const shown = $derived((Array.isArray(people) ? people : []).filter((person) => so_editing || usable(person)));
	/** Up to four per row, never more columns than people, so three people do not leave a gap. */
	const count = $derived(Math.min(shown.length, 4));
	const pictured = $derived(shown.filter(pictures).length);
	/** Portraits for everyone, for no one, or for some: only cards alike share their rows. */
	const portraits = $derived(pictured === 0 ? 'none' : pictured === shown.length ? 'all' : 'some');
	const profile = $derived(variant_layout === 'profile');
	/** Only the grid's people are cards, each on paper of its own; the other layouts stand on the section's ground. */
	const framed = $derived(variant_layout === 'default');
	/** One person's profile with a portrait and details to give: the visit card crosses the portrait's foot. */
	const solo = $derived(profile && shown.length === 1 && pictures(shown[0]) && hasFacts(shown[0]));
</script>

{#snippet visit(person, facts, named)}
	{#if facts}
		<div class="team__facts">
			{#if has(person.focus)}
				{#if has(focusLabel)}
					<dl class="team__fact">
						<dt class="team__fact-label" data-so-text={so_text?.('focusLabel')}>{focusLabel}</dt>
						<dd data-so-text={so_text?.('people.focus', person.id)} class="team__fact-value">{person.focus}</dd>
					</dl>
				{:else}
					<p data-so-text={so_text?.('people.focus', person.id)} class="team__fact">{person.focus}</p>
				{/if}
			{/if}
			{#if has(person.days)}
				{#if has(daysLabel)}
					<dl class="team__fact">
						<dt class="team__fact-label" data-so-text={so_text?.('daysLabel')}>{daysLabel}</dt>
						<dd data-so-text={so_text?.('people.days', person.id)} class="team__fact-value">{person.days}</dd>
					</dl>
				{:else}
					<p data-so-text={so_text?.('people.days', person.id)} class="team__fact">{person.days}</p>
				{/if}
			{/if}
		</div>
	{/if}
	{#if named}
		<!-- Named by its own words, then the person's name, so a list of links says where each one goes. -->
		<SoLink data-so-text={so_text?.('people.linkLabel', person.id)} link={person.link} appearance="text" class="team__link team__link--way" id={`${uid}-${person.id}-link`} aria-labelledby={`${uid}-${person.id}-link ${uid}-${person.id}-name`}>{person.linkLabel}</SoLink>
	{/if}
{/snippet}

<!-- A team with no one to show is left out of the page, introduction and all; in Edit it stays to be filled. -->
{#if shown.length || so_editing}
<section
	class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, `team--count-${count}`, `team--portraits-${portraits}`, solo && 'team--solo', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['team__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="team__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<!-- role="list": the reset's list-style: none would otherwise cost the list its count in Safari. -->
			<ul role="list" class={['team__grid', so_o?.grid]}>
				{#each people ?? [] as person (person.id)}
					{#if shown.includes(person)}
						{@const named = has(person.link) && has(person.linkLabel) && has(person.name)}
						{@const nameLinked = has(person.link) && !has(person.linkLabel) && has(person.name)}
						{@const facts = hasFacts(person)}
						{@const footed = facts || named}
						<li class={['team__member', framed && 'so-surface', pictures(person) ? 'team__member--pictured' : 'team__member--unpictured', (named || nameLinked) && !profile && 'team__member--linked', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if pictures(person)}
								<div class={['team__figure', variant_layout === 'centered' && so_o?.portraitFrame, variant_layout === 'centered' && so_oi?.[person.id]?.portraitFrame]}>
									<!-- A portrait with no description of its own is named by the person's name. -->
									<SoImage image={has(person.portrait?.alt) || !has(person.name) ? person.portrait : { ...person.portrait, alt: person.name }} sizes={profile ? 'auto, (min-width: 768px) 24rem, 9rem' : 'auto, (min-width: 768px) 24rem, 100vw'} class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
								</div>
							{/if}
							<!-- The name and the words, one block in a card so a short bio stays under its name. -->
							<div class="team__copy">
								<div class="team__head">
									{#if has(person.name)}
										<svelte:element this={itemHeading} id={`${uid}-${person.id}-name`} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
											{#if nameLinked}
												<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link team__link--name">{person.name}</SoLink>
											{:else}
												<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
											{/if}
										</svelte:element>
									{/if}
									{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
								</div>
								{#if profile && footed && !solo}
									<div class={['team__visit', profile && facts && 'so-surface', so_o?.visit, so_oi?.[person.id]?.visit]}>
										{@render visit(person, facts, named)}
									</div>
								{/if}
								{#if hasBio(person)}
									<div class="team__body">
										{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
										{#if has(person.credentials)}<p data-so-text={so_text?.('people.credentials', person.id)} class={['team__credentials', so_o?.credentials, so_oi?.[person.id]?.credentials]}>{person.credentials}</p>{/if}
									</div>
								{/if}
							</div>
							{#if footed && (!profile || solo)}
								<div class={['team__visit', profile && facts && 'so-surface', so_o?.visit, so_oi?.[person.id]?.visit]}>
									{@render visit(person, facts, named)}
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
	.team {
		/* The ring sits outside the card. Take its colour here, before a light card resets the surface ink. */
		--team-ring: var(--so-surface-ink, var(--so-color-focus));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.team:where(.team--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}

	.team:where(.team--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The cards answer the width the section has, not the screen's, so a narrow placement gets the narrow layout. */
	.team__inner {
		container: team / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-inline-size: 40rem;
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.team--tone-inverse) .team__eyebrow {
		color: var(--so-color-accent);
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}	.team__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.team__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-inline-size: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The text every layout shares. */
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The role and the detail labels are quiet metadata in the muted ink; the brand colour is kept for the way in. */
	.team__role {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.team__bio {
		max-inline-size: 27em;
		color: var(--so-color-muted);
		white-space: pre-line;
		text-wrap: pretty;
	}
	.team__credentials {
		max-inline-size: 27em;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--so-color-border);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.team__fact {
		min-inline-size: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.team__fact-label {
		color: var(--so-color-muted);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.team__fact-value {
		margin: 0;
	}
	/* The way in, a fingertip tall, its words on the box's middle; the negative margin gives the height back to the
	   layout so it sits as close to the foot's edge as the details do. */
	:where(.team__visit) :global(.team__link--way) {
		justify-self: start;
		max-inline-size: 100%;
		min-inline-size: min(100%, 44px);
		min-block-size: 44px;
		padding-block: max(0px, calc((2.75rem - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 2.75rem) / 2));
	}
	/* With no link label the name is the link: underlined at rest, as a link in the text is, so it is found. */
	:where(.team__name) :global(.team__link--name) {
		display: inline-block;
		min-inline-size: min(100%, 44px);
		min-block-size: 44px;
		max-inline-size: 100%;
		padding-block: max(0px, calc((44px - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 44px) / 2));
		color: inherit;
		text-decoration-line: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
	}

	/* The cards: one column in a narrow place, then two, three and four as the room allows, never more columns than
	   people. Cards alike (all with portraits, or none) take four rows of the grid as a subgrid (portrait, the name and
	   words, the foot's details, its link), so in a row each of them starts on one line. The cards' own
	   end margin is the gap between rows; the grid gives the last one back, so the section ends on its own rhythm. */
	.team__grid {
		--team-round-portrait: 1;
		--team-solo-split: 5;
		--team-visit-overlap-scale: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		row-gap: 0;
		margin-block-end: calc(-1 * var(--so-space-lg));
	}
	@container team (min-width: 34rem) {
		:where(.team--layout-default) .team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.team--layout-default.team--count-1) .team__grid {
			grid-template-columns: minmax(0, 24rem);
		}
	}
	@container team (min-width: 54rem) {
		:where(.team--layout-default:not(.team--count-2, .team--count-1)) .team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container team (min-width: 70rem) {
		:where(.team--layout-default.team--count-4) .team__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* A card: a white visit card on the page or a tint, hairline rather than shadow. */
	.team__member {
		position: relative;
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		row-gap: 0;
		min-inline-size: 0;
		margin-block-end: var(--so-space-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.team--portraits-none) .team__member {
		grid-row: span 3;
	}
	.team__figure {
		grid-row: 1;
		min-inline-size: 0;
	}
	/* The portrait: one 4:5 frame for everyone, running to the card's edges, the face held in frame. */
	:where(.team__figure) :global(.team__portrait) {
		display: block;
		inline-size: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 30%;
		border-start-start-radius: calc(var(--so-radius-md) - 1px);
		border-start-end-radius: calc(var(--so-radius-md) - 1px);
	}
	.team__copy {
		grid-row: 2;
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
	}
	:where(.team--portraits-none) .team__copy {
		grid-row: 1;
	}
	.team__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg) var(--so-space-lg) 0;
		min-inline-size: 0;
	}
	.team__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-xs) var(--so-space-lg) var(--so-space-lg);
		min-inline-size: 0;
	}
	/* With nothing under the name, the name's block closes the words. */
	.team__head:where(:last-child, :has(+ .team__visit)) {
		padding-block-end: var(--so-space-lg);
	}

	/* The foot: the visit card's practical half, on a soft tint under a hairline. What this person sees people for and
	   the days they are in, each a small label over its words, kept together; then the way to them. Two rows of the
	   card's grid, so the feet and the links of a row of cards line up. */
	.team__visit {
		grid-row: 3 / span 2;
		display: grid;
		grid-template-rows: subgrid;
		row-gap: var(--so-space-xs);
		align-content: start;
		padding: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
		border-end-start-radius: calc(var(--so-radius-md) - 1px);
		border-end-end-radius: calc(var(--so-radius-md) - 1px);
		background: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-surface));
	}
	:where(.team--portraits-none) .team__visit {
		grid-row: 2 / span 2;
	}
	/* What they see people for, then their days: one block, kept together however long either runs. */
	.team__facts {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
		/* Numbered rows only where the foot is a shared subgrid; anywhere else the details simply stack. */
	:where(.team--layout-default:not(.team--portraits-some) .team__visit) :global(.team__link--way) {
		grid-row: 2;
		align-self: end;
	}
	/* With nothing but the way in, the foot is no foot: the link sits under the words, untinted. */
	.team__visit:where(:not(:has(.team__facts))) {
		padding-block-start: 0;
		border-block-start: 0;
		background: none;
	}


	/* A linked card: the link's target (the named link, or the name when there is no link label) is stretched over the
	   whole card; the focus ring goes round the card. The text link's arrow is its ::after, so the stretch is ::before. */
	:where(.team__member--linked) :global(.team__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--so-radius-md);
	}
	:where(.team__member--linked) :global(.team__link):where(:focus-visible) {
		outline: none;
	}
	:where(.team__member--linked) :global(.team__link):where(:focus-visible)::before {
		outline: 2px solid var(--team-ring);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.team__member:where(.team__member--linked:hover) {
			border-color: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-border));
		}
		:where(.team__member--linked:hover) :global(.team__link--way),
		:where(.team__member--linked:hover) :global(.team__link--name) {
			text-decoration-line: underline;
			text-decoration-color: currentColor;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	/* A press shows on the words, without movement, on any theme: a transformed link becomes the box its stretched
	   target is drawn in, so a press that scaled it would pull the target in from the card's edges. Important because a
	   host theme's press rule (`:is(a, button).so-btn:active`) outweighs one class. */
	:where(.team__member--linked) :global(.team__link:where(:active)) {
		transform: none !important;
	}

	/* Two to a row, a lone last card with a portrait runs the full width: the portrait in the first two fifths, the
	   name, words and foot stacked in the rest, so the row has no hole. */
	@container team (min-width: 34rem) and (max-inline-size: 53.99rem) {
		.team__member:where(.team--layout-default.team--portraits-all:not(.team--count-1) .team__member:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
			grid-row: span 1;
			grid-template-rows: 1fr auto;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		.team__figure:where(.team--layout-default.team--portraits-all:not(.team--count-1) .team__member:last-child:nth-child(odd) > *) {
			position: relative;
			grid-column: 1;
			grid-row: 1 / -1;
			min-block-size: 16rem;
		}
		:where(.team--layout-default.team--portraits-all:not(.team--count-1) .team__member:last-child:nth-child(odd)) > :is(.team__copy, .team__visit) {
			grid-column: 2;
		}
		.team__copy:where(.team--layout-default.team--portraits-all:not(.team--count-1) .team__member:last-child:nth-child(odd) > *) {
			grid-row: 1;
		}
		.team__visit:where(.team--layout-default.team--portraits-all:not(.team--count-1) .team__member:last-child:nth-child(odd) > *) {
			grid-row: 2;
			grid-template-rows: none;
			border-end-start-radius: 0;
		}
		:where(.team--layout-default .team__member:last-child:nth-child(odd) .team__visit) :global(.team__link--way) {
			grid-row: auto;
		}
		/* Out of the flow, so the picture fills the column without setting the card's height: the words do. */
		:where(.team--layout-default.team--portraits-all:not(.team--count-1) .team__member:last-child:nth-child(odd) > .team__figure) :global(.team__portrait) {
			position: absolute;
			inset: 0;
			block-size: 100%;
			aspect-ratio: auto;
			border-start-end-radius: 0;
			border-end-start-radius: calc(var(--so-radius-md) - 1px);
		}
	}

	/* The compact card: a small square portrait (the theme's 1:1 for a small team entry) beside the name and role, the
	   words and the foot the full width beneath. In a narrow place every card is compact, so three people are not three
	   screens; where only some people have portraits it is compact at every width, so no one's name sits a portrait's
	   height below another's, and a person without one starts with the name. The cards of a row still stretch to one
	   height: the head, the words and the foot each take a row of the list's grid (a subgrid, as the cards alike do),
	   so the words share a height and the tinted feet start and end on one line. The portrait is 4.5rem square, as a
	   service panel's small picture is; its column adds the card's inset. Every name starts at the card's top inset,
	   with a portrait or without, so the names of a row sit on one line. */
	.team__member:where(.team--layout-default.team--portraits-some *) {
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		grid-template-columns: calc(4.5rem + var(--so-space-md)) minmax(0, 1fr);
	}
	.team__member:where(.team--layout-default.team--portraits-some .team__member--unpictured) {
		grid-template-columns: minmax(0, 1fr);
	}
	.team__copy:where(.team--layout-default.team--portraits-some *) {
		display: contents;
	}
	.team__figure:where(.team--layout-default.team--portraits-some *) {
		grid-column: 1;
		grid-row: 1;
		padding-block-start: var(--so-space-md);
		padding-inline-start: var(--so-space-md);
	}
	:where(.team--layout-default.team--portraits-some .team__figure) :global(.team__portrait) {
		aspect-ratio: 1;
		object-position: 50% 25%;
		border-radius: calc(var(--so-radius-md) / 2);
	}
	.team__head:where(.team--layout-default.team--portraits-some *) {
		grid-column: -2;
		grid-row: 1;
		align-self: start;
		padding: var(--so-space-md) var(--so-space-md) 0;
	}
	.team__head:where(.team--layout-default.team--portraits-some .team__member--unpictured *) {
		grid-column: 1 / -1;
	}
	.team__head:where(.team--layout-default.team--portraits-some *):where(:last-child) {
		padding-block-end: var(--so-space-md);
	}
	.team__body:where(.team--layout-default.team--portraits-some *) {
		grid-column: 1 / -1;
		grid-row: 2;
		padding: var(--so-space-md);
	}
	.team__visit:where(.team--layout-default.team--portraits-some *) {
		grid-column: 1 / -1;
		grid-row: 3;
		grid-template-rows: none;
		padding: var(--so-space-xs) var(--so-space-md);
	}
	:where(.team--layout-default.team--portraits-some .team__visit) :global(.team__link--way) {
		grid-row: auto;
	}
	@container team (max-inline-size: 33.99rem) {
		.team__member:where(.team--layout-default *) {
			display: grid;
			grid-row: auto;
			grid-template-rows: none;
			grid-template-columns: calc(4.5rem + var(--so-space-md)) minmax(0, 1fr);
			align-self: start;
		}
		.team__member:where(.team--layout-default .team__member--unpictured) {
			grid-template-columns: minmax(0, 1fr);
		}
		.team__copy:where(.team--layout-default *) {
			display: contents;
		}
		.team__figure:where(.team--layout-default *) {
			grid-column: 1;
			grid-row: 1;
			padding-block-start: var(--so-space-md);
			padding-inline-start: var(--so-space-md);
		}
		:where(.team--layout-default .team__figure) :global(.team__portrait) {
			aspect-ratio: 1;
			object-position: 50% 25%;
			border-radius: calc(var(--so-radius-md) / 2);
		}
		.team__head:where(.team--layout-default *) {
			grid-column: -2;
			grid-row: 1;
			align-self: center;
			padding: var(--so-space-md) var(--so-space-md) 0;
		}
		.team__head:where(.team--layout-default .team__member--unpictured *) {
			grid-column: 1 / -1;
		}
		.team__head:where(.team--layout-default *):where(:last-child) {
			padding-block-end: var(--so-space-md);
		}
		.team__body:where(.team--layout-default *) {
			grid-column: 1 / -1;
			padding: var(--so-space-md);
		}
		.team__visit:where(.team--layout-default *) {
			grid-column: 1 / -1;
			grid-row: auto;
			grid-template-rows: none;
			padding: var(--so-space-xs) var(--so-space-md);
		}
		:where(.team--layout-default .team__visit) :global(.team__link--way) {
			grid-row: auto;
		}
		.team__member:where(.team--layout-default *) {
			margin-block-end: var(--so-space-md);
		}
		:where(.team--layout-default) .team__grid {
			margin-block-end: calc(-1 * var(--so-space-md));
		}
	}

	/* The profile: the portrait beside the name, then the practical details as one framed visit panel (the one framed
	   thing in an open section), then the full biography. No card. */
	:where(.team--layout-profile) .team__grid {
		row-gap: var(--so-space-2xl);
		margin-block-end: 0;
	}
	.team__copy:where(.team--layout-profile *) {
		display: contents;
	}
	.team__member:where(.team--layout-profile *) {
		display: grid;
		grid-row: auto;
		grid-template-rows: none;
		grid-template-columns: min(34%, 9rem) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-md);
		align-items: start;
		margin: 0;
		background: none;
		color: inherit;
		border: 0;
		border-radius: 0;
	}
	.team__member:where(.team--layout-profile .team__member--unpictured) {
		grid-template-columns: minmax(0, 1fr);
	}
	.team__figure:where(.team--layout-profile *) {
		grid-column: 1;
		grid-row: 1;
	}
	:where(.team--layout-profile .team__figure) :global(.team__portrait) {
		border-radius: var(--so-radius-md);
	}
	.team__head:where(.team--layout-profile *) {
		grid-column: -2;
		grid-row: 1;
		align-self: center;
		padding: 0;
	}
	:where(.team--layout-profile) :is(.team__visit, .team__body) {
		grid-column: 1 / -1;
		grid-row: auto;
		max-inline-size: 36rem;
	}
	.team__body:where(.team--layout-profile *) {
		gap: var(--so-space-md);
		padding: 0;
	}
	:where(.team--layout-profile) .team__bio {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* The panel: a white card with a hairline, the details side by side when there is room for each to be 12rem wide
	   (sharing the whole width, however many there are), the way in on its own line under a hairline. */
	.team__visit:where(.team--layout-profile *) {
		grid-template-rows: none;
		grid-template-columns: minmax(0, 1fr);
		padding: var(--so-space-md) var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.team__facts:where(.team--layout-profile *) {
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.team__fact:where(.team--layout-profile *) {
		flex: 1 1 12rem;
	}
	:where(.team--layout-profile .team__visit) :global(.team__link--way) {
		grid-column: 1 / -1;
		grid-row: auto;
		min-inline-size: 2.75rem;
	}
	/* A hairline across the panel between the details and the way in, drawn as a row of the panel's own grid. */
	.team__visit:where(.team--layout-profile *):where(:has(.team__facts):has(:global(.team__link--way)))::after {
		content: '';
		grid-column: 1 / -1;
		order: 1;
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.team--layout-profile .team__visit) :global(.team__link--way) {
		order: 2;
	}
	.team__visit:where(.team--layout-profile *):where(:not(:has(.team__facts))) {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
	}
	@container team (min-width: 44rem) {
		.team__member:where(.team--layout-profile *) {
			grid-template-columns: min(36%, 24rem) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-2xl);
		}
		/* Several people in profiles: a smaller portrait each, so a row of short biographies is not a column of faces. */
		.team__member:where(.team--layout-profile:not(.team--count-1) *) {
			grid-template-columns: min(28%, 16rem) minmax(0, 1fr);
		}
		.team__figure:where(.team--layout-profile *) {
			grid-row: 1 / -1;
		}
		:where(.team--layout-profile) :is(.team__head, .team__visit, .team__body) {
			grid-column: -2;
		}
		/* Beside the portrait the panel fills its column, so a wide band has no empty third beside it; the biography
		   under it keeps its reading measure. */
		.team__visit:where(.team--layout-profile .team__member--pictured *) {
			max-inline-size: none;
		}
		.team__head:where(.team--layout-profile *) {
			align-self: start;
			padding-block-start: var(--so-space-xs);
		}
		/* With no portrait the name stands in the portrait's column, the words beside it. */
		.team__head:where(.team--layout-profile .team__member--unpictured *) {
			grid-row: 1;
			grid-column: 1;
			padding-block-start: 0;
		}
	}

	/* One person alone: the opening's arrangement again. Stacked, the name, the portrait, the visit card across its foot,
	   then the biography; beside each other, a large portrait with the card crossing onto it from the words' side. */
	.team__member:where(.team--solo *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.team__head:where(.team--solo *) {
		grid-column: 1;
		grid-row: 1;
	}
	.team__figure:where(.team--solo *) {
		grid-row: 2;
	}
	:where(.team--solo .team__figure) :global(.team__portrait) {
		width: 100%;
		aspect-ratio: 1;
		object-position: 50% 20%;
		border-radius: var(--so-radius-lg);
	}
	.team__visit:where(.team--solo *) {
		position: relative;
		grid-row: 3;
		max-inline-size: none;
		margin-block-start: calc(-1 * var(--so-space-md) - var(--so-space-2xl) * var(--team-visit-overlap-scale));
		margin-inline: var(--so-space-md);
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}
	/* The card says one or two things about one person, so it says them at reading size. */
	.team__fact:where(.team--solo *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.team__body:where(.team--solo *) {
		grid-row: 4;
	}
	@container team (min-width: 44rem) {
		.team__member:where(.team--solo *) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--team-solo-split) / 12) minmax(0, 1fr);
			grid-template-rows: auto 1fr auto;
		}
		.team__head:where(.team--solo *) {
			grid-column: 2;
			align-self: start;
		}
		.team__figure:where(.team--solo *) {
			grid-column: 1;
			grid-row: 1 / -1;
			height: 100%;
			padding-block-end: var(--so-space-lg);
		}
		:where(.team--solo .team__figure) :global(.team__portrait) {
			height: 100%;
			aspect-ratio: 4 / 5;
			object-fit: cover;
		}
		.team__body:where(.team--solo *) {
			grid-column: 2;
			grid-row: 2;
		}
		.team__visit:where(.team--solo *) {
			grid-column: 2;
			grid-row: 3;
			margin-block-start: var(--so-space-xs);
			margin-inline: calc(-1 * var(--so-space-2xl) - var(--so-space-3xl) * var(--team-visit-overlap-scale)) 0;
		}
	}

	/* The roster and the open gallery have no cards: people stand on the section's own ground. */
	.team__member:where(.team--layout-roster *, .team--layout-open *, .team--layout-centered *) {
		grid-row: auto;
		grid-template-rows: none;
		margin: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	.team__grid:where(.team--layout-roster *, .team--layout-open *, .team--layout-centered *) {
		margin-block-end: 0;
	}
	:where(.team--layout-roster, .team--layout-open, .team--layout-centered) :is(.team__copy, .team__visit) {
		grid-row: auto;
	}
	:where(.team--layout-roster, .team--layout-open, .team--layout-centered) :is(.team__head, .team__body, .team__visit) {
		padding: 0;
	}
	.team__body:where(.team--layout-roster *, .team--layout-open *, .team--layout-centered *) {
		padding-block-start: var(--so-space-xs);
	}
	.team__visit:where(.team--layout-roster *, .team--layout-open *, .team--layout-centered *) {
		grid-template-rows: none;
		border: 0;
		border-radius: 0;
		background: none;
	}

	/* The roster: a compact directory read across. A small portrait, the name and the words, then the practical details
	   and the way in, a hairline between people. In a narrow place the details come under the words. */
	.team__member:where(.team--layout-roster *) {
		grid-template-columns: 5.5rem minmax(0, 1fr);
		gap: var(--so-space-md) var(--so-space-lg);
		align-items: start;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.team__member:where(.team--layout-roster .team__member:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.team__member:where(.team--layout-roster.team--portraits-none *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.team__figure:where(.team--layout-roster *) {
		grid-column: 1;
	}
	:where(.team--layout-roster .team__figure) :global(.team__portrait) {
		aspect-ratio: 1;
		object-position: 50% 22%;
		border-radius: var(--so-radius-md);
	}
	:where(.team--layout-roster) :is(.team__copy, .team__visit) {
		grid-column: -2;
	}
	@container team (min-width: 54rem) {
		.team__member:where(.team--layout-roster *) {
			grid-template-columns: 9rem minmax(0, 1fr) minmax(0, 18rem);
			column-gap: var(--so-space-lg);
		}
		.team__member:where(.team--layout-roster.team--portraits-none *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 18rem);
		}
		.team__copy:where(.team--layout-roster *) {
			grid-column: -3;
		}
	}

	/* The open gallery: tall portraits hung at different heights like pictures on a wall, the words beneath them. In a
	   narrow place they follow one another down the page. */
	.team__grid:where(.team--layout-open *) {
		row-gap: var(--so-space-2xl);
	}
	.team__member:where(.team--layout-open *) {
		align-content: start;
		row-gap: var(--so-space-md);
	}
	:where(.team--layout-open .team__figure) :global(.team__portrait) {
		aspect-ratio: 4 / 5;
		object-position: 50% 22%;
		border-radius: var(--so-radius-lg);
	}
	@container team (min-width: 34rem) {
		:where(.team--layout-open:not(.team--count-1)) .team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
		}
	}
	@container team (min-width: 34rem) and (max-inline-size: 53.99rem) {
		/* A lone last person lies across the row, the portrait beside the words. */
		.team__member:where(.team--layout-open:not(.team--count-1) .team__member--pictured:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			grid-template-rows: auto 1fr;
		}
		.team__figure:where(.team--layout-open:not(.team--count-1) .team__member:last-child:nth-child(odd) > *) {
			grid-row: 1 / -1;
		}
		.team__copy:where(.team--layout-open:not(.team--count-1) .team__member--pictured:last-child:nth-child(odd) > *),
		.team__visit:where(.team--layout-open:not(.team--count-1) .team__member--pictured:last-child:nth-child(odd) > *) {
			grid-column: 2;
		}
	}
	@container team (min-width: 54rem) {
		:where(.team--layout-open:not(.team--count-2, .team--count-1)) .team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		.team__member:where(.team--layout-open .team__member--pictured:nth-child(3n + 2)) {
			margin-block-start: min(7cqi, var(--so-space-3xl));
		}
		:where(.team--layout-open .team__member:nth-child(3n + 2) .team__figure) :global(.team__portrait) {
			aspect-ratio: 5 / 7;
		}
	}
	:where(.team--layout-open.team--count-1) .team__grid {
		grid-template-columns: minmax(0, 28rem);
	}
	/* Centred: round portraits, everything about a person set down the middle beneath, up to three across. */
	.team__intro:where(.team--layout-centered *) {
		margin-inline: auto;
		text-align: center;
	}
	.team__grid:where(.team--layout-centered *) {
		gap: var(--so-space-2xl) var(--so-space-lg);
	}
	.team__member:where(.team--layout-centered *) {
		align-content: start;
		justify-items: center;
		row-gap: var(--so-space-md);
		text-align: center;
	}
	.team__figure:where(.team--layout-centered *) {
		inline-size: 100%;
		max-width: calc(16rem * var(--team-round-portrait));
	}
	:where(.team--layout-centered .team__figure) :global(.team__portrait) {
		aspect-ratio: 1;
		object-position: 50% 18%;
		border-radius: var(--so-radius-pill);
	}
	:where(.team--layout-centered) :is(.team__head, .team__body, .team__visit, .team__fact) {
		justify-items: center;
	}
	:where(.team--layout-centered .team__visit) :global(.team__link--way) {
		justify-self: center;
	}
	@container team (min-width: 40rem) {
		:where(.team--layout-centered:not(.team--count-1)) .team__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
			align-items: start;
		}
	}
	:where(.team--tone-inverse:is(.team--layout-roster, .team--layout-open, .team--layout-centered)) :is(.team__role, .team__bio, .team__credentials, .team__fact-label) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	:where(.team--tone-opening) .team__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.team--tone-opening) .team__lead,
	:where(.team--tone-opening:not(.team--layout-default)) :is(.team__role, .team__bio, .team__credentials),
	:where(.team--tone-opening:not(.team--layout-default, .team--layout-profile)) .team__fact-label {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.team--tone-opening:not(.team--layout-default)) .team__credentials {
		border-color: color-mix(in srgb, currentColor 26%, transparent);
	}
	/* A missing portrait leaves the roster words the full width, even in a directory that has other photos. */
	.team__member:where(.team--layout-roster .team__member--unpictured) {
		grid-template-columns: minmax(0, 1fr);
	}
	@container team (min-width: 54rem) {
		.team__member:where(.team--layout-roster .team__member--unpictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 18rem);
		}
		.team__copy:where(.team--layout-roster *:last-child) {
			grid-column-end: -1;
		}
	}
	/* On a dark ground the cards and the profile's panel stay white; the open profile keeps the section's own ink. */
	:where(.team--tone-inverse.team--layout-profile) .team__role,
	:where(.team--tone-inverse.team--layout-profile) :is(.team__bio, .team__credentials) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.team--tone-inverse.team--layout-profile) .team__credentials {
		border-color: color-mix(in srgb, currentColor 26%, transparent);
	}
</style>
