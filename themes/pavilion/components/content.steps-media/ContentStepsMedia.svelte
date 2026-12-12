<script>
	/**
	 * Steps with pictures: the steps are one ruled panel of numbered rows beside one framed picture (4:3, the picture
	 * first with Picture first). The chosen row's number fills in brand colour and opens its description; a step with
	 * no picture shows a typographic plate of its number and title instead of an empty box, and when none has one the steps
	 * take the whole panel.
	 *
	 * One step is open at a time, the first until the visitor chooses another: its title is a button that opens its
	 * description and shows its picture. The closed ones take so-state-off rather than leaving the page, so they still
	 * print and still show without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A typical session',
		heading = 'What a first visit looks like',
		headingLevel = 'h2',
		lead = 'Choose a step to see where it happens. Every step is described in text as well.',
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

	/** With no picture in any step there is no stage: the steps take the whole panel. */
	const pictured = $derived((steps ?? []).some((step) => has(step.image)));

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), pictured && pictureId(step)].filter(Boolean).join(' ') || undefined;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each steps as step, index (step.id)}
			<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
				{#if has(step.image)}
					<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
				{:else}
					<div class={['tour__picture', 'tour__plate', so_o?.picture]} aria-hidden="true">
						<span class="tour__plate-number">{index + 1}</span>
						<span class="tour__plate-title">{step.title}</span>
					</div>
				{/if}
			</figure>
		{/each}
	</div>
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, !pictured && 'tour--words', so_o?.root, className]}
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
				{#if pictured && variant_layout === 'media-first'}{@render pictures()}{/if}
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
				{#if pictured && variant_layout !== 'media-first'}{@render pictures()}{/if}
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

	:where(.tour) {
		--tour-rule: var(--so-color-border);
		--tour-panel: var(--so-color-surface);
	}
	.tour {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.tour--tone-inverse) {
		--tour-rule: color-mix(in srgb, currentColor 16%, transparent);
		--tour-panel: color-mix(in srgb, currentColor 6%, transparent);
	}
	.tour__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 40rem;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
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
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
	}

	/* The Steps and picture part's split: how many of twelve columns the steps take beside the picture. */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		gap: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		.tour__layout {
			display: flex;
			align-items: flex-start;
			gap: var(--so-space-xl);
		}
		.tour__steps:where(.tour__layout > *) {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--tour-split) / 12);
			min-width: 0;
		}
		.tour__stage:where(.tour__layout > *) {
			flex: 1 1 0;
			min-width: 0;
		}
	}

	/* The ruled panel: one hairline round the list and between its rows. */
	.tour__steps {
		counter-reset: tour;
		overflow: hidden;
		border: 1px solid var(--tour-rule);
		border-radius: var(--so-radius-md);
		background: var(--tour-panel);
	}
	.tour__step {
		position: relative;
		counter-increment: tour;
		padding-block-end: var(--so-space-xs);
	}
	.tour__step:where(:not(:first-child)) {
		border-block-start: 1px solid var(--tour-rule);
	}
	/* The number sits beside the title's first line, in the room its padding keeps, filled once its step is the open one. */
	:where(.tour__steps) :global(.tour__trigger::before) {
		content: counter(tour);
		position: absolute;
		align-self: flex-start;
		margin-inline-start: calc(-2rem - var(--so-space-sm));
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
		line-height: 1;
		letter-spacing: normal;
		pointer-events: none;
	}
	:where(.tour__steps) :global(.tour__trigger:where([aria-expanded='true'])::before) {
		border-color: var(--so-surface-ink, var(--so-color-brand));
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	:where(.tour__steps) :global(.tour__trigger) {
		display: flex;
		align-items: center;
		width: 100%;
		min-height: calc(2rem + 2 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		padding-inline: calc(var(--so-space-md) + 2rem + var(--so-space-sm)) var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
		text-decoration: none;
	}
	.tour__text {
		padding-inline: calc(var(--so-space-md) + 2rem + var(--so-space-sm)) var(--so-space-md);
		padding-block-end: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		max-width: 32em;
	}
	:where(.tour--tone-default, .tour--tone-muted) .tour__text {
		color: var(--so-color-muted);
	}

	/* The picture: one frame, 4:3, so choosing a step never moves the page. It fills a column made taller than its shape. */
	.tour__stage {
		display: grid;
	}
	.tour__figure {
		display: grid;
		overflow: hidden;
		border: 1px solid var(--tour-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
	}
	:where(.tour__figure) :global(.tour__picture) {
		align-self: stretch;
		width: 100%;
		min-height: 0;
		aspect-ratio: 4 / 3;
		height: auto;
		border: 0;
		object-fit: cover;
	}
	/* A step with no picture: its number and title, on a quiet panel. */
	.tour__plate {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: flex-end;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		color: var(--so-color-text);
		background: var(--so-color-surface-alt);
	}
	:where(.tour--tone-muted) .tour__plate {
		background: var(--so-color-surface);
	}
	.tour__plate-number {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--so-radius-md);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.tour__plate-title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	@media (min-width: 768px) {
		:where(.tour--layout-media-first) .tour__stage {
			order: -1;
		}
	}

	/* From tablets the steps and their picture are one joined board: the rows share its height, the picture fills its side. */
	@media (min-width: 768px) {
		.tour__layout {
			align-items: stretch;
			gap: 0;
			overflow: hidden;
			border: 1px solid var(--tour-rule);
			border-radius: var(--so-radius-lg);
		}
		.tour__steps:where(.tour__layout > *) {
			display: flex;
			flex: 0 0 calc(100% * var(--tour-split) / 12);
			flex-direction: column;
			border: 0;
			border-radius: 0;
		}
		.tour__step {
			display: flex;
			flex: 1 1 auto;
			flex-direction: column;
			padding-block: var(--so-space-sm);
		}
		:where(.tour__steps) :global(.tour__trigger::before) {
			margin-inline-start: calc(-2rem - var(--so-space-md));
		}
		.tour__step:where(:has(:global([aria-expanded='true']))) {
			background: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 9%, transparent);
		}
		:where(.tour__steps) :global(.tour__trigger) {
			padding-inline: calc(var(--so-space-lg) + 2rem + var(--so-space-md)) var(--so-space-lg);
			font-size: var(--so-text-h3-size);
		}
		.tour__text {
			padding-inline: calc(var(--so-space-lg) + 2rem + var(--so-space-md)) var(--so-space-lg);
		}
		.tour__figure {
			height: 100%;
			border: 0;
			border-radius: 0;
		}
		:where(.tour__figure) :global(.tour__picture) {
			height: 100%;
		}
	}
	/* No pictures at all: each row runs the width of the panel, its description beside its title. */
	@media (min-width: 768px) {
		.tour__steps:where(.tour--words *) {
			flex: 1 1 100%;
		}
		.tour__step:where(.tour--words *) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			align-items: center;
		}
		:where(.tour--words .tour__steps) :global(.tour__trigger::before) {
			align-self: center;
		}
		.tour__text:where(.tour--words *) {
			padding-inline-start: 0;
			padding-block: var(--so-space-sm);
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
	}
</style>
