<script>
	/**
	 * Testimonial: one client's words set in display type under a heavy ink rule, with who said them in the label face
	 * (a square portrait, or their initials on a lime tile), an optional link to where the quote first appeared, and a
	 * disclosure line at the foot. No card on paper; the featured size sets the quote larger for a section of its own.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Illustrative quote: replace it with your client’s own words, about what changed once the work was live.',
		name = 'Sample Client',
		role = 'Role, company',
		portrait = null,
		initials = 'SC',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'A sample testimonial: replace it with a client’s own words, used with their permission.',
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

	const hasSpeaker = $derived(has(portrait) || has(initials) || has(name) || has(role));
</script>

<figure
	class={['testimonial', `testimonial--size-${variant_size}`, variant_tone !== 'default' && `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<blockquote class="testimonial__body">
		<SoIcon name="quote" class="testimonial__mark" />
		<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
	</blockquote>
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
									sizes="48px"
									fallbackAlt=""
									class={['testimonial__portrait', so_o?.portrait]}
								/>
							{:else if has(initials)}
								<div class="testimonial__disc"><span data-so-text={so_text?.('initials')} class="testimonial__initials">{initials}</span></div>
							{/if}
							{#if has(name) || has(role)}
								<div class="testimonial__person">
									{#if has(name)}<p data-so-text={so_text?.('name')} class="testimonial__name">{name}</p>{/if}
									{#if has(role)}<p data-so-text={so_text?.('role')} class="testimonial__role">{role}</p>{/if}
								</div>
							{/if}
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
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.testimonial:where(.testimonial--size-featured) {
		gap: var(--so-space-xl);
		padding-block-end: var(--so-space-xl);
	}
	.testimonial:where(.testimonial--tone-muted),
	.testimonial:where(.testimonial--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start: 0;
	}
	@media (min-width: 768px) {
		.testimonial:where(.testimonial--size-featured:is(.testimonial--tone-muted, .testimonial--tone-inverse)) {
			padding: var(--so-space-xl);
		}
	}
	.testimonial:where(.testimonial--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonial__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* The icon's closing mark, turned to open the quote. */
	:where(.testimonial__body) :global(.testimonial__mark) {
		width: 24px;
		height: 24px;
		rotate: 180deg;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.testimonial--tone-inverse .testimonial__body) :global(.testimonial__mark) {
		color: var(--so-color-accent);
	}
	:where(.testimonial--size-featured .testimonial__body) :global(.testimonial__mark) {
		width: 32px;
		height: 32px;
	}
	.testimonial__quote {
		max-width: 26em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}

	/* Who said it sits at the card's foot, so the attributions in a row of cards line up. */
	.testimonial__attribution {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin-block-start: auto;
	}
	.testimonial__byline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-lg);
	}
	.testimonial__speaker {
		display: flex;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.testimonial__speaker) :global(.testimonial__portrait) {
		align-self: start;
		flex-shrink: 0;
		width: 48px;
		min-height: 0;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		border-radius: 0;
	}
	.testimonial__disc {
		display: flex;
		align-items: center;
		align-self: start;
		justify-content: center;
		flex-shrink: 0;
		width: 48px;
		height: 48px;
		border-radius: 0;
		background: var(--so-color-accent);
	}
	/* Ink on the lime tile, whatever ground the quote stands on. */
	.testimonial__initials {
		color: var(--so-color-text);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.testimonial__person {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
	}
	.testimonial__name {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.testimonial__role {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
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
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure {
		color: var(--so-color-on-inverse);
	}
</style>
