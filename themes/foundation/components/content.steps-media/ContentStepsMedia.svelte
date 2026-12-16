<script>
	/** A grouped set of native disclosures. The stage follows the open step when every step has a picture. */
	import { tick } from 'svelte';
	import { activeItem, has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From first call to finished project',
		headingLevel = 'h2',
		lead = 'Agree the brief at the first visit, review the drawings before work starts, and walk through the finished space at handover.',
		steps = [],
		startStep = 1,
		numbered = false,
		imageShape = 'landscape',
		stickyPicture = true,
		so_editing = false,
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Leave out rows that would have no name or nothing to open. Keep them in the editor to fill in.
	const entries = $derived(steps.filter((step) => so_editing || (
		has(step.title) && (has(step.description) || has(step.image) || (has(step.linkLabel) && has(step.link)))
	)));
	const expanded = $derived(variant_layout === 'expanded');
	const staged = $derived((variant_layout === 'default' || variant_layout === 'media-first') &&
		entries.every((step) => so_editing || has(step.image)));

	let chosen = $state(null);
	let height = $state(0);
	const open = $derived(activeItem(entries, chosen, Math.max(0, startStep - 1)));

	// Closing a long step above a new one can lift its title behind the header.
	// Leave scrolling to the visitor unless the title would disappear.
	async function choose(id, event) {
		const trigger = event.currentTarget;
		if (expanded || id === open) return;
		event.preventDefault();
		const before = trigger.getBoundingClientRect().top;
		chosen = id;
		await tick();
		const after = trigger.getBoundingClientRect().top;
		const offset = parseFloat(getComputedStyle(trigger).scrollMarginTop) || 0;
		if (after < before && after < offset) trigger.scrollIntoView({ block: 'start', behavior: 'instant' });
	}

	/**
	 * Whether a part's classes include an owner's styles. In the editor every part also carries a class that only marks it
	 * for picking (`so-part--step`), which is not a style.
	 */
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet opening()}
	<div class={['tour__intro', so_o?.intro]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
	</div>
{/snippet}

<section
	hidden={!so_editing && !hasIntro && !entries.length}
	data-numbered={numbered || undefined}
	data-shape={imageShape}
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro && !(staged && entries.length)}{@render opening()}{/if}
		{#if entries.length}
			<div class={['tour__layout', staged && 'tour__layout--staged', so_o?.layout]}>
				{#if hasIntro && staged}{@render opening()}{/if}
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if entries.some((entry) => entry.id === step.id)}
							<li class={['tour__step', (styled(so_o?.step) || styled(so_oi?.[step.id]?.step)) && 'tour__step--card', so_o?.step, so_oi?.[step.id]?.step]}>
								<details
									class="tour__entry"
									name={expanded ? undefined : `tour-${uid}`}
									open={expanded || open === step.id}
									ontoggle={(event) => { if (!expanded && event.currentTarget.open) chosen = step.id; }}
								>
									<summary class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]} onclick={(event) => choose(step.id, event)}>
										<span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{step.title}</span>
										<span class="tour__mark" aria-hidden="true"><SoIcon name="chevron-down" class="tour__chevron" /></span>
									</summary>
									<div class={['tour__details', 'so-surface', so_o?.stepDetails, so_oi?.[step.id]?.stepDetails]}>
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
										{#if has(step.image) || so_editing}
											<figure class={['tour__inline', so_o?.inlinePicture, so_oi?.[step.id]?.inlinePicture]}>
												<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
											</figure>
										{/if}
										{#if has(step.linkLabel) && (has(step.link) || so_editing)}
											<SoLink link={step.link} appearance="text" class={['tour__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]} data-so-text={so_text?.('steps.linkLabel', step.id)}>{step.linkLabel}</SoLink>
										{/if}
									</div>
								</details>
							</li>
						{/if}
					{/each}
				</ol>
				{#if staged}
					<div
						class={['tour__stage', stickyPicture && 'tour__stage--sticky', so_o?.stage]}
						bind:clientHeight={height}
						style:--tour-height={height + 'px'}
					>
						{#each steps as step (step.id)}
							{#if open === step.id}
								<figure class="tour__figure">
									<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
								</figure>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.tour {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.tour__inner {
		container: walkthrough / inline-size;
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
		max-width: var(--so-container-reading);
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
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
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
	}

	/* The Steps and picture part. With a picture for every step the opening stands over the steps it introduces, and the
	   picture is beside both (REVIEW.md D13). Its split is how many of twelve columns the steps take beside the picture from tablet
	   up. */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-reading);
	}

	.tour__steps {
		counter-reset: step;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* The open step is a card, drawn as every other card here: the default border, no shadow, the large space inside. Keep a background under any closed row with its own colours, too. */
	.tour__step {
		counter-increment: step;
		border-radius: var(--so-radius-lg);
	}
	.tour__step:where(.tour__step--card, :has([open])) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.tour__step:where(:has([open])) {
		outline: var(--so-border-default);
		outline-offset: -1px;
	}
	.tour__entry {
		border-radius: inherit;
	}
	.tour__trigger {
		cursor: pointer;
		list-style: none;
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-md);
		width: 100%;
		min-height: 44px;
		padding: var(--so-space-lg);
		border-radius: inherit;
		scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-align: start;
		text-decoration: none;
		color: inherit;
	}
	.tour__trigger:where([open] > *) {
		padding-block-end: var(--so-space-sm);
	}
	.tour__trigger::-webkit-details-marker {
		display: none;
	}
	.tour__trigger:where(:focus-visible) {
		outline-color: currentColor;
	}
	:where([data-numbered]) .tour__trigger::before {
		content: counter(step, decimal-leading-zero) / '';
		font-variant-numeric: tabular-nums;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		margin-block-start: max(0px, (var(--so-text-h3-size) * var(--so-text-h3-line-height) - 1lh) / 2);
	}
	.tour__label {
		flex: 1;
		min-width: 0;
	}
	/* One line of the title tall, so the chevron sits level with its first line however the title wraps. */
	.tour__mark {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
	}
	:where(.tour__mark) :global(.tour__chevron) {
		width: 1em;
		height: 1em;
		/* Not the base stylesheet's 45 degrees for an open summary, which makes a plus a cross: this is an arrow. */
		transform: none;
		transition: rotate 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.tour__entry[open] .tour__mark) :global(.tour__chevron) {
		rotate: 180deg;
	}
	/* Under the pointer a title and its chevron take the link color together, with no underline (REVIEW.md D12). */
	@media (hover: hover) {
		.tour__trigger:where(:hover) {
			color: var(--so-color-brand);
		}
		:where(.tour--tone-inverse .tour__step:not(.tour__step--card, :has([open]))) .tour__trigger:where(:hover) {
			color: var(--so-color-accent);
		}
	}
	.tour__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding-inline: var(--so-space-lg);
		padding-block-end: var(--so-space-lg);
	}
	:where(.tour__details) :global(.tour__link) {
		max-width: 100%;
		width: fit-content;
		min-height: 44px;
		text-align: start;
		justify-content: start;
	}
	@media (prefers-reduced-motion: reduce) {
		:where(.tour__mark) :global(.tour__chevron) {
			transition-duration: 0s;
		}
	}
	.tour__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: var(--so-container-reading);
	}
	:where([data-shape='wide']) .tour__layout {
		--tour-shape: 16 / 9;
	}
	:where([data-shape='square']) .tour__layout {
		--tour-shape: 1;
	}
	:where([data-shape='portrait']) .tour__layout {
		--tour-shape: 4 / 5;
	}
	:where([data-shape='original']) .tour__layout {
		--tour-shape: auto;
	}
	:where(.tour__figure, .tour__inline) :global(.tour__picture) {
		aspect-ratio: var(--tour-shape, 4 / 3);
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}
	/* Inside the card, the picture's corners follow the card's, less the inset between them. */
	:where(.tour__inline) :global(.tour__picture) {
		border-radius: max(0px, calc(var(--so-radius-lg) - var(--so-space-lg)));
	}
	/* On a phone the pictures are the steps' own; the stage holds them from tablet up. */
	.tour__stage {
		display: none;
	}

	/* Keep every picture with its text in print, without scripts and in narrow columns.
	   A partial set stays inline too, so no step opens onto an empty stage. */
	@media screen {
		@container walkthrough (width >= 45rem) {
			:where(:global(.so-js)) .tour__layout:where(.tour__layout--staged) {
				grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12)) minmax(0, 1fr);
				/* The last row takes any height the picture has over the words and steps beside it. */
				grid-template-rows: auto minmax(0, 1fr);
				align-items: start;
				max-width: none;
			}
			.tour__steps:where(:first-child) {
				grid-row: 1 / -1;
			}
			:where(:global(.so-js) .tour__layout--staged) .tour__inline {
				display: none;
			}
			:where(:global(.so-js)) .tour__stage {
				display: block;
				grid-area: 1 / 2 / -1;
				min-width: 0;
			}
			.tour__stage:where(.tour__stage--sticky) {
				position: sticky;
				/* A tall image scrolls until its foot is in view. */
				inset-block-start: min(
					var(--so-header-offset, 4.5rem) + var(--so-space-md),
					100svh - var(--tour-height, 0px) - var(--so-space-md)
				);
			}
			:where(:global(.so-js) .tour--layout-media-first) .tour__layout:where(.tour__layout--staged) {
				grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12));
			}
			:where(.tour--layout-media-first .tour__layout--staged) :is(.tour__intro, .tour__steps) {
				grid-column: 2;
			}
			:where(:global(.so-js) .tour--layout-media-first) .tour__stage {
				grid-column: 1;
			}
			.tour__lead {
				margin-block-start: var(--so-space-md);
			}
		}
	}
	@container walkthrough (width < 18rem) {
		.tour__trigger {
			padding-inline: var(--so-space-md);
			gap: var(--so-space-xs);
		}
		.tour__details {
			padding-inline: var(--so-space-md);
		}
	}
	@media print {
		.tour__steps {
			display: block;
		}
		.tour__step {
			background: var(--so-color-surface);
			color: var(--so-color-text);
			break-inside: avoid;
		}
		.tour__entry::details-content {
			content-visibility: visible;
			display: block;
		}
		.tour__mark {
			display: none;
		}
		.tour__text {
			color: inherit;
		}
	}
</style>
