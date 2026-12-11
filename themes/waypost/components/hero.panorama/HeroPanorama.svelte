<script>
	/**
	 * Panorama hero: one wide 2:1 picture of the place, which may break out wider than the text column, and a solid
	 * title panel that carries the heading, the lead and the actions. The title never sits on the photograph.
	 * panel-overlap (the default) lets the panel's top edge overlap the picture's lower start corner from tablet up;
	 * panel-below joins it to the picture's lower edge as one object, the title beside the copy from desktop up;
	 * sequence puts a smaller second picture, offset, in a column beside the first and the panel. On a phone every layout
	 * is the picture and then a plain block of text under it. With no picture, the frame shows quiet contour lines.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A country house hotel in the river valley',
		heading = 'A quiet base beside the river',
		headingLevel = 'h1',
		lead = 'Fourteen rooms, a walled garden and a kitchen that cooks from the valley. Arrive by road or rail, and stay as long as you like.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: 'Alder House, a long stone house beside the river at dusk' },
		image2 = { src: null, alt: '' },
		caption = '',
		variant_tone = 'default',
		variant_layout = 'panel-overlap',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// A button with no destination is not drawn, so an action counts only with its label and its link.
	const primaryShown = $derived(has(primaryLabel) && has(primaryLink));
	const secondaryShown = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primaryShown || secondaryShown);
	// With no primary action the secondary one is the only one, so it takes the primary look.
	const secondaryAppearance = $derived(primaryShown ? 'secondary' : 'primary');
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasDetails = $derived(has(lead) || hasActions || has(note));
	const hasPanel = $derived(hasTitle || hasDetails);
	// A heading of a dozen words steps down from the display style to the page-title style, so it stays within three or four lines.
	const long = $derived(String(heading ?? '').trim().length > 46);
	const pair = $derived(variant_layout === 'sequence' && has(image2));

	// The empty frame's contour lines: closed rings round two low hills and a river's line, drawn once from a few sines.
	const ring = (cx, cy, rx, ry, phase) => {
		const points = [];
		for (let i = 0; i < 72; i++) {
			const a = (i / 72) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + phase) + 0.05 * Math.sin(5 * a + phase * 1.7);
			points.push(`${(cx + Math.cos(a) * rx * wobble).toFixed(1)} ${(cy + Math.sin(a) * ry * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	};
	const contours = [
		...Array.from({ length: 9 }, (_, k) => ring(330, 360, 60 + k * 52, 30 + k * 26, k * 0.55)),
		...Array.from({ length: 7 }, (_, k) => ring(900, 230, 40 + k * 40, 22 + k * 21, 1.3 + k * 0.6))
	];
	const river = 'M-20 520C180 470 330 560 560 505S960 440 1220 520';
</script>

{#snippet art(extra)}
	<div class={['hero__art', so_o?.image, extra]} aria-hidden="true">
		<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" focusable="false">
			{#each contours as d}<path class="hero__contour" {d} />{/each}
			<path class="hero__river" d={river} />
		</svg>
	</div>
{/snippet}

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, pair && 'hero--pair', so_o?.root, className]}
	id={so_id}
>
	<div class={['hero__inner', so_o?.container]}>
		<figure class={['hero__media', so_o?.media]}>
			{#if has(image)}
				<SoImage {image} eager={so_eager} sizes="(min-width: 1520px) 1520px, 100vw" class={['hero__image', so_o?.image]} />
			{:else}
				{@render art()}
			{/if}
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
		{#if pair}
			<figure class={['hero__media', 'hero__media--second']}>
				<SoImage image={image2} sizes="(min-width: 1024px) 28vw, 56vw" class={['hero__image', 'hero__image2', so_o?.image2]} />
			</figure>
		{/if}
		{#if hasPanel}
			<div class={['hero__panel', so_o?.panel]}>
				{#if hasTitle}
					<div class="hero__title">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['hero__heading', long && 'hero__heading--long', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if hasDetails}
					<div class="hero__details">
						{#if has(lead) || has(note)}
							<div class="hero__copy">
								{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
								{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
							</div>
						{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primaryShown}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondaryShown}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* The root is the page's ground; the tone paints the title panel. */
	.hero {
		--hero-ratio: 16 / 10;
		--hero-overlap: 0px;
		--hero-panel-ground: var(--so-color-surface);
		--hero-panel-ink: var(--so-color-text);
		padding-block: var(--so-space-xl) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		--hero-panel-ground: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-panel-ground: var(--so-color-inverse);
		--hero-panel-ink: var(--so-color-on-inverse);
	}

	/* The picture may break out past the text column: the panel and the copy keep to the content width. */
	.hero__inner {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: calc(var(--so-container-content) + 240px);
		margin-inline: auto;
	}

	.hero__media {
		position: relative;
		grid-column: 1 / -1;
	}
	:where(.hero__media) :global(.hero__image),
	.hero__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: var(--hero-ratio);
		object-fit: cover;
	}
	.hero__art {
		overflow: clip;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero__art svg {
		width: 100%;
		height: 100%;
	}
	.hero__contour,
	.hero__river {
		fill: none;
		stroke: color-mix(in srgb, currentColor 17%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	.hero__river {
		stroke: color-mix(in srgb, var(--so-color-brand) 30%, transparent);
		stroke-width: 2px;
	}

	/* A label fixed to the picture's end corner: a small solid tab, square, in the ground's own colours. */
	.hero__caption {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		max-width: 80%;
		padding: var(--so-space-xs) var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}

	.hero__panel {
		position: relative;
		display: grid;
		gap: var(--so-space-lg);
		/* On a phone the ground reaches the picture's edges, so the picture and its words are one object. */
		padding: var(--so-space-lg);
		background: var(--hero-panel-ground);
		color: var(--hero-panel-ink);
	}

	.hero__title {
		container-type: inline-size;
		display: grid;
		gap: var(--so-space-xs);
		align-content: start;
		min-width: 0;
	}
	.hero__details {
		display: grid;
		gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
	}
	/* The lead and the note are one block of copy beside the title on a wide screen; in a single column they read
	   lead, actions, note, so the note sits under the button it qualifies. */
	.hero__copy {
		display: contents;
	}
	.hero__actions {
		order: 1;
	}
	.hero__note {
		order: 2;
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

	/* A 12-word title still fits: the size follows the panel's width and never passes the display style's own. */
	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 13cqi);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}

	.hero__heading:where(.hero__heading--long, .hero--layout-sequence *) {
		font-size: min(var(--so-text-h1-size), 13cqi);
		line-height: var(--so-text-h1-line-height);
		font-family: var(--so-text-h1-family);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: var(--so-color-on-inverse);
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-md);
	}
	.hero__note {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__note {
		color: var(--so-color-on-inverse);
	}

	/* The second picture of the sequence: smaller, offset down and to the end of the first. */
	.hero__media--second {
		z-index: 1;
		width: 56%;
		margin-block-start: calc(-1 * var(--so-space-2xl));
		margin-inline-start: auto;
		border: var(--so-space-xs) solid var(--so-color-background);
		border-block-end: 0;
		border-inline-end: 0;
	}
	:where(.hero__media--second) :global(.hero__image2) {
		aspect-ratio: 3 / 2;
	}
	.hero__panel:where(.hero__media--second + *) {
		margin-block-start: var(--so-space-lg);
	}

	/* Tablet: the panel overlaps the picture's lower start corner, and the picture is a true 2:1 panorama. */
	@media (min-width: 768px) {
		.hero {
			--hero-ratio: 2 / 1;
			--hero-overlap: clamp(3rem, 9vw, 7rem);
		}
		.hero__panel {
			padding: var(--so-space-xl);
			gap: var(--so-space-lg);
		}
		:where(.hero--layout-panel-overlap) .hero__panel {
			width: min(calc(100% - 4rem), 60rem);
			margin-block-start: calc(-1 * var(--hero-overlap));
			margin-inline-start: max(0px, calc((100% - var(--so-container-content)) / 2));
			box-shadow: var(--so-shadow-md);
		}
		/* The panel rises over the picture's lower edge, so a label there would be covered: it moves to the top corner. */
		:where(.hero--layout-panel-overlap) .hero__caption {
			inset-block: 0 auto;
		}
		:where(.hero--layout-panel-below) .hero__panel {
			margin-block-start: 0;
		}
		:where(.hero--layout-sequence) .hero__panel {
			margin-block-start: 0;
		}
		.hero__media--second {
			width: 40%;
		}
	}

	@media (min-width: 1024px) {
		.hero {
			--hero-overlap: clamp(5rem, 15cqw, 12rem);
		}
		.hero__panel {
			padding: var(--so-space-xl) var(--so-space-2xl);
		}
		:where(.hero--layout-panel-overlap) .hero__panel {
			width: min(calc(100% - 9rem), 76rem);
		}
		/* Two columns from a desktop up: three parts title, two parts copy. */
		.hero__panel:where(:has(.hero__title, .hero__details)) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			column-gap: var(--so-space-2xl);
			align-items: stretch;
		}
		.hero__panel:where(:not(:has(.hero__title)), :not(:has(.hero__details))) {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The title with its actions under it, and the copy (lead, then note) in a ruled column beside them. Each column
		   is its own stack, so neither leaves a gap inside the other; spare height falls below the actions. */
		.hero__panel:where(:has(.hero__title):has(.hero__copy)) {
			grid-template-areas: 'title copy' 'actions copy';
			grid-template-rows: auto 1fr;
			row-gap: 0;
		}
		:where(.hero__panel:has(.hero__title)) .hero__details {
			display: contents;
		}
		:where(.hero__panel:has(.hero__title)) .hero__title {
			grid-area: title;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero__panel:has(.hero__title)) .hero__actions {
			grid-area: actions;
			align-self: start;
		}
		:where(.hero__panel:has(.hero__title)) .hero__copy {
			grid-area: copy;
			display: grid;
			gap: var(--so-space-md);
			align-content: start;
			padding-inline-start: var(--so-space-xl);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		}
		:where(.hero__panel:has(.hero__title)) :is(.hero__lead, .hero__note) {
			max-width: none;
		}
		/* Only the actions beside the title: one column, the actions under it. */
		.hero__panel:where(:has(.hero__title):not(:has(.hero__copy))) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'title' 'actions';
		}

		/* Sequence: the pictures lead, the second one a column of its own, offset below the first's top edge. */
		:where(.hero--layout-sequence.hero--pair) .hero__inner {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-sequence.hero--pair) .hero__media:where(:not(.hero__media--second)) {
			grid-column: 1 / span 9;
			grid-row: 1;
		}
		:where(.hero--layout-sequence.hero--pair) .hero__panel {
			grid-column: 1 / span 9;
			grid-row: 2;
		}
		.hero__media--second {
			grid-column: 10 / -1;
			grid-row: 1 / span 2;
			width: auto;
			margin: var(--so-space-2xl) 0 0;
			border: 0;
		}
		:where(.hero__media--second) :global(.hero__image2) {
			height: 100%;
			aspect-ratio: auto;
		}
		.hero__panel:where(.hero__media--second + *) {
			margin-block-start: 0;
		}
	}
</style>
