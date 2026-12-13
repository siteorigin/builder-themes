<script>
	/**
	 * A ruled introduction over one wide plate. The heading sits at the start and the lead and actions beside it (or
	 * under it, in the stacked layout), all hung from a rule. Below, the picture is set as a plate: a hairline frame with a
	 * title strip across its top (the Window frame; Plain leaves the strip and the frame out and lets the picture run
	 * full width on a phone), wider than the text column where the screen allows, with its caption beneath. It suits a
	 * floor plan, a masterplan, a map or a wide photograph. With no picture the plate shows quiet contour lines.
	 */
	import { has } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Explore the house',
		heading = 'See the house before you arrive',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'The rooms, the walled garden and the dining room, with the practical details beside each.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = '',
		caption = '',
		pictureFit = 'natural',
		openFullSize = true,
		showContours = true,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// Edit keeps an unfinished button selectable. A visitor gets no empty action row.
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primaryShown || secondaryShown);
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasCopy = $derived(has(lead) || hasActions);
	const uid = $props.id();
	const strip = $derived(variant_frame === 'window' && has(frameTitle));

	const pictured = $derived(has(image) || showContours);
	// The empty plate's contour lines: closed rings round two low hills, drawn once from a few sines.
	const ring = (cx, cy, rx, ry, phase) => {
		const points = [];
		for (let i = 0; i < 72; i++) {
			const a = (i / 72) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + phase) + 0.05 * Math.sin(5 * a + phase * 1.7);
			points.push(`${(cx + Math.cos(a) * rx * wobble).toFixed(1)} ${(cy + Math.sin(a) * ry * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	};
	const contours = $derived(!has(image) && showContours ? [
		...Array.from({ length: 9 }, (_, k) => ring(330, 360, 60 + k * 52, 30 + k * 26, k * 0.55)),
		...Array.from({ length: 7 }, (_, k) => ring(900, 230, 40 + k * 40, 22 + k * 21, 1.3 + k * 0.6))
	] : []);
</script>

{#if hasTitle || hasCopy || has(image) || so_editing}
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
				<div class={['hero__intro', hasTitle && hasCopy && 'hero__intro--pair', so_o?.content]}>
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
									{#if primaryShown}
										<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
									{/if}
									{#if secondaryShown}
										<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={primaryShown ? 'secondary' : 'primary'} class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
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
						{#if strip}
							<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</p>
						{/if}
						{#if has(image)}
							<SoAction mode={openFullSize ? 'image' : 'none'} {image} group={[uid, 'plate']}>
								<div class={['hero__mount', `hero__mount--${pictureFit}`]}>
									<SoImage {image} eager={so_eager} sizes="(min-width: 1520px) 1520px, 100vw" class={['hero__media', so_o?.media]} />
								</div>
							</SoAction>
						{:else}
							<svg class="hero__art" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
								{#each contours as d}<path class="hero__contour" {d} />{/each}
							</svg>
						{/if}
					</div>
					{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.hero {
		/* The plate may be wider than the text: the container query units measure the section's own width. */
		container-type: inline-size;
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--hero-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--hero-hair: var(--so-color-border);
		--hero-accent: var(--so-color-brand);
		--hero-muted: var(--so-color-muted);
		--hero-plate: var(--so-color-surface);
		--hero-ground: var(--so-color-surface-alt);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--hero-hair: color-mix(in srgb, var(--so-color-text) 24%, transparent);
		--hero-accent: var(--so-color-brand);
		--hero-muted: var(--so-color-muted);
		--hero-plate: var(--so-color-surface);
		--hero-ground: var(--so-color-background);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-rule: color-mix(in srgb, var(--so-color-on-inverse) 55%, transparent);
		--hero-hair: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--hero-accent: var(--so-color-accent);
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--hero-plate: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-ground: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
	}

	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/*
	 * The Introduction's split: how many of twelve columns the heading takes beside the copy, on the site grid from
	 * desktop up. On a phone and a tablet, and in the stacked layout, the copy sits under the heading.
	 */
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
		gap: var(--so-space-md);
		min-width: 0;
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-accent);
	}
	.hero__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.hero__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--hero-muted);
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-md);
	}

	/* The plate: a hairline frame with a title strip, on its own ground. Plain drops the frame and the strip. */
	.hero__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin: 0;
		/* Wider than the text column where the screen has room, never wider than the section. */
		margin-inline: calc((100% - min(100cqw, var(--so-container-content) + 240px)) / 2);
	}
	.hero__frame {
		display: flex;
		flex-direction: column;
		background: var(--hero-plate);
		border: 1px solid var(--hero-hair);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.hero--frame-plain) .hero__frame {
		background: none;
		border: 0;
		border-radius: 0;
	}
	.hero__frame-title {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-end: 1px solid var(--hero-hair);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-muted);
	}
	:where(.hero__mount) :global(.hero__media),
	.hero__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 10;
		object-fit: cover;
	}
	.hero__mount {
		overflow: clip;
	}
	:where(.hero__mount--natural) :global(.hero__media) {
		aspect-ratio: auto;
		max-height: 86svh;
		object-fit: contain;
	}
	:where(.hero__mount--contain) :global(.hero__media) {
		object-fit: contain;
	}
	.hero__art {
		background: var(--hero-ground);
	}
	.hero__contour {
		fill: none;
		stroke: color-mix(in srgb, currentColor 20%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	.hero__caption {
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	/* A plain plate on a phone runs full width, edge to edge. */
	@media (max-width: 767px) {
		:where(.hero--frame-plain) .hero__figure {
			margin-inline: calc((100% - 100cqw) / 2 - var(--so-container-gutter));
		}
		:where(.hero--frame-plain) .hero__caption {
			padding-inline: var(--so-container-gutter);
		}
	}
	@media (min-width: 768px) {
		.hero {
			padding-block: var(--so-space-3xl);
		}
		:where(.hero__mount:not(.hero__mount--natural)) :global(.hero__media),
		.hero__art {
			aspect-ratio: 2 / 1;
		}
		:where(.hero--layout-centered) .hero__copy {
			max-width: 44em;
		}
	}
	@media (min-width: 1024px) {
		:where(.hero--layout-default) .hero__intro:where(.hero__intro--pair) {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero--layout-default) .hero__title { grid-row: 1; grid-column: 1 / var(--hero-line); }
		:where(.hero--layout-default) .hero__copy { grid-row: 1; grid-column: var(--hero-line) / -1; }
	}
</style>
