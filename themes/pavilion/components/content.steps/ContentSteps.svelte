<script>
	/**
	 * Participation steps: the strong move is one hairline that runs through numbered markers (across them on desktop,
	 * down their side on a phone), so the order reads at a glance. A marker shows the step's number, or its icon when
	 * Markers is set to Icons. The "split" layout puts the heading in a rail beside a vertical list. The "words" layout is
	 * for moments nobody counts: no markers and no rule, each title as large as the section's heading with its sentence
	 * beside it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How to take part',
		heading = 'Getting started takes four steps',
		headingLevel = 'h2',
		lead = 'There is nothing to prepare. We tell you what to bring and who will meet you.',
		steps,
		markers = 'number',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || has(steps) || has(actionLabel) || !!so_editing);
	/**
	 * Four steps across at most on desktop: four or fewer share one row, and more wrap in rows of four, or of three
	 * where that leaves fuller rows (five, six, nine).
	 */
	const across = $derived.by(() => {
		const n = steps?.length ?? 0;
		if (n <= 4) return 'row';
		return n === 5 || n % 3 === 0 ? 'threes' : 'fours';
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown}
<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		<div class={['steps__head', so_o?.headingRail]}>
			{#if hasIntro}
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
		</div>
		<div class={['steps__body', so_o?.stepsBody]}>
			{#if has(steps)}
				<ol class={['steps__list', `steps__list--${across}`]}>
					{#each steps as step, index (step.id)}
						<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
							{#if variant_layout !== 'words'}<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true">
								{#if markers === 'icon' && has(step.icon)}<SoIcon name={step.icon} />{:else}{index + 1}{/if}
							</span>{/if}
							<div class={['steps__content', so_o?.stepCopy, so_oi?.[step.id]?.stepCopy]}>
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
	</div>
</section>
{/if}

<style>
	:where(.steps--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.steps--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.steps) {
		--steps-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.steps {
		align-content: center;
		--steps-marker: 2.5rem;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.steps--tone-inverse) {
		--steps-rule: color-mix(in srgb, currentColor 28%, transparent);
	}
	/*
	 * The Container's two values: how many of eleven columns the heading takes beside the steps (Heading beside steps),
	 * and how much of its full climb the staircase makes, in percent (Steps in a row, four or fewer).
	 */
	.steps__inner {
		--steps-heading-share: 4;
		--steps-step-rise: 100;
		display: grid;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44em;
	}
	.steps__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
	}
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.steps__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.steps--tone-inverse) .steps__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}
	.steps__body {
		display: grid;
		gap: var(--so-space-xl);
		justify-items: start;
		min-width: 0;
	}

	/* One rule through the markers: down their side on a phone and tablet, across them on desktop. */
	.steps__list {
		--steps-gap: var(--so-space-lg);
		display: grid;
		gap: var(--steps-gap);
		width: 100%;
	}
	/*
	 * Each step draws the rule from its own marker to the foot of its box and over the gap, and the next one from the top
	 * of its box to its marker, so together they are one line whatever padding the steps have.
	 */
	.steps__step:where(:not(:last-child))::before {
		content: '';
		position: absolute;
		grid-area: 1 / 1 / auto / 2;
		inset-block: var(--steps-marker) calc(-1 * var(--steps-gap));
		inset-inline-start: calc(var(--steps-marker) / 2);
		border-inline-start: 1px solid var(--steps-rule);
	}
	.steps__step:where(:not(:first-child))::after {
		content: '';
		position: absolute;
		grid-area: auto / 1 / 1 / 2;
		inset-block: 0;
		inset-inline-start: calc(var(--steps-marker) / 2);
		border-inline-start: 1px solid var(--steps-rule);
	}
	.steps__step {
		position: relative;
		display: grid;
		grid-template-columns: var(--steps-marker) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
	}
	.steps__marker {
		display: grid;
		place-items: center;
		width: var(--steps-marker);
		height: var(--steps-marker);
		border-radius: var(--so-radius-md);
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.steps__content {
		display: grid;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-xs);
		min-width: 0;
		max-width: 32em;
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.steps__text {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: inherit;
	}
	:where(.steps--tone-default, .steps--tone-muted) .steps__text {
		color: var(--so-color-muted);
	}

	@media (min-width: 768px) {
		.steps__list {
			--steps-gap: var(--so-space-xl);
		}
	}

	/* Default layout, desktop: the steps side by side under the rule, which runs behind the markers. */
	@media (min-width: 1024px) {
		.steps__inner {
			gap: var(--so-space-2xl);
		}
		:where(.steps--layout-default) .steps__list {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			--steps-gap: var(--so-space-lg);
		}
		/* More than four: rows of four (or three), each its own run of the rule, with room between the rows. */
		:where(.steps--layout-default) .steps__list:where(.steps__list--fours, .steps__list--threes) {
			grid-auto-flow: row;
			row-gap: var(--so-space-2xl);
		}
		:where(.steps--layout-default) .steps__list:where(.steps__list--fours) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__list:where(.steps__list--threes) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__step:where(:not(:last-child))::before {
			inset-block: calc(var(--steps-marker) / 2) auto;
			inset-inline: var(--steps-marker) calc(-1 * var(--steps-gap));
			border-inline-start: 0;
			border-block-start: 1px solid var(--steps-rule);
		}
		/* The rule ends at the last marker of each row rather than running off its end. */
		:where(.steps--layout-default .steps__list--fours) .steps__step:where(:nth-child(4n))::before,
		:where(.steps--layout-default .steps__list--threes) .steps__step:where(:nth-child(3n))::before {
			content: none;
		}
		:where(.steps--layout-default) .steps__step {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-md);
			/* The steps share the tallest one's height: their markers and titles stay on one line across. */
			align-content: start;
		}
		:where(.steps--layout-default) .steps__content {
			padding-block-start: 0;
		}

		/* Split: the heading in a rail, the steps as one vertical rule beside it. */
		:where(.steps--layout-split) .steps__inner {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--steps-heading-share) / 11) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__head {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}

	/* Titles at the title size and text at reading size: the steps are the section's content, not its caption. */
	.steps__title {
		font-size: var(--so-text-h3-size);
	}
	.steps__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/*
	 * Default, desktop: one joined board, a cell for each step, its number large at the head of the cell.
	 */
	@media (min-width: 1024px) {
		:where(.steps--layout-default) .steps__list {
			--steps-gap: 1px;
			gap: 1px;
			overflow: hidden;
			border: 1px solid var(--so-color-border);
			border-radius: var(--so-radius-board, var(--so-radius-lg));
			background: var(--so-color-border);
		}
		:where(.steps--layout-default) .steps__list:where(.steps__list--fours, .steps__list--threes) {
			row-gap: 1px;
		}
		:where(.steps--layout-default) .steps__step {
			padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-xl);
			row-gap: var(--so-space-lg);
			background: var(--so-color-surface);
			color: var(--so-color-text);
		}
		:where(.steps--layout-default) .steps__step:where(:not(:last-child))::before,
		:where(.steps--layout-default) .steps__step:where(:not(:first-child))::after {
			content: none;
		}
		:where(.steps--layout-default) .steps__marker {
			place-items: center start;
			width: auto;
			background: none;
			color: var(--so-color-brand);
			font-family: var(--so-text-date-family, var(--so-text-stat-family));
			font-size: var(--so-text-date-size, var(--so-text-stat-size));
			font-weight: var(--so-text-date-weight, var(--so-text-stat-weight));
			letter-spacing: var(--so-text-date-tracking, var(--so-text-stat-tracking));
		}
		:where(.steps--layout-default.steps--tone-inverse) .steps__list {
			border-color: transparent;
			background: color-mix(in srgb, var(--so-color-on-inverse) 24%, var(--so-color-inverse));
		}
		:where(.steps--layout-default.steps--tone-inverse) .steps__step {
			background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
			color: var(--so-color-on-inverse);
		}
		:where(.steps--layout-default.steps--tone-inverse) .steps__marker {
			color: var(--so-color-accent);
		}
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.steps:where(.steps--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.steps__intro:where(.steps--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.steps__eyebrow:where(.steps--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.steps__heading:where(.steps--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.steps__lead:where(.steps--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.steps--tone-opening) :global(:is(.steps__action)) {
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	@media (min-width: 768px) {
		.steps:where(.steps--tone-opening) {
			padding-block-start: var(--so-space-2xl);
		}
	}
	.steps__text:where(.steps--tone-opening.steps--layout-split *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.steps:where(.steps--tone-opening) {
		--steps-rule: color-mix(in srgb, currentColor 32%, transparent);
	}
	.steps__marker:where(.steps--tone-opening.steps--layout-split *) {
		background: var(--so-color-board-action, var(--so-color-brand));
		color: var(--so-color-on-board-action, var(--so-color-on-brand));
	}
	@media (max-width: 1023.98px) {
		.steps__text:where(.steps--tone-opening *) {
			color: var(--so-color-on-opening-muted, var(--so-color-muted));
		}
		.steps__marker:where(.steps--tone-opening *) {
			background: var(--so-color-board-action, var(--so-color-brand));
			color: var(--so-color-on-board-action, var(--so-color-on-brand));
		}
	}

	/*
	 * The steps climb: joined columns on one floor, each a step taller than the one before and a tone nearer the brand,
	 * the last one solid. Only for the steps that share one row; longer lists wrap as level cells.
	 */
	@media (min-width: 1024px) {
		.steps__list:where(.steps--layout-default .steps__list--row) {
			align-items: stretch;
			gap: 0;
			/* The first step starts low: the list rises towards the heading by as much. */
			margin-block-start: calc(-1 * var(--so-space-xl) * var(--steps-step-rise) / 100);
			overflow: visible;
			border: 0;
			border-radius: 0;
			background: none;
		}
		.steps__step:where(.steps--layout-default .steps__list--row > *) {
			--steps-rise: 0;
			margin-block-start: calc((3 - var(--steps-rise)) * var(--so-space-xl) * var(--steps-step-rise) / 100);
			border-start-start-radius: var(--so-radius-md);
			border-start-end-radius: var(--so-radius-md);
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :nth-child(2)) {
			--steps-rise: 1;
			background: color-mix(in srgb, var(--so-color-brand) 9%, var(--so-color-surface));
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :nth-child(3)) {
			--steps-rise: 2;
			background: color-mix(in srgb, var(--so-color-brand) 18%, var(--so-color-surface));
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :nth-child(4)) {
			--steps-rise: 3;
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :last-child:not(:first-child)) {
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
		}
		.steps__marker:where(.steps--layout-default .steps__list--row > :last-child:not(:first-child) *),
		.steps__text:where(.steps--layout-default .steps__list--row > :last-child:not(:first-child) *) {
			color: inherit;
		}
		.steps__text:where(.steps--layout-default .steps__list--row *) {
			color: inherit;
		}
		/* On the dark ground the climb is in lighter tones of that ground, so the light words stay readable. */
		.steps__step:where(.steps--tone-inverse.steps--layout-default .steps__list--row > :nth-child(2):not(:last-child)) {
			background: color-mix(in srgb, var(--so-color-on-inverse) 11%, var(--so-color-inverse));
		}
		.steps__step:where(.steps--tone-inverse.steps--layout-default .steps__list--row > :nth-child(3):not(:last-child)) {
			background: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		}
	}

	/* Large words: the titles carry the section, one under another, each with its sentence on the same line. */
	.steps__step:where(.steps--layout-words *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.steps__step:where(.steps--layout-words *)::before,
	.steps__step:where(.steps--layout-words *)::after {
		content: none;
	}
	.steps__content:where(.steps--layout-words *) {
		max-width: none;
		padding-block-start: 0;
	}
	.steps__title:where(.steps--layout-words *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1.05;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-wrap: balance;
	}
	.steps__title:where(.steps--layout-words.steps--tone-inverse *) {
		color: var(--so-color-accent);
	}
	.steps__title:where(.steps--layout-words.steps--tone-opening *) {
		color: var(--so-color-board-link, inherit);
	}
	.steps__text:where(.steps--layout-words *) {
		max-width: 30em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@media (min-width: 1024px) {
		.steps__content:where(.steps--layout-words *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-2xl);
			align-items: baseline;
		}
		.steps__intro:where(.steps--layout-words *) {
			max-width: none;
		}
	}
</style>
