<script>
	/**
	 * A numbered ledger of steps beside one mounted picture: the steps hang from an ink rule, parted by hairlines, each a
	 * serif numeral and a serif title; the open step's numeral turns to the brand colour and its description shows
	 * under it, and its picture fills the linen mat beside the list (above it on a phone, when the picture comes first).
	 *
	 * One step is open at a time, the first until the visitor chooses another: its title is a button that opens its
	 * description and shows its picture. The closed ones take so-state-off rather than leaving the page, so they still
	 * print and still show without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Your first year',
		heading = 'From a first conversation to a plan you can live by',
		headingLevel = 'h2',
		lead = 'What happens, and when, in the first twelve months of working with us.',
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
	const controls = (step) => [has(step.description) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each steps as step (step.id)}
			<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
				<SoImage image={step.image} sizes="(min-width: 768px) 50vw, 100vw" class={['tour__picture', so_o?.picture]} />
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
					{#each steps as step, index (step.id)}
						<li class={['tour__step', open === step.id && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
							<span class="tour__numeral" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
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
	.tour {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.tour) {
		--tour-mark: var(--so-color-brand);
		--tour-mat: var(--so-color-surface-alt);
		--tour-rule: var(--so-color-border);
	}
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tour-mat: var(--so-color-background);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-mark: var(--so-color-accent);
		--tour-mat: color-mix(in srgb, currentColor 8%, transparent);
		--tour-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.tour__inner {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.tour__intro {
		max-width: 44rem;
	}
	.tour__eyebrow {
		color: var(--tour-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.tour__eyebrow) + .tour__heading {
		margin-block-start: var(--so-space-xs);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tour__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.tour__layout {
		--tour-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}

	/* The steps: an ink rule at the head, a hairline under each, the numeral in a column of its own. */
	.tour__steps {
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.tour__step {
		display: grid;
		grid-template-columns: 3rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--tour-rule);
	}
	.tour__numeral {
		color: color-mix(in srgb, currentColor 55%, transparent);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: lining-nums tabular-nums;
	}
	:where(.tour__step--open) .tour__numeral {
		color: var(--tour-mark);
	}
	:where(.tour__step) :global(.tour__trigger) {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
		text-decoration: none;
	}
	.tour__text {
		grid-column: 2;
		max-width: 32em;
		padding-block-end: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger:where(:hover)) {
			color: var(--tour-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	/* The mount: a linen mat inside a hairline, the open step's picture square-cornered within it. */
	.tour__stage {
		min-width: 0;
		padding: var(--so-space-md);
		border: 1px solid var(--tour-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--tour-mat);
	}
	.tour__figure {
		margin: 0;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	@media (min-width: 768px) {
		.tour__layout {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-grid-gutter);
		}
		.tour__steps {
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--tour-split) / 12);
		}
		.tour__stage {
			position: sticky;
			inset-block-start: var(--so-space-lg);
			flex: 1 1 0;
		}
	}
	@media (min-width: 1024px) {
		.tour__step {
			grid-template-columns: 4rem minmax(0, 1fr);
		}
	}
</style>
