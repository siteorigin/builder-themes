<script>
	/**
	 * Process steps, plain: an eyebrow, a heading and supporting copy, then a numbered list of steps, each a marker with
	 * its icon, a title and a description, and an optional button after them. Its layout (the steps in a row, or the
	 * heading beside them) is a modifier class for the theme to design. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'Start with a plan, then let the team take it from there',
		headingLevel = 'h2',
		lead = 'Here is how a team gets going with Taskline, from a first plan to a closed task.',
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
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__heading-rail', so_o?.headingRail]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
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
		{#if has(steps) || has(actionLabel)}
			<div class={['steps__column', so_o?.stepColumn]}>
				{#if has(steps)}
					<ol class={['steps__list', so_o?.stepList]}>
						{#each steps as step (step.id)}
							<li class="steps__step">
								{#if has(step.label)}<span data-so-text={so_text?.('steps.label', step.id)} class="steps__label">{step.label}</span>{/if}
								<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}><SoIcon name={step.icon} /></span>
								<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
								{#if has(step.description)}
									<div class="steps__text-cell">
										<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
									</div>
								{/if}
							</li>
						{/each}
					</ol>
				{/if}
				{#if has(actionLabel)}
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
		--steps-rule: var(--so-color-text);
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
		--steps-rule: var(--so-color-on-inverse);
	}

	.steps {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.steps__inner {
		--steps-heading-split: 5;
		display: grid;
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
		:where(.steps--layout-default) .steps__intro {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--steps-title-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-default) .steps__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.steps--layout-default) .steps__title-column,
		:where(.steps--layout-default) .steps__lead-column {
			display: flow-root;
			min-width: 0;
		}
		:where(.steps--layout-default) .steps__title-column {
			grid-column: 1;
		}
		:where(.steps--layout-default) .steps__lead-column {
			grid-column: 2;
			align-self: end;
		}
		:where(.steps--layout-default) .steps__lead {
			margin-block-start: 0;
		}
	}

	.steps__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		counter-reset: steps;
	}
	.steps__step {
		counter-increment: steps;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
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
	.steps__marker:where(.steps__label + *) {
		display: none;
	}
	.steps__title {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.steps__text-cell {
		grid-column: 1 / -1;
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
	.steps__heading-rail,
	.steps__column {
		display: contents;
	}
	:where(.steps__column) > :global(.steps__action) {
		justify-self: start;
	}

	/* Tablet: two stations to a line. The rail is a line per row, so a row's last step ends it. */
	@media (min-width: 768px) {
		.steps__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
			row-gap: var(--so-space-2xl);
		}
		.steps__step:where(:nth-child(2n + 1):not(:last-child))::after {
			width: calc(100% + var(--so-space-xl) - var(--so-space-md));
		}
	}
	/* Desktop: every step on one rail, up to four; from five, three to a row (a rail per row, as on a tablet), so a step's
	   text keeps a readable measure. */
	@media (min-width: 1024px) {
		:where(.steps--layout-default) .steps__list {
			grid-auto-flow: column;
			grid-template-columns: none;
			grid-auto-columns: minmax(0, 1fr);
		}
		:where(.steps--layout-default) .steps__step:where(:not(:last-child))::after {
			width: calc(100% + var(--so-space-xl) - var(--so-space-md));
		}
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(5))) {
			grid-auto-flow: row;
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.steps__step:where(.steps--layout-default .steps__list:has(> :nth-child(5)) > :nth-child(3n))::after {
			width: 100%;
		}
	}

	/* Heading beside the steps: the heading holds its place while a stack of steps scrolls past. */
	@media (min-width: 1024px) {
		:where(.steps--layout-split) .steps__inner {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--steps-heading-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__heading-rail {
			display: block;
			min-width: 0;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.steps--layout-split) .steps__column {
			display: grid;
			min-width: 0;
			grid-column: 2;
			/* The action's row and the gap above it hold their place when there is no action. */
			grid-template-rows: auto auto;
			row-gap: inherit;
		}
		:where(.steps--layout-split) .steps__list {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-2xl);
		}
		:where(.steps--layout-split) .steps__step::after {
			width: 100%;
		}
	}
	/* Exactly three steps are one row on a tablet too, never two and a lonely third. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.steps__list:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		.steps__step:where(.steps__list:has(> :nth-child(3):last-child) > :not(:last-child))::after {
			width: calc(100% + var(--so-space-lg) - var(--so-space-md));
		}
	}
</style>
