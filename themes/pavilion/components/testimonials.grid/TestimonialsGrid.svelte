<script>
	/**
	 * Permissioned quotes share a single board. An empty quote drops the whole cell including
	 * any attribution. Keep the original item IDs for inline editing and per-quote styling.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'In their own words',
		headingLevel = 'h2',
		lead = '',
		items,
		variant_tone = 'muted',
		variant_layout = 'board',
		so_editing,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const quotes = $derived(items?.filter((item) => has(item.quote)) ?? []);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const shown = $derived(hasIntro || quotes.length > 0 || !!so_editing);

	/**
	 * Where each ordinary card falls in its run (the cards between featured ones, which take a row of their own), so
	 * the cards of a last row that does not fill the grid can share it out. In two columns a card alone takes the whole
	 * row. In three, two left over take half each, and one left over makes the last four cards two pairs, half each;
	 * only a run of a single card takes the whole row.
	 */
	const fills = $derived.by(() => {
		const out = {};
		const list = quotes;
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

{#if shown}
<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['testimonials__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if quotes.length}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.quote)}
						<li
							class={[
								'testimonials__card',
								'so-surface',
								item.featured && 'testimonials__card--tone-brand',
								fills[item.id],
								item.featured ? so_o?.featuredCard : so_o?.card,
								item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
							]}
						>
							<figure class="testimonials__figure">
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
								{#if has(item.name) || has(item.role) || has(item.source) || has(item.portrait) || has(item.initials)}
									<figcaption class={['testimonials__person', so_o?.attribution, so_oi?.[item.id]?.attribution]}>
										{#if has(item.portrait)}
											<div class={['testimonials__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
												<SoImage image={item.portrait} eager={so_eager && item === quotes[0]} sizes="64px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
											</div>
										{:else if has(item.initials)}
											<span data-so-text={so_text?.('items.initials', item.id)} class={['testimonials__initials', so_o?.initials, so_oi?.[item.id]?.initials]}>{item.initials}</span>
										{/if}
										{#if has(item.name) || has(item.role) || has(item.source)}
											<div class="testimonials__who">
												{#if has(item.name)}<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>{/if}
												{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>{/if}
												{#if has(item.source)}
													{#if has(item.sourceLink)}
														<SoLink
															data-so-text={so_text?.('items.source', item.id)}
															link={item.sourceLink}
															appearance="text"
															class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</SoLink
														>
													{:else}
														<span data-so-text={so_text?.('items.source', item.id)} class={['testimonials__citation', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</span>
													{/if}
												{/if}
											</div>
										{/if}
									</figcaption>
								{/if}
							</figure>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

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
		max-width: var(--so-container-reading);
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
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}

	.testimonials__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-border);
	}
	.testimonials__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		break-inside: avoid;
	}
	.testimonials__card:where(.testimonials__card--tone-brand) {
		grid-column: 1 / -1;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-xl);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.testimonials__figure {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: inherit;
		margin: 0;
	}
	.testimonials__blockquote {
		margin: 0;
	}
	.testimonials__quote {
		max-width: var(--so-container-reading);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		white-space: pre-line;
	}
	:where(.testimonials__card--tone-brand) .testimonials__quote {
		max-width: 30em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}

	/* The mark can move above a long byline in a narrow cell. */
	.testimonials__person {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin-block-start: auto;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.testimonials__frame {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 3.5rem;
		max-width: 100%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonials__frame) :global(.testimonials__portrait) {
		contain: size;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.testimonials__initials {
		display: grid;
		place-items: center;
		min-height: 3.5rem;
		width: 3.5rem;
		max-width: 100%;
		padding: var(--so-space-xs);
		background: color-mix(in srgb, currentColor 10%, transparent);
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		text-align: center;
	}
	.testimonials__who {
		display: flex;
		flex-direction: column;
		align-items: start;
		flex: 1 1 min(9rem, 100%);
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.testimonials__name {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-text);
	}
	:where(.testimonials__card--tone-brand) :is(.testimonials__who, .testimonials__name) {
		color: inherit;
	}
	:where(.testimonials__who) :global(.testimonials__source) {
		min-width: 44px;
		min-height: 44px;
		text-align: start;
		justify-content: start;
	}

	/* A full row for a single quote. On a reading page keep its measure close to the words. */
	:where(.testimonials--layout-rows) .testimonials__inner {
		max-width: var(--so-container-reading);
	}
	@container testimonials (min-width: 44rem) {
		:where(.testimonials--layout-board, .testimonials--layout-pairs) .testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card {
			padding: var(--so-space-xl);
		}
		.testimonials__card:where(.testimonials__card--tone-brand) {
			padding: var(--so-space-2xl);
		}
		.testimonials__card:where(.testimonials__card--fill-pairs) {
			grid-column: 1 / -1;
		}
	}
	@container testimonials (min-width: 59rem) {
		:where(.testimonials--layout-board) .testimonials__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.testimonials--layout-board) .testimonials__card {
			grid-column: span 2;
		}
		:where(.testimonials--layout-board) .testimonials__card:where(.testimonials__card--half-threes) {
			grid-column: span 3;
		}
		:where(.testimonials--layout-board) .testimonials__card:where(.testimonials__card--fill-threes, .testimonials__card--tone-brand) {
			grid-column: 1 / -1;
		}
	}
</style>
