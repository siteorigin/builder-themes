<script>
	/**
	 * The first-visit steps, set out like an itinerary: each stage a row on a timeline, its number on the line, a short
	 * "when" ("Before you come", "On the day"), a title and a sentence or two, and, when the stage has one, a "Good to
	 * know" note in a small tinted cell: what to bring, how long to allow, what you can say no to. Where the steps have
	 * room the notes stand in a column of their own beside them, so reading down that column alone is the list of what to
	 * prepare; across a page's width the whens take a column of their own before the line, like an itinerary's times.
	 * Beside the heading puts the introduction in a rail at the start; Across sets up to four stages side by side,
	 * their notes on one line at the foot. A closing action follows the last stage. The numbers are the
	 * list's own (an ordered list), drawn in a marker; a step may give an icon instead. A stage with nothing to show is
	 * left out, and steps with none are left out of the page; the editor's Edit (so_editing) keeps them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What to expect at your first appointment',
		headingLevel = 'h2',
		lead = 'Here’s what to bring, who you’ll meet and how long to allow.',
		steps,
		noteLabel = 'Good to know',
		showIcons = false,
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_notes = 'panel',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none; with no
	 * section heading the titles take its level themselves.
	 */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A stage with something to show: a when, a title, words or a note. */
	const usable = (step) => has(step?.when) || has(step?.title) || has(step?.description) || has(step?.note);
	/** The stages a visitor sees, numbered among themselves; in the editor's Edit every stage stays, so an empty one can be filled. */
	const shown = $derived((Array.isArray(steps) ? steps : []).filter((step) => so_editing || usable(step)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- Steps with no stage to show are left out of the page, introduction and action and all; in Edit they stay to be
     filled. -->
{#if shown.length || so_editing}
<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, `steps--notes-${variant_notes}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length || hasAction}
			<div class={['steps__body', so_o?.body]}>
				{#if shown.length}
					<!-- role="list": the reset's list-style: none would otherwise cost the list its count in Safari. -->
					<ol role="list" style:--steps-across={shown.length >= 5 ? 3 : shown.length}
						class={['steps__list', shown.length > 1 && 'steps__list--several', shown.some((step) => has(step.note)) && 'steps__list--noted', shown.some((step) => has(step.when)) && 'steps__list--timed']}>
						{#each steps ?? [] as step (step.id)}
							{#if shown.includes(step)}
								{@const i = shown.indexOf(step)}
								<li class={['steps__step', has(step.note) && 'steps__step--noted', so_o?.step, so_oi?.[step.id]?.step]}>
									<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>
										{#if showIcons && has(step.icon)}<SoIcon name={step.icon} />{:else}<span class="steps__number" aria-hidden="true">{i + 1}</span>{/if}
									</span>
									<div class="steps__copy">
										{#if has(step.when)}
											<p data-so-text={so_text?.('steps.when', step.id)} class={['steps__when', so_o?.stepWhen, so_oi?.[step.id]?.stepWhen]}>{@render prose(step.when)}</p>
										{/if}
										<!-- A stage kept for its when, words or note but with no title has no empty heading in the outline;
										     in Edit the heading stays, to be filled. -->
										{#if has(step.title) || so_editing}
											<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
										{/if}
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
									</div>
									{#if has(step.note)}
										<p class={['steps__note', so_o?.stepNote, so_oi?.[step.id]?.stepNote]}>
											{#if has(noteLabel)}<span data-so-text={so_text?.('noteLabel')} class="steps__note-label">{noteLabel}</span>{/if}
											<span data-so-text={so_text?.('steps.note', step.id)} class="steps__note-text">{@render prose(step.note)}</span>
										</p>
									{/if}
								</li>
							{/if}
						{/each}
					</ol>
				{/if}
				{#if hasAction}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.steps {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.steps:where(.steps--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.steps:where(.steps--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.steps__inner {
		--steps-split: 4;
		--steps-size: 2.5;
		--steps-marker: calc(var(--steps-size) * 1rem);
		--steps-when: 9.5rem;
		container: itinerary / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.steps__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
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
		text-wrap: balance;
	}
	.steps__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The steps and the action. The body is a size container, so the notes move beside the steps when the steps have
	   room, whichever layout and screen they are in. */
	.steps__body {
		container: steps-body / inline-size;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* The timeline: each stage a row, its marker at the start and a hairline running down from it to the next marker.
	   The stage's words sit beside the marker, and its note under them. */
	.steps__list {
		display: flex;
		flex-direction: column;
		width: 100%;
	}
	.steps__step {
		position: relative;
		display: grid;
		grid-template-columns: var(--steps-marker) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-sm);
		align-content: start;
	}
	.steps__step:where(:not(:last-child)) {
		padding-block-end: var(--so-space-xl);
	}
	.steps__step:where(:not(:last-child))::after {
		content: '';
		position: absolute;
		inset-inline-start: calc(var(--steps-marker) / 2 - 0.5px);
		inset-block: calc(var(--steps-marker) + var(--so-space-xs)) var(--so-space-xs);
		width: 1px;
		background: color-mix(in srgb, currentColor 30%, transparent);
	}
	.steps__marker {
		grid-column: 1;
		grid-row: 1;
		align-self: start;
		display: grid;
		place-items: center;
		width: var(--steps-marker);
		height: var(--steps-marker);
		/* The opening ground again: the numbers and the page's first colour read as one family. */
		color: var(--so-color-on-opening, var(--so-color-brand-strong));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		border-radius: calc(var(--so-radius-lg) * 4);
		font-size: var(--so-text-lead-size);
	}
	.steps__number {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	:where(.steps--tone-inverse) .steps__marker {
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		border: 1px solid var(--so-color-accent);
	}

	.steps__copy {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		/* The title's first line on the marker's middle. */
		padding-block-start: calc((var(--steps-marker) - var(--so-text-h3-size) * var(--so-text-h3-line-height)) / 2);
		min-width: 0;
	}
	/* When it happens: a short time-of-visit line over the title, the itinerary's clock. */
	.steps__when {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__when {
		color: var(--so-color-accent);
	}
	.steps__copy:where(:has(.steps__when)) {
		padding-block-start: 0;
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.steps__text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* Good to know: the stage's practical note in a small tinted cell, its label in the brand colour above it, so what to
	   bring and how long to allow are found without reading the descriptions. White on a soft ground, a soft tint on a
	   plain one, a faint lift on a dark one. */
	.steps__note {
		grid-column: 2;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 27em;
		padding: var(--so-space-sm) var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		background: color-mix(in srgb, var(--so-color-surface-alt) 75%, var(--so-color-surface));
		border-radius: var(--so-radius-sm);
	}
	:where(.steps--tone-muted) .steps__note {
		background: var(--so-color-surface);
	}
	:where(.steps--tone-inverse) .steps__note {
		background: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
	}
	.steps__note-label {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__note-label {
		color: var(--so-color-accent);
	}

	.steps:where(.steps--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.steps--tone-opening) :is(.steps__eyebrow, .steps__when, .steps__note-label) {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.steps--tone-opening) :is(.steps__marker, .steps__note) {
		background: color-mix(in srgb, currentColor 8%, transparent);
	}
	:where(.steps--tone-opening) :is(.steps__lead, .steps__text) {
		color: inherit;
	}
	:where(.steps--notes-plain) .steps__note {
		padding: 0;
		background: none;
	}
	/* The action starts on the stages' words, where the eye finishes reading. */
	:where(.steps__body) :global(.steps__action) {
		--steps-indent: calc(var(--steps-marker) + var(--so-space-md));
		margin-inline-start: var(--steps-indent);
		max-width: calc(100% - var(--steps-indent));
	}

	/* Room enough: the notes stand in a column of their own beside the stages, level with each stage's start, so the
	   column reads as the list of what to prepare. Across does the same wherever it falls back to a timeline (below
	   two columns, or with a single stage). The columns are the list's, shared by every stage through a subgrid:
	   the words take the width of the longest stage up to a reading measure, the notes a third of the rest at most, and
	   the two sit together at the start rather than at opposite edges. */
	@container steps-body (min-width: 40rem) {
		:where(.steps--layout-default, .steps--layout-split, .steps--layout-row) .steps__list:where(.steps__list--noted) {
			display: grid;
			grid-template-columns: var(--steps-marker) fit-content(32em) minmax(11rem, min(20rem, 32%));
			justify-content: start;
			column-gap: var(--so-space-xl);
		}
		:where(.steps--layout-default .steps__list--noted, .steps--layout-split .steps__list--noted, .steps--layout-row .steps__list--noted) .steps__step {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			column-gap: var(--so-space-xl);
		}
		:where(.steps--layout-default .steps__list--noted, .steps--layout-split .steps__list--noted, .steps--layout-row .steps__list--noted) .steps__note {
			grid-column: 3;
			grid-row: 1;
			align-self: start;
		}
		:where(.steps--layout-default .steps__body:has(.steps__list--noted), .steps--layout-split .steps__body:has(.steps__list--noted), .steps--layout-row .steps__body:has(.steps__list--noted)) :global(.steps__action) {
			--steps-indent: calc(var(--steps-marker) + var(--so-space-xl));
		}
	}

	/* Wide, with times: each stage's "when" moves out to a column of its own before the line, set against it, so
	   Rows reads like an itinerary across the page's width: when, the stage, what to know. The stage's words join the
	   list's grid (their box is display: contents) so the title stays on the marker's middle and the when beside it. */
	@container steps-body (min-width: 60rem) {
		:where(.steps--layout-default) .steps__list:where(.steps__list--timed) {
			display: grid;
			grid-template-columns: var(--steps-when) var(--steps-marker) fit-content(32em) minmax(11rem, min(20rem, 30%));
			justify-content: start;
			column-gap: var(--so-space-xl);
		}
		:where(.steps--layout-default .steps__list--timed) .steps__step {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			/* A taller note or when takes its extra height from the last row, never from between title and words. */
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-xl);
			row-gap: var(--so-space-xs);
		}
		:where(.steps--layout-default .steps__list--timed) .steps__copy {
			display: contents;
		}
		:where(.steps--layout-default .steps__list--timed) .steps__when {
			grid-column: 1;
			grid-row: 1 / span 3;
			padding-block-start: calc((var(--steps-marker) - var(--so-text-small-size) * var(--so-text-small-line-height)) / 2);
			text-align: end;
		}
		:where(.steps--layout-default .steps__list--timed) .steps__marker {
			grid-column: 2;
			grid-row: 1 / span 3;
		}
		:where(.steps--layout-default .steps__list--timed) .steps__title {
			grid-column: 3;
			grid-row: 1;
			padding-block-start: calc((var(--steps-marker) - var(--so-text-h3-size) * var(--so-text-h3-line-height)) / 2);
		}
		:where(.steps--layout-default .steps__list--timed) .steps__text {
			grid-column: 3;
			grid-row: 2;
		}
		:where(.steps--layout-default .steps__list--timed) .steps__note {
			grid-column: 4;
			grid-row: 1 / span 3;
			align-self: start;
		}
		:where(.steps--layout-default .steps__list--timed) .steps__step:where(:not(:last-child))::after {
			inset-inline-start: calc(var(--steps-when) + var(--so-space-xl) + var(--steps-marker) / 2 - 0.5px);
		}
		:where(.steps--layout-default .steps__body:has(.steps__list--timed)) :global(.steps__action) {
			--steps-indent: calc(var(--steps-when) + var(--steps-marker) + var(--so-space-xl) * 2);
		}
	}

	/* Across. Two to four stages share a line. Longer visits wrap after the third, with
	   the timeline breaking at the same point. Subgrids keep each line of notes aligned. */
	@container steps-body (min-width: 50rem) {
		:where(.steps--layout-row) .steps__list:where(.steps__list--several) {
			display: grid;
			grid-template-columns: repeat(var(--steps-across), minmax(0, 1fr));
			gap: var(--so-space-xl);
		}
		:where(.steps--layout-row .steps__list--several) .steps__step {
			grid-column: auto;
			grid-row: span 3;
			grid-template-rows: subgrid;
			grid-template-columns: minmax(0, 1fr);
			padding-block-end: 0;
			row-gap: var(--so-space-md);
		}
		:where(.steps--layout-row .steps__list--several) .steps__marker {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.steps--layout-row .steps__list--several) .steps__copy {
			grid-column: 1;
			grid-row: 2;
			padding-block-start: 0;
		}
		:where(.steps--layout-row .steps__list--several) .steps__note {
			grid-column: 1;
			grid-row: 3;
			align-self: stretch;
		}
		:where(.steps--layout-row .steps__list--several) .steps__step:where(:not(:last-child))::after {
			inset-block: calc(var(--steps-marker) / 2 - 0.5px) auto;
			inset-inline: calc(var(--steps-marker) + var(--so-space-xs)) calc(var(--so-space-xl) * -1 + var(--so-space-xs));
			width: auto;
			height: 1px;
		}
		:where(.steps--layout-row .steps__list:has(:nth-child(5))) .steps__step:where(:nth-child(3))::after {
			display: none;
		}
		:where(.steps--layout-row .steps__body:has(.steps__list--several)) :global(.steps__action) {
			--steps-indent: 0px;
		}
	}
	@container steps-body (width < 28rem) {
		:where(.steps__body) :global(.steps__action) {
			--steps-indent: 0px;
			width: 100%;
		}
	}

	/* A narrow placement must still leave room for the words beside each marker. */
	@media (min-width: 1024px) {
		:where(.steps--layout-split) .steps__inner {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-split) .steps__intro {
			flex: 1 0 max(min(100%, 18rem), (100% - var(--so-grid-gutter)) * var(--steps-split) / 12);
			min-width: 0;
			max-width: none;
		}
		:where(.steps--layout-split) .steps__body {
			flex: 1 1 min(100%, 23rem);
		}
		@container itinerary (width >= 52rem) {
			:where(.steps--layout-split) .steps__intro {
				flex-grow: 0;
			}
		}
	}
</style>
