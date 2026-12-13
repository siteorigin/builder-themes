<script>
	/**
	 * People as the proposition: the principals first, each with a 4:5 portrait (focal point high), a serif name, the
	 * role, what they work on and an optional line in their own voice (set in italic: a person speaking); everyone else
	 * as a ruled roster under a small label, each row a small square portrait beside the name and role.
	 *
	 * The principals stand large, three across, from 1024px when every one of them has a portrait. Below that width,
	 * and at any width when a principal has no portrait, each principal is a ruled entry: a small 4:5 plate (the
	 * portrait, or the person's initials on a quiet mat) beside the name and role, with the rest beneath. So a phone
	 * reads every name within a screen or two, and a firm with no photographs yet reads as finished, never as a row of
	 * empty frames. A principal's name and role stand on the foot of the portrait on a nameplate, the theme's
	 * plaque at a person's scale.
	 *
	 * Who is a principal is each person's own switch. With nobody marked, everyone is a principal, as a plain team.
	 * In their words: each principal a spread of their own, what they say set very large beside a tall portrait that runs
	 * to the page's edge, the portraits changing sides. One without a line of their own is listed with the colleagues.
	 * Names: no portraits, the names large in columns, to stand under a photograph of everyone together.
	 * The roster layout shows everyone as a row, for a short list of colleagues beside a page that is about one person.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Who you will work with',
		heading = 'The people behind your plan',
		headingLevel = 'h2',
		lead = 'You work with one partner throughout. Meet the planners and colleagues who prepare for each conversation and follow up afterwards.',
		people,
		showBios = true,
		rosterLabel = 'Also on the team',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const list = $derived(Array.isArray(people) ? people : []);
	const anyPrincipal = $derived(list.some((person) => person?.principal === true));
	/** The roster layout lists everyone as a row (colleagues under a profile); otherwise the principals come first. */
	const voices = $derived(variant_layout === 'voices');
	const named = $derived(variant_layout === 'names');
	const large = (person) => variant_layout !== 'roster' && (named || !anyPrincipal || person?.principal === true) && (!voices || has(person?.motto));
	const principals = $derived(list.filter(large));
	const hasLarge = $derived(principals.length > 0);
	/** Large portraits only when every principal has one: one missing picture never leaves an empty frame in the row. */
	const pictured = $derived(hasLarge && principals.every((person) => has(person?.portrait)));
	/** With no portrait among the principals, the plates hold only initials, so on a phone they step down a size. */
	const bare = $derived(hasLarge && !principals.some((person) => has(person?.portrait)));
	const rosterCount = $derived(list.length - principals.length);
	const hasRoster = $derived(rosterCount > 0);
	const uid = $props.id();
	const rosterLabelId = `${uid}-roster-label`;
	/** With nobody to show, the section keeps its heading in the editor's Edit, where it is the owner's handle, and
	   stays out of the published page, so it never promises people it does not list. Hidden, it gives up its section
	   and tone hooks too, so the sections either side of it keep their own spacing. */
	const unseen = $derived(!list.length && !so_editing);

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
	/** A portrait sits beside the person's name, so it is decorative: its words would only repeat the name. */
	const decorative = (image) => ({ ...image, alt: '' });
</script>

{#snippet personName(person, cls)}
	{#if has(person.link)}
		<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class={cls}>{person.name}</SoLink>
	{:else}
		<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
	{/if}
{/snippet}

<section class={['team', !unseen && 'so-section', !unseen && `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger} hidden={unseen}>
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
			<ul
				role="list"
				class={[
					'team__grid',
					voices ? 'team__grid--voices' : named ? 'team__grid--names' : pictured ? 'team__grid--pictured' : 'team__grid--plates',
					!voices && !named && bare && 'team__grid--bare',
					!voices && !named && principals.length === 1 && 'team__grid--one',
					!voices && !named && principals.length === 4 && 'team__grid--four',
					so_o?.grid
				]}
			>
				{#each people ?? [] as person (person.id)}
					{#if principals.includes(person)}
						<li class={['team__member', has(person.link) && 'team__member--linked', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if named}<!-- The photograph above shows them. -->{:else if has(person.portrait)}
								<SoImage
									image={decorative(person.portrait)}
									sizes={voices ? '(min-width: 768px) 42vw, 100vw' : pictured ? (principals.length === 1 ? '(min-width: 768px) 50vw, 90vw' : '(min-width: 1280px) 400px, (min-width: 768px) 46vw, 90vw') : '(min-width: 768px) 120px, 88px'}
									class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
								/>
							{:else}
								<div class={['team__portrait', 'team__initials', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true">{initials(person.name)}</div>
							{/if}
							<div class={['team__head', so_o?.nameplate]}>
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
									{@render personName(person, 'team__link')}
								</svelte:element>
								{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__role">{person.role}</p>{/if}
							</div>
							{#if (showBios && has(person.bio)) || has(person.motto)}
								<div class="team__more">
									{#if showBios && has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class="team__bio">{person.bio}</p>{/if}
									{#if has(person.motto)}<p data-so-text={so_text?.('people.motto', person.id)} class="team__motto">{person.motto}</p>{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if hasRoster}
			<div class="team__team">
				{#if hasLarge && has(rosterLabel)}
					<p id={rosterLabelId} data-so-text={so_text?.('rosterLabel')} class="team__roster-label">{rosterLabel}</p>
				{/if}
				<ul
					role="list"
					class={['team__roster', rosterCount === 1 && 'team__roster--one', so_o?.roster]}
					aria-labelledby={hasLarge && has(rosterLabel) ? rosterLabelId : undefined}
				>
					{#each people ?? [] as person (person.id)}
						{#if !large(person)}
							<li class={['team__row', has(person.link) && 'team__row--linked', so_o?.card, so_oi?.[person.id]?.card]}>
								{#if has(person.portrait)}
									<SoImage image={decorative(person.portrait)} sizes="64px" class={['team__face', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
								{:else}
									<div class={['team__face', 'team__face--initials', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true">{initials(person.name)}</div>
								{/if}
								<div class={['team__row-text', so_o?.rosterText]}>
									<svelte:element this={itemHeading} class={['team__row-name', so_o?.name, so_oi?.[person.id]?.name]}>
										{@render personName(person, 'team__link')}
									</svelte:element>
									{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class="team__row-role">{person.role}</p>{/if}
									{#if showBios && has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class="team__row-bio">{person.bio}</p>{/if}
									{#if has(person.motto)}<p data-so-text={so_text?.('people.motto', person.id)} class="team__row-motto">{person.motto}</p>{/if}
								</div>
							</li>
						{/if}
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</section>

<style>
	.team {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.team:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.team) {
		--team-rule: var(--so-color-border);
		--team-mark: var(--so-color-brand);
		--team-mat: var(--so-color-surface-alt);
		--team-mat-ink: var(--so-color-muted);
		--team-focus: var(--so-surface-ink, var(--so-color-focus));
	}
	:where(.team--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as the figures strip's is. */
	:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--team-mat: var(--so-color-background);
		--team-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--team-rule: color-mix(in srgb, currentColor 18%, transparent);
		--team-mark: var(--so-color-accent);
		--team-mat: color-mix(in srgb, currentColor 10%, transparent);
		--team-mat-ink: var(--so-color-on-inverse);
		--team-focus: var(--so-color-on-inverse);
	}

	.team__inner {
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.team__intro {
		max-width: 48rem;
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

	.team__lead:where(:first-child) {
		margin-block-start: 0;
	}

	/* The principals. Every principal is a ruled entry by default: an ink rule over the list, a hairline under each,
	   and in each a small 4:5 plate beside the name and role, with what they work on and their own line beneath. */
	.team__grid {
		--team-voice-share: 5;
		--team-principal-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		border-block-start: 1px solid currentColor;
	}
	.team__member {
		position: relative;
		display: grid;
		grid-template-columns: 6.5rem minmax(0, 1fr);
		grid-template-areas:
			'plate head'
			'more more';
		align-content: start;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--team-rule);
	}
	:where(.team__grid--bare) .team__member {
		grid-template-columns: 4rem minmax(0, 1fr);
	}
	:where(.team__member) :global(.team__portrait) {
		grid-area: plate;
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		height: auto;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-sm);
	}
	/* No portrait: the initials, in the serif, on the quiet mat, edged with a hairline so the plate holds its shape on
	   a ground the mat is close to. */
	.team__initials {
		display: grid;
		place-items: center;
		background-color: var(--team-mat);
		outline: 1px solid var(--team-rule);
		outline-offset: -1px;
		color: var(--team-mat-ink);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h3-tracking);
	}
	.team__head {
		grid-area: head;
		align-self: center;
		display: grid;
		gap: var(--so-space-2xs);
	}
	.team__more {
		grid-area: more;
		display: grid;
		gap: var(--so-space-xs);
	}
	.team__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.team__role {
		color: var(--team-mark);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.team__bio {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A person speaking: the serif's italic, never emphasis. */
	.team__motto {
		max-width: 26em;
		font-family: var(--so-text-display-family);
		font-style: italic;
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-lead-line-height);
	}

	/* The roster: a ledger of colleagues under a small label, an ink rule at its head and hairlines between rows. */
	.team__team {
		display: grid;
		gap: var(--so-space-md);
	}
	.team__roster-label {
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
	}
	:where(.team--tone-inverse) .team__roster-label {
		color: inherit;
	}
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
		align-content: start;
		align-items: start;
		gap: var(--so-space-md);
		/* On a phone a colleague's row is as close-set as a principal's, both opening up from the tablet. */
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--team-rule);
	}
	:where(.team__row) :global(.team__face) {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: auto;
		min-height: 0;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-sm);
	}
	.team__face--initials {
		background-color: var(--team-mat);
		outline: 1px solid var(--team-rule);
		outline-offset: -1px;
		color: var(--team-mat-ink);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h3-tracking);
	}
	.team__row-text {
		display: grid;
		gap: var(--so-space-2xs);
		align-self: center;
	}
	:where(.team__row-role) + :is(.team__row-bio, .team__row-motto) {
		margin-block-start: var(--so-space-2xs);
	}
	.team__row-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h2-weight);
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

	/* A name that links makes the whole person one target: its link stretches over the portrait and the words. At rest
	   it closes on an arrow in the action colour, so a phone visitor sees it leads to the person's page, with no
	   resting underline; under the pointer, or pressed, the name turns to that colour and underlines. Focus rings the
	   whole person. */
	:where(.team__name, .team__row-name) :global(.team__link) {
		--team-inset: max(0px, (2.75rem - 1lh) / 2);
		display: inline-block;
		vertical-align: top;
		min-width: 2.75rem;
		min-height: 2.75rem;
		max-width: 100%;
		margin-block: calc(-1 * var(--team-inset));
		padding-block: var(--team-inset);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.team__name, .team__row-name) :global(.team__link) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	:where(.team__name, .team__row-name) :global(.team__link::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.team__name, .team__row-name) :global(.team__link::after) {
		content: '\00a0\2192';
		content: '\00a0\2192' / '';
		display: inline-block;
		color: var(--team-mark);
		font-family: var(--so-text-small-family);
		font-size: 0.8em;
		font-style: normal;
		text-decoration: none;
	}
	:where(.team__name:dir(rtl), .team__row-name:dir(rtl)) :global(.team__link::after) {
		content: '\00a0\2190';
		content: '\00a0\2190' / '';
	}
	:where(.team__name, .team__row-name) :global(.team__link:where(:focus-visible)) {
		outline: none;
	}
	.team__member:where(:has(:global(:focus-visible))),
	.team__row:where(:has(:global(:focus-visible))) {
		outline: 2px solid var(--team-focus);
		outline-offset: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
	}
	@media (hover: hover) {
		:where(.team__member:hover, .team__row:hover) :global(.team__link) {
			color: var(--team-mark);
			text-decoration-line: underline;
		}
	}
	:where(.team__member:active, .team__row:active, .team__member:focus-within, .team__row:focus-within) :global(.team__link) {
		color: var(--team-mark);
		text-decoration-line: underline;
	}

	@media (min-width: 768px) {
		.team__inner {
			gap: var(--so-space-2xl);
		}
		.team__member,
		.team__row {
			padding-block: var(--so-space-lg);
		}
		.team__member {
			row-gap: var(--so-space-md);
		}
		/* A tablet keeps the ruled entries, with a larger plate and the person's own line in a column of its own. */
		.team__member {
			grid-template-columns: 7.5rem minmax(0, 1fr);
			grid-template-areas:
				'plate head'
				'plate more';
			align-content: start;
		}
		:where(.team__grid--bare) .team__member {
			grid-template-columns: 5.5rem minmax(0, 1fr);
		}
		.team__head {
			align-self: end;
		}
		.team__more {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
			align-self: start;
		}
		/* An area with no line of their own, or a line with no area, takes the full width beside the plate. */
		.team__bio:where(:only-child),
		.team__motto:where(:only-child) {
			grid-column: 1 / -1;
		}
		.team__roster {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Two across on a tablet: an odd colleague out takes the whole row, its rule with it, its words at a column's measure. */
		:where(.team__roster) .team__row:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		.team__row-text:where(.team__roster:not(.team__roster--one) .team__row:last-child:nth-child(odd) .team__row-text) {
			max-width: 28rem;
		}
		.team__roster:where(.team__roster--one) {
			grid-template-columns: minmax(0, 1fr);
		}
		.team__row-text:where(.team__roster--one .team__row-text) {
			max-width: none;
		}
	}
	/* With a portrait for every principal, each stands large at every width with its nameplate, over the words, three across from a tablet up. */
	.team__grid:where(.team__grid--pictured) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		border-block-start: 0;
	}
	/* Each person takes three rows of the list (portrait and nameplate, area, own line), shared across the row of
	   principals, so their own lines start level however long the area above them runs. */
	:where(.team__grid--pictured) .team__member {
		grid-row: span 3;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas:
			'plate'
			'bio'
			'motto';
		row-gap: var(--so-space-sm);
		padding-block: 0;
		border-block-end: 0;
	}
	:where(.team__grid--pictured) .team__more {
		display: contents;
	}
	:where(.team__grid--pictured) .team__bio {
		grid-area: bio;
	}
	:where(.team__grid--pictured) .team__motto {
		grid-area: motto;
	}
	/* The nameplate: the plaque again, standing on the foot of each portrait with the person's name and role. */
	.team__head:where(.team__grid--pictured .team__head) {
		--team-mark: var(--so-color-accent);
		z-index: 1;
		grid-area: plate;
		align-self: end;
		justify-self: start;
		width: calc(100% - var(--so-space-2xl));
		margin: 0;
		padding: var(--so-space-md) var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		outline: var(--so-border-plaque, 0 solid transparent);
		outline-offset: calc(-1 * var(--so-space-2xs) - 1px);
	}
	:where(.team__grid--pictured) .team__bio {
		margin-block-start: var(--so-space-2xs);
	}
	@media (max-width: 767.98px) {
		:where(.team__grid--pictured .team__member) :global(.team__portrait) {
			aspect-ratio: 1;
		}
	}
	/* On a phone the portraits of several principals run down the screen's edge as one strip, each with its words beside
	   it, so everyone is met in a screen or so. The nameplate has no portrait to stand on there, so it is plain. */
	@media (max-width: 599.98px) {
		.team__grid:where(.team__grid--pictured:not(.team__grid--one)) {
			row-gap: var(--so-space-2xs);
			margin-inline-start: calc(-1 * var(--so-container-gutter));
		}
		.team__member:where(.team__grid--pictured:not(.team__grid--one) .team__member) {
			grid-row: auto;
			grid-template-columns: minmax(0, 6fr) minmax(0, 7fr);
			grid-template-rows: auto auto 1fr;
			grid-template-areas:
				'plate head'
				'plate bio'
				'plate motto';
			row-gap: var(--so-space-2xs);
		}
		:where(.team__grid--pictured:not(.team__grid--one) .team__member) :global(.team__portrait) {
			aspect-ratio: 4 / 5;
			border-radius: 0;
		}
		.team__head:where(.team__grid--pictured:not(.team__grid--one) .team__head) {
			--team-mark: inherit;
			grid-area: head;
			align-self: start;
			width: 100%;
			padding: var(--so-space-xs) 0 0;
			background-color: transparent;
			color: inherit;
			outline: 0;
		}
		.team__bio:where(.team__grid--pictured:not(.team__grid--one) .team__bio) {
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		.team__motto:where(.team__grid--pictured:not(.team__grid--one) .team__motto) {
			padding-block-end: var(--so-space-sm);
			font-size: var(--so-text-body-size);
			line-height: 1.35;
		}
	}
	@media (min-width: 768px) {
		.team__grid:where(.team__grid--pictured) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.team__grid:where(.team__grid--pictured.team__grid--four) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* One principal: the portrait a third of the width, the words beside it. */
		.team__grid:where(.team__grid--pictured.team__grid--one) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.team__grid--pictured.team__grid--one) .team__member {
			grid-row: auto;
			grid-template-rows: none;
			grid-template-columns: calc((100% - 2 * var(--so-grid-gutter)) * var(--team-principal-share) / 12) minmax(0, 1fr);
			grid-template-areas:
				'plate more';
			column-gap: calc(2 * var(--so-grid-gutter));
			align-items: end;
		}
		:where(.team__grid--pictured.team__grid--one) .team__more {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.team__grid--pictured.team__grid--one) :is(.team__bio, .team__motto) {
			grid-area: auto;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.team__grid:where(.team__grid--pictured) {
			column-gap: var(--so-space-md);
		}
		.team__head:where(.team__grid--pictured:not(.team__grid--one) .team__head) {
			width: calc(100% - var(--so-space-sm));
			padding: var(--so-space-sm) var(--so-space-md);
		}
	}
	@media (min-width: 1024px) {
		.team__grid:where(.team__grid--pictured.team__grid--four) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		/* Without a portrait for every principal, the ruled entries stand three across, the plate beside the name. */
		.team__grid:where(.team__grid--plates) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.team__grid:where(.team__grid--plates.team__grid--four) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.team__grid--plates) .team__member {
			grid-template-columns: 5.5rem minmax(0, 1fr);
			grid-template-areas:
				'plate head'
				'more more';
		}
		/* Names share a line across the row, however their roles wrap. */
		:where(.team__grid--plates) .team__head {
			align-self: start;
		}
		/* One principal without a portrait keeps a measured column, rule and all. */
		.team__grid:where(.team__grid--plates.team__grid--one) {
			grid-template-columns: minmax(0, 1fr);
			max-width: 36rem;
		}
		:where(.team__grid--plates) .team__more {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The roster keeps the principals' three columns, so the two lists share one grid. */
		.team__roster {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.team__roster) .team__row:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
		/* One colleague alone takes the whole row: a larger face, the name and role, and what they do beside them. */
		.team__roster:where(.team__roster--one) {
			grid-template-columns: minmax(0, 1fr);
			max-width: none;
		}
		:where(.team__roster--one .team__row) :global(.team__face) {
			width: 5.5rem;
			height: auto;
		}
		.team__row-text:where(.team__roster--one .team__row-text:has(.team__row-bio):not(:has(.team__row-motto))) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-grid-gutter);
		}
		.team__row-bio:where(.team__roster--one .team__row-text:not(:has(.team__row-motto)) .team__row-bio) {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: center;
			margin-block-start: 0;
			font-size: var(--so-text-body-size);
		}
	}

	/* Wide screens: the heading leads from the start edge and the paragraph answers it from the end, level with its first line. */
	@media (min-width: 1024px) {
		.team__intro:where(:has(.team__heading):has(.team__lead)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
			max-width: none;
		}
		.team__eyebrow:where(.team__intro:has(.team__heading):has(.team__lead) .team__eyebrow) {
			grid-column: 1 / -1;
		}
		.team__lead:where(.team__intro:has(.team__heading) .team__lead) {
			margin-block-start: 0.5em;
		}
	}
	/* Four in a roster stand two by two, so nobody is left alone on a row. */
	@media (min-width: 1024px) {
		.team__roster:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* In their words: the line each principal lives by, very large; the portrait tall, out to the page's edge. */
	.team__grid:where(.team__grid--voices) {
		gap: var(--so-space-2xl);
		border-block-start: 0;
	}
	.team__member:where(.team__grid--voices .team__member) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas:
			'plate'
			'more'
			'head';
		row-gap: var(--so-space-md);
		padding-block: 0;
		border-block-end: 0;
	}
	:where(.team__grid--voices .team__member) :global(.team__portrait) {
		width: calc(100% + 2 * var(--so-container-gutter));
		max-width: none;
		margin-inline: calc(-1 * var(--so-container-gutter));
		aspect-ratio: 1 / 1;
		border-radius: 0;
		object-position: 50% 16%;
	}
	.team__initials:where(.team__grid--voices .team__initials) {
		width: 7rem;
		height: auto;
		align-self: start;
		margin-inline: 0;
		aspect-ratio: 4 / 5;
	}
	.team__more:where(.team__grid--voices .team__more) {
		display: contents;
	}
	.team__motto:where(.team__grid--voices .team__motto) {
		grid-area: more;
		max-width: none;
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1.12;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.team__bio:where(.team__grid--voices .team__bio) {
		margin-block-start: calc(-1 * var(--so-space-xs));
	}
	.team__head:where(.team__grid--voices .team__head) {
		align-self: start;
	}
	@media (min-width: 768px) {
		.team__grid:where(.team__grid--voices) {
			gap: var(--so-space-3xl);
		}
		.team__member:where(.team__grid--voices .team__member) {
			grid-template-columns: calc((100% - 1.5 * var(--so-grid-gutter)) * var(--team-voice-share) / 12) minmax(0, 1fr);
			grid-template-rows: 1fr auto auto;
			grid-template-areas:
				'plate more'
				'plate head'
				'plate bio';
			column-gap: calc(1.5 * var(--so-grid-gutter));
			row-gap: var(--so-space-sm);
		}
		.team__member:where(.team__grid--voices .team__member:nth-child(even)) {
			grid-template-columns: minmax(0, 1fr) calc((100% - 1.5 * var(--so-grid-gutter)) * var(--team-voice-share) / 12);
			grid-template-areas:
				'more plate'
				'head plate'
				'bio plate';
		}
		:where(.team__grid--voices .team__member) :global(.team__portrait) {
			width: calc(100% + var(--so-container-gutter));
			margin-inline: calc(-1 * var(--so-container-gutter)) 0;
			aspect-ratio: 5 / 6;
			height: 100%;
			max-height: 44rem;
		}
		:where(.team__grid--voices .team__member:nth-child(even)) :global(.team__portrait) {
			margin-inline: 0 calc(-1 * var(--so-container-gutter));
		}
		.team__motto:where(.team__grid--voices .team__motto) {
			align-self: center;
			font-size: calc(var(--so-text-display-size) * 1.3);
			line-height: 1.06;
		}
		.team__bio:where(.team__grid--voices .team__bio) {
			grid-area: bio;
			margin-block-start: 0;
		}
	}
	.team__initials:where(.team__grid--voices .team__initials) {
		width: 7rem;
		height: auto;
		margin-inline: 0;
	}

	/* Names: large, in the order people stand in the photograph above, with nothing drawn between them. */
	.team__grid:where(.team__grid--names) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		gap: var(--so-space-xl) calc(1.5 * var(--so-grid-gutter));
		border-block-start: 0;
	}
	.team__member:where(.team__grid--names .team__member) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding-block: 0;
		border-block-end: 0;
	}
	.team__more:where(.team__grid--names .team__more) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.team__head:where(.team__grid--names .team__head) {
		align-self: start;
	}
	.team__name:where(.team__grid--names .team__name) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.team__role:where(.team__grid--names .team__role) {
		font-size: var(--so-text-body-size);
	}
</style>
