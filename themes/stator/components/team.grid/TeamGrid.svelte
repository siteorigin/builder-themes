<script>
	/**
	 * Team: a roster, each person hung from a rule with a mono index, one portrait ratio, the name flush below it, then
	 * role and a short bio. A name that has a profile link is that link. Portraits are the owner's; without one the
	 * quiet placeholder keeps the same ratio, so a roster with some portraits still lines up. A directory can
	 * leave out the portraits altogether, with the names and responsibilities in columns along a ruled line.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Sample team',
		heading = 'The people building Taskline',
		headingLevel = 'h2',
		lead = 'A change to the board starts with a conversation and ends in the release notes.',
		people,
		showPortraits = true,
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shown = (p) => has(p.name) || has(p.role) || has(p.bio) || (showPortraits && has(p.portrait));
	const count = $derived((people ?? []).filter(shown).length);
	const hasPortrait = $derived(showPortraits && (people ?? []).some((p) => has(p.portrait)));

	/** The first letters of a name's first two words, for the frame of a person without a portrait. */
	const initials = (name) =>
		String(name ?? '').trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0] ?? '').join('').toUpperCase();

	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section
	class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`,
		showPortraits ? !hasPortrait && 'team--initials' : 'team--text', count === 1 && 'team--solo', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['team__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['team__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as person (person.id)}
					{#if shown(person)}
						<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if showPortraits}
								<div class="team__portrait-cell">
									{#if has(person.portrait)}
										<SoImage image={person.portrait} sizes="auto, (min-width: 768px) 40vw, 5rem" class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
									{:else}
										<span class={['team__portrait', 'team__monogram', so_o?.portrait, so_oi?.[person.id]?.portrait]} aria-hidden="true">{initials(person.name)}</span>
									{/if}
								</div>
							{/if}
							<div class="team__identity">
								{#if has(person.name)}
									<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
										{#if has(person.link)}
											<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
										{:else}
											<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
										{/if}
									</svelte:element>
								{/if}
								{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
							</div>
							{#if has(person.bio)}<div class="team__bio-cell"><p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p></div>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:where(.team--tone-default) {
		--team-muted: var(--so-color-muted);
		--team-rule: var(--so-color-text);
		--team-label: var(--so-color-brand);
		--team-mark: var(--so-color-surface-alt);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.team--tone-muted) {
		--team-muted: var(--so-color-muted);
		--team-rule: var(--so-color-text);
		--team-label: var(--so-color-brand);
		--team-mark: var(--so-color-surface);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.team--tone-inverse) {
		--team-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--team-rule: var(--so-color-on-inverse);
		--team-label: var(--so-color-accent);
		--team-mark: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.team {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.team__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
		container-type: inline-size;
	}
	.team__intro {
		display: grid;
		gap: var(--so-space-xs);
	}
	.team__intro:where(:not(:only-child)) {
		margin-block-end: var(--so-space-2xl);
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--team-label);
	}
	.team__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.team__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--team-muted);
	}

	/* The roster: each person hangs from a strong rule under a mono index, at one portrait ratio. */
	.team__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-space-lg);
		counter-reset: member;
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.team__grid:where(.team--layout-directory *), .team__grid:where(.team--text *) {
		row-gap: var(--so-space-lg);
	}
	.team__member {
		display: grid;
		grid-template-columns: min(28%, 5rem) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
		counter-increment: member;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--team-rule);
	}
	.team__member:where(.team--text *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.team__member:where(.team--layout-directory.team--text *) {
		grid-template-columns: 3ch minmax(0, 1fr);
	}
	.team__member::before {
		grid-column: 1 / -1;
		content: counter(member, decimal-leading-zero) / '';
		margin-block-end: var(--so-space-md);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		color: var(--team-muted);
	}
	.team__member:where(.team--layout-directory.team--text *)::before {
		grid-column: 1;
		margin-block: var(--so-space-xs) 0;
	}
	.team__monogram {
		display: grid;
		place-items: center;
		background: var(--team-mark);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-h3-size);
		color: var(--team-muted);
	}
	:where(.team__portrait-cell) :global(img.team__portrait) { display: block; }
	.team__portrait-cell {
		grid-column: 1;
		grid-row: 2 / span 2;
		min-width: 0;
	}
	:where(.team__portrait-cell) :global(.team__portrait), .team__monogram {
		width: 5rem;
		max-width: 100%;
		min-height: 0;
		aspect-ratio: 1;
		border-radius: var(--so-radius-md);
		object-fit: cover;
		object-position: top;
	}
	.team__identity, .team__bio-cell {
		min-width: 0;
		grid-column: -2 / -1;
	}
	.team__bio-cell { display: flow-root; }
	.team__name {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The name as a link keeps a fingertip-high target. */
	:where(.team__name) :global(.team__link) {
		display: inline-flex;
		align-items: center;
		min-width: 2.75rem;
		max-width: 100%;
		min-height: 2.75rem;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
	}
	.team__role {
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--team-label);
	}
	.team__bio {
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--team-muted);
	}

	/* In the portrait grid the name sits flush below a full-width frame. A grid of initials can be shorter. */
	@container (min-width: 40rem) {
		.team__grid:where(.team--layout-grid:not(.team--solo) *) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		}
		.team__grid:where(.team--layout-grid *):where(:has(> :nth-child(2):last-child)) {
			max-width: calc(48rem + var(--so-space-lg));
		}
		.team__member:where(.team--layout-grid:not(.team--solo) *) {
			grid-template-columns: minmax(0, 1fr);
		}
		.team__portrait-cell:where(.team--layout-grid:not(.team--solo) *) {
			grid-row: auto;
			margin-block-end: var(--so-space-md);
		}
		:where(.team--layout-grid:not(.team--solo) .team__portrait-cell) :global(.team__portrait),
		.team__monogram:where(.team--layout-grid:not(.team--solo) *) {
			width: 100%;
			aspect-ratio: 4 / 5;
		}
		.team__monogram:where(.team--layout-grid *) {
			font-size: var(--so-text-h2-size);
		}
		.team__monogram:where(.team--layout-grid.team--initials:not(.team--solo) *) {
			aspect-ratio: 3 / 2;
		}

		/* A single profile gets a reading column beside the portrait, without a row of empty columns. */
		.team__member:where(.team--layout-grid.team--solo:not(.team--text) *) {
			grid-template-columns: min(30%, 14rem) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			grid-template-rows: auto auto 1fr;
		}
		:where(.team--layout-grid.team--solo .team__portrait-cell) :global(.team__portrait),
		.team__monogram:where(.team--layout-grid.team--solo *) {
			width: 100%;
		}
		.team__bio:where(.team--solo *) { max-width: 40em; }

		/* A directory keeps the index, identity and bio on one line, reading from the start edge in either direction. */
		.team__member:where(.team--layout-directory *) {
			grid-template-columns: 3ch min(16%, 5rem) minmax(0, 4fr) minmax(0, 6fr);
			align-items: start;
			column-gap: var(--so-space-lg);
		}
		.team__member:where(.team--layout-directory.team--text *) {
			grid-template-columns: 3ch minmax(0, 4fr) minmax(0, 6fr);
		}
		.team__member:where(.team--layout-directory *)::before {
			grid-column: 1;
			margin-block: var(--so-space-xs) 0;
		}
		.team__portrait-cell:where(.team--layout-directory *) {
			grid-column: 2;
			grid-row: auto;
		}
		.team__identity:where(.team--layout-directory *) { grid-column: -3 / -2; }
		.team__identity:where(.team--layout-directory *):where(:last-child) { grid-column-end: -1; }
		.team__bio:where(.team--layout-directory *) { max-width: 38em; }
	}
</style>
