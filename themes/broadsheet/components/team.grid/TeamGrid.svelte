<script>
	/**
	 * Broadsheet's staff box: the people behind the publication set like the masthead's staff list, not a wall of
	 * portraits. After the kicker, heading and italic standfirst on one start edge, the people run in columns of type
	 * parted by thin column rules: each opens with the role in the label face, then the name in the headline face and a
	 * line about them in the reading face (REVIEW.md D8). A linked name carries a small arrow after it. A portrait is optional and small, a 4:5 plate at the start of its entry with
	 * the words beside it; an entry without one is words alone, so the box reads complete with no pictures at all.
	 *
	 * The role is written after the name, so a screen reader hears the name first, and shown above it, as a masthead
	 * sets it.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The people who make the magazine',
		headingLevel = 'h2',
		lead = 'We work from two rooms above a hardware store, and from wherever our writers happen to be that season.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="team__inner">
		{#if hasIntro}
			<div class="team__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="team__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="team__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if has(people)}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as person (person.id)}
					<li class={['team__member', has(person.portrait) && 'team__member--portrait', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if has(person.portrait)}
							<SoImage image={person.portrait} sizes="auto, 6rem" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
						{/if}
						{#if has(person.name)}
						<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
							{#if has(person.link)}
								<SoLink link={person.link} appearance="plain" class="team__link"><span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span><SoIcon name="arrow-right" class="team__arrow" /></SoLink>
							{:else}
								<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
							{/if}
						</svelte:element>
						{/if}
						{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}
						{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class="team__bio">{person.bio}</p>{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.team {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.team:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.team__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.team__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst on the reading measure (REVIEW.md D4). */
	.team__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The staff list: one column on a phone, two from 600 px, three from desktop. Every entry after the first in its row
	 * carries the column rule at its start, with the gutter either side of it. */
	.team__grid {
		--team-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* An entry: the role over the name, then the line about them. With a portrait, the plate holds the start column
	 * and the words run beside it. */
	.team__member {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'role' 'name' 'bio';
		align-content: start;
		min-width: 0;
	}
	.team__member:where(.team__member--portrait) {
		grid-template-columns: 4.5rem minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		grid-template-areas: 'portrait role' 'portrait name' 'portrait bio';
		column-gap: var(--so-space-md);
	}
	:where(.team__member) :global(.team__portrait) {
		grid-area: portrait;
		width: 100%;
		aspect-ratio: 4 / 5;
		min-height: 0;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* Over a heading less than twice its size, so in sentence case, not tracked capitals (REVIEW.md D25). */
	.team__role {
		grid-area: role;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-label-weight, 600);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.team__name {
		grid-area: name;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* A linked name reads as the name: the headline face and the ink, turning red under the pointer (the theme's own
	 * hover of a plain link). It stands alone, so it is at least 24 px tall, and 44 px on a touch screen. */
	:where(.team__name) :global(.team__link) {
		display: inline-block;
		min-block-size: 24px;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	/* A linked name carries a small arrow after it, at rest, inside the link's own focus ring and touch target. */
	:where(.team__name) :global(.team__arrow) {
		display: inline-block;
		inline-size: 0.6em;
		block-size: 0.6em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: 0.05em;
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse .team__name) :global(.team__arrow) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.team__name) :global(.team__arrow:where(:dir(rtl))) {
		scale: -1 1;
	}
	@media (hover: hover) {
		:where(.team__name) :global(.team__arrow:where(.team__link:hover *)) {
			color: inherit;
		}
	}
	@media (any-pointer: coarse) {
		:where(.team__name) :global(.team__link) {
			min-block-size: 44px;
			align-content: center;
		}
	}
	/* The bio is a sentence the reader reads: body text in full ink, taking its column (REVIEW.md D4, D8). */
	.team__bio {
		grid-area: bio;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	:where(.team--tone-inverse) .team__role {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From tablet width the opening stands on the masthead's axis over the columns, as every section front does; the
	 * entries keep their start edge in their columns, and a phone keeps one start edge. */
	@media (min-width: 768px) {
		.team__intro {
			display: grid;
			justify-items: center;
			text-align: center;
		}
		.team__lead {
			text-wrap: balance;
		}
	}

	/* From 600 px the entries in a row share its role, name and line tracks, so a name stays level with its
	 * neighbours' when its entry has no role, and the role track closes when no entry in the row has one. The rows of
	 * entries stand apart by space. */
	@media (min-width: 600px) {
		.team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 0;
		}
		.team__member {
			grid-row: span 3;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		.team__member:where(.team__member--portrait) {
			grid-template-rows: subgrid;
		}
		.team__member:where(:nth-child(n + 3)) {
			margin-block-start: var(--so-space-2xl);
		}
		.team__member:where(:nth-child(2n)) {
			padding-inline-start: calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--team-rule);
		}
		.team__member:where(:nth-child(2n + 1)) {
			padding-inline-end: calc(var(--so-grid-gutter) / 2);
		}
	}

	@media (min-width: 1024px) {
		.team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.team__member:where(:nth-child(-n + 3)) {
			margin-block-start: 0;
		}
		/* Every entry carries the rule and room either side; the first in each row of three drops them at its start,
		 * and the last at its end. */
		.team__member:where(:nth-child(n)) {
			padding-inline: calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--team-rule);
		}
		.team__member:where(:nth-child(3n + 1)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.team__member:where(:nth-child(3n)) {
			padding-inline-end: 0;
		}
	}
</style>
