<script>
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'A guest’s words about their stay.',
		name = 'Guest name',
		role = 'Room and month of stay',
		portrait = { src: null, alt: '' },
		initials = 'GN',
		sourceLabel = '',
		sourceLink = null,
		disclosure = 'Sample quotation.',
		variant_size = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	const source = $derived(has(sourceLabel) && (has(sourceLink) || so_editing));
	const mark = $derived(has(portrait) || has(initials));
</script>

{#if has(quote) || so_editing}
	<figure
		class={['testimonial', `testimonial--size-${variant_size}`, variant_tone === 'plain' ? 'testimonial--plain' : `testimonial--tone-${variant_tone}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		{#if has(quote)}
			<blockquote class="testimonial__body">
				<p data-so-text={so_text?.('quote')} class={['testimonial__quote', so_o?.quote]}>{quote}</p>
			</blockquote>
		{/if}
		{#if mark || has(name) || has(role) || source || has(disclosure)}
			<figcaption class={['testimonial__attribution', mark && 'testimonial__attribution--mark', so_o?.attribution]}>
				{#if has(portrait)}
					<div class="testimonial__portrait-frame">
						<SoImage image={portrait} eager={so_eager} sizes="auto, 100vw" class={['testimonial__portrait', so_o?.portrait]} />
					</div>
				{:else if has(initials)}
					<span data-so-text={so_text?.('initials')} class="testimonial__initials">{initials}</span>
				{/if}
				{#if has(name) || has(role) || source}
					<div class="testimonial__byline">
						{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
						{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
						{#if source}
							<SoLink data-so-text={so_text?.('sourceLabel')} link={sourceLink} appearance="text" class={['testimonial__source', so_o?.source]}>{sourceLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
			</figcaption>
		{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.testimonial {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		container-type: inline-size;
		margin: 0;
		--testimonial-rule: var(--so-color-border);
		--testimonial-muted: var(--so-color-muted);
		--testimonial-accent: var(--so-color-brand);
	}
	.testimonial:where(.testimonial--plain) {
		--testimonial-rule: color-mix(in srgb, currentColor 26%, transparent);
		--testimonial-muted: currentColor;
		--testimonial-accent: currentColor;
		color: inherit;
	}
	.testimonial:where(.testimonial--tone-default) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--testimonial-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.testimonial:where(.testimonial--tone-muted) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--testimonial-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--testimonial-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--testimonial-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--testimonial-accent: var(--so-color-accent);
	}

	.testimonial__body {
		margin: 0;
	}
	/* The quotation hangs from a rule at the reading edge. */
	.testimonial__quote {
		padding-inline-start: var(--so-space-md);
		border-inline-start: 2px solid var(--testimonial-accent);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.testimonial--size-featured) .testimonial__quote {
		max-width: 32ch;
		padding-inline-start: var(--so-space-lg);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonial__attribution {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		align-content: start;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--testimonial-rule);
	}
	.testimonial__portrait-frame {
		justify-self: start;
		overflow: clip;
		max-inline-size: 100%;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonial__portrait-frame) :global(.testimonial__portrait) {
		inline-size: 3.5rem;
		max-inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		width: 3.5rem;
		max-width: 100%;
		min-height: 3.5rem;
		border: 1px solid var(--testimonial-rule);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		text-align: center;
	}
	@container (min-width: 15rem) {
		.testimonial__attribution:where(.testimonial__attribution--mark) {
			grid-template-columns: fit-content(32%) minmax(0, 1fr);
		}
		.testimonial__portrait-frame,
		.testimonial__initials {
			align-self: start;
		}
	}
	.testimonial__byline {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-xs);
	}
	.testimonial__name {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.testimonial__role {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--testimonial-muted);
	}
	:where(.testimonial__byline) :global(.testimonial__source) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		min-width: min(100%, 44px);
		display: inline-flex;
		align-items: center;
		align-self: start;
		justify-self: start;
		min-height: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
	.testimonial__disclosure {
		grid-column: 1 / -1;
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--testimonial-muted);
	}
</style>
