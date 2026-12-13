<script>
	/**
	 * A framed image at page width. The window shows an entire document by default. A plain frame
	 * fills with a photograph unless the author opts out. Only the picture zooms inside its frame.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Saturday mornings',
		heading = 'From the garden to the table',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We meet at the raised beds at ten. By lunchtime the first baskets are on their way to the hall.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		fill = false,
		frameTitle = 'Millbrook Community Hall',
		caption = 'The garden team shares out the morning’s harvest.',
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

	const pictured = $derived(!!image?.src);
	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasCopy = $derived(has(lead) || hasActions);
	/** A hero with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasTitle || hasCopy || pictured || !!so_editing);
</script>

{#if shown}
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
		{#if hasTitle || hasCopy}
			<div class={['hero__intro', so_o?.content]}>
				{#if hasTitle}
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
								{#if hasPrimary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if hasSecondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['hero__action', 'hero__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<div class={['hero__frame', fill && 'hero__frame--filled', so_o?.frame]}>
					{#if variant_frame === 'window' && has(frameTitle)}
						<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</p>
					{/if}
					<div class="hero__viewport">
						<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class={['hero__media', so_o?.media]} />
					</div>
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		overflow-wrap: anywhere;
		/* The opening ground of the look, as under the board. */
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.hero:where(.hero--tone-default) {
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the introduction, then the framed view. Its row gap is the step between them. */
	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part: stacked, the heading group then the copy. From desktop (split layout) it is a grid on the
	   site's columns, the heading's share of twelve scaled and rounded once, and the copy beside it, its last line
	   level with the heading's. */
	.hero__intro {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}

	.hero__title {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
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

	.hero__heading {
		max-width: 16em;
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The primary action, then the route: a plain link with an arrow. A phone stretches the primary across the page. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		max-width: 100%;
		gap: var(--so-space-xs) var(--so-space-lg);
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__route) {
		display: inline-block;
		align-self: start;
		width: auto;
		min-height: 44px;
		max-width: 100%;
		padding-block: var(--so-space-sm);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
		text-align: start;
	}
	:where(.hero__actions) :global(.hero__route)::after {
		display: inline-block;
		content: '→';
		content: '→' / '';
		margin-inline-start: var(--so-space-xs);
	}
	:where(.hero__actions) :global(.hero__route:where(:dir(rtl)))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__actions) :global(.hero__route:where(:hover)) {
			color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The Figure part: the frame and its caption, as wide as the container. */
	.hero__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
	}

	/* The Frame part: a ruled panel. A white surface on one hairline in the light tones, a faint tint on the dark one,
	   its title row divided from the picture by a second hairline. */
	.hero__frame {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		overflow: clip;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) .hero__frame {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.hero__frame-title {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-end: 1px solid var(--so-color-border);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__frame-title {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* Clipping below the heading keeps a zoomed picture out of both lines of type. */
	.hero__viewport {
		overflow: clip;
	}
	:where(.hero__viewport) :global(.hero__media) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: contain;
	}
	:where(.hero__frame--filled .hero__viewport) :global(.hero__media) {
		object-fit: cover;
	}
	:where(.hero--frame-plain) .hero__frame {
		border-color: color-mix(in srgb, currentColor 12%, transparent);
		background: color-mix(in srgb, currentColor 4%, transparent);
	}

	.hero__caption {
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* Stacked: one start-aligned column held to a reading measure. */
	:where(.hero--layout-stacked) .hero__intro {
		max-width: 52rem;
	}

	:where(.hero--layout-centered) .hero__intro {
		max-width: 52rem;
		margin-inline: auto;
		text-align: center;
		text-wrap: balance;
	}
	:where(.hero--layout-centered) .hero__title,
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}
	:where(.hero--layout-centered .hero__actions) :global(.hero__route) {
		align-self: center;
		text-align: center;
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero__actions) :global(.hero__route) {
			align-self: auto;
		}
	}

	@media (min-width: 1024px) {
		:where(.hero--layout-default) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-default) .hero__title {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--layout-default) .hero__copy {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		/* With no heading beside it, the copy keeps the page's start edge rather than a column of its own. */
		:where(.hero--layout-default) .hero__copy:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.hero--layout-default) .hero__title:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* The words that stand on the opening ground take its inks. */
	:where(.hero--tone-default) .hero__eyebrow {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	:where(.hero--tone-default) .hero__caption,
	:where(.hero--tone-default) .hero__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
</style>
