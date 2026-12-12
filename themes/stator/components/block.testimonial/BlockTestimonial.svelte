<script>
	/**
	 * Testimonial, as a block: a figure holding the quote, then a caption with who said it (a portrait, or their
	 * initials in the mono face when there is none, their name and what they had done), an optional link to where the
	 * quote first appeared and a disclosure. Size "Card" is a bordered surface; "Featured quote" drops the surface and
	 * sets the quote at a larger size. Tone follows the ground it sits on. It has nothing around it for the column, slot
	 * or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Sample quote: we stopped asking who owns what in the weekly meeting. It is on the board, with a name and a date.',
		name = 'Sample customer',
		role = 'Operations lead, Company name',
		portrait = { src: null, alt: '' },
		initials = 'SC',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample quote: replace it with a customer’s own words, used with their permission.',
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
			{#if has(portrait) || has(initials)}
				<div class="testimonial__portrait-cell">
					{#if has(portrait)}
						<SoImage image={portrait} eager={so_eager} sizes="auto, 100vw" class={['testimonial__portrait', so_o?.portrait]} />
					{:else}
						<span data-so-text={so_text?.('initials')} class={['testimonial__initials', so_o?.portrait]}>{initials}</span>
					{/if}
				</div>
			{/if}
			{#if has(name) || has(role) || has(sourceLabel)}
				<div class="testimonial__who">
					{#if has(name)}<p data-so-text={so_text?.('name')} class="testimonial__name">{name}</p>{/if}
					{#if has(role)}<p data-so-text={so_text?.('role')} class="testimonial__role">{role}</p>{/if}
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
	:where(.testimonial--tone-default) {
		--testimonial-muted: var(--so-color-muted);
		--testimonial-line: var(--so-color-border);
		--testimonial-mark: var(--so-color-surface-alt);
		--testimonial-surface: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.testimonial--tone-muted) {
		--testimonial-muted: var(--so-color-muted);
		--testimonial-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--testimonial-mark: var(--so-color-surface);
		--testimonial-surface: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.testimonial--tone-inverse) {
		--testimonial-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--testimonial-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--testimonial-mark: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		--testimonial-surface: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonial {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		margin: 0;
		padding: var(--so-space-lg);
		border: 1px solid var(--testimonial-line);
		border-radius: var(--so-radius-lg);
		background: var(--testimonial-surface);
	}
	.testimonial__body { margin: 0; }
	.testimonial__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* Featured: no surface of its own, the quote large, the signature beneath it on a hairline. */
	.testimonial--size-featured {
		gap: var(--so-space-lg);
		padding: 0;
		border-color: transparent;
		border-radius: 0;
		background: none;
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		font-size: calc(var(--so-text-lead-size) * 1.45);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/* The signature: a mark at the start, the name and role beside it, the source link and the disclosure under. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md);
	}
	.testimonial__attribution > :where(.testimonial__disclosure) { grid-column: 1 / -1; }
	.testimonial__portrait-cell { display: flex; }
	:where(.testimonial__portrait-cell) :global(.testimonial__portrait),
	.testimonial__initials {
		width: 3rem;
		aspect-ratio: 1;
		min-height: 0;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonial__attribution) :global(.testimonial__portrait) { object-fit: cover; object-position: top; }
	.testimonial__initials {
		display: grid;
		place-items: center;
		background: var(--testimonial-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--testimonial-muted);
	}
	.testimonial__who { display: grid; min-width: 0; }
	.testimonial__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.testimonial__role {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonial-muted);
	}
	:where(.testimonial__who) :global(.testimonial__source) {
		justify-self: start;
		min-height: 2.75rem;
		align-content: center;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
	}
	/* A sample or provenance note, set as the small print it is. */
	.testimonial__disclosure {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--testimonial-line);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonial-muted);
	}
</style>
