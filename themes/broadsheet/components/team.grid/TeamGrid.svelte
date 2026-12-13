<script>
	/**
	 * Broadsheet's staff box: the people behind the publication set like the masthead's staff list, not a wall of
	 * portraits. Under an opening centred from tablet, the people run in equal columns of type parted by thin column
	 * rules: each opens with the name in the headline face, the role under it in small print, then a line about them in the
	 * reading face (REVIEW.md D8). A linked name carries a small arrow after it. Without portraits they stand three across
	 * on a wide screen. A portrait is optional, a 4:5 plate beside the words, large enough to know a face by; when anyone
	 * has one the people stand two across, to make room for it (REVIEW.md D43).
	 * In Sentences the portraits stand edge to edge in one row, each over its person's sentence; on a phone they run down
	 * the start side.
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
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** In Sentences a name runs straight into the line about them, and the role closes it. */
	const sentences = $derived(variant_layout === 'sentences');
	/** A line that starts with a capital is a sentence of its own, so the name before it takes a full stop (a linked name has its arrow). */
	const stopped = (person) => sentences && !has(person.link) && has(person.bio) && /^\p{Lu}/u.test(person.bio);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const portraits = $derived(Boolean(people?.some((person) => has(person.portrait))));
	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="team__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['team__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(people)}
			<ul class={['team__grid', portraits && 'team__grid--portraits', so_o?.grid]}>
				{#each people as person (person.id)}
					<li class={['team__member', has(person.portrait) && 'team__member--portrait', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if has(person.portrait)}
							<SoImage image={person.portrait} sizes={sentences ? "auto, (min-width: 768px) 16rem, 8rem" : "auto, (min-width: 1024px) 10rem, 6rem"} class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
						{/if}
						{#if has(person.name) || (has(person.role) && !sentences)}
							<div class="team__head">
								{#if has(person.name)}
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
									{#if has(person.link)}
										<SoLink link={person.link} appearance="plain" class="team__link"><span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span><SoIcon name="arrow-right" class="team__arrow" /></SoLink>
									{:else}
										<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>{#if stopped(person)}.{/if}
									{/if}
								</svelte:element>
								{/if}
								{#if !sentences}{@render role(person)}{/if}
							</div>
						{/if}
						{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class="team__bio">{person.bio}</p>{/if}
						{#if sentences}{@render role(person)}{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

{#snippet role(person)}{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}{/snippet}

<style>
	.team {
		align-content: center;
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

	/* On a phone the opening sits closer to the people than they sit to each other (REVIEW.md D1). */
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
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.team__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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

	/* The staff list: one column on a phone. */
	.team__grid {
		--team-portrait-scale: 100;
		--team-directory-split: 5;
		--team-sentence-scale: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* An entry: the name with the role under it, never over it (REVIEW.md D25), then the line about them. With a portrait,
	 * the plate stands beside the name and role, and the line runs under both, the full width of a phone. */
	.team__member {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'head' 'bio';
		align-content: start;
		min-width: 0;
	}
	.team__member:where(.team__member--portrait) {
		grid-template-columns: calc(6rem * var(--team-portrait-scale) / 100) minmax(0, 1fr);
		grid-template-areas: 'portrait head' 'bio bio';
		column-gap: var(--so-space-md);
	}
	:where(.team__member) :global(.team__portrait) {
		grid-area: portrait;
		align-self: start;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.team__head {
		grid-area: head;
		min-width: 0;
	}
	.team__role {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.team__name {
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

	.team__head:where(.team__member--portrait *) {
		align-self: center;
	}
	.team__bio:where(.team__member--portrait *) {
		margin-block-start: var(--so-space-md);
	}

	/* From 600 px two columns, with a column rule in the gutter before every entry but the first in its row, a little
	 * nearer the text before it (REVIEW.md D44). The entries
	 * in a row share its name and line tracks, so the lines about them start level; the rows stand apart by space. */
	@media (min-width: 600px) {
		.team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
		}
		.team__member {
			position: relative;
			grid-row: span 2;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		.team__member:where(:nth-child(n + 3)) {
			margin-block-start: var(--so-space-2xl);
		}
		.team__member::after {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.team__member:where(:nth-child(2n))::after {
			content: '';
		}
		/* A portrait sets its entry's height, so with portraits each entry keeps its own tracks. */
		.team__member:where(.team__grid--portraits > *) {
			grid-row: auto;
			grid-template-rows: auto 1fr;
		}
	}

	/* From tablet width the opening stands on the masthead's axis over the columns, as every section front does; the
	 * entries keep their start edge in their columns, and a phone keeps one start edge. The line about a person goes
	 * beside the portrait, under the role. */
	@media (min-width: 768px) {
		.team__inner {
			row-gap: var(--so-space-2xl);
		}
		.team__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.team__lead {
			text-wrap: balance;
		}
		.team__member:where(.team__member--portrait) {
			grid-template-areas: 'portrait head' 'portrait bio';
		}
		.team__head:where(.team__member--portrait *) {
			align-self: start;
		}
		.team__bio:where(.team__member--portrait *) {
			margin-block-start: var(--so-space-xs);
		}
	}

	@media (min-width: 1024px) {
		.team__member:where(.team__member--portrait) {
			grid-template-columns: calc(10rem * var(--team-portrait-scale) / 100) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		/* Three across without portraits. */
		.team__grid:where(:not(.team__grid--portraits)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.team__member:where(.team__grid:not(.team__grid--portraits) > :nth-child(3)) {
			margin-block-start: 0;
		}
		.team__member:where(.team__grid:not(.team__grid--portraits) > *)::after {
			content: '';
		}
		.team__member:where(.team__grid:not(.team__grid--portraits) > :nth-child(3n + 1))::after {
			content: none;
		}
	}

	/* Directory: a page of who does what. The heading runs along the start edge, the standfirst under it, then one
	 * ruled row a person across the page: the name with the role under it, then the line about them in the wider
	 * column, so a reader runs down the names. */
	.team__heading:where(.team--layout-directory *) {
		max-width: none;
	}
	.team__intro:where(.team--layout-directory *, .team--layout-sentences *) {
		align-items: start;
		text-align: start;
	}
	.team__lead:where(.team--layout-directory *, .team--layout-sentences *) {
		text-wrap: pretty;
	}
	.team__grid:where(.team--layout-directory *) {
		display: block;
	}
	.team__member:where(.team--layout-directory *) {
		margin-block-start: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.team__member:where(.team--layout-directory *):where(:first-child) {
		border-block-start-color: currentColor;
	}
	.team__member:where(.team--layout-directory *):where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.team__member:where(.team--layout-directory .team__grid:not(.team__grid--portraits) > *)::after {
		content: none;
	}
	@media (min-width: 768px) {
		.team__member:where(.team--layout-directory .team__grid > :not(.team__member--portrait)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--team-directory-split) / 12)) minmax(0, 1fr);
			grid-template-rows: auto;
			grid-template-areas: 'head bio';
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.team__bio:where(.team--layout-directory .team__member:not(.team__member--portrait) *) {
			margin-block-start: 0;
		}
		/* The names are what the page is read by, so they are its largest type under the title. */
		.team__name:where(.team--layout-directory *) {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	/* Sentences: the staff told in as many sentences as it has people, each across the page at the size of a heading.
	 * The name in bold is the subject, the line about them the rest of the sentence, and the role closes it small. */
	.team__grid:where(.team--layout-sentences *) {
		--team-sentence-size: calc(var(--so-text-h2-size) * var(--team-sentence-scale) / 100);
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
	}
	.team__member:where(.team--layout-sentences *) {
		display: block;
		margin-block-start: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--team-sentence-size);
		line-height: 1.25;
		overflow-wrap: break-word;
		text-wrap: pretty;
	}
	.team__member:where(.team--layout-sentences .team__grid > *)::after {
		content: none;
	}
	.team__head:where(.team--layout-sentences *),
	.team__name:where(.team--layout-sentences *),
	.team__bio:where(.team--layout-sentences *) {
		display: inline;
		margin: 0;
	}
	.team__name:where(.team--layout-sentences *),
	.team__bio:where(.team--layout-sentences *) {
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* Under the sentence on a phone, every time; from tablet it ends the last line, whole. */
	.team__role:where(.team--layout-sentences *) {
		display: block;
		margin-block-start: var(--so-space-2xs);
	}
	@media (min-width: 768px) {
		.team__role:where(.team--layout-sentences *) {
			display: inline-block;
			max-width: 100%;
			margin-block-start: 0;
			margin-inline-start: 0.25em;
		}
	}
	:where(.team--layout-sentences .team__name) :global(.team__link) {
		display: inline;
	}
	/* With portraits the staff is a row of pictures, edge to edge along one line, each over its sentence at a reading size.
	 * On a phone the pictures run down the start side with the sentences beside them. */
	.team__grid:where(.team--layout-sentences .team__grid--portraits) {
		--team-sentence-size: calc(var(--so-text-lead-size) * var(--team-sentence-scale) / 100);
		row-gap: 0;
	}
	.team__member:where(.team--layout-sentences .team__grid--portraits > *) {
		min-height: calc(9.5rem * var(--team-portrait-scale) / 100);
		padding-inline-start: calc(8.6rem * var(--team-portrait-scale) / 100);
		padding-block: var(--so-space-sm);
		position: relative;
		line-height: 1.35;
	}
	.team__role:where(.team--layout-sentences .team__grid--portraits *) {
		display: block;
		margin-block-start: var(--so-space-xs);
		margin-inline-start: 0;
	}
	:where(.team--layout-sentences .team__member) :global(.team__portrait) {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: calc(7.6rem * var(--team-portrait-scale) / 100);
		height: 100%;
		object-fit: cover;
	}
	@media (min-width: 768px) {
		.team__grid:where(.team--layout-sentences .team__grid--portraits) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(14rem * var(--team-portrait-scale) / 100)), 1fr));
			gap: var(--so-space-2xl) 0;
		}
		.team__member:where(.team--layout-sentences .team__grid--portraits > *) {
			min-height: 0;
			padding-block: 0;
			padding-inline: 0 var(--so-space-md);
		}
		.team__member:where(.team--layout-sentences .team__grid--portraits > :not(.team__member--portrait)) {
			padding-inline-start: var(--so-space-md);
		}
		:where(.team--layout-sentences .team__member) :global(.team__portrait) {
			position: static;
			display: block;
			width: calc(100% + var(--so-space-md));
			max-width: none;
			height: auto;
			aspect-ratio: 4 / 5;
			margin-block-end: var(--so-space-md);
		}
	}
	@media (min-width: 1024px) {
		.team__grid:where(.team--layout-sentences .team__grid--portraits) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(11rem * var(--team-portrait-scale) / 100)), 1fr));
		}
	}
</style>
