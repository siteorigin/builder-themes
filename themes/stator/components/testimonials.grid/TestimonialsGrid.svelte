<script>
	/**
	 * Testimonials: quotes on white cards, set in the body face with no marks or stars, each signed by a line of
	 * provenance: portrait (when there is one), name, role, and where and when the quote was given in the mono face.
	 * A quote set large spans two columns and is set at a lead size. Defaults are marked as samples; the layout is built
	 * to carry real names, roles and sources.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'What customers say about Taskline',
		headingLevel = 'h2',
		lead = 'Sample quotes: replace them with your customers’ own words, used with their permission.',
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
						<div class={['testimonials__by', so_o?.attribution, so_oi?.[item.id]?.attribution]}>
							{#if has(item.portrait)}<SoImage image={item.portrait} sizes="auto, 100vw" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
							<div class="testimonials__person">
								{#if has(item.name)}<cite data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</cite>{/if}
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
	:where(.testimonials--tone-default) {
		--testimonials-muted: var(--so-color-muted);
		--testimonials-card: var(--so-color-surface);
		--testimonials-line: var(--so-color-border);
		--testimonials-label: var(--so-color-brand);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-muted) {
		--testimonials-muted: var(--so-color-muted);
		--testimonials-card: var(--so-color-surface);
		--testimonials-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--testimonials-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-inverse) {
		--testimonials-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--testimonials-card: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--testimonials-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--testimonials-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonials {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.testimonials__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.testimonials__intro {
		display: grid;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.testimonials__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--testimonials-label);
	}
	.testimonials__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.testimonials__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--testimonials-muted);
	}

	/*
	 * One panel of cells, not a row of cards: the grid carries the outer edge and clips it, each cell draws the hairlines
	 * on its end and bottom edges and overlaps the next by one pixel, so the lines are single and the last row and
	 * column's are clipped away by the panel's own edge.
	 */
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: clip;
		border: 1px solid var(--testimonials-line);
		border-radius: var(--so-radius-lg);
		background: var(--testimonials-card);
	}
	.testimonials__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		margin-inline-end: -1px;
		margin-block-end: -1px;
		padding: var(--so-space-lg);
		border-inline-end: 1px solid var(--testimonials-line);
		border-block-end: 1px solid var(--testimonials-line);
	}
	.testimonials__blockquote { margin: 0; }
	.testimonials__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		font-size: calc(var(--so-text-lead-size) * 1.3);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	.testimonials__by {
		display: flex;
		margin-block-start: auto;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.testimonials__by) :global(.testimonials__portrait) {
		flex: none;
		inline-size: 3rem;
		aspect-ratio: 1;
		min-height: 0;
		border-radius: var(--so-radius-sm);
		object-fit: cover;
		object-position: top;
	}
	.testimonials__person {
		display: grid;
		min-width: 0;
	}
	.testimonials__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.testimonials__role {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonials-muted);
	}
	/* Where and when the quote was given: the line a reader checks it by. */
	.testimonials__source {
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonials-muted);
	}

	@media (min-width: 768px) {
		.testimonials__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.testimonials__card--featured { grid-column: 1 / -1; }
	}
	@media (min-width: 1024px) {
		.testimonials__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.testimonials__card--featured { grid-column: span 2; }
	}
</style>
