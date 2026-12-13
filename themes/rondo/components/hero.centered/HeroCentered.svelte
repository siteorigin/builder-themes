<script>
	/**
	 * Type-only hero (despite its ID, start-aligned): a display line spanning ten of the site grid's twelve columns, then
	 * the standfirst, buttons and note stepped in to the far columns, on paper, a soft field, ink or a solid brand field.
	 * The start-aligned layout steps less: the copy hangs from the start edge under the heading.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Brand and web studio',
		heading = 'Brands and websites built to be used, not just admired',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We design identities and websites for small organisations, from the first sketch to the launch day checklist, at a fixed fee.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Replies within two working days.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// SoLink keeps an unfinished button available in Edit. Elsewhere it leaves it out, and the step
	// for it must go too. Keep both labels marked so the editor can still flag a missing destination.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const showActions = $derived((so_editing === true && hasActions) || (has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
	const showCopy = $derived(has(lead) || showActions || has(note));
	const showContent = $derived(has(eyebrow) || has(heading) || showCopy);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
	/**
	 * A heading past about ninety characters, or with a run of more than sixteen it cannot break (an address, a long
	 * compound), steps down to the Heading 1 size: still the page's statement, without nine lines of display type or a
	 * word split across lines.
	 */
	const longHeading = $derived([...String(heading ?? '')].length > 90 || String(heading ?? '').split(/\s+/).some((part) => [...part].length > 16));
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	hidden={so_editing !== true && !showContent && !so_px?.root} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]} hidden={!showContent}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						data-so-text={so_text?.('heading')}
						this={headingLevel}
						class={['hero__heading', longHeading && 'hero__heading--long', so_o?.heading]}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead) || hasActions || has(note)}
					<!-- The ask, on a step of its own. -->
					<div class={['hero__ask', so_o?.panel]} hidden={!showCopy}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]} hidden={!showActions}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* A hero opens with more air than a section. */
	.hero {
		padding-block: clamp(5rem, 3.5rem + 7vw, 10rem);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		/* The opening's own ground where the theme has one, else the page's. */
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-default) {
		--so-surface-ink: var(--so-color-on-opening, var(--so-color-text));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-opening, var(--so-color-text)) 88%, var(--so-color-opening, var(--so-color-background)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-opening-action, var(--so-color-brand));
		--so-surface-action-text: var(--so-color-on-opening-action, var(--so-color-on-brand));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--so-color-on-opening, var(--so-color-text)));
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The one solid field: the whole band in the theme's field colour where it has one (violet, ink or plum), else the
	   brand's, with a lime marker the only second colour on it. */
	.hero:where(.hero--tone-brand) {
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}

	/* The Container part: a flex column, so its alignment still places the copy; the statement fills its width. */
	.hero__inner {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Copy part: one column of stacked lines on a phone, the site's twelve columns from tablet up. */
	.hero__content {
		--hero-inset: 6;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		width: 100%;
		text-align: start;
	}

	/* The eyebrow: a short line in the display face over the heading. */
	.hero__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}

	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		/* Balanced, so a short statement never ends on a word by itself. */
		text-wrap: balance;
		overflow-wrap: anywhere;
		max-width: 100%;
	}
	.hero__heading:where(.hero__heading--long) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* The standfirst, buttons and note, one step under the statement. On the solid field they stand on a block of the
	   dark ground that runs off the page's end and sits on the band's foot. */
	.hero__ask {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		width: 100%;
	}
	.hero:where(.hero--tone-brand) {
		padding-block: var(--so-space-2xl) 0;
	}
	.hero__ask:where(.hero--tone-brand *) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: initial;
		margin-block-start: var(--so-space-xl);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline-start: 0;
		color: var(--so-color-on-inverse);
		border-image: linear-gradient(var(--so-color-inverse) 0 0) fill 0 / 0 / 0 100vmax;
	}

	.hero__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}

	/* Stacked full width on a phone; from tablet up, a row at the start of its columns. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-sm);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}
	/* On a phone the second action is a line of text under the first, so the opening has one button. */
	@media (max-width: 767.98px) {
		:where(.hero__actions) :global(.hero__secondary:where(.so-btn--secondary)) {
			align-self: start;
			width: fit-content;
			min-height: 44px;
			padding: 0;
			border-color: transparent;
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.3em;
		}
	}

	/* The note is a footnote under the buttons. */
	.hero__note {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}

	/* On a dark ground the quiet text keeps the ground's colour, softened; on brand it takes the brand's own. */
	:where(.hero--tone-inverse) .hero__lead,
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}
	:where(.hero--tone-brand) .hero__lead,
	:where(.hero--tone-brand) .hero__note {
		color: inherit;
	}

	/* From tablet up the statement runs across the grid and the rest steps in: the standfirst, buttons and note take the
	   far seven columns. */
	@media (min-width: 768px) {
		.hero__content {
			/* The copy's lines from the site's own grid: the half-way column on a tablet, one further from desktop (the
			   sixth and seventh of twelve). */
			--hero-tracks: max(2, var(--so-grid-columns));
			--hero-half: max(1, round(down, var(--hero-tracks) * var(--hero-inset) / 12, 1));
			display: grid;
			grid-template-columns: repeat(var(--hero-tracks), minmax(0, 1fr));
			align-items: start;
			column-gap: min(var(--so-grid-gutter), 85% / var(--hero-tracks));
			row-gap: var(--so-space-sm);
		}
		.hero__eyebrow,
		.hero__heading {
			grid-column: 1 / -1;
		}
		.hero__ask {
			grid-column: var(--hero-half) / -1;
		}
		.hero__lead {
			margin-block-start: var(--so-space-lg);
		}
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
		/* Start-aligned: the copy hangs from the start edge, six columns wide, under the heading. */
		:where(.hero--layout-start) .hero__ask {
			grid-column: 1 / calc(var(--hero-half) + 2);
		}
	}

	@media (min-width: 768px) {
		.hero__ask:where(.hero--tone-brand *) {
			margin-block-start: var(--so-space-2xl);
			padding-inline-start: var(--so-space-xl);
			border-image-outset: 0 100vmax 0 0;
		}
		.hero__ask:where(:global([dir='rtl'] *)):where(.hero--tone-brand *) {
			border-image-outset: 0 0 0 100vmax;
		}
	}
	@media (min-width: 1024px) {
		.hero__heading {
			grid-column: 1 / max(2, calc(var(--hero-tracks) - 1));
		}
		:where(.hero--layout-start) .hero__heading {
			grid-column: 1 / -1;
		}
		.hero__ask {
			grid-column: calc(var(--hero-half) + 1) / -1;
		}
		:where(.hero--layout-start) .hero__ask {
			grid-column: 1 / calc(var(--hero-half) + 1);
		}
	}

	/* A deleted destination must leave neither an empty action row nor a coloured panel. */
	.hero:where([hidden]),
	.hero :where([hidden]) {
		display: none;
	}
</style>
