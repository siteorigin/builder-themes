<script>
	/**
	 * Ruled notes: short notes in ruled columns, each numbered.
	 *
	 * The strong move: every note hangs from its own strong rule with a small tabular number above its sans title and
	 * serif text, so the section reads like a contents list rather than a row of cards. A note with an icon shows the
	 * icon in place of its number; a note with a picture shows it first, at 3:2. Three columns by default, two or four on
	 * request; "Heading pinned beside notes" keeps the section's heading in view beside two columns of notes.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Inside the magazine',
		heading = 'What is in every issue',
		headingLevel = 'h2',
		lead = 'A small magazine keeps to a small shape. Every issue has the same six parts, in the same order.',
		items,
		markers = 'numbers',
		imageShape = 'landscape',
		showWholeImage = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each note's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const linked = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const written = (item) => has(item.title) || has(item.description) || linked(item);
	const visible = (item) => written(item) || has(item.image);
	const shown = $derived(Array.isArray(items) ? items.filter(visible) : []);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || shown.length || so_editing}
	<section
		class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, `features--shape-${imageShape}`, markers === 'none' && 'features--plain', showWholeImage && 'features--whole', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['features__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['features__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['features__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if shown.length}
				<ul role="list" class={['features__grid', so_o?.grid]}>
					{#each items as item (item.id)}
						{#if visible(item)}
							{@const icon = markers === 'auto' && has(item.icon) && !has(item.image)}
							<li class={['features__card', icon && 'features__card--icon', so_o?.card, so_oi?.[item.id]?.card]}>
								{#if has(item.image)}
									<div class="features__frame">
										<SoImage image={item.image} eager={so_eager && shown[0] === item} sizes={shown.length === 1 ? '100vw' : '(min-width: 48rem) 50vw, 100vw'} class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									</div>
								{:else if icon}
									<span class={['features__icon', so_o?.cardIcon, so_oi?.[item.id]?.cardIcon]}>
										<SoIcon name={item.icon} />
									</span>
								{/if}
								{#if has(item.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
								{#if linked(item)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkLabel}</SoLink>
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
	:where(.features--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--features-rule: var(--so-color-border);
		--features-muted: var(--so-color-muted);
		--features-kicker: var(--so-color-brand);
	}
	:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--features-rule: var(--so-color-border);
		--features-muted: var(--so-color-muted);
		--features-kicker: var(--so-color-brand);
	}
	:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--features-rule: color-mix(in srgb, currentColor 30%, transparent);
		--features-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--features-kicker: var(--so-color-accent);
	}

	.features {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.features__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.features__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--features-kicker);
	}
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.features__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * The Container's split, in the pinned-heading layout: how many of twelve columns the heading takes beside the
	 * notes, from desktop up on the site grid; the notes take the rest in two columns.
	 */
	.features__inner {
		--features-split: 5;
	}
	.features__grid {
		counter-reset: features;
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-xl);
	}
	/* Each note hangs from a strong rule; its number is a counter, so a reorder renumbers it. */
	.features__card {
		counter-increment: features;
		display: grid;
		justify-items: start;
		align-content: start;
		row-gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.features__title::before {
		content: counter(features, decimal-leading-zero);
		display: block;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
		color: var(--features-muted);
	}
	:where(.features__card--icon, .features--plain) .features__title::before {
		content: none;
	}
	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.features__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 30em;
	}
	.features__frame {
		inline-size: 100%;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
		margin-block-end: var(--so-space-xs);
	}
	:where(.features__card) :global(.features__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.features__icon {
		width: 1.5rem;
		height: 1.5rem;
		margin-block-end: var(--so-space-xs);
		color: var(--features-kicker);
	}
	/* A text link keeps a 44px target. */
	:where(.features__card) :global(.features__link:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		max-inline-size: 100%;
	}

	@container (min-width: 48rem) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 64rem) {
		:where(.features--layout-default) .features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split) .features__inner:where(:has(.features__intro + .features__grid)) {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line: calc(var(--features-span) + 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.features--layout-sticky-split) .features__intro:where(:not(:only-child)) {
			grid-column: 1 / var(--features-line);
			max-width: none;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			align-self: start;
		}
		:where(.features--layout-sticky-split) .features__grid:where(:not(:only-child)) {
			grid-column: var(--features-line) / -1;
		}
	}

	:where(.features--shape-portrait) :global(.features__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.features--shape-square) :global(.features__image) {
		aspect-ratio: 1;
	}
	:where(.features--shape-wide) :global(.features__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.features--shape-original) :global(.features__image) {
		aspect-ratio: auto;
	}
	:where(.features--whole) :global(.features__image) {
		object-fit: contain;
	}
	@container (min-width: 48rem) {
		.features__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
		.features__frame:where(:only-child),
		:where(.features__card:only-child) .features__frame {
			max-inline-size: 38rem;
		}
	}
	@container (min-width: 64rem) {
		/* Short lists use all the available tracks without losing a reading measure. */
		.features__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	:where(.features__icon) :global(svg) {
		width: 100%;
		height: 100%;
	}
</style>
