<script>
	/**
	 * Screenshot hero: the heading beside its copy and buttons from desktop up, over a wide picture of the product in a
	 * window frame (a bar of three dots and a title), with a caption beneath. The centred layout stacks the introduction
	 * in the middle; the plain frame leaves out the window's bar.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The design pack',
		heading = 'Every room drawn, specified and priced before work begins',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'One pack gives you and your builder the floor plans, elevations, a finishes schedule and a priced shopping list, so everyone agrees before work starts.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'A floor plan laid out with fabric, timber and stone samples for one room' },
		frameTitle = 'Sample design pack',
		caption = 'Pages from a sample pack. The project shown is illustrative.',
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

	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasCopy = $derived(has(lead) || hasActions);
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
	<div class={['hero__inner', so_o?.container]}>
		{#if hasTitle || hasCopy}
			<div class="hero__intro">
				{#if hasTitle}
					<div class="hero__title">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								data-so-text={so_text?.('heading')}
								this={headingLevel}
								class={['hero__heading', so_o?.heading]}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if hasCopy}
					<div class="hero__copy">
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if has(primaryLabel)}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		<figure class="hero__figure">
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window'}
					<div class="hero__chrome">
						<span class="hero__dots">
							<span class="hero__dot"></span>
							<span class="hero__dot"></span>
							<span class="hero__dot"></span>
						</span>
						{#if has(frameTitle)}<span data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</span>{/if}
					</div>
				{/if}
				<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class={['hero__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	.hero {
		padding-block: clamp(4.5rem, 3rem + 5vw, 8rem);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.hero__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The introduction: the title over the copy on a phone, side by side from desktop up. */
	.hero__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}

	.hero__title {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	:where(.hero--layout-centered) .hero__title,
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
		margin-inline: auto;
		text-align: center;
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

	.hero__heading {
		max-width: 15em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.hero--layout-centered) .hero__heading {
		margin-inline: auto;
	}

	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--layout-centered) .hero__lead {
		margin-inline: auto;
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Stacked full width on a phone; from tablet up, a row. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	.hero__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}

	/* A light window, whatever the section's tone: the picture of the product sits on the page it would sit on. */
	.hero__frame {
		display: flex;
		flex-direction: column;
		overflow: clip;
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}

	/* The window's bar: the dots at the start, the title centred, an empty column of the dots' width at the end. */
	.hero__chrome {
		display: grid;
		grid-template-columns: 2.25rem minmax(0, 1fr) 2.25rem;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 40px;
		padding-inline: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		background: color-mix(in srgb, currentColor 3%, transparent);
	}
	.hero__dots {
		display: flex;
		align-items: center;
		gap: var(--so-space-2xs);
	}
	.hero__dot {
		width: 8px;
		height: 8px;
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, currentColor 16%, transparent);
	}
	.hero__frame-title {
		overflow: hidden;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-align: center;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	:where(.hero__frame) :global(.hero__media) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* A faint tint until the screenshot loads; an unset one keeps the theme's own ground and ink. */
	:where(.hero__frame) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 4%, transparent);
	}

	.hero__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
		:where(.hero--layout-centered) .hero__intro {
			justify-content: center;
		}
		.hero__chrome {
			grid-template-columns: 3.5rem minmax(0, 1fr) 3.5rem;
			gap: var(--so-space-md);
			padding-inline: var(--so-space-md);
		}
		.hero__dots {
			gap: var(--so-space-xs);
		}
		.hero__dot {
			width: 10px;
			height: 10px;
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
	}

	/* From desktop the title takes seven columns of twelve and the copy five, both resting on the same line. */
	@media (min-width: 1024px) {
		.hero__inner {
			gap: var(--so-space-3xl);
		}
		.hero__intro {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: end;
			column-gap: var(--so-space-3xl);
		}
		:where(.hero--layout-centered) .hero__intro {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
