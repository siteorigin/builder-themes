<script>
	/** A set of signed quotations. The original review can be linked beside its attribution, with a disclosure kept with that quotation. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Customer feedback',
		headingLevel = 'h2',
		lead = 'Replace these examples with customers’ own words, used with their permission.',
		items,
		variant_tone = 'muted',
		variant_layout = 'grid',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<!-- Published with no quotes, the section leaves nothing behind; the editor keeps it to fill. -->
{#if items?.some((item) => has(item.quote)) || so_editing}
<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['testimonials__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.quote) || so_editing}
						<li
							class={[
								'testimonials__card',
								item.featured && 'testimonials__card--featured',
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
							{#if has(item.portrait) || has(item.name) || has(item.role) || has(item.source) || has(item.disclosure)}
								<div class="testimonials__signature">
									{#if has(item.portrait)}
										<div class="testimonials__frame">
											<SoImage image={item.portrait} sizes="auto, 56px" fallbackAlt={item.name} class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
										</div>
									{/if}
									{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</p>{/if}
									{#if has(item.role)}<p data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</p>{/if}
									{#if has(item.source)}
										{#if has(item.sourceLink?.href)}
											<SoLink data-so-text={so_text?.('items.source', item.id)} link={item.sourceLink} appearance="plain" class="testimonials__reference">{item.source}</SoLink>
										{:else}
											<p class="testimonials__source" data-so-text={so_text?.('items.source', item.id)}>{item.source}</p>
										{/if}
									{/if}
									{#if has(item.disclosure)}<p data-so-text={so_text?.('items.disclosure', item.id)} class={['testimonials__note', so_o?.disclosure, so_oi?.[item.id]?.disclosure]}>{item.disclosure}</p>{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's testimonials: a customer's words as a ruled quote, never a card with stars. A small highlight square above the
	 * quote, the quote in the lead size, then the name, role and where it was given (and a small squared portrait when there is
	 * one). A featured quote takes two of the three columns at the heading size. The defaults carry no invented people or ratings, and an
	 * empty list draws nothing.
	 */
	:where(.testimonials--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.testimonials--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.testimonials--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.testimonials) {
		--testimonials-rule: var(--so-color-border);
		--testimonials-quiet: var(--so-color-muted);
		--testimonials-field: var(--so-color-surface);
	}
	.testimonials {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.testimonials--tone-inverse) {
		--testimonials-rule: color-mix(in srgb, currentColor 26%, transparent);
		--testimonials-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--testimonials-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.testimonials__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.testimonials__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.testimonials__eyebrow {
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
	.testimonials__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.testimonials__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.testimonials__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--testimonials-quiet); text-wrap: pretty; }

	/* A customer's words, set as a ruled quote rather than a card: a small highlight square, the quote, then who said it.
	   A featured quote takes two of the three columns, larger. */
	.testimonials__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl) var(--so-space-lg); margin: 0; padding: 0; list-style: none; }
	.testimonials__card { display: grid; align-content: start; gap: var(--so-space-md); grid-template-columns: minmax(0, 1fr); min-width: 0; padding-block-start: var(--so-space-md); border-block-start: 1px solid var(--testimonials-rule); }
	.testimonials__blockquote { min-inline-size: 0; margin: 0; padding: 0; border: 0; }
	.testimonials__blockquote::before { content: ''; display: block; width: 0.8rem; height: 0.8rem; margin-block-end: var(--so-space-sm); background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.testimonials__quote { max-width: 34em; margin: 0; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); text-wrap: pretty; }
	:where(.testimonials__card--featured) .testimonials__quote { max-width: 30em; font-family: var(--so-text-h3-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	:where(.testimonials--tone-brand) {
		background: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--testimonials-rule: color-mix(in srgb, currentColor 30%, transparent);
		--testimonials-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}
	:where(.testimonials--tone-brand) .testimonials__eyebrow { color: inherit; }
	.testimonials__signature {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
		min-inline-size: 0;
	}
	.testimonials__signature:where(:has(.testimonials__frame)) { grid-template-columns: fit-content(40%) minmax(0, 1fr); }
	.testimonials__frame { grid-row: 1 / span 3; align-self: start; min-inline-size: 0; border-radius: var(--so-radius-sm); overflow: hidden; }
	:where(.testimonials__frame) :global(.testimonials__portrait) { display: block; width: 3.5rem; max-width: 100%; aspect-ratio: 1; object-fit: cover; }
	.testimonials__name { font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h3-line-height); }
	.testimonials__role, .testimonials__source, .testimonials__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonials-quiet);
	}
	:where(.testimonials__signature) :global(.testimonials__reference) {
		display: inline-flex;
		justify-self: start;
		align-items: center;
		min-block-size: 44px;
		color: inherit;
		font-weight: var(--so-text-h3-weight);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.testimonials__note { grid-column: 1 / -1; max-width: 40em; margin-block-start: var(--so-space-xs); }
	@media (hover: hover) { :where(.testimonials__signature) :global(.testimonials__reference:where(:hover)) { text-decoration-thickness: 2px; } }

	/* A single quote holds its reading width. With a pair, let a featured quote take twice the space. */
	:where(.testimonials--layout-grid) .testimonials__card:where(:only-child) { max-inline-size: 44rem; }
	@container (min-width: 44rem) {
		:where(.testimonials--layout-grid) .testimonials__grid:where(:has(> :nth-child(2))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.testimonials--layout-grid) .testimonials__card--featured { grid-column: 1 / -1; }
		:where(.testimonials--layout-rows) .testimonials__card:where(:has(.testimonials__signature)) { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
		:where(.testimonials--layout-rows) .testimonials__signature { margin-block-start: calc(0.8rem + var(--so-space-sm)); }
	}
	@container (min-width: 62rem) {
		:where(.testimonials--layout-grid) .testimonials__grid:where(:has(> :nth-child(3)), :has(.testimonials__card--featured:not(:only-child))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.testimonials--layout-grid) .testimonials__card--featured:where(:not(:only-child)) { grid-column: span 2; }
		/* A pair of featured cards, or a recurring feature followed by three short quotes, reads in full rows. */
		:where(.testimonials--layout-grid) .testimonials__grid:where(:has(.testimonials__card--featured:first-child):has(> :nth-child(3):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.testimonials__grid:has(.testimonials__card--featured ~ .testimonials__card--featured)) .testimonials__card--featured { grid-column: 1 / -1; }
	}
	@media (forced-colors: active) { .testimonials__eyebrow::before, .testimonials__blockquote::before { background: Highlight; } }
</style>
