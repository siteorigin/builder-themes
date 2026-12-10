<script>
	/**
	 * Broadsheet's split front page, from desktop two equal columns (REVIEW.md D27): the kicker, headline, italic
	 * standfirst and actions as one group, centred on the height of a large square picture beside them. "Image first"
	 * puts the picture in the opening column instead, by grid placement, so the picture always follows the copy in
	 * reading order. A published hero with no picture closes to one column of copy, its headline across the page at the
	 * display size; the editor keeps the empty slot so a picture can be added.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What the river keeps: a year on the lower Wye with the people who mend its banks',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Ruth Ainsley spent four seasons with the volunteers who rebuild the banks by hand, and found a town rebuilding itself.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: 'Volunteers laying willow along a riverbank at low water' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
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
	<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 50vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
{/snippet}

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_editing && 'hero--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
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
		{@render picture()}
	</div>
</section>

<style>
	/* The page's lead, with a section's room above and below: the next section follows at the ordinary section gap, so
	   the page has one section gap (REVIEW.md D1, D11). */
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet, in source order: kicker, headline, standfirst, actions, picture. */
	.hero__container {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'eyebrow' 'heading' 'lead' 'actions' 'media';
		align-content: start;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's parts open up going down (REVIEW.md D19): the kicker `space.lg` over the headline, the headline
	 * `space.md` over the standfirst, the standfirst `space.xl` over its actions. */
	.hero__eyebrow {
		grid-area: eyebrow;
		margin-block-end: var(--so-space-lg);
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
		grid-area: heading;
		max-width: 20em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}

	/* The standfirst takes the reading measure whole, within its column (REVIEW.md D4), in the ground's own ink (D8). */
	.hero__lead {
		grid-area: lead;
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.hero__actions {
		grid-area: actions;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		align-self: start;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}

	/* The picture: 4:5 on a phone, no rounded corners, a faint paper tint showing until it loads. */
	:where(.hero__container) :global(.hero__media) {
		grid-area: media;
		width: 100%;
		margin-block-start: var(--so-space-2xl);
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.hero__container) :global(.hero__media:where(:not(.so-img--placeholder))) {
		background: color-mix(in srgb, currentColor 6%, transparent);
	}

	/* On a phone, and beside the picture from desktop, the headline takes the h1 style, so a long one doesn't run to six
	 * or more lines. */
	@media (max-width: 599.98px), (min-width: 1024px) {
		.hero__heading {
			font-family: var(--so-text-h1-family);
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			font-weight: var(--so-text-h1-weight);
			letter-spacing: var(--so-text-h1-tracking);
			text-transform: var(--so-text-h1-transform, none);
		}
	}

	@media (min-width: 600px) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		/* On a tablet the picture turns landscape, 3:2, under the copy. */
		:where(.hero__container) :global(.hero__media) {
			aspect-ratio: 3 / 2;
		}
	}

	/* From desktop: the copy and the picture side by side in equal columns, each centred on the taller one's
	 * height, the copy by the free rows above and below it (REVIEW.md D27). */
	@media (min-width: 1024px) {
		.hero__container {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: 1fr auto auto auto auto 1fr;
			grid-template-areas:
				'. media'
				'eyebrow media'
				'heading media'
				'lead media'
				'actions media'
				'. media';
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-media-start) .hero__container {
			grid-template-areas:
				'media .'
				'media eyebrow'
				'media heading'
				'media lead'
				'media actions'
				'media .';
		}
		:where(.hero__container) :global(.hero__media) {
			align-self: center;
			margin-block-start: 0;
			aspect-ratio: 1;
		}
	}

	/* Published, or in Preview, with no picture: the empty slot goes and the copy keeps one column, its headline at the
	 * display size from tablet up. */
	:where(.hero:not(.hero--editing) .hero__container) :global(.so-img--placeholder) {
		display: none;
	}
	@media (min-width: 1024px) {
		:where(.hero:not(.hero--editing)) .hero__container:where(:has(> :global(.so-img--placeholder))) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto;
			grid-template-areas: 'eyebrow' 'heading' 'lead' 'actions';
		}
		.hero__heading:where(.hero:not(.hero--editing) *):where(:has(~ :global(.so-img--placeholder))) {
			font-family: var(--so-text-display-family);
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
			text-transform: var(--so-text-display-transform, none);
		}
	}
</style>
