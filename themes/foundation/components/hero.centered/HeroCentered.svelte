<script>
	/**
	 * Centred hero: a display heading over one line of copy and a pair of buttons, centred in a tall band of air, with an
	 * optional note beneath. The start-aligned layout sets the same column against the start edge.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Interior design studio',
		heading = 'Designed for living in, not just for photographs',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We plan rooms around the people who use them, from the first cup of coffee at the kitchen table to the last light out.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'The first call is free. We agree a fee before we visit.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Edit keeps the label selectable while its destination is being chosen. A missing action leaves no row behind.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	hidden={!so_editing && !hasContent && !so_px?.root}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						data-so-text={so_text?.('heading')}
						this={headingLevel}
						class={['hero__heading', so_o?.heading]}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if primary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if secondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={primary ? 'secondary' : 'primary'} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* A hero opens with more air than a section. */
	.hero {
		padding-block: clamp(5rem, 3.5rem + 7vw, 10rem);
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

	/* The Container part places the copy: in the middle, or at the start in the start layout, wherever its alignment
	   is set. */
	.hero__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.hero--layout-start) .hero__inner {
		align-items: start;
	}

	/* The Copy part: the whole container's width until a maximum width narrows it. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-xs);
		width: 100%;
		text-align: center;
	}
	:where(.hero--layout-start) .hero__content {
		align-items: start;
		text-align: start;
	}

	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}

	.hero__heading {
		max-width: 15em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}

	.hero__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	/* Stacked full width on a phone; from tablet up, a row centred under the copy (or at its start). */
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
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}

	/* On a dark ground the quiet text keeps the ground's colour, softened; on brand it takes the brand's own. */
	:where(.hero--tone-inverse) .hero__lead,
	:where(.hero--tone-inverse) .hero__note {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:where(.hero--tone-brand) .hero__lead,
	:where(.hero--tone-brand) .hero__note {
		color: var(--so-color-on-brand);
	}

	@media (min-width: 768px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: center;
		}
		:where(.hero--layout-start) .hero__actions {
			justify-content: start;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
	}

	@media (min-width: 1024px) {
		.hero__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* Keep a single line of copy or a row of actions centred in its own right. */
	.hero__lead:where(:first-child),
	.hero__actions:where(:first-child),
	.hero__note:where(:first-child) {
		margin-block-start: 0;
	}
</style>
