<script>
	/**
	 * Signature dishes, products or event types: open columns on dotted vertical rules, no cards. Each entry has an
	 * optional 4:3 picture on a paper mat (without one it is a numbered typographic entry with a quiet icon), a
	 * display-face title, a short description and an optional link. The heading sits in a masthead: two rules above.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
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

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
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
					<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if has(item.image)}
							<div class="features__figure">
								<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							</div>
						{:else}
							<div class="features__mark" aria-hidden="true">
								<span class="features__number"></span>
								<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
							</div>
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

<style>
	/* Each tone paints its ground; hairlines are mixed from the text colour so they read on every one. */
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
	}
	.features {
		padding-block: var(--so-space-section);
	}
	.features__inner {
		--features-split: 5;
		--features-rule: color-mix(in srgb, currentColor 40%, transparent);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The masthead: two rules over the heading, then the heading and its note. */
	.features__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.features__intro::before {
		content: '';
		display: block;
		block-size: 5px;
		margin-block-end: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	.features__eyebrow {
		margin: 0;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.features__heading {
		max-inline-size: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.features__lead {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	:where(.features--tone-default, .features--tone-muted) .features__lead {
		color: var(--so-color-muted);
	}
	@media (min-width: 1024px) {
		:where(.features:not(.features--layout-sticky-split) .features__intro:has(.features__lead)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.features:not(.features--layout-sticky-split)) .features__intro::before {
			grid-column: 1 / -1;
		}
		:where(.features:not(.features--layout-sticky-split)) .features__lead {
			grid-column: 2;
			grid-row: 2 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}

	/* The entries: open columns, a dotted rule above each and a dotted vertical rule in every gap. */
	.features__grid {
		--features-gap: var(--so-space-xl);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--features-gap);
		counter-reset: dish;
		/* The first column's rule falls outside the list and is clipped; a little room is kept for focus rings. */
		overflow-x: clip;
		overflow-clip-margin: 6px;
	}
	@media (min-width: 640px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.features__grid {
			--features-gap: var(--so-space-2xl);
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			--features-gap: var(--so-space-xl);
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split) .features__grid {
			--features-gap: var(--so-space-xl);
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.features__card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dotted var(--features-rule);
		counter-increment: dish;
	}
	.features__card::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(var(--features-gap) / -2);
		border-inline-start: 1px dotted var(--features-rule);
		pointer-events: none;
	}
	@media (max-width: 639.98px) {
		.features__card::before {
			display: none;
		}
	}

	/* Without a picture: a numeral and a quiet icon on one line. */
	.features__mark {
		display: flex;
		align-items: center;
		justify-content: space-between;
		inline-size: 100%;
		margin-block-end: var(--so-space-md);
		color: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.features--tone-inverse) .features__mark {
		color: var(--so-color-accent);
	}
	.features__number {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.features__number::before {
		content: counter(dish, decimal-leading-zero);
		content: counter(dish, decimal-leading-zero) / '';
	}
	.features__icon {
		inline-size: 1.5rem;
		block-size: 1.5rem;
		opacity: 0.8;
	}

	/* With one: 4:3 on a paper mat. */
	.features__figure {
		inline-size: 100%;
		margin-block-end: var(--so-space-md);
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.features--tone-inverse) .features__figure {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.features__figure) :global(.features__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.features__text {
		max-inline-size: 30em;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	:where(.features--tone-default, .features--tone-muted) .features__text {
		color: var(--so-color-muted);
	}
	:where(.features__card) > :global(.features__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		padding-inline: 0;
	}

	/* Heading pinned beside the entries: the Container's split, on the site grid from desktop up. */
	@media (min-width: 1024px) {
		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line: calc(var(--features-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split .features__inner) > .features__intro {
			grid-column: 1 / var(--features-line);
			margin-block-end: 0;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.features--layout-sticky-split .features__inner) > .features__grid {
			grid-column: var(--features-line) / -1;
		}
	}
</style>
