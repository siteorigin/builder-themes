<script>
	/**
	 * Cut-out hero: the whole first screen in one colour. The statement runs across the top, the copy waits at the foot
	 * and the picture stands beside it, cut off by the bottom and the far edge of the screen. Made for a picture with a
	 * see-through ground, which then stands straight on the colour; an ordinary photograph fills the same place.
	 * On a phone the statement and the copy come first and the picture fills what is left of the screen, larger than it.
	 * With no picture the copy steps to the half-way column and the colour stays.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'One picture, everywhere it goes',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We make the poster, the phone version and the side of the bus, and tell you what each of them did.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'One printed picture shown in several places' },
		variant_tone = 'default',
		variant_framing = 'crop',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	// SoLink keeps an unfinished button available in Edit. Elsewhere it leaves it out, and the step
	// for it must go too. Keep both labels marked so the editor can still flag a missing destination.
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const showActions = $derived((so_editing === true && hasActions) || (has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
	const showCopy = $derived(has(lead) || showActions);
	const showContent = $derived(has(eyebrow) || has(heading) || showCopy);
	// The only action is the primary one, whichever field the owner filled.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	// Drawn when there is a picture, and in the editor's Edit view so an empty one can be selected.
	const showPicture = $derived(has(image) || so_editing === true);
	const words = $derived(String(heading ?? '').split(/\s+/));
	/** A long statement, or one with a word too long for its column, steps down a size. */
	const longHeading = $derived([...String(heading ?? '')].length > 70 || words.some((word) => [...word].length > 12));
	/**
	 * The statement's width in ems, estimated from its letters, so a short one is set on one line across the whole
	 * screen with no script. One that would come out too small takes more lines instead.
	 */
	const headingEm = $derived(Math.max(6, Math.round([...String(heading ?? '')].length * 0.535 * 10) / 10));
</script>

<section
	class={['cutout', 'so-section', !showContent && 'cutout--picture-only', `cutout--tone-${variant_tone}`, `cutout--framing-${variant_framing}`, !showPicture && 'cutout--bare', 'cutout--spacing-none', so_o?.root, className]}
	hidden={so_editing !== true && !showContent && !showPicture} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cutout__inner', so_o?.container]}>
		<div class={['cutout__content', so_o?.content]} hidden={!showContent}>
			{#if has(eyebrow) || has(heading)}
				<div class="cutout__statement">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cutout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							class={['cutout__heading', longHeading && 'cutout__heading--long', so_o?.heading]}
							style:--cutout-em={headingEm}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
						>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(lead) || hasActions}
				<div class={['cutout__copy', so_o?.copy]} hidden={!showCopy}>
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cutout__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasActions}
						<div class={['cutout__actions', so_o?.actions]} hidden={!showActions}>
							{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cutout__primary', so_o?.action]}>{primaryLabel}</SoLink>{/if}
							{#if has(secondaryLabel)}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['cutout__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>
		<!-- In the editor, the column the words and buttons stand on, unpainted: the divider is measured between it and the picture. -->
		{#if so_editing === true && showPicture && (has(lead) || hasActions)}<div class={['cutout__side', so_o?.copySide]} aria-hidden="true"></div>{/if}
		{#if showPicture}
			<figure class={['cutout__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 80vw, 170vw" frame={so_px?.media} class={['cutout__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Its ground and ink, and the second colour, chosen by the tone. A theme may give its openings colours of their own
	   (color.opening and the rest); without them they are the page's. */
	.cutout {
		--cutout-ground: var(--so-color-opening, var(--so-color-background));
		--cutout-ink: var(--so-color-on-opening, var(--so-color-text));
		--cutout-field: var(--so-color-opening-field, var(--so-color-field, var(--so-color-brand)));
		--cutout-field-ink: var(--so-color-on-opening-field, var(--so-color-on-field, var(--so-color-on-brand)));
		--cutout-edge: max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2);
		/* The whole first screen under the header, on any ordinary screen. */
		--cutout-screen: min(100svh - var(--so-header-offset, 4.5rem), 68rem);
		display: grid;
		min-height: var(--cutout-screen);
		padding: 0;
		overflow: clip;
		background: var(--cutout-ground);
		color: var(--cutout-ink);
	}
	.cutout:where(.cutout--tone-default) {
		--so-surface-ink: var(--cutout-ink);
		--so-surface-ink-text: var(--cutout-ground);
		--so-surface-ink-hover: color-mix(in srgb, var(--cutout-ink) 88%, var(--cutout-ground));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-opening-action, var(--so-color-brand));
		--so-surface-action-text: var(--so-color-on-opening-action, var(--so-color-on-brand));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--cutout-ink));
	}
	.cutout:where(.cutout--tone-muted) {
		--cutout-ground: var(--so-color-surface-alt);
		--cutout-ink: var(--so-color-text);
	}
	.cutout:where(.cutout--tone-inverse) {
		--cutout-ground: var(--so-color-inverse);
		--cutout-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.cutout:where(.cutout--tone-brand) {
		--cutout-ground: var(--so-color-field, var(--so-color-brand));
		--cutout-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--cutout-field: var(--so-color-inverse);
		--cutout-field-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	.cutout__inner {
		--cutout-split: 3;
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
		padding-inline: var(--cutout-edge);
	}
	.cutout__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		container-type: inline-size;
		padding-block: var(--so-space-lg);
	}
	.cutout__eyebrow {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.cutout__heading {
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 13.4cqi);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.cutout__heading:where(.cutout__heading--long) {
		font-size: min(var(--so-text-h2-size), 9.4cqi);
		line-height: 1.04;
	}
	.cutout__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.cutout__lead {
		max-width: 30rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.cutout__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-width: 100%;
	}
	/* The second way in is a line of words beside the one button. */
	:where(.cutout__actions) :global(.cutout__secondary:where(.so-btn--secondary)) {
		min-height: 44px;
		padding: 0;
		border-color: transparent;
		background: transparent;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.3em;
	}
	@media (hover: hover) {
		:where(.cutout__actions) :global(.cutout__secondary:where(.so-btn--secondary):where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	/* The picture stands on the foot of the screen and runs off it at both sides; a see-through one shows the ground. */
	.cutout__figure {
		position: relative;
		flex: 1 1 auto;
		min-height: 21rem;
		margin: 0;
		margin-inline: calc(-1 * var(--cutout-edge));
	}
	:where(.cutout__figure) :global(.cutout__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		max-width: none;
		height: 100%;
		object-fit: cover;
		object-position: 50% 0;
		border-radius: 0;
	}

	.cutout__side {
		display: none;
	}
	/* With no picture there is nothing to fill the screen for. */
	.cutout:where(.cutout--bare) {
		min-height: 0;
		padding-block: var(--so-space-xl);
	}

	@media (min-width: 768px) {
		/* One line across the top where it fits, the copy at the foot and the picture beside it to the page's edge. */
		.cutout__inner {
			--cutout-span: round(max(1, min(11, var(--cutout-split))), 1);
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.cutout__content {
			display: contents;
		}
		.cutout__statement {
			grid-column: 1 / -1;
			grid-row: 1;
			container-type: inline-size;
			padding-block: var(--so-space-lg) var(--so-space-md);
		}
		.cutout__heading {
			font-size: clamp(var(--so-text-h2-size), calc(100cqi / var(--cutout-em)), var(--so-text-display-size));
		}
		.cutout__heading:where(.cutout__heading--long) {
			font-size: var(--so-text-h2-size);
		}
		.cutout__copy {
			position: relative;
			z-index: 1;
			grid-column: 1 / span var(--cutout-span);
			grid-row: 2;
			justify-content: end;
			padding-block: var(--so-space-lg) var(--so-space-xl);
		}
		.cutout__side {
			display: block;
			grid-column: 1 / span var(--cutout-span);
			grid-row: 2;
			pointer-events: none;
		}
		.cutout__figure {
			grid-column: calc(var(--cutout-span) + 1) / -1;
			grid-row: 2;
			min-height: min(32rem, 60svh);
			margin-inline: 0 calc(-1 * var(--cutout-edge));
		}
		/* Where the place is narrower than the picture, its near side stays whole and the far side runs off the page. */
		:where(.cutout__figure) :global(.cutout__media) {
			object-position: 0 0;
		}
		:where(.cutout__figure) :global(.cutout__media:where([dir='rtl'] *)) {
			object-position: 100% 0;
		}
		.cutout__copy:where(.cutout--bare *) {
			grid-column: 7 / -1;
		}
	}

	@media (min-width: 768px) {
		:where(.cutout--picture-only) .cutout__figure {
			grid-row: 1 / -1;
			grid-column: 1 / -1;
		}
	}

	/* Stand a complete piece of artwork on the same edge, without losing the lettering at its sides. */
	:where(.cutout--framing-whole .cutout__figure) :global(.cutout__media) {
		object-fit: contain;
		object-position: center bottom;
	}
	@media (max-width: 767.98px) {
		.cutout:where(.cutout--framing-phone, .cutout--framing-whole) {
			min-height: 0;
		}
		:where(.cutout--framing-phone .cutout__figure) :global(.cutout__media) {
			object-fit: contain;
			object-position: center bottom;
		}
		:where(.cutout--framing-phone, .cutout--framing-whole) .cutout__figure {
			flex: none;
			min-height: 0;
		}
		:where(.cutout--framing-phone .cutout__figure, .cutout--framing-whole .cutout__figure) :global(.cutout__media) {
			position: static;
			height: auto;
			max-height: max(20rem, 70svh);
		}
	}

	/* A deleted destination must leave neither an empty action row nor a coloured panel. */
	.cutout:where([hidden]),
	.cutout :where([hidden]) {
		display: none;
	}
</style>
