<script>
	/**
	 * Team: portraits on one 4:5 ratio, each with a plain caption under it: the name (a link when the person has a
	 * profile), the role in the quiet ink, a line of bio. No cards, no frames. Two across on a phone, three on a tablet,
	 * four from desktop, starting on the section's start edge so a small team does not centre itself; a team of two or
	 * three sits beside its heading from desktop up.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Studio',
		heading = 'The people behind the work',
		headingLevel = 'h2',
		lead = 'A small studio: the people you meet at the first visit are the people who do the work.',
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
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
							<SoImage image={person.portrait} sizes={cropped(person.portrait, 4 / 5, 'auto, (min-width: 1024px) 33vw, 50vw')} class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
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

<style>
	.team {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--team-quiet: var(--so-color-muted);
		--team-line: var(--so-color-border);
		--team-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.team:where(.team--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		--team-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--team-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--team-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.team__inner {
		--team-split: 4;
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
		min-width: 0;
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--team-quiet);
	}
	.team__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.team__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--team-quiet);
	}

	/* People as a row of portraits on one ratio, each with a plain caption: the name, the role, a line of bio. */
	.team__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	.team__member {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	:where(.team__member) :global(.team__portrait) {
		width: 100%;
		aspect-ratio: 4 / 5;
		margin-block-end: var(--so-space-xs);
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
		object-position: 50% 30%;
	}
	.team__name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A name that links stretches its link over the whole person, portrait included, so the target is large. */
	:where(.team__member) :global(.team__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block: 0 calc(-1 * var(--so-space-xs));
		text-decoration: none;
	}
	:where(.team__member) :global(.team__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.team__member:hover) :global(.team__link) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.team__role {
		color: var(--team-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.team__bio {
		max-width: 26em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	@media (min-width: 768px) {
		.team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.team__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		/* A team of two or three would fill half a row of four: its heading takes the margin rail instead, and the
		   people the columns beside it, so the row is full and each portrait is larger. */
		.team__inner:where(:has(.team__intro):has(.team__member:last-child:nth-child(-n + 3))) {
			display: grid;
			--team-columns: max(2, var(--so-grid-columns));
			--team-rail: round(max(1, min(var(--team-columns) - 1, var(--team-columns) * var(--team-split) / 12)), 1);
			grid-template-columns: repeat(var(--team-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.team__inner:has(.team__member:last-child:nth-child(-n + 3))) .team__intro {
			grid-column: 1 / span var(--team-rail);
		}
		:where(.team__inner:has(.team__intro):has(.team__member:last-child:nth-child(-n + 3))) .team__grid {
			grid-column: calc(var(--team-rail) + 1) / -1;
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.team__inner:has(.team__intro):has(.team__member:last-child:nth-child(2))) .team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
