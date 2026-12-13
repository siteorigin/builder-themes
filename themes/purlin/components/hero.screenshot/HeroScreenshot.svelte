<script>
	/**
	 * Picture hero: an eyebrow, a heading, supporting copy and up to two actions, then a large picture in a
	 * frame with a caption under it. The window frame shows the frame's title above the picture; the plain frame leaves
	 * it out. The introduction is split (heading beside copy) or centred.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Harbour Plumbing',
		heading = 'Kitchen and bathroom plumbing',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'From fitting a new tap to moving a sink, we connect the pipes and check the joints.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		showWhole = false,
		frameTitle = 'Kitchen and bathroom fittings',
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

	const primary = $derived(has(primaryLabel) && (has(primaryLink?.href) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink?.href) || so_editing));
	const words = $derived(has(eyebrow) || has(heading) || has(lead) || primary || secondary);
	const pictured = $derived(!!image?.src || so_editing);
</script>

<section
	class={[
		'hero',
		!words && !pictured && 'hero--empty',
		showWhole && 'hero--whole',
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
		{#if words}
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
				{#if has(lead) || primary || secondary}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if primary || secondary}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		<!-- Published without a picture, the hero is its copy alone; the editor keeps the frame to fill. -->
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window' && has(frameTitle)}
						<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.windowTitle]}>{frameTitle}</p>
					{/if}
					<SoImage {image} eager={so_eager} sizes="100vw" class={['hero__media', so_o?.media]} />
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's picture hero: the proposition first (a marked eyebrow and display heading at the start edge, the lead and
	 * actions beside it from 1024 px), then one real photograph of the work in a squared, hairline-ruled frame across
	 * the page. The Window frame adds a plain title bar over the picture; the Plain frame is only the picture.
	 */
	:where(.hero--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.hero--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.hero--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.hero--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.hero:where(.hero--empty) { display: none; }
	.hero { padding-block: var(--so-space-2xl) var(--so-space-section); align-content: center; }
	.hero__container {
		display: grid;
		gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__intro { --hero-split: 7; display: grid; gap: var(--so-space-lg); min-width: 0; }
	.hero__title { display: grid; align-content: start; gap: var(--so-space-md); min-width: 0; }
	.hero__copy { display: grid; align-content: end; gap: var(--so-space-md); min-width: 0; }
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.hero__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.hero__heading {
		--hero-size: 100;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * var(--hero-size) / 100);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 33em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__lead { color: color-mix(in srgb, currentColor 84%, transparent); }
	.hero__actions { display: flex; flex-wrap: wrap; gap: var(--so-space-sm); }

	.hero__figure { display: grid; gap: var(--so-space-sm); min-width: 0; }
	.hero__frame {
		min-width: 0;
		overflow: hidden;
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__frame { border-color: color-mix(in srgb, currentColor 28%, transparent); }
	.hero__frame-title {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding: var(--so-space-xs) var(--so-space-md);
		border-block-end: 1px solid var(--so-color-border);
		background: var(--so-color-surface-alt);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.hero__frame-title::before { content: ''; flex: none; width: 0.55em; height: 0.55em; background: currentColor; }
	:where(.hero__frame) :global(.hero__media) { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
	:where(.hero--whole .hero__frame) :global(.hero__media) { object-fit: contain; }
	:where(.hero__frame) :global(.so-img--placeholder) { aspect-ratio: 16 / 10; border: 0; border-radius: 0; }
	.hero__caption {
		max-width: 44em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__caption { color: color-mix(in srgb, currentColor 78%, transparent); }

	/* Centred introduction: one column of copy on the middle of the page, the picture still across it. */
	:where(.hero--layout-centered) .hero__intro { justify-items: center; max-width: 48rem; margin-inline: auto; text-align: center; }
	:where(.hero--layout-centered) .hero__title, :where(.hero--layout-centered) .hero__copy { justify-items: center; }
	:where(.hero--layout-centered) .hero__eyebrow { justify-content: center; }
	:where(.hero--layout-centered) .hero__lead { margin-inline: auto; }
	:where(.hero--layout-centered) .hero__actions { justify-content: center; }

	@media (max-width: 599.98px) {
		.hero__actions { flex-direction: column; align-items: stretch; justify-self: stretch; }
		:where(.hero__actions) :global(.so-btn) { width: 100%; }
		:where(.hero__frame) :global(.hero__media), :where(.hero__frame) :global(.so-img--placeholder) { aspect-ratio: 4 / 3; }
	}
	@media (min-width: 1024px) {
		.hero { padding-block: var(--so-space-section); }
		.hero__container { gap: var(--so-space-2xl); }
		:where(.hero:not(.hero--layout-centered)) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title { grid-column: 1 / var(--hero-line); }
		:where(.hero:not(.hero--layout-centered)) .hero__copy { grid-column: var(--hero-line) / -1; }
		.hero__title:where(:only-child), .hero__copy:where(:only-child) { grid-column: 1 / -1; }
	}
	@media (forced-colors: active) { .hero__eyebrow::before, .hero__frame-title::before { background: Highlight; } }
</style>
