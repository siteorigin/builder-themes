<script>
	/** The people who visit, price or schedule a job. Keep profiles aligned with a name plate when just one portrait is missing. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Who you’ll meet',
		headingLevel = 'h2',
		lead = 'From the first call to the final check, here’s who handles each part of the job.',
		people,
		portraitShape = 'square',
		initials = 'auto',
		so_editing,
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

	const populated = (person) => has(person.name) || has(person.role) || has(person.bio) || has(person.portrait);
	const showInitials = $derived(initials === 'always' || (initials === 'auto' && people?.some((person) => has(person.portrait))));

	function letters(name) {
		const words = String(name ?? '').match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) ?? [];
		const first = (word) => word.match(/^.\p{M}*/u)?.[0] ?? '';
		return (words.length > 1 ? [words[0], words.at(-1)] : words).map(first).join('');
	}
</script>

<!-- With nothing to show, a published page leaves the section out rather than a heading over nothing; the editor keeps it. -->
{#if people?.some(populated) || so_editing}
<section class={['team', 'so-section', `team--layout-${variant_layout}`, `team--tone-${variant_tone}`, variant_layout === 'default' && `team--shape-${portraitShape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if has(people)}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as person (person.id)}
					{#if populated(person) || so_editing}
						{@const initialsText = showInitials && !has(person.portrait) ? letters(person.name) : ''}
						<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if has(person.portrait)}
								<div class="team__frame">
									<SoImage image={person.portrait} fallbackAlt={person.name} sizes={variant_layout === 'default' ? 'auto, (min-width: 960px) 32vw, 100vw' : 'auto, 96px'} class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />
								</div>
							{:else if initialsText}
								<div class="team__plate" aria-hidden="true">{initialsText}</div>
							{/if}
							{#if has(person.name)}
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
									{#if has(person.link?.href)}
										<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
									{:else}
										<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
									{/if}
								</svelte:element>
							{/if}
							{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
							{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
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
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.team--tone-inverse) {
		--team-rule: color-mix(in srgb, currentColor 26%, transparent);
		--team-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--team-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	/* The opening sign's ground, for a section that opens its page. */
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
	}
	/* As a page's title the heading takes the page title's size. */
	.team__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.team__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--team-quiet); text-wrap: pretty; }

	/* A rule hangs from each portrait, above the name and job. */
	.team__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl) var(--so-space-lg); margin: 0; padding: 0; list-style: none; }
	.team__member { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--so-space-2xs); min-width: 0; }
	.team__frame, .team__plate { min-inline-size: 0; overflow: hidden; border-radius: var(--so-radius-sm); }
	:where(.team__frame) :global(.team__portrait), .team__plate { display: block; width: 100%; aspect-ratio: var(--profile-shape, 1); object-fit: cover; }
	:where(.team--shape-wide) { --profile-shape: 4 / 3; }
	:where(.team--shape-tall) { --profile-shape: 4 / 5; }
	.team__plate {
		display: grid;
		place-items: center;
		background: var(--team-field);
		font-family: var(--so-text-h2-family);
		font-size: min(14cqi, var(--so-text-display-size));
		font-weight: var(--so-text-h2-weight);
		font-stretch: var(--so-container-display-lettering, normal);
		line-height: 1;
		text-transform: uppercase;
	}
	:where(.team--tone-brand) .team__plate { background: color-mix(in srgb, currentColor 10%, transparent); }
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
	:where(.team__grid:has(:global(.team__link))) .team__name { display: flex; align-items: center; min-block-size: 44px; }
	:where(.team--layout-default .team__grid:has(:global(.team__link))) .team__name { min-block-size: calc(45px + var(--so-space-sm)); }
	:where(.team__name) :global(.team__link) { display: inline-flex; align-items: center; min-height: 44px; max-inline-size: 100%; color: inherit; text-decoration: underline; text-underline-offset: 0.16em; text-decoration-thickness: 1px; }
	@media (hover: hover) { :where(.team__name) :global(.team__link:where(:hover)) { text-decoration-thickness: 2px; } }
	.team__role { font-size: var(--so-text-small-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-small-line-height); color: var(--so-surface-ink, var(--so-color-brand)); }
	.team__bio { max-width: 30em; margin-block-start: var(--so-space-2xs); font-size: var(--so-text-small-size); line-height: var(--so-text-body-line-height); color: var(--team-quiet); text-wrap: pretty; }
	:where(.team--tone-brand) .team__role { color: inherit; }
	:where(.team--layout-default) .team__member:where(:only-child) { max-inline-size: 32rem; }
	:where(.team--layout-default .team__member) > :where(.team__name:first-child) { margin-block-start: 0; }
	@container (min-width: 38rem) {
		.team__grid:where(:has(> :nth-child(2))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container (min-width: 46rem) {
		.team__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@container (min-width: 62rem) {
		.team__grid:where(:has(> :nth-child(5))) { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.team__grid:where(:has(> :nth-child(4n):last-child)) { grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
	}

	/* A compact member keeps the same shape in a page column and in a full-width row. */
	:where(.team--layout-rows, .team--layout-directory) .team__grid { row-gap: var(--so-space-md); }
	:where(.team--layout-rows, .team--layout-directory) .team__member {
		container-type: inline-size;
		border-block-start: 1px solid var(--team-rule);
		padding-block-start: var(--so-space-md);
	}
	:where(.team--layout-rows, .team--layout-directory) .team__member:where(:has(.team__frame, .team__plate)) {
		grid-template-columns: min(26%, 5.5rem) minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		column-gap: var(--so-space-md);
	}
	:where(.team--layout-rows, .team--layout-directory) :is(.team__frame, .team__plate) { grid-row: 1 / span 3; align-self: start; }
	:where(.team--layout-rows, .team--layout-directory) .team__plate { font-size: min(9cqi, var(--so-text-h3-size)); }
	:where(.team--layout-rows, .team--layout-directory) .team__name { margin: 0; border: 0; padding: 0; }
	:where(.team--layout-directory) .team__grid { grid-template-columns: minmax(0, 1fr); }
	@container (min-width: 46rem) {
		:where(.team--layout-directory) .team__member:where(:has(.team__bio)) { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); grid-template-rows: auto 1fr; column-gap: var(--so-grid-gutter); }
		:where(.team--layout-directory) .team__member:where(:has(.team__bio):has(.team__frame, .team__plate)) { grid-template-columns: 5.5rem minmax(0, 2fr) minmax(0, 3fr); }
		:where(.team--layout-directory) .team__bio { grid-column: -2 / -1; grid-row: 1 / span 2; font-size: var(--so-text-body-size); }
	}
	@media (forced-colors: active) { .team__eyebrow::before { background: Highlight; } }
</style>
