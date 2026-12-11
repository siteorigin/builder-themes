<script>
	/**
	 * Split hero, plain: an eyebrow, a heading, supporting copy and up to two actions, then a large image (before them
	 * with Image first). The copy takes the share of twelve columns its split sets beside the picture. It keeps the
	 * contract and carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Short label',
		heading = 'A headline that says what you offer',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A sentence or two on who it is for and what happens next.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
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
</script>

{#snippet picture()}
	{#if image?.src || so_text}
	<figure class={['hero__figure', so_o?.figure]}>
		<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 45vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
	</figure>
	{/if}
{/snippet}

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
		{#if variant_layout === 'media-start'}{@render picture()}{/if}
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel)}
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
			</div>
		{/if}
		{#if variant_layout !== 'media-start'}{@render picture()}{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's service hero: the proposition first. A marked eyebrow (service and area), a bold heading, a plain lead and
	 * at most two actions, beside a real work photograph in a 4:3 frame. Without a picture the copy takes the width.
	 */
	:where(.hero--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.hero--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.hero--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.hero { padding-block: var(--so-space-2xl) var(--so-space-section); }
	.hero__container {
		--hero-split: 7;
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__content { display: grid; align-content: center; gap: var(--so-space-md); min-width: 0; }
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.hero__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 33em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead { color: color-mix(in srgb, currentColor 82%, transparent); }
	.hero__actions { display: flex; flex-wrap: wrap; gap: var(--so-space-sm); margin-block-start: var(--so-space-sm); }
	.hero__figure { position: relative; aspect-ratio: 3 / 2; min-width: 0; margin: 0; overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	/* The picture (or its stand-in) fills the frame whatever its own size. */
	:where(.hero__figure) :global(picture), :where(.hero__figure) :global(img), :where(.hero__figure) :global(.so-img--placeholder) { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; border: 0; border-radius: 0; aspect-ratio: auto; }
	:where(.hero__figure) :global(picture) > :global(img) { position: static; }

	@media (max-width: 599.98px) {
		.hero__actions { flex-direction: column; align-items: stretch; }
		.hero__actions :global(.so-btn) { width: 100%; }
	}
	@media (min-width: 1024px) {
		.hero { padding-block: var(--so-space-3xl); }
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		.hero__content { grid-row: 1; grid-column: 1 / var(--hero-line); }
		.hero__figure { grid-row: 1; grid-column: var(--hero-line) / -1; aspect-ratio: 4 / 5; max-height: 38rem; }
		/* No picture: the copy takes the whole width. */
		.hero__container > .hero__content:only-child { grid-column: 1 / -1; max-width: 52rem; }
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container { --hero-line: calc(var(--hero-columns) - var(--hero-span) + 1); }
		:where(.hero--layout-media-start) .hero__content { grid-column: var(--hero-line) / -1; }
		:where(.hero--layout-media-start) .hero__figure { grid-column: 1 / var(--hero-line); }
	}
	@media (forced-colors: active) { .hero__eyebrow::before { background: Highlight; } }
</style>
