<script>
	/**
	 * Process steps: numbered steps, each a ringed icon over its title and description. From desktop they run in a row,
	 * a hairline joining each marker to the next, with titles and descriptions lined up across the row; the split
	 * layout keeps them in a column beside the heading, each a ruled row with its number set large and its icon at the end.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'What happens after you get in touch',
		headingLevel = 'h2',
		lead = 'Four steps from a first call to a finished room. The call is free, and each stage after it has a fixed fee, agreed before it starts.',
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
			<div class={['steps__side', so_o?.introSide]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if has(steps)}
			<ol class={['steps__list', so_o?.list]}>
				{#each steps as step (step.id)}
					<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
						<div class="steps__track">
							<div class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}><SoIcon name={step.icon} /></div>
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

	/* The Container part. Its split is how many of ten columns the heading takes beside the steps in the split layout. */
	.steps__inner {
		--steps-split: 4;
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
		text-wrap: pretty;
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

	/* A column of steps, each marker beside its copy: on a phone and tablet, and beside the heading when split. */
	.steps__list {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.steps__step {
		display: flex;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.steps__track {
		display: flex;
		align-items: center;
		flex-shrink: 0;
	}
	.steps__marker {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 40px;
		min-height: 40px;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-pill);
		font-size: var(--so-text-body-size);
		color: var(--so-color-brand);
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
		margin-block-start: calc((40px - 1lh) / 2);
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

	/* Down a phone or a tablet the hairline runs from each marker to the next. */
	@media (max-width: 1023.98px) {
		:where(.steps--layout-default) .steps__track {
			position: relative;
			align-self: stretch;
			align-items: start;
		}
		:where(.steps--layout-default .steps__step:not(:last-child)) .steps__track::before {
			content: '';
			position: absolute;
			inset-block: calc(40px + var(--so-space-xs)) calc(var(--so-space-xs) - var(--so-space-xl));
			inset-inline-start: 20px;
			width: 1px;
			background: color-mix(in srgb, currentColor 16%, transparent);
		}
	}

	/* The split layout's ledger: a rule over each step, its number large in the display face, its icon at the line's end. */
	:where(.steps--layout-split) .steps__list {
		gap: 0;
		counter-reset: step;
	}
	:where(.steps--layout-split) .steps__step {
		display: grid;
		grid-template-columns: minmax(1.75rem, auto) minmax(0, 1fr) auto;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		counter-increment: step;
	}
	:where(.steps--layout-split) .steps__step::before {
		content: counter(step);
		content: counter(step) / '';
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.72);
		line-height: 40px;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: var(--so-color-brand);
	}
	:where(.steps--layout-split.steps--tone-inverse) .steps__step::before {
		color: var(--so-color-accent);
	}
	:where(.steps--layout-split) .steps__track {
		grid-column: 3;
		grid-row: 1;
	}
	/* The number marks the step here, so its icon stands bare. */
	:where(.steps--layout-split) .steps__marker {
		width: 24px;
		border-color: transparent;
		border-radius: 0;
	}
	/* On a phone the description runs the row's whole width under the title and the icon. */
	@media (max-width: 767.98px) {
		:where(.steps--layout-split) .steps__body {
			display: contents;
		}
		:where(.steps--layout-split) .steps__text {
			grid-column: 2 / -1;
			margin-block-start: calc(var(--so-space-sm) * -1);
		}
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

		/* In a row: each step's marker, title and description are rows shared across the list. */
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: repeat(3, auto);
			gap: 0 var(--so-space-xl);
			overflow: hidden;
		}
		:where(.steps--layout-default) .steps__step,
		:where(.steps--layout-default) .steps__body {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.steps--layout-default) .steps__step {
			grid-row: span 3;
		}
		:where(.steps--layout-default) .steps__body {
			grid-row: span 2;
		}
		:where(.steps--layout-default) .steps__title {
			margin-block-start: var(--so-space-lg);
		}
		/* The hairline from the previous marker to this one; the first step's runs out of the list and is clipped. */
		:where(.steps--layout-default) .steps__track::before {
			content: '';
			flex-shrink: 0;
			width: calc(100% + var(--so-space-xl) - 40px - 2 * var(--so-space-xs));
			height: 1px;
			margin-inline: calc(-100% - var(--so-space-xl) + 40px + var(--so-space-xs)) var(--so-space-xs);
			background: color-mix(in srgb, currentColor 16%, transparent);
		}

		/* Split: the heading takes two fifths, the steps run down the rest, the button under the heading. */
		:where(.steps--layout-split) .steps__inner {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--steps-split) / 10) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			align-items: start;
			column-gap: var(--so-space-3xl);
		}
		:where(.steps--layout-split) .steps__list {
			grid-row: span 2 / span 2;
		}
	}
</style>
