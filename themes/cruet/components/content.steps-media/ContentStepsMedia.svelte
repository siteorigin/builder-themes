<script>
	/**
	 * Steps with pictures, Cruet's way: a numbered list that reads like a menu's contents, ruled with dotted lines, beside
	 * a 4:3 picture on a paper mat. The move: the open step takes a heavy rule and a rust numeral while the others stay
	 * on dotted hairlines, and its picture sits on the mat beside it.
	 *
	 * One step is open at a time, the first until the visitor chooses another: its title is a button that opens its
	 * description and shows its picture. The closed ones take so-state-off rather than leaving the page, so they still
	 * print and still show without scripts.
	 *
	 * A step without a picture keeps the mat's shape as plain paper with a printer's ornament; with no picture in any
	 * step the mat is left out and the steps read alone at a reading measure.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The bake, start to finish',
		heading = 'How a loaf gets to the counter',
		headingLevel = 'h2',
		lead = 'Three stages, none of them rushed. Choose a step to see it.',
		steps,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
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
	/**
	 * With no picture in any step a visitor sees the steps alone, at a reading measure, and no empty mat; the editor
	 * keeps the mat to fill in.
	 */
	const stage = $derived(so_editing || (Array.isArray(steps) && steps.some((step) => has(step?.image))));
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), stage && pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each steps as step (step.id)}
			<figure class={['tour__figure', so_o?.pictureMat, open !== step.id && 'so-state-off']} id={pictureId(step)}>
				{#if has(step.image) || so_editing}
					<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
				{:else}
					<!-- A step without a picture among pictured ones keeps the mat's shape: plain paper with a printer's ornament. -->
					<span class="tour__blank" aria-hidden="true"><span class="tour__ornament"></span></span>
				{/if}
			</figure>
		{/each}
	</div>
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', 'so-container', so_o?.container]}>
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
			<div class={['tour__layout', !stage && 'tour__layout--bare', so_o?.layout]}>
				{#if stage && variant_layout === 'media-first'}{@render pictures()}{/if}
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
				{#if stage && variant_layout !== 'media-first'}{@render pictures()}{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.tour {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The section head: eyebrow, heading and lead, unruled (the masthead rule is kept for a page's key heads). */
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.tour__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.tour__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tour__lead {
		margin: 0;
		margin-block-start: var(--so-space-xs);
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.tour--tone-inverse) .tour__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/*
	 * The Steps and picture part's split: how many of twelve columns the steps take beside the picture. Side by side
	 * from tablet up, each its share of what the gap leaves; stacked below, the picture under the steps.
	 */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		gap: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		.tour__layout {
			display: flex;
			align-items: flex-start;
			gap: var(--so-space-2xl);
		}
		.tour__layout > :where(.tour__steps) {
			flex: var(--tour-split) 1 0;
			min-width: 0;
		}
		.tour__layout > :where(.tour__stage) {
			flex: calc(12 - var(--tour-split)) 1 0;
			min-width: 0;
		}
	}

	/* The steps: a ruled contents list. Closed steps sit on dotted hairlines; the open one takes the heavy rule. */
	.tour__steps {
		counter-reset: tour;
		--tour-ink: var(--so-color-olive, var(--so-color-muted));
		--tour-num: 2.5rem;
	}
	:where(.tour--tone-inverse) .tour__steps {
		--tour-ink: var(--so-color-accent);
	}
	.tour__step {
		counter-increment: tour;
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	:where(.tour__step:last-child) {
		border-block-end: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	:where(.tour__step) :global(.tour__trigger) {
		display: flex;
		align-items: baseline;
		inline-size: 100%;
		min-block-size: 3.25rem;
		padding-block: var(--so-space-md);
		padding-inline: 0;
		gap: var(--so-space-md);
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}
	/* The open step: a heavy rule under the dotted one, like a masthead. */
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true'])) {
		background-image: linear-gradient(currentColor, currentColor);
		background-repeat: no-repeat;
		background-size: 100% 2px;
		background-position: 0 0;
	}
	:where(.tour__step) :global(.tour__trigger)::before {
		content: counter(tour) / '';
		flex: none;
		inline-size: var(--tour-num);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--tour-ink);
		transition: color 160ms ease;
	}
	:where(.tour__step) :global(.tour__trigger)::after {
		content: '+' / '';
		margin-inline-start: auto;
		flex: none;
		font-family: var(--so-font-body);
		font-weight: var(--so-text-body-weight);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse .tour__step) :global(.tour__trigger)::after {
		color: inherit;
	}
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true']))::before {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true']))::after {
		content: '\2212' / '';
	}
	.tour__text {
		margin: 0;
		margin-inline-start: calc(var(--tour-num) + var(--so-space-md));
		padding-block-end: var(--so-space-lg);
		max-inline-size: 32em;
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__text {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger:where(:hover))::before {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}

	/* The picture: 4:3 on a thin paper mat, one frame whichever step is open. */
	.tour__figure {
		margin: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.tour--tone-inverse) .tour__figure {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.tour__figure) :global(.tour__picture) {
		inline-size: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.tour__figure) :global(.tour__picture:where(.so-img--placeholder)) {
		border: 1px dotted color-mix(in srgb, currentColor 30%, transparent);
	}
	:where(.tour__figure) :global(.tour__picture:where(.so-img--placeholder) svg) {
		opacity: 0.55;
	}
	.tour__blank {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		background: var(--so-color-background);
	}
	:where(.tour--tone-inverse) .tour__blank {
		background: none;
	}
	.tour__ornament {
		position: relative;
		inline-size: min(6rem, 50%);
		block-size: var(--so-space-sm);
		border-block: 1px solid color-mix(in srgb, currentColor 30%, transparent);
	}
	.tour__ornament::before {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline: 0;
		inline-size: 7px;
		block-size: 7px;
		margin-inline: auto;
		transform: translateY(-50%) rotate(45deg);
		background: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.tour--tone-inverse) .tour__ornament::before {
		background: var(--so-color-accent);
	}
	/* No pictures at all: the steps alone, at a reading measure. */
	.tour__layout--bare > :where(.tour__steps) {
		max-inline-size: 44rem;
	}
</style>
