<script>
	/**
	 * The first-visit steps with a picture: the stages of a visit as a numbered, hairline-joined list beside a framed 3:2
	 * picture. Choosing a step opens its description and preparation note and shows its own picture (the first is open
	 * until another is chosen). Closed steps take so-state-off rather than leaving the page, so they still print and
	 * still show without scripts. A step with no picture shows the stage's quiet frame, so switching never moves the page.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'A walk through your first visit',
		headingLevel = 'h2',
		lead = 'Choose a stage to see what happens and what to bring.',
		steps,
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
	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const open = $derived(activeItem(steps, chosen, 0));
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const hasDetails = (step) => has(step.description) || has(step.note);
	/** What a step's button opens: its description and note, when it has them, and its picture. */
	const controls = (step) => [hasDetails(step) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', 'so-surface', so_o?.stage]}>
		{#each steps as step (step.id)}
			<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
				<SoImage image={step.image} sizes="auto, 100vw" fallbackAlt="" class={['tour__picture', so_o?.picture]} />
			</figure>
		{/each}
	</div>
{/snippet}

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
		{#if has(steps)}
			<div class={['tour__layout', so_o?.layout]}>
				{#if variant_layout === 'media-first'}{@render pictures()}{/if}
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step, i (step.id)}
						<li class={['tour__step', open === step.id && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
							<button
								type="button"
								class="tour__trigger"
								onclick={() => (chosen = step.id)}
								aria-expanded={open === step.id}
								aria-disabled={open === step.id ? 'true' : undefined}
								aria-controls={controls(step)}
							>
								<span class="tour__marker" aria-hidden="true">{i + 1}</span>
								<span data-so-text={so_text?.('steps.title', step.id)} class={['tour__title', so_o?.stepTitle]}>{step.title}</span>
							</button>
							{#if hasDetails(step)}
								<div id={detailsId(step)} class={['tour__details', open !== step.id && 'so-state-off']}>
									{#if has(step.description)}
										<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
									{/if}
									{#if has(step.note)}
										<p data-so-text={so_text?.('steps.note', step.id)} class={['tour__note', so_o?.stepNote, so_oi?.[step.id]?.stepNote]}>{@render prose(step.note)}</p>
									{/if}
								</div>
							{/if}
						</li>
					{/each}
				</ol>
				{#if variant_layout !== 'media-first'}{@render pictures()}{/if}
			</div>
		{/if}
	</div>
</section>

<style>
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tour__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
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
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Steps and picture part's split: how many of twelve columns the steps take beside the picture, from tablet up,
	   each its share of what the gap leaves; stacked below, the steps first. */
	.tour__layout {
		--tour-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		.tour__layout {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-2xl);
		}
		:where(.tour__layout) > .tour__steps {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12);
			min-width: 0;
		}
		:where(.tour__layout) > .tour__stage {
			flex: 1 1 0;
			min-width: 0;
		}
	}

	/* The steps: a vertical timeline, a hairline joining each marker to the next. The open step's marker is filled. */
	.tour__steps {
		display: flex;
		flex-direction: column;
	}
	.tour__step {
		position: relative;
	}
	.tour__step:where(:not(:last-child)) {
		padding-block-end: var(--so-space-md);
	}
	.tour__step:where(:not(:last-child))::after {
		content: '';
		position: absolute;
		inset-inline-start: calc(1.25rem - 0.5px);
		inset-block: calc(2.625rem + 3px) 3px;
		width: 1px;
		background: color-mix(in srgb, currentColor 24%, transparent);
	}
	/* A gap the owner opens between the steps is carried across: two empty rows with the list's own gap between them are as
	   tall as that gap, and nothing at all without one. */
	.tour__step:where(:not(:last-child)) {
		row-gap: inherit;
	}
	.tour__step:where(:not(:last-child))::before {
		content: '';
		position: absolute;
		inset-inline-start: calc(1.25rem - 0.5px);
		inset-block-start: calc(100% - 3px);
		display: grid;
		grid-template-rows: 0 0;
		row-gap: inherit;
		width: 1px;
		background: color-mix(in srgb, currentColor 24%, transparent);
	}
	.tour__trigger {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		width: 100%;
		min-height: 2.75rem;
		padding: 0;
		margin: 0;
		color: inherit;
		background: none;
		border: 0;
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	.tour__marker {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		color: var(--so-color-brand);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-brand);
		border-radius: calc(var(--so-radius-lg) * 4);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		font-variant-numeric: tabular-nums;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.tour__step--open) .tour__marker {
		color: var(--so-color-on-brand);
		background: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__marker {
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		border-color: var(--so-color-accent);
	}
	:where(.tour--tone-inverse .tour__step--open) .tour__marker {
		color: var(--so-color-inverse);
		background: var(--so-color-accent);
	}
	.tour__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.tour__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs) var(--so-space-md);
		padding-inline-start: calc(2.5rem + var(--so-space-md));
	}
	:where(.tour__step:last-child) .tour__details {
		padding-block-end: 0;
	}
	.tour__text {
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.tour__note {
		max-width: 30em;
		padding: var(--so-space-xs) var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		background: color-mix(in srgb, var(--so-color-brand) 9%, transparent);
		border-radius: var(--so-radius-sm);
	}
	:where(.tour--tone-inverse) .tour__note {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, transparent);
	}
	@media (hover: hover) {
		:where(.tour__trigger:hover) .tour__title {
			color: var(--so-color-brand);
		}
		:where(.tour--tone-inverse) :where(.tour__trigger:hover) .tour__title {
			color: var(--so-color-accent);
		}
	}

	/* The stage: a thin mat round a 3:2 picture, the same for every step, so choosing one moves nothing. */
	.tour__stage {
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
	}
	.tour__figure {
		margin: 0;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs) - 1px);
	}
	/* A step with no picture keeps the frame, quietly: the same 3:2, in the theme's tint. */
	:where(.tour__figure) :global(.so-img--placeholder) {
		min-height: 0;
		border: 0;
		background: var(--so-color-surface-alt);
	}
</style>
