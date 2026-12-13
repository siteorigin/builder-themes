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
		quote = 'Choose a line your client has approved that describes a specific moment in the work you did together.',
		name = 'Client name',
		role = 'Role, organisation',
		portrait = { src: null, alt: '' },
		identity = 'auto',
		initials = '',
		sourceLabel = '',
		sourceLink = null,
		disclosure = '',
		showMark = true,
		markColor = 'var(--so-color-accent)',
		so_editing = false,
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

	// Keep the tile in step with the name unless the author has given it letters of its own.
	const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
	const first = (word, count) => Array.from(letters.segment(word), letter => letter.segment).slice(0, count).join('');
	const initialsFor = (name) => {
		const words = String(name ?? '')
			.trim()
			.split(/\s+/)
			.filter(Boolean);
		if (words.length === 0) return '';
		return (words.length > 1 ? first(words[0], 1) + first(words.at(-1), 1) : first(words[0], 2)).toUpperCase();
	};
	const pictured = $derived(identity === 'auto' && has(portrait));
	const monogram = $derived(identity === 'text' || pictured ? '' : has(initials) ? initials : initialsFor(name));
	const byline = $derived(pictured || has(monogram) || has(name) || has(role) || has(sourceLabel));
</script>

{#if has(quote) || so_editing}
<figure
	class={['testimonial', showMark && 'testimonial--marked', `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	style:--quote-mark={markColor}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<blockquote class="testimonial__body">
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</blockquote>
	{/if}
	{#if byline || has(disclosure)}
		<figcaption class={['testimonial__attribution', so_o?.attribution]}>
			{#if byline}
				<div class={['testimonial__byline', so_o?.byline]}>
					{#if pictured}
						<div class={['testimonial__frame', so_o?.frame]}>
							<SoImage image={portrait} eager={so_eager} sizes="auto, 64px" fallbackAlt="" class={['testimonial__portrait', so_o?.portrait]} />
						</div>
					{:else if has(monogram)}
						<div class={['testimonial__initials', so_o?.initials]} aria-hidden={has(name) ? 'true' : undefined}>
							{#if has(initials)}
								<span data-so-text={so_text?.('initials')}>{initials}</span>
							{:else}
								<span>{monogram}</span>
							{/if}
						</div>
					{/if}
					{#if has(name) || has(role)}
						<div class="testimonial__person">
							{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
							{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
						</div>
					{/if}
					{#if has(sourceLabel)}
						<p class={['testimonial__source', so_o?.source]}>
							{#if has(sourceLink)}
								<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class="testimonial__link">{sourceLabel}</SoLink>
							{:else}
								<span data-so-text={so_text?.('sourceLabel')}>{sourceLabel}</span>
							{/if}
						</p>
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
		container: quote / inline-size;
		overflow-wrap: anywhere;
		min-width: 0;
		padding: min(8%, var(--so-space-lg));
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
			padding: min(8%, var(--so-space-xl));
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
	:where(.testimonial--marked) .testimonial__body::before {
		content: '';
		width: var(--so-space-lg);
		height: 2px;
		background: var(--quote-mark);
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
		font-size: clamp(var(--so-text-lead-size), 7.5cqi, var(--so-text-h2-size));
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
	.testimonial__frame {
		overflow: clip;
		flex-shrink: 0;
		max-width: 35%;
		width: 44px;
		min-height: 0;
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonial__frame) :global(.testimonial__portrait) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 24%;
	}
	.testimonial__initials {
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		max-width: 35%;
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
		flex: 1 1 min(12rem, 55%);
		min-width: 0;
	}
	@container quote (width < 13rem) {
		.testimonial__person {
			flex-basis: 100%;
		}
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
	.testimonial__source {
		max-width: 100%;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.testimonial__source) :global(.testimonial__link) {
		min-width: min(44px, 100%);
		max-width: 100%;
		align-items: last baseline;
		justify-content: start;
		min-height: 44px;
		margin-block: min(0px, (1lh - 44px) / 2);
		padding-block: max(0px, (44px - 1lh) / 2);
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
</style>
