<script>
	/**
	 * Call to action, Octavo's way. The move: a ruled panel, not a banner. A rule runs across the top, the copy starts
	 * at the start edge, and one primary action (with an optional text link) closes it; nothing is centred and nothing
	 * is a card. Its tone colours the panel rather than the band: the default is the page's own ground held by two
	 * rules, the soft and dark tones fill it. `start` stacks the copy over its actions, `row` sets the actions at the
	 * far end of the copy on a wide screen.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Field Notes Quarterly',
		heading = 'Four issues a year, sent when they are ready',
		headingLevel = 'h2',
		lead = 'Each issue gathers six essays on everyday design and the places we live in. Start with the current one, or read back through the archive.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'start',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
</script>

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
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* The band is the page's own ground; the tone paints the panel inside it. */
	.cta {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* One rule across the top, a lighter one under: the panel is held by its rules, not boxed. */
	.cta__panel {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		padding-inline: 0;
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	/* A filled panel keeps the same rules, and takes air inside them so its words do not touch its edge. */
	:where(.cta--tone-muted) .cta__panel {
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-space-xl);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.cta--tone-inverse) .cta__panel {
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-space-xl);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 40rem;
	}
	.cta__eyebrow {
		margin: 0 0 calc(var(--so-space-2xs) * -1);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	.cta__heading {
		margin: 0;
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.cta__lead {
		margin: 0;
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__lead {
		color: var(--so-color-on-inverse);
	}

	/* The action and its text link share a baseline and wrap together; every target is at least 44 px. */
	.cta__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	/* The buttons are SoLink's elements, so they are reached through :global() from the row that holds them. */
	:where(.cta__actions) :global(.cta__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/* On a wide screen the row layout sets the action at the far end of the copy, on the heading's last baseline. */
	@media (min-width: 768px) {
		:where(.cta--layout-row) .cta__panel {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			gap: var(--so-space-2xl);
		}
		:where(.cta--layout-row) .cta__actions {
			flex: none;
			justify-content: flex-end;
		}
	}
</style>
