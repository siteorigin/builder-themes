<script>
	/**
	 * Numbered steps on one rule.
	 *
	 * The strong move: the whole process hangs from a single strong rule, each step opening with its number set large in
	 * the headline face (a counter, so a reorder renumbers it), a sans title and serif text. In a row on desktop; as
	 * ruled rows on a phone and in the "Heading beside steps" layout. A step with an icon shows it in place of its number.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'For contributors',
		heading = 'How a piece gets into the magazine',
		headingLevel = 'h2',
		lead = 'A plain route with no surprises, from the first paragraph to the printed page.',
		steps,
		firstNumber = 1,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_marker = 'number',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const visible = (step) => has(step?.title) || has(step?.description);
	const count = $derived(Array.isArray(steps) ? steps.filter(visible).length : 0);
	const first = $derived(Math.max(1, Math.trunc(firstNumber) || 1));
	const iconOf = (step) => variant_marker === 'auto' && has(step.icon);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || count || action || so_editing}
	<section
		class={[
			'steps', 'so-section', `steps--tone-${variant_tone}`,
			hasIntro && (count || action) && variant_layout === 'split' && 'steps--layout-split',
			variant_layout === 'default' && 'steps--layout-default', variant_marker === 'folio' && 'steps--folio', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['steps__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['steps__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if count || action}
				<div class={['steps__body', so_o?.body]}>
					{#if count}
						<ol role="list" start={first} style:--steps-start={first - 1} class={['steps__list', so_o?.list]}>
							{#each steps as step (step.id)}
								{#if visible(step)}
									<li class={['steps__step', iconOf(step) && 'steps__step--icon', so_o?.step, so_oi?.[step.id]?.step]}>
										<span aria-hidden="true" class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}>{#if iconOf(step)}<SoIcon name={step.icon} />{/if}</span>
										{#if has(step.title)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
										{/if}
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
									</li>
								{/if}
							{/each}
						</ol>
					{/if}
					{#if action}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.steps--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--steps-rule: var(--so-color-border);
		--steps-muted: var(--so-color-muted);
		--steps-kicker: var(--so-color-brand);
	}
	:where(.steps--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--steps-rule: var(--so-color-border);
		--steps-muted: var(--so-color-muted);
		--steps-kicker: var(--so-color-brand);
	}
	:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--steps-rule: color-mix(in srgb, currentColor 30%, transparent);
		--steps-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--steps-kicker: var(--so-color-accent);
	}

	.steps {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.steps__inner {
		--steps-split: 5;
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.steps__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.steps__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--steps-kicker);
	}
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.steps__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	.steps__body {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
	}
	/* The one rule the process hangs from. */
	.steps__list {
		counter-reset: steps var(--steps-start, 0);
		list-style: none;
		padding: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		border-block-start: 1px solid currentColor;
	}
	/* Rows (phone, and the split layout): the number at the start, the step beside it, a hairline between. */
	.steps__step {
		counter-increment: steps;
		display: grid;
		grid-template-columns: 3.5rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
		padding-block: var(--so-space-md);
	}
	:where(.steps__step) + .steps__step {
		border-block-start: 1px solid var(--steps-rule);
	}
	.steps__marker {
		grid-row: 1 / span 2;
		min-width: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--steps-kicker);
	}
	.steps__marker::before {
		content: counter(steps);
	}
	:where(.steps--folio) .steps__marker::before {
		content: counter(steps, decimal-leading-zero);
	}
	:where(.steps__step--icon) .steps__marker::before {
		content: none;
	}
	:where(.steps__marker) > :global(.so-icon) {
		width: 1.75rem;
		height: 1.75rem;
	}
	.steps__title,
	.steps__text {
		grid-column: 2;
	}
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.steps__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 30em;
		margin-block-start: var(--so-space-xs);
	}


	@container (min-width: 48rem) {
		:where(.steps--layout-default) .steps__list {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.steps--layout-default) .steps__list:where(:has(:nth-child(5))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.steps--layout-default) .steps__step {
			grid-template-columns: minmax(0, 1fr);
			padding-block: var(--so-space-md) var(--so-space-lg);
		}
		:where(.steps--layout-default) :where(.steps__step) + .steps__step {
			border-block-start: 0;
		}
		:where(.steps--layout-default) .steps__marker {
			grid-row: auto;
			margin-block-end: var(--so-space-xs);
		}
		:where(.steps--layout-default) :is(.steps__title, .steps__text) {
			grid-column: 1;
		}
	}
	@container (min-width: 64rem) {
		:where(.steps--layout-split) .steps__inner {
			--steps-columns: max(2, var(--so-grid-columns));
			--steps-span: round(max(1, min(var(--steps-columns) - 1, var(--steps-columns) * var(--steps-split) / 12)), 1);
			grid-template-columns: repeat(var(--steps-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__intro {
			grid-column: 1 / span var(--steps-span);
			/* Leave the last track clear inside the wider rail, keeping the divider on the gutter. */
			--steps-inset: clamp(0, var(--steps-span) - 3, 1);
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--steps-inset) / var(--steps-span));
			max-width: none;
		}
		:where(.steps--layout-split) .steps__body {
			grid-column: calc(var(--steps-span) + 1) / -1;
		}
	}
</style>
