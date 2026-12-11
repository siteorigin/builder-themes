<script>
	/**
	 * Split hero, Mullion's featured-project opener: one large 3:2 picture takes about two thirds of the site grid, with
	 * its caption under it, and the title and a one-line statement hang in the margin beside it from a hairline, the way
	 * a wall label hangs beside a hung work. The copy takes the share of twelve columns its split sets (four by
	 * default), at the start or, with Picture first, at the end. Below desktop the picture comes first and the copy
	 * follows it, stacked. With no picture chosen yet the frame still holds its place as a quiet plate.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Recent project',
		heading = 'Corner House, a family home opened to its garden',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A brick terrace with a timber garden room added to the south.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		caption = 'Project title, place, year.',
		variant_tone = 'default',
		variant_layout = 'default',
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
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
			</div>
		{/if}
		<figure class="hero__plate">
			<div class={['hero__figure', so_o?.figure]}>
				<!-- Eight of twelve columns from desktop up (the default split), capped by the container; the whole width below. -->
				<SoImage {image} eager={so_eager} sizes="(min-width: 1320px) 880px, (min-width: 768px) 66vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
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

	/* The Container part, a column on a phone: the picture first, then the copy. Its row gap spaces them stacked; from
	   tablet up it is the site grid, a gutter between the columns. Its split is how many of twelve columns the copy
	   takes beside the picture. */
	.hero__container {
		--hero-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The copy hangs from a hairline that sits level with the picture's top edge, like a wall label beside a hung work. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		order: 1;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--hero-rule);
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
	/* The title is the page's first heading, a step above every section title, yet still smaller than the picture. */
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
		margin-block-start: var(--so-space-sm);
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
		margin-block-start: var(--so-space-lg);
	}

	/* A text link keeps a 44px target without drawing a taller line. */
	:where(.hero__actions) :global(.hero__action:where(.so-btn--text)) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}

	.hero__plate {
		order: 0;
		min-width: 0;
	}
	/* The Image container part: the slot the picture fills, a fixed 3:2 so nothing shifts as it loads. */
	.hero__figure {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 30%;
		background: var(--so-color-surface-alt);
		border-radius: var(--so-radius-sm);
	}
	:where(.hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border-radius: inherit;
	}
	/* Where the owner has not chosen a picture, the plate stays a quiet hairline field of the same shape. */
	:where(.hero__figure) :global(.so-img--placeholder) {
		border-color: var(--hero-rule);
		color: var(--hero-muted);
	}
	.hero__caption {
		max-width: 40em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	/* From a tablet up the picture and the copy share the first screen. On a tablet the copy takes at least five of the
	   twelve columns, so a long heading still has room; from desktop it takes the split the author set. */
	@media (min-width: 768px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			order: 0;
		}
		.hero__plate {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__plate {
			grid-column: 1 / var(--hero-line);
		}
		/* A picture with no copy beside it takes the whole width. */
		:where(.hero__container:not(:has(.hero__content))) .hero__plate {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.hero__container {
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * max(5, var(--hero-split)) / 12)), 1);
		}
	}
</style>
