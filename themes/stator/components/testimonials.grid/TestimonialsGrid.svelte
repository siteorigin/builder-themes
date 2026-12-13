<script>
	/**
	 * Testimonials: quotes on white cards, set in the body face with no marks or stars, each signed by a line of
	 * provenance: portrait (when there is one), name, role, and where and when the quote was given in the mono face.
	 * A quote set large spans two columns and is set at a lead size. Defaults are marked as samples; the layout is built
	 * to carry real names, roles and sources.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'What customers say about Taskline',
		headingLevel = 'h2',
		lead = 'These are sample quotes. Use your customers’ own words with their permission.',
		items,
		variant_tone = 'muted',
		so_text,
		so_oi,
		so_editing = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shown = $derived((items ?? []).filter((item) => so_editing || has(item.quote)));
	const credited = (item) => has(item.name) || has(item.role) || has(item.source) || has(item.portrait);
	const pairs = $derived((shown.length === 2 || shown.length === 4) && shown.every((item) => !item.featured));

	// Keep the quotes in reading order. When the next quote needs more room than is left in the row,
	// let this one finish the row. This also handles a single quote and consecutive large quotes.
	function spans(columns) {
		let left = columns;
		return new Map(shown.map((item, index) => {
			const next = shown[index + 1];
			const width = item.featured ? 2 : 1;
			const span = !next || left - width < (next.featured ? 2 : 1) ? left : width;
			left = left === span ? columns : left - span;
			return [item.id, span === columns ? '1 / -1' : span === 2 ? 'span 2' : 'auto'];
		}));
	}
	const tablet = $derived(spans(2));
	const desktop = $derived(pairs ? tablet : spans(3));
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if shown.length}
			<ul class={['testimonials__grid', pairs && 'testimonials__grid--pairs', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if so_editing || has(item.quote)}
						<li
							style:--quote-tablet={tablet.get(item.id)}
							style:--quote-desktop={desktop.get(item.id)}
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
							{#if credited(item)}
								<div class={['testimonials__by', so_o?.attribution, so_oi?.[item.id]?.attribution]}>
									{#if has(item.portrait)}<SoImage image={item.portrait} sizes="auto, 3rem" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
									<div class="testimonials__person">
										{#if has(item.name)}<cite data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</cite>{/if}
										{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>{/if}
										{#if has(item.source)}
											<span class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>
												{#if has(item.sourceLink)}
													<SoLink link={item.sourceLink} data-so-text={so_text?.('items.source', item.id)} appearance="plain" class="testimonials__link">{item.source}</SoLink>
												{:else}
													<span data-so-text={so_text?.('items.source', item.id)}>{item.source}</span>
												{/if}
											</span>
										{/if}
									</div>
								</div>
							{/if}
						</li>
					{/if}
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
	}
	.testimonials__intro:where(:not(:only-child)) {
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
		font-weight: var(--so-text-lead-weight);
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
		list-style: none;
		margin: 0;
		padding: 0;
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
	.testimonials__blockquote { margin: 0; max-width: var(--so-container-reading); }
	.testimonials__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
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
		max-inline-size: 32%;
		aspect-ratio: 1;
		min-height: 0;
		border-radius: var(--so-radius-sm);
		object-fit: cover;
		object-position: top;
	}
	.testimonials__person {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
		font-family: var(--so-text-small-family);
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

	:where(.testimonials__source) :global(.testimonials__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		max-width: 100%;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (min-width: 768px) {
		.testimonials__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.testimonials__card { grid-column: var(--quote-tablet); }
	}
	@media (min-width: 1024px) {
		.testimonials__grid:where(:not(.testimonials__grid--pairs)) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.testimonials__card { grid-column: var(--quote-desktop); }
	}
</style>
