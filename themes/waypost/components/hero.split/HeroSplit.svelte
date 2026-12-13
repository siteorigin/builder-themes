<script>
	/**
	 * Split hero: the copy hangs from a rule at the start of the row, the picture runs out to the page's end edge, square
	 * and uncropped by any frame. From desktop up the copy is one block hung from the rule at the picture's top edge
	 * (eyebrow, heading, lead, actions), and the picture is held under 52% of the screen's height so what follows the
	 * opening reaches the first screen. Below that the copy comes first and the picture bleeds across the full width.
	 * The copy takes the share of twelve columns its split sets, and Image first moves it to the end of the row. With no
	 * picture the frame shows quiet contour lines, so the opening still reads as designed.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The rooms',
		heading = 'Rooms that look out on the valley',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Choose a room with a view of the river or the walled garden and tell us when you would like to arrive.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		showContours = true,
		edgeToEdge = true,
		pictureFirst = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_px = undefined,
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
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions);

	const pictured = $derived(has(image) || showContours);
	// The empty frame's contour lines: closed rings round two low hills, drawn once from a few sines.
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
		...Array.from({ length: 9 }, (_, k) => ring(240, 300, 40 + k * 34, 34 + k * 29, k * 0.55)),
		...Array.from({ length: 6 }, (_, k) => ring(540, 130, 26 + k * 26, 20 + k * 19, 1.3 + k * 0.6))
	] : []);
</script>

{#if hasContent || has(image) || so_editing}
	<section
		class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, edgeToEdge && 'hero--bleed', pictureFirst && 'hero--first', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['hero__container', pictured && hasContent && 'hero__container--pair', so_o?.container]}>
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
			{#if pictured}
				<div class="hero__picture">
					<figure class={['hero__figure', !has(image) && 'hero__figure--empty', so_o?.figure]}>
						{#if has(image)}
							<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 60vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
						{:else}
							<svg class="hero__art" viewBox="0 0 600 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
								{#each contours as d}<path class="hero__contour" {d} />{/each}
							</svg>
						{/if}
					</figure>
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.hero {
		/* The picture's end edge is the page's: the container query units below measure the section's own width. */
		container: split-hero / inline-size;
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--hero-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--hero-accent: var(--so-color-brand);
		--hero-muted: var(--so-color-muted);
		--hero-ground: var(--so-color-surface-alt);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--hero-accent: var(--so-color-brand);
		--hero-muted: var(--so-color-muted);
		--hero-ground: var(--so-color-surface);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-rule: color-mix(in srgb, var(--so-color-on-inverse) 55%, transparent);
		--hero-accent: var(--so-color-accent);
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--hero-ground: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
	}

	/*
	 * The Container's split: how many of twelve columns the copy takes beside the picture. On the site grid from
	 * desktop up; a phone and a tablet stack the copy over the picture.
	 */
	.hero__container {
		--hero-split: 5;
		--hero-edge: 0px;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.hero__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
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
		color: var(--hero-accent);
	}
	.hero__heading {
		max-width: 14em;
		margin-block-end: var(--so-space-sm);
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
		margin-block-start: var(--so-space-sm);
	}

	/* The picture bleeds to the page's edges on a phone and a tablet, and to its end edge beside the copy. */
	.hero__picture {
		display: contents;
	}
	.hero__figure {
		position: relative;
		margin: 0;
		width: 100%;
		aspect-ratio: 4 / 3;
		overflow: clip;
		min-width: 0;
		min-height: 0;
	}
	:where(.hero--bleed) .hero__figure {
		margin-inline: calc((100% - 100cqw) / 2 - var(--so-container-gutter));
		width: calc(100cqw + 2 * var(--so-container-gutter));
	}
	:where(.hero--first) .hero__figure {
		order: -1;
	}
	:where(.hero__figure) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		aspect-ratio: inherit;
		object-fit: cover;
	}
	.hero__figure--empty {
		background: var(--hero-ground);
	}
	.hero__art {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
	}
	.hero__contour {
		fill: none;
		stroke: color-mix(in srgb, currentColor 20%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}

	@media (min-width: 1024px) {
		.hero {
			padding-block: var(--so-space-3xl);
		}
	}
	@container split-hero (min-width: 58rem) {
		.hero__container:where(.hero__container--pair) {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: stretch;
		}
		/* The copy hangs from its rule, level with the picture's top edge: eyebrow, heading, lead and actions read as one
		   block, spaced on the theme's scale, never pulled apart to fill the picture's height. */
		:where(.hero__container--pair) .hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			align-self: start;
		}
		:where(.hero__container--pair) .hero__picture {
			display: block;
			container-type: inline-size;
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			margin-inline: 0 calc(var(--hero-edge) * -1);
			/* A 3:2 picture held under 52% of the screen's height, so on a laptop the section after the opening (a
			   page's facts and its next step) reaches the first screen; a wide screen crops it wider still. The width
			   is set, not left to stretch, so the height limit cannot narrow the picture off the page's edge. */
			width: calc(100% + var(--hero-edge));
			align-self: start;
		}
		:where(.hero__container--pair) .hero__figure {
			margin: 0;
			width: 100%;
			aspect-ratio: 3 / 2;
		}
		@supports (aspect-ratio: calc(1px / 1px)) {
			:where(.hero__container--pair) .hero__figure {
				aspect-ratio: max(1.5, calc(100cqi / min(40rem, 52svh)));
			}
		}
		/* The picture's grid area is the basis of its width and margins. Count its tracks
		   back to the actual row width before finding the distance to the page edge. */
		:where(.hero--bleed .hero__container--pair) .hero__picture {
			--hero-row: calc((100% + var(--so-grid-gutter)) * var(--hero-columns) / (var(--hero-columns) - var(--hero-span)) - var(--so-grid-gutter));
			--hero-edge: calc(var(--so-container-gutter) + max(0px, (100cqw - var(--hero-row)) / 2));
		}
		/* The picture first: the copy keeps its columns, at the end, and the picture runs out to the start edge. */
		:where(.hero--layout-media-start) .hero__container:where(.hero__container--pair) {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--layout-media-start) :where(.hero__container--pair) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) :where(.hero__container--pair) .hero__picture {
			grid-column: 1 / var(--hero-line);
			margin-inline: calc(var(--hero-edge) * -1) 0;
		}
	}
</style>
