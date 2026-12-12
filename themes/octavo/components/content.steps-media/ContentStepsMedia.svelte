<script>
	/**
	 * Numbered tour: ruled steps that open one at a time beside a fixed 3:2 picture.
	 *
	 * The strong move: the steps are a ruled, numbered list whose open step takes the strong rule, its number in the
	 * brand colour and its description beneath, while the picture beside it changes on a stage of one fixed ratio, so
	 * choosing a step never moves the page. The steps are disclosure buttons: `aria-expanded` says which is open, and
	 * closed text takes so-state-off so it still prints and still shows without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A walk through one issue',
		heading = 'Where to start, and where to stop',
		headingLevel = 'h2',
		lead = 'Every issue is built in the same order. Choose a part to see what it holds and why it sits where it does.',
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
	const controls = (step) => [has(step.description) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each steps as step (step.id)}
			<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
				<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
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
					{#each steps as step (step.id)}
						<li class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}>
							<SoLink
								data-so-text={so_text?.('steps.title', step.id)}
								appearance="plain"
								so_control
								class={['tour__trigger', so_o?.stepTitle]}
								onclick={() => (chosen = step.id)}
								aria-expanded={open === step.id}
								aria-disabled={open === step.id ? 'true' : undefined}
								aria-controls={controls(step)}
							>{step.title}</SoLink>
							{#if has(step.description)}
								<p
									data-so-text={so_text?.('steps.description', step.id)}
									id={detailsId(step)}
									class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, open !== step.id && 'so-state-off']}
								>{@render prose(step.description)}</p>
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
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--tour-rule: var(--so-color-border);
		--tour-muted: var(--so-color-muted);
		--tour-kicker: var(--so-color-brand);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tour-rule: var(--so-color-border);
		--tour-muted: var(--so-color-muted);
		--tour-kicker: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-rule: color-mix(in srgb, currentColor 30%, transparent);
		--tour-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--tour-kicker: var(--so-color-accent);
	}

	.tour {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.tour__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.tour__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--tour-kicker);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.tour__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * The Layout's split: how many of twelve columns the steps take beside the picture. Stacked below tablet; from
	 * there, each takes its share of what the gap leaves.
	 */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		row-gap: var(--so-space-xl);
	}
	.tour__steps {
		counter-reset: tour;
		min-width: 0;
		border-block-end: 1px solid var(--tour-rule);
	}
	.tour__step {
		counter-increment: tour;
		min-width: 0;
		padding-inline-start: 3rem;
		border-block-start: 1px solid var(--tour-rule);
	}
	/* The open step takes the strong rule above it. */
	.tour__step:where(:has(:global([aria-expanded='true']))) {
		border-block-start-color: currentColor;
	}
	:where(.tour__step) :global(.tour__trigger) {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
		min-height: 3.25rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
		color: var(--tour-muted);
	}
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true'])) {
		color: inherit;
	}
	/* The number sits in the padding at the step's start. */
	:where(.tour__step) :global(.tour__trigger)::before {
		content: counter(tour);
		position: absolute;
		inset-inline-start: -3rem;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
	}
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true']))::before {
		color: var(--tour-kicker);
	}
	.tour__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 28em;
		margin-block-end: var(--so-space-md);
	}
	.tour__stage {
		min-width: 0;
	}
	.tour__figure {
		margin: 0;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}

	@media (min-width: 768px) {
		.tour__layout {
			display: flex;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.tour__layout) > .tour__steps {
			flex: var(--tour-split) 1 0;
		}
		:where(.tour__layout) > .tour__stage {
			flex: calc(12 - var(--tour-split)) 1 0;
		}
	}
</style>
