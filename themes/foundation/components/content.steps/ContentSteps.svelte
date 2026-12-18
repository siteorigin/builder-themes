<script>
	/** A process in order. Only steps with content advance the count. */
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
		markerStyle = 'icon',
		actionStyle = 'primary',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !has(steps) && !(has(actionLabel) && has(actionLink))}
	data-marker={markerStyle}
	data-editing={so_editing || undefined}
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
				{#each steps as item (item.id)}
					{#if so_editing || has(item.title) || has(item.description) || has(item.timing) || (has(item.linkLabel) && has(item.link))}
						<li class={['steps__step', so_o?.step, so_oi?.[item.id]?.step]}>
							{#if markerStyle !== 'none'}
								<div class="steps__track" aria-hidden="true">
									<div class={['steps__marker', so_o?.marker, so_oi?.[item.id]?.marker]}>
										{#if markerStyle === 'icon'}<SoIcon name={item.icon} />{/if}
									</div>
								</div>
							{/if}
							<div class="steps__body">
								{#if has(item.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', item.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[item.id]?.stepTitle]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.timing)}
									<p data-so-text={so_text?.('steps.timing', item.id)} class={['steps__timing', so_o?.timing, so_oi?.[item.id]?.timing]}>{@render prose(item.timing)}</p>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('steps.description', item.id)} class={['steps__text', so_o?.stepText, so_oi?.[item.id]?.stepText]}>{@render prose(item.description)}</p>
								{/if}
								{#if has(item.linkLabel) && (has(item.link) || so_editing)}
									<SoLink data-so-text={so_text?.('steps.linkLabel', item.id)} link={item.link} appearance="text" class={['steps__link', so_o?.stepLink, so_oi?.[item.id]?.stepLink]}>{item.linkLabel}</SoLink>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel) && (has(actionLink) || so_editing)}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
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

	/* The Container part. Its split is how many of twelve columns the heading takes beside the steps in the split layout. */
	.steps__inner {
		--steps-split: 5;
		container: process / inline-size;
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
		max-width: 34em;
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

	/* A column of steps, each marker beside its copy: on a phone and tablet, and beside the heading when split. */
	.steps:where(:not([data-editing], :has(.steps__intro, .steps__step, :global(.steps__action)))),
	.steps__list:where(:empty) {
		display: none;
	}
	.steps__list {
		--marker-size: max(2.5rem, 40px);
		counter-reset: step;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.steps__step {
		counter-increment: step;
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
		width: var(--marker-size);
		min-height: var(--marker-size);
		font-variant-numeric: tabular-nums;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-pill);
		font-size: var(--so-text-body-size);
		color: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) .steps__marker {
		color: var(--so-color-accent);
	}
	:where([data-marker="number"]) .steps__marker::before {
		content: counter(step, decimal-leading-zero);
	}
	.steps__body {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		min-width: 0;
	}
	/* Level with the middle of the marker. */
	.steps__title {
		margin-block-start: max(0px, (var(--marker-size) - 1lh) / 2);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.steps__timing {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
		margin-block-start: var(--so-space-xs);
	}
	:where(.steps--tone-inverse) .steps__timing {
		color: var(--so-color-accent);
	}
	:where(.steps__body) :global(.steps__link) {
		width: fit-content;
		max-width: 100%;
		min-height: 44px;
		justify-content: start;
		text-align: start;
		margin-block-start: var(--so-space-xs);
	}
	.steps__text {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.steps--tone-inverse) .steps__text {
		color: var(--so-color-on-inverse);
	}

	/* Down a phone or a tablet the hairline runs from each marker to the next. */
	/* A vertical thread connects the centres of successive markers. It stops
	   short of each ring, even if the reader has enlarged the text. */
	.steps__track {
		position: relative;
		align-self: stretch;
		align-items: start;
	}
	:where(.steps__step:not(:last-child)) .steps__track::before {
		content: '';
		position: absolute;
		inset-block: calc(var(--marker-size) + var(--so-space-xs)) calc(var(--so-space-xs) - var(--so-space-xl));
		inset-inline-start: calc(var(--marker-size) / 2);
		width: 1px;
		background: color-mix(in srgb, currentColor 22%, transparent);
	}

	:where(.steps--layout-timeline) .steps__list {
		max-width: var(--so-container-reading);
	}
	:where(.steps--layout-timeline) .steps__text {
		max-width: 38em;
	}

	/* In the index beside the heading, a rule separates each stage. */
	:where(.steps--layout-split) .steps__list {
		gap: 0;
	}
	:where(.steps--layout-split) .steps__step {
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.steps--layout-split) .steps__track::before,
	:where(.steps--layout-cards) .steps__track::before {
		content: none;
	}
	:where(.steps--layout-split) .steps__marker {
		border-color: transparent;
		border-radius: 0;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
	}
	/* On a wide split keep the large index at the start and the
	   illustration at the far edge. The icon returns to the start on a phone. */
	@container process (width >= 52rem) {
		:where(.steps--layout-split[data-marker="icon"]) .steps__step::before {
			content: counter(step) / '';
			min-width: 1em;
			font-family: var(--so-text-h2-family);
			font-size: calc(var(--so-text-h2-size) * 0.72);
			line-height: var(--marker-size);
			font-weight: var(--so-text-h2-weight);
			color: var(--so-color-brand);
		}
		:where(.steps--layout-split.steps--tone-inverse[data-marker="icon"]) .steps__step::before {
			color: var(--so-color-accent);
		}
		:where(.steps--layout-split[data-marker="icon"]) .steps__track {
			order: 1;
		}
	}
	:where(.steps--layout-cards) .steps__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	/* Keep four in pairs. With five, the last two share the full measure. */
	@container process (width >= 37rem) {
		:where(.steps--layout-cards) .steps__list:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.steps--layout-cards) .steps__step:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container process (width >= 57rem) {
		:where(.steps--layout-cards) .steps__list:where(:has(> :nth-child(3):last-child, > :nth-child(5))) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.steps--layout-cards .steps__list:has(> :nth-child(3):last-child, > :nth-child(5))) .steps__step {
			grid-column: span 2;
		}
		:where(.steps--layout-cards .steps__list:has(> :nth-child(5):last-child)) .steps__step:where(:nth-last-child(-n+2)) {
			grid-column: span 3;
		}
	}
	:where(.steps--layout-cards) .steps__step {
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		flex-direction: column;
	}
	:where(.steps--layout-cards.steps--tone-inverse) .steps__step {
		border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		background: var(--so-color-inverse);
	}
	:where(.steps--layout-cards) .steps__body {
		width: 100%;
	}
	:where(.steps--layout-cards, [data-marker="none"]) .steps__title {
		margin-block-start: 0;
	}

	:where(.steps__inner) :global(.steps__action) {
		width: fit-content;
		max-width: 100%;
	}
	@container process (width < 32rem) {
		:where(.steps__inner) :global(.steps__action) {
			width: 100%;
		}
	}
	@container process (width < 22rem) {
		.steps__step {
			flex-direction: column;
			gap: var(--so-space-xs);
		}
		.steps__track::before {
			content: none;
		}
		.steps__title {
			margin-block-start: 0;
		}
		.steps__body {
			width: 100%;
		}
	}

	/* Four steps can share a line at laptop widths. Five or six need
	   more room. Keep text and actions on common rows, with no empty
	   spaces where a whole row has no dates or links. */
	@container process (width >= 52rem) {
		:where(.steps--layout-default) .steps__list {
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: repeat(5, auto);
			gap: 0 var(--so-space-xl);
		}
		:where(.steps--layout-default) .steps__step,
		:where(.steps--layout-default) .steps__body {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: 0;
			align-items: start;
		}
		:where(.steps--layout-default) .steps__step {
			grid-row: span 5;
		}
		:where(.steps--layout-default) .steps__body {
			grid-row: 2 / -1;
		}
		:where(.steps--layout-default) .steps__title {
			grid-row: 1;
			margin-block-start: 0;
		}
		:where(.steps--layout-default) .steps__timing {
			grid-row: 2;
		}
		:where(.steps--layout-default) .steps__text {
			grid-row: 3;
		}
		:where(.steps--layout-default .steps__body) :global(.steps__link) {
			grid-row: 4;
		}
		:where(.steps--layout-default) .steps__track {
			margin-block-end: var(--so-space-lg);
		}
		:where(.steps--layout-default .steps__step:not(:last-child)) .steps__track::before {
			inset-block: calc(var(--marker-size) / 2) auto;
			inset-inline: calc(var(--marker-size) + var(--so-space-xs)) calc(var(--so-space-xs) - var(--so-space-xl));
			height: 1px;
			width: auto;
		}
	}
	@container process (52rem <= width < 69rem) {
		:where(.steps--layout-default) .steps__list:where(:has(> :nth-child(5))) {
			grid-auto-flow: row;
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__step:where(:nth-child(n+4)) {
			margin-block-start: var(--so-space-xl);
		}
		:where(.steps--layout-default .steps__list:has(> :nth-child(5)) .steps__step:nth-child(3)) .steps__track::before {
			content: none;
		}
	}

	/* Both sides land on the site grid. Avoid reserving tracks for a
	   cleared list or introduction, and stack in a narrow slot. */
	@media (min-width: 1024px) {
		:where(.steps--layout-split) .steps__inner {
			--step-columns: max(2, var(--so-grid-columns));
			--step-line: calc(1 + round(max(1, min(var(--step-columns) - 1, var(--step-columns) * var(--steps-split) / 12)), 1));
			display: grid;
			grid-template-columns: repeat(var(--step-columns), minmax(0, 1fr));
			grid-auto-rows: auto;
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-split) .steps__side,
		:where(.steps--layout-split .steps__inner) :global(.steps__action) {
			grid-column: 1 / var(--step-line);
		}
		:where(.steps--layout-split) .steps__list {
			grid-column: var(--step-line) / -1;
			grid-row: 1 / span 2;
		}
		:where(.steps--layout-split) .steps__list:where(:first-child),
		:where(.steps--layout-split) .steps__side:where(:not(:has(~ .steps__list .steps__step))) {
			grid-column: 1 / -1;
			grid-row: auto;
		}
	}
	@container process (width < 52rem) {
		:where(.steps--layout-split) .steps__list,
		:where(.steps--layout-split) .steps__side,
		:where(.steps--layout-split .steps__inner) :global(.steps__action) {
			grid-column: 1 / -1;
			grid-row: auto;
		}
	}
</style>
