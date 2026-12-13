<script>
	/**
	 * Turning picture hero: the whole first screen in one colour, the statement large at the near side and the picture
	 * beside it larger than the screen, turning the last of the way as the page opens (and simply standing there for
	 * visitors who ask for less motion). Made for something round seen from straight above, on a see-through ground.
	 * On a phone the picture rises from the foot of the screen under the words. With no picture the words close up.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Everything, seen from above',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We stand where the whole room can be seen, and plan from there.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'A large round subject seen from straight above' },
		variant_tone = 'default',
		variant_shape = 'artwork',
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
	const longHeading = $derived([...String(heading ?? '')].length > 70 || words.some((word) => [...word].length > 10));
</script>

<section
	class={['turn', 'so-section', !showContent && 'turn--picture-only', `turn--tone-${variant_tone}`, `turn--shape-${variant_shape}`, !showPicture && 'turn--bare', 'turn--spacing-none', so_o?.root, className]}
	hidden={so_editing !== true && !showContent && !showPicture} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['turn__inner', so_o?.container]}>
		<div class={['turn__content', so_o?.content]} hidden={!showContent}>
			{#if has(eyebrow) || has(heading)}
				<div class="turn__statement">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['turn__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element
							this={headingLevel}
							data-so-text={so_text?.('heading')}
							class={['turn__heading', longHeading && 'turn__heading--long', so_o?.heading]}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
						>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(lead) || hasActions}
				<div class="turn__copy" hidden={!showCopy}>
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['turn__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasActions}
						<div class={['turn__actions', so_o?.actions]} hidden={!showActions}>
							{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['turn__primary', so_o?.action]}>{primaryLabel}</SoLink>{/if}
							{#if has(secondaryLabel)}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['turn__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>
		{#if showPicture}
			<figure class={['turn__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 70vw, 130vw" frame={so_px?.media} class={['turn__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	/* Its ground and ink, and the second colour, chosen by the tone. A theme may give its openings colours of their own
	   (color.opening and the rest); without them they are the page's. */
	.turn {
		--turn-ground: var(--so-color-opening, var(--so-color-background));
		--turn-ink: var(--so-color-on-opening, var(--so-color-text));
		--turn-field: var(--so-color-opening-field, var(--so-color-field, var(--so-color-brand)));
		--turn-field-ink: var(--so-color-on-opening-field, var(--so-color-on-field, var(--so-color-on-brand)));
		--turn-edge: max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2);
		/* The whole first screen under the header, on any ordinary screen. */
		--turn-screen: min(100svh - var(--so-header-offset, 4.5rem), 68rem);
		display: grid;
		min-height: var(--turn-screen);
		padding: 0;
		overflow: clip;
		background: var(--turn-ground);
		color: var(--turn-ink);
	}
	.turn:where(.turn--tone-default) {
		--so-surface-ink: var(--turn-ink);
		--so-surface-ink-text: var(--turn-ground);
		--so-surface-ink-hover: color-mix(in srgb, var(--turn-ink) 88%, var(--turn-ground));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-surface-action: var(--so-color-opening-action, var(--so-color-brand));
		--so-surface-action-text: var(--so-color-on-opening-action, var(--so-color-on-brand));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--turn-ink));
	}
	.turn:where(.turn--tone-muted) {
		--turn-ground: var(--so-color-surface-alt);
		--turn-ink: var(--so-color-text);
	}
	.turn:where(.turn--tone-inverse) {
		--turn-ground: var(--so-color-inverse);
		--turn-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.turn:where(.turn--tone-brand) {
		--turn-ground: var(--so-color-field, var(--so-color-brand));
		--turn-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--turn-field: var(--so-color-inverse);
		--turn-field-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	.turn__inner {
		--turn-split: 6;
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
		padding-inline: var(--turn-edge);
	}
	.turn__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		container-type: inline-size;
		padding-block: var(--so-space-lg);
	}
	.turn__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.turn__heading {
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 13.4cqi);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.turn__heading:where(.turn__heading--long) {
		font-size: min(var(--so-text-h2-size), 9.4cqi);
		line-height: 1.04;
	}
	.turn__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.turn__lead {
		max-width: 30rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.turn__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-width: 100%;
	}
	/* The second way in is a line of words beside the one button. */
	:where(.turn__actions) :global(.turn__secondary:where(.so-btn--secondary)) {
		min-height: 44px;
		padding: 0;
		border-color: transparent;
		background: transparent;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.3em;
	}
	@media (hover: hover) {
		:where(.turn__actions) :global(.turn__secondary:where(.so-btn--secondary):where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	.turn__heading:where(:not(.turn__heading--long)) {
		font-size: min(var(--so-text-display-size), 14.6cqi);
	}

	/* The picture is larger than its place, so the screen cuts it off; it turns the last of the way as the page opens. */
	.turn__figure {
		--turn-angle: 48;
		position: relative;
		container-type: size;
		flex: 1 1 auto;
		min-height: 22rem;
		margin: 0;
		margin-inline: calc(-1 * var(--turn-edge));
	}
	:where(.turn__figure) :global(.turn__media) {
		--turn-size: max(112cqw, 108cqh);
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: calc((100cqw - var(--turn-size)) * 0.3);
		width: var(--turn-size);
		max-width: none;
		height: var(--turn-size);
		object-fit: cover;
		border-radius: 0;
	}
	.turn:where(.turn--bare) {
		min-height: 0;
		padding-block: var(--so-space-xl);
	}

	@media (min-width: 768px) {
		.turn__inner {
			--turn-span: round(max(1, min(11, var(--turn-split))), 1);
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.turn__content {
			grid-column: 1 / span var(--turn-span);
			grid-row: 1;
			position: relative;
			z-index: 1;
			justify-content: space-between;
			gap: var(--so-space-xl);
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		.turn__content:where(.turn--bare *) {
			grid-column: 1 / -1;
		}
		.turn__heading:where(:not(.turn__heading--long)) {
			font-size: min(var(--so-text-display-size), 16.6cqi);
		}
		.turn__heading:where(.turn__heading--long) {
			font-size: min(var(--so-text-h2-size), 8.6cqi);
		}
		.turn__copy {
			max-width: 24rem;
		}
		.turn__figure {
			grid-column: calc(var(--turn-span) + 1) / -1;
			grid-row: 1;
			min-height: 34rem;
			margin-inline: 0 calc(-1 * var(--turn-edge));
		}
		:where(.turn__figure) :global(.turn__media) {
			--turn-size: max(112cqw, min(118cqh, 160cqw));
			/* Into the middle of the screen, past its own column, so what turns is seen whole and stands near the words. */
			inset-block-start: calc((100cqh - var(--turn-size)) / 2 - 3cqh);
			inset-inline-start: -10cqw;
		}
	}
	/* A rectangular replacement can take the same round silhouette as the original artwork.
	   The circle starts at its own edge so the picture cannot darken the words beside it. */
	:where(.turn--shape-circle .turn__figure) :global(.turn__media) {
		--turn-size: min(112cqw, 108cqh);
		inset-block-start: calc((100cqh - var(--turn-size)) / 2);
		inset-inline-start: calc((100cqw - var(--turn-size)) / 2);
		clip-path: circle(50%);
	}
	@media (min-width: 768px) {
		:where(.turn--shape-circle .turn__figure) :global(.turn__media) {
			inset-inline-start: calc(100cqw - var(--turn-size) + var(--so-space-step, var(--so-space-2xl)));
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.turn__figure) :global(.turn__media) {
			animation: turn-in 2200ms cubic-bezier(0.16, 1, 0.3, 1) both;
		}
		@keyframes turn-in {
			from {
				transform: rotate(calc(-1deg * var(--turn-angle)));
			}
		}
	}

	@media (min-width: 768px) {
		:where(.turn--picture-only) .turn__figure {
			grid-row: 1;
			grid-column: 1 / -1;
			margin-inline: calc(-1 * var(--turn-edge));
		}
	}

	/* A deleted destination must leave neither an empty action row nor a coloured panel. */
	.turn:where([hidden]),
	.turn :where([hidden]) {
		display: none;
	}
</style>
