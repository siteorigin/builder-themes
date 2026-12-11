<script>
	/**
	 * Approach rail. The move: an ordered process drawn as a rail of numbered steps, each hung from a strong rule with
	 * its number in tabular figures and, where the firm says so, a small ruled panel of duration and outcome. By default
	 * the steps run across as segments of one rule; in the split layout the heading stands in a rail and the steps are
	 * ruled rows beside it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How an engagement runs',
		heading = 'Four steps, each with something to show for it',
		headingLevel = 'h2',
		lead = 'Every engagement follows the same order, so you know what happens next and what you will have at each stage.',
		steps = [],
		durationLabel = 'Duration',
		outcomeLabel = 'Outcome',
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
	const split = $derived(variant_layout === 'split');
	/** Steps run across in up to four columns; five or six fall into rows of three. */
	const count = $derived(Array.isArray(steps) ? steps.length : 0);
	const pad = (n) => String(n).padStart(2, '0');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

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
		{#if has(steps)}
			<ol class={['steps__list', !split && (count === 1 ? 'steps__list--columns-1' : count === 2 ? 'steps__list--columns-2' : count === 3 ? 'steps__list--columns-3' : count === 4 ? 'steps__list--columns-4' : 'steps__list--columns-3'), so_o?.list]}>
				{#each steps as step, i (step.id)}
					<li class={['steps__step', (has(step.duration) || has(step.outcome)) && 'steps__step--meta', so_o?.step, so_oi?.[step.id]?.step]}>
						<div class="steps__head">
							<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>{pad(i + 1)}</span>
							{#if !split && has(step.icon)}<SoIcon name={step.icon} class="steps__icon" />{/if}
						</div>
						<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
						{#if has(step.description)}
							<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
						{/if}
						{#if has(step.duration) || has(step.outcome)}
							<dl class="steps__meta">
								{#if has(step.duration)}
									<div class="steps__meta-row">
										<dt class="steps__meta-label">{durationLabel}</dt>
										<dd data-so-text={so_text?.('steps.duration', step.id)} class="steps__meta-value">{step.duration}</dd>
									</div>
								{/if}
								{#if has(step.outcome)}
									<div class="steps__meta-row">
										<dt class="steps__meta-label">{outcomeLabel}</dt>
										<dd data-so-text={so_text?.('steps.outcome', step.id)} class="steps__meta-value">{step.outcome}</dd>
									</div>
								{/if}
							</dl>
						{/if}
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
		--steps-rule: color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.steps:where(.steps--tone-inverse) {
		--steps-quiet: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the steps in the split
	   layout, from desktop up. */
	.steps__inner {
		--steps-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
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
		align-items: center;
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

	/* ---- The steps ---- */
	.steps__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		min-width: 0;
	}
	.steps__step {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block: var(--so-space-lg) var(--so-space-xl);
		border-block-start: 1px solid currentColor;
	}
	.steps__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-block-end: var(--so-space-md);
	}
	.steps__marker {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--steps-quiet);
	}
	:where(.steps__head) :global(.steps__icon) {
		font-size: 1.5em;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.steps__text {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--steps-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* Duration and outcome: a compact ruled panel, a label and its value on each line. */
	.steps__meta {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.steps__meta-row {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-xs);
		border-block-start: 1px solid var(--steps-rule);
	}
	.steps__meta-label {
		color: var(--steps-quiet);
	}
	/* The action follows the steps it closes: the last step's own foot padding is the gap, not that plus the
	   container's section gap, which left it stranded. */
	:where(.steps__inner) :global(.steps__action) {
		align-self: flex-start;
		margin-block-start: calc(var(--so-space-sm) - var(--so-space-2xl));
	}

	@media (min-width: 768px) {
		.steps__list:where(.steps__list--columns-2, .steps__list--columns-3, .steps__list--columns-4) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.steps__list:where(.steps__list--columns-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.steps__list:where(.steps__list--columns-4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* ---- The split layout: the heading in a rail, the steps as ruled rows ---- */
	@media (min-width: 768px) {
		:where(.steps--layout-split) .steps__list {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.steps--layout-split) .steps__step {
			display: grid;
			grid-template-columns: 2.75rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: start;
			padding-block: var(--so-space-xl);
			border-block-start: 0;
			border-block-end: 1px solid var(--steps-rule);
		}
		:where(.steps--layout-split) .steps__head {
			grid-row: 1 / span 3;
			margin-block-end: 0;
		}
		:where(.steps--layout-split) .steps__title,
		:where(.steps--layout-split) .steps__text,
		:where(.steps--layout-split) .steps__meta {
			grid-column: 2;
		}
		.steps__step:where(.steps--layout-split .steps__step--meta) {
			grid-template-columns: 2.75rem minmax(0, 1fr) minmax(0, 14rem);
			grid-template-rows: auto 1fr;
		}
		:where(.steps--layout-split .steps__step--meta) .steps__meta {
			grid-column: 3;
			grid-row: 1 / span 2;
			margin-block-start: 0;
		}
	}
	:where(.steps--layout-split) .steps__list {
		border-block-start: 1px solid currentColor;
	}
	:where(.steps--layout-split) .steps__step {
		border-block-start: 0;
		border-block-end: 1px solid var(--steps-rule);
	}
	@media (min-width: 1024px) {
		:where(.steps--layout-split) .steps__inner {
			--steps-columns: max(2, var(--so-grid-columns));
			--steps-span: round(max(1, min(var(--steps-columns) - 1, var(--steps-columns) * var(--steps-split) / 12)), 1);
			--steps-line: calc(var(--steps-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--steps-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-split) .steps__intro {
			grid-column: 1 / var(--steps-line);
		}
		:where(.steps--layout-split) .steps__list {
			grid-column: var(--steps-line) / -1;
		}
		:where(.steps--layout-split) :global(.steps__action) {
			grid-column: var(--steps-line) / -1;
		}
		:where(.steps--layout-split) .steps__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
