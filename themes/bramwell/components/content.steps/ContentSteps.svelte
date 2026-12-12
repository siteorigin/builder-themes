<script>
	/**
	 * Approach ledger. The move: an ordered process set as a ledger, hung from one strong rule. Each step is a ruled row:
	 * its number in tabular figures on the title's baseline, the title and what happens, and, where the firm says so, a
	 * compact ruled panel naming what the client has at the end of the step (and, beside it, how long the step takes). By default the
	 * heading stands in a start rail beside the rows from desktop up; the stacked layout keeps it above them.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How an engagement runs',
		heading = 'Four steps, each with something to show for it',
		headingLevel = 'h2',
		lead = 'Every engagement follows the same order, so you know what happens next and what you will have at each stage.',
		steps,
		durationLabel = 'Duration',
		outcomeLabel = 'Outcome',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'primary',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** A step with nothing to show (no title, description or outcome) takes no row, and no number. */
	const shown = $derived(Array.isArray(steps) ? steps.filter((step) => has(step.title) || has(step.description) || has(step.outcome)) : []);
	const pad = (n) => String(n).padStart(2, '0');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- With nothing to list the section leaves the published page, heading and all; the editor keeps it to fill in. -->
{#if shown.length > 0 || has(actionLabel) || so_editing}
<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(shown)}
			<!-- The list keeps its role: the reset that takes its markers away would otherwise lose it in Safari. -->
			<ol class={['steps__list', so_o?.list]} role="list">
				{#each steps ?? [] as step (step.id)}
					{#if shown.includes(step)}
						{@const i = shown.indexOf(step)}
						<li class={['steps__step', has(step.outcome) && 'steps__step--meta', so_o?.step, so_oi?.[step.id]?.step]}>
							<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true">{pad(i + 1)}</span>
							{#if has(step.title)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
							{/if}
							{#if has(step.description)}
								<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							{/if}
							{#if has(step.outcome)}
								<!-- A definition list while every shown value has its label. If an owner clears a label, the panel is plain
								     rows instead, and each label still set stays beside its value. -->
								{@const showDuration = has(step.duration)}
								{@const labelled = has(outcomeLabel) && (!showDuration || has(durationLabel))}
								<svelte:element this={labelled ? 'dl' : 'div'} class={['steps__meta', so_o?.meta, so_oi?.[step.id]?.meta]}>
									<div class="steps__meta-row">
										{#if has(outcomeLabel)}<svelte:element this={labelled ? 'dt' : 'span'} data-so-text={so_text?.('outcomeLabel')} class="steps__meta-label">{outcomeLabel}</svelte:element>{/if}
										<svelte:element this={labelled ? 'dd' : 'span'} data-so-text={so_text?.('steps.outcome', step.id)} class="steps__meta-value">{step.outcome}</svelte:element>
									</div>
									{#if showDuration}
										<div class="steps__meta-row">
											{#if has(durationLabel)}<svelte:element this={labelled ? 'dt' : 'span'} data-so-text={so_text?.('durationLabel')} class="steps__meta-label">{durationLabel}</svelte:element>{/if}
											<svelte:element this={labelled ? 'dd' : 'span'} data-so-text={so_text?.('steps.duration', step.id)} class="steps__meta-value">{step.duration}</svelte:element>
										</div>
									{/if}
								</svelte:element>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel)}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'secondary' ? 'secondary' : 'primary'} class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground at no specificity. */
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
	.steps {
		--steps-quiet: var(--so-color-muted);
		--steps-rule: color-mix(in srgb, currentColor 16%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.steps:where(.steps--tone-inverse) {
		--steps-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the steps, from
	   desktop up. */
	.steps__inner {
		--steps-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* The gold square before the eyebrow is a mark, never text. */
	.steps__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.steps__eyebrow::before {
		content: '';
		flex: none;
		width: 0.5em;
		height: 0.5em;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 0.5em) / 2);
		background: var(--so-color-accent);
	}
	:where(.steps--tone-inverse) .steps__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.steps__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.steps__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--steps-quiet);
	}

	/* ---- The ledger: one strong rule, then a ruled row per step ---- */
	.steps__list {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	/* A phone row: the number in a slim gutter on the title's baseline, everything else on the text edge. */
	.steps__step {
		display: grid;
		grid-template-columns: 1.5rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: var(--so-space-sm);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--steps-rule);
	}
	.steps__marker {
		grid-column: 1;
		grid-row: 1;
		font-family: var(--so-text-numeral-family, var(--so-text-h3-family));
		font-size: var(--so-text-numeral-size, var(--so-text-lead-size));
		line-height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
		font-weight: var(--so-text-numeral-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-numeral-tracking, normal);
		font-variant-numeric: tabular-nums;
		color: var(--steps-quiet);
	}
	.steps__title {
		grid-column: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.steps__text {
		grid-column: 2;
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--steps-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	/* What the client has at the end of the step, and how long it takes: a compact ruled panel, a label and its value
	   on each line. */
	.steps__meta {
		grid-column: 2;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.steps__meta-row {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-xs) 0;
		border-block-start: 1px solid var(--steps-rule);
	}
	/* Rows after the first keep their space above the hairline; the last ends on the step's own padding. */
	:where(.steps__meta-row) + .steps__meta-row {
		margin-block-start: var(--so-space-xs);
	}
	/* Values alone (an owner cleared a label) take the whole row. */
	.steps__meta-row:where(:not(:has(> .steps__meta-label))) {
		grid-template-columns: minmax(0, 1fr);
	}
	.steps__meta-label {
		color: var(--steps-quiet);
		font-weight: var(--so-text-small-weight);
	}
	.steps__meta-value {
		/* design-lint-allow literal-font-weight: the outcome is the step's answer, a shade firmer than its quiet label and lighter than a title */
		font-weight: 500;
		text-wrap: pretty;
	}
	/* The action follows the steps it closes, on their text edge. */
	:where(.steps__inner) :global(.steps__action) {
		align-self: flex-start;
		margin-block-start: calc(var(--so-space-sm) - var(--so-space-xl));
	}

	/* ---- Tablet up: the panel takes its own column beside the step's words ---- */
	@media (min-width: 768px) {
		.steps__inner {
			row-gap: var(--so-space-2xl);
		}
		.steps__step {
			grid-template-columns: 2.75rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			padding-block: var(--so-space-lg);
		}
		.steps__step:where(.steps__step--meta) {
			grid-template-columns: 2.75rem minmax(0, 1fr) clamp(12rem, 30%, 16rem);
			grid-template-rows: auto 1fr;
		}
		/* Beside the words, the panel stands on its own hairline, the outcome first and in the ink. */
		:where(.steps__step--meta) .steps__meta {
			grid-column: 3;
			grid-row: 1 / span 2;
			align-self: start;
			margin-block-start: 0;
			/* The number column keeps one gap in every row, so a step without a panel keeps the list's start edge; the
			   panel takes its extra distance from the words on its own side. */
			margin-inline-start: var(--so-space-xs);
			padding-inline-start: var(--so-space-md);
			border-inline-start: 1px solid var(--steps-rule);
		}
		:where(.steps__step--meta) .steps__meta-row {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-2xs);
			padding-block: 0;
			border-block-start: 0;
		}
		/* A second entry (the duration) sits under its own hairline. */
		:where(.steps__step--meta .steps__meta-row) + .steps__meta-row {
			margin-block-start: var(--so-space-sm);
			padding-block-start: var(--so-space-sm);
			border-block-start: 1px solid var(--steps-rule);
		}
		:where(.steps__inner) :global(.steps__action) {
			margin-block-start: calc(var(--so-space-lg) - var(--so-space-2xl));
		}
	}	/* Where no step has an outcome or a time, the title and its description stand side by side on the index's columns. */
	@media (min-width: 1024px) {
		:where(.steps__list:not(:has(.steps__step--meta))) > .steps__step {
			grid-template-columns: 2.75rem minmax(0, 1fr) minmax(0, 1.35fr);
		}
		:where(.steps__list:not(:has(.steps__step--meta))) .steps__text {
			grid-column: 3;
			grid-row: 1;
			margin-block-start: 0;
		}
	}


	/* ---- Desktop: the heading in its rail beside the ledger (the default layout) ---- */
	@media (min-width: 1024px) {
		:where(.steps--layout-default) .steps__inner {
			--steps-columns: max(2, var(--so-grid-columns));
			--steps-span: round(max(1, min(var(--steps-columns) - 1, var(--steps-columns) * var(--steps-split) / 12)), 1);
			--steps-line: calc(var(--steps-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--steps-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-default) .steps__intro {
			grid-column: 1 / var(--steps-line);
		}
		:where(.steps--layout-default) .steps__list {
			grid-column: var(--steps-line) / -1;
		}
		:where(.steps--layout-default) :global(.steps__action) {
			grid-column: var(--steps-line) / -1;
		}
		:where(.steps--layout-default) .steps__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
