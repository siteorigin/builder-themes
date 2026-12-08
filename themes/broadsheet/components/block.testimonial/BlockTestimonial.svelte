<script>
	/**
	 * Broadsheet's testimonial is a letter to the editor: the words in the reading face with no quotation marks or box,
	 * and its signature (the name in small capitals, the town from the role field, and a small 4:5 portrait or the
	 * initials on a square of grey paper when there are any) set in a narrow rail at the letter's end, level with its
	 * closing lines, as a paper signs a letter off. Where it first ran and the disclosure follow under the letter in
	 * small print. In a narrow column the signature comes under the letter, on the end of its measure. The featured
	 * size sets the letter at the standfirst's size.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Your essay on the Market Street stalls got the early mornings exactly right. My father sold apples there for forty years, and he would have read it twice and argued with the second half.',
		name = 'Nora Whitcombe',
		role = 'Harbor City',
		portrait = { src: null, alt: '' },
		initials = '',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample letter: replace it with a reader’s own words, printed with their permission.',
		variant_size = 'default',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<figure
	class={['testimonial', `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<blockquote class="testimonial__body">
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</blockquote>
	{/if}
	{#if has(portrait) || has(initials) || has(name) || has(role) || has(sourceLabel) || has(disclosure)}
		<figcaption class={['testimonial__attribution', so_o?.attribution]}>
			{#if has(portrait)}
				<SoImage image={portrait} eager={so_eager} sizes="auto, 100vw" class={['testimonial__portrait', so_o?.portrait]} />
			{:else if has(initials)}
				<span data-so-text={so_text?.('initials')} class="testimonial__initials">{initials}</span>
			{/if}
			{#if has(name)}<p data-so-text={so_text?.('name')} class="testimonial__name">{name}</p>{/if}
			{#if has(role)}<p data-so-text={so_text?.('role')} class="testimonial__role">{role}</p>{/if}
			{#if has(sourceLabel)}
				<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class="testimonial__disclosure">{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>

<style>
	/*
	 * On the page's own ground the letter has no edge or padding, so it shares the column's start edge; the soft and dark
	 * tones paint a ground and hold the letter inside it. The figure measures its own width, so the signature moves
	 * into its rail only where there is room for one beside the letter.
	 *
	 * The figure is a grid of the letter's measure and the rail's two tracks, the portrait or initials and the words
	 * (both empty, so no width, until the signature moves in), over five rows: a flexible one, then one each for the
	 * name and the town, which together run level with the letter, the mark beside both, then the source and the
	 * disclosure under it. The flexible row takes whatever height the letter has beyond the signature's, so the
	 * signature sits against the letter's closing lines.
	 */
	.testimonial {
		display: grid;
		grid-template-columns: minmax(0, max-content) auto auto;
		grid-template-rows: 1fr repeat(4, auto);
		justify-content: start;
		width: 100%;
		margin: 0;
		container-type: inline-size;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.testimonial:where(.testimonial--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonial__body {
		grid-column: 1 / -1;
		margin: 0;
	}
	/* The letter in the reading face, roman, on a short measure; featured, at the standfirst's size. */
	.testimonial__quote {
		max-width: min(var(--so-container-reading), 44ch);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: pre-line;
		text-wrap: pretty;
	}
	.testimonial__quote:where(.testimonial--size-featured *) {
		font-family: var(--so-text-lead-family);
		font-size: max(var(--so-text-lead-size), var(--so-text-h3-size));
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}

	/* Narrow, the caption runs under the letter and as wide as its measure: the signature on the measure's end edge,
	   the portrait or initials beside the name and town, then where it ran and the note on what it is, back on the
	   letter's own edge. */
	.testimonial__attribution {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: minmax(0, 1fr) auto auto;
		justify-items: end;
		align-content: start;
		text-align: end;
	}
	.testimonial__attribution:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	:where(.testimonial__attribution) > :global(.testimonial__portrait) {
		display: block;
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: start;
		inline-size: 3rem;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: start;
		inline-size: 2.75rem;
		block-size: 2.75rem;
		background-color: color-mix(in srgb, currentColor 8%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* The signature: the name in the reading face's small capitals, as a paper sets it, and the town under it. */
	.testimonial__name {
		grid-column: 3;
		grid-row: 1;
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-caps: all-small-caps;
		text-wrap: balance;
	}
	.testimonial__role {
		grid-column: 3;
		grid-row: 2;
		max-width: 34em;
	}
	/* The name and town a small step after the mark. */
	:where(.testimonial__attribution:has(> .testimonial__initials, > :global(.testimonial__portrait))) > :is(.testimonial__name, .testimonial__role) {
		margin-inline-start: var(--so-space-xs);
	}
	.testimonial__role:where(.testimonial__name + *) {
		margin-block-start: var(--so-space-2xs);
	}
	.testimonial__role,
	.testimonial__disclosure {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		justify-self: start;
		max-width: 48ch;
		margin-block-start: var(--so-space-md);
		font-style: italic;
		text-align: start;
	}
	.testimonial__disclosure:where(:global(.testimonial__source) + *) {
		margin-block-start: var(--so-space-2xs);
	}
	.testimonial__disclosure:where(:first-child) {
		margin-block-start: 0;
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* Where the letter first ran: a text link standing alone, at least 24px tall, and 44px on a touch screen. */
	:where(.testimonial__attribution) > :global(.testimonial__source) {
		grid-column: 1 / -1;
		justify-self: start;
		min-block-size: 24px;
		margin-block-start: var(--so-space-md);
		text-align: start;
	}
	:where(.testimonial__attribution) > :global(.testimonial__source:where(:first-child)) {
		margin-block-start: 0;
	}
	@media (any-pointer: coarse) {
		:where(.testimonial__attribution) > :global(.testimonial__source) {
			min-block-size: 44px;
		}
	}

	/* With room for a rail beside the letter, the signature moves into it, start-aligned a gutter past the letter's
	   measure and level with its closing lines; where it ran and the note stay under the letter. The caption takes the
	   figure's own columns and rows, so its parts can sit beside the letter; it passes the pointer through to the
	   letter where it has no part of its own. */
	@container (width >= 44rem) {
		.testimonial__body {
			grid-column: 1;
			grid-row: 1 / 4;
		}
		.testimonial__attribution {
			grid-column: 1 / -1;
			grid-row: 1 / -1;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			justify-items: start;
			margin-block-start: 0;
			text-align: start;
			pointer-events: none;
		}
		.testimonial__attribution > :global(*) {
			pointer-events: auto;
		}
		/* The portrait or initials lead the signature, beside both its lines, a gutter past the letter; the name and
		   town follow a small step after the mark (a gutter past the letter when there is none). */
		:where(.testimonial__attribution) > :global(:is(.testimonial__portrait, .testimonial__initials)) {
			grid-column: 2;
			grid-row: 2 / 4;
			align-self: start;
			margin-block-end: 0;
			margin-inline-start: var(--so-space-xl);
		}
		/* The initials' own rule above weighs more than the shared one (it carries the component's scope), so they move
		   to the signature's rows here too. The runtime's portrait keeps the shared rule. */
		.testimonial__initials {
			grid-row: 2 / 4;
		}
		.testimonial__name,
		.testimonial__role {
			grid-column: 3;
			max-inline-size: 12rem;
			margin-inline-start: var(--so-space-xl);
		}
		:where(.testimonial__attribution:has(> .testimonial__initials, > :global(.testimonial__portrait))) > :is(.testimonial__name, .testimonial__role) {
			margin-inline-start: var(--so-space-xs);
		}
		.testimonial__name {
			grid-row: 2;
		}
		.testimonial__role {
			grid-row: 3;
		}
		:where(.testimonial__attribution) > :global(.testimonial__source) {
			grid-column: 1;
			grid-row: 4;
		}
		.testimonial__disclosure {
			grid-column: 1;
			grid-row: 5;
		}
		/* The caption no longer starts under the letter, so its first line keeps the letter's step itself. */
		.testimonial__disclosure:where(.testimonial__body + * > :first-child),
		:where(.testimonial__body + .testimonial__attribution) > :global(.testimonial__source:where(:first-child)) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
