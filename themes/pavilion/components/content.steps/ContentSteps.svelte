<script>
	/**
	 * Participation steps: the strong move is one hairline that runs through numbered markers (across them on desktop,
	 * down their side on a phone), so the order reads at a glance. A marker shows the step's number, or its icon when
	 * Markers is set to Icons. The "split" layout puts the heading in a rail beside a vertical list. The "words" layout is
	 * for moments nobody counts: no markers and no rule, each title as large as the section's heading with its sentence
	 * beside it. The "drawn" layout gives each step a drawing (its Drawing), all standing on one line of ground that runs
	 * to both edges of the page.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How to take part',
		heading = 'Getting started takes four steps',
		headingLevel = 'h2',
		lead = 'There is nothing to prepare. We tell you what to bring and who will meet you.',
		steps,
		markers = 'number',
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
		so_editing,
		class: className = ''
	} = $props();

	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || has(steps) || has(actionLabel) || !!so_editing);
	/**
	 * Four steps across at most on desktop: four or fewer share one row, and more wrap in rows of four, or of three
	 * where that leaves fuller rows (five, six, nine).
	 */
	const across = $derived.by(() => {
		const n = steps?.length ?? 0;
		if (n <= 4) return 'row';
		return n === 5 || n % 3 === 0 ? 'threes' : 'fours';
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet scene(drawing)}
	<svg class="steps__drawing" viewBox="0 0 320 200" fill="none" aria-hidden="true">
		{#if drawing === 'letter'}
			<path class="steps__card" d="M74 22h172v110H74z" />
			<path class="steps__pen" d="M98 50h92M98 72h124M98 94h70" />
			<path class="steps__fill" d="M52 92l108 62 108-62v108H52z" />
			<path class="steps__pen" d="M52 200l84-60M268 200l-84-60" />
		{:else if drawing === 'talk'}
			<path class="steps__fill" d="M34 44q0-10 10-10h14q10 0 10 10v84h42q10 0 10 10v16H34z" />
			<path class="steps__pen" d="M42 154v46M112 154v46" />
			<path class="steps__tint" d="M286 44q0-10-10-10h-14q-10 0-10 10v84h-42q-10 0-10 10v16h86z" />
			<path class="steps__pen" d="M278 154v46M208 154v46" />
			<path class="steps__pen" d="M136 126h48M160 126v74M146 200h28" />
			<path class="steps__card" d="M147 100h22v12q0 14-11 14t-11-14z" />
			<path class="steps__pen" d="M154 88q-6-8 0-16M165 88q-6-8 0-16" />
		{:else if drawing === 'plan'}
			<path class="steps__fill" d="M70 24h156v176H70z" />
			<path class="steps__card" d="M84 42h128v158H84z" />
			<path class="steps__solid" d="M122 14h52v24h-52z" />
			<path class="steps__pen" d="M98 74l8 8 14-18M98 112l8 8 14-18M134 76h60M134 114h44M134 152h54" />
			<path class="steps__pen" d="M98 142h20v20H98z" />
			<path class="steps__tint" d="M262 60l20 6-34 112-16 22-4-28z" />
		{:else if drawing === 'lesson'}
			<path class="steps__tint" d="M52 178h216v22H52z" />
			<path class="steps__fill" d="M66 154h190v24H66z" />
			<path class="steps__card" d="M160 52q-46-26-104-8v102q58-18 104 8z" />
			<path class="steps__card" d="M160 52q46-26 104-8v102q-58-18-104 8z" />
			<path class="steps__pen" d="M78 70q30-8 60 2M78 92q30-8 60 2M78 114q22-6 40-2" />
			<path class="steps__mark" d="M184 92l18 22 40-54" />
		{:else if drawing === 'days'}
			<path class="steps__fill" d="M40 44h112v156H40z" />
			<path class="steps__solid" d="M40 44h112v34H40z" />
			<path class="steps__pen" d="M70 30v26M122 30v26" />
			<path class="steps__card" d="M170 44h112v156H170z" />
			<path class="steps__solid" d="M170 44h112v34H170z" />
			<path class="steps__pen" d="M200 30v26M252 30v26M204 138h44" />
			<path class="steps__pen steps__pen--fill" d="M68 138l20 22 36-46" />
		{:else if drawing === 'ticket'}
			<path class="steps__solid" d="M62 36q0-10 10-10h176q10 0 10 10v142H62z" />
			<path class="steps__card" d="M76 40h168v124H76z" />
			<path class="steps__fill" d="M94 66h132v24a12 12 0 0 0 0 24v24H94v-24a12 12 0 0 0 0-24z" />
			<path class="steps__pen steps__pen--fill" d="M190 72v8M190 88v8M190 106v8M190 122v8M112 92h56M112 112h36" />
			<path class="steps__tint" d="M36 178h248l-12 22H48z" />
		{:else if drawing === 'desk'}
			<path class="steps__fill" d="M34 118h252v82H34z" />
			<path class="steps__tint" d="M22 102h276v18H22z" />
			<path class="steps__solid" d="M92 102a26 26 0 0 1 52 0z" />
			<path class="steps__pen" d="M118 76v-10M108 64h20" />
			<path class="steps__card" d="M186 20h76v60h-76z" />
			<path class="steps__pen" d="M224 80v22M204 50l14 14 26-28" />
			<path class="steps__pen steps__pen--fill" d="M62 144h196v34H62z" />
		{:else if drawing === 'cans'}
			<path class="steps__pen steps__pen--thick" d="M92 94q50-74 88 2" />
			<path class="steps__fill" d="M82 92h106l10 108H72z" />
			<path class="steps__fill" d="M78 152L26 88l12-10 44 42z" />
			<path class="steps__solid" d="M14 88l28-22 6 8-28 22z" />
			<path class="steps__pen steps__pen--thick" d="M234 140q24-38 48 0" />
			<path class="steps__tint" d="M226 138h62l6 62h-74z" />
			<path class="steps__tint" d="M224 174l-22-34 8-6 18 22z" />
		{:else if drawing === 'door'}
			<path class="steps__solid" d="M92 14h136v186H92z" />
			<path class="steps__card" d="M106 28h108v172H106z" />
			<path class="steps__fill" d="M214 28l58 18v154h-58z" />
			<path class="steps__pen steps__pen--fill" d="M260 124v14" />
			<path class="steps__pen" d="M124 200q36-30 72 0" />
			<path class="steps__tint" d="M40 160h34l-5 40H45zM57 160q-30-20-22-48 22 12 22 48 0-40 24-52 6 30-24 52z" />
		{:else if drawing === 'tea'}
			<path class="steps__pen steps__pen--thick" d="M62 108q-38 4-30 34 8 24 38 22" />
			<path class="steps__fill" d="M62 96h106q10 0 10 12v46q0 46-40 46H92q-40 0-40-46v-46q0-12 10-12z" />
			<path class="steps__fill" d="M176 132q24-4 28-38l18 4q-6 60-46 66z" />
			<path class="steps__solid" d="M74 96q0-20 41-20t41 20z" />
			<path class="steps__solid" d="M106 64h18v14h-18z" />
			<path class="steps__pen steps__pen--thick" d="M282 156q22 0 18 18-4 12-22 10" />
			<path class="steps__tint" d="M226 146h58v26q0 28-29 28t-29-28z" />
			<path class="steps__pen" d="M246 132q-8-10 0-20M264 132q-8-10 0-20" />
		{/if}
	</svg>
{/snippet}

{#if shown}
<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		<div class={['steps__head', so_o?.headingRail]}>
			{#if hasIntro}
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
		</div>
		<div class={['steps__body', so_o?.stepsBody]}>
			{#if has(steps)}
				<ol class={['steps__list', `steps__list--${across}`]}>
					{#each steps as step, index (step.id)}
						<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
							{#if variant_layout === 'drawn'}<div class="steps__scene">{@render scene(step.drawing ?? 'letter')}</div>{/if}
							{#if variant_layout !== 'words'}<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true">
								{#if markers === 'icon' && has(step.icon)}<SoIcon name={step.icon} />{:else}{index + 1}{/if}
							</span>{/if}
							<div class={['steps__content', so_o?.stepCopy, so_oi?.[step.id]?.stepCopy]}>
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
	</div>
</section>
{/if}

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

	:where(.steps) {
		--steps-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.steps {
		align-content: center;
		--steps-marker: 2.5rem;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.steps--tone-inverse) {
		--steps-rule: color-mix(in srgb, currentColor 28%, transparent);
	}
	/*
	 * The Container's two values: how many of eleven columns the heading takes beside the steps (Heading beside steps),
	 * and how much of its full climb the staircase makes, in percent (Steps in a row, four or fewer).
	 */
	.steps__inner {
		--steps-heading-share: 4;
		--steps-step-rise: 100;
		display: grid;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44em;
	}
	.steps__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
	}
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.steps__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.steps--tone-inverse) .steps__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}
	.steps__body {
		display: grid;
		gap: var(--so-space-xl);
		justify-items: start;
		min-width: 0;
	}

	/* One rule through the markers: down their side on a phone and tablet, across them on desktop. */
	.steps__list {
		--steps-gap: var(--so-space-lg);
		display: grid;
		gap: var(--steps-gap);
		width: 100%;
	}
	/*
	 * Each step draws the rule from its own marker to the foot of its box and over the gap, and the next one from the top
	 * of its box to its marker, so together they are one line whatever padding the steps have.
	 */
	.steps__step:where(:not(:last-child))::before {
		content: '';
		position: absolute;
		grid-area: 1 / 1 / auto / 2;
		inset-block: var(--steps-marker) calc(-1 * var(--steps-gap));
		inset-inline-start: calc(var(--steps-marker) / 2);
		border-inline-start: 1px solid var(--steps-rule);
	}
	.steps__step:where(:not(:first-child))::after {
		content: '';
		position: absolute;
		grid-area: auto / 1 / 1 / 2;
		inset-block: 0;
		inset-inline-start: calc(var(--steps-marker) / 2);
		border-inline-start: 1px solid var(--steps-rule);
	}
	.steps__step {
		position: relative;
		display: grid;
		grid-template-columns: var(--steps-marker) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
	}
	.steps__marker {
		display: grid;
		place-items: center;
		width: var(--steps-marker);
		height: var(--steps-marker);
		border-radius: var(--so-radius-md);
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.steps__content {
		display: grid;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-xs);
		min-width: 0;
		max-width: 32em;
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.steps__text {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: inherit;
	}
	:where(.steps--tone-default, .steps--tone-muted) .steps__text {
		color: var(--so-color-muted);
	}

	@media (min-width: 768px) {
		.steps__list {
			--steps-gap: var(--so-space-xl);
		}
	}

	/* Default layout, desktop: the steps side by side under the rule, which runs behind the markers. */
	@media (min-width: 1024px) {
		.steps__inner {
			gap: var(--so-space-2xl);
		}
		:where(.steps--layout-default) .steps__list {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			--steps-gap: var(--so-space-lg);
		}
		/* More than four: rows of four (or three), each its own run of the rule, with room between the rows. */
		:where(.steps--layout-default) .steps__list:where(.steps__list--fours, .steps__list--threes) {
			grid-auto-flow: row;
			row-gap: var(--so-space-2xl);
		}
		:where(.steps--layout-default) .steps__list:where(.steps__list--fours) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__list:where(.steps__list--threes) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__step:where(:not(:last-child))::before {
			inset-block: calc(var(--steps-marker) / 2) auto;
			inset-inline: var(--steps-marker) calc(-1 * var(--steps-gap));
			border-inline-start: 0;
			border-block-start: 1px solid var(--steps-rule);
		}
		/* The rule ends at the last marker of each row rather than running off its end. */
		:where(.steps--layout-default .steps__list--fours) .steps__step:where(:nth-child(4n))::before,
		:where(.steps--layout-default .steps__list--threes) .steps__step:where(:nth-child(3n))::before {
			content: none;
		}
		:where(.steps--layout-default) .steps__step {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-md);
			/* The steps share the tallest one's height: their markers and titles stay on one line across. */
			align-content: start;
		}
		:where(.steps--layout-default) .steps__content {
			padding-block-start: 0;
		}

		/* Split: the heading in a rail, the steps as one vertical rule beside it. */
		:where(.steps--layout-split) .steps__inner {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--steps-heading-share) / 11) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__head {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}

	/* Titles at the title size and text at reading size: the steps are the section's content, not its caption. */
	.steps__title {
		font-size: var(--so-text-h3-size);
	}
	.steps__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/*
	 * Default, desktop: one joined board, a cell for each step, its number large at the head of the cell.
	 */
	@media (min-width: 1024px) {
		:where(.steps--layout-default) .steps__list {
			--steps-gap: 1px;
			gap: 1px;
			overflow: hidden;
			border: 1px solid var(--so-color-border);
			border-radius: var(--so-radius-board, var(--so-radius-lg));
			background: var(--so-color-border);
		}
		:where(.steps--layout-default) .steps__list:where(.steps__list--fours, .steps__list--threes) {
			row-gap: 1px;
		}
		:where(.steps--layout-default) .steps__step {
			padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-xl);
			row-gap: var(--so-space-lg);
			background: var(--so-color-surface);
			color: var(--so-color-text);
		}
		:where(.steps--layout-default) .steps__step:where(:not(:last-child))::before,
		:where(.steps--layout-default) .steps__step:where(:not(:first-child))::after {
			content: none;
		}
		:where(.steps--layout-default) .steps__marker {
			place-items: center start;
			width: auto;
			background: none;
			color: var(--so-color-brand);
			font-family: var(--so-text-date-family, var(--so-text-stat-family));
			font-size: var(--so-text-date-size, var(--so-text-stat-size));
			font-weight: var(--so-text-date-weight, var(--so-text-stat-weight));
			letter-spacing: var(--so-text-date-tracking, var(--so-text-stat-tracking));
		}
		:where(.steps--layout-default.steps--tone-inverse) .steps__list {
			border-color: transparent;
			background: color-mix(in srgb, var(--so-color-on-inverse) 24%, var(--so-color-inverse));
		}
		:where(.steps--layout-default.steps--tone-inverse) .steps__step {
			background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
			color: var(--so-color-on-inverse);
		}
		:where(.steps--layout-default.steps--tone-inverse) .steps__marker {
			color: var(--so-color-accent);
		}
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.steps:where(.steps--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.steps__intro:where(.steps--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.steps__eyebrow:where(.steps--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.steps__heading:where(.steps--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.steps__lead:where(.steps--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.steps--tone-opening) :global(:is(.steps__action)) {
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	@media (min-width: 768px) {
		.steps:where(.steps--tone-opening) {
			padding-block-start: var(--so-space-2xl);
		}
	}
	.steps__text:where(.steps--tone-opening.steps--layout-split *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.steps:where(.steps--tone-opening) {
		--steps-rule: color-mix(in srgb, currentColor 32%, transparent);
	}
	.steps__marker:where(.steps--tone-opening.steps--layout-split *) {
		background: var(--so-color-board-action, var(--so-color-brand));
		color: var(--so-color-on-board-action, var(--so-color-on-brand));
	}
	@media (max-width: 1023.98px) {
		.steps__text:where(.steps--tone-opening *) {
			color: var(--so-color-on-opening-muted, var(--so-color-muted));
		}
		.steps__marker:where(.steps--tone-opening *) {
			background: var(--so-color-board-action, var(--so-color-brand));
			color: var(--so-color-on-board-action, var(--so-color-on-brand));
		}
	}

	/*
	 * The steps climb: joined columns on one floor, each a step taller than the one before and a tone nearer the brand,
	 * the last one solid. Only for the steps that share one row; longer lists wrap as level cells.
	 */
	@media (min-width: 1024px) {
		.steps__list:where(.steps--layout-default .steps__list--row) {
			align-items: stretch;
			gap: 0;
			/* The first step starts low: the list rises towards the heading by as much. */
			margin-block-start: calc(-1 * var(--so-space-xl) * var(--steps-step-rise) / 100);
			overflow: visible;
			border: 0;
			border-radius: 0;
			background: none;
		}
		.steps__step:where(.steps--layout-default .steps__list--row > *) {
			--steps-rise: 0;
			margin-block-start: calc((3 - var(--steps-rise)) * var(--so-space-xl) * var(--steps-step-rise) / 100);
			border-start-start-radius: var(--so-radius-md);
			border-start-end-radius: var(--so-radius-md);
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :nth-child(2)) {
			--steps-rise: 1;
			background: color-mix(in srgb, var(--so-color-brand) 9%, var(--so-color-surface));
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :nth-child(3)) {
			--steps-rise: 2;
			background: color-mix(in srgb, var(--so-color-brand) 18%, var(--so-color-surface));
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :nth-child(4)) {
			--steps-rise: 3;
		}
		.steps__step:where(.steps--layout-default .steps__list--row > :last-child:not(:first-child)) {
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
		}
		.steps__marker:where(.steps--layout-default .steps__list--row > :last-child:not(:first-child) *),
		.steps__text:where(.steps--layout-default .steps__list--row > :last-child:not(:first-child) *) {
			color: inherit;
		}
		.steps__text:where(.steps--layout-default .steps__list--row *) {
			color: inherit;
		}
		/* On the dark ground the climb is in lighter tones of that ground, so the light words stay readable. */
		.steps__step:where(.steps--tone-inverse.steps--layout-default .steps__list--row > :nth-child(2):not(:last-child)) {
			background: color-mix(in srgb, var(--so-color-on-inverse) 11%, var(--so-color-inverse));
		}
		.steps__step:where(.steps--tone-inverse.steps--layout-default .steps__list--row > :nth-child(3):not(:last-child)) {
			background: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		}
	}

	/* Drawn: a drawing to each step, all of them standing on one line of ground. On a phone each stands beside its words. */
	.steps:where(.steps--layout-drawn) {
		--steps-ink: var(--so-color-text);
		--steps-paper: var(--so-color-surface);
		--steps-flat: var(--so-color-accent);
		--steps-tint: color-mix(in srgb, var(--so-color-brand) 42%, var(--so-color-surface));
		overflow: clip;
	}
	.steps:where(.steps--layout-drawn.steps--tone-inverse) {
		--steps-ink: var(--so-color-on-inverse);
		--steps-paper: var(--so-color-inverse);
		--steps-flat: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-inverse));
		--steps-tint: color-mix(in srgb, var(--so-color-on-inverse) 34%, var(--so-color-inverse));
	}
	.steps:where(.steps--layout-drawn.steps--tone-opening) {
		--steps-ink: var(--so-color-on-opening, var(--so-color-text));
		--steps-paper: var(--so-color-opening, var(--so-color-background));
		--steps-tint: color-mix(in srgb, var(--steps-ink) 34%, var(--steps-paper));
	}
	.steps__step:where(.steps--layout-drawn *)::before,
	.steps__step:where(.steps--layout-drawn *)::after {
		content: none;
	}
	.steps__scene {
		position: relative;
		min-width: 0;
		border-block-end: 4px solid var(--steps-ink);
	}
	.steps__drawing {
		display: block;
		width: 100%;
		max-width: 17rem;
		height: auto;
		overflow: visible;
		stroke: var(--steps-ink);
		stroke-width: 5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.steps__card {
		fill: var(--steps-paper);
	}
	.steps__fill {
		fill: var(--steps-flat);
	}
	.steps__tint {
		fill: var(--steps-tint);
	}
	.steps__solid {
		fill: var(--steps-ink);
	}
	.steps__pen--thick {
		stroke-width: 12;
	}
	.steps__mark {
		stroke-width: 9;
	}
	.steps__mark:where(.steps--tone-inverse *) {
		stroke: var(--steps-flat);
		stroke-width: 14;
	}
	/* Lines drawn on the highlight keep the dark ink whatever the ground. */
	.steps__pen--fill:where(.steps--tone-inverse *, .steps--tone-opening *) {
		stroke: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.steps__marker:where(.steps--layout-drawn *) {
		width: auto;
		height: auto;
		background: none;
		color: inherit;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.steps__content:where(.steps--layout-drawn *) {
		padding-block-start: 0;
	}
	.steps__text:where(.steps--layout-drawn.steps--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	@media (max-width: 1023.98px) {
		.steps__list:where(.steps--layout-drawn *) {
			--steps-gap: var(--so-space-lg);
		}
		.steps__step:where(.steps--layout-drawn *) {
			grid-template-columns: minmax(6.5rem, 2fr) auto minmax(0, 5fr);
			column-gap: var(--so-space-sm);
			align-items: end;
		}
		.steps__marker:where(.steps--layout-drawn *),
		.steps__content:where(.steps--layout-drawn *) {
			align-self: start;
		}
		/* The ground runs on under the words, to the edge of the page. */
		.steps__scene::after {
			content: '';
			position: absolute;
			inset-block-start: 100%;
			inset-inline: -100vw;
			border-block-start: 4px solid var(--steps-ink);
		}
		.steps__content:where(.steps--layout-drawn *) {
			padding-block-end: var(--so-space-md);
		}
		.steps__drawing {
			max-width: 12rem;
		}
	}
	/* The narrowest phones: a smaller drawing, and the room to the words. */
	@media (max-width: 379.98px) {
		.steps__step:where(.steps--layout-drawn *) {
			grid-template-columns: 4.75rem auto minmax(0, 1fr);
			column-gap: var(--so-space-xs);
		}
	}
	@media (forced-colors: active) {
		.steps__card,
		.steps__fill,
		.steps__tint {
			fill: Canvas;
		}
		.steps__solid {
			fill: CanvasText;
		}
		.steps__drawing,
		.steps__pen--fill,
		.steps__mark {
			stroke: CanvasText;
		}
	}
	@media (min-width: 1024px) {
		.steps__list:where(.steps--layout-drawn *) {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: auto auto;
			gap: 0;
		}
		.steps__list:where(.steps--layout-drawn .steps__list--threes, .steps--layout-drawn .steps__list--fours) {
			grid-auto-flow: row;
			grid-template-rows: none;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			row-gap: var(--so-space-2xl);
		}
		.steps__list:where(.steps--layout-drawn .steps__list--fours) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.steps__step:where(.steps--layout-drawn *) {
			/* The drawings share a row and the words the next, so the ground is one line whatever room a step is given. */
			grid-row: span 2;
			grid-template-rows: subgrid;
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: var(--so-space-sm);
			row-gap: var(--so-space-lg);
		}
		.steps__scene {
			display: grid;
			grid-column: 1 / -1;
			align-self: stretch;
			align-items: end;
			padding-inline-end: var(--so-space-lg);
		}
		.steps__scene::after {
			content: '';
			position: absolute;
			inset-block-start: 100%;
			inset-inline: -100vw;
			border-block-start: 4px solid var(--steps-ink);
		}
		.steps__content:where(.steps--layout-drawn *) {
			padding-inline-end: var(--so-space-lg);
		}
		/* Four or fewer have the line to themselves, and stand larger on it. */
		.steps__drawing:where(.steps__list--row *) {
			max-width: 22rem;
		}
	}

	/* Large words: the titles carry the section, one under another, each with its sentence on the same line. */
	.steps__step:where(.steps--layout-words *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.steps__step:where(.steps--layout-words *)::before,
	.steps__step:where(.steps--layout-words *)::after {
		content: none;
	}
	.steps__content:where(.steps--layout-words *) {
		max-width: none;
		padding-block-start: 0;
	}
	.steps__title:where(.steps--layout-words *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1.05;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-wrap: balance;
	}
	.steps__title:where(.steps--layout-words.steps--tone-inverse *) {
		color: var(--so-color-accent);
	}
	.steps__title:where(.steps--layout-words.steps--tone-opening *) {
		color: var(--so-color-board-link, inherit);
	}
	.steps__text:where(.steps--layout-words *) {
		max-width: 30em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@media (min-width: 1024px) {
		.steps__content:where(.steps--layout-words *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-2xl);
			align-items: baseline;
		}
		.steps__intro:where(.steps--layout-words *) {
			max-width: none;
		}
	}
</style>
