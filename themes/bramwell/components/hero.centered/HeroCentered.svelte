<script>
	/**
	 * The type-led opening: a left-aligned display heading hung from a ruled dateline (a hairline with the eyebrow on
	 * it), with no picture. The name is historical; nothing is centred. Stacked, the lead and actions sit under the
	 * heading; in the Heading beside copy layout they hang in a start rail beside it from desktop up.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'Advice that fits the business you run today',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Every engagement starts with a conversation about what is happening in the business, and ends with a written summary of what we found and what we would do next.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'The first conversation is free, with no obligation to go further.',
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
	// A secondary action that stands alone is the hero's one action, so it is drawn as the primary.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasCopy = $derived(has(lead) || hasActions || has(note));
	const hasContent = $derived(has(eyebrow) || has(heading) || hasCopy);
</script>

{#snippet title()}
	<svelte:element
		this={headingLevel}
		data-so-text={so_text?.('heading')}
		data-appear={headingEntrance === 'words' ? 'words' : undefined}
		class={['hero__heading', so_o?.heading]}
	>{heading}</svelte:element>
{/snippet}

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading) && variant_layout === 'start'}
					<!-- Beside the copy the heading fills its share of the row, and keeps its own measure inside it. -->
					<div class={['hero__title-column', so_o?.titleColumn]}>{@render title()}</div>
				{:else if has(heading)}{@render title()}{/if}
				{#if hasCopy}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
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

	.hero__heading {
		margin-block-start: var(--so-space-xl);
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
		margin-block-start: var(--so-space-lg);
	}
	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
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
		color: color-mix(in srgb, currentColor 78%, transparent);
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
	   eight of twelve columns to start, its last one clear. */
	@media (min-width: 1024px) {
		:where(.hero--layout-start) .hero__content {
			display: grid;
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.hero--layout-start) .hero__eyebrow {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		:where(.hero--layout-start) .hero__title-column {
			grid-column: 1 / span var(--hero-span);
			grid-row: 2;
			min-width: 0;
		}
		:where(.hero--layout-start) .hero__heading {
			/* Leave the last track clear inside the wider rail, keeping the divider on the gutter. */
			--hero-inset: clamp(0, var(--hero-span) - 3, 1);
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--hero-inset) / var(--hero-span));
			max-width: none;
		}
		:where(.hero--layout-start) .hero__copy {
			grid-column: calc(var(--hero-span) + 1) / -1;
			grid-row: 2;
			margin-block-start: var(--so-space-xl);
		}
		/* With no heading the copy keeps its columns on the first row below the eyebrow. */
		:where(.hero--layout-start) .hero__copy:where(:first-child) {
			grid-column: 1 / span round(var(--hero-columns) * 7 / 12, 1);
		}
	}
</style>
