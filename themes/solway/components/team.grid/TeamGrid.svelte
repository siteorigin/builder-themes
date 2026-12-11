<script>
	/**
	 * The practitioners: a portrait in a rounded 4:5 frame with the name and role flush below it, a short bio and,
	 * when the owner supplies them, credentials. As a grid (up to four to a row, then three, two and one) or as a profile
	 * (the portrait beside the full biography, for a solo practice or a lead practitioner). A person with a link has
	 * their name as the link, stretched over the card. A person with no portrait keeps a quiet tinted frame, so a row
	 * stays level; when nobody has one there are no frames at all.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The people you will see',
		headingLevel = 'h2',
		lead = '',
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
	/** Up to four per row, never more columns than people, so three people do not leave a gap. */
	const count = $derived(Math.min(Array.isArray(people) ? people.length : 0, 4));
	const anyPortrait = $derived(Array.isArray(people) && people.some((person) => has(person.portrait)));
</script>

<section
	class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, `team--count-${count}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
					<li class={['team__member', !anyPortrait && 'team__member--bare', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if has(person.portrait) || anyPortrait}
						<div class="team__figure">
						{#if has(person.portrait)}
							<SoImage image={person.portrait} sizes="auto, 100vw" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
						{:else if anyPortrait}
							<div class={['team__portrait', 'team__portrait--empty', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true"></div>
						{/if}
						</div>
						{/if}
						<div class="team__details">
							<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
								{#if has(person.link)}
									<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
								{:else}
									<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
								{/if}
							</svelte:element>
							{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
							{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
							{#if has(person.credentials)}<p data-so-text={so_text?.('people.credentials', person.id)} class={['team__credentials', so_o?.credentials, so_oi?.[person.id]?.credentials]}>{person.credentials}</p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.team {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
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
/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The grid: one column on a phone, then two, three and four as the room allows. */
	.team__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	@media (min-width: 480px) {
		:where(.team--layout-default) .team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		:where(.team--layout-default) .team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.team--layout-default.team--count-2) .team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1100px) {
		:where(.team--layout-default) .team__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.team--layout-default.team--count-3) .team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.team--layout-default.team--count-2) .team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	.team__member {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}

	/* The portrait: one 4:5 frame for everyone, the picture's corners and the empty frame's the same. */
	:where(.team__member) :global(.team__portrait),
	.team__portrait--empty {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}
	.team__portrait--empty {
		background: var(--so-color-surface-alt);
	}
	:where(.team--tone-muted) .team__portrait--empty {
		background: color-mix(in srgb, var(--so-color-brand) 10%, var(--so-color-surface-alt));
	}
	:where(.team--tone-inverse) .team__portrait--empty {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}

	.team__figure {
		min-width: 0;
	}
	.team__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.team__role {
		color: var(--so-color-brand);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.team--tone-inverse) .team__role {
		color: var(--so-color-accent);
	}
	.team__bio {
		max-width: 30em;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		white-space: pre-line;
	}
	.team__credentials {
		max-width: 30em;
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.team--tone-inverse) :is(.team__bio, .team__credentials) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* A person's name is the link, its target stretched over the card; the focus ring goes round the card. */
	:where(.team__name) :global(.team__link) {
		display: block;
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-sm) * -1);
		color: inherit;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.team__name) :global(.team__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--so-radius-lg);
	}
	:where(.team__name) :global(.team__link):where(:focus-visible) {
		outline: none;
	}
	:where(.team__name) :global(.team__link):where(:focus-visible)::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	/* On a narrow phone each person is a row, a small portrait beside the name, so three people are not three screens. */
	@media (max-width: 479.98px) {
		:where(.team--layout-default) .team__grid {
			gap: var(--so-space-lg);
		}
		:where(.team--layout-default) .team__member {
			flex-direction: row;
			align-items: start;
		}
		:where(.team--layout-default) .team__figure {
			flex: 0 0 6.5rem;
		}
		:where(.team--layout-default) .team__details {
			flex: 1 1 0;
			min-width: 0;
		}
	}
	@media (hover: hover) {
		:where(.team__member:hover) :global(.team__link) {
			color: var(--so-color-brand);
		}
		:where(.team--tone-inverse .team__member:hover) :global(.team__link) {
			color: var(--so-color-accent);
		}
	}

	/* The profile: each person is a row, the portrait beside the full biography; the portrait stays modest on a phone.
	   With no portrait the words keep their own reading column. */
	:where(.team--layout-profile) .team__grid {
		row-gap: var(--so-space-2xl);
	}
	:where(.team--layout-profile) .team__figure {
		max-width: 20rem;
	}
	:where(.team--layout-profile) .team__bio {
		max-width: 36em;
		font-size: inherit;
		line-height: inherit;
	}
	:where(.team--layout-profile) .team__details {
		gap: var(--so-space-sm);
	}
	@media (min-width: 768px) {
		:where(.team--layout-profile) .team__member {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-2xl);
		}
		:where(.team--layout-profile) .team__figure {
			flex: 0 0 min(36%, 24rem);
			max-width: none;
		}
		:where(.team--layout-profile) .team__details {
			flex: 1 1 0;
		}
		:where(.team--layout-profile .team__member--bare) .team__details {
			max-width: 40rem;
		}
	}
</style>
