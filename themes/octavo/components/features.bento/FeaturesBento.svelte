<script>
	/**
	 * A ruled magazine grid. Move a piece to the top to lead with it, including its
	 * picture and individual type settings. Each row meets both edges of the grid.
	 * The lead picture goes below its text. Smaller pictures meet the rule above.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'A small magazine, made slowly',
		headingLevel = 'h2',
		lead = 'Four issues a year, each planned for about ten weeks and written by people who went to the place they describe.',
		imageShape = 'landscape',
		showWholeImage = false,
		items,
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

	const linked = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const written = (item) => has(item.title) || has(item.description) || linked(item);
	const visible = (item) => written(item) || has(item.image);
	const cells = $derived(Array.isArray(items) ? items.filter(visible) : []);
	const large = $derived(variant_layout !== 'equal' && cells.length > 0);

	// The lead shares its side with one or two small notes. Choose the depth
	// that leaves a complete row, favouring a deeper frame with a picture.
	const deep = $derived(large && cells.length >= 3 &&
		(cells.length % 3 === 0 || (cells.length % 3 === 2 && has(cells[0].image))));
	const remaining = $derived(cells.length - (large ? deep ? 3 : 2 : 0));
	// When one note would be left alone, split the final four into pairs.
	const paired = $derived(remaining < 2 ? 0 : remaining % 3 === 1 ? 4 : remaining % 3);

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || cells.length || so_editing}
	<section
		class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, `bento--shape-${imageShape}`, showWholeImage && 'bento--whole', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['bento__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['bento__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if cells.length}
				<ul class={['bento__grid', so_o?.grid]} role="list">
					{#each items as item (item.id)}
						{#if visible(item)}
							{@const index = cells.indexOf(item)}
							{@const featured = large && index === 0}
							<li class={[
								'bento__card', featured && 'bento__featured', featured && deep && 'bento__deep',
								index >= cells.length - paired && 'bento__pair',
								so_o?.card, so_oi?.[item.id]?.card
							]}>
								{#if written(item)}
									<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
										{#if has(item.title)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
										{/if}
										{#if has(item.description)}
											<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
										{/if}
										{#if linked(item)}
											<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkLabel}</SoLink>
										{/if}
									</div>
								{/if}
								{#if has(item.image)}
									<div class="bento__frame">
										<SoImage image={item.image} eager={so_eager && !index} sizes={featured ? '(min-width: 64rem) 66vw, 100vw' : '(min-width: 48rem) 50vw, 100vw'} class={['bento__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--bento-rule: var(--so-color-border);
		--bento-muted: var(--so-color-muted);
		--bento-kicker: var(--so-color-brand);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--bento-rule: var(--so-color-border);
		--bento-muted: var(--so-color-muted);
		--bento-kicker: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-rule: color-mix(in srgb, currentColor 30%, transparent);
		--bento-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--bento-kicker: var(--so-color-accent);
	}

	.bento {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.bento__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.bento__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--bento-kicker);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.bento__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/* The matrix: every cell draws its start and top rule, the grid closes the end and foot, so each rule is drawn once. */
	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-auto-flow: row dense;
		list-style: none;
		padding: 0;
		margin: 0;
		border-block-end: 1px solid var(--bento-rule);
		border-inline-end: 1px solid var(--bento-rule);
	}
	.bento__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-block-start: 1px solid var(--bento-rule);
		border-inline-start: 1px solid var(--bento-rule);
	}
	.bento__body {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: flex-start;
		row-gap: var(--so-space-xs);
		padding: var(--so-space-lg);
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.bento__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 30em;
	}
	/* The large cell speaks one size up. */
	:where(.bento__featured) .bento__title {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.bento__featured) .bento__text {
		max-width: 28em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.bento__body) :global(.bento__link) {
		margin-block-start: auto;
	}
	/* A text link keeps a 44px target. */
	:where(.bento__body) :global(.bento__link:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		max-inline-size: 100%;
	}

	/* A separate frame keeps a scaled picture off the neighbouring text and rules. */
	.bento__frame {
		min-inline-size: 0;
		overflow: hidden;
	}
	:where(.bento__card:not(.bento__featured)) .bento__frame {
		order: -1;
	}
	:where(.bento__frame) :global(.bento__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.bento--whole .bento__frame) :global(.bento__image) {
		object-fit: contain;
	}
	:where(.bento--shape-portrait .bento__card:not(.bento__featured)) :global(.bento__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.bento--shape-square .bento__card:not(.bento__featured)) :global(.bento__image) {
		aspect-ratio: 1;
	}
	:where(.bento--shape-wide .bento__card:not(.bento__featured)) :global(.bento__image) {
		aspect-ratio: 16 / 9;
	}

	@container (min-width: 48rem) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
	}
	@container (48rem <= width < 64rem) {
		/* Give a single note left at the foot the full measure. */
		:where(.bento__grid:has(.bento__featured)) .bento__card:where(:last-child:nth-child(even)),
		:where(.bento--layout-equal) .bento__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
			flex-direction: row;
			align-items: center;
		}
		:where(.bento__grid:has(.bento__featured) .bento__card:last-child:nth-child(even)) .bento__frame:where(:not(:only-child)),
		:where(.bento--layout-equal .bento__card:last-child:nth-child(odd)) .bento__frame:where(:not(:only-child)) {
			flex: 0 0 42%;
		}
	}
	@container (min-width: 64rem) {
		/* Six tracks give the small cells either a third or half of the row. */
		.bento__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.bento__card {
			grid-column: span 2;
		}
		.bento__pair {
			grid-column: span 3;
		}
		.bento__featured {
			grid-column: 1 / span 4;
			grid-row: 1;
		}
		.bento__deep {
			grid-row: 1 / span 2;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: 3 / span 4;
		}
		.bento__card:where(:only-child) {
			grid-column: 1 / -1;
		}
		.bento__featured:where(:only-child:has(.bento__body)) {
			flex-direction: row;
		}
		:where(.bento__featured) .bento__body {
			justify-content: center;
		}
		:where(.bento__featured .bento__body) :global(.bento__link) {
			margin-block-start: 0;
		}
		:where(.bento__featured:has(.bento__frame)) .bento__body {
			flex: none;
		}
		:where(.bento__featured:only-child:has(.bento__frame)) .bento__body {
			flex: 0 0 45%;
		}
		:where(.bento__featured) .bento__frame {
			position: relative;
			flex: 1 1 auto;
			min-block-size: 20rem;
		}
		:where(.bento__featured:only-child) .bento__frame:where(:only-child) {
			aspect-ratio: 16 / 9;
		}
		:where(.bento__featured) :global(.bento__image) {
			position: absolute;
			inset: 0;
			block-size: 100%;
			aspect-ratio: auto;
		}
	}
</style>
