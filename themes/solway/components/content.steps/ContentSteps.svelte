<script>
	/**
	 * The first-visit steps: three or four numbered stages joined by a hairline, each with a title, a short description
	 * and, when it has one, a preparation note ("Bring a list of medicines", "Allow an hour"). A row at desktop, a vertical
	 * timeline on a phone, and in the Beside the heading layout. A closing action follows. The numbers are the list's own
	 * (an ordered list), drawn in a marker; a step may give an icon instead.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What to expect at your first appointment',
		headingLevel = 'h2',
		lead = 'Knowing what happens can make the first visit easier. Here is how it goes.',
		steps,
		showIcons = false,
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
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

	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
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
		{#if has(steps) || has(actionLabel)}
			<div class={['steps__body', so_o?.body]}>
				{#if has(steps)}
					<ol class="steps__list">
						{#each steps as step, i (step.id)}
							<li class="steps__step">
								<span class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>
									{#if showIcons && has(step.icon)}<SoIcon name={step.icon} />{:else}<span class="steps__number" aria-hidden="true">{i + 1}</span>{/if}
								</span>
								<div class="steps__copy">
									<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
									{#if has(step.description)}
										<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
									{/if}
									{#if has(step.note)}
										<p data-so-text={so_text?.('steps.note', step.id)} class={['steps__note', so_o?.stepNote, so_oi?.[step.id]?.stepNote]}>{@render prose(step.note)}</p>
									{/if}
								</div>
							</li>
						{/each}
					</ol>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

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
	}
	.steps__lead {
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
	:where(.steps--tone-inverse) .steps__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.steps__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* The steps are a vertical timeline on a phone (and in the Beside the heading layout): a marker at the start of each
	   step, a hairline running down from it to the next. */
	.steps__list {
		display: flex;
		flex-direction: column;
		width: 100%;
	}
	.steps__step {
		position: relative;
		padding-inline-start: calc(2.5rem + var(--so-space-md));
	}
	.steps__step:where(:not(:last-child)) {
		padding-block-end: var(--so-space-xl);
	}
	.steps__step:where(:not(:last-child))::after {
		content: '';
		position: absolute;
		inset-inline-start: calc(1.25rem - 0.5px);
		inset-block: calc(2.5rem + var(--so-space-xs)) var(--so-space-xs);
		width: 1px;
		background: color-mix(in srgb, currentColor 24%, transparent);
	}
	.steps__marker {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		/* The same accent wash as the hero's fact tiles: the steps and the practical strip read as one family. */
		color: var(--so-color-brand-strong);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		border: 1px solid color-mix(in srgb, var(--so-color-brand) 30%, transparent);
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
		border-color: var(--so-color-accent);
	}

	.steps__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-2xs);
		min-width: 0;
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
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* The preparation note: a small line set off by a short rule at its start, so "bring" and "allow" are found without
	   reading the description, and it reads as a note rather than a box. */
	.steps__note {
		max-width: 30em;
		margin-block-start: var(--so-space-xs);
		padding-inline-start: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		border-inline-start: 2px solid color-mix(in srgb, var(--so-color-brand) 55%, transparent);
	}
	:where(.steps--tone-inverse) .steps__note {
		border-inline-start-color: color-mix(in srgb, var(--so-color-on-inverse) 45%, transparent);
	}

	/* From desktop the steps run in a row, the hairline passing through the markers from one step to the next. Five steps
	   or more stay a timeline: a row of them is too narrow to read. */
	@media (min-width: 1024px) {
		:where(.steps--layout-default) .steps__list:where(:not(:has(.steps__step:nth-child(5)))) {
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.steps--layout-default .steps__list:not(:has(.steps__step:nth-child(5)))) .steps__step {
			padding-inline-start: 0;
			padding-block-end: 0;
			padding-block-start: calc(2.5rem + var(--so-space-md));
		}
		:where(.steps--layout-default .steps__list:not(:has(.steps__step:nth-child(5)))) .steps__step:where(:not(:last-child))::after {
			inset-block: calc(1.25rem - 0.5px) auto;
			inset-inline: calc(2.5rem + var(--so-space-xs)) calc(var(--so-space-xl) * -1 + var(--so-space-xs));
			width: auto;
			height: 1px;
		}
		:where(.steps--layout-default .steps__list:not(:has(.steps__step:nth-child(5)))) .steps__copy {
			padding-block-start: 0;
		}
	}

	/* Beside the heading: from desktop the introduction is a rail and the timeline stays vertical beside it. */
	.steps__inner {
		--steps-split: 4;
	}
	@media (min-width: 1024px) {
		:where(.steps--layout-split) .steps__inner {
			flex-direction: row;
			gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-split) .steps__intro {
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--steps-split) / 12);
			min-width: 0;
			max-width: none;
		}
		:where(.steps--layout-split) .steps__body {
			flex: 1 1 0;
			padding-inline-start: var(--so-space-xl);
		}
	}
</style>
