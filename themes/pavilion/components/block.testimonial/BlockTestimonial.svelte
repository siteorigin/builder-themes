<script>
	/**
	 * Testimonial: a quote on a hairline panel, then its attribution under a rule: a square portrait (or a monogram when
	 * there is none), the name and what they had done, an optional link to where it first appeared and a disclosure. The
	 * quote is the owner's, with the speaker's permission: the theme seeds no quotes of its own. Featured sets the
	 * quote larger. Nothing sits around it for the column or slot it is in.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'A short quote from a parent, volunteer or member, in their own words.',
		name = 'Name',
		role = 'How they take part',
		portrait = { src: null, alt: '' },
		initials = 'NM',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample quote: replace it with a person’s own words, used with their permission.',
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
	const hasMark = $derived(has(portrait) || has(initials));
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
		<figcaption class={['testimonial__attribution', hasMark && 'testimonial__attribution--mark', so_o?.attribution]}>
			{#if has(portrait)}
				<div class="testimonial__mark"><SoImage image={portrait} eager={so_eager} sizes="auto, 100vw" class={['testimonial__portrait', so_o?.portrait]} /></div>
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
	.testimonial:where(.testimonial--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.testimonial:where(.testimonial--size-featured) {
		padding: var(--so-space-xl);
	}

	.testimonial__body {
		margin: 0;
	}
	.testimonial__quote {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1.4;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* Under its own rule; the portrait or monogram takes the first column, the words the second. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-2xs) var(--so-space-md);
		margin-block-start: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.testimonial__attribution:where(.testimonial__attribution--mark) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	:where(.testimonial__attribution--mark) > :is(.testimonial__name, .testimonial__role) {
		grid-column: 2;
	}
	:where(.testimonial__attribution--mark) > .testimonial__initials {
		grid-column: 1;
		grid-row: 1 / span 2;
	}
	:where(.testimonial__attribution--mark) :global(.testimonial__source) {
		grid-column: 2;
	}
	/* The portrait in a cell of its own, which is as wide as the portrait. */
	:where(.testimonial__attribution--mark) > .testimonial__mark {
		grid-column: 1;
		grid-row: 1 / span 2;
	}
	:where(.testimonial__attribution) :global(.testimonial__portrait) {
		display: block;
		width: 3rem;
		height: auto;
		aspect-ratio: 1;
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, currentColor 6%, transparent);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonial__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: 1.3;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonial__role,
	.testimonial__disclosure {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.testimonial--tone-inverse) :is(.testimonial__role, .testimonial__disclosure) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.testimonial__attribution) :global(.testimonial__source) {
		justify-self: start;
		min-height: 44px;
		padding-block: var(--so-space-xs);
	}
	/* The disclosure is the foot of the panel: a plain statement, its own line across both columns. */
	.testimonial__disclosure {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-xs);
		max-width: 36em;
	}
</style>
