<script>
	/** One quotation with its source and a disclosure below the signature. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'At our Monday meeting we used to read out the list of tasks. Now we open the board and talk about the two that need a hand.',
		name = 'Sample customer',
		role = 'Operations lead',
		portrait = { src: null, alt: '' },
		initials = 'SC',
		source = '',
		sourceLink = null,
		disclosure = 'Sample quote. Replace it with your customer’s words and credit them with permission.',
		variant_size = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

{#if so_editing || has(quote)}
<figure
	class={['testimonial', `testimonial--size-${variant_size}`, `testimonial--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<blockquote class="testimonial__body">
			<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
		</blockquote>
	{/if}
	{#if has(portrait) || has(initials) || has(name) || has(role) || has(source) || has(disclosure)}
		<figcaption class={['testimonial__attribution', so_o?.attribution]}>
			{#if has(portrait) || has(initials)}
				<div class={['testimonial__portrait-cell', so_o?.portrait]}>
					{#if has(portrait)}
						<SoImage image={portrait} eager={so_eager} sizes="auto, 100vw" class={['testimonial__portrait', so_o?.image]} />
					{:else}
						<span data-so-text={so_text?.('initials')} class="testimonial__initials" aria-hidden={has(name) ? true : undefined}>{initials}</span>
					{/if}
				</div>
			{/if}
			{#if has(name) || has(role) || has(source)}
				<div class="testimonial__who">
					{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
					{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
					{#if has(source)}
						<p class={['testimonial__source', so_o?.source]}>
							{#if has(sourceLink)}
								<SoLink link={sourceLink} data-so-text={so_text?.('source')} appearance="plain" class="testimonial__link">{source}</SoLink>
							{:else}
								<span data-so-text={so_text?.('source')}>{source}</span>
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
		min-width: 0;
		container-type: inline-size;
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
	/* A featured quote keeps the chosen ground when placed on a different one. */
	.testimonial--size-featured {
		gap: var(--so-space-lg);
		border: 0;
	}
	.testimonial--size-featured:where(.testimonial--tone-default) {
		background-color: var(--so-color-background);
	}
	:where(.testimonial--size-featured) .testimonial__attribution {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--testimonial-line);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 34em;
		font-size: clamp(var(--so-text-lead-size), 5.5cqi, calc(var(--so-text-lead-size) * 1.45));
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/* The signature: a mark at the start, the name and role beside it, the source link and the disclosure under. */
	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md);
	}
	.testimonial__attribution > :where(.testimonial__disclosure) { grid-column: 1 / -1; }
	.testimonial__attribution:where(:has(> .testimonial__portrait-cell):has(> .testimonial__who)) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	.testimonial__portrait-cell {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		width: 3rem;
		max-width: 100%;
		aspect-ratio: 1;
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonial__portrait-cell) :global(.testimonial__portrait) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		text-align: center;
		line-height: var(--so-text-eyebrow-line-height);
		background: var(--testimonial-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--testimonial-muted);
	}
	.testimonial__who { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; }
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
	.testimonial__source {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonial-muted);
	}
	:where(.testimonial__source) :global(.testimonial__link) {
		display: inline-flex;
		align-items: center;
		min-height: max(44px, 2.75rem);
		min-width: min(100%, 2.75rem);
		max-width: 100%;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	/* A sample or provenance note, set as the small print it is. */
	.testimonial__disclosure:where(:not(:only-child)) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--testimonial-line);
	}
	.testimonial__disclosure {
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--testimonial-muted);
	}
	@container (max-width: 14rem) {
		.testimonial__attribution:where(:has(> .testimonial__portrait-cell):has(> .testimonial__who)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
