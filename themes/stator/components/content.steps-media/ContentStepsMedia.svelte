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
		eyebrow = 'Product tour',
		heading = 'Follow a task from idea to done',
		headingLevel = 'h2',
		lead = 'Choose a step to see that part of Taskline.',
		steps,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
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
	/** A step's picture is drawn when it has one, and while editing (so there is a place to drop one). */
	const showPicture = (step) => has(step.image) || Boolean(so_editing);
	/** With no picture anywhere the stage leaves the page, and the steps read as a list on their own. */
	const hasStage = $derived(Array.isArray(steps) && steps.some(showPicture));
	const picturedStage = $derived(variant_layout === 'stage' && hasStage);
	/** What a step's button opens: its description, when it has one, and its picture, when it is drawn. */
	const controls = (step) => [has(step.description) && detailsId(step), showPicture(step) && pictureId(step)].filter(Boolean).join(' ') || undefined;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each steps as step, i (step.id)}
			{#if showPicture(step)}
				<figure class={['tour__figure', so_o?.pictureFrame, open !== step.id && 'so-state-off']} id={pictureId(step)} style:--tour-i={i}>
					<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
				</figure>
			{/if}
		{/each}
	</div>
{/snippet}

{#snippet introduction()}
	{#if hasIntro}
		<div class={['tour__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<div class={['tour__title-column', so_o?.titleColumn]}>
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				</div>
			{/if}
			{#if has(lead)}
				<div class={['tour__lead-column', so_o?.leadColumn]}>
					<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>
				</div>
			{/if}
		</div>
	{/if}
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, variant_layout === 'stage' && 'tour--ends-on-stage', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if !picturedStage}{@render introduction()}{/if}
		{#if has(steps)}
			<div class={['tour__layout', picturedStage && 'tour__layout--stage', !hasStage && 'tour__layout--bare', so_o?.layout]}>
				{#if hasStage && variant_layout === 'media-first'}{@render pictures()}{/if}
				<!-- The rail and its list's holder draw a box only beside the pictures, from desktop up. -->
				<div class={['tour__stage-rail', so_o?.stageRail]}>
					{#if picturedStage}{@render introduction()}{/if}
					<div class="tour__stage-steps">
						<ol class={['tour__steps', picturedStage && 'tour__steps--stage', so_o?.list]}>
							{#each steps as step, i (step.id)}
								<li class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]} style:--tour-i={i}>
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
										<div class={['tour__text-cell', open !== step.id && 'so-state-off']}>
											<p
												data-so-text={so_text?.('steps.description', step.id)}
												id={detailsId(step)}
												class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}
											>{@render prose(step.description)}</p>
										</div>
									{/if}
								</li>
							{/each}
						</ol>
					</div>
				</div>
				{#if hasStage && variant_layout !== 'media-first'}{@render pictures()}{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: a selector list beside the interface. The steps are a ruled list with mono indexes, the chosen one open and
	 * ruled in the brand colour; its picture sits on a stage at the end, cropped by the stage's end and foot. On a phone the
	 * open step's picture sits straight after that step (the list and the stage give up their boxes and each step and
	 * picture take their place in reading order), so choosing a step shows its result where the visitor is looking;
	 * without scripts every step is followed by its own picture.
	 */
	:where(.tour) {
		--tour-muted: var(--so-color-muted);
		--tour-line: var(--so-color-border);
		--tour-mark: var(--so-color-brand);
		--tour-rule: var(--so-color-text);
	}
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tour-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--tour-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--tour-mark: var(--so-color-accent);
		--tour-rule: var(--so-color-on-inverse);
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

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.tour__intro {
		--tour-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.tour__title-column,
	.tour__lead-column {
		display: contents;
	}
	.tour__eyebrow {
		color: var(--tour-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.tour__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tour__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--tour-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		:where(.tour:not(.tour--layout-stage)) .tour__intro {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--tour-title-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.tour__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.tour:not(.tour--layout-stage)) .tour__title-column,
		:where(.tour:not(.tour--layout-stage)) .tour__lead-column {
			display: flow-root;
			min-width: 0;
		}
		:where(.tour:not(.tour--layout-stage)) .tour__title-column {
			grid-column: 1;
		}
		:where(.tour:not(.tour--layout-stage)) .tour__lead-column {
			grid-column: 2;
			align-self: end;
		}
		.tour__lead-column:where(.tour__intro:not(:has(> .tour__title-column)) *) {
			grid-column: 1;
		}
		:where(.tour:not(.tour--layout-stage)) .tour__lead {
			margin-block-start: 0;
		}
	}

	.tour__layout {
		--tour-split: 5;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		counter-reset: tour;
	}
	.tour__stage-rail,
	.tour__stage-steps {
		display: contents;
	}
	.tour__steps {
		min-width: 0;
		border-block-end: 1px solid var(--tour-line);
	}
	/* No pictures: the list alone, held to a reading width on the start edge. */
	.tour__steps:where(.tour__layout--bare *) {
		max-width: 40rem;
	}
	.tour__step {
		counter-increment: tour;
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-md);
		border-block-start: 1px solid var(--tour-line);
	}
	.tour__step:where(:has(:global([aria-expanded='true']))) {
		border-block-start-color: var(--tour-mark);
	}
	.tour__step::before {
		content: counter(tour, decimal-leading-zero);
		content: counter(tour, decimal-leading-zero) / '';
		grid-row: 1;
		align-self: start;
		/* One title line tall, so the index sits on the title's first line. */
		line-height: var(--so-text-h3-size);
		padding-block-start: calc(var(--so-space-md) + 0.2em);
		color: var(--tour-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.tour__step:where(:has(:global([aria-expanded='true'])))::before {
		color: var(--tour-mark);
	}
	/* The whole row answers a tap; the button's own box is the title. */
	:where(.tour__step) :global(.tour__trigger) {
		grid-column: 2;
		justify-self: start;
		padding: var(--so-space-md) 0;
		color: var(--tour-muted);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
	}
	:where(.tour__step) :global(.tour__trigger)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.tour__step) :global(.tour__trigger):where(:global([aria-expanded='true'])) {
		color: inherit;
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger):where(:global([aria-expanded='false']:hover)) {
			color: inherit;
		}
	}
	.tour__text-cell {
		grid-column: 2;
		min-width: 0;
	}
	.tour__text {
		max-width: 26em;
		padding-block-end: var(--so-space-md);
		color: var(--tour-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* The stage: one per step (all of them without scripts). */
	.tour__stage {
		display: grid;
		row-gap: var(--so-space-lg);
		min-width: 0;
		order: -1;
	}
	.tour__figure {
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		overflow: hidden;
		border: 1px solid var(--tour-line);
		border-radius: var(--so-radius-lg);
	}
	:where(.tour--tone-default) .tour__figure {
		background: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-background));
	}
	:where(.tour--tone-muted) .tour__figure {
		background: color-mix(in srgb, var(--so-color-surface) 80%, var(--so-color-surface-alt));
	}
	:where(.tour--tone-inverse) .tour__figure {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		aspect-ratio: 16 / 10;
		border: 1px solid var(--tour-line);
		border-block-end: 0;
		border-inline-end: 0;
		border-start-start-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.tour__figure) :global(.tour__picture:where(.so-img--placeholder)) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		margin-inline-end: var(--so-space-lg);
		border-inline-end: 1px solid var(--tour-line);
		border-start-end-radius: var(--so-radius-md);
		box-shadow: none;
		color: var(--tour-muted);
	}
	:where(.tour__figure) :global(.tour__picture:where(.so-img--placeholder))::after {
		content: 'Image';
		content: 'Image' / '';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	/* On a phone the picture keeps its whole frame and is cropped to 4:5 from its top-left corner (the focal point the
	   image's own position can move), as the screenshot hero does: the interface shows at twice the size a full-width
	   picture would, with no edge running off the screen. */
	@media (max-width: 767.98px) {
		:where(.tour__figure) :global(.tour__picture:where(:not(.so-img--placeholder))) {
			width: 100%;
			aspect-ratio: 4 / 5;
			object-fit: cover;
		}
	}

	/* On a phone and a tablet each picture follows its own step, full width: the list's and the stage's boxes step aside
	   so steps and pictures interleave by their index (the list keeps its semantics; only its box goes). Beside a
	   tablet's narrow step column a landscape interface would shrink past reading. */
	@media (max-width: 1023.98px) {
		.tour__layout {
			row-gap: 0;
		}
		.tour__steps,
		.tour__stage {
			display: contents;
		}
		.tour__intro:where(.tour__stage-rail > *) {
			order: -1;
			margin-block-end: var(--so-space-2xl);
		}
		.tour__step {
			order: calc(var(--tour-i, 0) * 2);
		}
		.tour__step:where(:last-child) {
			border-block-end: 1px solid var(--tour-line);
		}
		.tour__figure {
			order: calc(var(--tour-i, 0) * 2 + 1);
			margin-block-end: var(--so-space-lg);
		}
	}

	/* From desktop the steps and the stage share the row: the Steps and picture split. */
	@media (min-width: 1024px) {
		.tour__layout {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		.tour__stage-rail {
			display: grid;
			flex: var(--tour-split) 1 0;
			grid-template-columns: minmax(0, 1fr);
			row-gap: inherit;
			min-width: 0;
		}
		/* No pictures: no rail, the list alone. */
		.tour__stage-rail:where(.tour__layout--bare *) {
			display: contents;
		}
		.tour__steps:where(.tour__layout--bare *) {
			flex: var(--tour-split) 1 0;
		}
		.tour__stage {
			flex: calc(12 - var(--tour-split)) 1 0;
			order: 0;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}

	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.tour__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* Stage: the words and the steps at the start, and the rest of the section, out to the page's edge, is the stage the
	   picture stands on. */
	.tour:where(.tour--layout-stage) {
		overflow: clip;
	}
	.tour__figure:where(.tour--layout-stage *) {
		padding: 0;
		border: 0;
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: transparent;
	}
	:where(.tour--layout-stage .tour__figure) :global(.tour__picture) {
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		box-shadow: none;
	}
	@media (max-width: 1023.98px) {
		.tour__figure:where(.tour--layout-stage *) {
			padding: var(--so-space-lg);
			border-radius: var(--so-radius-lg);
			background: var(--so-color-stage, var(--so-color-brand));
		}
	}
	@media (min-width: 1024px) {
		.tour__inner:where(.tour--layout-stage *) {
			column-gap: var(--so-space-3xl);
		}
		.tour__inner:where(.tour--layout-stage *):where(:not(:has(> .tour__layout--stage))) {
			grid-template-rows: auto 1fr;
		}
		.tour__layout--stage {
			--tour-split: 4;
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--tour-split) / 12) minmax(0, 1fr);
			column-gap: inherit;
			row-gap: inherit;
			align-items: stretch;
		}
		.tour__stage-rail:where(.tour__layout--stage *) {
			grid-template-rows: auto 1fr;
		}
		.tour__stage-steps:where(.tour__layout--stage *) {
			display: block;
			align-self: start;
			border-block-end: 1px solid var(--tour-line);
		}
		/* The stage rail owns this list’s outer edge, so a separate list box would add another edge. */
		.tour__steps--stage {
			display: contents;
		}
		.tour__intro:where(.tour--layout-stage *) {
			grid-template-columns: minmax(0, 1fr);
			grid-column: 1;
		}
		.tour__lead:where(.tour--layout-stage *) {
			grid-column: 1;
			margin-block-start: var(--so-space-sm);
		}
		.tour__layout--bare:where(.tour--layout-stage *) {
			display: contents;
		}
		.tour__stage:where(.tour--layout-stage *) {
			position: relative;
			isolation: isolate;
			inset-block-start: 0;
			grid-column: 2;
			align-self: stretch;
			align-content: center;
		}
		.tour__stage:where(.tour--layout-stage *)::before {
			content: '';
			position: absolute;
			z-index: -1;
			inset-block: -100vh;
			inset-inline: calc(var(--so-space-2xl) * -1) -100vw;
			background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 40% 60%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		}
	}

	/* Without pictures there is no stage: the steps take its side of the row. */
	@media (min-width: 1024px) {
		.tour__steps:where(.tour--layout-stage .tour__layout--bare *) {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: start;
			max-width: none;
		}
	}
	/* A chevron at the end of each row says it opens: down while it is closed, up on the open one. */
	.tour__step {
		grid-template-columns: auto minmax(0, 1fr) auto;
	}
	.tour__step::after {
		content: '';
		grid-column: 3;
		grid-row: 1;
		align-self: start;
		width: 0.5em;
		height: 0.5em;
		margin-block-start: calc(var(--so-space-md) + 0.35em);
		margin-inline-end: var(--so-space-2xs);
		border-block-end: 2px solid var(--tour-muted);
		border-inline-end: 2px solid var(--tour-muted);
		rotate: 45deg;
	}
	.tour__step:where(:dir(rtl))::after {
		rotate: -45deg;
	}
	.tour__step:where(:has(:global([aria-expanded='true'])))::after {
		margin-block-start: calc(var(--so-space-md) + 0.6em);
		border-color: var(--tour-mark);
		scale: -1;
	}
	@media print {
		.tour__step::after {
			display: none;
		}
	}
</style>
