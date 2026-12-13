<script>
	/**
	 * Statement over a framed figure.
	 *
	 * The strong move: the statement hangs from a strong rule above a figure drawn with hairline chrome (a one-line
	 * title bar and a 1px frame) and an editorial caption, like a plate in a book. The kicker and headline sit in the
	 * first columns of the site grid, the deck and actions in the rest; stacked, they run in one start-aligned column.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The winter issue',
		heading = 'A reader’s guide to the winter issue',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Fifteen short pieces on bus shelters, door handles and the maps we keep in drawers, with a reading order for a slow Sunday.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'Winter issue: contents',
		caption = 'The contents page of the winter issue, as it is printed.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// Edit keeps unfinished buttons visible so the owner can give them a destination.
	const primary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);

	// A site shows no empty frame where an owner has chosen no picture; the editor does, so there is one to choose.
	const picture = $derived(has(image) || so_editing);
</script>

{#if hasCopy || picture || so_editing}
	<section
		class={[
			'hero',
			'so-section',
			`hero--tone-${variant_tone}`,
			`hero--layout-${variant_layout}`,
			`hero--frame-${variant_frame}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['hero__container', so_o?.container]}>
			{#if hasCopy}
				<div class={['hero__intro', so_o?.content]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['hero__title', so_o?.title]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element
									this={headingLevel}
									data-so-text={so_text?.('heading')}
									data-appear={headingEntrance === 'words' ? 'words' : undefined}
									class={['hero__heading', so_o?.heading]}
								>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead) || hasActions}
						<div class={['hero__copy', so_o?.copy]}>
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
							{#if hasActions}
								<div class={['hero__actions', so_o?.actions]}>
									{#if primary}
										<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
									{/if}
									{#if secondary}
										<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if picture}
				<figure class={['hero__figure', so_o?.figure]}>
					<div class={['hero__frame', so_o?.frame]}>
						{#if variant_frame === 'window' && has(frameTitle)}
							<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</p>
						{/if}
						<div class="hero__plate">
							<SoImage {image} eager={so_eager} sizes="100vw" class={['hero__media', so_o?.media]} />
						</div>
					</div>
					{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--hero-rule: var(--so-color-border);
		--hero-muted: var(--so-color-muted);
		--hero-kicker: var(--so-color-brand);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-rule: var(--so-color-border);
		--hero-muted: var(--so-color-muted);
		--hero-kicker: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-rule: color-mix(in srgb, currentColor 30%, transparent);
		--hero-muted: var(--so-color-on-inverse);
		--hero-kicker: var(--so-color-accent);
	}

	.hero {
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-2xl);
	}
	.hero__container {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/*
	 * The Introduction's split: how many of twelve columns the headline takes beside the deck, from desktop up on the
	 * site grid; stacked in one column otherwise and in the Stacked layout.
	 */
	.hero__intro {
		--hero-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.hero__title,
	.hero__copy {
		min-width: 0;
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--hero-kicker);
	}
	.hero__heading {
		max-width: 20em;
		overflow-wrap: anywhere;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		max-inline-size: 100%;
		gap: var(--so-space-md) var(--so-space-lg);
	}
	.hero__actions:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
	/* The text link keeps a 44px target. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	/* The figure: a plate with hairline chrome and a caption. */
	.hero__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.hero__frame {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: clip;
		border: 1px solid var(--hero-rule);
		border-radius: var(--so-radius-sm);
	}
	:where(.hero--frame-plain) .hero__frame {
		border-color: transparent;
	}
	.hero__frame-title {
		padding: var(--so-space-xs) var(--so-space-md);
		border-block-end: 1px solid var(--hero-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}
	.hero__plate {
		min-inline-size: 0;
		overflow: clip;
	}
	:where(.hero__plate) :global(.hero__media) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border: 0;
	}
	.hero__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	@container (min-width: 64rem) {
		:where(.hero--layout-default) .hero__intro:where(:has(> :nth-child(2))) {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-default) .hero__title:where(:not(:only-child)) {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--layout-default) .hero__copy:where(:not(:only-child)) {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			align-self: end;
		}
	}
</style>
