<script>
	/**
	 * Testimonials, in Pavilion's language, and quiet: each quote on a hairline card, signed with a name, a role, where it
	 * was given and an optional small portrait. A quote set large is a featured card across the whole grid, its quote in
	 * the heading face. Optional by design: it is placed only with words someone has given leave to use, and its
	 * defaults are placeholders that claim nothing. A last row of cards that does not fill the grid widens its cards to
	 * fill it, so no gap is left beside them; in three columns a card that would be left alone takes a pair with the one
	 * before instead (seven as three, two and two), so no ordinary card is stretched across the grid by itself.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'Sample quotes: replace them with words people have given you leave to use.',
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

	/**
	 * Where each ordinary card falls in its run (the cards between featured ones, which take a row of their own), so
	 * the cards of a last row that does not fill the grid can share it out. In two columns a card alone takes the whole
	 * row. In three, two left over take half each, and one left over makes the last four cards two pairs, half each;
	 * only a run of a single card takes the whole row.
	 */
	const fills = $derived.by(() => {
		const out = {};
		const list = Array.isArray(items) ? items : [];
		let start = 0;
		list.forEach((item, i) => {
			if (item.featured) {
				start = i + 1;
				return;
			}
			if (list[i + 1] && !list[i + 1].featured) return;
			const run = i + 1 - start;
			for (let k = start; k <= i; k++) {
				const left = i - k;
				out[list[k].id] = [
					left === 0 && run % 2 === 1 && 'testimonials__card--fill-pairs',
					run === 1 && 'testimonials__card--fill-threes',
					((left < 2 && run % 3 === 2) || (left < 4 && run > 1 && run % 3 === 1)) && 'testimonials__card--half-threes'
				];
			}
		});
		return out;
	});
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
							fills[item.id],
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
						{#if has(item.name) || has(item.role) || has(item.source) || has(item.portrait)}
							<div class={['testimonials__person', so_o?.attribution]}>
								{#if has(item.portrait)}<SoImage image={item.portrait} sizes="64px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
								<div class="testimonials__who">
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
	.testimonials {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.testimonials:where(.testimonials--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Measured by its own width, so a narrow column of a page lays the cards out as a phone does. */
	.testimonials__inner {
		container: testimonials / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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
		overflow-wrap: break-word;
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	/* A card is a white surface on a hairline: the quote, then who said it. */
	.testimonials__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.testimonials__blockquote {
		margin: 0;
	}
	.testimonials__quote {
		max-width: 40em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: break-word;
	}
	.testimonials__card--featured {
		padding: var(--so-space-xl) var(--so-space-lg);
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 40em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* Who said it, at the foot of the card, so cards beside each other sign off on one line. */
	.testimonials__person {
		display: flex;
		align-items: center;
		margin-block-start: auto;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.testimonials__person) :global(.testimonials__portrait) {
		flex: none;
		width: 3.5rem;
		height: auto;
		aspect-ratio: 1/1;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonials__who {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.testimonials__name {
		font-style: normal;
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-text);
	}
	.testimonials__role,
	.testimonials__source {
		overflow-wrap: break-word;
	}

	@container testimonials (min-width: 704px) {
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		.testimonials__card--featured {
			grid-column: 1 / -1;
			padding: var(--so-space-2xl);
		}
	}
	/* Two columns: a card left alone at the end of its run takes the whole row. */
	@container testimonials (min-width: 704px) and (max-width: 943.98px) {
		.testimonials__card:where(.testimonials__card--fill-pairs) {
			grid-column: 1 / -1;
		}
	}
	/* Three columns (each two of six, so a pair left over can take half the row each); a card alone in its run takes
	   the whole row. */
	@container testimonials (min-width: 944px) {
		.testimonials__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.testimonials__card {
			grid-column: span 2;
		}
		.testimonials__card:where(.testimonials__card--half-threes) {
			grid-column: span 3;
		}
		.testimonials__card:where(.testimonials__card--fill-threes, .testimonials__card--featured) {
			grid-column: 1 / -1;
		}
	}

	/* One joined board: the featured words fill its head in the brand colour, the rest are cells on shared hairlines. */
	.testimonials__grid:where(:not(:empty)) {
		gap: 1px;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-border);
	}
	.testimonials__card {
		padding: var(--so-space-lg);
		border: 0;
		border-radius: 0;
	}
	.testimonials__person {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.testimonials__card--featured {
		gap: var(--so-space-xl);
		padding: var(--so-space-xl) var(--so-space-lg);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.testimonials__quote:where(.testimonials__card--featured *) {
		max-width: 30em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	.testimonials__who:where(.testimonials__card--featured *),
	.testimonials__name:where(.testimonials__card--featured *) {
		color: inherit;
	}
	@container testimonials (min-width: 704px) {
		.testimonials__card {
			padding: var(--so-space-xl);
		}
		.testimonials__card--featured {
			padding: var(--so-space-2xl);
		}
	}
</style>
