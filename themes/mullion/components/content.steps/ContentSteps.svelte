<script>
	/**
	 * Process steps: numbered rows hung from one firm rule, the number counted by the list in the quiet ink, each
	 * step's title and its words side by side (stacked in the split layout, where the heading takes a rail at the start).
	 * Whitespace and a hairline separate the rows; no cards, no icons in boxes.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Process',
		heading = 'How a project runs',
		headingLevel = 'h2',
		lead = 'At the end of each stage you see the work and decide how to go on.',
		steps,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'split',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const filled = (step) => has(step.title) || has(step.description);

	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_editing && 'steps--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__intro-rail', so_o?.introRail]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if steps?.some(filled)}
			<ol role="list" class={['steps__list', so_o?.list]}>
				{#each steps as step (step.id)}
					{#if filled(step)}
						<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
							<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true"></span>
							{#if has(step.title)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
							{/if}
							{#if has(step.description)}
								<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							{/if}
						</li>
					{/if}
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
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--steps-quiet: var(--so-color-muted);
		--steps-line: var(--so-color-border);
		--steps-rule: var(--so-color-text);
		/* Words are read on the look's reading sheet, where it has one (the page's own ground otherwise). */
		background: var(--nested-ground, var(--so-color-sheet, var(--so-color-background)));
		color: var(--so-color-text);
	}
	.steps:where(.steps--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.steps:where(.steps--tone-inverse) {
		--steps-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--steps-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--steps-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.steps:where(:not(.steps--editing):not(:has(.steps__intro, .steps__step, :global(.steps__action)))) {
		display: none;
	}
	/* In the split the heading takes this many twelfths beside the steps. */
	.steps__inner {
		--steps-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The heading's side of the split fills its share; the measure is the intro's, inside it. */
	.steps__intro-rail {
		min-width: 0;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.steps__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--steps-quiet);
	}
	.steps__heading {
		text-wrap: balance;
		max-width: 16em;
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
		color: var(--steps-quiet);
	}
	.steps__list {
		min-width: 0;
		counter-reset: step;
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--steps-rule);
	}
	.steps__step {
		counter-increment: step;
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--steps-line);
	}
	.steps__step:where(:last-child) {
		border-block-end: 0;
	}
	/* The number: counted by the list, small and in the quiet ink, hung under the rule. */
	.steps__marker {
		grid-row: 1 / span 2;
		font-variant-numeric: tabular-nums;
		color: var(--steps-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.steps__marker::before {
		content: counter(step, decimal-leading-zero);
	}
	.steps__title {
		grid-column: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.steps__text {
		grid-column: 2;
		max-width: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--steps-quiet);
	}
	:where(.steps) :global(.steps__action) {
		align-self: flex-start;
		max-width: 100%;
	}
	/* Split, the action stands with the heading: under it in the rail, and straight after it on a phone. */
	:where(.steps--layout-split) .steps__list {
		order: 2;
	}
	:where(.steps--layout-split) :global(.steps__action) {
		order: 1;
	}

	@media (min-width: 1024px) {
		/* Rows: the number, the title and the words on one line, the words beginning where the title's column ends. */
		.steps__step {
			grid-template-columns: 4rem minmax(0, 4fr) minmax(0, 6fr);
			column-gap: var(--so-grid-gutter);
		}
		.steps__marker {
			grid-row: auto;
		}
		.steps__title {
			grid-column: 2;
		}
		.steps__text {
			grid-column: 3;
			grid-row: 1;
		}
		:where(.steps__step:not(:has(.steps__title))) .steps__text {
			grid-column: 2 / -1;
		}
		/* A cleared heading rail gives its space back to the steps. */
		:where(.steps--layout-split) .steps__inner:where(:has(.steps__intro-rail):has(.steps__list)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--steps-split) / 12) minmax(0, 1fr);
			grid-template-areas: 'intro list' 'action list';
			grid-template-rows: auto 1fr;
			row-gap: var(--so-space-lg);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__intro-rail {
			grid-area: intro;
		}
		/* In a third of the measure the heading is no larger than leaves a long word whole. */
		:where(.steps--layout-split) .steps__heading {
			font-size: calc(var(--so-text-h2-size) * 0.85);
		}
		:where(.steps--layout-split) .steps__list {
			grid-area: list;
		}
		:where(.steps--layout-split) :global(.steps__action) {
			grid-area: action;
		}
		:where(.steps--layout-split) .steps__step {
			grid-template-columns: 4rem minmax(0, 1fr);
		}
		:where(.steps--layout-split) .steps__title,
		:where(.steps--layout-split) .steps__text {
			grid-column: 2;
			grid-row: auto;
		}
	}
</style>
