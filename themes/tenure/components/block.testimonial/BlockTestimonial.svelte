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
		quote = 'A short passage from a client’s letter in their own words, with their permission.',
		name = '[Agreed name or initials]',
		role = '[Context agreed with the client]',
		portrait = { src: null, alt: '' },
		initials = '',
		sourceLabel = '',
		sourceLink = null,
		disclosure = '[Add the disclosure your practice uses alongside client comments.]',
		showMarks = true,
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

	const empty = $derived(!so_editing && !has(quote));
	const signed = $derived(has(name) || has(role) || has(initials));
</script>

<figure
	class={['testimonial', showMarks && 'testimonial--marks', `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<blockquote class="testimonial__body">
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</blockquote>
		{#if signed || has(sourceLabel) || has(disclosure)}
			<figcaption class={['testimonial__attribution', so_o?.attribution]}>
				{#if signed}
					<div class="testimonial__signature">
						{#if has(portrait)}
							<SoImage image={portrait} eager={so_eager} sizes="auto, 48px" class={['testimonial__portrait', so_o?.portrait]} />
						{:else if has(initials)}
							<span data-so-text={so_text?.('initials')} class="testimonial__initials" aria-hidden={has(name) || undefined}>{initials}</span>
						{/if}
						{#if has(name) || has(role)}
							<div class="testimonial__who">
								{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
								{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if has(sourceLabel)}
					<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="plain" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
				{/if}
				{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
			</figcaption>
		{/if}
	{/if}
</figure>

<style>
	:where(.testimonial) {
		--testimonial-rule: var(--so-color-border);
		--testimonial-mark: var(--so-color-brand);
		--testimonial-quiet: var(--so-color-muted);
		--testimonial-mat: var(--so-color-surface-alt);
	}
	.testimonial {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		overflow-wrap: anywhere;
		margin: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--testimonial-rule);
	}
	.testimonial:where([hidden]) {
		display: none;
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
		--testimonial-mark: var(--so-color-accent);
		--testimonial-quiet: var(--so-color-on-inverse);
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

	:where(.testimonial--marks) .testimonial__quote::before {
		content: open-quote;
		color: var(--testimonial-mark);
	}
	:where(.testimonial--marks) .testimonial__quote::after {
		content: close-quote;
	}
	/* Who said it: the face beside the name and role, the source and disclosure under them. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.testimonial__signature {
		display: flex;
		gap: var(--so-space-sm);
		align-items: center;
	}
	.testimonial__who {
		min-width: 0;
	}
	:where(.testimonial__signature) :global(.testimonial__portrait) {
		display: block;
		flex: none;
		max-width: 30%;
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
		flex: none;
		max-width: 100%;
		width: 3rem;
		min-height: 3rem;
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
		min-width: 0;
		max-width: 100%;
		justify-self: start;
		color: var(--testimonial-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonial__attribution) :global(a.testimonial__source) {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
	@media (hover: hover) {
		:where(.testimonial__attribution) :global(a.testimonial__source:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	:where(.testimonial__attribution) :global(.testimonial__source:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-xs);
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
