<script>
	/**
	 * Every step remains in view, with its place in order or a date in small grey capitals (D35).
	 * Keep the list in editing order, counting only rows that reach the reader.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From pitch to print',
		headingLevel = 'h2',
		lead = 'We read every pitch we are sent. This is what happens after you send yours.',
		stepLabel = 'Step',
		startAt = 1,
		steps,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const first = $derived(Math.max(1, Math.trunc(startAt) || 1));
	const filled = (step) => has(step.label) || has(step.title) || has(step.description) ||
		(has(step.linkLabel) && (so_editing || has(step.link)));
	const visible = $derived(steps?.filter(filled).map((step) => step.id) ?? []);
	const across = $derived(variant_layout === 'pairs' ? 2 : visible.length === 4 ? 4 : Math.min(visible.length, 3));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__measure', so_o?.measure]}>
		<div class={['steps__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if has(steps)}
				<ol role="list" start={first} hidden={!visible.length} data-across={across} class={['steps__list', so_o?.list]}>
					{#each steps as step (step.id)}
						{@const index = first - 1 + visible.indexOf(step.id)}
						<li value={index + 1} hidden={!filled(step)} class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
							<span class="steps__rule" aria-hidden="true"></span>
							<p class="steps__label">
								{#if step.showIcon && has(step.icon)}<SoIcon name={step.icon} class="steps__icon" />{/if}
								<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>
									{#if has(step.label)}
										<span data-so-text={so_text?.('steps.label', step.id)}>{@render prose(step.label)}</span>
									{:else}
										{has(stepLabel) ? `${stepLabel} ${index + 1}` : index + 1}
									{/if}
								</span>
							</p>
							{#if has(step.title)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
							{/if}
							{#if has(step.description)}
								<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							{/if}
							{#if has(step.linkLabel)}
								<SoLink data-so-text={so_text?.('steps.linkLabel', step.id)} link={step.link} appearance="text" class={['steps__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]}>{step.linkLabel}</SoLink>
							{/if}
						</li>
					{/each}
				</ol>
			{/if}
			{#if has(actionLabel)}
				<div class="steps__actions" hidden={!so_editing && !has(actionLink)}>
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.steps {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.steps__measure {
		container: steps / inline-size;
		width: 100%;
		margin-inline: auto;
	}
	.steps__inner {
		--steps-split: 4;
	}
	.steps:where(.steps--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.steps:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.steps__eyebrow {
		margin-block-end: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__eyebrow {
		color: var(--so-color-accent);
	}
	.steps__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
	}
	.steps__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.steps__lead {
		max-inline-size: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.steps__lead:where(:first-child) {
		margin-block-start: 0;
	}

	/* The steps, one under another on a phone, parted by space. */
	.steps__list:where(:not([hidden])) {
		--steps-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* The steps `space.xl` under the opening, under the item tier (`space.2xl`) they keep, so the heading reads as theirs
	   (REVIEW.md D1). */
	.steps__list:where(.steps__intro + *) {
		margin-block-start: var(--so-space-xl);
	}
	.steps__intro,
	.steps__marker,
	.steps__step {
		min-width: 0;
	}
	.steps__step {
		position: relative;
	}
	/* The step's place in order: a detail that repeats on every step, so the kicker's capitals in the ground's grey,
	 * never the red (REVIEW.md D32, D35). */
	.steps__label {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* A chosen icon: a small plain mark before the label, never in a box. */
	:where(.steps__step) :global(.steps__icon) {
		flex: none;
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
	}
	/* Its column's width, up to the reading measure and no narrower cap of its own (REVIEW.md D4). */
	.steps__text {
		max-width: var(--so-container-reading);
		margin-block-start: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	/* The description sits a little under its title; a step with no title starts with it. */
	.steps__text:where(.steps__title + *) {
		margin-block-start: var(--so-space-xs);
	}

	.steps__label:where(:last-child) {
		margin-block-end: 0;
	}
	:where(.steps__step) :global(.steps__link) {
		margin-block-start: var(--so-space-sm);
	}
	.steps__actions:where(:not([hidden])) {
		display: flex;
	}
	.steps__actions:where(:not(:first-child)) {
		margin-block-start: var(--so-space-2xl);
	}
	:where(.steps__actions) :global(.steps__action) {
		width: 100%;
	}

	@media (min-width: 600px) {
		:where(.steps__actions) :global(.steps__action) {
			width: auto;
		}
	}

	/* The introduction sits over the columns. A single step shares its measure.
	   Container thresholds let large type and narrow placements stack the same way. */
	@media (min-width: 768px) {
		.steps__intro:where(:not(.steps--layout-split *)) {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.steps__lead:where(:not(.steps--layout-split *)) {
			text-wrap: balance;
		}
		.steps__actions:where(:not(.steps--layout-split *)) {
			justify-content: center;
		}
		.steps__list:where([data-across='1']:not(.steps--layout-split *)) {
			max-inline-size: var(--so-container-reading);
			margin-inline: auto;
		}
	}
	/* A rule stands a seventh of a gutter nearer the preceding step (D44).
	   Count only visible siblings. A last step alone has the row to itself. */
	@container steps (min-width: 42rem) {
		.steps__list:where(:not(.steps--layout-split *)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.steps__rule:where(:not(.steps--layout-split *)) {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--steps-rule);
			pointer-events: none;
		}
		.steps__rule:where(.steps__step:nth-child(2n + 1 of :not([hidden])) > *) {
			border-inline-start: 0;
		}
		.steps__step:where(:nth-child(2n + 1 of :not([hidden])):nth-last-child(1 of :not([hidden]))) {
			grid-column: 1 / -1;
		}
	}
	@container steps (min-width: 58rem) {
		.steps__list:where([data-across='3']:not(.steps--layout-split *)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.steps__list:where([data-across='4']:not(.steps--layout-split *)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.steps__step:where([data-across='3'] > *, [data-across='4'] > *) {
			grid-column: auto;
		}
		.steps__rule:where([data-across='3'] > * > *, [data-across='4'] > * > *):where(:not(.steps--layout-split *)) {
			border-inline-start: var(--steps-rule);
		}
		.steps__rule:where([data-across='3'] > :nth-child(3n + 1 of :not([hidden])) > *, [data-across='4'] > :nth-child(1 of :not([hidden])) > *) {
			border-inline-start: 0;
		}
		.steps__step:where([data-across='3'] > :nth-child(3n + 1 of :not([hidden])):nth-last-child(1 of :not([hidden]))) {
			grid-column: 1 / -1;
		}

		/* Only reserve an introduction rail when there are steps to sit beside it. */
		.steps__inner:where(.steps--layout-split *):where(:has(.steps__intro + .steps__list:not([hidden]))) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--steps-split) / 12) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		.steps__intro:where(.steps--layout-split *) {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		.steps__list:where(.steps--layout-split *) {
			grid-column: 2;
			margin-block-start: 0;
		}
		.steps__actions:where(.steps--layout-split *) {
			grid-column: 2;
		}
		.steps__heading:where(.steps--layout-split *) {
			max-width: 12em;
		}
	}
</style>
