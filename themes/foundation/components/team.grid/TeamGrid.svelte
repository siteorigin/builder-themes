<script>
	/**
	 * Team: the people a client will work with, each a tall portrait over a name (a link to their profile when they have one), a
	 * role and a line about them, one to three across.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The team',
		heading = 'The people you will work with',
		headingLevel = 'h2',
		lead = 'A small, experienced team who care about getting the details right.',
		people = [],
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
	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	/** Three people, whom two columns would leave one alone on a row; on tablets they share one row. */
	const trio = $derived(Array.isArray(people) && people.length === 3);
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if has(people)}
			<ul class={['team__grid', trio && 'team__grid--trio', so_o?.grid]}>
				{#each people as person (person.id)}
					<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if has(person.portrait)}
							<SoImage
								image={person.portrait}
								sizes={trio ? '(min-width: 1024px) 400px, (min-width: 768px) 33vw, 100vw' : '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw'}
								class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
							/>
						{/if}
						<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
							{#if has(person.link)}
								<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
							{:else}
								<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
							{/if}
						</svelte:element>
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
		max-width: 760px;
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
	}
	.team__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.team__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.team__member {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	:where(.team__member) :global(.team__portrait) {
		aspect-ratio: 4 / 5;
		margin-block-end: var(--so-space-sm);
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}
	/* On a phone each person is a row, the portrait beside the words, rather than a screen each. */
	@media (max-width: 479.98px) {
		.team__member:where(:has(:global(.team__portrait))) {
			display: grid;
			grid-template-columns: 7rem minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-md);
		}
		:where(.team__member) :global(.team__portrait) {
			grid-row: 1 / span 3;
			align-self: start;
			margin-block-end: 0;
		}
	}
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.team__name) :global(.team__link) {
		display: inline;
		min-height: 0;
		padding: 0;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: a class and :hover, as heavy as the theme's own hover of a plain link (.so-plain-link:hover), which it follows, so the name keeps its closer underline */
		:where(.team__name) :global(.team__link:hover) {
			text-decoration: underline;
			text-underline-offset: 0.15em;
		}
	}
	.team__role {
		font-size: calc(var(--so-text-body-size) * 0.95);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	:where(.team--tone-inverse) .team__role {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.team__bio {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__bio {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* At phone width a linked name is a fingertip wide and tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.team__name) :global(a.team__link) {
			display: inline-block;
			min-width: 44px;
			min-height: 44px;
			align-content: center;
		}
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.team__grid:where(.team__grid--trio) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 1024px) {
		.team__lead {
			margin-block-start: var(--so-space-md);
		}
		.team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
