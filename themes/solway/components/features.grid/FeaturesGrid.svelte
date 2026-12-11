<script>
	/**
	 * The service guide. A heading, then a panel for each service: a picture (3:2, when it has one), the service's name
	 * and what it is, then the practical details every visitor wants before they ask: who it suits, how long it takes and
	 * in what format, and a link to read more. Each detail leaves cleanly when it is empty, so a service with only a
	 * name and a sentence is still a complete panel. The List layout drops the panels for hairline rows, for a long menu
	 * of services.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How we can help',
		headingLevel = 'h2',
		lead = 'Each service is a conversation first. Here is what we offer, who it suits and what a session involves.',
		suitsLabel = 'Who it suits',
		items,
		showIcons = false,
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

	/** Each service's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const panels = $derived(variant_layout !== 'list');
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
					<li class={['features__card', panels && 'so-surface', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if panels && has(item.image)}
							<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{:else if showIcons && panels && has(item.icon)}
							<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
						{/if}
						<div class="features__body">
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						</div>
						{#if has(item.suits) || has(item.duration) || has(item.format) || has(item.linkLabel)}
							<div class={['features__details', so_o?.cardDetails]}>
								{#if has(item.suits)}
									<p class="features__suits"><span class="features__suits-label">{suitsLabel}</span> <span data-so-text={so_text?.('items.suits', item.id)}>{@render prose(item.suits)}</span></p>
								{/if}
								{#if has(item.duration) || has(item.format)}
									<ul class="features__facts">
										{#if has(item.duration)}<li class="features__fact"><SoIcon name="clock" class="features__fact-icon" /><span data-so-text={so_text?.('items.duration', item.id)}>{@render prose(item.duration)}</span></li>{/if}
										{#if has(item.format)}<li class="features__fact"><SoIcon name="layers" class="features__fact-icon" /><span data-so-text={so_text?.('items.format', item.id)}>{@render prose(item.format)}</span></li>{/if}
									</ul>
								{/if}
								{#if has(item.linkLabel)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.features {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.features:where(.features--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.features__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.features__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__eyebrow {
		color: var(--so-color-accent);
	}
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Container's split, in the sticky-split layout: how many of twelve columns the heading takes beside the panels
	   (tablet up, on the site's grid). The heading stays in view while the panels pass. */
	.features__inner {
		--features-split: 5;
	}
	@media (min-width: 768px) {
		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro {
			grid-column: 1 / span var(--features-span);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: calc(var(--features-span) + 1) / -1;
		}
	}

	/* The panels: one column on a phone, two on a tablet, three on a desktop. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}
	@media (min-width: 768px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* A panel: a framed surface on a tint or the page, hairline rather than shadow. The picture runs to its edges; the
	   body and the details beneath it are one column, the details settling to the foot so a row of panels shares a
	   baseline whatever its copy. */
	.features__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.features__card) :global(.features__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-start-start-radius: calc(var(--so-radius-md) - 1px);
		border-start-end-radius: calc(var(--so-radius-md) - 1px);
	}
	:where(.features__card) :global(.features__icon) {
		margin: var(--so-space-lg) var(--so-space-lg) calc(var(--so-space-md) * -1);
		font-size: 1.5em;
		color: var(--so-color-brand);
	}
	.features__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
	}
	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.features__text {
		max-width: 30em;
		color: var(--so-color-muted);
	}
	/* The practical details close the panel under a hairline, so a row of panels shares one line for them. */
	.features__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		margin: auto var(--so-space-lg) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
	}
	/* Who it suits, the same everywhere Solway lists services: a small label in the brand colour over the words at
	   reading size, as weighty as the description above it, since it is what tells one service from the next. */
	.features__suits-label {
		display: block;
		color: var(--so-color-brand);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.features--tone-inverse) .features__suits-label {
		color: var(--so-color-accent);
	}
	.features__facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.features__fact {
		display: inline-flex;
		align-items: baseline;
		gap: var(--so-space-xs);
	}
	:where(.features__fact) :global(.features__fact-icon) {
		flex: none;
		align-self: center;
		font-size: 1.1em;
		color: var(--so-color-brand);
	}
	/* A fingertip tall, the arrow still on the label's line. */
	:where(.features__details) :global(.features__link) {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		min-height: 2.75rem;
		margin-block: calc(var(--so-space-xs) * -1) calc(var(--so-space-md) * -1);
	}

	/* The List layout: no panels. Hairline rows, the name and what it is at the start, the details at the end. */
	:where(.features--layout-list) .features__grid {
		display: block;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.features--layout-list) .features__card {
		display: grid;
		gap: var(--so-space-md) var(--so-space-lg);
		padding-block: var(--so-space-lg);
		background: none;
		border: 0;
		border-radius: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.features--layout-list) .features__body {
		padding: 0;
	}
	:where(.features--layout-list) .features__details {
		margin: 0;
		padding: 0;
		border: 0;
	}
	@media (min-width: 768px) {
		:where(.features--layout-list) .features__card {
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
		}
	}
	:where(.features--layout-list.features--tone-inverse) .features__text,
	:where(.features--layout-list.features--tone-inverse) .features__facts {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.features--layout-list.features--tone-inverse) :global(.features__fact-icon) {
		color: var(--so-color-accent);
	}
</style>
