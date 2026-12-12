<script>
	/**
	 * The framed picture under the copy: a ruled introduction (the heading in a wide start column, the lead and actions
	 * hanging beside it from desktop) over one large picture in hairline chrome, a caption beneath. The window frame
	 * adds a slim title bar; the plain frame is the hairline alone. Stacked, everything shares one start edge.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Reporting',
		heading = 'Month-end figures you can read in five minutes',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A one-page summary of cash, margin and what changed since last month, written in plain English and sent on the fifth working day.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'Monthly summary, sample',
		caption = 'A sample summary: the business, names and figures are illustrative.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	// A secondary action that stands alone is the hero's one action, so it is drawn as the primary.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasCopy = $derived(has(lead) || hasActions);
	const hasIntro = $derived(has(eyebrow) || has(heading) || hasCopy);
</script>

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
		{#if hasIntro}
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
					</div>
				{/if}
			</div>
		{/if}
		<figure class={['hero__figure', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
				{/if}
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1198px, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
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

	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part: the heading group, then the copy. Its split is how many of twelve columns the heading
	   takes beside the copy from desktop up, in the Split introduction layout. */
	.hero__intro {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.hero__title,
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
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
	.hero__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}

	.hero__heading {
		margin-block-start: var(--so-space-md);
		max-width: 18em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* Stacked and full width on a phone, a row from tablet up. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The picture in hairline chrome: one 1px edge, a slim title bar in the window frame, and nothing floating. */
	.hero__figure {
		min-width: 0;
	}
	.hero__frame {
		display: flex;
		flex-direction: column;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) .hero__frame {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.hero__frame-title {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 2.5rem;
		padding-inline: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-start-start-radius: calc(var(--so-radius-lg) - 1px);
		border-start-end-radius: calc(var(--so-radius-lg) - 1px);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__frame-title {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}
	.hero__frame-title::before {
		content: '';
		flex: none;
		width: 6px;
		height: 6px;
		background: var(--so-color-accent);
	}

	/* The Image part fills the frame; a taller crop on a phone, around the picture's own focus. */
	:where(.hero__frame) :global(.hero__media) {
		width: 100%;
		min-height: 0;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - 1px);
	}
	:where(.hero--frame-window .hero__frame) :global(.hero__media) {
		border-start-start-radius: 0;
		border-start-end-radius: 0;
	}
	:where(.hero__frame) :global(.hero__media:where(.so-img--placeholder)) {
		border: 0;
		background: color-mix(in srgb, currentColor 5%, transparent);
	}

	.hero__caption {
		margin-block-start: var(--so-space-sm);
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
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
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
	}

	@media (min-width: 1024px) {
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 9;
		}
	}

	/* From desktop the Split introduction hangs the copy beside the heading on the site's grid, the heading's share of
	   twelve scaled to the column count and rounded once, the copy resting on the heading's last line. */
	@media (min-width: 1024px) {
		:where(.hero--layout-default) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero--layout-default) .hero__title {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--layout-default) .hero__copy {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		/* A copy with no heading beside it keeps its own columns. */
		:where(.hero--layout-default) .hero__copy:where(:first-child) {
			grid-column: 1 / span round(var(--hero-columns) * 7 / 12, 1);
		}
	}
</style>
