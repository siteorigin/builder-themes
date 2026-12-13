<script>
	/**
	 * A closing panel or a full-width band in any tone. With two links, keep the
	 * second beside the button or under the copy. Keep a practical note with the actions.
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
		note = '',
		stageRings = 'end',
		so_editing,
		variant_tone = 'stage',
		variant_frame = 'panel',
		variant_layout = 'start',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const secondary = $derived(has(secondaryLabel) && (so_editing || has(secondaryLink)));
	const underCopy = $derived(secondaryPlace === 'copy' && secondary);
	const hasActions = $derived(primary || (secondary && !underCopy));
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || underCopy || (has(note) && !hasActions));
</script>

{#snippet second()}
	<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={underCopy ? 'link' : 'text'} class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
{/snippet}

{#snippet smallPrint()}
	<p class={['cta__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>
{/snippet}

<section
	class={[
		'cta', 'so-section',
		`cta--tone-${variant_tone}`,
		`cta--layout-${variant_layout}`,
		`cta--frame-${variant_frame}`,
		!so_editing && !hasCopy && !hasActions && 'cta--empty',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', hasCopy && hasActions && 'cta__panel--paired', `cta__panel--rings-${stageRings}`, so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if underCopy}<p class="cta__second">{@render second()}</p>{/if}
					{#if has(note) && !hasActions}{@render smallPrint()}{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class="cta__next">
					<div class={['cta__actions', so_o?.actions]}>
						{#if primary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if secondary && !underCopy}
							{@render second()}
						{/if}
					</div>
					{#if has(note)}{@render smallPrint()}{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/* design-lint-allow-component spacing-budget: a panel groups copy and actions at three paddings, one per breakpoint */
	.cta {
		align-content: center;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
	}
	.cta--empty { display: none; }
	.cta__inner {
		width: 100%;
		min-width: 0;
		margin-inline: auto;
	}
	.cta__panel {
		--cta-action-width: 44;
		position: relative;
		align-content: center;
		overflow-wrap: anywhere;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 1px solid var(--cta-line);
		border-radius: calc(var(--so-radius-frame, var(--so-radius-lg)) + var(--so-space-2xs));
		background-color: var(--cta-ground);
		color: var(--cta-ink);
	}
	:where(.cta--tone-stage) {
		--cta-ground: var(--so-color-stage, var(--so-color-brand));
		--cta-ink: var(--so-color-on-stage, var(--so-color-on-brand));
		--cta-line: transparent;
	}
	:where(.cta--tone-stage) .cta__panel {
		--so-surface-link: var(--cta-ink);
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.cta--tone-stage) .cta__panel:where(:not(.cta__panel--rings-off)) {
		background-image: repeating-radial-gradient(
			circle at var(--cta-rings, 82%) 130%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.cta__panel--rings-end:where(:dir(rtl)) {
		--cta-rings: 18%;
	}
	.cta__panel--rings-center {
		--cta-rings: 50%;
	}
	:where(.cta--tone-default) {
		--cta-ground: var(--so-color-surface);
		--cta-ink: var(--so-color-text);
		--cta-line: var(--so-color-border);
	}
	:where(.cta--tone-default.cta--frame-band) {
		--cta-ground: var(--so-color-background);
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
	/* On the product stage the small eyebrow takes the fill's full ink (a softened ink falls under 4.5:1). */
	:where(.cta--tone-stage) .cta__eyebrow {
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
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-family: var(--so-text-lead-family);
		font-weight: var(--so-text-lead-weight);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.cta__next {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.cta__note {
		margin: 0;
		max-width: 36ch;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.cta__actions {
		min-width: 0;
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
		display: inline-block;
		max-width: 100%;
		min-height: 44px;
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}

	@media (max-width: 479.98px) {
		.cta__next {
			width: 100%;
			text-align: center;
		}
		:where(.cta__next) .cta__note { margin-inline: auto; }
		:where(.cta__actions) > :global(.cta__action) {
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
		/* Long labels wrap within their share. With no action the copy gets the whole measure. */
		:where(.cta--layout-start) .cta__panel--paired {
			grid-template-columns: minmax(0, 1fr) fit-content(calc(var(--cta-action-width) * 1%));
			align-items: center;
			column-gap: var(--so-space-3xl);
		}
		:where(.cta--layout-start .cta__panel--paired) .cta__next {
			align-items: flex-end;
			text-align: end;
		}
		:where(.cta--layout-start .cta__panel--paired) .cta__actions {
			justify-content: flex-end;
		}
	}

	/* The band runs to both edges. The copy stays on the content grid. */
	.cta:where(.cta--frame-band) {
		padding: 0;
	}
	:where(.cta--frame-band) .cta__panel {
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		border: 0;
		border-radius: 0;
	}

	/* Centred: a short column, the actions beneath it. */
	:where(.cta--layout-centered) .cta__panel {
		justify-items: center;
		text-align: center;
	}
	:where(.cta--layout-centered) .cta__note,
	:where(.cta--layout-centered) .cta__lead {
		margin-inline: auto;
	}
	:where(.cta--layout-centered) .cta__next {
		align-items: center;
	}
	:where(.cta--layout-centered) .cta__actions {
		width: 100%;
		justify-content: center;
	}
</style>
