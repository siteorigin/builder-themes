<script>
	/**
	 * Numbered steps under a single rule. The picture beside them can stand on either side. With only one step
	 * to explain, or in the expanded layout, the words and pictures are simply there to read. In the other
	 * layouts the first step stays open until the visitor chooses another.
	 */
	import { onMount, tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A typical project',
		heading = 'What a first project looks like',
		headingLevel = 'h2',
		lead = 'We start with a visit to your business and finish with a plan your team can use.',
		steps = [],
		stickyPicture = true,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	let live = $state(false);
	onMount(() => { live = true; });

	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * A step with nothing at all takes no row and no number; one with nothing to reveal is a plain heading, not a
	 * control. The stage beside the list shows only when every step that opens has a picture: with some pictures
	 * missing, each picture stays in its own step's panel, so choosing a step never leaves half the section empty.
	 */
	const opens = (step) => has(step.description) || has(step.image);
	const shown = $derived(Array.isArray(steps) ? steps.filter((step) => has(step.title) || opens(step)) : []);
	const revealable = $derived(shown.filter(opens));
	const interactive = $derived(variant_layout !== 'expanded' && revealable.length > 1);
	const staged = $derived(variant_layout !== 'expanded' && revealable.length > 0 && revealable.every((step) => has(step.image)));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const open = $derived(activeItem(revealable, chosen, 0));

	/**
	 * Opens a step. On a phone, closing the open step above can lift the chosen title off the top of the screen: it is
	 * brought back below the header, only then, and without forcing a smooth scroll.
	 */
	async function choose(id, trigger) {
		if (id === open) return;
		const before = trigger.getBoundingClientRect().top;
		chosen = id;
		await tick();
		const after = trigger.getBoundingClientRect().top;
		const offset = parseFloat(getComputedStyle(trigger).scrollMarginTop) || 0;
		if (after < before && after < offset) trigger.scrollIntoView({ block: 'start', behavior: 'instant' });
	}

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pad = (n) => String(n).padStart(2, '0');
	const SIZES = '(min-width: 1280px) 768px, (min-width: 768px) 66vw, 100vw';
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(shown)}
			<div class={['tour__layout', staged && 'tour__layout--staged', so_o?.layout]}>
				<!-- The list keeps its role: the reset that takes its markers away would otherwise lose it in Safari. -->
				<ol class={['tour__steps', so_o?.list]} role="list">
					{#each steps ?? [] as step (step.id)}
						{#if shown.includes(step)}
							{@const i = shown.indexOf(step)}
							{@const selectable = interactive && opens(step)}
							{@const expanded = !interactive || open === step.id}
							{#snippet title()}
								<span class={['tour__row', !selectable && 'tour__row--static']}>
									<span class="tour__num" aria-hidden="true">{pad(i + 1)}</span>
									{#if has(step.title)}
										<span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{step.title}</span>
									{:else}
										<span class="tour__label" lang="en">Step {i + 1}</span>
									{/if}
									{#if selectable}<span class="tour__mark" aria-hidden="true"></span>{/if}
								</span>
							{/snippet}
							<li class={['tour__step', expanded && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
								<svelte:element this={itemHeading} class="tour__title">
									{#if selectable}
										<SoLink
											appearance="plain"
											so_control
											class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
											onclick={(event) => choose(step.id, event.currentTarget)}
											disabled={!live}
											aria-expanded={live ? expanded : undefined}
											aria-disabled={expanded ? 'true' : undefined}
											aria-controls={detailsId(step)}
										>{@render title()}</SoLink>
									{:else}
										<span class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{@render title()}</span>
									{/if}
								</svelte:element>
								{#if opens(step)}
									<div class={['tour__details', !expanded && 'so-state-off']} id={detailsId(step)}>
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
										<!-- Keep the accessible picture with its step, including in print and without scripts. -->
										{#if has(step.image)}
											<figure class="tour__inline">
												<SoImage image={step.image} sizes="(min-width: 768px) 576px, 100vw" class={['tour__picture', so_o?.picture]} />
											</figure>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
				{#if staged}
					<div class={['tour__stage', stickyPicture && 'tour__stage--sticky', so_o?.stage]} aria-hidden="true">
						{#each revealable as step (step.id)}
							<figure class={['tour__figure', open !== step.id && 'so-state-off']}>
								<SoImage image={step.image} sizes={SIZES} class={['tour__picture', so_o?.picture]} />
							</figure>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground at no specificity. */
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tour {
		--tour-quiet: var(--so-color-muted);
		--tour-rule: color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.tour:where(.tour--tone-inverse) {
		--tour-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	.tour__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.tour__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.tour__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--tour-quiet);
	}

	/* The Steps and picture part. Its split is how many of twelve columns the steps take beside the picture from
	   tablet up. */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}

	/* The steps hang from one strong rule; each row ends on a hairline. */
	.tour__steps {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.tour__step {
		border-block-end: 1px solid var(--tour-rule);
	}
	/* The heading only carries the button: its type is the button's. */
	.tour__title {
		font: inherit;
		letter-spacing: inherit;
	}
	/* The whole row is the button, at least 44px tall. Its contents are one atomic inline box, so the link's own
	   underline never reaches them: the title draws its own. */
	:where(.tour__step) :global(.tour__trigger) {
		--so-btn-fg: currentColor;
		display: block;
		width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-lg);
		scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-align: start;
		color: inherit;
	}
	.tour__row {
		display: inline-grid;
		grid-template-columns: 2.25rem minmax(0, 1fr) auto;
		align-items: baseline;
		column-gap: var(--so-space-md);
		width: 100%;
	}
	.tour__row:where(.tour__row--static) {
		grid-template-columns: 2.25rem minmax(0, 1fr);
	}
	.tour__num {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--tour-quiet);
	}
	:where(.tour__step--open) .tour__num {
		color: inherit;
	}
	/* A plus that loses its upright when the step is open: drawn with two bars, so it follows the text colour. */
	.tour__mark {
		position: relative;
		align-self: start;
		margin-block-start: calc((1lh - 0.875rem) / 2);
		width: 0.875rem;
		height: 0.875rem;
	}
	.tour__mark::before,
	.tour__mark::after {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 0;
		width: 100%;
		border-block-start: 2px solid currentColor;
		translate: 0 -50%;
	}
	.tour__mark::after {
		rotate: 90deg;
	}
	:where(.tour__step--open) .tour__mark::after {
		scale: 0 1;
	}
	@media (prefers-reduced-motion: no-preference) {
		.tour__mark::after {
			transition: scale 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* A closed step's button underlines on hover; the open one, which changes nothing when chosen, and a plain title
	   with nothing to open, do not. */
	@media (hover: hover) {
		:where(.tour__step:not(.tour__step--open):hover .tour__row:not(.tour__row--static)) .tour__label {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.25em;
		}
	}
	/* The words sit under the title, past the number. */
	.tour__details {
		padding-block-end: var(--so-space-xl);
		padding-inline-start: calc(2.25rem + var(--so-space-md));
	}
	.tour__text {
		max-width: 32em;
		color: var(--tour-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.tour__figure,
	.tour__inline {
		overflow: clip;
	}
	.tour__inline {
		max-width: 36rem;
	}
	.tour__inline:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	/* The picture supports the open step: unframed, at the panels' radius, never stretched. */
	:where(.tour__figure, .tour__inline) :global(.tour__picture) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	/* On a phone the pictures are the steps' own; the stage holds them from tablet up. */
	.tour__stage {
		display: none;
	}

	/* From tablet the picture sits beside the steps and stays in view while they scroll past, the steps taking their
	   share of twelve (half by default) and the picture the rest. A row of two, the shares dividing what the gap leaves;
	   the gap between them is the layout's own, so the owner spaces the stacked steps and picture only. */
	@media screen and (min-width: 768px) {
		.tour__layout {
			display: flex;
			align-items: start;
			gap: var(--so-space-2xl);
		}
		.tour__steps {
			flex: var(--tour-split) 1 0;
			min-width: 0;
		}
		/* Out of sight but still read, as the panel's picture; the stage shows the same picture beside the list. Without
		   a stage (some steps have no picture), each picture stays in its own panel. */
		:global(:where(.so-js)) :where(.tour__layout--staged) .tour__inline {
			position: absolute;
			width: 1px;
			height: 1px;
			margin: -1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(:where(.so-js)) .tour__stage {
			display: block;
			flex: calc(12 - var(--tour-split)) 1 0;
			min-width: 0;
		}
		.tour__stage:where(.tour__stage--sticky) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.tour--layout-media-first) .tour__stage {
			order: -1;
		}
		/* In the expanded layout each step hangs from its own rule. On a tablet the words sit together,
		   with the picture beside them. A step without a picture keeps the full measure. */
		:where(.tour--layout-expanded) .tour__step {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-xs) var(--so-grid-gutter);
			align-items: start;
			align-content: start;
			padding-block: var(--so-space-lg);
		}
		:where(.tour--layout-expanded) .tour__step:where(:has(.tour__inline)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
		}
		:where(.tour--layout-expanded) :global(.tour__trigger) {
			min-height: 0;
			padding-block: 0;
		}
		:where(.tour--layout-expanded) .tour__details {
			display: contents;
		}
		:where(.tour--layout-expanded) .tour__text {
			margin-inline-start: calc(2.25rem + var(--so-space-md));
		}
		:where(.tour--layout-expanded) .tour__inline {
			grid-column: 2;
			grid-row: 1 / span 2;
			margin-block-start: 0;
		}
		:global(:where(.so-js)) :where(.tour__layout--staged) .tour__details:where(:not(:has(.tour__text))) {
			padding-block-end: 0;
		}
		@media (max-width: 1023.98px) {
			.tour__layout {
				gap: var(--so-space-lg);
			}
		}
	}

	/* At desktop width the title, account of the work and picture each take a third of the page. */
	@media screen and (min-width: 1024px) {
		:where(.tour--layout-expanded) .tour__step:where(:has(.tour__details)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			grid-template-rows: auto;
		}
		:where(.tour--layout-expanded) .tour__text {
			grid-column: 2 / -1;
			margin-inline-start: 0;
		}
		:where(.tour--layout-expanded) .tour__text:where(:has(+ .tour__inline)) {
			grid-column: 2;
		}
		:where(.tour--layout-expanded) .tour__inline {
			grid-row: 1;
			grid-column: 3;
		}
	}

	:global(:where(html:not(.so-js))) .tour__mark {
		display: none;
	}
	/* Printed, each step is followed by its own picture, as on a phone. */
	@media print {
		.tour__mark {
			display: none;
		}
		.tour__step {
			break-inside: avoid;
		}
	}
</style>
