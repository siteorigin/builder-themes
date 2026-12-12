<script>
	/**
	 * Process steps: oversize numerals in the brand colour under a heavy rule, each with its title and description, an
	 * icon at the corner. From desktop they run in a row with every second step stepped down, four at most to a row
	 * (five or six steps go three and three, so a description never runs a few words to a line). The split layout is a
	 * ruled index instead: a heavy rule opens it and hairlines part the stages, each a mono count beside its title with
	 * the description under it (no icon); from desktop the heading holds its column while the stages scroll past it,
	 * and the button follows the last stage.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'What happens after you get in touch',
		headingLevel = 'h2',
		lead = 'Four steps from a first call to a launched site. Each has a fixed fee, agreed before it starts.',
		steps,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_opening = 'split',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--opening-${variant_opening}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(steps)}
			<ol class="steps__list">
				{#each steps as step (step.id)}
					<li class="steps__step">
						<div class="steps__track">
							<div class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}><SoIcon name={step.icon} class="steps__icon" /></div>
						</div>
						<div class="steps__body">
							<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
							{#if has(step.description)}
								<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel)}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>

<style>
	.steps {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.steps:where(.steps--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.steps:where(.steps--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.steps__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.steps__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.steps__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__eyebrow::before {
		background: var(--so-color-accent);
	}
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.steps__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Each step is a heavy rule, an oversize numeral (the list's own count, with the step's icon small beside it) and
	   its title and description. */
	.steps__list {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		counter-reset: steps;
	}
	.steps__step {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.steps__track {
		display: flex;
		align-items: center;
	}
	.steps__marker {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 40px;
		font-size: var(--so-text-body-size);
		color: var(--so-color-brand);
	}
	.steps__marker::before {
		counter-increment: steps;
		content: counter(steps, decimal-leading-zero);
		font-family: var(--so-text-stat-family);
		font-size: calc(var(--so-text-stat-size) * 0.8);
		line-height: 0.9;
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.steps--tone-inverse) .steps__marker {
		color: var(--so-color-accent);
	}
	.steps__body {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		min-width: 0;
	}
	/* Level with the middle of the marker. */
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.steps__text {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* The button sits a smaller step below the steps than the steps below the heading. */
	:where(.steps__inner) :global(.steps__action) {
		width: fit-content;
		margin-block-start: calc(var(--so-space-xl) - var(--so-space-2xl));
	}
	@media (max-width: 767.98px) {
		:where(.steps__inner) :global(.steps__action) {
			width: 100%;
		}
	}
	/* On a tablet the steps in a row run two across, the second of each pair stepped down a little. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-grid-gutter);
		}
		:where(.steps--layout-default) .steps__step:where(:nth-child(even)) {
			margin-block-start: var(--so-space-lg);
		}
		/* An odd last step closes the run across both columns. */
		:where(.steps--layout-default) .steps__step:where(:last-child:nth-child(odd):not(:first-child)) {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 1024px) {
		.steps__lead {
			margin-block-start: var(--so-space-md);
		}

		/* In a row: up to four steps across, each opened by its rule, every second one stepped down. Five or six wrap
		   three to a row, seven or more four to a row, each row a full step below the last. */
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
			grid-auto-flow: column;
			gap: var(--so-space-2xl) var(--so-grid-gutter);
		}
		.steps__list:where(.steps--layout-default .steps__list:has(> :nth-child(5))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			grid-auto-flow: row;
		}
		.steps__list:where(.steps--layout-default .steps__list:has(> :nth-child(7))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__step:where(:nth-child(even)) {
			margin-block-start: var(--so-space-xl);
		}
		/* Three to a row, the middle column is the one stepped down, so both rows make the same stair. */
		.steps__step:where(.steps--layout-default .steps__list:has(> :nth-child(5)):not(:has(> :nth-child(7))) > *) {
			margin-block-start: 0;
		}
		.steps__step:where(.steps--layout-default .steps__list:has(> :nth-child(5)):not(:has(> :nth-child(7))) > :nth-child(3n + 2)) {
			margin-block-start: var(--so-space-xl);
		}

		/* Split: the heading rail takes the columns before the half-way line, kept clear of it, and holds still
		   under the header while the stages scroll past; the stages run down from the half-way column Rondo's stepped
		   openings share, the button under the last. */
		:where(.steps--layout-split) .steps__inner {
			--steps-rail-tracks: max(2, var(--so-grid-columns));
			--steps-rail-line: calc(round(down, var(--steps-rail-tracks) / 2, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--steps-rail-tracks), minmax(0, 1fr));
			align-items: start;
			gap: 0 var(--so-grid-gutter);
		}
		:where(.steps--layout-split) .steps__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			grid-column: 1 / var(--steps-rail-line);
			grid-row: 1 / span 2;
			padding-inline-end: var(--so-space-2xl);
		}
		:where(.steps--layout-split) .steps__list {
			grid-column: var(--steps-rail-line) / -1;
		}
		:where(.steps--layout-split .steps__inner) :global(.steps__action) {
			grid-column: var(--steps-rail-line) / -1;
			margin-block-start: var(--so-space-xl);
		}
	}

	/* Split, at every width: a ruled index. A heavy rule opens it, a hairline parts each stage from the next, and each
	   stage is its count in the marker face beside its title, the description under the title. */
	:where(.steps--layout-split) .steps__list {
		gap: 0;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.steps--layout-split) .steps__step {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-lg);
		border-block-start: 0;
	}
	:where(.steps--layout-split) .steps__step:where(:not(:last-child)) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	:where(.steps--layout-split) .steps__marker {
		width: auto;
		min-height: 0;
	}
	:where(.steps--layout-split) .steps__marker::before {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	:where(.steps--layout-split .steps__marker) :global(.steps__icon) {
		display: none;
	}
	@media print {
		:where(.steps--layout-split) .steps__intro {
			position: static;
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. Split sets the heading up to the step line and the standfirst beside it, level with the heading's
	   last line; inset starts the whole opening on the step line, the content beneath back at the start edge. */
	@media (min-width: 768px) {
		.steps__intro:where(.steps:not(.steps--layout-split) *) {
			--steps-tracks: max(2, var(--so-grid-columns));
			--steps-step: calc(round(down, var(--steps-tracks) / 3, 1) + 1);
			--steps-half: calc(round(down, var(--steps-tracks) / 2, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--steps-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.steps__eyebrow:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *),
		.steps__heading:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.steps__lead:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: var(--steps-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		/* Without a heading the standfirst stays under its eyebrow at the start edge, unless the whole opening is inset. */
		.steps__lead:where(.steps:not(.steps--opening-inset) .steps__intro:where(.steps:not(.steps--layout-split) *):not(:has(> .steps__heading)) > *) {
			grid-column: 1 / -1;
		}
		/* Split, from a tablet: the eyebrow and heading up to the half-way line, kept clear of it, and the standfirst
		   beside them from that line, level with the heading's first line, however long either runs. With no heading,
		   or no standfirst, the opening keeps its stepped shape. */
		.steps__eyebrow:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-row: 1;
			grid-column: 1 / var(--steps-half);
		}
		.steps__heading:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-row: 2;
			grid-column: 1 / var(--steps-half);
			align-self: start;
			padding-inline-end: var(--so-space-xl);
		}
		.steps__lead:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-row: 2;
			grid-column: var(--steps-half) / -1;
			align-self: start;
			margin-block-start: 0;
			padding-block-start: 0.35em;
		}
		/* With no eyebrow the pair takes the first row. */
		.steps__heading:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead):not(:has(> .steps__eyebrow)) > *),
		.steps__lead:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead):not(:has(> .steps__eyebrow)) > *) {
			grid-row: 1;
		}
		:where(.steps--opening-inset) .steps__intro:where(.steps:not(.steps--layout-split) *) > * {
			grid-column: var(--steps-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.steps__intro:where(.steps:not(.steps--layout-split) *) {
			--steps-step: calc(round(down, var(--steps-tracks) / 2, 1) + 1);
		}
		.steps__heading:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: 1 / min(calc(var(--steps-step) + 2), calc(var(--steps-tracks) + 1));
		}
		.steps__heading:where(.steps--opening-inset .steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: var(--steps-step) / -1;
		}
		.steps__heading:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-column: 1 / var(--steps-half);
		}
	}
</style>
