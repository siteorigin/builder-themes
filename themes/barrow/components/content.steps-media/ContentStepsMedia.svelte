<script>
	/**
	 * Steps with pictures: a column of steps beside a picture that stays in view. Choosing a step opens its description
	 * and shows its own picture; let the reader open one step at a time, or show the whole method.
	 */
	import { tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A pour-over for two',
		headingLevel = 'h2',
		lead = 'Keep a scale under the jug so you can weigh the water as you pour.',
		steps = [],
		variant_frame = 'landscape',
		variant_mode = 'focus',
		firstStep = 1,
		so_eager = false,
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

	const uid = $props.id();
	const linked = (step) => has(step.linkLabel) && has(step.link);
	const detailed = (step) => has(step.image) || has(step.description) || linked(step);
	const visible = $derived(steps.filter((step) => has(step.title)));
	const choices = $derived(visible.filter(detailed));
	const interactive = $derived(variant_mode === 'focus' && choices.length > 1);
	const staged = $derived(variant_mode === 'focus' && visible.length && visible.every((step) => has(step.image)));
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived('h' + (has(heading) ? Math.min(level + 1, 6) : level));
	const buttonId = (step) => uid + '-step-' + itemKey(step.id);
	const detailsId = (step) => uid + '-details-' + itemKey(step.id);
	let chosen = $state(null);
	const open = $derived(activeItem(choices, chosen, Math.max(0, Math.round(firstStep) - 1)));

	// Moving to a heading is separate from opening it. Tab also visits the open step's link.
	function move(event, id) {
		if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
		const i = choices.findIndex((step) => step.id === id);
		const index = { Home: 0, End: choices.length - 1, ArrowUp: i - 1, ArrowDown: i + 1 }[event.key];
		if (index === undefined) return;
		event.preventDefault();
		const step = choices[(index + choices.length) % choices.length];
		event.currentTarget.ownerDocument.getElementById(buttonId(step))?.focus();
	}

	/**
	 * Opens a step. On a phone, closing the open step above (its words and picture) can lift the chosen title off the
	 * top of the screen: it is brought back below the header, only then, and without forcing a smooth scroll.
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

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, `tour--mode-${variant_mode}`, `tour--frame-${variant_frame}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['tour__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['tour__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['tour__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if visible.length}
			<div class={['tour__layout', staged && 'tour__layout--staged', so_o?.layout]}>
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if has(step.title)}
							{@const selectable = interactive && detailed(step)}
							{@const expanded = !selectable || step.id === open}
							{@const index = visible.indexOf(step)}
							<li class={['tour__step', expanded && 'tour__step--open', !selectable && 'tour__step--fixed', so_o?.step, so_oi?.[step.id]?.step]}>
								<div class="tour__copy">
									<svelte:element this={itemHeading} class="tour__title">
										{#if selectable}
											<SoLink
												appearance="plain"
												so_control
												class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
												onclick={(event) => choose(step.id, event.currentTarget)}
												onkeydown={(event) => move(event, step.id)}
												aria-expanded={expanded}
												aria-disabled={expanded ? 'true' : undefined}
												aria-controls={detailsId(step)}
												id={buttonId(step)}
											>
												<span class="tour__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
												<span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{step.title}</span>
												<span class="tour__mark" aria-hidden="true"><SoIcon name="chevron-down" class="tour__chevron" /></span>
											</SoLink>
										{/if}
										<span class={['tour__fixed', selectable && 'tour__fixed--fallback', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>
											<span class="tour__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
											<span data-so-text={selectable ? undefined : so_text?.('steps.title', step.id)}>{step.title}</span>
										</span>
									</svelte:element>
									{#if detailed(step)}
										<div class={['tour__details', !expanded && 'so-state-off', so_o?.stepDetails, so_oi?.[step.id]?.stepDetails]} id={detailsId(step)}>
											{#if has(step.description)}
												<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
											{/if}
											{#if linked(step)}
												<SoLink link={step.link} appearance="text" class={['tour__link', so_o?.action, so_oi?.[step.id]?.action]} data-so-text={so_text?.('steps.linkLabel', step.id)}>{step.linkLabel}</SoLink>
											{/if}
											{#if has(step.image)}
												<div class="tour__stage">
													<figure class={['tour__frame', so_o?.frame, so_oi?.[step.id]?.frame]}>
														<SoImage image={step.image} eager={so_eager && index === 0} sizes="auto, (min-width: 48rem) 58vw, 100vw" fallbackAlt="" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
													</figure>
												</div>
											{/if}
										</div>
									{/if}
								</div>
							</li>
						{/if}
					{/each}
				</ol>
				<!-- Reserve the live picture's footprint and give the canvas split a second edge. -->
				{#if staged}<div class={['tour__column', so_o?.stage]} aria-hidden="true"></div>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.tour {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .tour:where(:not(:has(.tour__inner > *))) {
		display: none;
	}
	.tour__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: picture-guide / inline-size;
	}
	.tour__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__eyebrow {
		color: var(--so-color-accent);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.tour__layout {
		--tour-split: 6;
		--tour-ratio: 4 / 3;
		--tour-gap: var(--so-space-xl);
		--tour-width: calc((100% - var(--tour-gap)) * (12 - var(--tour-split)) / 12);
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	:where(.tour--frame-portrait) .tour__layout { --tour-ratio: 4 / 5; }
	:where(.tour--frame-square) .tour__layout { --tour-ratio: 1; }
	.tour__column { display: none; }
	.tour__steps {
		display: flex;
		flex-direction: column;
		gap: 0;
		min-width: 0;
		max-width: var(--so-container-reading);
	}
	.tour__step {
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.tour__step:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.tour__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.tour__fixed,
	:where(.tour__title) :global(.tour__trigger) {
		display: flex;
		gap: var(--so-space-md);
		align-items: start;
		min-height: 44px;
		width: 100%;
		padding-block: var(--so-space-md);
		font: inherit;
		letter-spacing: inherit;
		text-transform: inherit;
		text-align: start;
		color: inherit;
		scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
	}
	.tour__number,
	.tour__mark {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		min-height: 1lh;
		font-variant-numeric: tabular-nums;
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__number,
	:where(.tour--tone-inverse) .tour__mark {
		color: var(--so-color-accent);
	}
	.tour__label {
		flex: 1;
		min-width: 0;
	}
	:where(.tour__mark) :global(.tour__chevron) {
		width: 1em;
		height: 1em;
	}
	:where(.tour__step--open .tour__mark) :global(.tour__chevron) {
		rotate: 180deg;
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.tour__mark) :global(.tour__chevron) {
			transition: rotate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(.tour__step:not(.tour__step--open)) :global(.tour__trigger:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.tour__details {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		padding-block-end: var(--so-space-lg);
	}
	.tour__text {
		max-width: 38em;
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	:where(.tour__details) :global(.tour__link) {
		justify-self: start;
		min-height: 44px;
	}
	.tour__frame {
		width: 100%;
		min-width: 0;
		aspect-ratio: var(--tour-ratio);
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
		position: relative;
	}
	:where(.tour__frame) :global(.tour__picture) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* One picture per step. Its natural position is beside its words in the reading order, including in print.
	   With a full set, the active step lends its picture to the sticky column alongside the list. */
	:global(:where(html:not(.so-js))) :where(.tour__title) :global(.tour__trigger) {
		display: none;
	}
	@media screen {
		:global(:where(.so-js)) .tour__fixed:where(.tour__fixed--fallback) {
			display: none;
		}
		@container picture-guide (min-width: 46rem) {
			:global(:where(.so-js)) .tour__layout:where(.tour__layout--staged) {
				grid-template-columns: minmax(0, 1fr) var(--tour-width);
				column-gap: var(--tour-gap);
			}
			:global(:where(.so-js)) :where(.tour--layout-media-first) .tour__layout:where(.tour__layout--staged) {
				grid-template-columns: var(--tour-width) minmax(0, 1fr);
			}
			:global(:where(.so-js)) :where(.tour--layout-media-first .tour__layout--staged) .tour__steps {
				grid-column: 2;
				grid-row: 1;
			}
			:global(:where(.so-js)) .tour__column {
				display: block;
				pointer-events: none;
				aspect-ratio: var(--tour-ratio);
				width: 100%;
				max-height: 72svh;
				align-self: start;
			}
			:global(:where(.so-js)) :where(.tour__layout--staged) .tour__stage {
				position: absolute;
				inset-block: 0;
				inset-inline-end: 0;
				width: var(--tour-width);
			}
			:global(:where(.so-js)) :where(.tour--layout-media-first .tour__layout--staged) .tour__stage {
				inset-inline: 0 auto;
			}
			:global(:where(.so-js)) :where(.tour__layout--staged) .tour__frame {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
				max-height: 72svh;
			}
			:where(.tour--mode-manual) .tour__steps {
				max-width: none;
			}
			:where(.tour--mode-manual) .tour__step:where(:has(.tour__stage)) {
				position: relative;
				display: grid;
				grid-template-columns: minmax(0, 1fr) var(--tour-width);
				column-gap: var(--tour-gap);
				align-items: center;
				padding-block: var(--so-space-lg);
			}
			:where(.tour--mode-manual) .tour__step:where(:has(.tour__stage))::after {
				content: '';
				width: 100%;
				aspect-ratio: var(--tour-ratio);
			}
			:where(.tour--mode-manual) .tour__stage {
				position: absolute;
				width: var(--tour-width);
				inset-inline-end: 0;
				inset-block-start: var(--so-space-lg);
			}
			:where(.tour--mode-manual.tour--layout-media-first) .tour__step:where(:has(.tour__stage)) {
				grid-template-columns: var(--tour-width) minmax(0, 1fr);
			}
			:where(.tour--mode-manual.tour--layout-media-first .tour__step:has(.tour__stage)) .tour__copy {
				grid-area: 1 / 2;
			}
			:where(.tour--mode-manual.tour--layout-media-first) .tour__stage {
				inset-inline: 0 auto;
			}
		}
	}
	@media print {
		:where(.tour__title) :global(.tour__trigger) { display: none; }
		.tour__step { break-inside: avoid; }
	}
</style>
