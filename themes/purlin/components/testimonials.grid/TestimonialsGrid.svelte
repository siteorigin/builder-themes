<script>
	/**
	 * Testimonials, plain: an eyebrow, a heading and supporting copy, then a list of quotes, each signed with a name, a
	 * role, where it was given and an optional portrait. A quote set large is a featured card, its card and quote
	 * taking the featured parts' classes and a modifier class for the theme to design. It keeps the contract and
	 * carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'Placeholder quotes: replace them with your customers’ own words, used with their permission.',
		items,
		variant_tone = 'muted',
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
{#if has(items) || so_text}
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
		{#if has(items)}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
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
						{#if has(item.portrait)}<SoImage image={item.portrait} sizes="auto, 100vw" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
						{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</p>{/if}
						{#if has(item.role)}<p data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</p>{/if}
						{#if has(item.source)}<p data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</p>{/if}
					</li>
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
	.testimonials__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--testimonials-quiet); text-wrap: pretty; }

	/* A customer's words, set as a ruled quote rather than a card: a small highlight square, the quote, then who said it.
	   A featured quote takes two of the three columns, larger. */
	.testimonials__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl) var(--so-space-lg); margin: 0; padding: 0; list-style: none; }
	.testimonials__card { display: grid; align-content: start; gap: 0 var(--so-space-md); min-width: 0; padding-block-start: var(--so-space-md); border-block-start: 1px solid var(--testimonials-rule); }
	.testimonials__card:where(:has(> :global(.testimonials__portrait))) { grid-template-columns: fit-content(45%) minmax(0, 1fr); }
	.testimonials__blockquote { grid-column: 1 / -1; margin: 0 0 var(--so-space-md); padding: 0; border: 0; }
	.testimonials__blockquote::before { content: ''; display: block; width: 0.8rem; height: 0.8rem; margin-block-end: var(--so-space-sm); background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.testimonials__quote { max-width: 34em; margin: 0; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); text-wrap: pretty; }
	:where(.testimonials__card--featured) .testimonials__quote { max-width: 30em; font-family: var(--so-text-h3-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	:where(.testimonials__card) :global(.testimonials__portrait) { grid-row: 2 / span 3; width: 3.5rem; max-width: 100%; aspect-ratio: 1; border-radius: var(--so-radius-sm); object-fit: cover; }
	.testimonials__name { font-weight: var(--so-text-h2-weight); line-height: 1.3; }
	.testimonials__role, .testimonials__source { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--testimonials-quiet); }
	.testimonials__card > :where(.testimonials__name, .testimonials__role, .testimonials__source):where(:first-child) { grid-column: 1 / -1; }
	@media (min-width: 768px) { .testimonials__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .testimonials__card--featured { grid-column: 1 / -1; } }
	@media (min-width: 1024px) { .testimonials__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); } .testimonials__card--featured { grid-column: span 2; } }
	/* One quote keeps a reading width rather than a third of the row; two share the row. */
	@media (min-width: 768px) {
		.testimonials__grid:where(:has(> :only-child)) { grid-template-columns: minmax(0, 44rem); }
		:where(.testimonials__grid:has(> :only-child)) > .testimonials__card--featured { grid-column: auto; }
	}
	@media (min-width: 1024px) {
		.testimonials__grid:where(:has(> :nth-child(2):last-child):not(:has(> .testimonials__card--featured))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (forced-colors: active) { .testimonials__eyebrow::before { background: Highlight; } }
</style>
