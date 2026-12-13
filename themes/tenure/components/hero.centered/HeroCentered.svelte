<script>
	/**
	 * The plaque without a photograph: the deep ground is the panel, the words start-aligned on the page's edge. The
	 * eyebrow stands on a hairline that runs the width of the words, and under it the heading at display size, a line
	 * of supporting text, one primary action with an arrow link beside it, and a short practical note. Centring is an
	 * option for a heading of a line or two.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Independent financial planning',
		heading = 'Plain advice on retirement, family money and what you leave behind',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'For families and business owners who would like one planner to know their whole picture, and to stay with them for the years ahead.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'The first conversation is an hour, at our office or at your home, and costs nothing.',
		variant_tone = 'inverse',
		variant_layout = 'start',
		variant_height = 'default',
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
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, `hero--height-${variant_height}`, so_px?.root && 'so-px', so_o?.root, className]}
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
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* An opening screen's presence without a picture: a minimum height, the words centred in it. */
	.hero {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow-wrap: anywhere;
		align-content: center;
		min-height: clamp(28rem, 62svh, 38rem);
		padding-block: var(--so-space-section);
	}
	.hero:where(.hero--height-compact) {
		min-height: 0;
		padding-block: var(--so-space-2xl);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.hero) {
		--hero-rule: var(--so-color-border);
	}
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-rule: color-mix(in srgb, currentColor 30%, transparent);
	}
	:where(.hero--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--hero-rule: color-mix(in srgb, currentColor 30%, transparent);
	}

	.hero__container {
		position: relative;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 52rem;
	}
	:where(.hero--layout-default) .hero__content {
		align-items: center;
		margin-inline: auto;
		text-align: center;
	}

	/* The eyebrow on its hairline, the width of the words. */
	.hero__eyebrow {
		align-self: stretch;
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid var(--hero-rule);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}
	:where(.hero__eyebrow) + .hero__heading {
		margin-block-start: var(--so-space-lg);
	}
	.hero__heading {
		max-width: 17em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.hero__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.hero__actions {
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		margin-block-start: var(--so-space-xl);
	}
	.hero__actions:where(:not(:has(> *))) {
		display: none;
	}
	:where(.hero__content) > :is(.hero__lead, .hero__note, .hero__actions):where(:first-child) {
		margin-block-start: 0;
	}
	:where(.hero--layout-default) .hero__actions {
		justify-content: center;
	}
	.hero__note {
		max-width: 36em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	@media (max-width: 767.98px) {
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
			align-items: flex-start;
		}
		:where(.hero--layout-default) .hero__actions {
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__action:where(.so-btn--primary)) {
			width: 100%;
		}
	}
</style>
