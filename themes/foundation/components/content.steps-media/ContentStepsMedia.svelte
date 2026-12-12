<script>
	/**
	 * Steps with pictures: a column of steps beside a picture that stays in view. Choosing a step opens its description
	 * and shows its own picture; one step is open at a time, the first until the visitor chooses another.
	 */
	import { tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From first call to finished project',
		headingLevel = 'h2',
		lead = 'Agree the brief at the first visit, review the drawings before work starts, and walk through the finished space at handover.',
		steps = [],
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
	// On the site, a picture not chosen yet is left out and the words take its place; the editor keeps its empty frame to fill.
	const pictured = (step) => Boolean(step.image?.src || so_text);
	const staged = $derived((steps ?? []).some(pictured));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(steps, chosen, 0));

	/**
	 * Opens a step. On a phone, closing the open step above (its words and picture) can lift the chosen title off the
	 * top of the screen: it is brought back below the header, only then, and without forcing a smooth scroll.
	 */
	async function choose(id, trigger) {
		if (id === open) return;
		const before = trigger.getBoundingClientRect().top;
		chosen = id;
		await tick();
		const after = trigger.getBoundingClientRect().top;
		const offset = parseFloat(getComputedStyle(trigger).scrollMarginTop) || 0;
		if (after < before && after < offset) trigger.scrollIntoView({ block: 'start', behavior: 'instant' });
	}

	/**
	 * Whether a part's classes include an owner's styles. In the editor every part also carries a class that only marks it
	 * for picking (`so-part--step`), which is not a style.
	 */
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const SIZES = '(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw';
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['tour__layout', so_o?.layout]}>
			<ol class={['tour__steps', so_o?.list]}>
				{#each steps as step, i (step.id)}
					<!-- The open step is the raised card (and any step the owner styled is a card); the others sit on the section's ground. -->
					<li class={['tour__step', open === step.id && 'tour__step--open', (open === step.id || styled(so_o?.step) || styled(so_oi?.[step.id]?.step)) && ['tour__step--card', 'so-surface'], so_o?.step, so_oi?.[step.id]?.step]}>
						<SoLink
							appearance="plain"
							so_control
							class={['tour__trigger', so_o?.stepTitle]}
							onclick={(event) => choose(step.id, event.currentTarget)}
							aria-expanded={open === step.id}
							aria-disabled={open === step.id ? 'true' : undefined}
							aria-controls={pictured(step) ? `${detailsId(step)} ${pictureId(step)}` : detailsId(step)}
							><span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{#if has(step.title)}{step.title}{:else}Step {i + 1}{/if}</span><span
								class="tour__mark"
								aria-hidden="true"><SoIcon name="chevron-down" class="tour__chevron" /></span
							></SoLink
						>
						<div class={['tour__details', so_o?.stepDetails, open !== step.id && 'so-state-off']} id={detailsId(step)}>
							<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							<!-- On a phone and in print the step's picture follows its own words; from tablet up it is the stage's. -->
							{#if pictured(step)}
								<figure class={['tour__inline', so_o?.inlinePicture]}>
									<SoImage image={step.image} sizes="100vw" class={['tour__picture', so_o?.picture]} />
								</figure>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
			{#if staged}
				<div class={['tour__stage', so_o?.stage]}>
					{#each steps as step (step.id)}
						{#if pictured(step)}
							<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
								<SoImage image={step.image} sizes={SIZES} class={['tour__picture', so_o?.picture]} />
							</figure>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.tour__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__eyebrow {
		color: var(--so-color-accent);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__lead {
		color: var(--so-color-on-inverse);
	}

	/* The Steps and picture part. Its split is how many of twelve columns the steps take beside the picture from tablet
	   up. */
	.tour__layout {
		--tour-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}

	.tour__steps {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* A closed step is its title row on the section's own ground; the open one is the raised card. The rows carry the
	   card's inset themselves, so the button is the whole visible row, edge to edge, in either state. */
	.tour__step {
		border-radius: var(--so-radius-lg);
	}
	.tour__step:where(.tour__step--card) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.tour__step:where(.tour__step--open) {
		padding-block-end: var(--so-space-md);
		/* Its edge is an outline, apart from the shadow: a theme whose shadow is "none" would void a list of both. */
		outline: 1px solid color-mix(in srgb, var(--so-color-brand) 30%, transparent);
		outline-offset: -1px;
		box-shadow: var(--so-shadow-sm);
	}
	/* The whole title row is the button, at least 44px tall however small the theme's h3 runs: the title, then its mark. */
	:where(.tour__step) :global(.tour__trigger) {
		--so-btn-fg: currentColor;
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-md);
		width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-space-lg);
		border-radius: inherit;
		scroll-margin-top: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-align: start;
		text-decoration: none;
		color: inherit;
	}
	/* One line of the title tall, so the chevron sits level with its first line however the title wraps. */
	.tour__mark {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
	}
	:where(.tour__mark) :global(.tour__chevron) {
		width: 1em;
		height: 1em;
		transition: rotate 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.tour__step--open .tour__mark) :global(.tour__chevron) {
		rotate: 180deg;
	}
	/* A closed title underlines on hover; the open one, which changes nothing when chosen, does not. */
	@media (hover: hover) {
		:where(.tour__step:not(.tour__step--open)) :global(.tour__trigger:where(:hover)) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 4px;
		}
		:where(.tour__step--open) :global(.tour__trigger:where(:hover)) {
			text-decoration: none;
		}
	}
	.tour__details {
		padding-inline: var(--so-space-lg);
	}
	@media (prefers-reduced-motion: reduce) {
		:where(.tour__mark) :global(.tour__chevron) {
			transition: none;
		}
	}
	.tour__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: inherit;
	}
	/* Muted on a card; on a closed row (shown when scripts are off) the ground's own ink. */
	:where(.tour__step--card) .tour__text {
		color: var(--so-color-muted);
	}

	.tour__inline {
		margin-block-start: var(--so-space-md);
	}
	:where(.tour__figure, .tour__inline) :global(.tour__picture) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
	}
	/* Inside the card, the picture's corners follow the card's, less the inset between them. */
	:where(.tour__inline) :global(.tour__picture) {
		border-radius: max(2px, calc(var(--so-radius-lg) - var(--so-space-lg)));
	}
	/* On a phone the pictures are the steps' own; the stage holds them from tablet up. */
	.tour__stage {
		display: none;
	}

	/* From tablet the picture sits beside the steps and stays in view while they scroll past, the steps taking their
	   share of twelve (half by default) and the picture the rest. A row of two, the shares dividing what the gap leaves;
	   the gap between them is the layout's own, so the owner spaces the stacked steps and picture only. */
	@media screen and (min-width: 768px) {
		.tour__layout {
			display: flex;
			align-items: start;
			gap: var(--so-space-2xl);
		}
		.tour__steps {
			flex: var(--tour-split) 1 0;
			min-width: 0;
		}
		.tour__inline {
			display: none;
		}
		.tour__stage {
			display: block;
			flex: calc(12 - var(--tour-split)) 1 0;
			min-width: 0;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
			align-self: start;
		}
		:where(.tour--layout-media-first) .tour__steps {
			order: 2;
		}
	}
	@media (min-width: 1024px) {
		.tour__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* Printed, each step is followed by its own picture, as on a phone. */
	@media print {
		.tour__layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
