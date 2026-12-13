<script>
	/** A customer’s words with their attribution, source and any disclosure. Empty quotes make no claim on the published page. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'A short quote from a client, in their own words.',
		name = 'Client name',
		role = 'What they had done',
		portrait = { src: null, alt: '' },
		initials = '',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'Sample wording. Publish a customer’s own words only with permission.',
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
	const source = $derived(has(sourceLabel) && (so_editing || has(sourceLink?.href)));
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
	{#if has(portrait) || has(initials) || has(name) || has(role) || source || has(disclosure)}
		<figcaption class={['testimonial__attribution', so_o?.attribution]}>
			{#if has(portrait)}
				<div class="testimonial__frame">
					<SoImage image={portrait} eager={so_eager} sizes="auto, 56px" fallbackAlt={name} class={['testimonial__portrait', so_o?.portrait]} />
				</div>
			{:else if has(initials)}
				<span data-so-text={so_text?.('initials')} aria-hidden={has(name) ? 'true' : undefined} class="testimonial__initials">{initials}</span>
			{/if}
			{#if has(name) || has(role)}
				<div class="testimonial__who">
					{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
					{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
				</div>
			{/if}
			{#if source}
				<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>
{/if}

<style>
	/*
	 * Purlin's quote: a squared panel with a 4px edge bar at the start, the words in Archivo, a hairline, then who
	 * said it. The portrait is squared too; with none, the initials sit in a plain brand square. The featured size sets
	 * the quote at heading scale and gives it room.
	 */
	:where(.testimonial--tone-default) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.testimonial--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.testimonial--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.testimonial {
		display: grid;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
		padding: min(7%, var(--so-space-lg));
		border-inline-start: 4px solid var(--testimonial-bar, var(--so-color-brand));
		border-radius: 0;
	}
	.testimonial:where(.testimonial--tone-default) { border-block: 1px solid var(--so-color-border); border-inline-end: 1px solid var(--so-color-border); }
	.testimonial:where(.testimonial--tone-inverse) { --testimonial-bar: var(--so-color-accent); }
	.testimonial__body { margin: 0; padding: 0; border: 0; }
	.testimonial__quote {
		max-width: 34em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.35;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: pretty;
	}
	.testimonial:where(.testimonial--size-featured) { padding: min(8%, var(--so-space-xl)); }
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 28em;
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
	}

	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.testimonial--tone-inverse) .testimonial__attribution { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	.testimonial__attribution:where(:has(.testimonial__initials, .testimonial__frame)) { grid-template-columns: auto minmax(0, 1fr); }
	.testimonial__frame { overflow: hidden; border-radius: var(--so-radius-sm); max-inline-size: 5rem; }
	.testimonial__initials {
		display: grid;
		place-items: center;
		flex: none;
		min-width: 3rem;
		min-height: 3rem;
		max-width: 5rem;
		padding: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: uppercase;
	}
	:where(.testimonial--tone-inverse) .testimonial__initials { background: var(--so-color-accent); color: var(--so-color-on-accent, var(--so-color-inverse)); }
	:where(.testimonial__attribution) :global(.testimonial__portrait) { display: block; width: 3rem; aspect-ratio: 1; object-fit: cover; }
	.testimonial__who { display: grid; gap: 0; min-width: 0; }
	.testimonial__name, .testimonial__role { margin: 0; }
	.testimonial__name { font-family: var(--so-text-h3-family); font-size: var(--so-text-body-size); font-weight: var(--so-text-h3-weight); line-height: 1.25; }
	.testimonial__role { color: var(--so-color-muted); }
	:where(.testimonial--tone-inverse) .testimonial__role { color: color-mix(in srgb, currentColor 80%, transparent); }
	:where(.testimonial__attribution) :global(.testimonial__source) { grid-column: 1 / -1; justify-self: start; }
	.testimonial__disclosure { grid-column: 1 / -1; margin: 0; max-width: 40em; font-size: var(--so-text-small-size); color: var(--so-color-muted); }
	:where(.testimonial--tone-inverse) .testimonial__disclosure { color: color-mix(in srgb, currentColor 80%, transparent); }

</style>
