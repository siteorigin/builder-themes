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
		name = '',
		role = '',
		portrait = { src: null, alt: '' },
		initials = '',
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
		<figcaption class={['testimonial__attribution', so_o?.attribution]}>
			{#if has(portrait)}
				<div class={['testimonial__mark', so_o?.frame]}><SoImage image={portrait} eager={so_eager} sizes="64px" class={['testimonial__portrait', so_o?.portrait]} /></div>
			{:else if has(initials)}
				<span data-so-text={so_text?.('initials')} class={['testimonial__initials', so_o?.initials]}>{initials}</span>
			{/if}
			{#if has(name) || has(role) || has(sourceLabel)}
				<div class="testimonial__byline">
					{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
					{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
					{#if has(sourceLabel)}
						{#if has(sourceLink)}
							<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
						{:else}
							<span data-so-text={so_text?.('sourceLabel')} class={['testimonial__citation', so_o?.source]}>{sourceLabel}</span>
						{/if}
					{/if}
				</div>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>
{/if}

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
		border-radius: var(--so-radius-board, var(--so-radius-lg));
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
		white-space: pre-line;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* Keep the name and source together when a portrait pushes them to the next line. */
	.testimonial__attribution {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md);
		margin-block-start: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.testimonial__byline {
		display: flex;
		flex-direction: column;
		align-items: start;
		flex: 1 1 min(9rem, 100%);
		min-width: 0;
	}
	.testimonial__mark {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 3.5rem;
		max-width: 100%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonial__mark) :global(.testimonial__portrait) {
		contain: size;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		width: 3.5rem;
		min-height: 3.5rem;
		max-width: 100%;
		text-align: center;
		padding: var(--so-space-xs);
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
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonial__citation,
	.testimonial__role,
	.testimonial__disclosure {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.testimonial--tone-inverse) :is(.testimonial__citation, .testimonial__role, .testimonial__disclosure) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.testimonial__attribution) :global(.testimonial__source) {
		justify-content: start;
		min-width: 44px;
		min-height: 44px;
		padding-block: var(--so-space-xs);
	}
	/* The disclosure has a line to itself. */
	.testimonial__disclosure {
		flex-basis: 100%;
		max-width: 36em;
	}
</style>
