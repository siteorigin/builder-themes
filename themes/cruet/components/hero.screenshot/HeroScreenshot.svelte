<script>
	/**
	 * Screenshot hero, Cruet's table picture: a masthead (the eyebrow, heading, supporting text, up to two actions
	 * and an optional service note, centred by default; no rule of its own, since the header's is right above) over one wide picture of the table, the room or the counter. The Window frame
	 * sets the picture on a paper mat with its title on a plate line above it; the Plain frame leaves the picture bare.
	 * Either way a caption sits under it. With no picture a quiet paper panel keeps its place.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'From the kitchen',
		heading = 'A long table, set for supper',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Share plates and a short wine list in a room that smells of bread, Tuesday to Sunday from five. Come with friends or come alone; there is always a seat at the long table.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: '' },
		frameTitle = 'The long table, Friday at seven',
		caption = 'The long table by the window, laid for Friday supper.',
		variant_tone = 'default',
		variant_layout = 'centered',
		variant_frame = 'window',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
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
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel) || has(note)}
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
				{#if has(lead) || has(primaryLabel) || has(secondaryLabel) || has(note)}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if has(primaryLabel) || has(secondaryLabel)}
							<div class={['hero__actions', so_o?.actions]}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
		<figure class={['hero__figure', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
				{/if}
				{#if image?.src}
					<SoImage {image} eager={so_eager} sizes="100vw" class={['hero__media', so_o?.media]} />
				{:else}
					<span class={['hero__panel', so_o?.media]} aria-hidden="true"><span class="hero__ornament"></span></span>
				{/if}
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	/*
	 * Each tone paints its ground and the paper values the masthead rules, the mat and the empty panel read: on the light
	 * tones the mat is the paper-white panel colour, on the dark tone it is the ground tinted by its own text.
	 */
	:where(.hero--tone-default) {
		--hero-card: var(--so-color-surface);
		--hero-panel: var(--so-color-surface-alt);
		--hero-edge: var(--so-color-border);
		--hero-ink: var(--so-color-text);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.hero--tone-muted) {
		--hero-card: var(--so-color-surface);
		--hero-panel: color-mix(in srgb, var(--so-color-border) 30%, var(--so-color-surface-alt));
		--hero-edge: var(--so-color-border);
		--hero-ink: var(--so-color-text);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		--hero-card: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-panel: color-mix(in srgb, var(--so-color-on-inverse) 4%, var(--so-color-inverse));
		--hero-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--hero-ink: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.hero {
		padding-block: var(--so-space-section);
	}
	.hero__container {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/*
	 * The Introduction's split, outside the centred layout: how many of twelve columns the heading takes beside the
	 * copy, from desktop up. Stacked below that.
	 */
	.hero__intro {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: var(--so-container-reading);
		margin-inline: auto;
		text-align: center;
	}
	:where(.hero--layout-split) .hero__intro {
		align-items: stretch;
		max-width: none;
		margin-inline: 0;
		text-align: start;
	}

	.hero__title,
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	:where(.hero--layout-split) :is(.hero__title, .hero__copy) {
		align-items: flex-start;
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	.hero__heading {
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	:where(.hero--layout-split) .hero__heading {
		max-width: none;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* The service note: one practical line (hours, address) under the actions, on a dotted hairline, in small type. */
	.hero__note {
		inline-size: min(100%, 34em);
		text-align: center;
		margin: var(--so-space-lg) 0 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 38%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: pretty;
	}
	:where(.hero--layout-split) .hero__note {
		text-align: start;
	}
	:where(.hero--tone-inverse) .hero__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	.hero__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero--layout-split) .hero__actions {
		justify-content: flex-start;
	}

	/* The table picture: a wide figure under the masthead (4:3 on a phone, 3:2, 2:1 from desktop), on a mat (Window) or bare (Plain). */
	.hero__figure {
		margin-block-start: var(--so-space-2xl);
	}
	.hero__frame {
		display: flex;
		flex-direction: column;
	}
	:where(.hero--frame-window) .hero__frame {
		padding: var(--so-space-sm);
		border: 1px solid var(--hero-edge);
		border-radius: var(--so-radius-md);
		background: var(--hero-card);
	}
	/* The plate line: the frame's title in small capitals above the picture, parted from it by a dotted hairline. */
	.hero__frame-title {
		padding-block: var(--so-space-2xs) var(--so-space-sm);
		padding-inline: var(--so-space-xs);
		margin-block-end: var(--so-space-sm);
		border-block-end: 1px dotted color-mix(in srgb, var(--hero-ink) 38%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__frame-title {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	/* The picture is the runtime image's own element, so it is reached from the frame, at one class of weight. */
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		outline: 1px solid color-mix(in srgb, var(--hero-ink) 16%, transparent);
		outline-offset: -1px;
	}
	/* No picture: the same shape as a tinted panel with an inner hairline and an olive diamond between two rules. */
	.hero__panel {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-sm);
		background: var(--hero-panel);
		outline: 1px solid color-mix(in srgb, var(--hero-ink) 12%, transparent);
		outline-offset: -1px;
	}
	.hero__panel::before {
		content: '';
		position: absolute;
		inset: var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--hero-ink) 14%, transparent);
		border-radius: var(--so-radius-sm);
	}
	.hero__ornament {
		position: relative;
		inline-size: min(12rem, 50%);
		block-size: var(--so-space-md);
		border-block: 1px solid color-mix(in srgb, var(--hero-ink) 36%, transparent);
	}
	.hero__ornament::before {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 50%;
		inline-size: var(--so-space-xs);
		block-size: var(--so-space-xs);
		transform: translate(-50%, -50%) rotate(45deg);
		background: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.hero--tone-inverse) .hero__ornament::before {
		background: var(--so-color-accent);
	}
	.hero__caption {
		margin-block-start: var(--so-space-sm);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-align: center;
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	@media (max-width: 767.98px) {
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
		:where(.hero__frame) :global(.hero__media),
		.hero__panel {
			aspect-ratio: 4 / 3;
		}
	}

	@media (min-width: 1024px) {
		:where(.hero__frame) :global(.hero__media),
		.hero__panel {
			aspect-ratio: 2 / 1;
		}
		:where(.hero--layout-split) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero--layout-split) .hero__title {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--layout-split) .hero__copy {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-split) .hero__lead {
			margin-block-start: 0;
		}
	}
</style>
