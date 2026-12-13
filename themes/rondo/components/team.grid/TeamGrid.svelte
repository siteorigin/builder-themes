<script>
	/**
	 * Team: portraits on one ratio (4:5, square from desktop up), every second person stepped down the page, each name set
	 * in display type over a role and a line about them. Two people each take half the row from desktop up, a 4:5
	 * portrait of three columns with their name, role and line beside it at its foot under a heavy rule, the second
	 * stepped down, so a pair never outweighs the work around it;
	 * on a phone each person is a ruled row, a square portrait at the start and their name, role and line beside it. A
	 * person with no portrait gets a monogram tile (their initials in display type on a solid field), never an empty
	 * frame; every tile is the same quiet one (the initials in the text colour on a light tint of the ground, with the
	 * theme's small square marker), so a team still waiting for portraits never becomes the loudest thing on the page.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The studio',
		heading = 'The people you will work with',
		headingLevel = 'h2',
		lead = 'A small team that does the work itself, from the first sketch to the last proof.',
		people = [],
		variant_tone = 'default',
		variant_opening = 'stepped',
		variant_layout = 'portraits',
		portraitShape = 'auto',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const named = (person) => has(person.name) || has(person.role) || has(person.bio);
	const rows = $derived(people.filter((person) => named(person) || (variant_layout !== 'credits' && has(person.portrait)) || so_editing === true));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Two people get a wider pair of their own rather than two thirds of a row of three. */
	const pair = $derived(variant_layout === 'portraits' && rows.length === 2);
	/** No portrait at all yet: the initials shrink to a small square over each name instead of portrait-sized tiles. */
	const unpictured = $derived(has(rows) && rows.every((person) => !has(person.portrait)));
	/**
	 * Each person's name sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	/** The monogram: the first letter of the first and last words of a name (one letter of one word), in whatever script it is written. */
	const initials = (name) => {
		const words = String(name ?? '').normalize().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) ?? [];
		const first = (word) => word.match(/^.\p{M}*/u)?.[0] ?? '';
		return (words.length > 1 ? first(words[0]) + first(words[words.length - 1]) : first(words[0] ?? '')).toUpperCase();
	};
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--opening-${variant_opening}`, `team--layout-${variant_layout}`, `team--shape-${portraitShape}`, so_editing === true && 'team--editing', so_o?.root, className]}
	hidden={!hasIntro && !rows.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="team__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<ul role="list" class={['team__grid', pair && 'team__grid--pair', unpictured && 'team__grid--bare', so_o?.grid]}>
				{#each people as person (person.id)}
					{#if rows.includes(person)}
						<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if variant_layout !== 'credits'}
								{#if has(person.portrait)}
									<div class={['team__frame', so_o?.frame, so_oi?.[person.id]?.frame]}>
										<SoImage
											image={person.portrait}
											sizes={variant_layout === 'directory' ? '112px' : pair ? '(min-width: 1280px) 280px, (min-width: 1024px) 22vw, (min-width: 768px) 42vw, 112px' : '(min-width: 1280px) 400px, (min-width: 768px) 33vw, 112px'}
											class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
										/>
									</div>
								{:else}
									<div class={['team__monogram', so_o?.monogram, so_oi?.[person.id]?.monogram]} aria-hidden="true">{initials(person.name)}</div>
								{/if}
							{/if}
							<!-- No name, no heading: an empty one would sit in the page's outline. Edit keeps it to type into. -->
							{#if has(person.name) || so_editing === true}
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
									{#if has(person.link)}
										<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
									{:else}
										<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
									{/if}
								</svelte:element>
							{/if}
							{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
							{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.team {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.team:where(.team--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.team__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.team__eyebrow {
		display: inline-flex;
		align-items: start;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.team__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__lead {
		color: var(--so-color-on-inverse);
	}

	/* Three across from tablets, every second person stepped down, so the row never sits level. */
	.team__grid {
		--team-drop: 100;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-2xl);
		align-items: start;
	}
	.team__member {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* Two people: five of twelve columns each, at either end, the second stepped down, so the pair spans the width
	   instead of leaving the last third empty. */
	.team__grid:where(.team__grid--pair) {
		grid-template-columns: repeat(12, minmax(0, 1fr));
	}
	.team__member:where(.team__grid--pair > :first-child) {
		grid-column: 1 / span 5;
	}
	.team__member:where(.team__grid--pair > :last-child) {
		grid-column: 8 / span 5;
	}
	:where(.team__member) .team__frame,
	.team__monogram {
		width: 100%;
		aspect-ratio: 4 / 5;
		margin-block-end: var(--so-space-sm);
		border-radius: 0;
	}
	.team__frame {
		min-width: 0;
		overflow: clip;
		align-self: start;
	}
	:where(.team__frame) :global(.team__portrait) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: 0;
	}
	:where(.team__member) :global(.team__portrait:where(:not(.so-img--placeholder))) {
		background: var(--so-color-surface-alt);
	}

	/* The monogram tile: initials in display type on a light tint of whatever ground the section has, the marker square
	   in the corner. One treatment for everyone: a row of tiles reads as a roster waiting for portraits, not as fields. */
	.team__monogram {
		position: relative;
		display: flex;
		align-items: end;
		justify-content: start;
		padding: var(--so-space-md);
		overflow: hidden;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: inherit;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 0.8;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: none;
		user-select: none;
	}
	.team__monogram::before {
		content: '';
		position: absolute;
		inset-block-start: var(--so-space-md);
		inset-inline-start: var(--so-space-md);
		inline-size: var(--so-space-sm);
		block-size: var(--so-space-sm);
		background: var(--so-color-brand);
	}
	.team__monogram:where(.team--tone-inverse *)::before {
		background: var(--so-color-accent);
	}

	.team__name {
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.65);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	:where(.team__name) :global(.team__link) {
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		padding: 0;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: inherit;
	}
	/* Make the single profile link discoverable before hover and extend it over the person’s whole row. */
	.team__name:where(:has(:global(a.team__link))) {
		text-decoration: underline;
		text-decoration-thickness: 0.055em;
		text-underline-offset: 0.12em;
	}
	:where(.team:not(.team--editing) .team__name) :global(.team__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.team__member:where(:has(:global(.team__link:focus-visible))) {
		outline: var(--so-space-rule, 2px) solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	@media (hover: hover) {
		:where(.team__member:hover) .team__name:where(:has(:global(a.team__link))) {
			text-decoration-thickness: 0.1em;
		}
	}
	/* The role is a small label line. */
	.team__role {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.team--tone-inverse) .team__role {
		color: var(--so-color-accent);
	}
	.team__bio {
		max-width: 28em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__bio {
		color: var(--so-color-on-inverse);
	}

	/* On a phone each person is a ruled row under the list's heavy rule: a square portrait at the start, their name,
	   role and line beside it, nobody stepped. The last row takes what the portrait leaves, so short copy stays at the top. */
	@media (max-width: 767.98px) {
		.team__grid {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0;
			border-block-start: var(--so-space-rule, 2px) solid currentColor;
		}
		.team__member {
			display: grid;
			grid-column: auto;
			/* The portrait's track gives way to the words when the text is enlarged or the screen is very narrow. */
			grid-template-columns: min(7rem, 30%) minmax(0, 1fr);
			grid-template-rows: auto auto auto 1fr;
			align-content: start;
			column-gap: var(--so-space-md);
			row-gap: var(--so-space-xs);
			padding-block: var(--so-space-md);
			border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		}
		:where(.team__member) .team__frame,
		.team__monogram {
			grid-column: 1;
			grid-row: 1 / -1;
			aspect-ratio: 1;
			margin-block-end: 0;
		}
		.team__monogram {
			padding: var(--so-space-sm);
			font-size: var(--so-text-h2-size);
		}
		.team__name,
		.team__role,
		.team__bio {
			grid-column: 2;
		}
	}

	/* On a tablet two across, the second stepped down a shorter way; three from desktop. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.team__grid:where(:not(.team__grid--pair)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.team__member:where(:nth-child(even)) {
			margin-block-start: calc(var(--so-space-xl) * var(--team-drop) / 100);
		}
		/* An odd last person takes the whole row: the portrait on its half, their words at its foot beside it. */
		.team__member:where(:last-child:nth-child(odd):not(:first-child)) {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: 1fr auto auto;
			/* The grid's own gutter. */
			column-gap: normal;
		}
		:where(.team__member:last-child:nth-child(odd):not(:first-child)) .team__frame,
		.team__monogram:where(.team__member:last-child:nth-child(odd):not(:first-child) *) {
			grid-column: 1;
			grid-row: 1 / -1;
			margin-block-end: 0;
		}
		.team__name:where(.team__member:last-child:nth-child(odd):not(:first-child) *),
		.team__role:where(.team__member:last-child:nth-child(odd):not(:first-child) *),
		.team__bio:where(.team__member:last-child:nth-child(odd):not(:first-child) *) {
			grid-column: 2;
		}
		.team__name:where(.team__member:last-child:nth-child(odd):not(:first-child) *) {
			align-self: end;
		}
	}
	@media (min-width: 1024px) {
		.team__member:where(:nth-child(even)) {
			margin-block-start: calc(var(--so-space-3xl) * var(--team-drop) / 100);
		}
	}
	/* A roster of small initial squares sits level: stepped, tiles that size read as scattered rather than composed. */
	@media (min-width: 768px) {
		.team__member:where(.team__grid--bare:not(.team__grid--pair) > *) {
			margin-block-start: 0;
		}
	}

	@media (min-width: 1024px) {
		.team__lead {
			margin-block-start: var(--so-space-md);
		}

		/* Three or more across: square portraits, so a row of people never outweighs the work pictures around it. */
		:where(.team__grid:not(.team__grid--pair) .team__member) .team__frame,
		.team__monogram:where(.team__grid:not(.team__grid--pair) *) {
			aspect-ratio: 1;
		}

		/* Two people: each takes half of the row on the site's columns, a portrait across the first three and their
		   name, role and line beside it across the rest, the second person stepped down. The first row takes what the
		   portrait leaves, so the copy is a caption at the portrait's foot, opened by a heavy rule. */
		.team__member:where(.team__grid--pair > *) {
			display: grid;
			grid-template-columns: subgrid;
			grid-template-rows: 1fr auto auto auto;
			align-content: start;
			/* The site grid's gutter, from the pair's own columns. */
			column-gap: normal;
			row-gap: var(--so-space-xs);
		}
		.team__member:where(.team__grid--pair > :first-child) {
			grid-column: 1 / span 6;
		}
		.team__member:where(.team__grid--pair > :last-child) {
			grid-column: 7 / span 6;
		}
		:where(.team__grid--pair) .team__frame,
		.team__monogram:where(.team__grid--pair *) {
			grid-column: 1 / span 3;
			grid-row: 1 / -1;
			margin-block-end: 0;
		}
		.team__name:where(.team__grid--pair *),
		.team__role:where(.team__grid--pair *),
		.team__bio:where(.team__grid--pair *) {
			grid-column: 4 / -1;
		}
		.team__name:where(.team__grid--pair *) {
			grid-row: 2;
			padding-block-start: var(--so-space-sm);
			border-block-start: var(--so-space-rule, 2px) solid currentColor;
		}
		.team__role:where(.team__grid--pair *) {
			grid-row: 3;
		}
		.team__bio:where(.team__grid--pair *) {
			grid-row: 4;
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. */
	@media (min-width: 768px) {
		.team__intro {
			--team-tracks: max(2, var(--so-grid-columns));
			--team-step: calc(round(down, var(--team-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--team-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--team-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.team__eyebrow:where(.team__intro > *),
		.team__heading:where(.team__intro > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.team__lead:where(.team__intro > *) {
			grid-column: var(--team-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		/* Inset: the whole opening from the step line, the people beneath back at the start edge. */
		:where(.team--opening-inset) .team__intro > * {
			grid-column: var(--team-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.team__intro {
			--team-step: calc(round(down, var(--team-tracks) / 2, 1) + 1);
		}
		.team__heading:where(.team__intro > *) {
			grid-column: 1 / min(calc(var(--team-step) + 2), calc(var(--team-tracks) + 1));
		}
		.team__heading:where(.team--opening-inset .team__intro > *) {
			grid-column: var(--team-step) / -1;
		}
	}

	/* A team of three or more with no portraits at all, from a tablet up: a small square of initials over each name,
	   so the names lead the roster rather than a row of empty portrait frames. A team with only some portraits keeps
	   the full tile, in step with them; a phone row already sets a small square beside the name. */
	@media (min-width: 768px) {
		.team__monogram:where(.team__grid--bare:not(.team__grid--pair) *) {
			width: 5.5rem;
			aspect-ratio: 1;
			padding: var(--so-space-xs);
			/* Two capitals on one line inside the square, under the marker, at any heading scale. */
			font-size: calc(var(--so-text-h3-size) * 1.25);
			white-space: nowrap;
		}
		.team__monogram:where(.team__grid--bare:not(.team__grid--pair) *)::before {
			inset-block-start: var(--so-space-xs);
			inset-inline-start: var(--so-space-xs);
			inline-size: var(--so-space-xs);
			block-size: var(--so-space-xs);
		}
	}

	.team:where([hidden]) {
		display: none;
	}
	@media (min-width: 768px) {
		:where(.team--shape-square) .team__frame,
		:where(.team--shape-square .team__grid:not(.team__grid--bare)) .team__monogram {
			aspect-ratio: 1;
		}
		:where(.team--shape-portrait) .team__frame,
		:where(.team--shape-portrait .team__grid:not(.team__grid--bare)) .team__monogram {
			aspect-ratio: 4 / 5;
		}
		/* A sole portrait keeps the measure of one person and a full line for the biography. */
		:where(.team--layout-portraits) .team__member:where(:only-child) {
			display: grid;
			grid-column: 1 / -1;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.team--layout-portraits .team__member:only-child) .team__frame,
		:where(.team--layout-portraits .team__member:only-child) .team__monogram {
			grid-row: 1 / -1;
			grid-column: 1;
			margin-block-end: 0;
		}
		:where(.team--layout-portraits .team__member:only-child) .team__name {
			border-block-start: var(--so-space-rule, 2px) solid currentColor;
			padding-block-start: var(--so-space-sm);
			font-size: var(--so-text-h2-size);
		}
	}
	/* Directory rows share the phone grid at all sizes. Credits lead with the name alone. */
	:where(.team:not(.team--layout-portraits)) .team__grid {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.team:not(.team--layout-portraits)) .team__member {
		display: grid;
		grid-template-columns: min(7rem, 30%) minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md);
		margin-block-start: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	:where(.team--layout-directory) .team__frame,
	:where(.team--layout-directory) .team__monogram {
		grid-column: 1;
		grid-row: 1 / -1;
		width: 100%;
		aspect-ratio: 1;
		margin-block-end: 0;
		font-size: var(--so-text-h2-size);
		padding: 0;
	}
	:where(.team--layout-directory) .team__monogram {
		padding: var(--so-space-xs);
	}
	:where(.team--layout-credits) .team__member {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.team--layout-credits) .team__name,
	:where(.team--layout-credits) .team__role,
	:where(.team--layout-credits) .team__bio {
		grid-column: 1;
	}
	@media (min-width: 768px) {
		:where(.team:not(.team--layout-portraits)) .team__member {
			grid-template-columns: 7rem minmax(0, 1fr) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
		}
		:where(.team--layout-credits) .team__member {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		:where(.team:not(.team--layout-portraits)) .team__name,
		:where(.team:not(.team--layout-portraits)) .team__role {
			grid-column: -3;
			align-self: start;
		}
		:where(.team:not(.team--layout-portraits)) .team__bio {
			grid-column: -2;
			grid-row: 1 / -1;
		}
	}
</style>
