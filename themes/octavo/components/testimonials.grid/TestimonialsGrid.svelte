<script>
	/**
	 * Pull quotes: typeset quotes, each over a strong rule, the source named beneath.
	 *
	 * The strong move: a quote is set as a pull quote (serif, with its typographic marks, no stars and no cards) under its
	 * own strong rule, with the name in sans and the role and source muted beneath; the featured quote is set one size up
	 * across two columns. A portrait, where there is one, is a small square beside the name.
	 *
	 * First words large is for one question put to several people: each answer opens on its first phrase, up to its own
	 * comma or full stop, at the size of a headline beside a large portrait, and the rest of it follows at reading size.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'What readers write back',
		headingLevel = 'h2',
		lead = 'Sample quotes: replace them with your readers’ own words, used with their permission.',
		items,
		variant_tone = 'muted',
		variant_layout = 'grid',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The opening phrase of an answer, with its mark, and what follows it. One with no early mark to stop at stays whole.
	function opened(quote) {
		const [first] = /^.{1,24}?[,.;:!?…](?=\s|$)/u.exec(quote) ?? [''];
		return [first, quote.slice(first.length)];
	}
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="testimonials__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li
						class={[
							'testimonials__card',
							item.featured && 'testimonials__card--featured',
							!has(item.portrait) && 'testimonials__card--plain',
							item.featured ? so_o?.featuredCard : so_o?.card,
							item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
						]}
					>
						<blockquote class={['testimonials__blockquote', so_o?.quoteBlock]}>
							<p
								data-so-text={so_text?.('items.quote', item.id)}
								class={[
									'testimonials__quote',
									item.featured ? so_o?.featuredQuote : so_o?.quote,
									item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote
								]}
							>{#if variant_layout === 'answers'}{@const [first, rest] = opened(item.quote)}{#if first}<span class="testimonials__opening">{first}</span>{/if}{rest}{:else}{item.quote}{/if}</p>
						</blockquote>
						{#if has(item.portrait)}<SoImage image={item.portrait} eager={so_eager && variant_layout === 'answers'} sizes={variant_layout === 'answers' ? '(min-width: 1400px) 240px, 17vw' : 'auto, 100vw'} class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
						{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</p>{/if}
						{#if has(item.role)}<p data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</p>{/if}
						{#if has(item.source)}<p data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</p>{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.testimonials--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--testimonials-rule: var(--so-color-border);
		--testimonials-muted: var(--so-color-muted);
		--testimonials-kicker: var(--so-color-brand);
	}
	:where(.testimonials--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--testimonials-rule: var(--so-color-border);
		--testimonials-muted: var(--so-color-muted);
		--testimonials-kicker: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--testimonials-rule: color-mix(in srgb, currentColor 30%, transparent);
		--testimonials-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--testimonials-kicker: var(--so-color-accent);
	}

	.testimonials {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.testimonials__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.testimonials__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.testimonials__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--testimonials-kicker);
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.testimonials__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	.testimonials__grid {
		--testimonials-opening: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-xl);
	}
	/* The portrait, where there is one, takes the first column beside the name, role and source. */
	.testimonials__card {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	:where(.testimonials__card--plain) {
		grid-template-columns: minmax(0, 1fr);
	}
	.testimonials__blockquote {
		grid-column: 1 / -1;
		margin-block-end: var(--so-space-md);
	}
	:where(.testimonials__card--plain) > :is(.testimonials__name, .testimonials__role, .testimonials__source) {
		grid-column: 1;
	}
	:where(.testimonials__card:not(.testimonials__card--plain)) > :is(.testimonials__name, .testimonials__role, .testimonials__source) {
		grid-column: 2;
	}
	.testimonials__quote {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		quotes: auto;
	}
	.testimonials__quote::before {
		content: open-quote;
	}
	.testimonials__quote::after {
		content: close-quote;
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 26em;
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	:where(.testimonials__card) :global(.testimonials__portrait) {
		grid-row: 2 / span 3;
		width: 3.5rem;
		height: auto;
		min-height: 0;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonials__name {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-h3-weight);
	}
	.testimonials__role, .testimonials__source {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--testimonials-muted);
	}

	@media (min-width: 768px) {
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card--featured {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.testimonials__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.testimonials__card--featured {
			grid-column: span 2;
		}
	}

	/* First words large: one answer to a row at every width, the portrait at its start as tall as the words beside it. */
	.testimonials:where(.testimonials--layout-answers) {
		container-type: inline-size;
	}
	.testimonials__inner:where(.testimonials--layout-answers *) {
		row-gap: var(--so-space-xl);
	}
	.testimonials__intro:where(.testimonials--layout-answers *) {
		max-width: 56rem;
	}
	.testimonials__grid:where(.testimonials--layout-answers *) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	.testimonials__card:where(.testimonials--layout-answers *) {
		grid-column: auto;
		grid-template-columns: clamp(5rem, 17cqi, 15rem) minmax(0, 1fr);
		column-gap: clamp(1rem, 3cqi, 3rem);
		align-items: start;
		padding-block-start: 0;
		border-block-start: 0;
	}
	.testimonials__card:where(.testimonials--layout-answers .testimonials__card--plain) {
		grid-template-columns: minmax(0, 1fr);
	}
	.testimonials__blockquote:where(.testimonials--layout-answers *) {
		grid-column: -2 / -1;
		margin-block-end: var(--so-space-sm);
	}
	:where(.testimonials--layout-answers .testimonials__card) :global(.testimonials__portrait) {
		grid-column: 1;
		grid-row: 1 / span 4;
		width: 100%;
	}
	.testimonials__quote:where(.testimonials--layout-answers *) {
		max-width: none;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.testimonials__quote:where(.testimonials--layout-answers *)::before,
	.testimonials__quote:where(.testimonials--layout-answers *)::after {
		content: none;
	}
	.testimonials__opening {
		display: block;
		margin-block: -0.1em 0.12em;
		margin-inline-start: -0.04em;
		font-family: var(--so-text-display-family);
		font-size: calc(min(var(--so-text-display-size) * 2, 17cqi - var(--so-space-xs)) * var(--testimonials-opening) / 100);
		line-height: 0.95;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		color: var(--testimonials-kicker);
	}
</style>
