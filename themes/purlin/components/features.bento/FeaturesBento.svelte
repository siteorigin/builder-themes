<script>
	/** One lead job on the brand ground and smaller, ruled cards alongside it. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Services',
		heading = 'From a blocked sink to a new bathroom',
		headingLevel = 'h2',
		lead = 'We handle repairs, replacements and the plumbing for a refit.',
		featuredTitle = 'Bathroom renovations',
		featuredDescription = 'Plan, strip out, plumb and finish with one tradesperson responsible from the first visit to the last.',
		featuredImage = { src: null, alt: '' },
		featuredLinkLabel = '',
		featuredLink = null,
		wholePictures = false,
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const linked = (item) => has(item?.linkLabel) && (so_editing || has(item.link?.href));
	const written = (item) => has(item?.title) || has(item?.description) || linked(item);
	const populated = (item) => written(item) || has(item?.image?.src);
	const hasLeadLink = $derived(has(featuredLinkLabel) && (so_editing || has(featuredLink?.href)));
	const hasLeadText = $derived(has(featuredTitle) || has(featuredDescription) || hasLeadLink);
	const hasLeadCard = $derived(hasLeadText || has(featuredImage?.src));
	const hasItems = $derived(items?.some(populated) || so_editing);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasItems || hasLeadCard}
<section
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, wholePictures && 'bento--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="bento__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ul class={['bento__grid', so_o?.grid]}>
			{#if hasLeadCard || so_editing}
				<li class={['bento__featured', so_o?.featured]}>
					{#if hasLeadText}
						<div class={['bento__body', so_o?.featuredBody]}>
							{#if has(featuredTitle)}<svelte:element this={itemHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>{/if}
							{#if has(featuredDescription)}<p data-so-text={so_text?.('featuredDescription')} class={['bento__text', so_o?.featuredText]}>{@render prose(featuredDescription)}</p>{/if}
							{#if hasLeadLink}
								<SoLink data-so-text={so_text?.('featuredLinkLabel')} link={featuredLink} appearance="text" class="bento__link">{featuredLinkLabel}</SoLink>
							{/if}
						</div>
					{/if}
					<!-- With no picture the featured panel is its copy alone on the brand ground; the editor keeps the empty slot to fill. -->
					{#if featuredImage?.src || so_editing}
						<div class={['bento__frame', styled(so_o?.featuredFrame) && 'bento__frame--sized', so_o?.featuredFrame]}>
							<SoImage image={featuredImage} eager={so_eager} sizes="100vw" class={['bento__featured-image', so_o?.featuredImage]} />
						</div>
					{/if}
				</li>
			{/if}
			{#each items as item (item.id)}
				{#if populated(item) || so_editing}
					<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if written(item)}
							<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
								{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
								{#if linked(item)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(item.image?.src)}
							<div class="bento__card-frame">
								<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							</div>
						{/if}
					</li>
				{/if}
			{/each}
		</ul>
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's bento: a squared mosaic of hairline panels. The featured panel leads on the brand ground (two columns and
	 * two rows on desktop, its picture below its copy); the others are white panels with their own picture at the foot.
	 */
	:where(.bento--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.bento--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.bento--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --bento-rule: color-mix(in srgb, currentColor 24%, transparent); --bento-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.bento { align-content: center; padding-block: var(--so-space-section); overflow-wrap: anywhere; container: services / inline-size; }
	.bento__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.bento__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.bento__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.bento__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* Opening a page, at the size of a page's title. */
	.bento__heading:where(h1) { font-family: var(--so-text-h1-family); font-size: var(--so-text-h1-size); font-weight: var(--so-text-h1-weight); line-height: var(--so-text-h1-line-height); letter-spacing: var(--so-text-h1-tracking); text-transform: var(--so-text-h1-transform, none); }
	.bento__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--bento-quiet, var(--so-color-muted));
	}

	.bento__grid { display: grid; grid-auto-flow: dense; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-md); margin: 0; padding: 0; list-style: none; }
	.bento__featured, .bento__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border: 1px solid var(--bento-rule, var(--so-color-border));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
	}
	:where(.bento--tone-inverse) :is(.bento__card) { background: color-mix(in srgb, currentColor 7%, transparent); }
	.bento__featured {
		border-color: var(--so-color-brand);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--bento-quiet: color-mix(in srgb, currentColor 84%, transparent);
	}
	.bento__body { display: grid; min-width: 0; grid-template-columns: minmax(0, 1fr); align-content: start; justify-items: start; gap: var(--so-space-xs); flex: 1 1 auto; padding: var(--so-space-lg); }
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	:where(.bento__featured) .bento__title { font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); }
	.bento__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--bento-quiet, var(--so-color-muted));
		max-width: 34em;
	}
	:where(.bento__body) :global(.bento__link) { padding-block: var(--so-space-sm); padding-inline: 0; margin-block-start: var(--so-space-xs); }
	:where(.bento__card) :global(.bento__card-image) { display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-block-start: 1px solid var(--bento-rule, var(--so-color-border)); }
	.bento__card-frame { overflow: hidden; flex: none; min-width: 0; }
	/* The featured picture fills what the panel leaves it, unless it is given a shape of its own. */
	.bento__frame { display: grid; grid-template-rows: minmax(0, 1fr); flex: 1 1 auto; width: 100%; min-height: 14rem; aspect-ratio: 16 / 9; overflow: hidden; }
	.bento__frame:where(.bento__frame--sized) { flex: none; min-height: 0; margin-block-start: auto; }
	:where(.bento__frame) :global(:is(picture, .bento__featured-image)) { display: block; min-height: 0; width: 100%; height: 100%; object-fit: cover; }

	@container services (min-width: 768px) {
		.bento__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.bento__featured { grid-column: 1 / -1; }
	}
	@container services (min-width: 768px) and (max-width: 1023.98px) {
		:where(.bento__grid:has(> .bento__featured)) .bento__card:where(:last-child:nth-child(even)),
		:where(.bento__grid:not(:has(> .bento__featured))) .bento__card:where(:last-child:nth-child(odd)) { grid-column: 1 / -1; }
	}
	@container services (min-width: 1024px) {
		.bento__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.bento__featured { grid-column: 1 / span 2; }
		:where(.bento--layout-featured-end) .bento__featured { grid-column: 2 / span 2; }
		/* The featured panel takes two rows only when two cards stand beside it and it has a picture to fill them. */
		:where(.bento__grid:has(> :nth-child(3))) .bento__featured:where(:has(:global(.bento__featured-image))) { grid-row: 1 / span 2; }
		/* A last row that would be short of a card is closed by its last card taking the rest of the row: after a
		   two-row featured panel the rows of three start at the fourth item, after a one-row panel at the third. */
		:where(.bento__grid:has(> :nth-child(3) ~ *):has(:global(.bento__featured-image))) .bento__card:where(:last-child:nth-child(3n + 4)) { grid-column: 1 / -1; }
		:where(.bento__grid:has(> :nth-child(3) ~ *):has(:global(.bento__featured-image))) .bento__card:where(:last-child:nth-child(3n + 5)) { grid-column: span 2; }
		:where(.bento__grid:has(> .bento__featured):not(:has(:global(.bento__featured-image)))) .bento__card:where(:last-child:nth-child(3n + 3)) { grid-column: 1 / -1; }
		:where(.bento__grid:has(> .bento__featured):not(:has(:global(.bento__featured-image)))) .bento__card:where(:last-child:nth-child(3n + 4)) { grid-column: span 2; }
		.bento__featured:where(:only-child) { grid-column: 1 / -1; }
		:where(.bento__grid:not(:has(> .bento__featured))) .bento__card:where(:last-child:nth-child(3n + 1)) { grid-column: 1 / -1; }
		:where(.bento__grid:not(:has(> .bento__featured))) .bento__card:where(:last-child:nth-child(3n + 2)) { grid-column: span 2; }
		/* The picture keeps its own shape at the least, and takes whatever more the row gives it. */
		.bento__frame:where(:not(.bento__frame--sized)) { aspect-ratio: auto; }
		:where(.bento__frame:not(.bento__frame--sized)) :global(:is(picture, .bento__featured-image)) { min-height: 14rem; max-height: 100%; }
		/* The picture takes whatever height the copy leaves, so no empty ground stands between them. */
		.bento__body:where(.bento__featured:has(:global(.bento__featured-image)) > *) { flex: none; }
	}
	/* A closing card can span two or three columns. Give the picture the end half once both halves fit. */
	.bento__card:where(:last-child:has(.bento__card-frame)) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		grid-template-rows: 1fr;
		container: last-card / inline-size;
	}
	@container last-card (min-width: 40rem) {
		.bento__card-frame { display: grid; }
		:where(.bento__card-frame) :global(.bento__card-image) { height: 100%; border-block-start: 0; border-inline-start: 1px solid var(--bento-rule, var(--so-color-border)); }
	}
	:where(.bento--whole) :is(.bento__frame, .bento__card-frame) { background: var(--so-color-background); }
	:where(.bento--whole) :global(:is(.bento__card-image, .bento__featured-image)) { object-fit: contain; }
	@media (forced-colors: active) { .bento__eyebrow::before { background: Highlight; } .bento__featured { border-color: CanvasText; } }
</style>
