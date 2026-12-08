<script>
	/**
	 * Broadsheet's letters page: after the kicker, heading and italic standfirst on one start edge, each quote is set as
	 * a letter to the editor, the text in the reading face and the sign-off under it in small capitals (the name, then
	 * the town or role), with where it was given (the essay it answers) in italic small print. The letters stand in
	 * columns parted by column rules: one on a phone, two from tablet, three from desktop. A letter set large is the
	 * letter of the issue: it keeps its column and takes the standfirst's size. No quotation marks, cards or stars.
	 * One letter, or two, keep a column each at the reading measure, and a letter left alone in the last row takes the
	 * whole row (its text still on the reading measure), so none is stranded in a narrow column beside empty space.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Readers write back',
		headingLevel = 'h2',
		lead = 'From the letters pages of the winter issue, answering pieces in the autumn one. Letters may be shortened.',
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="testimonials__inner">
		{#if hasIntro}
			<div class="testimonials__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="testimonials__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="testimonials__lead">{lead}</p>{/if}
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
						<blockquote class="testimonials__letter">
							<p
								data-so-text={so_text?.('items.quote', item.id)}
								class={[
									'testimonials__quote',
									item.featured ? so_o?.featuredQuote : so_o?.quote,
									item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote
								]}
							>{item.quote}</p>
						</blockquote>
						<div class="testimonials__person">
							{#if has(item.portrait)}<SoImage image={item.portrait} sizes="48px" class="testimonials__portrait" />{/if}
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
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.testimonials:where(.testimonials--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.testimonials__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.testimonials__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.testimonials__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The letters: one column on a phone, parted by space. */
	.testimonials__grid {
		--testimonials-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* In one column the sign-off sits close under its letter, so it reads as that letter's, not the next one's. */
	.testimonials__card {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.testimonials__letter {
		margin: 0;
	}
	/* The letter in the reading face, taking its column up to the reading measure (REVIEW.md D4). */
	.testimonials__quote {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	/* The letter of the issue: the standfirst's size, roman, in the same column. */
	.testimonials__quote:where(.testimonials__card--featured *) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}

	/* The sign-off: a small portrait at 4:5 when there is one, then the name and town in small capitals. */
	.testimonials__person {
		display: flex;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	:where(.testimonials__person) :global(.testimonials__portrait) {
		flex: none;
		width: 2.5rem;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonials__signature {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.testimonials__name,
	.testimonials__role {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-style: normal;
	}
	.testimonials__role {
		margin-block-start: var(--so-space-2xs);
		color: var(--so-color-muted);
	}
	.testimonials__source {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__role,
	:where(.testimonials--tone-inverse) .testimonials__source {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From tablet, two columns of letters, the second carrying the column rule at its start. */
	@media (min-width: 768px) {
		/* Each letter keeps its own height, so a column rule ends at its own letter's sign-off. */
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
		}
		.testimonials__card {
			gap: var(--so-space-lg);
		}
		.testimonials__card:where(:nth-child(2n)) {
			padding-inline-start: calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--testimonials-rule);
		}
		.testimonials__card:where(:nth-child(2n + 1)) {
			padding-inline-end: calc(var(--so-grid-gutter) / 2);
		}
		/* A letter alone in the last row takes the whole row, with nothing beside it to rule off. */
		.testimonials__card:where(:nth-child(2n + 1):last-child) {
			grid-column: 1 / -1;
			padding-inline-end: 0;
		}
		/* One letter alone keeps the reading measure at the start: there is nothing beside it to rule off. */
		.testimonials__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* From desktop, three columns; every letter carries the rule and room either side, and the first in each row drops
	 * them at its start, the last at its end. Two letters keep two columns. */
	@media (min-width: 1024px) {
		.testimonials__grid:where(:not(:has(> :only-child, > :nth-child(2):last-child))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A letter of the issue at the head of the page widens the first column to hold its larger type. */
		.testimonials__grid:where(:not(:has(> :only-child, > :nth-child(2):last-child))):where(:has(> .testimonials__card--featured:first-child)) {
			grid-template-columns: minmax(0, 1.5fr) repeat(2, minmax(0, 1fr));
		}
		.testimonials__card:where(:nth-child(n)) {
			padding-inline: calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--testimonials-rule);
		}
		.testimonials__card:where(:nth-child(3n + 1)),
		.testimonials__card:where(.testimonials__grid:has(> :nth-child(2):last-child) > :first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.testimonials__card:where(:nth-child(3n)),
		.testimonials__card:where(:last-child) {
			padding-inline-end: 0;
		}
		/* Three to a row, only a letter left alone in the last row (the first of a new row) takes the whole row. */
		.testimonials__card:where(:nth-child(2n + 1):last-child) {
			grid-column: auto;
		}
		.testimonials__card:where(:nth-child(3n + 1):last-child) {
			grid-column: 1 / -1;
		}
		/* Two letters: the second takes its rule back, whatever its place in a row of three would be. */
		.testimonials__card:where(.testimonials__grid:has(> :nth-child(2):last-child) > :last-child) {
			padding-inline-start: calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--testimonials-rule);
		}
	}
</style>
