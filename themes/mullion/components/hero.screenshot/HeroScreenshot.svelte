<script>
	/**
	 * Wide-picture hero, Mullion's way of opening a page on one image: a hairline, the heading beside a short statement
	 * and its actions, then a wide picture the full width of the grid with its caption under it. No window, no frame,
	 * no shadow: the picture is the thing. The Titled frame adds the picture's title as a small line above it, the way
	 * a drawing carries its title; the stacked layout puts the statement under the heading instead of beside it.
	 * (The ids keep the contract the other themes share: "centered" is the stacked layout, "window" the titled frame.)
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Residential architecture',
		heading = 'A house for a corner plot, drawn to the last joint',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Plans, sections and a model, made with the family who will live in it.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = '',
		caption = 'Corner House (concept). The south elevation, drawn at dusk.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'plain',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel));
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
				{#if has(lead) || has(primaryLabel) || has(secondaryLabel)}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if has(primaryLabel) || has(secondaryLabel)}
							<div class={['hero__actions', so_o?.actions]}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		<figure class={['hero__figure', so_o?.figure]}>
			{#if variant_frame === 'window' && has(frameTitle)}
				<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
			{/if}
			<div class={['hero__frame', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1320px) 1320px, 100vw" class={['hero__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	.hero {
		--hero-rule: color-mix(in srgb, currentColor 20%, transparent);
		--hero-muted: var(--so-color-muted);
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
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the introduction, then the picture, with the room a gallery leaves between a label and a work. */
	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part hangs from a hairline across the container. Stacked, the heading group and the copy are one
	   column; from tablet up, the heading takes its share of twelve columns and the copy the rest, its last line level
	   with the heading's. The heading's share is its split. */
	.hero__intro {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--hero-rule);
	}
	.hero__title {
		display: flex;
		flex-direction: column;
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
		color: var(--hero-muted);
	}
	.hero__heading {
		max-width: 20em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.hero__lead {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--hero-muted);
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
	}
	/* A text link keeps a 44px target without drawing a taller line. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}

	/* The Screenshot part: the picture and what is written about it. */
	.hero__figure {
		min-width: 0;
	}
	.hero__frame-title,
	.hero__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}
	.hero__frame-title {
		margin-block-end: var(--so-space-sm);
	}
	.hero__caption {
		max-width: 40em;
		margin-block-start: var(--so-space-sm);
	}
	/* The Frame part is the slot the picture fills: 3:2 on a phone, 2:1 from tablet up, so nothing shifts as it loads. */
	.hero__frame {
		aspect-ratio: 3 / 2;
		object-fit: cover;
		background: var(--so-color-surface-alt);
		border-radius: var(--so-radius-sm);
	}
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border-radius: inherit;
	}
	/* Where the owner has not chosen a picture, the slot stays a quiet hairline field of the same shape. */
	:where(.hero__frame) :global(.so-img--placeholder) {
		border-color: var(--hero-rule);
		color: var(--hero-muted);
	}

	@media (min-width: 768px) {
		.hero__frame {
			aspect-ratio: 2 / 1;
		}
		.hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__intro {
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title {
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__copy {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero__intro:not(:has(.hero__title))) .hero__copy {
			grid-column: 1 / -1;
		}
		/* The stacked layout keeps everything in one column, the statement under the heading. */
		:where(.hero--layout-centered) .hero__copy {
			max-width: var(--so-container-reading);
		}
	}
</style>
