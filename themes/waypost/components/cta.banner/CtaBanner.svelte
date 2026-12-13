<script>
	/**
	 * Call to action: a full-width band, start-aligned. The copy (a short label, a heading and a line of what happens
	 * next) sits at the start and the one button, with an optional text link, at the end, level with the copy's last
	 * line; stacked, the actions follow the copy. The band can follow the page, sit in a frame or run edge to edge. It never claims more
	 * than its words say, so a button that asks for availability is worded as a request.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Stay with us',
		heading = 'Have dates in mind?',
		headingLevel = 'h2',
		lead = 'Tell us when you would like to stay and how many people are coming. We will write back with the rooms and rates for those dates.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		inset = false,
		secondButton = false,
		variant_tone = 'brand',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	// Edit keeps an unfinished button selectable. A visitor gets no empty action row.
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primaryShown || secondaryShown);
</script>

{#if hasCopy || hasActions || so_editing}
	<section
		class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, inset && 'cta--inset', hasCopy && 'cta--with-copy', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['cta__inner', so_o?.container]}>
			<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
				{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
				{#if hasCopy}
					<div class={['cta__copy', so_o?.content]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if hasActions}
					<div class={['cta__actions', so_o?.actions]}>
						{#if primaryShown}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if secondaryShown}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={primaryShown ? (secondButton ? 'secondary' : 'text') : 'primary'} class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* The band is the panel: it runs the section's full width and keeps its content on the page's content edge. The
	   section itself carries no padding, so the band's own is the only room above and below. */
	.cta {
		align-content: center;
		padding: 0;
		overflow-wrap: anywhere;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta__inner {
		width: 100%;
		margin-inline: auto;
		container-type: inline-size;
	}
	.cta--inset {
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
	}
	:where(.cta--inset) .cta__inner {
		max-width: var(--so-container-content);
	}
	.cta__panel {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-3xl);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		/* Brand, by default: the ground the panel paints and the colours drawn on it. */
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--cta-muted: color-mix(in srgb, var(--so-color-on-brand) 88%, transparent);
		--cta-eyebrow: var(--so-color-on-brand);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	.cta__panel:where(.cta--tone-muted *, .cta--tone-default *) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--cta-muted: var(--so-color-muted);
		--cta-eyebrow: var(--so-color-brand);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}
	.cta__panel:where(.cta--tone-default *) {
		background-color: var(--so-color-background);
	}
	.cta__panel:where(.cta--tone-inverse *) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--cta-muted: color-mix(in srgb, var(--so-color-on-inverse) 86%, transparent);
		--cta-eyebrow: var(--so-color-accent);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		min-width: 0;
	}
	.cta__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--cta-eyebrow);
	}
	.cta__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.cta__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.cta__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--cta-muted);
	}

	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-md);
	}
	@container (width < 40rem) {
		:where(.cta__actions) :global(.cta__action),
		:where(.cta__actions) :global(.cta__link) {
			inline-size: 100%;
		}
	}
	:where(.cta__actions) :global(.cta__action),
	:where(.cta__actions) :global(.cta__link) {
		justify-content: center;
	}
	:where(.cta__actions) :global(.cta__link:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
	}

	@container (min-width: 40rem) {
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.cta__actions) :global(.cta__link:where(.so-btn--text)) {
			justify-content: flex-start;
		}
	}
	/* Copy at the start and the actions at the end, level with its last line; the start layout stacks them. */
	@container (min-width: 58rem) {
		:where(.cta--layout-default) .cta__panel {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
			gap: var(--so-space-3xl);
		}
		:where(.cta--layout-default.cta--with-copy) .cta__actions {
			/* Long labels can wrap without squeezing the heading into a column of letters. */
			flex: 0 1 auto;
			min-inline-size: 0;
			max-inline-size: 42%;
			justify-content: flex-end;
		}
	}
</style>
