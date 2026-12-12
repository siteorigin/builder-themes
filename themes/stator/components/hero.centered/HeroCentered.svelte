<script>
	/**
	 * Centered hero: a short statement in the display size, one row of actions and a mono note under them (what it
	 * runs on, what the first step is). It carries no picture, so it opens a page that proves itself further down.
	 * Centred or start-aligned, on four grounds.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Project coordination',
		heading = 'Plan it, assign it, review it',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Taskline brings a small team’s tasks, owners and reviews into one workspace, so the next step is never a guess.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Runs in any current browser, on desktop and phone.',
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
	}
	:where(.hero--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.hero {
		align-content: center;
		position: relative;
		padding-block: var(--so-space-section);
		overflow-x: clip;
	}
	.hero__container {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: center;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* One column on the start edge; centred, the same column sits on the page's middle. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		width: 100%;
		max-width: 52rem;
		min-width: 0;
	}
	:where(.hero--layout-default) .hero__content {
		align-items: center;
		margin-inline: auto;
		text-align: center;
	}
	.hero__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	/* Small text on the brand fill takes the fill's full ink: a softened ink drops under 4.5:1 in Neutral. */
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}
	.hero__heading {
		margin: 0 0 var(--so-space-sm);
		max-width: 17em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.hero__lead {
		margin: 0 0 var(--so-space-lg);
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}
	:where(.hero--tone-brand) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-brand) 88%, transparent);
	}
	/* Without a lead the heading still keeps its room above the buttons. */
	.hero__heading:where(:last-child),
	.hero__lead:where(:last-child) {
		margin-block-end: 0;
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	:where(.hero--layout-default) .hero__actions {
		justify-content: center;
	}
	/* The note is the page's quiet technical voice: mono, small, under the buttons. */
	.hero__note {
		margin: var(--so-space-lg) 0 0;
		max-width: 36em;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
	:where(.hero--tone-brand) .hero__note {
		color: var(--so-color-on-brand);
	}
	.hero__note:where(:first-child) {
		margin-block-start: 0;
	}
	@media (max-width: 479px) {
		.hero__content {
			align-items: stretch;
		}
		:where(.hero--layout-default) .hero__content {
			align-items: stretch;
		}
		.hero__actions {
			flex-direction: column;
			align-items: stretch;
		}
		/* The theme sizes a button to its label; here a button is the row's width. */
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
	}
</style>
