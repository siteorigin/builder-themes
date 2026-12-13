<script>
	/**
	 * Testimonial, Solway's quote: the quote in the display face, then who said it (a portrait, or their initials when
	 * there is none, their name and what they had done), an optional link to where it first appeared and the
	 * disclosure. The card is white with a hairline; the featured size sets one larger quote on the page with no card. The
	 * quote is whatever the author puts in: the template's sample text is marked as a sample in its disclosure.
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
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

{#if has(quote) || so_editing}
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
		<figcaption class={['testimonial__attribution', !has(portrait) && !has(initials) && 'testimonial__attribution--plain', so_o?.attribution]}>
			{#if has(portrait)}
				<div class={['testimonial__frame', so_o?.frame]}>
					<SoImage image={portrait} eager={so_eager} sizes="3rem" class={['testimonial__portrait', so_o?.portrait]} />
				</div>
			{:else if has(initials)}
				<span data-so-text={so_text?.('initials')} class="testimonial__initials">{initials}</span>
			{/if}
			{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
			{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
			{#if has(sourceLabel) && has(sourceLink)}
				<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
			{:else if has(sourceLabel)}
				<span data-so-text={so_text?.('sourceLabel')} class={['testimonial__credit', so_o?.source]}>{sourceLabel}</span>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>
{/if}

<style>
	/* The card: white on the page with a hairline and no shadow (the appointment panel is the one lifted surface), soft as a
	   tint, dark as the site's dark ground. */
	.testimonial {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-md);
		padding: var(--so-space-lg);
		border: 1px solid color-mix(in srgb, var(--so-color-border) 85%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.testimonial:where(.testimonial--tone-muted) {
		border-color: transparent;
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.testimonial:where(.testimonial--tone-inverse) {
		border-color: transparent;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.testimonial__body {
		margin: 0;
		min-width: 0;
	}
	.testimonial__quote {
		max-inline-size: 27em;
		font-family: var(--so-font-display);
		font-size: calc(var(--so-text-h3-size) * 0.9);
		line-height: 1.45;
		font-weight: var(--so-text-body-weight);
		text-wrap: pretty;
	}
	/* Who said it: the portrait or initials in a circle, the name and role beside them. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: fit-content(40%) minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		align-items: center;
		margin-block-start: auto;
	}
	.testimonial__attribution:where(.testimonial__attribution--plain) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.testimonial__attribution) > :global(*:not(.testimonial__frame, .testimonial__initials, .testimonial__name, .testimonial__role)) {
		grid-column: 1 / -1;
	}
	.testimonial__frame {
		grid-row: span 2;
		inline-size: 3rem;
		max-inline-size: 100%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--so-radius-pill);
	}
	:where(.testimonial__frame) :global(.testimonial__portrait) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.testimonial__initials {
		display: grid;
		grid-row: span 2;
		place-items: center;
		min-inline-size: 3rem;
		min-block-size: 3rem;
		padding: var(--so-space-xs);
		overflow-wrap: anywhere;
		text-align: center;
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, var(--so-color-brand) 12%, transparent);
		color: var(--so-color-brand-strong);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	:where(.testimonial--tone-inverse) .testimonial__initials {
		background: color-mix(in srgb, var(--so-color-on-inverse) 14%, transparent);
		color: var(--so-color-on-inverse);
	}
	:is(.testimonial__name, .testimonial__role, .testimonial__credit, .testimonial__disclosure) {
		max-inline-size: 27em;
		text-wrap: pretty;
	}
	.testimonial__name {
		font-weight: var(--so-text-button-weight);
		line-height: 1.3;
	}
	.testimonial__credit {
		margin-block-start: var(--so-space-sm);
		font-size: var(--so-text-small-size);
	}
	.testimonial__role {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: 1.3;
	}
	:where(.testimonial__attribution) > :global(.testimonial__source) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		justify-self: start;
	}
	.testimonial__disclosure {
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* Featured: one larger quote on the page with no card, a hairline above it. */
	.testimonial:where(.testimonial--size-featured) {
		padding: var(--so-space-lg) 0 0;
		border: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		border-radius: 0;
		background: none;
		gap: var(--so-space-lg);
	}
	.testimonial__quote:where(.testimonial--size-featured .testimonial__quote) {
		max-width: 26em;
		font-size: var(--so-text-h2-size);
		line-height: 1.3;
	}
	.testimonial:where(.testimonial--size-featured.testimonial--tone-muted) {
		padding: var(--so-space-xl);
		border: 0;
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.testimonial:where(.testimonial--size-featured.testimonial--tone-inverse) {
		padding: var(--so-space-xl);
		border: 0;
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
	}

	/* The open version sits directly on the containing band's ground, even on a dark or brand band. */
	.testimonial:where(.testimonial--size-featured.testimonial--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.testimonial--size-featured.testimonial--tone-default) .testimonial__role,
	:where(.testimonial--size-featured.testimonial--tone-default) .testimonial__disclosure {
		color: inherit;
	}
	:where(.testimonial--size-featured.testimonial--tone-default) .testimonial__initials {
		background: transparent;
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		color: inherit;
	}
</style>
