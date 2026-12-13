<script>
	/**
	 * Centred hero, Solway's calm introduction for a short page (a single-purpose page, a notice that the practice has
	 * moved, an enquiry page): an eyebrow, a heading, a lead, up to two actions and a short practical note beneath them,
	 * with no picture. It is not the site's usual opening, which is the split hero with its practical strip; it keeps the
	 * same type and the same opening ground, in one narrow column. The note is a plain line of practical words (when the
	 * phone is answered, what the first call costs).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Appointments',
		heading = 'Make an appointment at Redland Physiotherapy',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Tell us which days work for you and whether you would prefer a morning or afternoon visit. We’ll reply with available times.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		secondaryStyle = 'secondary',
		note = 'We answer the phone Monday to Friday, 8.30am to 5pm.',
		variant_tone = 'opening',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primary || secondary);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
</script>

{#if hasContent || so_px?.root || so_editing}
<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, !so_editing && 'hero--rise', so_px?.root && 'so-px', so_o?.root, className]}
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
						{#if primary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if secondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryStyle} class={['hero__action', secondaryStyle === 'text' && 'hero__action--quiet', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.hero {
		position: relative;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-opening) {
		background: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.hero__container {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The copy is one narrow column: centred as a block, its lines centred too in the default layout. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: 46rem;
		margin-inline: auto;
		text-align: center;
	}
	:where(.hero--layout-start) .hero__content {
		align-items: start;
		max-width: 44rem;
		margin-inline: 0;
		text-align: start;
	}

	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-opening) .hero__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}
	.hero__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 27em;
		text-wrap: pretty;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	.hero__lead:where(:dir(rtl)) {
		max-width: 22em;
	}
	:where(.hero--tone-opening) .hero__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.hero--tone-inverse) .hero__lead,
	:where(.hero--tone-brand) .hero__lead {
		color: color-mix(in srgb, currentColor 88%, transparent);
	}

	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		justify-content: center;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero--layout-start) .hero__actions {
		justify-content: flex-start;
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__action--quiet) {
		min-width: 44px;
		min-height: 44px;
		width: fit-content;
	}
	@media (min-width: 640px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: fit-content;
		}
	}

	:is(.hero__lead, .hero__actions, .hero__note):where(:first-child) {
		margin-block-start: 0;
	}
	:where(.hero--layout-default .hero__actions) :global(.hero__action--quiet) {
		align-self: center;
		text-align: center;
		text-wrap: balance;
	}

	/* The practical note: small and muted, a step under the actions. */
	.hero__note {
		max-width: 27em;
		text-wrap: pretty;
		margin-block-start: var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-opening) .hero__note {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.hero--tone-inverse) .hero__note,
	:where(.hero--tone-brand) .hero__note {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	@media (prefers-reduced-motion: no-preference) {
		.hero__content:where(.hero--rise .hero__content) {
			animation: hero-rise 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
		}
		@keyframes hero-rise {
			from {
				opacity: 0;
				translate: 0 6px;
			}
		}
	}
</style>
