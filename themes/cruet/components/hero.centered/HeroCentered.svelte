<script>
	/**
	 * Centered hero, Cruet's menu head: the name of the day's offer set between two rules like the top of a printed menu,
	 * with a short italic note under the buttons for the practical detail (hours, last orders, who to tell about an
	 * allergy). Centred by default; Start-aligned hangs the same block from the start edge.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open today, 11 to 3',
		heading = 'Lunch at Juniper Table',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Two soups, a market salad and a sandwich on our own bread. Come as you are; the long table is first come, first served.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Tell us about allergies when you order, and the kitchen will talk you through each plate.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if has(primaryLabel)}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if has(secondaryLabel)}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone paints its ground and the ink of the rules: the text's own colour on the light tones, the ground's text on
	 * the dark and brand ones, with a hairline mixed from it.
	 */
	:where(.hero--tone-default) {
		--hero-ink: var(--so-color-text);
		--hero-edge: var(--so-color-border);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.hero--tone-muted) {
		--hero-ink: var(--so-color-text);
		--hero-edge: var(--so-color-border);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		--hero-ink: var(--so-color-on-inverse);
		--hero-edge: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.hero--tone-brand) {
		--hero-ink: var(--so-color-on-brand);
		--hero-edge: color-mix(in srgb, var(--so-color-on-brand) 40%, transparent);
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.hero {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.hero__container {
		position: relative;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The block between its two rules: a heavy line over a hairline above, the same turned over below. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: var(--so-container-reading);
		margin-inline: auto;
		text-align: center;
	}
	:where(.hero--layout-start) .hero__content {
		align-items: flex-start;
		max-width: var(--so-container-menu, var(--so-container-content));
		margin-inline: 0;
		text-align: start;
	}
	.hero__content::before,
	.hero__content::after {
		content: '';
		align-self: stretch;
		block-size: 4px;
	}
	.hero__content::before {
		margin-block-end: var(--so-space-xl);
		border-block-start: 2px solid var(--hero-ink);
		border-block-end: 1px solid var(--hero-edge);
	}
	.hero__content::after {
		margin-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--hero-edge);
		border-block-end: 2px solid var(--hero-ink);
	}

	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}

	.hero__heading {
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	:where(.hero--layout-start) .hero__heading {
		max-width: 16em;
	}

	.hero__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: balance;
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) .hero__lead {
		color: var(--so-color-on-brand);
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero--layout-start) .hero__actions {
		justify-content: flex-start;
	}

	/* The note: a line of the display face in italic, the way a menu sets its small print about the kitchen. */
	.hero__note {
		max-width: 34em;
		margin-block-start: var(--so-space-lg);
		color: var(--so-color-muted);
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) .hero__note {
		color: var(--so-color-on-brand);
	}

	@media (max-width: 767.98px) {
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
	}
</style>
