<script>
	/**
	 * Steps with pictures: ruled steps, each an oversize numeral over its title, beside a picture that stays in view on a
	 * solid field it steps off. Choosing a step opens its description and shows its own picture; one step is open at a time, the
	 * selected starting step until the visitor chooses another. The open step sits under a heavy rule, and the picture is stepped down from the first
	 * step.
	 */
	import { tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From first call to launch day',
		headingLevel = 'h2',
		lead = 'Agree the brief at the workshop, review drafts before anything is built, and go live with a handover you can follow.',
		steps = [],
		initialStep = 1,
		variant_shape = 'landscape',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const rows = $derived(steps.filter((step) => so_editing === true || has(step.title) || has(step.description) || has(step.image)));
	const interactive = $derived(rows.length > 1 && rows.some((step) => has(step.description) || has(step.image) || so_editing === true));
	/** With no picture on any step the published section is its steps alone. */
	const pictured = $derived(so_editing === true || rows.some((step) => has(step.image)));
	const showPicture = (step) => so_editing === true || has(step.image);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	/** The starting position applies until the visitor chooses a step, and again if that step goes away. */
	let chosen = $state(null);
	const open = $derived(activeItem(rows, chosen, Math.max(0, initialStep - 1)));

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

	/** The triggers keep their natural Tab order. Arrow keys move focus without collapsing the text being read. */
	function move(event) {
		if (!interactive || event.altKey || event.metaKey || event.ctrlKey) return;
		const current = event.currentTarget;
		const triggers = Array.from(current.closest('ol').querySelectorAll('li:not([hidden]) button.tour__trigger'));
		const index = triggers.indexOf(current);
		if (index < 0) return;
		const last = triggers.length - 1;
		const next = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index ? index - 1 : last, Home: 0, End: last }[event.key];
		if (next === undefined) return;
		event.preventDefault();
		triggers[next].focus();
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
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, `tour--shape-${variant_shape}`, !pictured && 'tour--bare', !interactive && 'tour--static', so_o?.root, className]}
	hidden={!hasIntro && !rows.length && so_editing !== true}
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
		<div hidden={!rows.length} class={['tour__layout', so_o?.layout]}>
			<ol class={['tour__steps', so_o?.list]}>
				{#each steps as step (step.id)}
					{@const i = rows.indexOf(step)}
					<!-- Every step sits on the section's ground, the open one under a heavy rule; a step the owner styled is a card of its own. -->
					<li hidden={i < 0} class={['tour__step', open === step.id && 'tour__step--open', (styled(so_o?.step) || styled(so_oi?.[step.id]?.step)) && ['tour__step--card', 'so-surface'], so_o?.step, so_oi?.[step.id]?.step]}>
						<SoLink
							appearance="plain"
							so_control
							class={['tour__trigger', so_o?.stepTitle]}
							onclick={interactive ? (event) => choose(step.id, event.currentTarget) : undefined}
							onkeydown={interactive ? move : undefined}
							aria-expanded={interactive ? open === step.id : undefined}
							aria-disabled={interactive && open === step.id ? 'true' : undefined}
							aria-controls={!interactive ? undefined : showPicture(step) ? `${detailsId(step)} ${pictureId(step)}` : detailsId(step)}
							>
							<span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">
								{#if has(step.title)}{step.title}{:else}Step {i + 1}{/if}
							</span>
							{#if interactive}
								<span class="tour__mark" aria-hidden="true"><SoIcon name="chevron-down" class="tour__chevron" /></span>
							{/if}
						</SoLink>
						<div class={['tour__details', interactive && open !== step.id && 'so-state-off', so_o?.details, so_oi?.[step.id]?.details]} id={detailsId(step)}>
							{#if has(step.description)}
								<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							{/if}
							<!-- On a phone and in print the step's picture follows its own words; from tablet up it is the stage's. -->
							{#if showPicture(step)}
								<figure class="tour__inline">
									<div class="tour__frame">
										<SoImage image={step.image} sizes="100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
									</div>
								</figure>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
			{#if pictured}
				<div class={['tour__stage', so_o?.stage]}>
					{#each steps as step (step.id)}
						<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
							{#if showPicture(step)}
								<div class="tour__frame">
									<SoImage image={step.image} sizes={SIZES} class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
								</div>
							{:else}
								<div class="tour__folio" aria-hidden="true">{String(rows.indexOf(step) + 1).padStart(2, '0')}</div>
							{/if}
						</figure>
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
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.tour__eyebrow {
		display: inline-flex;
		align-items: start;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.tour__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.tour__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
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

	/* From desktop the statement runs across nine columns and the standfirst steps in from the far edge. */
	@media (min-width: 1024px) {
		.tour__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-xs);
		}
		.tour__eyebrow,
		.tour__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.tour__heading {
			max-width: none;
		}
		.tour__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-sm);
		}
	}

	/* The Steps and picture part. Its split is how many of twelve columns the steps take beside the picture from tablet
	   up. */
	.tour__layout {
		--tour-split: 6;
		--tour-numeral: clamp(2.25rem, 1.2rem + 2.6vw, 3.75rem);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}

	/* The steps are ruled rows: a hairline opens each, the open one under a heavy rule, an oversize numeral (the list's own
	   count) leading its title. */
	.tour__steps {
		display: flex;
		flex-direction: column;
		counter-reset: tour;
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.tour__step {
		counter-increment: tour;
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		border-radius: 0;
	}
	.tour__step:where(.tour__step--open) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	/* A step the owner styled is a card of their own making, on its own ground. */
	.tour__step:where(.tour__step--card) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/* The whole title row is the button, at least 44px tall: the numeral, the title, then its mark. */
	:where(.tour__step) :global(.tour__trigger) {
		--so-btn-fg: currentColor;
		display: grid;
		grid-template-columns: calc(var(--tour-numeral) * 1.45) minmax(0, 1fr) auto;
		align-items: start;
		column-gap: var(--so-space-md);
		width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-radius: 0;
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
	:where(.tour__step) :global(.tour__trigger)::before {
		content: counter(tour, decimal-leading-zero);
		font-family: var(--so-text-stat-family);
		font-size: var(--tour-numeral);
		line-height: 0.9;
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.tour__step--open) :global(.tour__trigger)::before {
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse .tour__step) :global(.tour__trigger)::before {
		color: color-mix(in srgb, var(--so-color-on-inverse) 62%, var(--so-color-inverse));
	}
	:where(.tour--tone-inverse .tour__step--open) :global(.tour__trigger)::before {
		color: var(--so-color-accent);
	}
	.tour__label {
		padding-block-start: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: break-word;
	}
	/* One line of the title tall, so the chevron sits level with its first line however the title wraps. */
	.tour__mark {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		height: 1lh;
		margin-block-start: var(--so-space-xs);
	}
	:where(.tour__mark) :global(.tour__chevron) {
		width: 1em;
		height: 1em;
	}
	:where(.tour__step--open .tour__mark) :global(.tour__chevron) {
		rotate: 180deg;
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.tour__mark) :global(.tour__chevron) {
			transition: rotate 160ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* A closed title shifts toward its description on hover; the open one, which changes nothing when chosen, stays. */
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.tour__label {
			transition: translate 200ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.tour:not(.tour--static) .tour__step:not(.tour__step--open):hover) .tour__label {
			translate: var(--so-space-xs) 0;
		}
		:where(.tour:not(.tour--static) .tour__step:not(.tour__step--open):hover) .tour__label:where(:global([dir='rtl'] *)) {
			translate: calc(-1 * var(--so-space-xs)) 0;
		}
	}
	.tour__details {
		padding-block-end: var(--so-space-lg);
		padding-inline-start: calc(var(--tour-numeral) * 1.45 + var(--so-space-md));
	}
	.tour__text {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__text {
		color: var(--so-color-on-inverse);
	}

	.tour__inline {
		margin-block-start: var(--so-space-md);
	}
	:where(.tour__figure, .tour__inline) :global(.tour__picture) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	.tour__frame {
		overflow: clip;
	}
	.tour__stage {
		container-type: inline-size;
	}
	/* Between pictures a large folio keeps the place of a step without a photograph. */
	.tour__folio {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		font-family: var(--so-text-stat-family);
		font-size: 48cqi;
		font-weight: var(--so-text-stat-weight);
		line-height: 1;
		letter-spacing: var(--so-text-stat-tracking);
		color: var(--so-color-on-brand);
		background: var(--so-color-brand);
	}
	:where(.tour--shape-square .tour__frame) :global(.tour__picture),
	:where(.tour--shape-square) .tour__folio {
		aspect-ratio: 1;
	}
	:where(.tour--shape-natural .tour__frame) :global(.tour__picture) {
		aspect-ratio: auto;
		max-height: 70svh;
		object-fit: contain;
	}
	/* On a phone the pictures are the steps' own; the stage holds them from tablet up. */
	.tour__stage {
		display: none;
	}
	/* The stage's picture stands on a low step of the field colour, past its outer edge and under half its foot. */
	.tour__figure {
		position: relative;
		isolation: isolate;
	}
	.tour__figure::before {
		content: '';
		position: absolute;
		inset-block: 50% calc(var(--so-space-lg) * -1);
		inset-inline: 50% calc(var(--so-space-md) * -1);
		z-index: -1;
		background: var(--so-color-field, var(--so-color-brand));
	}
	:where(.tour--layout-media-first) .tour__figure::before {
		inset-inline: calc(var(--so-space-md) * -1) 50%;
	}
	.tour__figure:where(:has(.so-img--placeholder))::before {
		display: none;
	}

	/* From tablet the picture sits beside the steps and stays in view while they scroll past, the steps taking their
	   share of twelve (half by default) and the picture the rest, stepped down from the first step. A row of two, the
	   shares dividing what the gap leaves; the gap between them is the layout's own, so the owner spaces the stacked steps
	   and picture only. */
	@media screen and (min-width: 768px) {
		.tour__layout {
			display: flex;
			align-items: start;
			gap: var(--so-space-2xl);
		}
		.tour__steps {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12);
			min-width: 0;
		}
		.tour__inline {
			display: none;
		}
		.tour__stage {
			display: block;
			flex: 1 1 0;
			min-width: 0;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
			margin-block-start: var(--so-space-2xl);
			padding-inline-end: var(--so-space-md);
		}
		:where(.tour--layout-media-first) .tour__steps {
			order: 2;
		}
		/* No pictures: the steps stand where the standfirst does, from the sixth column. */
		.tour__steps:where(.tour--bare *) {
			flex: 0 1 58%;
			margin-inline-start: auto;
		}
		:where(.tour--layout-media-first) .tour__stage {
			padding-inline: var(--so-space-md) 0;
		}
	}

	.tour:where([hidden]),
	.tour__step:where([hidden]),
	.tour__layout:where([hidden]),
	.tour__details:where(:empty) {
		display: none;
	}
	/* A keyboard ring surrounds the full row. A styled step has the light surface’s inks in dark sections too. */
	:where(.tour__step) :global(.tour__trigger:where(:focus-visible)) {
		outline: var(--so-space-rule, 2px) solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	:where(.tour__step--card) .tour__text {
		color: var(--so-color-muted);
	}
	:where(.tour__step--card) :global(.tour__trigger)::before {
		color: var(--so-color-brand);
	}
	@media (scripting: none), print {
		.tour__stage,
		.tour__mark {
			display: none;
		}
		.tour__inline {
			display: block;
		}
		.tour__steps:where(.tour *) {
			flex: 1 1 auto;
			margin-inline: 0;
		}
	}
	/* Printed, each step is followed by its own picture, as on a phone. */
	@media print {
		.tour__layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
