<script>
	/**
	 * Content with image, Octavo: an editorial figure beside its text.
	 * The one strong move: a 3:2 picture with its caption and credit set small, muted and in sans directly beneath it,
	 * opposite a column of serif text (the picture first, or last), like a figure in a magazine feature. With the picture
	 * last, the kicker and heading hang in the page's start rail and the text starts on the seam every headed band shares.
	 * In the spread the heading runs the page's whole width and a cut-out picture, whole and uncropped, takes most of it
	 * beneath, the words small at its foot.
	 * Back of a printed form is that: the section is a sheet, the other side's title, boxes and instruction show faintly
	 * through it in reverse, and the heading, the text and the picture are each set inside a box, under its printed name.
	 * Without a picture the text stands alone at the reading width. The text comes first in the source, so a screen reader meets
	 * the heading before the figure; the picture's place is the layout's.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Field report',
		heading = 'Why the 14 is always late on Fridays',
		headingLevel = 'h2',
		body = [],
		points,
		pointStyle = 'check',
		printed = [],
		image = { src: null, alt: '' },
		imageShape = 'auto',
		showWholeImage = false,
		caption = 'The stop on Mill Road as the last stalls pack up.',
		credit = 'Illustration by Field Notes Quarterly',
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// A site shows no empty frame where an owner has chosen no picture; the editor does, so there is one to choose.
	const picture = $derived(has(image) || so_editing);
	const poster = $derived(variant_layout.startsWith('poster'));
	const nameplate = $derived(variant_layout === 'nameplate');
	// The heading comes before the words' column, across the page, in these two.
	const across = $derived(nameplate || variant_layout === 'spread');
	// The form's lines: its title, the names of the boxes the words stand in, the names of those left empty, its instruction.
	const verso = $derived(variant_layout === 'verso');
	const lines = $derived(verso ? (printed ?? []).map((line) => String(line?.text ?? '').trim()).filter(Boolean) : []);
	const boxes = $derived(lines.slice(1, -1));
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const more = $derived(has(linkLabel) && (has(link) || so_editing));
	const titled = $derived(has(eyebrow) || has(heading));
	const details = $derived(Array.isArray(points) ? points.filter((point) => has(point?.text)) : []);
	const words = $derived(has(body) || details.length || action || more);
	const shape = $derived(poster || variant_layout === 'spread' ? 'auto' : imageShape);
	const alone = $derived(picture && !words && (!titled || across || verso));
</script>

{#snippet titleBlock()}
	{#if titled}
		<div class="media__title" data-line={boxes[0]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['media__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
		</div>
	{/if}
{/snippet}

{#if titled || words || picture || so_editing}
	<section
		class={[
			'media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`,
			`media--shape-${shape}`, `media--points-${pointStyle}`,
			poster && 'media--spacing-none', nameplate && String(heading ?? '').length > 24 && 'media--long',
			!picture && 'media--text-only', alone && 'media--alone', showWholeImage && 'media--whole', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['media__inner', so_o?.container]}>
			<!-- As the back of a form this is the form. What is printed on the other side is part of the paper: drawn from its
			     attributes and never read out. -->
			{#if lines.length}<div class="media__line" data-line={lines[0]} aria-hidden="true"></div>{/if}
			{#if across || verso}{@render titleBlock()}{/if}
			{#if boxes.length > 3}
				<div class={['media__boxes', so_o?.print]} aria-hidden="true">
					{#each boxes.slice(3) as name, i (i)}<div class="media__box" data-line={name}></div>{/each}
				</div>
			{/if}
			{#if words || (titled && !(across || verso))}
				<div data-line={boxes[1]} class={['media__content', poster ? so_o?.posterContent : variant_layout === 'spread' ? so_o?.spreadContent : so_o?.content]}>
					{#if !(across || verso)}{@render titleBlock()}{/if}
					{#if words}
						<div class={['media__text', so_o?.copyText]}>
							{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
							{#if details.length}
								<ul class={['media__points', so_o?.points]} role="list">
									{#each points as point (point.id)}
										{#if has(point?.text)}
											<li class={['media__point', so_o?.point, so_oi?.[point.id]?.point]}>
												{#if pointStyle !== 'none'}
													<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]} aria-hidden="true">
														{#if pointStyle === 'number'}{String(details.indexOf(point) + 1).padStart(2, '0')}{:else}<SoIcon name="check" />{/if}
													</span>
												{/if}
												<span class={['media__detail', so_o?.pointText, so_oi?.[point.id]?.pointText]} data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
											</li>
										{/if}
									{/each}
								</ul>
							{/if}
							{#if action || more}
								<div class={['media__actions', so_o?.actions]}>
									{#if action}
										<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
									{/if}
									{#if more}
										<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if picture}
				<figure data-line={boxes[2]} class={['media__frame', so_o?.frame]}>
					<SoImage {image} eager={so_eager} sizes={alone ? '100vw' : variant_layout === 'spread' || poster ? '(min-width: 48rem) 66vw, 100vw' : '(min-width: 48rem) 42vw, 100vw'} class={['media__image', so_o?.media, poster && so_o?.posterMedia]} />
					{#if has(caption) || has(credit)}
						<figcaption class={['media__caption', so_o?.caption]}>
							{#if has(caption)}<span data-so-text={so_text?.('caption')} class="media__note">{caption}</span>{/if}
							{#if has(credit)}<span data-so-text={so_text?.('credit')} class="media__credit">{credit}</span>{/if}
						</figcaption>
					{/if}
				</figure>
			{/if}
			{#if lines.length > 1}<div class="media__line" data-line={lines.at(-1)} aria-hidden="true"></div>{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The section is the container its split answers to, measured inside the page's gutters, as every headed band's is. */
	.media {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.media__inner {
		--media-split: 4;
		--media-spread: 8;
		--media-print: 8;
		--media-poster-split: 5;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* On a phone the picture comes before the text unless the layout puts it last. */
	:where(.media--layout-default) .media__frame {
		order: -1;
	}

	/* Stacked, the picture keeps a column's size rather than becoming a banner over the words (a portrait at tablet width). */
	.media__frame {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		max-inline-size: 26rem;
	}
	:where(.media__frame) :global(.media__image) {
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.media__caption {
		display: flex;
		flex-direction: column;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.media--tone-inverse) .media__caption {
		color: inherit;
	}

	.media__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
	}
	:where(.media--text-only) .media__text > * {
		max-inline-size: var(--so-container-reading);
	}
	/* The kicker and heading under the rail's ink rule, as every headed band's are. */
	.media__title {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: stretch;
		min-inline-size: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.media__text {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: stretch;
		min-inline-size: 0;
	}
	:where(.media__title) + .media__text {
		margin-block-start: var(--so-space-md);
	}
	.media__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.media__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	:where(.media__text) :global(.media__body) {
		max-inline-size: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	.media__points {
		padding: 0;
		list-style: none;
		display: grid;
		inline-size: 100%;
		margin-block-start: var(--so-space-lg);
	}
	.media__point {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.media--points-none) .media__point {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.media--points-number) .media__mark {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
		align-self: baseline;
	}
	.media__point:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.media__mark {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: 1.1em;
	}
	/* A text link keeps a fingertip's height without looking like a button. */
	:where(.media__actions) :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
	}
	/* The button and the text link share a baseline, so the link's words sit level with the button's label. */
	.media__actions {
		max-inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-md) var(--so-space-lg);
		margin-block-start: var(--so-space-lg);
	}

	/* Both sides take their share of the site grid as soon as there is room to split. */
	@container (min-width: 40rem) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / span var(--media-span);
			order: 0;
			max-inline-size: none;
		}
		.media__content {
			grid-row: 1;
			grid-column: calc(var(--media-span) + 1) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--text-only) .media__content {
			grid-column: 1 / -1;
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: calc(var(--media-columns) - var(--media-span) + 1) / -1;
		}
	}

	/*
	 * Poster: the picture fills five of twelve columns, the section's whole height and the page's edge; the heading takes
	 * the first heading's size at the top of the other side and the text stands at its foot.
	 */
	.media:where(.media--layout-poster, .media--layout-poster-end) {
		padding-block: 0;
	}
	.media__inner:where(:is(.media--layout-poster, .media--layout-poster-end) .media__inner) {
		row-gap: 0;
	}
	:where(.media--layout-poster, .media--layout-poster-end) .media__frame {
		order: -1;
		max-inline-size: none;
		margin-inline: calc(-1 * var(--so-container-gutter));
	}
	:where(:is(.media--layout-poster, .media--layout-poster-end) .media__frame) :global(.media__image) {
		aspect-ratio: 1;
		border-radius: 0;
	}
	:where(.media--layout-poster, .media--layout-poster-end) .media__caption {
		padding: 0 var(--so-container-gutter);
	}
	:where(.media--layout-poster, .media--layout-poster-end) .media__content {
		padding-block: var(--so-space-lg) var(--so-space-section);
	}
	:where(.media--layout-poster, .media--layout-poster-end) .media__title {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.media--layout-poster, .media--layout-poster-end) .media__heading {
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.2), 13cqi);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	@container (min-width: 40rem) {
		.media__inner:where(:is(.media--layout-poster, .media--layout-poster-end) .media__inner) {
			/* The poster has a share of its own, five twelfths to begin with. */
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-poster-split) / 12)), 1);
			--media-bleed: calc(var(--so-container-gutter) + max(0px, (100cqi - var(--so-container-content)) / 2));
			align-items: stretch;
		}
		:where(.media--layout-poster, .media--layout-poster-end) .media__frame {
			margin-inline: calc(-1 * var(--media-bleed)) 0;
		}
		:where(.media--layout-poster-end) .media__frame {
			grid-column: calc(var(--media-columns) - var(--media-span) + 1) / -1;
			margin-inline: 0 calc(-1 * var(--media-bleed));
		}
		:where(:is(.media--layout-poster, .media--layout-poster-end) .media__frame) :global(.media__image) {
			flex: 1 1 auto;
			block-size: 0;
			min-block-size: clamp(22rem, 42cqi, 34rem);
			aspect-ratio: auto;
		}
		:where(.media--layout-poster, .media--layout-poster-end) .media__content {
			justify-content: flex-end;
			row-gap: var(--so-space-md);
			padding-block: var(--so-space-xl);
		}
		:where(.media--layout-poster) .media__content {
			padding-inline-start: var(--so-space-lg);
		}
		:where(.media--layout-poster-end) .media__content {
			grid-column: 1 / calc(var(--media-columns) - var(--media-span) + 1);
			padding-inline-end: var(--so-space-lg);
		}
		:where(.media--layout-poster, .media--layout-poster-end) .media__text {
			margin-block-start: 0;
		}
	}

	/* On wider pages the title and text share the space beside the picture, on the publication’s heading rail. */
	@container (min-width: 56rem) {
		:where(.media--layout-media-end, .media--text-only) .media__content {
			--media-rail: round(max(1, var(--media-columns) / 4), 1);
			display: grid;
			grid-template-columns: subgrid;
			align-items: start;
		}
		:where(.media--layout-media-end, .media--text-only) .media__title {
			grid-column: 1 / span var(--media-rail);
		}
		:where(.media--layout-media-end, .media--text-only) .media__text {
			grid-column: calc(var(--media-rail) + 1) / -1;
		}
		:where(.media--layout-media-end, .media--text-only) :where(.media__title) + .media__text {
			margin-block-start: 0;
			padding-block-start: calc(var(--so-space-sm) + 1px);
		}
	}

	/*
	 * Nameplate: a page about one person opens as a book's title page does. The heading runs across the whole width, as
	 * large as the page allows a short name to be; under it the text reads in the middle of the page and the picture
	 * stands upright at its shoulder.
	 */
	:where(.media--layout-nameplate) .media__title {
		order: -2;
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.media--layout-nameplate) .media__frame {
		order: -1;
	}
	:where(.media--layout-nameplate .media__frame) :global(.media__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.media--layout-nameplate) .media__heading {
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 2.9), 16cqi);
		line-height: 0.94;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	.media__text:where(.media--layout-nameplate .media__text) {
		margin-block-start: 0;
	}
	:where(.media--layout-nameplate .media__text) :global(.media__body) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-body-line-height);
	}
	@container (min-width: 40rem) {
		:where(.media--layout-nameplate) .media__title {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		:where(.media--layout-nameplate) .media__content {
			grid-column: 1 / calc(var(--media-columns) - var(--media-span) + 1);
			grid-row: 2;
		}
		:where(.media--layout-nameplate) .media__frame {
			grid-column: calc(var(--media-columns) - var(--media-span) + 1) / -1;
			grid-row: 2;
		}
	}
	@container (min-width: 56rem) {
		/* A wide margin before the text, the measure the rest of the author's pages keep. */
		:where(.media--layout-nameplate) .media__content {
			display: grid;
			grid-template-columns: subgrid;
		}
		.media__text:where(.media--layout-nameplate .media__text) {
			grid-column: calc(round(var(--media-columns) / 4, 1) + 1) / -1;
		}
		.media__text:where(.media--layout-nameplate.media--text-only .media__text) {
			padding-block-start: calc(var(--so-space-sm) + 1px);
		}
	}

	/* A heading of more words than a name keeps the page's ordinary display size. */
	.media__heading:where(.media--layout-nameplate.media--long .media__heading) {
		font-size: min(calc(var(--so-text-display-size) * 1.4), 11cqi);
		line-height: var(--so-text-display-line-height);
	}

	/* A poster with no picture is the heading across the page and the text under it, on the publication's heading rail. */
	@container (min-width: 40rem) {
		.media__content:where(:is(.media--layout-poster, .media--layout-poster-end).media--text-only .media__content) {
			grid-column: 1 / -1;
			padding-inline: 0;
		}
	}
	@container (min-width: 56rem) {
		.media__title:where(:is(.media--layout-poster, .media--layout-poster-end).media--text-only .media__title) {
			grid-column: 1 / -1;
		}
		.media__text:where(:is(.media--layout-poster, .media--layout-poster-end).media--text-only .media__text) {
			grid-column: calc(var(--media-rail) + 1) / -1;
			padding-block-start: 0;
		}
	}

	/* Spread: the heading across the page, then the cut-out, nearly as wide, with the words small at its foot. */
	.media:where(.media--layout-spread) {
		padding-block: var(--so-space-xl);
	}
	.media__inner:where(.media--layout-spread .media__inner) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}
	.media__title:where(.media--layout-spread .media__title) {
		padding: 0;
		border: 0;
	}
	.media__heading:where(.media--layout-spread .media__heading) {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.5), 13cqi);
		line-height: 0.95;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:is(.media__title, .media__content, .media__frame):where(.media--layout-spread *) {
		grid-column: 1 / -1;
		grid-row: auto;
	}
	.media__content:where(.media--layout-spread .media__content) {
		order: 1;
	}
	.media__frame:where(.media--layout-spread .media__frame) {
		width: 100%;
		max-width: none;
	}
	:where(.media--layout-spread .media__frame) :global(.media__image) {
		width: 100%;
		height: auto;
		aspect-ratio: auto;
		object-fit: contain;
	}
	@container (min-width: 56rem) {
		.media__inner:where(.media--layout-spread .media__inner) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		.media__title:where(.media--layout-spread .media__title) {
			grid-column: 1 / -1;
		}
		.media__content:where(.media--layout-spread .media__content) {
			order: 0;
			grid-column: 1 / span calc(12 - var(--media-spread));
			grid-row: 2;
		}
		.media__frame:where(.media--layout-spread .media__frame) {
			grid-column: calc(13 - var(--media-spread)) / -1;
			grid-row: 2;
		}
	}

	/*
	 * Back of a printed form: the section is the sheet. Its other side shows through in reverse: a title, boxes and an
	 * instruction. The words and the picture stand inside boxes of their own, each with a strip above it for the box's
	 * printed name, so no line or name ever runs under the text, whatever its size.
	 */
	.media:where(.media--layout-verso) {
		padding-block: var(--so-space-sm);
	}
	.media__inner:where(.media--layout-verso .media__inner) {
		--media-ghost: color-mix(in srgb, currentColor calc(var(--media-print) * 1%), transparent);
		--media-rule: 2px solid color-mix(in srgb, currentColor calc(var(--media-print) * 0.75%), transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		align-items: stretch;
	}
	:is(.media__title, .media__content, .media__frame, .media__box):where(.media--layout-verso *) {
		grid-area: auto;
		order: 0;
		display: block;
		width: auto;
		max-width: none;
		margin: 0;
		margin-block-start: -2px;
		padding: var(--so-space-xs) var(--so-space-sm) var(--so-space-md);
		border: var(--media-rule);
	}
	/* The printed names, reversed: each in a line of its own above what stands in the box. */
	:is(.media__title, .media__content, .media__frame, .media__box):where(.media--layout-verso *)::before,
	.media__line::before {
		content: attr(data-line);
		display: block;
		color: var(--media-ghost);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-small-size);
		line-height: 1.2;
		font-weight: var(--so-text-h3-weight);
		transform: scaleX(-1);
		/* Ink seen through paper has no sharp edge. */
		filter: blur(0.025em);
	}
	:is(.media__title, .media__content, .media__frame):where(.media--layout-verso *)::before {
		margin-block-end: var(--so-space-sm);
	}
	.media__line::before {
		padding-block: var(--so-space-sm);
		font-size: min(calc(var(--so-text-display-size) * 1.1), 6.6cqi);
		line-height: 1.1;
		letter-spacing: var(--so-text-display-tracking);
	}
	.media__boxes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.media__box {
		min-height: 4.5rem;
	}
	/* Neighbours share one line. */
	.media__box:where(:nth-child(even)) {
		margin-inline-start: -2px;
	}
	.media__box:where(:last-child:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	.media__heading:where(.media--layout-verso .media__heading) {
		max-width: none;
		/* Room for the letters' own height past their lines, in step with their size. */
		padding-block: clamp(var(--so-space-xs), 0.2em, var(--so-space-lg));
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 2.1), 12.5cqi);
		line-height: 0.96;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.media__text:where(.media--layout-verso .media__text) {
		margin: 0;
		max-width: 36em;
	}
	:where(.media--layout-verso .media__text) :global(.media__body) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.media--layout-verso .media__frame) :global(.media__image) {
		width: 100%;
		max-width: 22rem;
		aspect-ratio: 4 / 5;
	}
	@container (min-width: 44rem) {
		.media__inner:where(.media--layout-verso .media__inner) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:is(.media__line, .media__title, .media__boxes):where(.media--layout-verso *) {
			grid-column: 1 / -1;
		}
		.media__boxes {
			grid-template-columns: none;
			grid-auto-columns: minmax(0, 1fr);
			grid-auto-flow: column;
		}
		.media__box:where(:nth-child(n + 2)) {
			grid-column: auto;
			margin-inline-start: -2px;
		}
		.media__content:where(.media--layout-verso .media__content) {
			grid-column: 1 / span calc(12 - var(--media-split));
		}
		.media__content:where(.media--layout-verso.media--text-only .media__content) {
			grid-column: 1 / -1;
		}
		.media__frame:where(.media--layout-verso .media__frame) {
			grid-column: calc(13 - var(--media-split)) / -1;
			margin-inline-start: -2px;
		}
		:where(.media--layout-verso .media__frame) :global(.media__image) {
			max-width: none;
		}
	}

	:where(.media--shape-portrait .media__frame) :global(.media__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.media--shape-square .media__frame) :global(.media__image) {
		aspect-ratio: 1;
	}
	:where(.media--shape-landscape .media__frame) :global(.media__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.media--shape-original .media__frame) :global(.media__image) {
		aspect-ratio: auto;
		max-block-size: var(--so-container-reading);
		object-fit: contain;
	}
	:where(.media--whole .media__frame) :global(.media__image) {
		object-fit: contain;
	}

	/* A figure on its own keeps a reading column. A poster still meets both page edges. */
	:where(.media--alone) .media__frame {
		grid-column: 1 / -1;
		grid-row: auto;
		inline-size: 100%;
		max-inline-size: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.media--alone:is(.media--layout-poster, .media--layout-poster-end)) .media__frame {
		inline-size: auto;
		max-inline-size: none;
		margin-inline: calc(-1 * var(--media-bleed, var(--so-container-gutter)));
	}
	:where(.media--text-only:is(.media--layout-nameplate, .media--layout-spread)) .media__content {
		grid-column: 1 / -1;
	}
	:where(.media--text-only) .media__text:where(:only-child) {
		grid-column: 1 / -1;
	}
</style>
