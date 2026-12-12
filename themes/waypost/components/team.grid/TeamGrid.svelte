<script>
	/**
	 * Team, drawn as a roster of hosts: from desktop the intro takes the start rail and the people the wide column
	 * beside it, portraits all at one 4:5 shape with the name flush below a hairline, then the role in small caps and a
	 * short line about them. A person without a portrait keeps their place as quiet contour artwork, and when nobody has one the
	 * roster is words alone, each hung from its rule. On a phone each
	 * person is a row, the portrait beside their words. Few people (up to four) share two columns; more, three. Two fill
	 * the width in two large portraits; one alone stands as a row, portrait beside words.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The people who look after the house',
		headingLevel = 'h2',
		lead = 'A few words about the people you will meet when you arrive.',
		people,
		variant_tone = 'default',
		so_text,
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
	const count = $derived((people ?? []).length);
	/** Nobody has a portrait: the roster is drawn in words, not as a row of empty plates. */
	const wordsOnly = $derived(!(people ?? []).some((person) => has(person.portrait)));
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

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--${crowd}`, hasIntro && 'team--rail', wordsOnly && 'team--words', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['team__intro-column', so_o?.introColumn]}>
				<div class={['team__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="team__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if has(people)}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as person (person.id)}
					<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if !wordsOnly}
							<div class="team__portrait-cell">
								{#if has(person.portrait)}
									<SoImage image={person.portrait} sizes="auto, 100vw" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
								{:else}
									<div class={['team__portrait', 'team__portrait--empty', so_o?.portrait, so_oi?.[person.id]?.portrait]}>{@render contour()}</div>
								{/if}
							</div>
						{/if}
						<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
							{#if has(person.link)}
								<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
							{:else}
								<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
							{/if}
						</svelte:element>
						{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}
						{#if has(person.bio)}<div class="team__bio-cell"><p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p></div>{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.team {
		--team-muted: var(--so-color-muted);
		--team-columns: 1;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.team:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		--team-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.team__inner {
		--team-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.team__intro-column {
		min-inline-size: 0;
	}
	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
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
		grid-template-columns: minmax(6rem, calc(40% * var(--team-portrait-width) / 100)) minmax(0, 1fr);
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
	}
	:where(.team__member) :global(.team__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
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
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.team__name) :global(.team__link):where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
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
		padding-block-start: var(--so-space-sm);
	}
	.team__bio:where(.team--words *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* From tablet the portrait stands over the words, and the people share columns. */
	@media (min-width: 640px) {
		.team {
			--team-columns: 2;
		}
		.team:where(.team--many, .team--few) {
			--team-columns: 3;
		}
		.team:where(.team--few:has(.team__member:nth-child(4))) {
			--team-columns: 2;
		}
		.team__member {
			display: flex;
			flex-direction: column;
		}
		.team__name:where(:not(.team--words *)) {
			margin-block-start: var(--so-space-sm);
		}
	}
	/* From desktop the intro takes the start rail, and the people the wide column beside it. */
	@media (min-width: 1024px) {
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
		 * Two people share the width in two large portraits, squared so neither outgrows a screen. One person alone stands as
		 * a row, the portrait beside their words.
		 */
		:where(.team--pair:not(.team--rail) .team__member:not(:only-child)) :global(.team__portrait) {
			aspect-ratio: 6 / 5;
			object-position: 50% 22%;
		}
		.team__member:where(.team__member:only-child):where(:not(.team--words *)) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-md)) * 5 / 12 * var(--team-portrait-width) / 100)) minmax(0, 1fr);
		}
		.team__name:where(.team__member:only-child *) {
			margin-block-start: 0;
		}
		.team__member:where(.team--rail .team__member:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
