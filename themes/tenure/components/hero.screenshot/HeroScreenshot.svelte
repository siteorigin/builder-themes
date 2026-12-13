<script>
	/**
	 * A heading over a mounted picture or beside it, like a facing page: the heading at the start with the supporting text and actions beside
	 * it, then a picture of a document or a place set in a linen mat inside a hairline, the way a print is mounted, and a
	 * caption under it. The labelled frame names the picture on the mat above it, like a mount's label; the plain frame
	 * leaves it out.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The family file',
		heading = 'A place for the papers your family will need',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A list of accounts, the names of the people to call and a note of where to find the originals. We put the file together with you.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'The family file',
		reference = '',
		showWhole = false,
		caption = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const secondary = $derived(has(secondaryLabel) && (so_editing || has(secondaryLink)));
	const title = $derived(has(eyebrow) || has(heading));
	const copy = $derived(has(lead) || primary || secondary);
	const mounted = $derived(has(image) || so_editing);
	const folio = $derived(variant_layout === 'folio');
</script>

<section
	class={[
		'hero',
		'so-section',
		!title && !copy && !mounted && 'hero--empty',
		showWhole && has(image) && 'hero--whole',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if title || copy}
			<div class={['hero__intro', so_o?.content]}>
				{#if title}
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
				{#if copy}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if primary || secondary}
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
		{#if mounted}
			<figure class={['hero__figure', so_o?.figure]}>
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window' && (has(frameTitle) || has(reference))}
						<div class="hero__key">
							{#if has(frameTitle)}<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>{/if}
							{#if has(reference)}<p data-so-text={so_text?.('reference')} class="hero__reference">{reference}</p>{/if}
						</div>
					{/if}
					<SoImage
						{image}
						eager={so_eager}
						sizes={folio ? '(min-width: 1280px) 600px, (min-width: 896px) 50vw, 100vw' : '(min-width: 1280px) 1200px, 100vw'}
						class={['hero__media', so_o?.media]}
					/>
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	.hero {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
		overflow-wrap: anywhere;
	}
	.hero:where(.hero--empty) {
		padding-block: 0;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.hero) {
		--hero-mark: var(--so-color-brand);
		--hero-quiet: var(--so-color-muted);
		--hero-mat: var(--so-color-surface-alt);
		--hero-rule: var(--so-color-border);
	}
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-mat: var(--so-color-background);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-mark: var(--so-color-accent);
		--hero-quiet: var(--so-color-on-inverse);
		--hero-mat: color-mix(in srgb, currentColor 8%, transparent);
		--hero-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.hero__container {
		container: mount / inline-size;
		display: grid;
		gap: var(--so-space-xl);
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: the heading at the start, the supporting text and actions beside it on its last line. */
	.hero__intro {
		--hero-split: 7;
		display: grid;
		row-gap: var(--so-space-lg);
		align-items: end;
	}
	.hero__title {
		min-width: 0;
	}
	.hero__eyebrow {
		color: var(--hero-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero__eyebrow) + .hero__heading {
		margin-block-start: var(--so-space-xs);
	}
	.hero__heading {
		max-width: 15em;
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.hero__lead {
		max-width: 30em;
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	:where(.hero__lead) + .hero__actions {
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero--layout-centered) .hero__intro {
		justify-items: center;
		text-align: center;
	}
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}

	/* The mount: a linen mat inside a hairline, the picture square-cornered within it, the label above. */
	.hero__figure {
		margin: 0 auto;
		width: 100%;
		min-width: 0;
	}
	.hero__frame {
		display: flex;
		flex-direction: column;
		padding: var(--so-space-md);
		border: 1px solid var(--hero-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--hero-mat);
	}
	.hero__key {
		display: flex;
		gap: var(--so-space-xs) var(--so-space-md);
		flex-wrap: wrap;
		justify-content: space-between;
		margin-block-end: var(--so-space-md);
	}
	.hero__reference {
		margin-inline-start: auto;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.hero__reference,
	.hero__frame-title {
		color: var(--hero-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.hero__frame) :global(.hero__media) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	.hero__caption {
		max-width: 48em;
		margin-block-start: var(--so-space-md);
		color: var(--hero-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	@container mount (width < 44rem) {
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
			align-items: flex-start;
		}
		:where(.hero--layout-centered) .hero__actions {
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__action:where(.so-btn--primary)) {
			width: 100%;
		}
	}
	@container mount (min-width: 44rem) {
		:where(.hero--layout-default) .hero__intro:where(:has(.hero__title):has(.hero__copy)) {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			/* On a dense grid the gutters alone can be wider than the row. */
			column-gap: min(var(--so-grid-gutter), 100cqi / var(--hero-columns));
		}
		:where(.hero--layout-default .hero__intro:has(.hero__title):has(.hero__copy)) .hero__title {
			grid-column: 1 / calc(var(--hero-span) + 1);
		}
		:where(.hero--layout-default .hero__intro:has(.hero__title):has(.hero__copy)) .hero__copy {
			grid-column: calc(var(--hero-span) + 1) / -1;
		}
		.hero__frame {
			padding: var(--so-space-lg);
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
	}
	/* Face the introduction with the mounted sheet. Either half can stand on its own. */
	:where(.hero--layout-folio) .hero__container {
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: min(5%, var(--so-grid-gutter));
	}
	:where(.hero--layout-folio) .hero__intro,
	:where(.hero--layout-folio) .hero__figure {
		grid-column: 1 / -1;
	}
	@container mount (min-width: 52rem) {
		:where(.hero--layout-folio) .hero__intro:where(:not(:only-child)) {
			grid-column: 1 / span 6;
			align-self: center;
			padding-inline-end: var(--so-space-lg);
		}
		:where(.hero--layout-folio) .hero__figure:where(:not(:only-child)) {
			grid-column: 7 / -1;
		}
		:where(.hero--layout-folio .hero__figure:not(:only-child)) :global(.hero__media) {
			aspect-ratio: 4 / 5;
		}
	}
	:where(.hero--whole) :global(.hero__media) {
		max-height: 80svh;
		aspect-ratio: auto;
		object-fit: contain;
	}
</style>
