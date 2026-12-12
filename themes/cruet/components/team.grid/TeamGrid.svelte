<script>
	/**
	 * Team, as a ruled roll of names: an introduction over a list of people, each under a dotted rule with
	 * a small portrait on a paper mat (or, with no picture, a monogram of their initials in the same mat), their name
	 * in the display face, their role and a short bio. A name links to a profile when there is one. Everything
	 * optional collapses.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The people behind the counter',
		headingLevel = 'h2',
		lead = 'Sample copy: introduce the people guests meet, in a sentence or two.',
		people,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each person's name sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	/** Up to two initials from a name, for the monogram that stands in for a missing portrait. */
	const initialsOf = (name) => {
		const words = String(name ?? '').split(/\s+/).filter(Boolean);
		if (words.length === 0) return '';
		const first = [...words[0]][0];
		return (words.length > 1 ? first + [...words[words.length - 1]][0] : first).toUpperCase();
	};
	/** A visitor sees the people with a name; the editor keeps every row to fill in. */
	const shown = $derived((Array.isArray(people) ? people : []).filter((person) => so_editing || has(person?.name)));
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
</script>

<!-- With no one named, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if shown.length || so_editing}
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
		{#if shown.length}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people ?? [] as person (person.id)}
					{#if shown.includes(person)}
						<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
							<div class="team__figure">
								{#if has(person.portrait)}
									<SoImage image={person.portrait} sizes="auto, 6rem" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
								{:else}
									<span class={['team__portrait', 'team__monogram', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true">{initialsOf(person.name)}</span>
								{/if}
							</div>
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
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.team--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.team {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.team__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.team__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.team--tone-inverse) .team__lead {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}

	/* The roll: each person is an entry under a dotted rule, the picture or monogram at its start. */
	.team__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
		column-gap: var(--so-space-2xl);
	}
	.team__member {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		column-gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}

	/* The portrait's own width sets the column it stands in. */
	.team__figure {
		grid-column: 1;
		grid-row: 1 / span 3;
		align-self: start;
	}
	/* The portrait sits on a paper mat; the monogram is the same mat with the initials in the display face. */
	:where(.team) :global(.team__portrait),
	.team__monogram {
		display: block;
		inline-size: 6rem;
		aspect-ratio: 4 / 5;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	:where(.team--tone-inverse) :global(.team__portrait),
	:where(.team--tone-inverse) .team__monogram {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.team__monogram {
		display: grid;
		place-items: center;
		font-family: var(--so-font-display);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-muted);
		padding: 0;
		background: color-mix(in srgb, var(--so-color-text) 6%, var(--so-color-surface));
	}
	:where(.team--tone-inverse) .team__monogram {
		color: var(--so-color-accent);
	}

	.team__name {
		grid-column: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.team__role {
		grid-column: 2;
		margin-block-start: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__role {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	.team__bio {
		grid-column: 2;
		margin-block-start: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.team) :global(.team__link) {
		display: inline-block;
		min-block-size: 2.75rem;
		align-content: center;
	}
</style>
