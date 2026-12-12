<script>
	/**
	 * Testimonial, Bramwell: a quote set plainly. A short gold rule opens the quote, which is set in the lead size
	 * (the heading size when featured) with no quotation glyph; who said it sits under a hairline as a provenance line,
	 * a small square portrait or initials box beside the name and role, then the source link and the disclosure.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'They took the time to understand how the business actually runs before suggesting anything, and the advice was specific enough to act on the following week.',
		name = 'Client name',
		role = 'Director, an independent retailer',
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
			{#if has(portrait) || has(initials) || has(name) || has(role) || has(sourceLabel)}
				<div class={['testimonial__byline', so_o?.byline]}>
					{#if has(portrait)}
						<SoImage image={portrait} eager={so_eager} sizes="64px" class={['testimonial__portrait', so_o?.portrait]} />
					{:else if has(initials)}
						<span data-so-text={so_text?.('initials')} class="testimonial__initials">{initials}</span>
					{/if}
					{#if has(name) || has(role)}
						<div class="testimonial__person">
							{#if has(name)}<p data-so-text={so_text?.('name')} class="testimonial__name">{name}</p>{/if}
							{#if has(role)}<p data-so-text={so_text?.('role')} class="testimonial__role">{role}</p>{/if}
						</div>
					{/if}
					{#if has(sourceLabel)}
						<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class="testimonial__disclosure">{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>

<style>
	.testimonial {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-lg);
		width: 100%;
		margin: 0;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.testimonial:where(.testimonial--size-featured) {
		gap: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		.testimonial:where(.testimonial--size-featured) {
			padding: var(--so-space-xl);
		}
	}
	.testimonial:where(.testimonial--tone-muted) {
		border-color: transparent;
		background: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The one decoration: a short gold rule over the quote. */
	.testimonial__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.testimonial__body::before {
		content: '';
		width: var(--so-space-lg);
		height: 2px;
		background: var(--so-color-accent);
	}
	.testimonial__quote {
		max-width: 31em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 26em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}

	/* Who said it sits under a hairline at the foot, so the attributions in a row line up. */
	.testimonial__attribution {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin-block-start: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.testimonial__attribution:where(:first-child) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.testimonial__byline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-md);
	}
	:where(.testimonial__byline) :global(.testimonial__portrait) {
		flex-shrink: 0;
		width: 44px;
		min-height: 0;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonial__initials {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 44px;
		aspect-ratio: 4 / 5;
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		border-radius: var(--so-radius-sm);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonial__person {
		display: flex;
		flex-direction: column;
		flex: 1 1 12rem;
		min-width: 0;
	}
	.testimonial__name {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonial__role {
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* A 44px target that takes no more room than its line. */
	:where(.testimonial__byline) :global(.testimonial__source) {
		align-items: last baseline;
		justify-content: start;
		min-height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		padding-inline: 0;
		text-align: start;
	}
	.testimonial__disclosure {
		max-width: 40em;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonial--tone-inverse) .testimonial__initials,
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
</style>
