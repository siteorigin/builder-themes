<script>
	/**
	 * Testimonial, plain: a figure holding the quote, then a caption with who said it (a portrait, or their initials when
	 * there is none, their name and what they had done), an optional link to where the quote first appeared and a
	 * disclosure. Its size and tone are modifier classes for the theme to design, and it has nothing around it for the
	 * column, slot or design it is placed in. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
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
		disclosure = 'A sample quote, not a client’s own words.',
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
				<div class="testimonial__portrait-frame">
					<SoImage image={portrait} eager={so_eager} sizes="auto, 100vw" class={['testimonial__portrait', so_o?.portrait]} />
				</div>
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
	/* Waypost: square, ruled and token-only. A block sits inside a column or slot, so it carries no section padding. */

	.testimonial {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		margin: 0;
	--testimonial-rule: var(--so-color-border);
	--testimonial-muted: var(--so-color-muted);
	--testimonial-accent: var(--so-color-brand);
	}
	.testimonial:where(.testimonial--tone-default) {
		padding: var(--so-space-lg);
		border: 1px solid var(--testimonial-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.testimonial:where(.testimonial--tone-muted) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--testimonial-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--testimonial-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--testimonial-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--testimonial-accent: var(--so-color-accent);
	}

	.testimonial__body {
		margin: 0;
	}
	/* A quote in the display face, a start-edge rule rather than quotation-mark art. */
	.testimonial__quote {
		padding-inline-start: var(--so-space-md);
		border-inline-start: 2px solid var(--testimonial-accent);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 32ch;
		padding-inline-start: var(--so-space-lg);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonial__attribution {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: center;
		align-content: start;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--testimonial-rule);
	}
	.testimonial__portrait-frame {
		grid-row: span 3;
	}
	:where(.testimonial__portrait-frame) :global(.testimonial__portrait) {
		inline-size: 3.5rem;
		block-size: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* Initials sit in a square mark, in the display face; never a circle. */
	.testimonial__initials {
		grid-row: span 3;
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		border: 1px solid var(--testimonial-rule);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.testimonial__attribution > :where(:not(.testimonial__portrait-frame, .testimonial__initials)) {
		grid-column: 2;
	}
	.testimonial__attribution > :where(:first-child:not(.testimonial__portrait-frame, .testimonial__initials)) {
		grid-column: 1 / -1;
	}
	.testimonial__name {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.testimonial__role {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--testimonial-muted);
	}
	.testimonial__source {
		display: inline-flex;
		align-items: center;
		align-self: start;
		justify-self: start;
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--testimonial-muted);
	}
</style>
