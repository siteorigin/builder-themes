<script>
	/** A closing offer. Keep both the words and the actions on solid ground, with an optional picture alongside. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Shop help',
		heading = 'Need a hand choosing?',
		headingLevel = 'h2',
		lead = 'Tell us which pieces you’re considering and what you’d like to compare.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { assetId: null, alt: '' },
		pictureSide = 'start',
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		variant_width = 'inset',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primary || secondary);
</script>

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, `cta--width-${variant_width}`, !hasActions && !hasCopy && 'cta--empty', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', image?.src && 'cta__inner--pictured', pictureSide === 'end' && 'cta__inner--end', so_o?.container]}>
		{#if image?.src}
			<div class="cta__frame" style:--cta-mat={wholePicture ? mat : undefined} style:--cta-fit={wholePicture ? 'contain' : undefined}>
				<SoImage {image} sizes="auto, (min-width: 52rem) 50vw, 100vw" frame={so_px?.media} class={['cta__image', so_o?.media]} />
			</div>
		{/if}
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasCopy}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasActions}
				<div class={['cta__actions', so_o?.actions]}>
					{#if primary}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="light" class={['cta__primary', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if secondary}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__secondary', so_o?.link]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	:global(:where(html:not([data-so-editing]))) .cta--empty {
		display: none !important;
	}
	/* The band is the page's own ground whatever the tone, so it keeps the theme's colours for what is drawn on it, and
	   the theme never joins it to a neighbouring band on the panel's tone. */
	.cta {
		container: banner / inline-size;
		min-width: 0;
		overflow-wrap: anywhere;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the panel centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}

	.cta:where(.cta--width-full) {
		padding: 0;
	}
	.cta__inner {
		--cta-share: 34;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	:where(.cta--width-reading) .cta__inner {
		max-width: var(--so-container-reading);
	}
	:where(.cta--width-full) .cta__inner {
		max-width: none;
	}
	.cta__frame {
		position: relative;
		min-width: 0;
		min-height: clamp(10rem, 38cqi, 18rem);
		overflow: hidden;
		background: var(--cta-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	:where(.cta__inner--end) .cta__frame {
		order: 1;
	}
	:where(.cta__frame) :global(.cta__image) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: var(--cta-fit, cover);
	}
	@container banner (min-width: 52rem) {
		.cta__inner--pictured {
			grid-template-columns: minmax(0, calc(var(--cta-share) * 1%)) minmax(0, 1fr);
		}
		.cta__inner--pictured:where(.cta__inner--end) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(var(--cta-share) * 1%));
		}
		:where(.cta--width-reading) .cta__inner {
			grid-template-columns: minmax(0, 1fr);
		}
		.cta__frame {
			min-height: 12rem;
		}
	}

	/* The panel carries the tone, and the colours drawn on its ground (focus rings, the text link's ink). */
	.cta__panel {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		container: closing / inline-size;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		min-width: 0;
		/* A minimum height taller than the copy and actions centres them in the panel. */
		justify-content: center;
		gap: var(--so-space-xl);
		padding-block: clamp(var(--so-space-xl), 5cqi, var(--so-space-2xl));
		padding-inline: clamp(var(--so-space-md), 5cqi, var(--so-space-2xl));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		text-align: start;
	}
	:where(.cta--width-full, .cta__inner--pictured) .cta__panel {
		border-radius: 0;
	}
	:where(.cta--layout-line) .cta__panel {
		padding-block: var(--so-space-xl);
		gap: var(--so-space-md);
	}
	:where(.cta--tone-muted) .cta__panel {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.cta--tone-inverse) .cta__panel {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__copy {
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}

	.cta__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.cta--tone-muted) .cta__eyebrow {
		color: var(--so-color-brand);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}

	.cta__heading {
		max-width: min(15em, 100%);
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	:where(.cta--layout-line) .cta__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.cta__lead {
		max-width: min(30em, 100%);
		text-wrap: balance;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.cta--tone-muted) .cta__lead {
		color: var(--so-color-muted);
	}

	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		min-width: 0;
		max-width: 100%;
		gap: var(--so-space-xs);
	}
	:where(.cta__actions) :global(.cta__primary),
	:where(.cta__actions) :global(.cta__secondary) {
		width: 100%;
		max-width: 100%;
	}
	:where(.cta__actions) :global(.cta__secondary) {
		min-height: 44px;
	}
	:where(.cta--tone-inverse .cta__actions) :global(.cta__primary) {
		--so-btn-bg: var(--so-color-on-inverse);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-btn-fg: var(--so-color-inverse);
	}

	/* On the soft panel the button takes the brand's fill, and the text link the panel's text colour. */
	:where(.cta--tone-muted .cta__actions) :global(.cta__primary) {
		--so-btn-bg: var(--so-color-brand);
		--so-btn-bg-hover: var(--so-color-brand-strong);
		--so-btn-fg: var(--so-color-on-brand);
	}
	:where(.cta--tone-muted .cta__actions) :global(.cta__secondary) {
		--so-btn-fg: var(--so-color-text);
	}

	/* Fit the links to the space left after the photograph and insets. */
	@container closing (min-width: 28rem) {
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: start;
			gap: var(--so-space-md);
		}
		:where(.cta__actions) :global(.cta__primary),
		:where(.cta__actions) :global(.cta__secondary) {
			width: fit-content;
		}
		:where(.cta--layout-default) .cta__copy {
			align-items: center;
			text-align: center;
		}
		:where(.cta--layout-default) .cta__actions {
			justify-content: center;
		}
	}

	/* The band can take a single row until either the words or the buttons need it to wrap. */
	@container banner (min-width: 48rem) {
		:where(.cta--layout-start, .cta--layout-line) .cta__panel {
			flex-direction: row;
			flex-wrap: wrap;
			align-content: center;
			align-items: center;
			justify-content: space-between;
		}
		:where(.cta--layout-start, .cta--layout-line) .cta__copy {
			flex: 1 1 26rem;
			max-width: min(100%, 38rem);
		}
		:where(.cta--layout-start, .cta--layout-line) .cta__actions {
			flex: 0 1 auto;
		}
	}
	@container closing (max-width: 27.99rem) {
		.cta__actions {
			width: 100%;
		}
	}
</style>
