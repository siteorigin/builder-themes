<script>
	/**
	 * Quote, Octavo: a typeset pull quote with its source named.
	 * The one strong move: the quote is set as the deck is (serif, large, upright, no marks), hung from one rule, with
	 * the source beneath in small sans: a portrait or monogram, the name, the role or work, a link to where it came
	 * from. Nothing is rated or starred. The Featured size sets the quote at the section-heading scale.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'A shelter is the only building on most roads that anyone may use, for as long as they like, without being asked why.',
		name = 'Nell Okafor',
		role = 'From “What the bus shelter taught the town”',
		portrait = { src: null, alt: '' },
		initials = 'NO',
		sourceLabel = '',
		sourceLink = null,
		disclosure = '',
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
	const face = $derived(has(portrait) || has(initials));
	const source = $derived(has(sourceLabel) && (has(sourceLink) || so_editing));
</script>

{#if has(quote) || so_editing}
	<figure
		class={['testimonial', `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, !face && 'testimonial--no-face', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		{#if has(quote)}
			<blockquote class="testimonial__body">
				<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
			</blockquote>
		{/if}
		{#if face || has(name) || has(role) || source || has(disclosure)}
			<figcaption class={['testimonial__attribution', so_o?.attribution]}>
				{#if has(portrait)}
					<SoImage image={portrait} eager={so_eager} sizes="3rem" class={['testimonial__portrait', so_o?.portrait]} />
				{:else if has(initials)}
					<span data-so-text={so_text?.('initials')} aria-hidden="true" class={['testimonial__initials', so_o?.initials]}>{initials}</span>
				{/if}
				{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
				{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
				{#if source}
					<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
				{/if}
				{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
			</figcaption>
		{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/*
	 * Each tone paints its ground from the core tokens, so the base stylesheet's link and button colours for that ground
	 * hold. The plain tone's is the page's own, so on a page it shows nothing but its rule; Soft background and Dark add padding.
	 */
	:where(.testimonial--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.testimonial--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.testimonial--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonial {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-start: 1px solid currentColor;
	}
	.testimonial:where(.testimonial--tone-muted, .testimonial--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start-color: transparent;
	}
	.testimonial__body {
		margin: 0;
	}
	.testimonial__quote {
		max-inline-size: 30em;
		font-family: var(--so-text-lead-family);
		font-size: calc(var(--so-text-lead-size) * 1.2);
		line-height: 1.35;
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-inline-size: 26em;
		font-size: calc(var(--so-text-h2-size) * 1.2);
		line-height: 1.25;
	}

	/* The source: a face, if there is one, then the name over the work it came from, then where to read more. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonial--no-face) .testimonial__attribution {
		--testimonial-col: 1;
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.testimonial__attribution) :global(.testimonial__portrait) {
		grid-row: 1 / span 4;
		align-self: start;
		width: 3rem;
		height: auto;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.testimonial__initials {
		grid-row: 1 / span 4;
		align-self: start;
		display: grid;
		place-items: center;
		width: 3rem;
		aspect-ratio: 1 / 1;
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-sm);
		font-weight: var(--so-text-h3-weight);
	}
	.testimonial__name {
		grid-column: var(--testimonial-col, 2);
		font-weight: var(--so-text-h3-weight);
	}
	.testimonial__role,
	.testimonial__disclosure {
		grid-column: var(--testimonial-col, 2);
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure {
		color: inherit;
	}
	.testimonial__disclosure {
		margin-block-start: var(--so-space-xs);
	}
	:where(.testimonial__attribution) :global(.testimonial__source) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		grid-column: var(--testimonial-col, 2);
		max-inline-size: 100%;
		min-block-size: 2.75rem;
	}
</style>
