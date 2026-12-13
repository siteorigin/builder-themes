<script>
	/**
	 * Team: Octavo's contributors and guests. The strong move is the ruled cell: every person hangs from a 1px rule with
	 * a square portrait (a quiet placeholder where the others have one and this person does not), the name as a headline,
	 * the role in small muted sans and a short biography in the reading serif. With no portraits at all the cells are
	 * type alone, and the grid fills as many columns as fit, two to four, never a stranded one. A portrait sits small
	 * beside the name at every width, so a phone reads three people, not three pictures. On a wide section the heading
	 * hangs in the start rail under its ink rule and the people fill the well, on the seam every headed band shares.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Contributors',
		headingLevel = 'h2',
		lead = 'The people who write, photograph and draw for Field Notes Quarterly.',
		people,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// Once anyone has a portrait, everyone keeps the place for one, so the names line up.
	const portraits = $derived(Array.isArray(people) && people.some((person) => has(person.portrait)));
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if has(people)}
			<ul class={['team__grid', portraits && 'team__grid--portraits', so_o?.grid]}>
				{#each people as person (person.id)}
					<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if portraits}
							<SoImage image={person.portrait} sizes={variant_layout === 'portraits' ? '(min-width: 56rem) 33vw, (min-width: 34rem) 50vw, 100vw' : variant_layout === 'lines' ? '9rem' : '7rem'} class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
						{/if}
						<div class="team__text">
							<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
								{#if has(person.link)}
									<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
								{:else}
									<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
								{/if}
							</svelte:element>
							{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}
							{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone sets its ground and the three colours the rest reads: the rule, the muted text and the kicker.
	 */
	.team {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.team--tone-default, .team--tone-muted) {
		color: var(--so-color-text);
		--team-rule: var(--so-color-border);
		--team-muted: var(--so-color-muted);
		--team-kicker: var(--so-color-brand);
	}
	:where(.team--tone-default) {
		background-color: var(--so-color-background);
	}
	:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--team-rule: color-mix(in srgb, currentColor 26%, transparent);
		--team-muted: color-mix(in srgb, currentColor 74%, transparent);
		--team-kicker: var(--so-color-accent);
	}

	.team__inner {
		--team-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The head: a strong rule, then the kicker, the heading and the deck. */
	.team__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--team-kicker);
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.team__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--team-muted);
	}

	/*
	 * The cells: as many columns as there are people, up to what fits (one on a phone), each hung from its rule, so three
	 * people share the row between them and one person is never a cell with empty ones beside it.
	 */
	.team__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		column-gap: var(--so-space-xl);
		row-gap: var(--so-space-lg);
	}
	/* Beside a portrait a cell needs more room, so a long name and role wrap in two or three lines, not five. */
	.team__grid:where(.team--layout-default .team__grid--portraits) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
	}
	.team__member {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-md);
		/* A cell reduced to a linked name is still a whole 44px target. */
		min-block-size: 44px;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--team-rule);
	}
	.team__text {
		display: grid;
		row-gap: var(--so-space-xs);
		align-content: start;
		min-width: 0;
	}
	:where(.team__member) :global(.team__portrait) {
		width: min(100%, 14rem);
		height: auto;
		min-height: 0;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A name that opens something is underlined at rest, so the cell reads as a link before it is hovered. */
	:where(.team__member) :global(.team__link) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.18em;
		text-decoration-color: currentColor;
	}
	/* The whole cell is the target, so the keyboard's ring goes round the cell. */
	:where(.team__member) :global(.team__link:where(:focus-visible)) {
		outline: none;
	}
	.team__member:where(:has(:global(.team__link:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	/* A name that links makes the whole cell the link. */
	:where(.team__member) :global(.team__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.team__role {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--team-muted);
	}
	/* A short biography is a summary, set as the story lists set theirs: a step below the reading size. */
	.team__bio {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: calc(var(--so-text-body-size) * 0.9);
		line-height: 1.5;
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	@media (hover: hover) {
		:where(.team__member:hover) :global(.team__link) {
			text-decoration-color: currentColor;
		}
	}

	/*
	 * A portrait sits beside the name and role, and the biography runs the cell's full width under both, so the cell is
	 * one compact entry under its rule and the biography keeps a readable measure.
	 */
	.team__member:where(.team--layout-default .team__grid--portraits > .team__member) {
		grid-template-columns: minmax(clamp(4.5rem, 22%, 7rem), min-content) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
	}
	:where(.team--layout-default .team__grid--portraits) .team__text {
		display: contents;
	}
	:where(.team--layout-default .team__grid--portraits .team__member) :global(.team__portrait) {
		grid-column: 1;
		grid-row: 1 / span 2;
		width: 100%;
	}
	/* A portrait still to come keeps the same track as the pictures beside it. */
	.team__member:where(.team--layout-default .team__grid--portraits > .team__member:has(> :global(.so-img--placeholder))) {
		grid-template-columns: clamp(4.5rem, 22%, 7rem) minmax(0, 1fr);
	}
	:where(.team--layout-default .team__grid--portraits) :is(.team__name, .team__role) {
		grid-column: 2;
		align-self: end;
	}
	:where(.team--layout-default .team__grid--portraits) .team__role {
		align-self: start;
	}
	:where(.team--layout-default .team__grid--portraits) .team__bio {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, the heading in the rail (a quarter of the columns by default) and the people from the next column line.
	 */
	@container (min-width: 56rem) {
		.team__inner:where(:has(> .team__intro)) {
			--team-columns: max(2, var(--so-grid-columns));
			--team-rail: round(max(1, min(var(--team-columns) - 1, var(--team-columns) * var(--team-split) / 12)), 1);
			grid-template-columns: repeat(var(--team-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.team__inner) > .team__intro {
			grid-column: 1 / span var(--team-rail);
		}
		:where(.team__inner:has(> .team__intro)) > .team__grid {
			grid-column: calc(var(--team-rail) + 1) / -1;
			column-gap: var(--so-grid-gutter);
		}
		/* Beside the rail the gap is the gutter, so a portrait cell's 15rem keeps three people to a row on a laptop. */
		.team__grid:where(.team--layout-default .team__inner:has(> .team__intro) > .team__grid--portraits) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		}
	}

	/*
	 * Large portraits: no rules; each person is an upright picture with the name under it as a headline, side by side
	 * across the whole page, the heading over them at the first heading's size.
	 */
	:where(.team--layout-portraits) .team__intro {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.team--layout-portraits) .team__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.team--layout-portraits) .team__lead {
		color: inherit;
	}
	.team__grid:where(.team--layout-portraits .team__grid) {
		grid-column: 1 / -1;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.team__member:where(.team--layout-portraits .team__member) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.team--layout-portraits .team__member) :global(.team__portrait) {
		width: 100%;
		aspect-ratio: 4 / 5;
		border-radius: 0;
	}
	:where(.team--layout-portraits) .team__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	@container (min-width: 56rem) {
		:where(.team--layout-portraits .team__inner) > .team__intro {
			grid-column: 1 / span round(var(--team-columns) * 8 / 12, 1);
		}
		:where(.team--layout-portraits .team__inner:has(> .team__intro)) > .team__grid {
			grid-column: 1 / -1;
		}
	}

	/*
	 * A line for each: the face, the name and what the person does run on as one sentence at the display size, down the
	 * whole width. On a phone the name and the rest of it are two lines beside the face.
	 */
	.team__grid:where(.team--layout-lines .team__grid) {
		grid-column: 1 / -1;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.team__member:where(.team--layout-lines .team__member) {
		padding-block: var(--so-space-sm);
	}
	.team__member:where(.team--layout-lines .team__grid--portraits > .team__member) {
		grid-template-columns: clamp(5rem, 11cqi, 8.5rem) minmax(0, 1fr);
		column-gap: clamp(var(--so-space-sm), 2.4cqi, var(--so-space-lg));
		align-items: center;
	}
	.team__text:where(.team--layout-lines .team__text) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.7rem;
		row-gap: 0;
	}
	:where(.team--layout-lines) :is(.team__name, .team__role) {
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.15), 7.4cqi);
		line-height: 1.08;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.team--layout-lines) .team__role {
		color: var(--team-kicker);
	}
	:where(.team--layout-lines) .team__bio {
		flex-basis: 100%;
		padding-block-start: var(--so-space-xs);
	}
	:where(.team--layout-lines .team__member) :global(.team__link) {
		text-decoration-color: transparent;
	}
	@media (hover: hover) {
		:where(.team--layout-lines .team__member:hover) :global(.team__link) {
			text-decoration-color: currentColor;
		}
	}
</style>
