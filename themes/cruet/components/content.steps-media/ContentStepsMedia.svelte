<script>
	/**
	 * Steps with pictures, Cruet's way: a numbered list that reads like a menu's contents, ruled with dotted lines, beside
	 * a 4:3 picture on a paper mat. The move: the open step takes a heavy rule and a rust numeral while the others stay
	 * on dotted hairlines, and its picture sits on the mat beside it.
	 *
	 * One step is open at a time unless the cook shows the whole guide: its title is a button that opens its
	 * description and shows its picture. The closed ones take so-state-off rather than leaving the page, so they still
	 * print and still show without scripts, each beside its own picture.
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
		lead = 'From the first mix to the first warm loaf, the dough has a night and a morning to itself.',
		steps,
		firstStep = 1,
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

	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const expandable = (step) => has(step.description) || has(step.image) || so_editing;
	const shown = $derived((steps ?? []).filter((step) => has(step.title) || expandable(step)));
	const choices = $derived(shown.filter(expandable));
	const interactive = $derived(variant_layout !== 'guide' && choices.length > 1);
	const open = $derived(activeItem(choices, chosen, Math.max(0, Math.floor(firstStep || 1) - 1)));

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

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!so_editing && !hasIntro && !shown.length}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro, !shown.length && 'tour__intro--alone']}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tour__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<div class={['tour__layout', !stage && 'tour__layout--bare', variant_layout !== 'guide' && 'tour__layout--split', so_o?.layout]}>
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps ?? [] as step, i (step.id)}
						{#if has(step.title) || expandable(step)}
							{@const toggle = interactive && expandable(step)}
							<li
								id={`${uid}-step-${itemKey(step.id)}`}
								style:--tour-index={i}
								class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}
							>
								{#if toggle}
									<SoLink
										data-so-text={so_text?.('steps.title', step.id)}
										appearance="plain"
										so_control
										class={['tour__title', 'tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
										onclick={() => (chosen = step.id)}
										aria-label={has(step.title) ? undefined : String(shown.indexOf(step) + 1)}
										aria-expanded={open === step.id}
										aria-disabled={open === step.id ? 'true' : undefined}
										aria-controls={controls(step)}
									>{step.title}</SoLink>
								{/if}
								<p
									data-so-text={so_text?.('steps.title', step.id)}
									class={['tour__title', 'tour__static', toggle && 'so-state-off', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
								>{step.title}</p>
								{#if has(step.description)}
									<p
										data-so-text={so_text?.('steps.description', step.id)}
										id={detailsId(step)}
										class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, toggle && open !== step.id && 'so-state-off']}
									>{@render prose(step.description)}</p>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
				{#if stage}
					<div class={['tour__stage', so_o?.stage]}>
						{#each steps ?? [] as step, i (step.id)}
							{#if has(step.image) || so_editing || (interactive && expandable(step))}
								<figure
									id={pictureId(step)}
									aria-labelledby={`${uid}-step-${itemKey(step.id)}`}
									style:--tour-index={i}
									class={[
										'tour__figure', so_o?.pictureMat, so_oi?.[step.id]?.pictureMat,
										interactive && open !== step.id && 'so-state-off',
										!has(step.image) && !so_editing && 'tour__figure--blank'
									]}
								>
									{#if has(step.image) || so_editing}
										<div class="tour__frame">
											<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
										</div>
									{:else}
										<span class="tour__blank" aria-hidden="true"><span class="tour__ornament"></span></span>
									{/if}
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
		text-wrap: balance;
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

	.tour__intro:where(.tour__intro--alone) {
		margin-block-end: 0;
	}

	/* In the guide, on narrow screens and on paper, each picture follows its own step. The editor still has one
	 * list and one stage to measure for the divider in the two-column view. */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-inline-size: var(--so-container-reading);
		counter-reset: tour;
	}
	.tour__steps,
	.tour__stage {
		display: contents;
	}
	.tour__step {
		order: calc(2 * var(--tour-index));
		min-inline-size: 0;
		break-inside: avoid;
	}
	.tour__figure {
		order: calc(2 * var(--tour-index) + 1);
		min-inline-size: 0;
		break-before: avoid;
		break-inside: avoid;
	}
	.tour__figure:where(.tour__figure--blank),
	:where(.tour__step) :global(.tour__trigger) {
		display: none;
	}
	@media screen {
		:global(:where(.so-js)) :where(.tour__step) :global(.tour__trigger) {
			display: flex;
		}
	}
	@media screen and (min-width: 768px) {
		:global(:where(.so-js)) .tour__layout:where(.tour__layout--split) {
			display: flex;
			align-items: flex-start;
			gap: var(--so-space-2xl);
			max-inline-size: none;
		}
		:global(:where(.so-js)) :where(.tour__layout--split) .tour__steps {
			display: block;
			flex: var(--tour-split) 1 0;
			min-width: 0;
		}
		:global(:where(.so-js)) :where(.tour__layout--split) .tour__stage {
			display: block;
			flex: calc(12 - var(--tour-split)) 1 0;
			min-width: 0;
		}
		:where(.tour--layout-media-first) .tour__stage {
			order: -1;
		}
		:global(:where(.so-js)) :where(.tour__layout--split) .tour__figure {
			display: block;
		}
	}

	/* The steps: a ruled contents list. Closed steps sit on dotted hairlines, the open one takes the heavy rule. */
	.tour__steps {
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
	:where(.tour__step) :global(.tour__title) {
		margin: 0;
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
		overflow-wrap: anywhere;
	}
	.tour__static {
		display: flex;
	}
	:where(.tour__step) :global(.tour__trigger) {
		cursor: pointer;
	}
	:where(.tour__step) :global(.tour__trigger:where([aria-disabled])) {
		cursor: default;
	}
	/* The open step: a heavy rule under the dotted one, like a masthead. */
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true'])) {
		background-image: linear-gradient(currentColor, currentColor);
		background-repeat: no-repeat;
		background-size: 100% 2px;
		background-position: 0 0;
	}
	:where(.tour__step) :global(.tour__title)::before {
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
		margin: 0 0 var(--so-space-lg);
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
	.tour__frame {
		overflow: hidden;
	}
	:where(.tour__frame) :global(.tour__picture) {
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
		max-inline-size: var(--so-container-reading);
	}
</style>
