<script>
	/**
	 * A ledger of stages. A stage stands under its own rule, beside the heading, or after a first step set on a
	 * plaque. A row shares tracks so the timing and account stay level when one title wraps. A screen reader gets
	 * the order from the list itself. In the kits a stage usually leads with when it happens, without a numeral.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'What happens after you get in touch',
		headingLevel = 'h2',
		lead = 'Start with a conversation. We agree the work and the fee with you before we prepare anything.',
		steps,
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_numbering = 'numbered',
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
	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const numbered = $derived(variant_numbering !== 'plain');
	const romans = ['I', 'II', 'III', 'IV', 'V', 'VI'];
	const numeral = (index) => variant_numbering === 'roman' ? romans[index] : String(index + 1).padStart(2, '0');
	const shown = (step) => has(step.title) || has(step.timing) || has(step.description);
	const rows = $derived((steps ?? []).filter(shown));
	const numbers = $derived(new Map(rows.map((step, index) => [step.id, numeral(index)])));
	const partial = $derived(rows.some((step) => !has(step.title)));
	const timed = $derived(rows.some((step) => has(step.timing)));
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const body = $derived(rows.length > 0 || has(note) || action);
	const empty = $derived(!hasIntro && !body && !so_editing);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', !empty && 'so-section', !empty && `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, `steps--numbering-${variant_numbering}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__rail', so_o?.headingRail]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if body}
			<div class={['steps__body', so_o?.body]}>
				{#if rows.length}
					<svelte:element this={numbered ? 'ol' : 'ul'} role="list" class={['steps__list', `steps__list--n${rows.length}`, timed && 'steps__list--timed', partial && 'steps__list--partial', so_o?.list]}>
						{#each steps as step (step.id)}
							{#if shown(step)}
								<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
									{#if numbered}<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true">{numbers.get(step.id)}</span>{/if}
									<div class="steps__words">
										{#if has(step.title)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
										{/if}
										{#if has(step.timing)}
											<p data-so-text={so_text?.('steps.timing', step.id)} class={['steps__timing', so_o?.stepTiming, so_oi?.[step.id]?.stepTiming]}>{@render prose(step.timing)}</p>
										{/if}
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
									</div>
								</li>
							{/if}
						{/each}
					</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['steps__note', so_o?.note]}>{note}</p>{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.steps {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.steps:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.steps) {
		--steps-rule: var(--so-color-border);
		--steps-mark: var(--so-color-brand);
		--steps-quiet: var(--so-color-muted);
	}
	:where(.steps--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.steps--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.steps--tone-muted) {
		--steps-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--steps-rule: color-mix(in srgb, currentColor 18%, transparent);
		--steps-mark: var(--so-color-accent);
		--steps-quiet: var(--so-color-on-inverse);
	}

	.steps__inner {
		--steps-heading-share: 5;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.steps__intro {
		max-width: 48rem;
	}
	.steps__eyebrow {
		color: var(--steps-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.steps__eyebrow) + .steps__heading {
		margin-block-start: var(--so-space-xs);
	}
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.steps__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.steps__body {
		container: stages / inline-size;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		justify-items: start;
		gap: var(--so-space-2xl);
		min-width: 0;
	}

	/* The ledger: an ink rule at its head, then ruled rows, each numeral in a column of its own. */
	.steps__list {
		--steps-first-share: 5;
		list-style: none;
		margin: 0;
		padding: 0;
		justify-self: stretch;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 1px solid currentColor;
	}
	.steps__step {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--steps-rule);
	}
	/* A constant measure keeps the list aligned, even at III. */
	.steps__marker {
		white-space: nowrap;
		min-width: 1.15em;
		color: var(--steps-mark);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h3-size) * 1.1);
		font-variant-numeric: lining-nums tabular-nums;
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.steps--numbering-roman) .steps__marker {
		min-width: 1.6em;
	}
	.steps__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* When it happens: under the title, in the small style, in the quiet ink (never the only place a fact is said). */
	.steps__timing {
		color: var(--steps-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* What qualifies the whole sequence (who decides, what is not promised): in the ink under a hairline, close under the list. */
	.steps__note {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.steps__text {
		margin-block-start: var(--so-space-xs);
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	.steps__lead:where(:first-child), .steps__text:where(:first-child) {
		margin-block-start: 0;
	}
	/* In a row: the stages stand side by side, each hung from an ink rule of its own, the numeral above its title. */
	@media (min-width: 48rem) {
		.steps__inner {
			gap: var(--so-space-2xl);
		}
		.steps__marker {
			font-size: calc(var(--so-text-h3-size) * 1.25);
		}
	}
	@container stages (min-width: 42rem) {
		:where(.steps--layout-default) .steps__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-grid-gutter);
			border-block-start: 0;
		}
		:where(.steps--layout-default) :is(.steps__list--n3, .steps__list--n5) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__list--n1 {
			grid-template-columns: minmax(0, 32rem);
		}
		:where(.steps--layout-default .steps__list--n1) + .steps__note {
			max-width: 32rem;
		}
		:where(.steps--layout-default) .steps__step {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			row-gap: var(--so-space-xs);
			padding-block: var(--so-space-lg) 0;
			border-block-start: 1px solid currentColor;
			border-block-end: 0;
		}
	}
	/* Four and five only spread out once the whole measure can take them. */
	@container stages (min-width: 58rem) {
		:where(.steps--layout-default) .steps__list--n6 {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__list--n4 {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@container stages (min-width: 72rem) {
		:where(.steps--layout-default) .steps__list--n5 {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}
	@media (min-width: 64rem) {
		/* Beside the heading: the heading in a rail at the start, the ruled ledger across the rest. */
		:where(.steps--layout-split) .steps__inner:where(:has(.steps__rail):has(.steps__body)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-split .steps__inner:has(.steps__body)) .steps__rail {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			align-self: start;
			grid-column: 1 / span var(--steps-heading-share);
			min-width: 0;
		}
		:where(.steps--layout-split .steps__inner:has(.steps__rail)) .steps__body {
			grid-column: calc(var(--steps-heading-share) + 1) / -1;
		}
	}
	/* Side by side, the stages of a row share their tracks (numeral, title, when it happens, sentence), so a title that
	   wraps to a second line moves its whole row's timings and sentences down with it, level across the row. */
	@container stages (min-width: 42rem) {
		:where(.steps--layout-default) .steps__step {
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:where(.steps--layout-default) .steps__words {
			display: contents;
		}
		:where(.steps--layout-default) .steps__marker {
			grid-row: 1;
		}
		:where(.steps--layout-default) .steps__title {
			grid-row: 2;
		}
		:where(.steps--layout-default) .steps__timing {
			grid-row: 3;
		}
		:where(.steps--layout-default) .steps__text {
			grid-row: 4;
		}
		/* No stage says when: no row is kept for it. */
		:where(.steps--layout-default .steps__list:not(.steps__list--timed)) .steps__step {
			grid-row: span 3;
		}
		:where(.steps--layout-default .steps__list:not(.steps__list--timed)) .steps__text {
			grid-row: 3;
		}
		/* Plain: no numeral row either. */
		:where(.steps--layout-default.steps--numbering-plain) .steps__step {
			grid-row: span 3;
		}
		:where(.steps--layout-default.steps--numbering-plain) .steps__title {
			grid-row: 1;
		}
		:where(.steps--layout-default.steps--numbering-plain) .steps__timing {
			grid-row: 2;
		}
		:where(.steps--layout-default.steps--numbering-plain) .steps__text {
			grid-row: 3;
		}
		:where(.steps--layout-default.steps--numbering-plain .steps__list:not(.steps__list--timed)) .steps__step {
			grid-row: span 2;
		}
		:where(.steps--layout-default.steps--numbering-plain .steps__list:not(.steps__list--timed)) .steps__text {
			grid-row: 2;
		}
	}
	/* If a title is left empty, keep the surviving words with their own numeral. */
	@container stages (min-width: 42rem) {
		:where(.steps--layout-default .steps__list--partial) .steps__step {
			grid-row: auto;
			grid-template-rows: auto;
		}
		:where(.steps--layout-default .steps__list--partial) .steps__words {
			display: grid;
		}
		:where(.steps--layout-default .steps__list--partial) :is(.steps__title, .steps__timing, .steps__text) {
			grid-row: auto;
		}
	}
	/* Plain: the rows without their numeral column, at every width and in either layout. */
	.steps__step:where(.steps--numbering-plain .steps__step) {
		grid-template-columns: minmax(0, 1fr);
	}

	/* Wide screens: the heading leads from the start edge and the paragraph answers it from the end, level with its first line. */
	@media (min-width: 64rem) {
		.steps__intro:where(:has(.steps__heading):has(.steps__lead):not(.steps--layout-split .steps__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
			max-width: none;
		}
		.steps__eyebrow:where(.steps__intro:has(.steps__heading):has(.steps__lead):not(.steps--layout-split .steps__intro) .steps__eyebrow) {
			grid-column: 1 / -1;
		}
		.steps__lead:where(.steps__intro:has(.steps__heading):not(.steps--layout-split .steps__intro) .steps__lead) {
			margin-block-start: 0.5em;
		}
	}

	/* The first step on a plaque: what the visitor does now stands on the deep panel, and the rest follows beside it, each
	   led by when it happens. A list without timing gives the whole row to the words. */
	.steps__list:where(.steps--layout-first .steps__list) {
		border-block-start: 0;
	}
	:where(.steps--layout-first) .steps__step {
		container: one-stage / inline-size;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.steps__timing:where(.steps--layout-first .steps__timing) {
		order: -1;
		color: var(--steps-mark);
	}
	.steps__step:where(.steps--layout-first .steps__step:first-child) {
		--steps-mark: var(--so-color-accent);
		padding: var(--so-space-plaque, var(--so-space-2xl));
		border-block-end: 0;
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		outline: var(--so-border-plaque, 0 solid transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	/* On a deep page the opening panel is its light counterpart. */
	:where(.steps--layout-first.steps--tone-inverse) .steps__step:where(:first-child) {
		--steps-mark: var(--so-color-inverse);
		background-color: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	.steps__title:where(.steps--layout-first .steps__step:first-child .steps__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	@container stages (min-width: 58rem) {
		.steps__list:where(.steps--layout-first .steps__list:has(> :nth-child(2))) {
			grid-template-columns: calc((100% - 2 * var(--so-grid-gutter)) * var(--steps-first-share) / 12) minmax(0, 1fr);
			column-gap: calc(2 * var(--so-grid-gutter));
		}
		.steps__step:where(.steps--layout-first .steps__list:has(> :nth-child(2)) .steps__step:first-child) {
			grid-row: 1 / span 6;
			align-self: start;
			align-content: center;
			min-height: 19rem;
		}
		.steps__step:where(.steps--layout-first .steps__step:not(:first-child)) {
			grid-column: 2;
		}
	}
	@container one-stage (min-width: 26rem) {
		.steps__words:where(.steps--layout-first .steps__step:not(:first-child) .steps__words) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		:is(.steps__title, .steps__text):where(.steps--layout-first .steps__step:not(:first-child) *) {
			grid-column: 2;
		}
		.steps__timing:where(.steps--layout-first .steps__step:not(:first-child) .steps__timing) {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		.steps__words:where(.steps--layout-first .steps__list:not(.steps__list--timed) .steps__step:not(:first-child) .steps__words) {
			grid-template-columns: 0 minmax(0, 1fr);
			column-gap: 0;
		}
	}
	@media print {
		.steps__rail {
			position: static;
		}
	}
</style>
