<script>
	/**
	 * Broadsheet's letters page: under an opening centred from tablet, each quote is set as a letter to the editor, the
	 * text in the reading face and the sign-off under it: the name in small capitals, then the town or role and where it
	 * was given (the essay it answers) in one small print (REVIEW.md D41). The letters stand in equal columns parted by
	 * column rules as tall as their row: one on a phone, two from tablet, three from desktop. A letter set large takes
	 * the standfirst's size, and a wider column when it comes first. No quotation marks, cards or stars.
	 *
	 * Layouts: "Columns" (the default) is for a few short letters; "One column" sets them one under another on the reading
	 * measure, for a full letters page (REVIEW.md D42). A line break typed in a letter is kept, so it can have paragraphs.
	 * One letter alone stands on the reading measure under the opening, and a letter left alone in the last row takes the
	 * whole row (its text still on the reading measure), so none is stranded in a narrow column beside empty space.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Readers write back',
		headingLevel = 'h2',
		lead = 'From the letters pages of the winter issue, answering pieces in the autumn one. Letters may be shortened.',
		items,
		variant_layout = 'columns',
		variant_tone = 'muted',
		so_text,
		so_eager = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const signed = (item) => has(item.name) || has(item.role) || has(item.source) || has(item.portrait) || has(item.initials);
	const filled = (item) => has(item.quote) || signed(item) || has(item.reply);
	const count = $derived(items?.filter(filled).length ?? 0);
	const across = $derived(variant_layout === 'single' ? 1 : Math.min(count, 3));
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="testimonials__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['testimonials__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul role="list" class={['testimonials__grid', `testimonials__grid--across-${across}`, so_o?.grid]}>
				{#each items as item (item.id)}
					{#if filled(item)}
						<li
							class={[
								'testimonials__card',
								item.featured && 'testimonials__card--featured',
								item.featured ? so_o?.featuredCard : so_o?.card,
								item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
							]}
						>
							{#if has(item.quote)}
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
							{/if}
							{#if signed(item)}
								<div class="testimonials__person">
									{#if has(item.portrait)}
										<span class={['testimonials__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
											<SoImage image={item.portrait} eager={so_eager} sizes="auto, 5rem" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
										</span>
									{:else if has(item.initials)}
										<span data-so-text={so_text?.('items.initials', item.id)} class={['testimonials__initials', so_o?.initials, so_oi?.[item.id]?.initials]}>{item.initials}</span>
									{/if}
									{#if has(item.name) || has(item.role) || has(item.source)}
										<div class="testimonials__signature">
											{#if has(item.name)}<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>{/if}
											{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>{/if}
											{#if has(item.source)}
												<span class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>
													<SoLink data-so-text={so_text?.('items.source', item.id)} link={item.sourceLink} appearance="link" class="testimonials__link">{item.source}</SoLink>
												</span>
											{/if}
										</div>
									{/if}
								</div>
							{/if}
							{#if has(item.reply)}
								<div class="testimonials__reply">
									{#if has(item.replyBy)}
										<p data-so-text={so_text?.('items.replyBy', item.id)} class={['testimonials__by', so_o?.replyBy, so_oi?.[item.id]?.replyBy]}>{item.replyBy}</p>
									{/if}
									<p data-so-text={so_text?.('items.reply', item.id)} class={['testimonials__answer', so_o?.reply, so_oi?.[item.id]?.reply]}>{item.reply}</p>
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
	.testimonials {
		align-content: center;
		overflow-wrap: anywhere;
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

	/* On a phone the opening sits closer to the letters than they sit to each other (REVIEW.md D1). */
	.testimonials__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.testimonials__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.testimonials__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.testimonials__lead:where(.testimonials__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.testimonials__lead {
		max-width: var(--so-container-reading);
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
		max-width: 100%;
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
		white-space: pre-line;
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

	/* The sign-off: a small portrait at 4:5 when there is one, then the name in small capitals over the small print. */
	.testimonials__person {
		display: flex;
		align-items: start;
		flex-wrap: wrap;
		gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-reading);
	}
	.testimonials__frame {
		flex: none;
		width: 2.5rem;
		max-width: 100%;
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
	:where(.testimonials__frame) > :global(.testimonials__portrait) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.testimonials__initials {
		display: grid;
		place-items: center;
		width: max-content;
		min-width: min(2.75rem, 100%);
		max-width: 100%;
		aspect-ratio: 1;
		padding-inline: var(--so-space-2xs);
		background-color: color-mix(in srgb, currentColor 8%, transparent);
	}
	.testimonials__signature {
		display: flex;
		flex-direction: column;
		flex: 1 1 min-content;
		min-width: min(10rem, 100%);
		max-width: 100%;
		gap: var(--so-space-2xs);
		text-wrap: pretty;
	}
	.testimonials__initials,
	.testimonials__name {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-style: normal;
	}
	.testimonials__role,
	.testimonials__source {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__role,
	:where(.testimonials--tone-inverse) .testimonials__source {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	:where(.testimonials__source) :global(a.testimonials__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		color: inherit;
	}

	/* A reply is the editor’s voice, outside the quotation and below the writer’s signature. */
	.testimonials__reply {
		display: grid;
		gap: var(--so-space-2xs);
		max-width: min(var(--so-container-reading), 100%);
		border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		padding-inline-start: var(--so-space-md);
	}
	.testimonials__by {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonials__answer {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		white-space: pre-line;
		text-wrap: pretty;
	}

	/* From tablet the opening is centred over two columns of letters. A column rule stands in the gutter before every
	 * letter but the first in its row, as tall as the row and a little nearer the text before it (REVIEW.md D44). */
	@media (min-width: 768px) {
		.testimonials__inner {
			gap: var(--so-space-2xl);
		}
		.testimonials__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.testimonials__lead {
			text-wrap: balance;
		}
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.testimonials__card {
			position: relative;
			gap: var(--so-space-lg);
		}
		.testimonials__card::after {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.testimonials__card:where(:not(.testimonials__grid--across-1 > *):nth-child(2n))::after {
			content: '';
		}
		/* A letter alone in the last row takes the whole row. */
		.testimonials__card:where(:nth-child(2n + 1):last-child) {
			grid-column: 1 / -1;
		}
		/* One column, or one letter alone, stands on the reading measure under the opening, each sign-off close under its
		 * letter as on a phone. */
		.testimonials__grid:where(.testimonials__grid--across-1) {
			grid-template-columns: minmax(0, var(--so-container-reading));
			justify-content: center;
		}
		.testimonials__card:where(.testimonials__grid--across-1 > *) {
			gap: var(--so-space-md);
		}
	}

	/* From desktop, three equal columns; two letters keep two. */
	@media (min-width: 1024px) {
		.testimonials__grid:where(.testimonials__grid--across-3) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* A letter set large at the head of the page widens the first column to hold its larger type. */
		.testimonials__grid:where(.testimonials__grid--across-3:has(> .testimonials__card--featured:first-child)) {
			grid-template-columns: minmax(0, 1.5fr) repeat(2, minmax(0, 1fr));
		}
		.testimonials__card:where(.testimonials__grid--across-3 > *)::after {
			content: '';
		}
		.testimonials__card:where(.testimonials__grid--across-3 > :nth-child(3n + 1))::after {
			content: none;
		}
		.testimonials__card:where(.testimonials__grid--across-3 > :last-child) {
			grid-column: auto;
		}
		.testimonials__card:where(.testimonials__grid--across-3 > :nth-child(3n + 1):last-child) {
			grid-column: 1 / -1;
		}
	}

	/* Large text or a narrow inset can leave too little room for a facing column. */
	@container (width < 36rem) {
		.testimonials__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.testimonials__card::after {
			content: none;
		}
	}
</style>
