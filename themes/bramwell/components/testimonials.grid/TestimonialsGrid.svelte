<script>
	/**
	 * Testimonials: a plain quote set on the ruled rail. Each quote hangs from an ink rule with its provenance beneath:
	 * a name, a role, where and when it was said, and a small portrait if there is one. No stars, no ornaments; a quote
	 * set large spans the row, and a single quote reads as the large one.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Client feedback',
		headingLevel = 'h2',
		lead = 'Sample quotes: replace them with your clients’ own words, used with their permission.',
		items = [],
		variant_tone = 'muted',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if hasIntro}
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
					{@const large = item.featured || items.length === 1}
					<li
						class={[
							'testimonials__card',
							large && 'testimonials__card--featured',
							item.featured ? so_o?.featuredCard : so_o?.card,
							item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
						]}
					>
						<blockquote class="testimonials__blockquote">
							<p
								data-so-text={so_text?.('items.quote', item.id)}
								class={[
									'testimonials__quote',
									item.featured ? so_o?.featuredQuote : so_o?.quote,
									item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote
								]}
							>{item.quote}</p>
						</blockquote>
						{#if has(item.portrait) || has(item.name) || has(item.role) || has(item.source)}
							<div class="testimonials__who">
								{#if has(item.portrait)}<SoImage image={item.portrait} sizes="64px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
								<div class="testimonials__person">
									{#if has(item.name)}<cite data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</cite>{/if}
									{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</span>{/if}
									{#if has(item.source)}<span data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</span>{/if}
								</div>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.testimonials--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonials {
		--testimonials-quiet: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.testimonials:where(.testimonials--tone-inverse) {
		--testimonials-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The Container's split: how many of twelve columns the heading rail takes beside the quotes, from desktop up. */
	.testimonials__inner {
		--testimonials-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.testimonials__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.testimonials__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* The gold mark: a small square before the eyebrow, decoration only. */
	.testimonials__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.testimonials--tone-inverse) .testimonials__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.testimonials__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonials__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--testimonials-quiet);
	}

	/* The quotes: each a plain set of words under its own ink rule. */
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		row-gap: var(--so-space-xl);
		min-width: 0;
	}
	.testimonials__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.testimonials__blockquote {
		margin: 0;
		quotes: auto;
	}
	.testimonials__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 30em;
	}
	.testimonials__quote::before {
		content: open-quote;
	}
	.testimonials__quote::after {
		content: close-quote;
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.testimonials__who {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.testimonials__who) :global(.testimonials__portrait) {
		flex: none;
		width: 3.5rem;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonials__person {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__name {
		font-weight: var(--so-text-h3-weight);
	}
	.testimonials__role,
	.testimonials__source {
		color: var(--testimonials-quiet);
	}
	.testimonials__source {
		font-variant-numeric: tabular-nums;
	}

	@media (min-width: 768px) {
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card:where(.testimonials__card--featured) {
			grid-column: 1 / -1;
		}
		:where(.testimonials__card--featured) .testimonials__quote {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	@media (min-width: 1024px) {
		.testimonials__inner {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		.testimonials__intro {
			flex: var(--testimonials-split) 1 0;
		}
		.testimonials__grid {
			flex: calc(12 - var(--testimonials-split)) 1 0;
		}
	}
</style>
