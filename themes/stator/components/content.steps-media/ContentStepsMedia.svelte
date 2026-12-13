<script>
	/**
	 * A tour opens a step and its picture together. Steps with no screen of their own
	 * stay in view between the illustrated ones. A guide shows the whole sequence.
	 */
	import { tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Product tour',
		heading = 'Follow a task from idea to done',
		headingLevel = 'h2',
		lead = 'Start with a note, give it an owner and send the result for review.',
		initialStep = 1,
		pictureFit = undefined,
		stageRings = 'end',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const guide = $derived(variant_layout === 'guide');
	const contain = $derived(pictureFit ? pictureFit === 'contain' : guide);
	const linked = (step) => has(step.linkLabel) && (so_editing || has(step.link));
	const details = (step) => has(step.description) || linked(step);
	const pictured = (step) => has(step.image) || has(step.imagePhone) || so_editing;
	const shown = (step) => has(step.title) || details(step) || pictured(step);
	const visible = $derived((steps ?? []).filter(shown));
	const hasStage = $derived(visible.some(pictured));
	const picturedStage = $derived(variant_layout === 'stage' && hasStage);
	const position = (step) => visible.indexOf(step);

	// Leave no empty stage when a step has no picture, and no button when a title opens nothing.
	const choices = $derived(visible.filter(hasStage ? pictured : details));
	const selectable = (step) => !guide && choices.length > 1 && choices.includes(step);
	const start = $derived(choices.findIndex((step) => position(step) >= initialStep - 1));
	let chosen = $state(null);
	const open = $derived(activeItem(choices, chosen, start < 0 ? choices.length - 1 : start));
	const expanded = (step) => !selectable(step) || step.id === open;
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const controls = (step) => [details(step) && detailsId(step), pictured(step) && pictureId(step)].filter(Boolean).join(' ');

	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	async function choose(event, step) {
		const button = event.currentTarget;
		chosen = step.id;
		await tick();
		// Closing a tall frame above this step can move its button behind a sticky header.
		if (button.getBoundingClientRect().top < parseFloat(getComputedStyle(button).scrollMarginTop)) {
			button.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
		}
	}
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet introduction()}
	{#if hasIntro}
		<div class={['tour__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tour__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
	class={[
		'tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`,
		picturedStage && 'tour--ends-on-stage', picturedStage && `tour--rings-${stageRings}`,
		contain && 'tour--contain', !hasStage && hasIntro && visible.length > 0 && 'tour--text', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if !picturedStage}{@render introduction()}{/if}
		{#if visible.length}
			<div class={['tour__layout', picturedStage && 'tour__layout--stage', !hasStage && 'tour__layout--bare', so_o?.layout]}>
				<!-- The rail and its list's holder draw a box only beside the pictures, from desktop up. -->
				<div class={['tour__stage-rail', so_o?.stageRail]}>
					{#if picturedStage}{@render introduction()}{/if}
					<div class="tour__stage-steps">
						<ol class={['tour__steps', picturedStage && 'tour__steps--stage', so_o?.list]}>
							{#each steps as step (step.id)}
								{#if shown(step)}
									<li
										class={[
											'tour__step', !pictured(step) && 'tour__step--bare', selectable(step) && 'tour__step--choice',
											selectable(step) && expanded(step) && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step
										]}
										style:--tour-i={position(step)}
									>
										<SoLink
											data-so-text={so_text?.('steps.title', step.id)}
											appearance="plain"
											so_control
											class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
											onclick={ready && selectable(step) ? (event) => choose(event, step) : undefined}
											aria-expanded={ready && selectable(step) ? expanded(step) : undefined}
											aria-disabled={ready && selectable(step) && expanded(step) ? 'true' : undefined}
											aria-controls={ready && selectable(step) ? controls(step) : undefined}
										>{has(step.title) ? step.title : `Step ${position(step) + 1}`}</SoLink>
										{#if details(step)}
											<div class={['tour__text-cell', !expanded(step) && 'so-state-off']} id={detailsId(step)}>
												{#if has(step.description)}
													<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
												{/if}
												{#if linked(step)}
													<SoLink link={step.link} appearance="text" data-so-text={so_text?.('steps.linkLabel', step.id)} class={['tour__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]}>{step.linkLabel}</SoLink>
												{/if}
											</div>
										{/if}
									</li>
								{/if}
							{/each}
						</ol>
					</div>
				</div>
				{#if hasStage}
					<div class={['tour__stage', so_o?.stage]}>
						{#each steps as step (step.id)}
							{#if pictured(step)}
								<figure
									class={[
										'tour__figure', !expanded(step) && 'so-state-off', !has(step.image) && has(step.imagePhone) && 'tour__figure--phone',
										so_o?.pictureFrame, so_oi?.[step.id]?.pictureFrame
									]}
									id={pictureId(step)}
									style:--tour-i={position(step)}
								>
									{#if has(step.image) || !has(step.imagePhone)}
										<SoImage image={step.image} sizes={contain ? '100vw' : 'auto, 100vw'} class={['tour__picture', !contain && 'tour__picture--crop', has(step.imagePhone) && 'tour__picture--wide', so_o?.picture, so_oi?.[step.id]?.picture]} />
									{/if}
									{#if has(step.imagePhone)}
										<SoImage image={step.imagePhone} sizes="100vw" fallbackAlt={step.image?.alt ?? ''} class={['tour__picture', 'tour__picture--phone', so_o?.phonePicture, so_oi?.[step.id]?.phonePicture]} />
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
	}

	.tour {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.tour__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
	.tour__step:where(.tour__step--open) {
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
	.tour__step:where(.tour__step--open)::before {
		color: var(--tour-mark);
	}
	/* The whole row answers a tap; the button's own box is the title. */
	:where(.tour__step) :global(.tour__trigger) {
		grid-column: 2;
		justify-self: start;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		overflow-wrap: anywhere;
		padding: var(--so-space-md) 0;
		color: var(--tour-muted);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
	}
	:where(.tour__step--choice) :global(.tour__trigger)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.tour__step:not(.tour__step--choice), .tour__step--open) :global(.tour__trigger) {
		color: inherit;
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger):where(:global([aria-expanded='false']:hover)) {
			color: inherit;
		}
	}
	.tour__text-cell {
		position: relative;
		grid-column: 2;
		min-width: 0;
	}
	:where(.tour__text-cell) :global(.tour__link) {
		max-width: 100%;
		min-height: 44px;
		margin-block-end: var(--so-space-md);
		white-space: normal;
		text-align: start;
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
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		min-width: 0;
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
	/* Limit explicit crops to the desktop picture. Entire screens keep the dimensions the
	   image carries so the browser reserves the correct height before a lazy image loads. */
	:where(.tour__figure) :global(.tour__picture--crop) {
		aspect-ratio: 16 / 10;
	}
	/* On a phone the picture keeps its whole frame and is cropped to 4:5 from its top-left corner (the focal point the
	   image's own position can move), as the screenshot hero does: the interface shows at twice the size a full-width
	   picture would, with no edge running off the screen. */
	@media (max-width: 767.98px) {
		:where(.tour__figure) :global(.tour__picture--crop:where(:not(.so-img--placeholder))) {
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

	@media (max-height: 639px) {
		.tour__stage {
			position: static;
		}
	}

	@media (min-width: 1024px) {
		:where(.tour--layout-media-first) .tour__stage {
			order: -1;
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
	:where(.tour--rings-center:dir(rtl)) {
		--tour-rings: 85%;
	}
	:where(.tour--rings-end) {
		--tour-rings: 32%;
	}
	:where(.tour--rings-end:dir(rtl)) {
		--tour-rings: 68%;
	}
	:where(.tour--rings-off) {
		--tour-rings-ink: transparent;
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
			margin-block-start: var(--so-space-xs);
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
				circle at var(--tour-rings, 15%) 60%,
				transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
				var(--tour-rings-ink, var(--so-color-stage-line, transparent)) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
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
	.tour__step:where(.tour__step--choice)::after {
		content: '';
		grid-column: 3;
		grid-row: 1;
		align-self: start;
		width: 0.5em;
		height: 0.5em;
		margin-block-start: calc(var(--so-space-md) + 0.35em);
		margin-inline-end: var(--so-space-xs);
		border-block-end: 2px solid var(--tour-muted);
		border-inline-end: 2px solid var(--tour-muted);
		rotate: 45deg;
	}
	.tour__step:where(.tour__step--choice:dir(rtl))::after {
		rotate: -45deg;
	}
	.tour__step:where(.tour__step--open)::after {
		margin-block-start: calc(var(--so-space-md) + 0.6em);
		border-color: var(--tour-mark);
		scale: -1;
	}
	@media print {
		.tour__step::after {
			display: none;
		}
	}

	/* Use the narrow picture in place of the large one. A phone alone also works as a desktop preview. */
	@media (max-width: 767.98px) {
		:where(.tour__figure) :global(.tour__picture--wide) {
			display: none;
		}
		:where(.tour__figure) :global(.tour__picture--phone) {
			max-height: 40rem;
			object-fit: contain;
			object-position: center;
		}
	}
	@media (min-width: 768px) {
		:where(.tour__figure:not(.tour__figure--phone)) :global(.tour__picture--phone) {
			display: none;
		}
	}
	.tour__figure:where(.tour__figure--phone) {
		width: min(100%, 25rem);
		justify-self: center;
		align-self: center;
	}
	:where(.tour--contain:not(.tour--layout-stage)) .tour__figure {
		padding: var(--so-space-lg);
	}
	:where(.tour--contain .tour__figure, .tour__figure--phone) :global(.tour__picture) {
		max-height: 44rem;
		object-fit: contain;
		object-position: center;
		border: 1px solid var(--tour-line);
		border-radius: var(--so-radius-md);
		box-shadow: none;
	}

	/* In a guide keep each instruction level with its screenshot. The same rows carry every step
	   if scripting is unavailable. On smaller screens the usual interleaving already does that. */
	:where(:global(:root:not(.so-js))) .tour__step::after {
		display: none;
	}
	:where(:global(:root:not(.so-js))) .tour__step {
		border-color: var(--tour-line);
	}
	:where(:global(:root:not(.so-js)) .tour__step) :global(.tour__trigger) {
		color: inherit;
	}
	@media (min-width: 1024px) {
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__layout {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			row-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__stage-rail,
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__stage-steps,
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__steps,
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__stage {
			display: contents;
		}
		:where(:global(:root:not(.so-js))) .tour__stage::before {
			content: none;
		}
		:where(:global(:root:not(.so-js))) .tour__layout:where(:has(.tour__intro)) {
			--tour-first-row: 2;
		}
		:where(:global(:root:not(.so-js)) .tour__stage-rail) .tour__intro {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__step {
			grid-column: 1;
			grid-row: calc(var(--tour-i) + var(--tour-first-row, 1));
			align-self: start;
		}
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__figure {
			grid-column: 2;
			grid-row: calc(var(--tour-i) + var(--tour-first-row, 1));
		}
		:where(.tour--layout-guide, :global(:root:not(.so-js))) .tour__step:where(.tour__step--bare) {
			grid-column: 1 / -1;
		}
		:where(.tour--layout-guide) .tour__text {
			max-width: 40rem;
		}
	}

	/* With no screen at all, use the second column for the instructions themselves. */
	@media (min-width: 1024px) {
		:where(.tour--text) .tour__inner {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-rows: auto;
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.tour--text) .tour__intro {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.tour--text) .tour__lead-column {
			grid-column: 1;
		}
		:where(.tour--text) .tour__layout {
			display: block;
		}
		:where(.tour--text) .tour__steps {
			display: block;
			max-width: none;
		}
	}
</style>
