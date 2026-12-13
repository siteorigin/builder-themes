<script>
	/**
	 * Testimonial: a quote set plainly, with who said it beneath: a small square portrait (or initials), the name in
	 * medium weight and what they had done in the quiet ink, an optional link to where it appeared and a disclosure line
	 * that a real quote replaces. No marks, no frame, no stars. The featured size sets the quote at heading size.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'A short quote from a client, in their own words.',
		name = 'Client name',
		role = 'What they had done',
		portrait = { src: null, alt: '' },
		initials = 'CN',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample quote: replace it with a client’s own words, used with their permission.',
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
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.testimonial {
		/* Its small pictures are never mounted, whatever the look does with photographs. */
		--so-space-mount: 0px;
		--so-color-mount: transparent;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		margin: 0;
		--testimonial-quiet: color-mix(in srgb, currentColor 70%, transparent);
		/* Drawn on the quieter text (the initials, the disclosure), so 20% of it is the other blocks' line. */
		--testimonial-line: color-mix(in srgb, currentColor 20%, transparent);
	}
	.testimonial:where(.testimonial--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		--testimonial-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--testimonial-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		padding: var(--so-space-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The words, set plainly: no marks, no frame. The featured size is a heading's. */
	.testimonial__body {
		margin: 0;
	}
	.testimonial__quote {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 24em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* Who said it, beneath: a square portrait (or initials) beside the name and what they had done. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		column-gap: var(--so-space-md);
		row-gap: 0;
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonial__attribution) :global(.testimonial__portrait) {
		grid-row: 1 / span 2;
		width: 3rem;
		aspect-ratio: 1;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
	}
	.testimonial__initials {
		grid-row: 1 / span 2;
		display: grid;
		place-items: center;
		width: 3rem;
		aspect-ratio: 1;
		border: 1px solid var(--testimonial-line);
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--testimonial-quiet);
	}
	.testimonial__name {
		grid-column: 2;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonial__role {
		grid-column: 2;
		color: var(--testimonial-quiet);
	}
	:where(.testimonial__attribution) :global(.testimonial__source) {
		grid-column: 1 / -1;
		justify-self: start;
		margin-block-start: var(--so-space-xs);
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-md);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--testimonial-line);
		color: var(--testimonial-quiet);
	}
</style>
