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
		disclosure = 'Sample only. Replace this note with a guest’s own words, shared with permission.',
		variant_size = 'default',
		variant_layout = 'default',
		so_editing = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const notes = $derived((has(sourceLabel) && has(sourceLink)) || has(disclosure));
	const signed = $derived(has(portrait) || has(initials) || has(name) || has(role) || notes);
</script>

<figure
	class={['testimonial', `testimonial--layout-${variant_layout}`, `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	hidden={!has(quote) && !so_editing}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<blockquote class={['testimonial__body', so_o?.body]}>
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</blockquote>
	{/if}
	<figcaption hidden={!signed} class={['testimonial__attribution', so_o?.attribution]}>
		{#if has(portrait)}
			<div class="testimonial__frame">
				<SoImage image={portrait} eager={so_eager} sizes="auto, 7rem" class={['testimonial__portrait', so_o?.portrait]} />
			</div>
		{:else if has(initials)}
			<span data-so-text={so_text?.('initials')} class={['testimonial__initials', so_o?.initials]}>{initials}</span>
		{/if}
		{#if has(name) || has(role)}
			<div class="testimonial__who">
				{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
				{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
			</div>
		{/if}
		<div hidden={!notes} class="testimonial__notes">
			{#if has(sourceLabel) && has(sourceLink)}
				<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</div>
	</figcaption>
</figure>

<style>
	/* Each tone paints its own card so a note can sit on any paper. */
	.testimonial {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border-color: var(--so-color-border);
	}
	.testimonial:where(.testimonial--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		border-color: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}

	.testimonial:where(:not([hidden])) {
		display: flex;
	}
	.testimonial {
		flex-direction: column;
		gap: var(--so-space-lg);
		margin: 0;
		padding: var(--so-space-lg);
		border-width: 1px;
		border-style: solid;
		border-radius: var(--so-radius-md);
	}
	@media (min-width: 768px) {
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
		font-weight: var(--so-text-h3-weight);
		line-height: 1.4;
	}
	:where(.testimonial--size-featured) {
		max-inline-size: 42rem;
		padding-block: var(--so-space-xl);
	}

	/* Like the signature in the margin of a long guest book entry. In a narrow slot the name drops below. */
	.testimonial--layout-aside {
		flex-flow: row wrap;
		align-items: start;
		max-inline-size: 55rem;
	}
	:where(.testimonial--layout-aside) .testimonial__body {
		flex: 3 1 min(100%, 19rem);
		min-inline-size: 0;
	}
	:where(.testimonial--layout-aside) .testimonial__attribution {
		flex: 2 1 min(100%, 12rem);
		min-inline-size: 0;
	}

	/* Who said it: a portrait or a monogram beside the name and what they had done. */
	.testimonial__attribution:where(:not([hidden])) {
		display: flex;
	}
	.testimonial__attribution {
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-sm);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
	}
	/* The lines take what the portrait leaves; the source and the disclosure run the card's whole width below. */
	.testimonial__who,
	.testimonial__notes:where(:not([hidden])) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: inherit;
		min-inline-size: 0;
	}
	.testimonial__who {
		flex: 1 1 min(100%, 7rem);
	}
	/* A name or a role alone starts level with the portrait's top. */
	.testimonial__who:where(:has(> :only-child)) {
		align-self: flex-start;
	}
	.testimonial__notes {
		flex: 0 0 100%;
		max-inline-size: 100%;
	}
	.testimonial__frame,
	.testimonial__initials {
		flex: none;
		max-inline-size: 100%;
		border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		border-radius: var(--so-radius-sm);
	}
	/* Only the photo zooms inside the square. */
	.testimonial__frame {
		overflow: hidden;
	}
	:where(.testimonial) :global(.testimonial__portrait) {
		display: block;
		inline-size: 3rem;
		max-inline-size: 100%;
		block-size: auto;
		aspect-ratio: 1;
		object-fit: cover;
	}
	.testimonial__initials {
		min-inline-size: min(100%, 3rem);
		min-block-size: 3rem;
		padding-inline: var(--so-space-xs);
		overflow-wrap: anywhere;
		display: grid;
		place-items: center;
		font-family: var(--so-font-display);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__initials {
		color: var(--so-color-accent);
	}
	.testimonial__name {
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	.testimonial__role {
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__role {
		color: var(--so-color-on-inverse);
	}
	:where(.testimonial) :global(.testimonial__source) {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(100%, 44px);
		max-inline-size: 100%;
		padding-inline: 0;
	}
	.testimonial__disclosure {
		margin-block-start: var(--so-space-xs);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.testimonial--tone-inverse) .testimonial__disclosure {
		color: var(--so-color-on-inverse);
	}
</style>
