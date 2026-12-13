<script>
	/**
	 * Process steps: numbered steps hung from a rule, each with its numeral in the display face, a title and a short
	 * description, and an optional button after them. In the row layout the steps share one ruled line with a square
	 * node at each; beside the heading they are ruled rows. On a phone both are rows. Each step may carry a small icon
	 * next to its numeral.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Planning a stay',
		heading = 'From your request to your room',
		headingLevel = 'h2',
		lead = 'We will check your dates and agree the details with you before confirming a stay.',
		steps,
		markers = 'both',
		startAt = 1,
		stickyIntro = true,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none; with
	 * no heading shown, the titles take the heading's own level and head the section themselves.
	 */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;

	const usable = (step) => has(step.title) || has(step.description);
	const available = $derived((steps ?? []).filter(usable));
	const paired = $derived(variant_layout === 'split' && hasIntro && available.length > 0);
	const actionShown = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || available.length || actionShown || so_editing}
	<section
		class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, paired && 'steps--paired', stickyIntro && 'steps--sticky', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['steps__wrap', so_o?.wrap]}>
			<div class={['steps__inner', so_o?.container]}>
				{#if hasIntro}
					<div class={['steps__intro-column', paired && so_o?.introColumn]}>
						<div class={['steps__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					</div>
				{/if}
				{#if available.length > 0 || actionShown}
					<div class={['steps__steps-column', paired && so_o?.stepsColumn]}>
						{#if available.length > 0}
							<ol class={['steps__list', so_o?.list]} start={startAt} role="list" style:--steps-count={available.length}>
								{#each steps as step (step.id)}
									{#if usable(step)}
										{@const index = available.findIndex((item) => item.id === step.id)}
										<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
											<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>
												{#if markers !== 'icons' || !has(step.icon)}<span class="steps__number" aria-hidden="true">{String(startAt + index).padStart(2, '0')}</span>{/if}
												{#if markers !== 'numbers' && has(step.icon)}<SoIcon name={step.icon} class="steps__icon" />{/if}
											</span>
											<div class="steps__body">
												{#if has(step.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>{/if}
												{#if has(step.description)}
													<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
												{/if}
											</div>
										</li>
									{/if}
								{/each}
							</ol>
						{/if}
						{#if actionShown}
							<div class="steps__foot">
								<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.steps {
		--steps-rule: var(--so-color-border);
		--steps-strong: var(--so-color-text);
		--steps-mark: var(--so-color-brand);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.steps:where(.steps--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--steps-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.steps:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--steps-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--steps-strong: var(--so-color-on-inverse);
		--steps-mark: var(--so-color-accent);
	}

	.steps__wrap {
		container: step-list / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.steps__inner {
		--steps-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}

	.steps__intro-column,
	.steps__steps-column {
		display: contents;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.steps__eyebrow {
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
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.steps__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* On a phone, and beside the heading, steps are ruled rows: the numeral in a column of its own, the words beside it. */
	.steps__list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--steps-strong);
	}
	/* Keep larger display figures together when the site type changes. */
	.steps__step {
		display: grid;
		grid-template-columns: minmax(3rem, max-content) minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--steps-rule);
	}
	.steps__marker {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		color: var(--steps-mark);
	}
	.steps__number {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: lining-nums tabular-nums;
		white-space: nowrap;
	}
	.steps__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-xs);
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.steps__text {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}

	/* A square on the rule above each step, from tablet in the row layout, marks where it starts. */
	/* Keep four in pairs and six in threes before there is room for the whole line. */
	@container step-list (min-width: 39rem) {
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-template-columns: repeat(min(2, var(--steps-count)), minmax(0, 1fr));
			row-gap: var(--so-space-2xl);
			border-block-start: 0;
		}
		:where(.steps--layout-default) .steps__step {
			position: relative;
			display: flex;
			flex-direction: column;
			gap: var(--so-space-md);
			padding-block: var(--so-space-lg) 0;
			padding-inline-end: var(--so-space-lg);
			border-block-end: 0;
			border-block-start: 1px solid var(--steps-strong);
		}
		:where(.steps--layout-default) .steps__step::before {
			content: '';
			position: absolute;
			inset-block-start: -5px;
			inset-inline-start: 0;
			width: 9px;
			height: 9px;
			background: var(--steps-mark);
		}
		:where(.steps--layout-default) .steps__body {
			padding-block-start: 0;
		}
	}
	@container step-list (min-width: 42rem) {
		:where(.steps--layout-default) .steps__list:where(:not(:has(> :nth-child(4):last-child))) {
			grid-template-columns: repeat(min(3, var(--steps-count)), minmax(0, 1fr));
		}
	}
	@container step-list (min-width: 54rem) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(4):last-child)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@container step-list (min-width: 67rem) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(5):last-child)) {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}
	@container step-list (min-width: 81rem) {
		:where(.steps--layout-default) .steps__list {
			grid-template-columns: repeat(var(--steps-count), minmax(0, 1fr));
		}
	}

	.steps__foot {
		display: flex;
	}

	@container step-list (min-width: 58rem) {
		:where(.steps--paired) .steps__inner {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-3xl)) * var(--steps-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		:where(.steps--paired) .steps__intro-column {
			display: block;
			grid-column: 1;
			min-inline-size: 0;
		}
		:where(.steps--paired.steps--sticky) .steps__intro-column {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.steps--paired) .steps__steps-column {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-2xl);
			grid-column: 2;
			min-inline-size: 0;
		}
	}
</style>
