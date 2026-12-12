<script>
	/**
	 * Testimonials: clients' quotes on hairlines, each signed with a name, a role, where it was given and an optional
	 * portrait. One quote can be set large across two columns. From tablet up, the signatures line up along a row of
	 * quotes however long each quote runs.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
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
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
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
						<blockquote class={['testimonials__quote-block', so_o?.quoteBlock, so_oi?.[item.id]?.quoteBlock]}>
							<SoIcon name="quote" class="testimonials__mark" />
							<p data-so-text={so_text?.('items.quote', item.id)} class={['testimonials__quote', item.featured ? so_o?.featuredQuote : so_o?.quote, item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote]}>{item.quote}</p>
						</blockquote>
						<div class={['testimonials__person', so_o?.person, so_oi?.[item.id]?.person]}>
							{#if has(item.portrait)}<SoImage image={item.portrait} sizes="44px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
							<div class="testimonials__signature">
								<cite data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</cite>
								{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</span>{/if}
								{#if has(item.source)}<span data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</span>{/if}
							</div>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.testimonials {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.testimonials:where(.testimonials--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonials__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.testimonials__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.testimonials__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse) .testimonials__eyebrow {
		color: var(--so-color-accent);
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonials__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-space-xl);
	}

	/* Quotes on hairlines rather than in boxes. */
	.testimonials__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.testimonials__quote-block {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* design-lint-allow literal-font-size: the quotation mark is drawn at an optical size of its own, set against the quote rather than any text role */
	:where(.testimonials__quote-block) :global(.testimonials__mark) {
		font-size: 1.375rem;
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse .testimonials__quote-block) :global(.testimonials__mark) {
		color: var(--so-color-accent);
	}
	/* design-lint-allow literal-font-size: the featured quote's larger mark, at an optical size of its own */
	:where(.testimonials__card--featured .testimonials__quote-block) :global(.testimonials__mark) {
		font-size: 1.75rem;
	}
	.testimonials__quote {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* The large quote in the heading face, a step down from a section heading. */
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.75);
		line-height: 1.3;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}

	.testimonials__person {
		display: flex;
		align-items: start;
		align-self: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.testimonials__person) :global(.testimonials__portrait) {
		/* Its own width, which a narrow signature never squeezes. */
		flex: none;
		width: 44px;
		min-height: 0;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		border-radius: var(--so-radius-pill);
	}
	.testimonials__signature {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.testimonials__name {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-style: normal;
	}
	.testimonials__role,
	.testimonials__source {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__role,
	:where(.testimonials--tone-inverse) .testimonials__source {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* From tablet, each card takes two rows of the grid, so every signature in a row starts on one line. */
	@media (min-width: 768px) {
		.testimonials__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		}
		.testimonials__card {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
		}
		.testimonials__card:where(.testimonials__card--featured) {
			grid-column: span 2;
		}
	}

	@media (min-width: 1024px) {
		.testimonials__lead {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
