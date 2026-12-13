<script>
	/**
	 * Alternating rows: a large picture with no frame and its words beside it, seven columns of picture and four of
	 * words with a column of air between, the words level with the foot of the picture. Rows alternate by each row's side.
	 * The picture slot is 3:2, square or 2:1 (the Shape option); below tablet the picture leads and the words follow.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'Three ways we can help',
		headingLevel = 'h2',
		lead = 'Whatever the size of the job, the same person designs it and sees it through.',
		items = [],
		so_editing,
		variant_tone = 'default',
		variant_fit = 'cover',
		variant_shape = 'default',
		so_text,
		so_eager = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};
	const slot = $derived(variant_shape === 'square' ? 1 : variant_shape === 'wide' ? 2 : 3 / 2);

	const opening = $derived(so_eager && items?.find((item) => has(item.image)));
	const pictureSizes = (item) => {
		const sizes = (item === opening ? '' : 'auto, ') + '(min-width: 768px) 60vw, 100vw';
		return variant_fit === 'contain' ? sizes : cropped(item.image, slot, sizes);
	};
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// One level below the section, as the Builder writes it in the page outline.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--fit-${variant_fit}`, `alternating--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul role="list" class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{@const pictureFirst = item.side === 'start'}
					<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, so_o?.row, so_oi?.[item.id]?.row]}>
						{#if pictureFirst && (has(item.image) || so_editing === true)}
							<div class="alternating__frame">
								<SoImage image={item.image} eager={item === opening} sizes={pictureSizes(item)} class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
							</div>
						{/if}
						<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
							{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{item.eyebrow}</p>{/if}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
							{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
							{#if has(item.linkLabel)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['alternating__link', so_o?.rowLink, so_oi?.[item.id]?.rowLink]}>{item.linkLabel}</SoLink>
							{/if}
						</div>
						{#if !pictureFirst && (has(item.image) || so_editing === true)}
							<div class="alternating__frame">
								<SoImage image={item.image} eager={item === opening} sizes={pictureSizes(item)} class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.alternating {
		container-type: inline-size;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--alternating-quiet: var(--so-color-muted);
		--alternating-line: var(--so-color-border);
		--alternating-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.alternating:where(.alternating--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		--alternating-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--alternating-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--alternating-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.alternating__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-3xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--alternating-quiet);
	}
	.alternating__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.alternating__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--alternating-quiet);
	}

	.alternating__rows {
		--alternating-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-3xl);
	}
	.alternating__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		min-width: 0;
	}
	/* Keep any enlargement inside the picture, clear of the words at its foot. */
	.alternating__frame {
		order: -1;
		min-width: 0;
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.alternating__frame) :global(.alternating__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 30%;
	}
	:where(.alternating--shape-square) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide) :global(.alternating__picture) {
		aspect-ratio: 2 / 1;
	}
	:where(.alternating--fit-contain .alternating__frame) :global(.alternating__picture) {
		object-fit: contain;
		object-position: center;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* The words sit at the foot of the picture, like a caption beside a plate. */
	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__row-eyebrow {
		color: var(--alternating-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.alternating__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.alternating__text {
		max-width: 28em;
		color: var(--alternating-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A text link keeps a 44px target and gives the room back with a negative margin, so rows keep their rhythm. */
	:where(.alternating__copy) :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(100%, 44px);
		max-width: 100%;
		margin-block: 0 calc(-1 * var(--so-space-xs));
	}

	@container (min-width: 42rem) {
		.alternating__row {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		.alternating__frame {
			order: 0;
			grid-row: 1;
		}
		.alternating__copy {
			grid-row: 1;
		}
		/* Both arrangements leave one column of air between the copy and the picture. */
		:where(.alternating__row--side-start) .alternating__frame {
			grid-column: 1 / span calc(11 - var(--alternating-split));
		}
		:where(.alternating__row--side-start) .alternating__copy {
			grid-column: calc(13 - var(--alternating-split)) / -1;
		}
		:where(.alternating__row--side-end) .alternating__copy {
			grid-column: 1 / span var(--alternating-split);
		}
		:where(.alternating__row--side-end) .alternating__frame {
			grid-column: calc(var(--alternating-split) + 2) / -1;
		}
		/* A row with no picture reads across the measure: its title, then its words where the picture would begin. */
		:where(.alternating__row:not(:has(.alternating__frame))) .alternating__copy {
			display: grid;
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			column-gap: normal;
			align-items: baseline;
		}
		:where(.alternating__row:not(:has(.alternating__frame))) .alternating__row-eyebrow {
			grid-column: 1 / -1;
		}
		:where(.alternating__row:not(:has(.alternating__frame))) .alternating__title {
			grid-column: 1 / span 5;
		}
		:where(.alternating__row:not(:has(.alternating__frame)) .alternating__copy) > :global(:where(.alternating__text, .alternating__link)) {
			grid-column: 6 / -1;
			justify-self: start;
		}
		.alternating__rows:where(:not(:has(.alternating__frame))) {
			gap: var(--so-space-xl);
		}
	}	.alternating__row:where(:not(:has(.alternating__frame))) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		padding-block-start: var(--so-space-md);
	}
	.alternating:where(:not(:has(.alternating__intro, .alternating__row))) {
		display: none;
	}
</style>
