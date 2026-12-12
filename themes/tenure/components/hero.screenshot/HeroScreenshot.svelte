<script>
	/**
	 * A heading on paper over a framed picture: the heading at the start with the supporting text and actions beside
	 * it, then a picture of a document or a place set in a sand mat inside a hairline, the way a print is mounted, and a
	 * caption under it. The labelled frame names the picture on the mat above it, like a mount's label; the plain frame
	 * leaves it out.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Your plan, on paper',
		heading = 'A written plan you can read in an evening, and keep',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Every client receives the plan in plain English: where you are, what we recommend and why, what it costs, and what we would leave alone.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'Sample plan, section 2: Retirement income',
		caption = 'A sample page. The names and figures in it are illustrations, not a client’s.',
		variant_tone = 'default',
		variant_layout = 'default',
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
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel)}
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
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
				{/if}
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class={['hero__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	.hero {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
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
		container-type: inline-size;
		display: grid;
		gap: var(--so-space-2xl);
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

	/* The mount: a sand mat inside a hairline, the picture square-cornered within it, the label above. */
	.hero__figure {
		margin: 0;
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
	.hero__frame-title {
		margin-block-end: var(--so-space-md);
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

	@media (max-width: 767.98px) {
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
			align-items: flex-start;
		}
		:where(.hero__actions) :global(.hero__action:where(.so-btn--primary)) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		:where(.hero:not(.hero--layout-centered)) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			/* On a dense grid the gutters alone can be wider than the row. */
			column-gap: min(var(--so-grid-gutter), 100cqi / var(--hero-columns));
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title {
			grid-column: 1 / calc(var(--hero-span) + 1);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__copy {
			grid-column: calc(var(--hero-span) + 1) / -1;
		}
		.hero__frame {
			padding: var(--so-space-lg);
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
	}
</style>
