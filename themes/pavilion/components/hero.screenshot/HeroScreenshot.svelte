<script>
	/**
	 * Framed-view hero. The strong move: the page's statement above, and below it one real view of what a visitor
	 * will use (a programme page, a sign-up form, a timetable) in a ruled frame with its own title and a caption that
	 * says what it shows. The introduction is the heading beside its copy and actions from desktop up (split) or one
	 * start-aligned column (stacked); the window frame adds a title row, the plain frame is the picture alone. With
	 * no picture there is nothing to frame, so the section is the introduction alone.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'This term',
		heading = 'Every session on one page',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Dates, rooms and who each session is for, so you can plan the week.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'Autumn programme',
		caption = 'The autumn programme as it appears on this site.',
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
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window' && has(frameTitle)}
						<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
					{/if}
					<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class={['hero__media', so_o?.media]} />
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
		padding-block: 0.8em;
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
		margin-inline-start: 0.4em;
	}
	:where(.hero__actions) :global(.hero__route):where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.hero__actions) :global(.hero__route):where(:hover) {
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
		border-radius: var(--so-radius-md);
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

	/* The Image part: a wide screen's shape, 16:9, filling the frame's width. The whole view fits inside it, never
	   cropped, so a tall page (a timetable, a form) keeps every row, on the panel's own surface either side; inside
	   the window frame its top corners are square under the title row, the bottom ones nested in the frame's. */
	:where(.hero__frame) :global(.hero__media) {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: contain;
		border-radius: calc(var(--so-radius-md) - 1px);
	}
	:where(.hero--frame-window .hero__frame) :global(.hero__media) {
		border-start-start-radius: 0;
		border-start-end-radius: 0;
	}
	/* The plain frame is the picture alone, on a hairline of its own. */
	:where(.hero--frame-plain) .hero__frame {
		border: 0;
		background: none;
	}
	:where(.hero--frame-plain .hero__frame) :global(.hero__media) {
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		border-radius: var(--so-radius-md);
		/* A faint panel behind a picture that does not fill the shape, so the space beside it reads as the frame. */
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
	:where(.hero--layout-centered) .hero__intro {
		max-width: 52rem;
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
		:where(.hero:not(.hero--layout-centered)) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__copy {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		/* With no heading beside it, the copy keeps the page's start edge rather than a column of its own. */
		:where(.hero:not(.hero--layout-centered)) .hero__copy:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title:where(:only-child) {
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
