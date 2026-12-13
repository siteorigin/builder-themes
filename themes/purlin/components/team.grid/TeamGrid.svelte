<script>
	/**
	 * Team, plain: an eyebrow, a heading and supporting copy, then a list of people, each an optional portrait, a name
	 * (a link to their profile when they have one), a role and a short bio. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		people,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
</script>

<!-- With nothing to show, a published page leaves the section out rather than a heading over nothing; the editor keeps it. -->
{#if has(people) || so_text}
<section class={['team', 'so-section', `team--layout-${variant_layout}`, `team--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as person (person.id)}
					<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if has(person.portrait)}
							<SoImage image={person.portrait} sizes="auto, 100vw" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
						{/if}
						<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
							{#if has(person.link)}
								<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
							{:else}
								<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
							{/if}
						</svelte:element>
						{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}
						{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's team: the people who turn up, as ruled entries rather than cards. A squared 1:1 portrait when there is one, a
	 * hairline, then the name (a link when they have a profile), the role in the brand colour and a short line. With no
	 * portraits it is a clean ruled list of names and roles.
	 */
	:where(.team--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.team--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.team--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.team) {
		--team-rule: var(--so-color-border);
		--team-quiet: var(--so-color-muted);
		--team-field: var(--so-color-surface);
	}
	.team {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.team--tone-inverse) {
		--team-rule: color-mix(in srgb, currentColor 26%, transparent);
		--team-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--team-field: color-mix(in srgb, currentColor 8%, transparent);
	}	/* The opening sign's ground, for a section that opens its page. */
	:where(.team--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--team-rule: color-mix(in srgb, currentColor 30%, transparent);
		--team-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.team__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.team__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.team__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.team__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}	/* As a page's title the heading takes the page title's size. */
	.team__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.team__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--team-quiet); text-wrap: pretty; }

	/* People as ruled entries: a squared portrait when there is one, then a rule, the name, the role and a short line. */
	.team__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl) var(--so-space-lg); margin: 0; padding: 0; list-style: none; }
	.team__member { display: grid; align-content: start; gap: var(--so-space-2xs); min-width: 0; }
	:where(.team__member) :global(.team__portrait) { display: block; width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: var(--so-radius-sm); }
	:where(.team__member) :global(.so-img--placeholder) { min-height: 0; align-content: center; border-radius: var(--so-radius-sm); }
	.team__name {
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--team-rule);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	:where(.team__name) :global(.team__link) { display: inline-flex; align-items: center; min-height: 2.75rem; color: inherit; text-decoration: none; }
	@media (hover: hover) { :where(.team__name) :global(.team__link:where(:hover)) { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1.5px; } }
	.team__role { font-size: var(--so-text-small-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-small-line-height); color: var(--so-surface-ink, var(--so-color-brand)); }
	.team__bio { max-width: 30em; margin-block-start: var(--so-space-2xs); font-size: var(--so-text-small-size); line-height: var(--so-text-body-line-height); color: var(--team-quiet); text-wrap: pretty; }
	@media (min-width: 640px) { .team__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	@media (min-width: 640px) and (max-width: 1023.98px) { .team__grid:where(:has(> :nth-child(3):last-child)) { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--so-space-md); } }
	@media (min-width: 1024px) { .team__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); } }
	/* A one-person business is a person at a reading width, not a third of a row; two people share the row. */
	@media (min-width: 640px) { .team__grid:where(:has(> :only-child)) { grid-template-columns: minmax(0, 36rem); } }
	@media (min-width: 1024px) { .team__grid:where(:has(> :nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	/* Small portraits: a name and a face on one line, for a page where the people are not the subject. */
	:where(.team--layout-rows) .team__grid { row-gap: var(--so-space-md); }
	:where(.team--layout-rows) .team__member:where(:has(:global(.team__portrait, .so-img--placeholder))) { grid-template-columns: 5.5rem minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: var(--so-space-md); }
	:where(.team--layout-rows .team__member) :global(:is(.team__portrait, .so-img--placeholder)) { grid-row: 1 / span 3; align-self: start; }
	:where(.team--layout-rows) .team__name { border-block-start: 0; padding-block-start: 0; }
	/* Three across a tablet leave no room beside a portrait, so it stands over its name there. */
	@media (min-width: 640px) and (max-width: 1023.98px) {
		.team__member:where(.team--layout-rows .team__grid:has(> :nth-child(3):last-child) > *) { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; }
		:where(.team--layout-rows .team__grid:has(> :nth-child(3):last-child) .team__member) :global(:is(.team__portrait, .so-img--placeholder)) { grid-row: auto; width: 5.5rem; }
	}
	@media (forced-colors: active) { .team__eyebrow::before { background: Highlight; } }
</style>
