<script>
	/**
	 * Testimonial, as one note on a paper card: a short olive tick, the words at an ordinary reading size in the display
	 * face, then who said it (a small square portrait, or their initials in a ruled monogram when there is none), their
	 * name and what they had done, a link to where it first appeared and, under a dotted rule, the disclosure. The
	 * featured size takes a little more room and the next step of type, never a pull-quote. Optional lines collapse.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Add a note from a guest here, in their own words.',
		name = 'Guest name',
		role = 'Their role or occasion',
		portrait = { src: null, alt: '' },
		initials = 'GN',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample note: replace it with a guest’s own words, used with their permission.',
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
			{#if has(name) || has(role)}
				<div class="testimonial__who">
					{#if has(name)}<p data-so-text={so_text?.('name')} class="testimonial__name">{name}</p>{/if}
					{#if has(role)}<p data-so-text={so_text?.('role')} class="testimonial__role">{role}</p>{/if}
				</div>
			{/if}
			{#if has(sourceLabel) || has(disclosure)}
				<div class="testimonial__notes">
					{#if has(sourceLabel)}
						<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
					{/if}
					{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class="testimonial__disclosure">{disclosure}</p>{/if}
				</div>
			{/if}
		</figcaption>
	{/if}
</figure>

<style>
	/* Each tone paints its card from the core tokens, at no specificity; the default is a paper card on the page. */
	:where(.testimonial--tone-default) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border-color: var(--so-color-border);
	}
	:where(.testimonial--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		border-color: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	:where(.testimonial--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}

	.testimonial {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		margin: 0;
		padding: var(--so-space-lg);
		border-width: 1px;
		border-style: solid;
		border-radius: var(--so-radius-md);
	}
	@media (min-width: 720px) {
		.testimonial {
			padding: var(--so-space-xl);
		}
	}

	/* The note: a short olive tick, then the words in the display face at an ordinary reading size. */
	.testimonial__body {
		margin: 0;
	}
	.testimonial__body::before {
		content: '';
		display: block;
		inline-size: var(--so-space-xl);
		margin-block-end: var(--so-space-md);
		border-block-start: 2px solid var(--so-color-olive, var(--so-color-muted));
	}
	:where(.testimonial--tone-inverse) .testimonial__body::before {
		border-block-start-color: var(--so-color-accent);
	}
	.testimonial__quote {
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		font-size: var(--so-text-h3-size);
		line-height: 1.4;
	}
	:where(.testimonial--size-featured) {
		max-inline-size: 42rem;
		padding-block: var(--so-space-xl);
	}

	/* Who said it: a portrait or a monogram beside the name and what they had done. */
	.testimonial__attribution {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The lines take what the portrait leaves; the source and the disclosure run the card's whole width below. */
	.testimonial__who,
	.testimonial__notes {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: inherit;
		min-inline-size: 0;
	}
	.testimonial__who {
		flex: 1 1 0;
	}
	/* A name or a role alone starts level with the portrait's top. */
	.testimonial__who:where(:has(> :only-child)) {
		align-self: flex-start;
	}
	.testimonial__notes {
		flex: 0 0 100%;
	}
	:where(.testimonial) :global(.testimonial__portrait),
	.testimonial__initials {
		flex: none;
		inline-size: 3rem;
		border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		border-radius: var(--so-radius-sm);
	}
	/* Square at any width. */
	:where(.testimonial) :global(.testimonial__portrait) {
		block-size: auto;
		aspect-ratio: 1;
		object-fit: cover;
	}
	.testimonial__initials {
		block-size: 3rem;
		display: grid;
		place-items: center;
		font-family: var(--so-font-display);
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__initials {
		color: var(--so-color-accent);
	}
	.testimonial__name {
		font-weight: var(--so-text-h3-weight);
	}
	.testimonial__role {
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-muted) .testimonial__role {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	:where(.testimonial) :global(.testimonial__source) {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		padding-inline: 0;
	}
	.testimonial__disclosure {
		margin-block-start: var(--so-space-md);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
		font-size: var(--so-text-small-size);
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__disclosure,
	:where(.testimonial--tone-muted) .testimonial__disclosure {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
</style>
