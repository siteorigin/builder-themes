<script>
	/**
	 * People as the proposition: the principals large, three across, each a 4:5 portrait with its focal point high, a
	 * serif name, the role, an optional line in the person's own voice (set in italic: a person speaking) and a
	 * sentence; everyone else as a ruled roster in two columns, each row a small round face beside the name and role.
	 * A person with no portrait shows their initials on a quiet mat, so the section reads finished with no pictures.
	 *
	 * Who is a principal is each person's own switch. With nobody marked, everyone is shown large, as a plain team.
	 * The roster layout shows everyone as a row, for a short list of colleagues beside a page that is about one person.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Who you will work with',
		heading = 'Three partners, and the team behind every plan',
		headingLevel = 'h2',
		lead = 'Every household works with one partner from the first conversation onwards. Our planners and paraplanners prepare the detail, and you will meet them too.',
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
	const list = $derived(Array.isArray(people) ? people : []);
	const anyPrincipal = $derived(list.some((person) => person?.principal === true));
	/** The roster layout lists everyone as a row (colleagues under a profile); otherwise the principals stand large. */
	const large = (person) => variant_layout !== 'roster' && (!anyPrincipal || person?.principal === true);
	const hasLarge = $derived(list.some(large));
	const rosterCount = $derived(list.filter((person) => !large(person)).length);
	const hasRoster = $derived(rosterCount > 0);

	/** The first letters of a name's first and last words, for a person with no portrait. */
	function initials(name) {
		const words = String(name ?? '')
			.trim()
			.split(/\s+/)
			.filter(Boolean);
		if (!words.length) return '';
		const first = Array.from(words[0])[0] ?? '';
		const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? '') : '';
		return (first + last).toLocaleUpperCase();
	}
</script>

{#snippet personName(person, cls)}
	{#if has(person.link)}
		<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class={cls}>{person.name}</SoLink>
	{:else}
		<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
	{/if}
{/snippet}

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if hasLarge}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as person (person.id)}
					{#if large(person)}
						<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if has(person.portrait)}
								<SoImage image={person.portrait} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
							{:else}
								<div class={['team__portrait', 'team__initials', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true">{initials(person.name)}</div>
							{/if}
							<div class="team__text">
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
									{@render personName(person, 'team__link')}
								</svelte:element>
								{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}
								{#if has(person.motto)}<p data-so-text={so_text?.('people.motto', person.id)} class="team__motto">{person.motto}</p>{/if}
								{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class="team__bio">{person.bio}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if hasRoster}
			<ul class={['team__roster', rosterCount === 1 && 'team__roster--one', rosterCount === 3 && 'team__roster--three', so_o?.roster]}>
				{#each people as person (person.id)}
					{#if !large(person)}
						<li class={['team__row', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if has(person.portrait)}
								<SoImage image={person.portrait} sizes="64px" class={['team__face', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
							{:else}
								<div class={['team__face', 'team__face--initials', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true">{initials(person.name)}</div>
							{/if}
							<div class="team__row-text">
								<svelte:element this={itemHeading} class={['team__row-name', so_o?.name, so_oi?.[person.id]?.name]}>
									{@render personName(person, 'team__link')}
								</svelte:element>
								{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__row-role">{person.role}</p>{/if}
								{#if has(person.motto)}<p data-so-text={so_text?.('people.motto', person.id)} class="team__row-motto">{person.motto}</p>{/if}
								{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class="team__row-bio">{person.bio}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.team {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.team) {
		--team-rule: var(--so-color-border);
		--team-mark: var(--so-color-brand);
		--team-mat: var(--so-color-surface-alt);
		--team-mat-ink: var(--so-color-muted);
	}
	:where(.team--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--team-mat: var(--so-color-background);
	}
	:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--team-rule: color-mix(in srgb, currentColor 18%, transparent);
		--team-mark: var(--so-color-accent);
		--team-mat: color-mix(in srgb, currentColor 10%, transparent);
		--team-mat-ink: var(--so-color-on-inverse);
	}

	.team__inner {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.team__intro {
		max-width: 44rem;
	}
	.team__eyebrow {
		color: var(--team-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.team__eyebrow) + .team__heading {
		margin-block-start: var(--so-space-xs);
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.team__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The principals: portraits of one shape, the words flush beneath. */
	.team__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	.team__member {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--so-space-lg);
	}
	:where(.team__member) :global(.team__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		height: auto;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-sm);
	}
	.team__initials {
		display: grid;
		place-items: center;
		background-color: var(--team-mat);
		color: var(--team-mat-ink);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1;
		letter-spacing: var(--so-text-display-tracking);
	}
	.team__text {
		display: grid;
		gap: var(--so-space-xs);
	}
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.team__role {
		color: var(--team-mark);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* A person speaking: the serif's italic, never emphasis. */
	.team__motto {
		max-width: 26em;
		font-family: var(--so-text-display-family);
		font-style: italic;
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-lead-line-height);
	}
	.team__bio {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* The roster: a ledger of colleagues, an ink rule at its head and hairlines between rows. */
	.team__roster {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		border-block-start: 1px solid currentColor;
	}
	.team__row {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--team-rule);
	}
	:where(.team__row) :global(.team__face) {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		min-height: 0;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-pill);
	}
	.team__face--initials {
		background-color: var(--team-mat);
		color: var(--team-mat-ink);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: 1;
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.team__row-text {
		display: grid;
		gap: var(--so-space-xs);
		align-self: center;
	}
	.team__row-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.team__row-role,
	.team__row-bio {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.team__row-role {
		color: var(--team-mark);
	}
	.team__row-motto {
		font-family: var(--so-text-display-family);
		font-style: italic;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.team__row-bio {
		max-width: 34em;
	}

	/* A name that links makes the whole person one target: its link stretches over the portrait and the words, and
	   under the pointer the name turns to the brand colour and underlines. Nothing else moves. */
	/* A linked name carries a faint underline at rest, so a phone visitor sees it leads to the person's page. */
	:where(.team__name, .team__row-name) :global(.team__link) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 30%, transparent);
		text-underline-offset: 0.18em;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.team__name, .team__row-name) :global(.team__link::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.team__member:hover, .team__row:hover) :global(.team__link) {
			color: var(--team-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.18em;
		}
	}

	@media (min-width: 768px) {
		.team__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.team__roster {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* One colleague keeps a column's width, so the row does not stretch to an empty line. */
		.team__roster:where(.team__roster--one) {
			grid-template-columns: minmax(0, 28rem);
		}
	}
	@media (min-width: 1024px) {
		.team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Three colleagues stand three across, under the three principals, so no half row is left empty. */
		.team__roster:where(.team__roster--three) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
