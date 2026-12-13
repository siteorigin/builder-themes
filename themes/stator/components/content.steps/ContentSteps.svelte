<script>
	/**
	 * A numbered rail with optional dates. Each step keeps its own details and link.
	 * A timeline reads across the page, a split keeps the introduction beside the list.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From a first plan to a finished task',
		headingLevel = 'h2',
		lead = 'Start with the work you already know about. Add owners, dates and a reviewer as the plan takes shape.',
		icons = undefined,
		pinHeading = true,
		so_editing = undefined,
		steps,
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
		class: className = ''
	} = $props();

	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const linked = (step) => has(step.linkLabel) && (so_editing || has(step.link));
	const shown = (step) => so_editing || has(step.title) || has(step.description) || has(step.label) || linked(step);
	const count = $derived((steps ?? []).filter(shown).length);
	const layout = $derived(variant_layout === 'split' && (!hasIntro || !count) ? 'default' : variant_layout);
	const markers = $derived(icons ?? (layout === 'timeline' ? 'none' : 'auto'));
	const hasIcon = (step) => has(step.icon) && (markers === 'all' || (markers === 'auto' && !has(step.label)));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${layout}`, layout === 'split' && pinHeading && 'steps--pinned', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__heading-rail', so_o?.headingRail]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<div class={['steps__title-column', so_o?.titleColumn]}>
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
						</div>
					{/if}
					{#if has(lead)}
						<div class={['steps__lead-column', so_o?.leadColumn]}>
							<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if count || action}
			<div class={['steps__column', so_o?.stepColumn]}>
				{#if count}
					<ol class={['steps__list', so_o?.stepList]}>
						{#each steps as step (step.id)}
							{#if shown(step)}
								<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
									{#if has(step.label)}<span data-so-text={so_text?.('steps.label', step.id)} class={['steps__label', so_o?.stepLabel, so_oi?.[step.id]?.stepLabel]}>{step.label}</span>{/if}
									{#if hasIcon(step)}<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}><SoIcon name={step.icon} /></span>{/if}
									{#if has(step.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
									{/if}
									{#if has(step.description)}
										<div class="steps__text-cell">
											<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										</div>
									{/if}
									{#if linked(step)}
										<SoLink data-so-text={so_text?.('steps.linkLabel', step.id)} link={step.link} appearance="text" class={['steps__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]}>{step.linkLabel}</SoLink>
									{/if}
								</li>
							{/if}
						{/each}
					</ol>
				{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: a rail. Each step opens with its mono number and one hairline that runs on through the gap to the next, so
	 * the steps read as stations on a single line. Every step carries its words, so nothing depends on the line.
	 */
	:where(.steps) {
		--steps-muted: var(--so-color-muted);
		--steps-line: var(--so-color-border);
		/* Icons are marks, not actions: ink (the accent marker on dark), so the brand colour stays with what can be clicked or
		   chosen. */
		--steps-mark: var(--so-color-text);
	}
	:where(.steps--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.steps--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--steps-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--steps-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--steps-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--steps-mark: var(--so-color-accent);
	}

	.steps {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.steps__inner {
		--steps-heading-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.steps__intro {
		--steps-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.steps__title-column,
	.steps__lead-column {
		display: contents;
	}
	.steps__eyebrow {
		color: var(--steps-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.steps__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.steps__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--steps-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		:where(.steps:not(.steps--layout-split)) .steps__intro {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--steps-title-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps:not(.steps--layout-split)) .steps__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.steps:not(.steps--layout-split)) .steps__title-column,
		:where(.steps:not(.steps--layout-split)) .steps__lead-column {
			display: flow-root;
			min-width: 0;
		}
		:where(.steps:not(.steps--layout-split)) .steps__title-column {
			grid-column: 1;
		}
		:where(.steps:not(.steps--layout-split)) .steps__lead-column {
			grid-column: 2;
			align-self: end;
		}
		:where(.steps:not(.steps--layout-split)) .steps__lead {
			margin-block-start: 0;
		}
	}

	.steps__list {
		--steps-spacing: 100;
		--steps-space: calc(var(--so-space-xl) * var(--steps-spacing) / 100);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--steps-space);
		counter-reset: steps;
	}
	.steps__step {
		counter-increment: steps;
		display: grid;
		grid-template-columns: minmax(0, max-content) minmax(1em, 1fr);
		align-content: start;
		justify-items: start;
		min-width: 0;
	}
	/* The number and, after it, the rail: the hairline bridges the gap to the next step. */
	.steps__step::before {
		content: counter(steps, decimal-leading-zero);
		content: counter(steps, decimal-leading-zero) / '';
		padding-inline-end: var(--so-space-md);
		color: var(--steps-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	/* A step with a label of its own (a day, a date) is told by it instead of its number, and needs no icon. */
	.steps__step:where(:has(> .steps__label))::before {
		display: none;
	}
	.steps__label {
		min-width: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
		padding-inline-end: var(--so-space-md);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.steps__step::after {
		content: '';
		grid-column: 2;
		grid-row: 1;
		align-self: center;
		width: 100%;
		border-block-start: 1px solid var(--steps-line);
	}
	.steps__marker {
		grid-column: 1 / -1;
		display: grid;
		place-items: center;
		margin-block-start: var(--so-space-lg);
		color: var(--steps-mark);
		font-size: var(--so-text-h3-size);
	}

	.steps__title {
		grid-column: 1 / -1;
		min-width: 0;
		max-width: 100%;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.steps__text-cell {
		grid-column: 1 / -1;
		min-width: 0;
		max-width: 100%;
		display: flow-root;
	}
	.steps__text {
		max-width: 26em;
		margin-block-start: var(--so-space-xs);
		color: var(--steps-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.steps__step) :global(.steps__link) {
		grid-column: 1 / -1;
		min-height: 44px;
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
		white-space: normal;
		text-align: start;
	}
	.steps__heading-rail,
	.steps__column {
		display: contents;
	}
	:where(.steps__column) > :global(.steps__action) {
		justify-self: start;
		max-width: 100%;
		white-space: normal;
	}
	.steps__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* Shared tracks align the day, icon, title, description and link. Five steps make
	   a row of three followed by a pair. A lone step takes the full measure. */
	@media (min-width: 768px) {
		:where(.steps:not(.steps--layout-timeline)) .steps__list {
			grid-template-columns: repeat(6, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
			row-gap: 0;
		}
		:where(.steps:not(.steps--layout-timeline)) .steps__step {
			grid-column: span 3;
			grid-row: span 5;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.steps:not(.steps--layout-timeline)) .steps__step:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.steps__list:has(> :nth-child(3):last-child), .steps__list:has(> :nth-child(5):last-child)) .steps__step:where(:nth-child(-n + 3)) {
			grid-column: span 2;
		}
		.steps__step:where(:nth-child(n + 3)) {
			margin-block-start: var(--steps-space);
		}
		.steps__step:where(:nth-child(2n + 1):not(:last-child))::after {
			width: calc(100% + var(--so-space-xl) - var(--so-space-md));
		}
		:where(.steps__list:has(> :nth-child(3):last-child), .steps__list:has(> :nth-child(5):last-child)) .steps__step:where(:nth-child(3)) {
			margin-block-start: 0;
		}
		:where(.steps__list:has(> :nth-child(3):last-child), .steps__list:has(> :nth-child(5):last-child)) .steps__step:where(:nth-child(even))::after {
			width: calc(100% + var(--so-space-xl) - var(--so-space-md));
		}
		:where(.steps__list:has(> :nth-child(5):last-child)) .steps__step:where(:nth-child(3))::after {
			width: 100%;
		}
		.steps__marker { grid-row: 2; }
		.steps__title { grid-row: 3; }
		.steps__text-cell { grid-row: 4; }
		:where(.steps__step) :global(.steps__link) { grid-row: 5; }
	}
	@media (min-width: 1024px) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(4):last-child)) .steps__step {
			grid-column: span 1;
			margin-block-start: 0;
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(6))) .steps__step {
			grid-column: span 2;
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(6))) .steps__step:where(:nth-child(3)) {
			margin-block-start: 0;
		}
		:where(.steps--layout-default) .steps__step:where(:not(:last-child))::after {
			width: calc(100% + var(--so-space-xl) - var(--so-space-md));
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(5))) .steps__step:where(:nth-child(3))::after {
			width: 100%;
		}
		:where(.steps--layout-split) .steps__inner {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--steps-heading-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__heading-rail {
			display: block;
			min-width: 0;
		}
		:where(.steps--layout-split) .steps__column {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			min-width: 0;
			grid-column: 2;
			row-gap: inherit;
		}
		:where(.steps--layout-split) .steps__step {
			grid-column: 1 / -1;
		}
		:where(.steps--layout-split) .steps__step:where(:not(:first-child)) {
			margin-block-start: var(--steps-space);
		}
		:where(.steps--layout-split) .steps__step::after {
			width: 100%;
		}
	}
	@media (min-width: 1024px) and (min-height: 720px) {
		:where(.steps--pinned) .steps__heading-rail {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}

	/* In a timeline each date, milestone and instruction gets a column on one long rule. */
	@media (min-width: 768px) {
		:where(.steps--layout-timeline) .steps__list {
			row-gap: 0;
			border-block-end: 1px solid var(--steps-line);
		}
		:where(.steps--layout-timeline) .steps__step {
			grid-template-columns: minmax(0, 2fr) minmax(0, 4fr) minmax(0, 6fr);
			grid-column: 1 / -1;
			column-gap: var(--so-grid-gutter);
			margin-block-start: 0;
			padding-block: calc(var(--steps-space) * 0.75);
			border-block-start: 1px solid var(--steps-line);
		}
		:where(.steps--layout-timeline) .steps__step::after {
			content: none;
		}
		:where(.steps--layout-timeline) .steps__marker {
			grid-column: 1;
			margin-block-start: var(--so-space-md);
		}
		:where(.steps--layout-timeline) .steps__title {
			grid-column: 2;
			grid-row: 1;
			margin-block-start: 0;
		}
		:where(.steps--layout-timeline) .steps__text-cell {
			grid-column: 3;
			grid-row: 1;
		}
		:where(.steps--layout-timeline) .steps__text {
			margin-block-start: 0;
		}
		:where(.steps--layout-timeline .steps__step) :global(.steps__link) {
			grid-column: 3;
			grid-row: 2;
		}
	}
</style>