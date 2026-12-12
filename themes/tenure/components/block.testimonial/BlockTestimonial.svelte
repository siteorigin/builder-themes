<script>
	/**
	 * Quotation: a person speaking, so the quote is in serif italic, under a hairline; then who said it (a small round
	 * portrait, or their initials when there is none, their name in serif and what we did together), an optional link
	 * to where the quote first appeared and the disclosure, small and quiet. Featured, the quote is set large. On paper
	 * it is set apart by the rule alone; linen and deep give it a ground of its own. A block: it goes inside a column, a
	 * grid cell or a component's slot.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Your client’s own words go here: what changed for them, in a sentence or two.',
		name = 'Client’s name',
		role = 'What we helped with',
		portrait = { src: null, alt: '' },
		initials = 'CN',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample quotation: replace it with a client’s own words, used with their written permission.',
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
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>

<style>
	:where(.testimonial) {
		--testimonial-rule: var(--so-color-border);
		--testimonial-quiet: var(--so-color-muted);
		--testimonial-mat: var(--so-color-surface-alt);
	}
	.testimonial {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		margin: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--testimonial-rule);
	}
	/* Paper paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.testimonial--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.testimonial--tone-muted) {
		--testimonial-rule: transparent;
		--testimonial-mat: var(--so-color-background);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.testimonial--tone-inverse) {
		--testimonial-rule: transparent;
		--testimonial-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--testimonial-mat: color-mix(in srgb, currentColor 14%, transparent);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonial__body {
		margin: 0;
	}
	/* A person speaking: the one place the serif turns italic. */
	.testimonial__quote {
		max-width: 30em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		font-style: italic;
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/* Who said it: the face beside the name and role, the source and disclosure under them. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
	}
	.testimonial__attribution:where(:has(> .testimonial__initials, > :global(.testimonial__portrait))) {
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-sm);
	}
	:where(.testimonial__attribution) > :where(.testimonial__name, .testimonial__role) {
		grid-column: -2;
	}
	.testimonial__attribution > :where(.testimonial__initials) {
		grid-row: span 2;
	}
	:where(.testimonial__attribution) :global(.testimonial__portrait) {
		grid-row: span 2;
		display: block;
		width: 3rem;
		height: auto;
		aspect-ratio: 1;
		border-radius: var(--so-radius-pill);
		object-fit: cover;
		object-position: 50% 20%;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--so-radius-pill);
		background-color: var(--testimonial-mat);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
	}
	.testimonial__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.testimonial__role {
		color: var(--testimonial-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonial__attribution) :global(.testimonial__source) {
		grid-column: 1 / -1;
		justify-self: start;
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		max-width: 40em;
		margin-block-start: var(--so-space-sm);
		color: var(--testimonial-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
</style>
