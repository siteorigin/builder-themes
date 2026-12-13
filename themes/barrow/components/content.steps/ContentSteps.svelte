<script>
	/** A method to read or tick off, with a route from any step to its supplies. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Brew a cup of filter coffee',
		headingLevel = 'h2',
		lead = 'Start with a medium grind, a paper filter and a clean jug.',
		steps,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_marker = 'numbers',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const visible = $derived(steps.filter((step) => has(step.title)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each step's title sits one level below the section's heading (Heading 6 at most), or at its level when it shows none, so
	 * the page's outline skips none. */
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(level + 1, 6) : level}`);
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
			<div class={['steps__rail', so_o?.headingColumn]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if visible.length}
			<ol class={['steps__list', so_o?.list]}>
				{#each steps as step (step.id)}
					{#if has(step.title)}
						{@const number = visible.indexOf(step) + 1}
						{@const id = uid + '-step-' + number}
						<li class="steps__step">
							<div class="steps__track">
								<div class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>
									{#if variant_marker === 'checklist'}
										<input id={id} type="checkbox" class="steps__check" />
										<span class="steps__box" aria-hidden="true"><SoIcon name="check" class="steps__tick" /></span>
									{:else if variant_marker === 'icons' && has(step.icon)}
										<SoIcon name={step.icon} class="steps__icon" />
									{:else}
										<span class="steps__number" aria-hidden="true">{String(number).padStart(2, '0')}</span>
									{/if}
								</div>
							</div>
							<div class="steps__body">
								<svelte:element this={itemHeading} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>
									{#if variant_marker === 'checklist'}
										<label for={id} class="steps__label" data-so-text={so_text?.('steps.title', step.id)}>{step.title}</label>
									{:else}
										<span data-so-text={so_text?.('steps.title', step.id)}>{step.title}</span>
									{/if}
								</svelte:element>
								{#if has(step.description)}
									<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
								{/if}
								{#if has(step.linkLabel) && has(step.link)}
									<SoLink data-so-text={so_text?.('steps.linkLabel', step.id)} link={step.link} appearance="text" class={['steps__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]}>{step.linkLabel}</SoLink>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel) && has(actionLink)}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>

<style>
	:global(:where(html:not([data-so-editing]))) .steps:where(:not(:has(.steps__inner > *))) {
		display: none;
	}
	.steps {
		overflow-wrap: anywhere;
		width: 100%;
		container: method / inline-size;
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

	/* The Container part. Its split is how many of ten parts of the row the heading takes beside the steps, from desktop up,
	   when the two share it: four, the two fifths this layout is drawn to. */
	.steps__inner {
		--steps-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.steps__rail {
		min-width: 0;
	}
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 47.5rem;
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
		opacity: 0.84;
	}

	/* A column of steps, each marker beside its copy: on a phone and tablet, and beside the heading when split. Their
	   spacing is a percentage the owner sets, which the row's connecting hairlines keep to as well. */
	.steps__list {
		--steps-spacing-scale: 100;
		--steps-marker: 48;
		--steps-size: calc(var(--steps-marker) * 1px);
		--steps-gap: calc(var(--so-space-xl) * var(--steps-spacing-scale) / 100);
		display: flex;
		flex-direction: column;
		gap: var(--steps-gap);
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
		position: relative;
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: var(--steps-size);
		min-height: var(--steps-size);
		color: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__marker { color: var(--so-color-accent); }
	.steps__number {
		font-family: var(--so-text-h2-family);
		font-size: min(calc(var(--steps-size) * 0.68), var(--so-text-h2-size));
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
		line-height: var(--so-text-h2-line-height);
	}
	:where(.steps__marker) :global(.steps__icon) {
		width: 68%;
		height: auto;
	}
	.steps__label {
		display: inline-block;
		cursor: pointer;
		max-width: 100%;
	}
	.steps__check {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: pointer;
		opacity: 0;
	}
	.steps__box {
		display: grid;
		place-items: center;
		width: 72%;
		aspect-ratio: 1;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-button);
		pointer-events: none;
	}
	:where(.steps__box) :global(.steps__tick) {
		width: 85%;
		height: 85%;
		visibility: hidden;
	}
	:where(.steps__check:checked + .steps__box) :global(.steps__tick) {
		visibility: visible;
	}
	:where(.steps__check:checked) + .steps__box {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		border-color: transparent;
	}
	:where(.steps--tone-inverse .steps__check:checked) + .steps__box {
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}

	.steps__marker:where(:has(.steps__check:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 1px;
	}
	@media (forced-colors: active) {
		.steps__box { border-color: ButtonText; }
	}
	.steps__body {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		min-width: 0;
	}
	/* Level with the middle of the marker. */
	.steps__title {
		margin-block-start: max(0px, calc((var(--steps-size) - 1lh) / 2));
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
		opacity: 0.84;
	}
	:where(.steps__body) :global(.steps__link) {
		justify-content: start;
		align-self: start;
		width: fit-content;
		max-width: 100%;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		text-align: start;
	}

	/* The button sits a smaller step below the steps than the steps below the heading. */
	:where(.steps__inner) :global(.steps__action) {
		width: fit-content;
		max-width: 100%;
		min-height: 44px;
		margin-block-start: calc(var(--so-space-xl) - var(--so-space-2xl));
	}
	@container method (width < 48rem) {
		:where(.steps__inner) :global(.steps__action) {
			width: 100%;
		}
	}

	@container method (min-width: 54rem) {
		.steps__lead {
			margin-block-start: var(--so-space-md);
		}

		/* In a row: each step's marker, title and description are rows shared across the list. */
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: repeat(4, auto);
			gap: 0 var(--steps-gap);
		}
		:where(.steps--layout-default) .steps__step,
		:where(.steps--layout-default) .steps__body {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.steps--layout-default) .steps__step {
			grid-row: span 4;
		}
		:where(.steps--layout-default) .steps__body {
			grid-row: span 3;
		}
		:where(.steps--layout-default) .steps__title {
			margin-block-start: var(--so-space-lg);
		}
		:where(.steps--layout-default .steps__body) :global(.steps__link) {
			grid-row: 3;
		}
		/* The hairline from the previous marker to this one, from the second step on. Nothing is clipped, so a link's
		   focus ring at the list's edge is drawn whole. */
		:where(.steps--layout-default .steps__step:not(:first-child)) .steps__track::before {
			content: '';
			flex-shrink: 0;
			width: calc(100% + var(--steps-gap) - var(--steps-size) - 2 * var(--so-space-xs));
			height: 1px;
			margin-inline: calc(-100% - var(--steps-gap) + var(--steps-size) + var(--so-space-xs)) var(--so-space-xs);
			background: color-mix(in srgb, currentColor 16%, transparent);
		}
		/* Five steps or more: rows of three, so no step's words are squeezed into a sixth of the row. Each row shares its
		   marker, title and description lines, and its hairline starts again at the row's first step. */
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(5))) {
			grid-auto-flow: row;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			grid-template-rows: none;
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(5))) .steps__step:where(:nth-child(n + 4)) {
			margin-block-start: calc(var(--so-space-2xl) * var(--steps-spacing-scale) / 100);
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(5)) .steps__step:nth-child(3n + 1)) .steps__track::before {
			content: none;
		}

		/* Split: the heading takes its share (two fifths by default), the steps run down the rest, the button under the heading. */
		:where(.steps--layout-split) .steps__inner:where(:has(.steps__rail):has(.steps__list)) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--steps-split) / 10)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.steps--layout-split .steps__inner:has(.steps__rail)) .steps__list {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}
</style>
