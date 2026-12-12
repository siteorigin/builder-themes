<script>
	/**
	 * Steps with pictures, plain: an eyebrow, a heading and supporting copy, then a numbered list of steps and a picture
	 * for each (the pictures first with Picture first). It keeps the contract and carries no design: redesign it in the
	 * theme's own language.
	 *
	 * One step is open at a time, the first until the visitor chooses another: its title is a button that opens its
	 * description and shows its picture. The closed ones take so-state-off rather than leaving the page, so they still
	 * print and still show without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'On the job',
		heading = 'What happens when we arrive',
		headingLevel = 'h2',
		lead = 'Every visit follows the same short routine.',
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
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), (so_text || step.image?.src) && pictureId(step)].filter(Boolean).join(' ') || undefined;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- Published, a step with no picture shows none, and steps with no pictures at all leave the stage out: the steps take
     the width. The editor keeps every slot to fill. -->
{#snippet pictures()}
	{#if so_text || steps.some((step) => step.image?.src)}
		<div class={['tour__stage', so_o?.stage]}>
			{#each steps as step (step.id)}
				{#if so_text || step.image?.src}
					<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
						<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
					</figure>
				{/if}
			{/each}
		</div>
	{/if}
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
	/*
	 * Purlin's steps with pictures: a ruled, numbered list where the chosen step is marked by a brand rule above it and
	 * opens its copy, with its picture beside the list from 768 px. Closed steps and pictures leave the page only while
	 * scripts run.
	 */
	:where(.tour--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.tour--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.tour--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --tour-rule: color-mix(in srgb, currentColor 24%, transparent); --tour-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.tour { align-content: center; padding-block: var(--so-space-section); }
	.tour__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.tour__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.tour__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.tour__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.tour__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tour-quiet, var(--so-color-muted));
	}

	.tour__layout { --tour-split: 6; display: grid; row-gap: var(--so-space-xl); min-width: 0; }
	.tour__steps { display: grid; align-content: start; margin: 0; padding: 0; list-style: none; counter-reset: tour; border-block-end: 1px solid var(--tour-rule, var(--so-color-border)); }
	.tour__step {
		position: relative;
		display: grid;
		grid-template-columns: 3.25rem minmax(0, 1fr);
		align-items: start;
		min-width: 0;
		border-block-start: 1px solid var(--tour-rule, var(--so-color-border));
		counter-increment: tour;
	}
	.tour__step::before {
		content: counter(tour, decimal-leading-zero);
		content: counter(tour, decimal-leading-zero) / '';
		grid-column: 1;
		grid-row: 1;
		padding-block-start: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.tour__step) :global(.tour__trigger) {
		grid-column: 2;
		display: block;
		width: 100%;
		min-height: 44px;
		padding: var(--so-space-md) 0 var(--so-space-xs);
		border: 0;
		background: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-align: start;
		text-decoration: none;
		color: var(--tour-quiet, var(--so-color-muted));
		cursor: pointer;
	}
	:where(.tour__step) :global(.tour__trigger):where([aria-expanded='true']) { color: inherit; }
	:where(.tour__step) :global(.tour__trigger)::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-start: -1px;
		height: 3px;
		background: var(--so-surface-ink, var(--so-color-brand));
		opacity: 0;
	}
	:where(.tour__step) :global(.tour__trigger):where([aria-expanded='true'])::before { opacity: 1; }
	.tour__text { grid-column: 2; max-width: 32em; margin: 0; padding-block-end: var(--so-space-md); font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: var(--tour-quiet, var(--so-color-muted)); }
	.tour__stage { display: grid; min-width: 0; }
	.tour__figure { margin: 0; min-width: 0; overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	:where(.tour__figure) :global(.tour__picture) { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
	:where(.tour__figure) :global(img.tour__picture) { display: block; }

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.tour__step) :global(.tour__trigger)::before { transition: opacity 150ms ease; }
		:where(.tour__step) :global(.tour__trigger) { transition: color 150ms ease; }
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger):where(:hover) { color: inherit; }
	}
	@media (min-width: 768px) {
		.tour__layout { display: flex; align-items: flex-start; column-gap: var(--so-space-2xl); }
		.tour__steps { flex: var(--tour-split) 1 0; min-width: 0; }
		.tour__stage { flex: calc(12 - var(--tour-split)) 1 0; min-width: 0; position: sticky; inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md)); }
	}
	@media (forced-colors: active) { .tour__eyebrow::before { background: Highlight; } :where(.tour__step) :global(.tour__trigger)::before { background: Highlight; } }
</style>
