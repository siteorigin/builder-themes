<script>
	/**
	 * The invitation always lives on the panel, including when the panel reaches the edges of the page.
	 * Its text and focus colours, picture, parallax and part overrides follow that same surface.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Consultations',
		heading = 'Bring us the room that isn’t working',
		headingLevel = 'h2',
		lead = 'For $350 we spend two hours with you at home and send you a written plan of what to change and what to budget.',
		primaryLabel = 'Book a consultation',
		primaryLink = { href: 'mailto:hello@example.com' },
		secondaryLabel = '',
		secondaryLink = null,
		secondaryStyle = 'text',
		frame = 'panel',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	// Edit keeps the label selectable while its destination is being chosen. A missing action leaves no row behind.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
</script>

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, `cta--frame-${frame}`, so_o?.root, className]}
	hidden={!so_editing && !hasCopy && !hasActions && !so_px?.panel}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if primary}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="light" class={['cta__primary', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if secondary}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryStyle} class={['cta__secondary', so_o?.link]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.cta {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the panel centres it in the band; with none set, this does nothing. */
		align-content: center;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}

	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The panel carries the tone, and the colours drawn on its ground (focus rings, the text link's ink). */
	.cta__panel {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		/* A step stronger than on dark, as the theme's brand ground has it: a light brand colour leaves less room for 3:1. */
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 56%, transparent);
		display: flex;
		flex-direction: column;
		align-items: stretch;
		/* A minimum height taller than the copy and actions centres them in the panel. */
		justify-content: center;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-2xl);
		padding-inline: min(var(--so-space-lg), 6vw);
		/* The frame that holds the theme's pictures holds the invitation too: a band of the surround's colour, the
		   panel's own corners nested inside it on the same centre. */
		border: min(6px, calc(var(--so-space-mat, 30px) * 0.2)) solid var(--so-color-mat, var(--so-color-surface-alt));
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		text-align: start;
	}
	:where(.cta--tone-muted) .cta__panel {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		/* The quiet invitation is edged with a line rather than the surround. */
		border: 1px solid color-mix(in srgb, var(--so-color-brand) 42%, transparent);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.cta--tone-inverse) .cta__panel {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 100%;
	}

	.cta__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.cta--tone-muted) .cta__eyebrow {
		color: var(--so-color-brand);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}

	.cta__heading {
		max-width: 13em;
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.cta__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	.cta__lead {
		text-wrap: balance;
		max-width: 28em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.cta--tone-muted) .cta__lead {
		color: var(--so-color-muted);
	}

	/* Stacked full width on a phone; from tablet up, a row. */
	.cta__actions {
		display: flex;
		min-width: 0;
		max-width: 100%;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
	}
	:where(.cta__actions) :global(.cta__primary) {
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__secondary) {
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__secondary:where(.so-btn--text)) {
		min-height: 44px;
	}

	/* On the soft panel the button takes the brand's fill, and the text link the panel's text colour. */
	:where(.cta--tone-muted .cta__actions) :global(.cta__primary) {
		--so-btn-bg: var(--so-color-brand);
		--so-btn-bg-hover: var(--so-color-brand-strong);
		--so-btn-fg: var(--so-color-on-brand);
	}
	:where(.cta--tone-muted .cta__actions) :global(.cta__secondary) {
		--so-btn-fg: var(--so-color-text);
	}

	/* From tablet up the panel is centred, its actions in a row under the copy. */
	@media (min-width: 768px) {
		.cta__panel {
			align-items: center;
			padding-block: clamp(3.5rem, 2rem + 3.2vw, 4.5rem);
			padding-inline: var(--so-space-2xl);
			text-align: center;
		}
		.cta__copy {
			align-items: center;
		}
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: center;
			gap: var(--so-space-xl);
		}
		:where(.cta__actions) :global(.cta__primary),
		:where(.cta__actions) :global(.cta__secondary) {
			width: fit-content;
		}

		:where(.cta--layout-start, .cta--layout-compact, .cta--layout-stacked) .cta__panel {
			align-items: start;
			text-align: start;
		}
		:where(.cta--layout-start, .cta--layout-compact, .cta--layout-stacked) .cta__copy {
			align-items: start;
		}
		:where(.cta--layout-start, .cta--layout-compact, .cta--layout-stacked) .cta__actions {
			justify-content: start;
		}

		/* The compact bar sets its actions beside the copy, level with its middle, from tablet up. The start-aligned panel
		   keeps them under its words at every width (round 1, 1.8): an invitation's button follows the sentence it
		   answers, on the same edge, so the eye goes heading, lead, button; set at the band's far edge it stood hundreds of
		   pixels from its words on a wide window. Six of eight reference calls to action put the button under the copy. */
		:where(.cta--layout-compact) .cta__panel {
			flex-direction: row;
			flex-wrap: wrap;
			align-content: center;
			align-items: center;
			justify-content: space-between;
		}
		:where(.cta--layout-compact) .cta__copy {
			flex-grow: 1;
			width: 28rem;
			max-width: 44rem;
		}
		:where(.cta--layout-compact) .cta__actions {
			flex-shrink: 0;
		}
	}

	@media (min-width: 1024px) {
		.cta__panel {
			padding-inline: min(var(--so-space-3xl), 7vw);
		}
	}
	/* A full band keeps the panel’s background and the site’s reading edges.
	   The width is measured here, so it works inside a narrower container too. */
	.cta:where(.cta--frame-band) {
		padding: 0;
	}
	:where(.cta--frame-band) .cta__inner {
		max-width: none;
	}
	:where(.cta--frame-band) .cta__panel {
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		border: 0;
		border-radius: 0;
	}

	:where(.cta--layout-compact) .cta__panel {
		padding-block: var(--so-space-xl);
		gap: var(--so-space-lg);
	}
	:where(.cta--layout-compact) .cta__heading {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.cta--layout-compact) .cta__lead {
		max-width: 38em;
		margin-block-start: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
</style>
