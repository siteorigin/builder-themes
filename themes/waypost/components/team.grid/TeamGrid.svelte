<script>
	/**
	 * Team, drawn as a roster of hosts: from desktop the intro takes the start rail and the people the wide column
	 * beside it, portraits all at one 4:5 shape with the name flush below a hairline, then the role in small caps and a
	 * short line about them. A person without a portrait keeps their place as quiet contour artwork, and when nobody has one the
	 * roster is words alone, each hung from its rule. On a phone each
	 * person is a row, the portrait beside their words. Few people (up to four) share two columns; more, three. Two fill
	 * the width in two large portraits; one alone stands as a row, portrait beside words.
	 *
	 * `ask` is for choosing between people: the heading is the question, and each person is an answer to it in large
	 * type. They stand in twos, portraits touching in the middle and the words outside them.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The people who look after the house',
		headingLevel = 'h2',
		lead = 'Meet the people who welcome guests, cook breakfast and know the paths off the lane.',
		people,
		showPortraits = true,
		showWhole = false,
		variant_tone = 'default',
		variant_layout = 'roster',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none; with
	 * no heading shown, the names take the heading's own level and head the section themselves.
	 */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const members = $derived((people ?? []).filter((person) => has(person.name)));
	const count = $derived(members.length);
	const wordsOnly = $derived(!showPortraits || !members.some((person) => has(person.portrait)));
	const ask = $derived(variant_layout === 'ask');
	const directory = $derived(variant_layout === 'directory');
	const rail = $derived(hasIntro && count && !ask);
	const direct = (person) => has(person.contactLabel) && (has(person.contact) || so_editing);
	const long = $derived(ask && members.some((person) =>
		(person.line ?? '').length > 60 || person.name.length > 24 || (person.bio ?? '').length > 190
	));
	const crowd = $derived(count > 4 ? 'many' : count > 2 ? 'few' : 'pair');
</script>

{#snippet contour()}
	<svg class="team__contour" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
		<g fill="none" stroke="currentColor" stroke-width="1">
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 -18)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 -36)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 -54)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 18)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 36)" />
			<path vector-effect="non-scaling-stroke" d="M-10 150 C 30 120, 60 160, 110 130 S 190 80, 230 110 S 290 90, 310 70" transform="translate(0 54)" />
		</g>
	</svg>
{/snippet}

{#if hasIntro || count || so_editing}
	<section
		class={[
			'team', 'so-section', `team--tone-${variant_tone}`, `team--${crowd}`, ask && 'team--ask', variant_layout === 'roster' && 'team--roster',
			long && 'team--long', directory && 'team--directory', rail && 'team--rail',
			wordsOnly && 'team--words', showWhole && 'team--whole', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['team__wrap', so_o?.wrap]}>
			<div class={['team__inner', so_o?.container]}>
				{#if hasIntro}
					<div class={['team__intro-column', rail && so_o?.introColumn]}>
						<div class={['team__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['team__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					</div>
				{/if}
				{#if count}
					<ul class={['team__grid', so_o?.grid]} role="list">
						{#each people as person (person.id)}
							{#if has(person.name)}
								<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
									{#if !wordsOnly}
										<div class={['team__portrait-cell', so_o?.portraitFrame, so_oi?.[person.id]?.portraitFrame]}>
											{#if has(person.portrait)}
												<SoImage image={person.portrait} sizes="auto, 100vw" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
											{:else}
												<div class="team__portrait team__portrait--empty">{@render contour()}</div>
											{/if}
										</div>
									{/if}
									{#if ask && has(person.line)}<p data-so-text={so_text?.('people.line', person.id)} class={['team__line', so_o?.line, so_oi?.[person.id]?.line]}>{person.line}</p>{/if}
									<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
										{#if has(person.link)}
											<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
										{:else}
											<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
										{/if}
									</svelte:element>
									{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
									{#if has(person.bio) || direct(person)}
										<div class="team__bio-cell">
											{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
											{#if direct(person)}
												<SoLink link={person.contact} appearance="text" data-so-text={so_text?.('people.contactLabel', person.id)} class={['team__contact', so_o?.contact, so_oi?.[person.id]?.contact]}>{person.contactLabel}</SoLink>
											{/if}
										</div>
									{/if}
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.team {
		--team-muted: var(--so-color-muted);
		--team-columns: 1;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.team:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		--team-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.team__wrap {
		container: waypost-team / inline-size;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.team__inner {
		--team-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}

	.team__intro-column {
		min-inline-size: 0;
	}
	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44rem;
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
		text-wrap: balance;
	}
	.team__lead {
		max-width: 36rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--team-muted);
	}

	/* On a phone each person is a row: the portrait at the start, name, role and line beside it. */
	.team__grid {
		--team-portrait-width: 100;
		display: grid;
		grid-template-columns: repeat(var(--team-columns), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-grid-gutter);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.team__member {
		display: grid;
		grid-template-columns: minmax(0, calc(40% * var(--team-portrait-width) / 100)) minmax(0, 1fr);
		grid-template-rows: auto auto auto 1fr;
		column-gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
	}
	.team__portrait-cell {
		grid-column: 1;
		grid-row: 1 / span 4;
		align-self: start;
		inline-size: 100%;
		min-inline-size: 0;
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.team__member) :global(.team__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	:where(.team--whole) :global(.team__portrait) {
		object-fit: contain;
	}
	/* A person with no portrait: the plate keeps the shape, with faint contour lines in the text's own ink. */
	.team__portrait:where(.team__portrait--empty) {
		position: relative;
		overflow: hidden;
		background-color: color-mix(in srgb, currentColor 7%, transparent);
		color: color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.team__portrait--empty) :global(.team__contour) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.team__name {
		grid-column: 2;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	/* The link's own box is a fingertip tall; the margin takes the padding back so the name sits where it would. */
	:where(.team__name) :global(.team__link) {
		display: inline-block;
		min-block-size: 44px;
		max-inline-size: 100%;
		align-content: center;
		margin-block: calc(-1 * var(--so-space-2xs));
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.team__name) :global(.team__link):where(:hover) {
			text-decoration-color: currentColor;
		}
	}
	.team__role {
		grid-column: 2;
		margin-block-start: var(--so-space-2xs);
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
	.team__bio-cell {
		grid-column: 2;
		margin-block-start: var(--so-space-xs);
		min-inline-size: 0;
	}
	:where(.team__bio-cell) :global(.team__contact) {
		min-block-size: 44px;
	}
	.team__bio {
		max-width: 42ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--team-muted);
	}

	/* Words alone: one column of words to each person, the line about them at the size of the page's text. */
	.team__member:where(.team--words *) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: none;
	}
	:is(.team__name, .team__role, .team__bio-cell):where(.team--words *) {
		grid-column: 1;
	}
	.team__name:where(.team--words *) {
		padding-block-start: var(--so-space-xs);
	}
	.team__bio:where(.team--words *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* From tablet the portrait stands over the words, and the people share columns. */
	@container waypost-team (min-width: 36rem) {
		.team__grid {
			--team-columns: 2;
		}
		.team__grid:where(.team--many *, .team--few *) {
			--team-columns: 3;
		}
		.team__grid:where(.team--few *):where(:has(.team__member:nth-child(4))) {
			--team-columns: 2;
		}
		.team__member {
			display: flex;
			flex-direction: column;
		}
		.team__name:where(:not(.team--words *)) {
			margin-block-start: var(--so-space-xs);
		}
	}
	/* From desktop the intro takes the start rail, and the people the wide column beside it. */
	@container waypost-team (min-width: 56rem) {
		.team__inner:where(.team--rail *) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.team__intro-column:where(.team--rail *) {
			grid-column: 1 / span var(--team-split);
		}
		.team__grid:where(.team--rail *) {
			grid-column: calc(var(--team-split) + 1) / -1;
		}
		/*
		 * Two people share the width in two large portraits, squared so neither outgrows a screen. A lone portrait stands beside its text.
		 */
		:where(.team--pair:not(.team--rail) .team__member:not(:only-child)) :global(.team__portrait) {
			aspect-ratio: 6 / 5;
			object-position: 50% 22%;
		}
	}

	/* Ask: people in twos, their portraits shoulder to shoulder in the middle and their words outside. */
	.team:where(.team--ask) {
		padding-inline: 0;
		padding-block: var(--so-space-xl) 0;
	}
	.team__wrap:where(.team--ask *) {
		max-width: none;
	}
	.team__intro-column:where(.team--ask *) {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.team__intro:where(.team--ask *) {
		max-width: none;
	}
	.team__heading:where(.team--ask *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.team__grid:where(.team--ask *) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
	}
	.team__member:where(.team--ask *) {
		--team-face: minmax(0, calc(50% * var(--team-portrait-width) / 100));
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--team-face);
		grid-template-rows: 1fr auto auto auto;
		column-gap: 0;
		min-block-size: 24rem;
	}
	.team__portrait-cell:where(.team--ask *) {
		grid-column: 2;
		grid-row: 1 / -1;
		align-self: stretch;
		border-radius: 0;
	}
	:where(.team--ask .team__member) :global(.team__portrait) {
		aspect-ratio: auto;
		block-size: 100%;
		object-position: 50% 20%;
	}
	:is(.team__line, .team__name, .team__role, .team__bio-cell):where(.team--ask *) {
		grid-column: 1;
		margin-inline: var(--so-container-gutter) var(--so-space-md);
	}
	.team__member:where(.team--ask .team__member:nth-child(even)) {
		grid-template-columns: var(--team-face) minmax(0, 1fr);
	}
	.team__portrait-cell:where(.team--ask .team__member:nth-child(even) *) {
		grid-column: 1;
	}
	:is(.team__line, .team__name, .team__role, .team__bio-cell):where(.team--ask .team__member:nth-child(even) *) {
		grid-column: 2;
		margin-inline: var(--so-space-md) var(--so-container-gutter);
	}
	.team__line {
		padding-block: var(--so-space-md);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.84);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		hyphens: auto;
		overflow-wrap: anywhere;
	}
	/* Keep a name and its contacts together if the question or the role is left out. */
	.team__name:where(.team--ask *) {
		grid-row: 2;
		margin-block-start: 0;
		padding-block-start: 0;
		border-block-start: 0;
	}
	.team__role:where(.team--ask *) {
		grid-row: 3;
	}
	.team__bio-cell:where(.team--ask *) {
		grid-row: 4;
	}
	.team__member:where(.team--ask *):where(:not(:has(.team__line))) {
		grid-template-rows: minmax(var(--so-space-lg), 1fr) auto auto auto;
	}
	:is(.team__name, .team__role, .team__bio-cell):where(.team--ask *):where(:last-child) {
		padding-block-end: var(--so-space-lg);
	}
	.team__member:where(.team--ask.team--words *) {
		grid-template-columns: minmax(0, 1fr);
		min-block-size: 0;
	}
	:is(.team__line, .team__name, .team__role, .team__bio-cell):where(.team--ask.team--words .team__member:nth-child(n) *) {
		grid-column: 1;
		margin-inline: var(--so-container-gutter);
	}
	/* Directory rows keep the enquiry link and the relevant person together. */
	:where(.team--directory) .team__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}
	:where(.team--directory:not(.team--words)) .team__member {
		display: grid;
		grid-template-columns: minmax(0, min(32%, calc(8rem * var(--team-portrait-width) / 100))) minmax(0, 1fr);
	}
	:where(.team--directory) .team__name {
		margin-block-start: 0;
	}
	:where(.team--directory) :global(.team__portrait) {
		aspect-ratio: 1;
		object-position: 50% 22%;
	}
	:where(.team--directory) .team__bio {
		max-width: 60ch;
	}
	@container waypost-team (min-width: 36rem) {
		.team__member:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.team--roster:not(.team--words)) .team__member:where(:only-child) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-md)) * 5 / 12 * var(--team-portrait-width) / 100)) minmax(0, 1fr);
		}
		:where(.team--roster .team__member:only-child) .team__name {
			margin-block-start: 0;
		}
		/* A longer question or biography gets a complete row. */
		:where(.team--long) .team__member {
			--team-face: minmax(0, calc(42% * var(--team-portrait-width) / 100));
		}
	}
	@container waypost-team (min-width: 60rem) {
		.team__line {
			font-size: var(--so-text-h2-size);
		}
		.team__grid:where(.team--ask:not(.team--long) *):where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.team__member:where(.team--ask:not(.team--words) *) {
			min-block-size: 33rem;
		}
		/* A last person without a partner takes the full row. */
		:where(.team--ask) .team__member:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container waypost-team (width < 36rem) {
		:where(.team--long:not(.team--words)) .team__member {
			display: flex;
			flex-direction: column;
			min-block-size: 0;
		}
		:where(.team--long) .team__portrait-cell {
			aspect-ratio: 6 / 5;
		}
		:where(.team--long) :is(.team__line, .team__name, .team__role, .team__bio-cell) {
			margin-inline: var(--so-container-gutter);
		}
	}
	/* In a narrow column, preserve enough space to read a full name and biography. */
	@container waypost-team (width < 19rem) {
		.team__member {
			display: flex;
			flex-direction: column;
			min-block-size: 0;
		}
		.team__portrait-cell {
			max-inline-size: 9rem;
			margin-block-end: var(--so-space-xs);
		}
		:where(.team--ask) .team__portrait-cell {
			max-inline-size: none;
			aspect-ratio: 6 / 5;
		}
		:where(.team--ask) :is(.team__line, .team__name, .team__role, .team__bio-cell) {
			margin-inline: var(--so-container-gutter);
		}
	}
</style>
