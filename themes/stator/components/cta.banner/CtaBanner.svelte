<script>
	/**
	 * Call to action: a closing panel with an eyebrow, a heading, a line of copy that says what happens next, one button
	 * and an optional text link. Its tone colours the panel rather than the band (dark by default). Start-aligned
	 * (the default) puts the copy at the start and the actions at the end of one row; Centred stacks them.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Get started',
		heading = 'Plan your team’s next week in Taskline',
		headingLevel = 'h2',
		lead = 'Start a project, invite your team and assign this week’s work before the day ends.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		secondaryPlace = 'beside',
		variant_tone = 'inverse',
		variant_layout = 'start',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const underCopy = $derived(secondaryPlace === 'copy' && has(secondaryLabel));
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || underCopy);
	const hasActions = $derived(has(primaryLabel) || (has(secondaryLabel) && !underCopy));
</script>

{#snippet second()}
	<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={underCopy ? 'link' : 'text'} class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
{/snippet}

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if underCopy}<p class="cta__second">{@render second()}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel) && !underCopy}
						{@render second()}
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* design-lint-allow-component spacing-budget: a panel groups copy and actions at three paddings, one per breakpoint */
	/*
	 * The stage again, to close the page: one wide panel on the page's own ground (the tone paints the panel, not the band). Start-aligned, the copy takes
	 * the start of a row and the actions its end, level with its middle; Centred stacks them. The panel sets the
	 * colours drawn on its ground, since the root's tone class is not always the panel's.
	 */
	.cta {
		align-content: center;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
	}
	.cta__inner {
		min-width: 0;
	}
	.cta__panel {
		position: relative;
		isolation: isolate;
		display: grid;
		gap: var(--so-space-xl);
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 1px solid var(--cta-line);
		border-radius: calc(var(--so-radius-frame, var(--so-radius-lg)) + var(--so-space-2xs));
		background-color: var(--cta-ground);
		color: var(--cta-ink);
	}
	:where(.cta--tone-default) {
		--cta-ground: var(--so-color-stage, var(--so-color-brand));
		--cta-ink: var(--so-color-on-stage, var(--so-color-on-brand));
		--cta-line: transparent;
	}
	:where(.cta--tone-default) .cta__panel {
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		background-image: repeating-radial-gradient(
			circle at 82% 130%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	:where(.cta--tone-muted) {
		--cta-ground: var(--so-color-surface-alt);
		--cta-ink: var(--so-color-text);
		--cta-line: var(--so-color-border);
	}
	:where(.cta--tone-inverse) {
		--cta-ground: var(--so-color-inverse);
		--cta-ink: var(--so-color-on-inverse);
		/* Strong enough to edge the band where the page itself is dark (Midnight). */
		--cta-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
	}
	.cta__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 44rem;
	}
	.cta__eyebrow {
		color: color-mix(in srgb, currentColor 72%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* On the brand fill the small eyebrow takes the fill's full ink (a softened ink falls under 4.5:1). */
	:where(.cta--tone-default) .cta__eyebrow {
		color: var(--cta-ink);
	}
	:where(.cta--tone-inverse) .cta__eyebrow::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: 0.75em;
		border-radius: calc(var(--so-radius-sm) / 6);
		background: var(--so-color-accent);
		vertical-align: 0.05em;
	}
	.cta__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.cta__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-md);
	}
	/* A 44px target with its words centred in it: padding rather than flex, since the theme lays a text link out inline
	   (so a wrapped label keeps its arrow on its last word). */
	:where(.cta__actions) :global(.cta__link) {
		align-self: flex-start;
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}

	.cta__second {
		margin: 0;
	}
	:where(.cta__second) :global(.cta__link) {
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}

	@media (max-width: 479.98px) {
		:where(.cta__actions) > :global(*) {
			width: 100%;
		}
		:where(.cta__actions) :global(.cta__link) {
			width: auto;
			align-self: center;
		}
	}
	@media (min-width: 768px) {
		.cta__panel {
			padding: var(--so-space-2xl);
		}
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.cta__actions) :global(.cta__link) {
			align-self: center;
		}
	}
	@media (min-width: 1024px) {
		.cta__panel {
			padding: calc(var(--so-space-3xl) * 1.1) var(--so-space-3xl);
		}
		:where(.cta--layout-start) .cta__panel {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
			column-gap: var(--so-space-3xl);
		}
		:where(.cta--layout-start) .cta__actions {
			justify-content: flex-end;
		}
	}

	/* Centred: a short column, the actions beneath it. */
	:where(.cta--layout-default) .cta__panel {
		justify-items: center;
		text-align: center;
	}
	:where(.cta--layout-default) .cta__lead {
		margin-inline: auto;
	}
	:where(.cta--layout-default) .cta__actions {
		justify-content: center;
	}
</style>
