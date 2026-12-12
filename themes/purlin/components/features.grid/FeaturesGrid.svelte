<script>
	/**
	 * Services grid, plain: an eyebrow, a heading and supporting copy, then a list of cards, each with its own picture
	 * or an icon, a title, a description and an optional link. Its layout options (two, three or four columns, or the
	 * heading beside the cards) are modifier classes for the theme to design. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What we do',
		heading = 'Plumbing for homes and small businesses',
		headingLevel = 'h2',
		lead = 'Tell us what is wrong and we will book a time to look at it.',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none; with
	 *  the heading cleared the titles take the heading's own level, so nothing is skipped either. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- With no item to show, a published page leaves the section out rather than a heading over nothing; the editor keeps it. -->
{#if has(items) || so_text}
<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['features__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if has(item.image)}
							<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{:else}
							<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
						{/if}
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's service grid: hairline-ruled cells rather than cards. Each service sits under its own rule with an amber
	 * key (or a picture), a strong name and a line of copy. Sticky split turns it into ruled rows beside a pinned
	 * heading: the key at the start edge, the name and its line, the action at the end edge.
	 */
	:where(.features--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.features--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.features--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --features-rule: color-mix(in srgb, currentColor 24%, transparent); --features-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.features { align-content: center; padding-block: var(--so-space-section); }
	.features__inner {
		display: grid;
		row-gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.features__inner { --features-split: 5; }
	.features__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.features__eyebrow {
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
	.features__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.features__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--features-quiet, var(--so-color-muted));
	}

	.features__grid { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: var(--so-space-lg); margin: 0; padding: 0; list-style: none; }
	/* Ruled rows close on a rule; a grid of cards ends with its last card, not an empty row. */
	:where(.features--layout-sticky-split) .features__grid { border-block-end: 1px solid var(--features-rule, var(--so-color-border)); }
	.features__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--features-rule, var(--so-color-border));
	}
	/* Cards in columns end on their own content: the grid's row gap parts the rows, so the last row adds no pause of its
	   own to the section's closing padding. Ruled rows keep their padding, since a rule closes them. */
	.features__grid:where(:not(.features--layout-sticky-split *)) { row-gap: var(--so-space-lg); }
	.features__card:where(:not(.features--layout-sticky-split *)) { padding-block-end: 0; }
	/* The start marker: a squared key of the highlight holding the service's icon. */
	:where(.features__card) :global(.features__icon) { box-sizing: border-box; width: 2.5rem; height: 2.5rem; padding: 0.55rem; margin-block-end: var(--so-space-sm); border-radius: var(--so-radius-sm); background: var(--so-color-accent); color: var(--so-color-on-accent, var(--so-color-text)); }
	:where(.features__card) :global(.features__image) { width: 100%; aspect-ratio: 3 / 2; margin-block-end: var(--so-space-xs); object-fit: cover; border-radius: var(--so-radius-md); }
	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.features__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--features-quiet, var(--so-color-muted));
		max-width: 34em;
	}
	:where(.features__card) :global(.features__link) { padding-block: var(--so-space-sm); padding-inline: 0; margin-block-start: auto; }

	/* On a phone an icon card is a ruled row: the icon at the start, the title and text beside it, a third shorter. */
	@media (max-width: 767.98px) {
		/* A card with a picture keeps it on top; grid placement below means nothing to its flex column. */
		.features__card:where(:not(:has(:global(.features__image)))) { display: grid; grid-template-columns: 2.5rem minmax(0, 1fr); justify-items: start; column-gap: var(--so-space-md); }
		.features__title, .features__text { grid-column: 2; }
		:where(.features__card) > :global(.features__icon) { grid-column: 1; grid-row: 1 / span 3; margin-block-start: var(--so-space-2xs); }
		:where(.features__card) > :global(.features__link) { grid-column: 2; }
	}
	@media (min-width: 768px) {
		.features__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		/* Two columns of an odd number: the last takes the row whole, its action at the end, so no place stands empty. */
		:where(.features--layout-two-columns) .features__card:where(:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) { grid-column: 1 / -1; display: grid; grid-template-columns: 2.5rem minmax(0, 1fr) auto; align-items: center; justify-items: start; column-gap: var(--so-space-md); }
		:where(.features--layout-two-columns .features__card:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) > :global(.features__icon) { grid-column: 1; grid-row: 1 / span 2; margin: 0; }
		:where(.features--layout-two-columns .features__card:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) > :is(.features__title, .features__text) { grid-column: 2; }
		:where(.features--layout-two-columns .features__card:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) > :global(.features__link) { grid-column: 3; grid-row: 1 / span 2; margin: 0; }
		/* One card is one ruled row on a reading measure, not a narrow column beside empty ones. */
		.features__grid:where(:has(> .features__card:only-child)) { grid-template-columns: minmax(0, 40rem); }
	}
	/* On a tablet the other layouts are two columns, so an odd last card takes its row whole there too: the icon beside the words. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.features--layout-default, .features--layout-four-columns, .features--layout-sticky-split) .features__card:where(:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) { grid-column: 1 / -1; display: grid; grid-template-columns: 2.5rem minmax(0, 1fr) auto; align-items: center; justify-items: start; column-gap: var(--so-space-md); }
		:where(:is(.features--layout-default, .features--layout-four-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) > :global(.features__icon) { grid-column: 1; grid-row: 1 / span 2; margin: 0; }
		:where(:is(.features--layout-default, .features--layout-four-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) > :is(.features__title, .features__text) { grid-column: 2; }
		:where(:is(.features--layout-default, .features--layout-four-columns, .features--layout-sticky-split) .features__card:last-child:nth-child(odd):not(:only-child):not(:has(:global(.features__image)))) > :global(.features__link) { grid-column: 3; grid-row: 1 / span 2; margin: 0; }
	}
	/* The sticky split from a laptop's width, as the theme's other heading-beside-list sections: on a tablet the intro
	   would be squeezed beside the rows, so the rows stack under it there. */
	@media (min-width: 1024px) {
		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: 12;
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line: calc(var(--features-span) + 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro { grid-row: 1; grid-column: 1 / var(--features-line); max-width: none; position: sticky; inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg)); }
		:where(.features--layout-sticky-split) .features__grid { grid-row: 1; grid-column: var(--features-line) / -1; grid-template-columns: minmax(0, 1fr); }
		/* With the introduction cleared there is no rail to keep: the rows start at the start edge, at a reading width. */
		:where(.features--layout-sticky-split .features__inner:not(:has(> .features__intro))) > .features__grid { grid-column: 1 / span round(var(--features-columns) * 8 / 12, 1); }
		:where(.features--layout-sticky-split) .features__card {
			padding-block: var(--so-space-md);
			display: grid;
			grid-template-columns: 2.5rem minmax(0, 1fr) auto;
			align-items: center;
			justify-items: start;
			column-gap: var(--so-space-md);
			row-gap: var(--so-space-2xs);
		}
		:where(.features--layout-sticky-split) .features__title,
		:where(.features--layout-sticky-split) .features__text { grid-column: 2; }
		:where(.features--layout-sticky-split .features__card) > :global(.features__icon) { grid-column: 1; grid-row: 1 / span 2; margin-block-end: 0; }
		:where(.features--layout-sticky-split .features__card) > :global(:is(.features__image, picture)) { grid-column: 1 / -1; max-width: 28rem; }
		:where(.features--layout-sticky-split .features__card) > :global(.features__link) { grid-column: 3; grid-row: 1 / span 2; margin-block-start: 0; }
		/* A picture takes the row's start, so its action falls under its words. */
		:where(.features--layout-sticky-split .features__card:has(.features__image)) > :global(.features__link) { grid-column: 2; grid-row: auto; }
	}
	@media (min-width: 1024px) {
		:where(.features--layout-default) .features__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		:where(.features--layout-four-columns) .features__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
		/* Two cards share the row as halves rather than leaving an empty third (or two empty quarters). */
		:where(.features--layout-default, .features--layout-four-columns) .features__grid:where(:has(> .features__card:nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.features--layout-default, .features--layout-four-columns) .features__grid:where(:has(> .features__card:only-child)) { grid-template-columns: minmax(0, 40rem); }
		:where(.features--layout-sticky-split) .features__inner { --features-columns: max(2, var(--so-grid-columns)); }
	}
	@media (forced-colors: active) { .features__eyebrow::before { background: Highlight; } }
</style>
