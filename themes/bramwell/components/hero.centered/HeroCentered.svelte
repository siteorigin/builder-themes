<script>
	/**
	 * The type-led opening. An eyebrow and an optional edition or reference sit together under a single rule.
	 * On a wide screen the copy can share the line with the heading, in either the start or the end rail.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		reference = '',
		heading = 'What should you hand over to your next hire?',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We work through a week in your business with you. Together we separate the decisions only you can make from the work a new colleague could take on.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Bring a recent diary and a list of the jobs that keep slipping.',
		variant_tone = 'default',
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

	const hasPrimary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const hasSecondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(hasPrimary || hasSecondary);
	// A secondary action that stands alone is the hero's one action, so it is drawn as the primary.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasCopy = $derived(has(lead) || hasActions || has(note));
	const hasDateline = $derived(has(eyebrow) || has(reference));
	const hasContent = $derived(hasDateline || has(heading) || hasCopy);
	const beside = $derived(variant_layout !== 'default' && has(heading) && hasCopy);
</script>

{#if hasContent || so_editing}
<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${beside ? variant_layout : 'default'}`, so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
				{#if hasDateline}
					<div class={['hero__dateline', so_o?.dateline]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(reference)}<p data-so-text={so_text?.('reference')} class={['hero__reference', so_o?.reference]}>{reference}</p>{/if}
					</div>
				{/if}
				{#if has(heading)}
					<div class={['hero__title-column', so_o?.titleColumn]}>
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
							class={['hero__heading', so_o?.heading]}
						>{heading}</svelte:element>
					</div>
				{/if}
				{#if hasCopy}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if hasPrimary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if hasSecondary}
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
{/if}

<style>
	/* Each tone paints its ground from the core tokens. */
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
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

	/* The ruled dateline: the one strong rule of the opening, with the eyebrow set on it. */
	.hero__content {
		--hero-split: 8;
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}

	.hero__dateline {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		width: 100%;
	}
	.hero__reference {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.hero__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}

	.hero__title-column {
		width: 100%;
		min-width: 0;
		container-type: inline-size;
	}
	.hero__title-column:where(.hero__dateline + *) {
		margin-block-start: var(--so-space-xl);
	}
	.hero__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}

	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		width: 100%;
	}
	.hero__copy:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* Stacked and full width on a phone, a row from tablet up. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	.hero__actions:where(:first-child) {
		margin-block-start: 0;
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	.hero__note {
		margin-block-start: var(--so-space-md);
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__note {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	/* With no lead above it, the note is the first line of the copy. */
	.hero__note:where(:first-child) {
		margin-block-start: 0;
	}

	@media (min-width: 768px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
	}

	/* Heading beside copy: from desktop the heading and copy share the site grid, the heading taking
	   eight of twelve columns to start. The same share can stand at either end. */
	@media (min-width: 1024px) {
		:where(.hero--layout-start, .hero--layout-end) .hero__content {
			display: grid;
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.hero--layout-start, .hero--layout-end) .hero__dateline {
			grid-column: 1 / -1;
			grid-row: 1;
			padding-block-end: var(--so-space-xl);
		}
		:where(.hero--layout-start, .hero--layout-end) .hero__title-column {
			grid-column: 1 / span var(--hero-span);
			grid-row: 2;
			margin-block-start: 0;
		}
		:where(.hero--layout-start, .hero--layout-end) .hero__heading {
			max-width: none;
			font-size: clamp(var(--so-text-h2-size), 12cqi, var(--so-text-display-size));
		}
		:where(.hero--layout-start, .hero--layout-end) .hero__copy {
			grid-column: calc(var(--hero-span) + 1) / -1;
			grid-row: 2;
			margin-block-start: 0;
		}
		:where(.hero--layout-start) .hero__title-column {
			padding-inline-end: var(--so-space-lg);
		}
		:where(.hero--layout-end) .hero__title-column {
			grid-column: span var(--hero-span) / -1;
		}
		:where(.hero--layout-end) .hero__copy {
			grid-column: 1 / span calc(var(--hero-columns) - var(--hero-span));
			padding-inline-end: var(--so-space-lg);
		}
	}
</style>
