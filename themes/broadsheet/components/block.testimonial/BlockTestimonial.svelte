<script>
	/**
	 * Broadsheet's testimonial is a letter to the editor: the words in the reading face with no quotation marks or box,
	 * then the sign-off under them, the name in small capitals and the town (the role field) beneath it, with a small 4:5
	 * portrait at its start when there is one, or the initials on a square of grey paper when an author gives them. The
	 * link to where the letter first ran and the disclosure close it in small print. The featured size sets the letter at
	 * the standfirst's size.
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
	 * tones paint a ground and hold the letter inside it.
	 */
	.testimonial {
		width: 100%;
		margin: 0;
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

	/* The sign-off: the name and town, with the portrait or initials beside them when there are any; then, a step
	   below and back on the letter's own edge, where it first ran and the note on what it is. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		align-content: start;
	}
	.testimonial__attribution:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	.testimonial__attribution:where(:has(> .testimonial__initials, > :global(.testimonial__portrait))) {
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-sm);
	}
	:where(.testimonial__attribution) > :global(.testimonial__portrait) {
		display: block;
		grid-row: 1 / span 2;
		align-self: start;
		inline-size: 3rem;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonial__initials {
		display: grid;
		grid-row: 1 / span 2;
		align-self: start;
		place-items: center;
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
	.testimonial__name,
	.testimonial__role {
		grid-column: -2 / -1;
		max-width: 34em;
	}
	.testimonial__role:where(.testimonial__name + *) {
		margin-block-start: var(--so-space-2xs);
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		max-width: 48ch;
	}
	.testimonial__name {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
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
		margin-block-start: var(--so-space-sm);
		font-style: italic;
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
		min-block-size: 24px;
		margin-block-start: var(--so-space-sm);
	}
	:where(.testimonial__attribution) > :global(.testimonial__source:where(:first-child)) {
		margin-block-start: 0;
	}
	@media (any-pointer: coarse) {
		:where(.testimonial__attribution) > :global(.testimonial__source) {
			min-block-size: 44px;
		}
	}
</style>
