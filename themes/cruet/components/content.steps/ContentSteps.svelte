<script>
	/**
	 * Process steps, Cruet's way: the section head, then numbered steps joined by one dotted line
	 * (across on a wide screen, down the page on a phone), each numeral set in the display face. The move: the dotted line that threads the numerals together.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'From first message to the last plate',
		heading = 'A real person at every step',
		headingLevel = 'h2',
		lead = 'Tell us about the day and we handle the rest, from the first menu draft to the washing up.',
		steps,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each step's title sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const visible = (step) => has(step.title) || has(step.timing) || has(step.description) || so_editing;
	const shown = $derived((steps ?? []).filter(visible));
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!hasIntro && !shown.length && !hasAction && !so_editing}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__head', so_o?.introColumn]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		<div hidden={!shown.length && !hasAction} class={['steps__body', so_o?.stepsBody]}>
			{#if shown.length}
				<ol class={['steps__list', so_o?.stepsList]}>
					{#each steps ?? [] as step (step.id)}
						{#if visible(step)}
							<li class="steps__step">
								<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true">
									<span class="steps__numeral">{shown.indexOf(step) + 1}</span>
								</span>
								<span class="steps__rail" aria-hidden="true"></span>
								{#if has(step.title) || so_editing}
									<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
								{/if}
								{#if has(step.timing) || has(step.description)}
									<div class="steps__details">
										{#if has(step.timing)}
											<p data-so-text={so_text?.('steps.timing', step.id)} class={['steps__timing', so_o?.timing, so_oi?.[step.id]?.timing]}>{@render prose(step.timing)}</p>
										{/if}
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
			{/if}
			<!-- A follow-on action, outlined: a page's one filled action is its masthead's or its closing band's. -->
			{#if has(actionLabel) && has(actionLink)}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</div>
</section>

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

	.steps {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* Heading beside steps: how many of eleven parts the head takes, the steps the rest. */
	.steps__inner {
		--steps-heading-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
	}

	/* The section head: eyebrow, heading and lead. */
	.steps__head {
		min-inline-size: 0;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.steps__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.steps__heading {
		margin: 0;
		max-inline-size: 22em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.steps__lead {
		margin: 0;
		margin-block-start: var(--so-space-xs);
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.steps--tone-inverse) .steps__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	.steps__body:where(:not([hidden])) {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-inline-size: 0;
		gap: var(--so-space-2xl);
		justify-items: start;
	}

	/* A phone: the numerals run down the page, a dotted line dropping from each to the next. */
	.steps__list {
		display: grid;
		inline-size: 100%;
		--steps-ink: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.steps--tone-inverse) .steps__list {
		--steps-ink: var(--so-color-accent);
	}
	.steps__step {
		display: grid;
		grid-template-columns: minmax(2.75rem, max-content) minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		column-gap: var(--so-space-md);
		align-items: start;
		break-inside: avoid;
	}
	.steps__marker {
		grid-column: 1;
		grid-row: 1;
		display: inline-flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		color: var(--steps-ink);
	}
	.steps__numeral {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.steps__rail {
		grid-column: 1;
		grid-row: 2;
		align-self: stretch;
		justify-self: start;
		margin-block: var(--so-space-xs);
		min-block-size: var(--so-space-md);
		margin-inline-start: var(--so-space-sm);
		border-inline-start: 1px dotted color-mix(in srgb, currentColor 55%, transparent);
	}
	:where(.steps__step:last-child) .steps__rail {
		display: none;
	}
	.steps__title {
		grid-column: 2;
		grid-row: 1;
		align-self: center;
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.steps__details {
		grid-column: 2;
		grid-row: 2;
		padding-block: var(--so-space-xs) var(--so-space-xl);
	}
	:where(.steps__step:not(:has(.steps__title))) .steps__details {
		grid-row: 1 / -1;
	}
	:where(.steps__step:last-child) .steps__details {
		padding-block-end: 0;
	}
	.steps__timing {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-variant-numeric: lining-nums tabular-nums;
	}
	.steps__text {
		margin: 0;
		max-inline-size: 32em;
		color: var(--so-color-muted);
	}
	:where(.steps__timing) + .steps__text {
		margin-block-start: var(--so-space-xs);
	}
	:where(.steps--tone-inverse) .steps__text {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* Count the steps that have words. No line trails off the edge of a row, even at the six-step limit. */
	@container (min-width: 38rem) {
		:where(.steps--layout-default) .steps__list {
			--steps-columns: 2;
			grid-template-columns: repeat(var(--steps-columns), minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-space-xl);
		}
		:where(.steps--layout-default) .steps__list:where(:has(> :only-child)) {
			--steps-columns: 1;
		}
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(3):last-child, > :nth-child(5):last-child)) {
			--steps-columns: 3;
		}
		:where(.steps--layout-default) .steps__step {
			grid-template-columns: auto minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			column-gap: 0;
		}
		:where(.steps--layout-default) .steps__marker {
			align-self: center;
		}
		:where(.steps--layout-default) .steps__rail {
			grid-column: 2;
			grid-row: 1;
			align-self: center;
			justify-self: stretch;
			min-block-size: 0;
			margin-block: 0;
			margin-inline: var(--so-space-sm) 0;
			border-inline-start: 0;
			border-block-start: 1px dotted color-mix(in srgb, currentColor 55%, transparent);
		}
		:where(.steps--layout-default) .steps__title {
			grid-column: 1 / -1;
			grid-row: 2;
			align-self: start;
			margin-block-start: var(--so-space-md);
		}
		:where(.steps--layout-default) .steps__details {
			grid-column: 1 / -1;
			grid-row: 3;
			padding-block: var(--so-space-xs) 0;
		}
		:where(.steps--layout-default .steps__step:not(:has(.steps__title))) .steps__details {
			grid-row: 2 / -1;
			padding-block-start: var(--so-space-md);
		}
	}
	@container (38rem <= width < 47rem) {
		:where(.steps--layout-default .steps__list:has(> :nth-child(4):last-child, > :nth-child(6):last-child) > :nth-child(even)) .steps__rail {
			display: none;
		}
	}
	@container (47rem <= width < 57rem) {
		:where(.steps--layout-default .steps__list:has(> :nth-child(4):last-child) > :nth-child(2)) .steps__rail {
			display: none;
		}
	}
	@container (min-width: 47rem) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(6))) {
			--steps-columns: 3;
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(6)) > :nth-child(3)) .steps__rail {
			display: none;
		}
	}
	@container (38rem <= width < 69rem) {
		:where(.steps--layout-default .steps__list:has(> :nth-child(5):last-child) > :nth-child(3)) .steps__rail {
			display: none;
		}
	}
	@container (min-width: 57rem) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(4):last-child)) {
			--steps-columns: 4;
		}
	}
	@container (min-width: 69rem) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(5):last-child)) {
			--steps-columns: 5;
		}
	}

	/* A split needs both halves and room beside the steps. */
	@media (min-width: 900px) {
		:where(.steps--layout-split) .steps__inner:where(:has(> :nth-child(2):not([hidden]))) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--steps-heading-split) / 11) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}
	:where(.steps--layout-timeline) .steps__body {
		max-inline-size: var(--so-container-reading);
	}
</style>
