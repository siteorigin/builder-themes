<script>
	/**
	 * Clients in their own words: one quotation set large in the serif's italic (a person speaking), two smaller beside
	 * it under hairlines, each signed with a name and its context, and under the set a disclosure line that stays in
	 * view. Everything hangs from an ink rule. With no quotation set large, the quotations
	 * stand side by side at one size.
	 *
	 * The defaults are samples to be replaced with clients' real words, used with their permission: the names and
	 * contexts are left as bracketed placeholders so none can be taken for a real client.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'In our clients’ words',
		heading = 'What working with us is like',
		headingLevel = 'h2',
		lead = 'Sample quotes: replace them with your clients’ own words, used with their permission.',
		items,
		disclosure = 'Client views are their own and are not a guide to the advice you will receive.',
		variant_tone = 'muted',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const anyFeatured = $derived(Array.isArray(items) && items.some((item) => item?.featured));
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if has(items) || has(disclosure)}
			<div class={['testimonials__set', so_o?.set]}>
				{#if has(items)}
					<ul class={['testimonials__grid', anyFeatured && 'testimonials__grid--featured', so_o?.grid]}>
						{#each items as item (item.id)}
							<li
								class={[
									'testimonials__card',
									item.featured && 'testimonials__card--featured',
									item.featured ? so_o?.featuredCard : so_o?.card,
									item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
								]}
							>
								<figure class={['testimonials__figure', so_o?.figure]}>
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
									{#if has(item.name) || has(item.role) || has(item.source) || has(item.portrait)}
										<figcaption class={['testimonials__by', so_o?.attribution]}>
											{#if has(item.portrait)}<SoImage image={item.portrait} sizes="48px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
											<span class="testimonials__who">
												{#if has(item.name)}<span data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</span>{/if}
												{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</span>{/if}
												{#if has(item.source)}<span data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</span>{/if}
											</span>
										</figcaption>
									{/if}
								</figure>
							</li>
						{/each}
					</ul>
				{/if}
				{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonials__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.testimonials {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.testimonials) {
		--testimonials-rule: var(--so-color-border);
		--testimonials-mark: var(--so-color-brand);
		--testimonials-quiet: var(--so-color-muted);
	}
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
		--testimonials-rule: color-mix(in srgb, currentColor 22%, transparent);
		--testimonials-mark: var(--so-color-accent);
		--testimonials-quiet: var(--so-color-on-inverse);
	}

	.testimonials__inner {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.testimonials__intro {
		max-width: 44rem;
	}
	.testimonials__eyebrow {
		color: var(--testimonials-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.testimonials__eyebrow) + .testimonials__heading {
		margin-block-start: var(--so-space-xs);
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.testimonials__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.testimonials__set {
		display: grid;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* The quotations hang from an ink rule; the smaller ones are parted by hairlines. */
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		border-block-start: 1px solid currentColor;
	}
	.testimonials__card {
		min-width: 0;
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--testimonials-rule);
	}
	.testimonials__figure {
		display: grid;
		gap: var(--so-space-lg);
		margin: 0;
	}
	.testimonials__blockquote {
		margin: 0;
	}
	/* A person speaking: the serif's italic, with its opening mark hung in the margin where there is room. */
	.testimonials__quote {
		max-width: 30em;
		font-family: var(--so-text-h3-family);
		font-style: italic;
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.testimonials__quote::before {
		content: '“';
		color: var(--testimonials-mark);
	}
	.testimonials__quote::after {
		content: '”';
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	.testimonials__by {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.testimonials__by) :global(.testimonials__portrait) {
		flex: none;
		width: 3rem;
		height: auto;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-pill);
	}
	.testimonials__who {
		display: grid;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__name {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonials__role,
	.testimonials__source {
		color: var(--testimonials-quiet);
	}

	/* The disclosure: plain words at the small size under the set's last hairline, never small print. */
	.testimonials__disclosure {
		max-width: 48em;
		color: var(--testimonials-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	@media (min-width: 768px) {
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* The opening mark hangs outside the text's edge, so the words line up with everything else. */
		.testimonials__quote {
			text-indent: -0.42em;
		}
		:where(.testimonials__grid--featured) .testimonials__card--featured {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.testimonials__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* One quotation large at the start, the others in a column beside it. */
		.testimonials__grid:where(.testimonials__grid--featured) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			grid-auto-flow: dense;
		}
		:where(.testimonials__grid--featured) .testimonials__card--featured {
			grid-column: 1;
			grid-row: span 2;
		}
	}
</style>
