<script>
	/**
	 * Screenshot hero, Solway's opening for a page that shows the thing itself (the online booking page, a sample
	 * timetable, a photograph of the room): an eyebrow, a heading, supporting copy and up to two actions, then a wide
	 * picture in a frame with a caption under it. The window frame shows its title in a quiet strip above the picture
	 * (the page's name, not a row of browser dots); the plain frame is the picture alone. The frame is a hairline and a
	 * soft corner, never a shadow, so the page's one lifted surface stays the appointment panel. Introduction and picture
	 * follow the same type and rhythm as the split hero, in one calm column.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Online booking',
		heading = 'Choose a time that suits you, from any device',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'See the sessions that are free, pick one, and confirm in a minute or two. You will get an email to confirm it.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'Book a session',
		caption = 'An example of the booking page. The times shown are samples.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'window',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		!so_editing && 'hero--rise',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel)}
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
				{#if has(lead) || has(primaryLabel) || has(secondaryLabel)}
					<div class={['hero__copy', so_o?.copy]}>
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
			</div>
		{/if}
		{#if has(image)}
		<figure class={['hero__figure', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
				{/if}
				<SoImage {image} eager={so_eager} sizes="100vw" class={['hero__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
		{/if}
	</div>
</section>

<style>
	.hero {
		align-content: center;
		padding-block: var(--so-space-section);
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
	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The introduction. Split from tablet up: the title across its share of the twelve, the lead and actions across the
	   rest, level with the title's last line; a phone stacks them. */
	.hero__intro {
		--hero-split: 7;
	}
	.hero__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.hero__title,
	.hero__copy {
		min-width: 0;
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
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
		max-width: 18em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	.hero__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, currentColor 88%, transparent);
	}
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}
	@media (min-width: 640px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: fit-content;
		}
	}

	@media (min-width: 768px) {
		.hero__intro:where(.hero:not(.hero--layout-centered) .hero__intro) {
			display: grid;
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		.hero__title:where(.hero:not(.hero--layout-centered) .hero__intro > .hero__title) {
			grid-column: span var(--hero-span);
		}
		.hero__copy:where(.hero:not(.hero--layout-centered) .hero__intro > .hero__copy) {
			grid-column: span calc(var(--hero-columns) - var(--hero-span));
		}
	}
	/* Centred: one narrow column, its lines centred. */
	:where(.hero--layout-centered) .hero__intro,
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
		max-width: 44rem;
		margin-inline: auto;
		text-align: center;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}

	/* The picture. */
	.hero__figure {
		min-width: 0;
	}
	.hero__frame {
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--so-color-border) 90%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) .hero__frame {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	/* The plain frame is the picture alone, with no edge of its own. */
	.hero__frame:where(.hero--frame-plain .hero__frame) {
		border: 0;
		background: none;
	}
	.hero__frame-title {
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, var(--so-color-border) 90%, transparent);
		background: color-mix(in srgb, var(--so-color-brand) 5%, var(--so-color-surface));
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	@media (min-width: 768px) {
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
	}
	.hero__caption {
		margin-block-start: var(--so-space-sm);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	:where(.hero--layout-centered) .hero__caption {
		text-align: center;
	}

	@media (prefers-reduced-motion: no-preference) {
		.hero__intro:where(.hero--rise .hero__intro) {
			animation: hero-rise 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
		}
		@keyframes hero-rise {
			from {
				opacity: 0;
				translate: 0 6px;
			}
		}
	}
</style>
