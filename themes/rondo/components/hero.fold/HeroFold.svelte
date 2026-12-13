<script>
	/**
	 * Folded print hero: the whole first screen is one enormous sheet, its near edge folded over. The statement stands on
	 * the page the fold uncovers, the back of the sheet crosses the screen as a blade of the field's colour with a
	 * printer's register mark cut off by it, and the print runs off every other edge.
	 * On a phone the fold lies across the screen under the words. With no picture the face of the sheet is solid ink.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Print with a hand in it',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Covers, posters and packaging, drawn, cut and set by one person.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'A large print of cut-paper shapes' },
		variant_tone = 'default',
		variant_back = 'register',
		backColor = 'var(--so-color-brand)',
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
</script>

<section
	class={['fold', 'so-section', !showContent && 'fold--picture-only', `fold--tone-${variant_tone}`, !showPicture && 'fold--bare', 'fold--spacing-none', so_o?.root, className]}
	hidden={so_editing !== true && !showContent && !showPicture} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['fold__inner', so_o?.container]}>
		<div class={['fold__content', so_o?.content]} hidden={!showContent}>
			{#if has(eyebrow) || has(heading)}
				<div class="fold__statement">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['fold__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							class={['fold__heading', longHeading && 'fold__heading--long', so_o?.heading]}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
						>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(lead) || hasActions}
				<div class="fold__copy" hidden={!showCopy}>
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['fold__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasActions}
						<div class={['fold__actions', so_o?.actions]} hidden={!showActions}>
							{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['fold__primary', so_o?.action]}>{primaryLabel}</SoLink>{/if}
							{#if has(secondaryLabel)}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['fold__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>
		<figure class={['fold__figure', so_o?.figure]}>
			<div class="fold__sheet">
				{#if showPicture}<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 62vw, 100vw" frame={so_px?.media} class={['fold__media', so_o?.media]} />{/if}
			</div>
			<!-- The back of the sheet, folded over, with half of a printer's register mark on it. -->
			<div class="fold__flap" aria-hidden="true" style:--fold-back={variant_back === 'custom' ? backColor : undefined}>
				{#if variant_back === 'register'}<svg class="fold__mark" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><circle cx="50" cy="50" r="28" /><path d="M50 0v100M0 50h100" /></svg>{/if}
			</div>
		</figure>
	</div>
</section>

<style>
	/* Its ground and ink, and the second colour, chosen by the tone. A theme may give its openings colours of their own
	   (color.opening and the rest); without them they are the page's. */
	.fold {
		--fold-ground: var(--so-color-opening, var(--so-color-background));
		--fold-ink: var(--so-color-on-opening, var(--so-color-text));
		--fold-field: var(--so-color-opening-field, var(--so-color-field, var(--so-color-brand)));
		--fold-field-ink: var(--so-color-on-opening-field, var(--so-color-on-field, var(--so-color-on-brand)));
		--fold-edge: max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2);
		/* The whole first screen under the header, on any ordinary screen. */
		--fold-screen: min(100svh - var(--so-header-offset, 4.5rem), 68rem);
		display: grid;
		min-height: var(--fold-screen);
		padding: 0;
		overflow: clip;
		background: var(--fold-ground);
		color: var(--fold-ink);
	}
	.fold:where(.fold--tone-default) {
		--so-surface-ink: var(--fold-ink);
		--so-surface-ink-text: var(--fold-ground);
		--so-surface-ink-hover: color-mix(in srgb, var(--fold-ink) 88%, var(--fold-ground));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-opening-action, var(--so-color-brand));
		--so-surface-action-text: var(--so-color-on-opening-action, var(--so-color-on-brand));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--fold-ink));
	}
	.fold:where(.fold--tone-muted) {
		--fold-ground: var(--so-color-surface-alt);
		--fold-ink: var(--so-color-text);
	}
	.fold:where(.fold--tone-inverse) {
		--fold-ground: var(--so-color-inverse);
		--fold-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.fold:where(.fold--tone-brand) {
		--fold-ground: var(--so-color-field, var(--so-color-brand));
		--fold-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--fold-field: var(--so-color-inverse);
		--fold-field-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	.fold__inner {
		--fold-split: 7;
		--fold-scale: 100;
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
		padding-inline: var(--fold-edge);
	}
	.fold__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		container-type: inline-size;
		padding-block: var(--so-space-lg);
	}
	.fold__eyebrow {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.fold__heading {
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 13.4cqi);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.fold__heading:where(.fold__heading--long) {
		font-size: min(var(--so-text-h2-size), 9.4cqi);
		line-height: 1.04;
	}
	.fold__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.fold__lead {
		max-width: 30rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.fold__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-width: 100%;
	}
	/* The second way in is a line of words beside the one button. */
	:where(.fold__actions) :global(.fold__secondary:where(.so-btn--secondary)) {
		min-height: 44px;
		padding: 0;
		border-color: transparent;
		background: transparent;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.3em;
	}
	@media (hover: hover) {
		:where(.fold__actions) :global(.fold__secondary:where(.so-btn--secondary):where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	/* The sheet: printed on its face, folded over along a slope, so its back shows as a blade of the field's colour. The
	   back's far edge leans twice as far as the fold, as paper's does. */
	.fold__figure {
		--fold-lean: calc(7rem * var(--fold-scale) / 100);
		position: relative;
		flex: 1 1 auto;
		min-height: 24rem;
		margin: 0;
		margin-inline: calc(-1 * var(--fold-edge));
	}
	.fold__sheet {
		position: absolute;
		inset: 0;
		background: var(--fold-ink);
		clip-path: polygon(0 var(--fold-lean), 100% 0, 100% 100%, 0 100%);
	}
	.fold__sheet:where(:global([dir='rtl'] *)) {
		clip-path: polygon(0 0, 100% var(--fold-lean), 100% 100%, 0 100%);
	}
	:where(.fold__sheet) :global(.fold__media) {
		width: 100%;
		max-width: none;
		height: 100%;
		object-fit: cover;
		border-radius: 0;
	}
	.fold__flap {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--fold-back, var(--fold-field));
		color: var(--fold-field-ink);
		clip-path: polygon(0 var(--fold-lean), 100% 0, 0 calc(var(--fold-lean) * 2.2));
	}
	.fold__flap:where(:global([dir='rtl'] *)) {
		clip-path: polygon(100% var(--fold-lean), 0 0, 100% calc(var(--fold-lean) * 2.2));
	}
	.fold__mark {
		position: absolute;
		inset-block-start: calc(var(--fold-lean) * 0.35);
		inset-inline-start: calc(var(--fold-lean) * -0.2);
		width: calc(var(--fold-lean) * 2);
		height: auto;
		aspect-ratio: 1;
	}

	@media (min-width: 768px) {
		/* The fold starts at the top where the copy's columns end and leans in under them to the foot. */
		.fold__inner {
			--fold-span: round(max(1, min(11, var(--fold-split))), 1);
			--fold-lean: calc(min(19vw, 25rem) * var(--fold-scale) / 100);
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.fold__content {
			grid-column: 1 / span var(--fold-span);
			grid-row: 1;
			position: relative;
			z-index: 1;
			justify-content: space-between;
			gap: var(--so-space-xl);
			padding-block: var(--so-space-xl);
		}
		.fold__statement {
			padding-inline-end: calc(var(--fold-lean) * 0.4);
		}
		.fold__heading {
			font-size: min(var(--so-text-display-size), 13cqi);
		}
		.fold__heading:where(.fold__heading--long) {
			font-size: min(var(--so-text-h2-size), 7.2cqi);
		}
		.fold__copy {
			max-width: calc(100% - var(--fold-lean) * 0.92);
		}
		.fold__figure {
			--fold-lean: inherit;
			grid-column: calc(var(--fold-span) + 1) / -1;
			grid-row: 1;
			min-height: 34rem;
			margin-inline: 0;
		}
		/* The figure keeps to its columns, beside the copy's; the sheet itself reaches under the copy and off the page. */
		.fold__sheet,
		.fold__flap {
			inset-inline: calc(-1 * var(--fold-lean)) calc(-1 * var(--fold-edge));
		}
		.fold__sheet {
			clip-path: polygon(var(--fold-lean) 0, 100% 0, 100% 100%, 0 100%);
		}
		.fold__sheet:where(:global([dir='rtl'] *)) {
			clip-path: polygon(0 0, calc(100% - var(--fold-lean)) 0, 100% 100%, 0 100%);
		}
		.fold__flap {
			clip-path: polygon(var(--fold-lean) 0, calc(var(--fold-lean) * 2.2) 0, 0 100%);
		}
		.fold__flap:where(:global([dir='rtl'] *)) {
			clip-path: polygon(calc(100% - var(--fold-lean)) 0, calc(100% - var(--fold-lean) * 2.2) 0, 100% 100%);
		}
		.fold__mark {
			inset-block-start: calc(var(--fold-lean) * -0.35);
			inset-inline-start: calc(var(--fold-lean) * 0.55);
			width: calc(var(--fold-lean) * 1.9);
		}
	}

	@media (min-width: 768px) {
		:where(.fold--picture-only) .fold__figure {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		:where(.fold--picture-only) .fold__sheet,
		:where(.fold--picture-only) .fold__flap {
			inset-inline: calc(-1 * var(--fold-edge));
		}
	}

	/* A deleted destination must leave neither an empty action row nor a coloured panel. */
	.fold:where([hidden]),
	.fold :where([hidden]) {
		display: none;
	}
</style>
