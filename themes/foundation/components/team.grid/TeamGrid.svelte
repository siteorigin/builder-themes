<script>
	/**
	 * Profiles with tall portraits, or a ruled staff directory. With one person,
	 * or a mix of people with and without portraits, the balanced layout pairs
	 * each picture with its own words instead of reserving space for missing ones.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The team',
		heading = 'The people you will work with',
		headingLevel = 'h2',
		lead = 'From the first measurements to the last delivery, here’s who to call at each stage.',
		people = [],
		portraitShape = 'portrait',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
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
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', so_editing && 'team--editing', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, `team--shape-${portraitShape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as item (item.id)}
					{#if has(item.name) || has(item.portrait) || has(item.role) || has(item.bio)}
						<li data-portrait={has(item.portrait) || undefined} class={['team__member', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.portrait)}
								<SoImage
									image={item.portrait}
									sizes="auto, (max-width: 479px) 112px, (min-width: 1024px) 400px, 50vw"
									class={['team__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]}
								/>
							{/if}
							{#if has(item.name) || has(item.role)}
								<div class="team__identity">
									{#if has(item.name)}
										<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[item.id]?.name]}>
											{#if has(item.link)}
												<SoLink data-so-text={so_text?.('people.name', item.id)} link={item.link} appearance="plain" class="team__link">{item.name}</SoLink>
											{:else}
												<span data-so-text={so_text?.('people.name', item.id)}>{item.name}</span>
											{/if}
										</svelte:element>
									{/if}
									{#if has(item.role)}<p data-so-text={so_text?.('people.role', item.id)} class={['team__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</p>{/if}
								</div>
							{/if}
							{#if has(item.bio)}<p data-so-text={so_text?.('people.bio', item.id)} class={['team__bio', so_o?.bio, so_oi?.[item.id]?.bio]}>{item.bio}</p>{/if}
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

	.team:where(:not(.team--editing):not(:has(.team__intro, .team__member))),
	.team__grid:where(:not(:has(.team__member))) {
		display: none;
	}
	.team__inner {
		container: staff / inline-size;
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
	.team__member,
	.team__identity {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-xs);
	}
	:where(.team__member) :global(.team__portrait) {
		width: 100%;
		max-width: 100%;
		aspect-ratio: 4 / 5;
		margin-block-end: var(--so-space-sm);
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}
	:where(.team--shape-square, .team--shape-round) :global(.team__portrait) {
		aspect-ratio: 1;
	}
	:where(.team--shape-round) :global(.team__portrait) {
		border-radius: var(--so-radius-pill);
	}
	:where(.team--shape-original) :global(.team__portrait) {
		aspect-ratio: auto;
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
		/* design-lint-allow selector-weight: a class and :hover, as heavy as the theme's own hover of a plain link (.so-plain-link:hover), which it follows, so the name takes the link color instead of its underline (REVIEW.md D12) */
		:where(.team__name) :global(.team__link:hover) {
			color: var(--so-color-brand);
			text-decoration: none;
		}
		/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
		:where(.team--tone-inverse .team__name) :global(.team__link:hover) {
			color: var(--so-color-accent);
		}
	}
	.team__role {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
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

	/* On phones and touchscreens a linked name is a fingertip wide and tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px), (pointer: coarse) {
		:where(.team__name) :global(a.team__link) {
			display: inline-block;
			min-width: 44px;
			min-height: 44px;
			align-content: center;
		}
	}

	/* At the widths between a phone and a wide page, portraits pair up. A
	   group of three stays together once each member has room. */
	@container staff (width >= 33rem) {
		.team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container staff (width >= 42rem) {
		:where(.team--layout-default) .team__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container staff (width >= 56rem) {
		.team__lead {
			margin-block-start: var(--so-space-md);
		}
		:where(.team--layout-default) .team__grid:where(:has(> :nth-child(5))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.team--layout-four-columns) .team__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* A directory of names, roles and notes. Each rule starts at the same
	   margin, even if one profile has no picture. */
	:where(.team--layout-directory) .team__grid,
	:where(.team--layout-default) .team__grid:where(:has(.team__member:not([data-portrait])):has(:global(.team__portrait))) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.team--layout-directory) .team__member,
	:where(.team--layout-default .team__grid:has(.team__member:not([data-portrait])):has(:global(.team__portrait))) .team__member {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	@container staff (width >= 33rem) {
		:where(.team--layout-directory) .team__member,
		:where(.team--layout-default .team__grid:has(.team__member:not([data-portrait])):has(:global(.team__portrait))) .team__member {
			display: grid;
			grid-template-columns: minmax(0, 6rem) minmax(0, 1fr) minmax(0, 1.3fr);
			align-items: center;
			column-gap: var(--so-space-xl);
		}
		:where(.team__member:not([data-portrait])) > .team__identity {
			grid-column: 1 / 3;
		}
		:where(.team__member) :global(.team__portrait) {
			align-self: start;
		}
		:where(.team--layout-directory, .team--layout-default .team__grid:has(.team__member:not([data-portrait]))) :global(.team__portrait) {
			margin-block-end: 0;
		}
		:where(.team--layout-default) .team__member:where(:only-child) {
			grid-column: 1 / -1;
			max-width: var(--so-container-reading);
		}
		:where(.team--layout-default) .team__member:where(:only-child:has(:global(.team__portrait))) {
			display: grid;
			grid-template-columns: min(38%, 18rem) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-xl);
		}
		:where(.team--layout-default .team__member:only-child) :global(.team__portrait) {
			grid-row: span 2;
			margin-block-end: 0;
		}
	}
	/* The portrait takes at most a third of the phone line. At high zoom the
	   biography starts below the picture and gets the full width. */
	@container staff (width < 33rem) {
		.team__member:where(:has(:global(.team__portrait))) {
			display: grid;
			grid-template-columns: min(34%, 7rem) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-md);
		}
		:where(.team__member) :global(.team__portrait) {
			grid-row: 1 / span 2;
			align-self: start;
			margin-block-end: 0;
		}
	}
	@container staff (width < 21rem) {
		:where(.team__member) :global(.team__portrait) {
			grid-row: 1;
		}
		:where(.team__member[data-portrait]) .team__identity {
			align-self: center;
		}
		.team__bio {
			grid-column: 1 / -1;
		}
	}
</style>
