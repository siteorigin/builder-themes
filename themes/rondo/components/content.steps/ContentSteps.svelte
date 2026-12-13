<script>
	/**
	 * Process steps, drawn as the stair they are: one unbroken line that runs along each step and drops to the next, the
	 * title and description standing under its tread, with a picture there when a step has one. Up to five in a flight.
	 * On a phone the steps hang from one rail, with pictures alternating across the page.
	 * The split layout is a ruled index instead: a heavy rule opens it and hairlines part the stages, each a count beside
	 * its title with the description under it (no icon or picture); from desktop the heading holds its column while the
	 * stages scroll past it, and the button follows the last stage.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'What happens after you get in touch',
		headingLevel = 'h2',
		lead = 'From the first call to the day you publish. We agree a fee before each stage starts.',
		steps = [],
		markerStyle = 'auto',
		so_editing = false,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_opening = 'split',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const pictures = $derived(variant_layout !== 'split' && markerStyle === 'auto');
	const filled = (step) => has(step.title) || has(step.description) || has(step.timing) || (pictures && has(step.image));
	const rows = $derived(steps.filter((step) => filled(step) || so_editing === true));
	const flight = $derived(rows.length <= 5 ? rows.length : rows.length === 6 ? 3 : 4);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--opening-${variant_opening}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!hasIntro && !rows.length && !(has(actionLabel) && has(actionLink)) && so_editing !== true}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__intro', so_o?.intro, variant_layout === 'split' && so_o?.rail]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<ol data-flight={flight} class={['steps__list', so_o?.list]}>
				{#each steps as step (step.id)}
					{@const index = rows.indexOf(step)}
					{@const pictured = pictures && has(step.image)}
					{@const icon = pictures && has(step.icon)}
					<li hidden={index < 0} data-place={index % flight} class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
						{#if pictured}
							<div class="steps__track">
								<SoImage image={step.image} sizes="(min-width: 1024px) 32vw, 50vw" fallbackAlt="" class={['steps__picture', so_o?.stepImage, so_oi?.[step.id]?.stepImage]} />
							</div>
						{:else if variant_layout === 'split' || markerStyle !== 'none'}
							<div aria-hidden="true" class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>
								{#if icon}
									<SoIcon name={step.icon} class="steps__icon" />
								{:else}
									<span class="steps__number">{String(index + 1).padStart(2, '0')}</span>
								{/if}
							</div>
						{/if}
						<div class="steps__body">
							{#if has(step.title) || has(step.timing)}
								<div class="steps__label">
									{#if has(step.timing)}
										<p data-so-text={so_text?.('steps.timing', step.id)} class={['steps__timing', so_o?.timing, so_oi?.[step.id]?.timing]}>{@render prose(step.timing)}</p>
									{/if}
									{#if has(step.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
									{/if}
								</div>
							{/if}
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
		--steps-split: 6;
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
		max-width: var(--so-container-reading);
	}
	.steps__eyebrow {
		display: inline-flex;
		align-items: start;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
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
		max-width: 38.75rem;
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
	}

	/* The stair: each step is a tread (a rule over its content), joined to the one before by a riser. */
	.steps__list {
		--steps-rise-scale: 100;
		--steps-rise: calc(var(--so-space-xl) * var(--steps-rise-scale) / 100);
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.steps__step {
		--steps-line: calc(var(--so-space-rule, 2px) + 1px);
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-md) var(--so-space-xl);
		padding-inline-start: var(--so-space-md);
		border-block-start: var(--steps-line) solid currentColor;
	}
	/* On a phone the steps hang from one rail at the start edge, each on a short tread. */
	.steps__step:where(.steps--layout-default *)::before {
		content: '';
		position: absolute;
		inset-block: calc(-1 * var(--steps-line)) 0;
		inset-inline-start: 0;
		border-inline-start: var(--steps-line) solid currentColor;
	}
	.steps__step:where(.steps--layout-default *):where(:nth-last-child(1 of :not([hidden])))::before {
		display: none;
	}
	@media (max-width: 767.98px) {
		.steps__step:where(.steps--layout-default *) {
			border-block-start-color: transparent;
			padding-inline-start: var(--so-space-lg);
		}
		.steps__step:where(.steps--layout-default *)::after {
			content: '';
			position: absolute;
			inset-block-start: calc(-1 * var(--steps-line));
			inset-inline-start: 0;
			inline-size: var(--so-space-2xl);
			border-block-start: var(--steps-line) solid currentColor;
		}
		.steps__step:where(.steps--layout-default *):where(:nth-last-child(1 of :not([hidden]))) {
			padding-block-end: 0;
		}
	}
	.steps__track {
		overflow: clip;
		align-self: start;
		width: 100%;
	}
	.steps__marker {
		display: flex;
		align-items: center;
		min-height: 1.2em;
		font-size: calc(var(--so-text-body-size) * 1.55);
		color: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__marker {
		color: var(--so-color-accent);
	}
	:where(.steps__track) :global(.steps__picture) {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: 0;
	}
	.steps__body {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		min-width: 0;
	}
	.steps__timing,
	.steps__number {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.steps__timing:where(:not(:only-child)) {
		margin-block-end: var(--so-space-xs);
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
	/* From a tablet the flight runs across the page, two treads to a flight there and up to five from desktop: each step
	   starts where the one before it ends, a rise lower, and its riser climbs back up to that tread. */
	@media (min-width: 768px) {
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: var(--so-space-xl);
		}
		:where(.steps--layout-default) .steps__step {
			margin-block-start: calc(var(--steps-at, 0) * var(--steps-rise));
			padding-block-end: 0;
			padding-inline: 0 var(--so-space-xl);
		}
		.steps__step:where(.steps--layout-default *)::before {
			display: none;
			inset-block: auto 100%;
			block-size: calc(var(--steps-rise) + var(--steps-line));
		}
	}
	@media (min-width: 768px) {
		:where(.steps--layout-default) .steps__inner {
			container: process / inline-size;
		}
		:where(.steps__list[data-flight='1']) .steps__track {
			max-width: 20rem;
		}
	}
	/* Count only filled steps. On a tablet each new pair starts at the top of its own flight. */
	@container process (width < 54rem) {
		.steps__step:where(:nth-child(even of :not([hidden]))) {
			--steps-at: 1;
			padding-inline-start: var(--so-space-md);
		}
		.steps__step:where(:nth-child(even of :not([hidden])))::before {
			display: block;
		}
	}
	@container process (min-width: 54rem) {
		.steps__list {
			--steps-rise: calc(var(--so-space-2xl) * var(--steps-rise-scale) / 100);
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.steps__list:where([data-flight='2']) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.steps__list:where([data-flight='4']) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.steps__list:where([data-flight='5']) {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
		.steps__step:where([data-place='1']) {
			--steps-at: 1;
		}
		.steps__step:where([data-place='2']) {
			--steps-at: 2;
		}
		.steps__step:where([data-place='3']) {
			--steps-at: 3;
		}
		.steps__step:where([data-place='4']) {
			--steps-at: 4;
		}
		.steps__step:where(:not([data-place='0'])) {
			padding-inline-start: var(--so-space-md);
		}
		.steps__step:where(:not([data-place='0']))::before {
			display: block;
		}
	}
	/* One stage is a single tread with room for its picture beside the words. */
	@container process (min-width: 34rem) {
		.steps__list:where([data-flight='1']) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.steps__list[data-flight='1']) .steps__step {
			flex-direction: row;
			gap: var(--so-space-lg);
			padding-inline-end: 0;
		}
		:where(.steps__list[data-flight='1']) .steps__track {
			width: 34%;
			flex-shrink: 0;
		}
	}
	@container process (54rem <= width < 66rem) {
		:where(.steps__list[data-flight='5']) .steps__step {
			padding-inline: var(--so-space-xs);
		}
	}

	@media (min-width: 1024px) {
		.steps__lead {
			margin-block-start: var(--so-space-md);
		}
		/* Split: the heading rail takes the columns before the half-way line, kept clear of it, and holds still
		   under the header while the stages scroll past; the stages run down from the half-way column Rondo's stepped
		   openings share, the button under the last. */
		:where(.steps--layout-split) .steps__inner {
			--steps-rail-tracks: max(2, var(--so-grid-columns));
			--steps-rail-line: calc(round(max(1, min(var(--steps-rail-tracks) - 1, var(--steps-rail-tracks) * var(--steps-split) / 12)), 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--steps-rail-tracks), minmax(0, 1fr));
			align-items: start;
			gap: 0 min(var(--so-grid-gutter), 85% / var(--steps-rail-tracks));
		}
		:where(.steps--layout-split) .steps__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			grid-column: 1 / var(--steps-rail-line);
			grid-row: 1 / span 2;
			padding-inline-end: var(--so-space-2xl);
		}
		:where(.steps--layout-split) .steps__list {
			grid-column: var(--steps-rail-line) / -1;
		}
		:where(.steps--layout-split .steps__inner) :global(.steps__action) {
			grid-column: var(--steps-rail-line) / -1;
			margin-block-start: var(--so-space-xl);
		}
		.steps__list:where(:first-child),
		:where(.steps__inner:not(:has(.steps__intro))) :global(.steps__action) {
			grid-column: 1 / -1;
		}
	}

	/* Split, at every width: a ruled index. A heavy rule opens it, a hairline parts each stage from the next, and each
	   stage is its count in the label face beside its title, the description under the title. */
	:where(.steps--layout-split) .steps__list {
		gap: 0;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.steps--layout-split) .steps__step {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-start: 0;
	}
	:where(.steps--layout-split) .steps__step:where(:not(:nth-last-child(1 of :not([hidden])))) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	:where(.steps--layout-split) .steps__marker {
		width: auto;
		min-height: 0;
	}
	.steps__step:where([hidden]),
	.steps:where([hidden]),
	.steps__body:where(:empty) {
		display: none;
	}
	@media print {
		:where(.steps--layout-split) .steps__intro {
			position: static;
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. Split sets the heading up to the step line and the standfirst beside it, level with the heading's
	   last line; inset starts the whole opening on the step line, the content beneath back at the start edge. */
	@media (min-width: 768px) {
		.steps__intro:where(.steps:not(.steps--layout-split) *) {
			--steps-tracks: max(2, var(--so-grid-columns));
			--steps-step: calc(round(down, var(--steps-tracks) / 3, 1) + 1);
			--steps-half: calc(round(down, var(--steps-tracks) / 2, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--steps-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--steps-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.steps__eyebrow:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *),
		.steps__heading:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.steps__lead:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: var(--steps-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
		/* Without a heading the standfirst stays under its eyebrow at the start edge, unless the whole opening is inset. */
		.steps__lead:where(.steps:not(.steps--opening-inset) .steps__intro:where(.steps:not(.steps--layout-split) *):not(:has(> .steps__heading)) > *) {
			grid-column: 1 / -1;
		}
		/* Split, from a tablet: the eyebrow and heading up to the half-way line, kept clear of it, and the standfirst
		   beside them from that line, level with the heading's first line, however long either runs. With no heading,
		   or no standfirst, the opening keeps its stepped shape. */
		.steps__eyebrow:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-row: 1;
			grid-column: 1 / var(--steps-half);
		}
		.steps__heading:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-row: 2;
			grid-column: 1 / var(--steps-half);
			align-self: start;
			padding-inline-end: var(--so-space-xl);
		}
		.steps__lead:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-row: 2;
			grid-column: var(--steps-half) / -1;
			align-self: start;
			margin-block-start: 0;
			padding-block-start: var(--so-space-xs);
		}
		/* With no eyebrow the pair takes the first row. */
		.steps__heading:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead):not(:has(> .steps__eyebrow)) > *),
		.steps__lead:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead):not(:has(> .steps__eyebrow)) > *) {
			grid-row: 1;
		}
		:where(.steps--opening-inset) .steps__intro:where(.steps:not(.steps--layout-split) *) > * {
			grid-column: var(--steps-step) / -1;
		}
	}
	@media (min-width: 1024px) {
		.steps__intro:where(.steps:not(.steps--layout-split) *) {
			--steps-step: calc(round(down, var(--steps-tracks) / 2, 1) + 1);
		}
		.steps__heading:where(.steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: 1 / min(calc(var(--steps-step) + 2), calc(var(--steps-tracks) + 1));
		}
		.steps__heading:where(.steps--opening-inset .steps__intro:where(.steps:not(.steps--layout-split) *) > *) {
			grid-column: var(--steps-step) / -1;
		}
		.steps__heading:where(.steps--opening-split .steps__intro:where(.steps:not(.steps--layout-split) *):has(> .steps__heading + .steps__lead) > *) {
			grid-column: 1 / var(--steps-half);
		}
	}

	/*
	 * A pictured step on a phone: half the width is the picture and its title stands at the picture's foot, the sides
	 * changing from step to step, the words across both beneath. Four pictures are seen in two screens.
	 */
	@media (max-width: 767.98px) {
		.steps__step:where(.steps--layout-default *):where(:has(:global(.steps__picture))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-md);
			row-gap: 0;
			padding-block-end: var(--so-space-lg);
			padding-inline-start: var(--so-space-md);
		}
		.steps__step:where(.steps--layout-default *):where(:has(:global(.steps__picture))):where(:nth-last-child(1 of :not([hidden]))) {
			padding-block-end: 0;
		}
		:where(.steps--layout-default .steps__step:has(:global(.steps__picture))) .steps__body {
			display: contents;
		}
		.steps__track:where(.steps--layout-default .steps__step:has(:global(.steps__picture)):nth-child(even of :not([hidden])) *) {
			order: 1;
		}
		:where(.steps__step:has(:global(.steps__picture))) .steps__label {
			align-self: end;
		}
		.steps__title:where(.steps--layout-default .steps__step:has(:global(.steps__picture)) *) {
			font-size: calc(var(--so-text-h2-size) * 0.82);
			line-height: 1.04;
			text-wrap: balance;
			overflow-wrap: anywhere;
		}
		.steps__text:where(.steps--layout-default .steps__step:has(:global(.steps__picture)) *) {
			grid-column: 1 / -1;
			order: 2;
			margin-block-start: var(--so-space-md);
		}
	}
</style>
