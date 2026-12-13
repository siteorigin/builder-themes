<script>
	/** A quote with its credit underneath. When the portrait and initials are both absent, align the name with the quote. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'We used to turn on a light at lunchtime. Now the winter sun gets all the way to the back of the kitchen.',
		name = 'Client name',
		role = 'Courtyard extension',
		portrait = { src: null, alt: '' },
		initials = 'CN',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'Sample quote. Replace with an approved client quote before publishing.',
		variant_size = 'default',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	const credit = $derived(has(portrait) || has(initials) || has(name) || has(role) || has(disclosure) ||
		(has(sourceLabel) && (has(sourceLink) || so_editing)));
	// Only a block that paints its own background starts a new colour scheme.
	const ground = $derived(variant_tone === 'default' ? 'plain' : `tone-${variant_tone}`);
</script>

<figure
	hidden={!has(quote) && !so_editing}
	class={['testimonial', `testimonial--size-${variant_size}`, `testimonial--${ground}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<blockquote class="testimonial__body">
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</blockquote>
	{/if}
	{#if has(portrait) || has(initials) || has(name) || has(role) || has(sourceLabel) || has(disclosure)}
		<figcaption hidden={!credit} class={['testimonial__attribution', so_o?.attribution]}>
			{#if has(portrait)}
				<div class={['testimonial__frame', so_o?.frame]}>
					<SoImage image={portrait} eager={so_eager} sizes="auto, 3rem" class={['testimonial__portrait', so_o?.portrait]} />
				</div>
			{:else if has(initials)}
				<span data-so-text={so_text?.('initials')} class={['testimonial__initials', so_o?.initials]}>{initials}</span>
			{/if}
			{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
			{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
			{#if has(sourceLabel)}
				<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.testimonial:where(:not([hidden])) {
		display: flex;
	}
	.testimonial {
		/* Its small pictures are never mounted, whatever the look does with photographs. */
		--so-space-mount: 0px;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		margin: 0;
		/* Drawn on the quieter text (the initials, the disclosure), so 20% of it is the other blocks' line. */
		--testimonial-line: color-mix(in srgb, currentColor 20%, transparent);
	}
	.testimonial:where(.testimonial--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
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
		text-wrap: pretty;
		hyphens: auto;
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
	@media (max-width: 767.98px) {
		:where(.testimonial--size-featured) .testimonial__quote {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	/* Who said it, beneath: a square portrait (or initials) beside the name and what they had done. */
	.testimonial__attribution:where(:not([hidden])) {
		display: grid;
	}
	.testimonial__attribution {
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		column-gap: 0;
		row-gap: 0;
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonial__frame,
	.testimonial__initials {
		grid-row: 1 / span 2;
		margin-inline-end: var(--so-space-md);
		width: 3rem;
		max-width: 100%;
		aspect-ratio: 1;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.testimonial__frame {
		overflow: clip;
	}
	:where(.testimonial__frame) :global(.testimonial__portrait) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		width: max-content;
		min-width: 3rem;
		padding: var(--so-space-2xs);
		text-align: center;
		border: 1px solid var(--testimonial-line);
		font-weight: var(--so-text-eyebrow-weight);
		font-size: var(--so-text-eyebrow-size);
		overflow-wrap: anywhere;
		opacity: 0.78;
	}
	.testimonial__name,
	.testimonial__role {
		grid-column: -2;
	}
	.testimonial__name {
		font-weight: var(--so-text-eyebrow-weight);
		font-size: var(--so-text-eyebrow-size);
	}
	.testimonial__role {
		opacity: 0.78;
	}
	:where(.testimonial__attribution) :global(.testimonial__source) {
		grid-column: 1 / -1;
		justify-self: start;
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-md);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--testimonial-line);
		opacity: 0.78;
	}
	:where(.testimonial--plain) :global(.testimonial__source) {
		color: inherit;
		outline-color: currentColor;
	}
</style>
