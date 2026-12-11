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
	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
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
		display: inline-block;
		width: 0.85em;
		height: 0.85em;
		margin-inline-end: 0.75em;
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
		border-block-start: 2px solid currentColor;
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

		/* Split: the heading takes two fifths and holds still under the header while the stages scroll past it; the
		   stages run down the rest, the button under the last. */
		:where(.steps--layout-split) .steps__inner {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: start;
			gap: 0 var(--so-space-3xl);
		}
		:where(.steps--layout-split) .steps__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		:where(.steps--layout-split) .steps__list {
			grid-column: 2;
		}
		:where(.steps--layout-split .steps__inner) :global(.steps__action) {
			grid-column: 2;
			margin-block-start: var(--so-space-xl);
		}
	}

	/* Split, at every width: a ruled index. A heavy rule opens it, a hairline parts each stage from the next, and each
	   stage is its count in the marker face beside its title, the description under the title. */
	:where(.steps--layout-split) .steps__list {
		gap: 0;
		border-block-start: 2px solid currentColor;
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
</style>
