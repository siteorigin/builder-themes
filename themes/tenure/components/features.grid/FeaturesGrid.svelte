<script>
	/**
	 * Services as a ruled list: an ink rule at its head, hairlines between the rows, each row a serif title, one
	 * sentence and an "Advised by" line naming the people who advise on it, linked to the row's own page for them or,
	 * failing that, the section's (the People page). No icons in boxes: with Show marks on, each
	 * row's icon sits small beside the title as a mark, and a picture of a photograph's shape sits above it.
	 *
	 * A row with a link is one target: its arrow link (or, with no label, its title) stretches over the row, and the
	 * title turns to the brand colour under the pointer. The layouts set how many columns the rows run in; the pinned
	 * layout sets the heading in a rail beside a single column of rows.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What we advise on',
		heading = 'Six areas of advice, each with a name beside it',
		headingLevel = 'h2',
		lead = 'Most families come to us with one question and find the others follow. Each area is led by the people named under it, and you will meet them in person.',
		advisedByLabel = 'Advised by',
		advisersLink = { type: 'none', target: '' },
		showIcons = false,
		items,
		variant_tone = 'default',
		variant_layout = 'two-columns',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Where a row's Advised by names go: the row's own link, else the section's (the People page), else nowhere. */
	const advisersTo = (item) => (item?.advisersLink?.href ? item.advisersLink : advisersLink?.href ? advisersLink : null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each title sits one level below the section's heading (Heading 6 at most), or takes its level when the section
	   shows none, so the outline skips none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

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
					<li class={['features__card', (has(item.linkLabel) || has(item.link)) && 'features__card--linked', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if has(item.image)}
							<SoImage image={item.image} sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{/if}
						<svelte:element this={itemHeading} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>
							{#if showIcons && has(item.icon)}<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />{/if}
							{#if !has(item.linkLabel) && has(item.link)}
								<SoLink data-so-text={so_text?.('items.title', item.id)} link={item.link} appearance="plain" class="features__title-link">{item.title}</SoLink>
							{:else}
								<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
							{/if}
						</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.advisers)}
							<p class="features__advisers">
								{#if has(advisedByLabel)}<span data-so-text={so_text?.('advisedByLabel')} class="features__advisers-label">{advisedByLabel}</span>{/if}
								{#if advisersTo(item)}
									<SoLink data-so-text={so_text?.('items.advisers', item.id)} link={advisersTo(item)} appearance="plain" class="features__advisers-names features__advisers-link">{item.advisers}</SoLink>
								{:else}
									<span data-so-text={so_text?.('items.advisers', item.id)} class="features__advisers-names">{item.advisers}</span>
								{/if}
							</p>
						{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.features {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.features) {
		--features-rule: var(--so-color-border);
		--features-mark: var(--so-color-brand);
	}
	:where(.features--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--features-rule: color-mix(in srgb, currentColor 18%, transparent);
		--features-mark: var(--so-color-accent);
	}

	.features__inner {
		--features-split: 5;
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.features__intro {
		max-width: 44rem;
	}
	.features__eyebrow {
		color: var(--features-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.features__eyebrow) + .features__heading {
		margin-block-start: var(--so-space-xs);
	}
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.features__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The list: an ink rule at its head, then rows hung on hairlines, in as many columns as the layout asks for. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-content: start;
		border-block-start: 1px solid currentColor;
	}
	.features__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--features-rule);
	}
	:where(.features__card) :global(.features__image) {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		height: auto;
		margin-block-end: var(--so-space-md);
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.features__title {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* A small mark beside the title, level with its first line, never sat in a box. */
	:where(.features__title) :global(.features__icon) {
		align-self: flex-start;
		width: 1em;
		height: 1lh;
		color: var(--features-mark);
	}
	.features__text {
		max-width: 30em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.features__advisers {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.features__advisers-label {
		color: var(--features-mark);
	}
	:where(.features__advisers) :global(.features__advisers-names) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* Linked names are their own target, above the row's: underlined at rest, so a visitor sees they lead to the person. */
	:where(.features__advisers) :global(.features__advisers-link) {
		position: relative;
		z-index: 1;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 0.2em;
	}
	:where(.features__card) :global(.features__link) {
		margin-block-start: var(--so-space-md);
	}

	/* A linked row is one target: its link covers the row, and the title answers the pointer. */
	:where(.features__card) :global(:is(.features__link, .features__title-link)::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.features__title) :global(.features__title-link) {
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.features__card--linked:hover) .features__title {
			color: var(--features-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.18em;
		}
	}

	@media (min-width: 768px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The pinned layout: the heading in a rail that stays in view beside a single column of rows. */
		:where(.features--layout-sticky-split) .features__inner {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.features--layout-sticky-split) .features__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-xl));
			align-self: start;
			grid-column: 1 / calc(var(--features-split) + 1);
			min-width: 0;
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: calc(var(--features-split) + 1) / -1;
			min-width: 0;
		}
	}
	@media (min-width: 1024px) {
		:where(.features--layout-default) .features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
