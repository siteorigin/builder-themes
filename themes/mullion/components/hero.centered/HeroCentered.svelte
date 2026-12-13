<script>
	/**
	 * Type-only hero, Mullion's quiet opener for a page with no picture to lead with: a small label, a
	 * display heading, a short statement, up to two actions and a note, all starting on the grid's first column (never
	 * centred). The wide layout lets the heading run across ten columns; the narrow one keeps everything in a reading
	 * column. The component keeps the id it has in every theme; "centered" is only its name.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Architecture and interiors',
		heading = 'Houses and extensions in brick and timber, drawn for the way you live',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A small studio working with families on homes of one to three storeys, from the first conversation to the keys.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Tell us about your site and the rooms you have in mind.',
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

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, (so_editing || so_o?.root) && 'hero--reserved', so_px?.root && 'so-px', so_o?.root, className]}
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
	/* The type is the whole picture here, so the opener keeps the air a hero has. */
	.hero {
		--hero-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--tone-brand) {
		--hero-muted: color-mix(in srgb, var(--so-color-on-brand) 76%, var(--so-color-brand));
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	/* The Container part: the grid's width, with everything on its start edge. */
	.hero__container {
		display: flex;
		flex-direction: column;
		align-items: start;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* An opening with no picture: the title is the exhibit. The wide layout sets it large across the page, and its
	   statement begins on the line the pictures of other pages begin on, a quarter of the way in; the narrow one holds
	   everything to a reading column. */
	/* How many twelfths in the wide layout's statement, buttons and note begin. */
	.hero__content {
		--hero-statement-inset: 3;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		width: 100%;
	}
	:where(.hero--layout-start) .hero__content {
		max-width: var(--so-container-reading);
	}
	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-muted);
	}
	.hero__heading {
		text-wrap: balance;
		max-width: 18em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	.hero__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--hero-muted);
	}
	.hero__actions {
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-xl);
	}
	/* A text link keeps a 44px target without drawing a taller line. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}
	.hero__note {
		max-width: 36em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	@media (min-width: 1024px) {
		:where(.hero--layout-default) .hero__heading {
			max-width: 14em;
			font-size: calc(var(--so-text-display-size) * 1.3);
			line-height: 1.02;
		}
		.hero__lead:where(.hero--layout-default *),
		.hero__actions:where(.hero--layout-default *),
		.hero__note:where(.hero--layout-default *) {
			margin-inline-start: calc((100% + var(--so-grid-gutter)) * var(--hero-statement-inset) / 12);
		}
		.hero__lead:where(.hero--layout-default *) {
			margin-block-start: var(--so-space-xl);
		}
	}
	/* SoLink omits an action without a destination. Leave no gap for its empty group. */
	.hero__actions:where(:not(:has(:global(.hero__action)))) {
		display: none;
	}
	.hero:where(:not(.hero--reserved):not(:has(.hero__eyebrow, .hero__heading, .hero__lead, .hero__note, :global(.hero__action), .so-px-layer))) {
		display: none;
	}
</style>
