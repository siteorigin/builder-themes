<script>
	/** A note or a quotation. Its source can stand alone as a short credit. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Start at the seam on top of the shoulder. Run the tape down to the end of the cuff.',
		name = 'Sleeve',
		role = 'Shoulder to cuff',
		portrait = { src: null, alt: '' },
		initials = '',
		sourceLabel = '',
		sourceLink = null,
		disclosure = '',
		variant_size = 'default',
		variant_voice = 'note',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasSpeaker = $derived(has(portrait) || has(initials) || has(name) || has(role));
</script>

<figure
	class={['testimonial', `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<svelte:element this={variant_voice === 'quote' ? 'blockquote' : 'div'} class={['testimonial__body', so_o?.quoteBody]}>
			{#if variant_voice === 'quote'}<SoIcon name="quote" class="testimonial__mark" />{/if}
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</svelte:element>
		{#if hasSpeaker || has(sourceLabel) || has(disclosure)}
			<figcaption class={['testimonial__attribution', so_o?.attribution]}>
				{#if hasSpeaker || has(sourceLabel)}
					<div class="testimonial__byline">
						{#if hasSpeaker}
							<div class="testimonial__speaker">
								{#if has(portrait)}
									<SoImage
										image={portrait}
										eager={so_eager}
										sizes="80px"
										fallbackAlt=""
										class={['testimonial__portrait', so_o?.portrait]}
									/>
								{:else if has(initials)}
									<div class={['testimonial__disc', so_o?.portrait]} aria-hidden={has(name) ? 'true' : undefined}><span data-so-text={so_text?.('initials')} class="testimonial__initials">{initials}</span></div>
								{/if}
								{#if has(name) || has(role)}
									<div class="testimonial__person">
										{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
										{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
									</div>
								{/if}
							</div>
						{/if}
						{#if has(sourceLabel)}
							{#if has(sourceLink)}
								<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
							{:else}
								<span data-so-text={so_text?.('sourceLabel')} class={['testimonial__credit', so_o?.source]}>{sourceLabel}</span>
							{/if}
						{/if}
					</div>
				{/if}
				{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
			</figcaption>
		{/if}
	{/if}
</figure>

<style>
	.testimonial {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		gap: var(--so-space-lg);
		padding: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:global(:where(html:not([data-so-editing]))) .testimonial:where(:not(:has(.testimonial__body))) {
		display: none;
	}
	.testimonial:where(.testimonial--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.testimonial__body {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
	}
	:where(.testimonial__body) :global(.testimonial__mark) {
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		rotate: 180deg;
		color: var(--so-color-brand);
	}
	:where(.testimonial--tone-inverse) :global(.testimonial__mark) {
		color: var(--so-color-accent);
	}
	.testimonial__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 38em;
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 26em;
		text-wrap: balance;
	}
	.testimonial__attribution {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		margin-block-start: auto;
	}
	.testimonial__byline {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.testimonial__speaker {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.testimonial__disc,
	:where(.testimonial__speaker) :global(.testimonial__portrait) {
		flex-shrink: 0;
		width: calc(4 * var(--so-text-body-size));
		max-width: 32%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 32%;
	}
	.testimonial__disc {
		display: grid;
		place-items: center;
		background: color-mix(in srgb, currentColor 7%, transparent);
	}
	.testimonial__person {
		display: grid;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.testimonial__initials, .testimonial__name {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.testimonial__role, .testimonial__disclosure, .testimonial__credit {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		max-width: 40rem;
	}
	:where(.testimonial--tone-inverse) :global(.testimonial__source) {
		color: var(--so-color-on-inverse);
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure,
	:where(.testimonial--tone-inverse) .testimonial__credit {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
</style>
