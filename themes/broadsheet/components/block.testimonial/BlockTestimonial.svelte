<script>
	/**
	 * Broadsheet's testimonial is a letter to the editor: the words in the reading face with no quotation marks or box,
	 * and its signature (the name in small capitals, the town from the role field, and a small 4:5 portrait or the
	 * initials on a square of grey paper when there are any) set in a narrow rail at the letter's end, level with its
	 * closing lines, as a paper signs a letter off. Where it first ran and the disclosure follow under the letter in
	 * small print. In a narrow column the signature comes under the letter, on the end of its measure. The featured
	 * size sets the letter at the standfirst's size.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		quote = 'Your essay on the Market Street stalls got the early mornings exactly right. My father sold apples there for forty years, and he would have read it twice and argued with the second half.',
		name = 'Nora Whitcombe',
		role = 'Harbor City',
		portrait = { src: null, alt: '' },
		initials = '',
		source = '',
		sourceLink = null,
		disclosure = 'Printed with the writer’s permission.',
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

	const signed = $derived(has(portrait) || has(initials) || has(name) || has(role));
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
	{#if signed || has(source) || has(disclosure)}
		<figcaption class="testimonial__attribution">
			{#if signed}
				<div class={['testimonial__identity', so_o?.attribution]}>
					{#if has(portrait)}
						<span class={['testimonial__frame', so_o?.frame]}>
							<SoImage image={portrait} eager={so_eager} sizes="auto, 10rem" class={['testimonial__portrait', so_o?.portrait]} />
						</span>
					{:else if has(initials)}
						<span data-so-text={so_text?.('initials')} class={['testimonial__initials', so_o?.initials]}>{initials}</span>
					{/if}
					{#if has(name) || has(role)}
						<div class="testimonial__signature">
							{#if has(name)}<p data-so-text={so_text?.('name')} class={['testimonial__name', so_o?.name]}>{name}</p>{/if}
							{#if has(role)}<p data-so-text={so_text?.('role')} class={['testimonial__role', so_o?.role]}>{role}</p>{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if has(source)}
				<SoLink data-so-text={so_text?.('source')} link={sourceLink} appearance="link" class={['testimonial__source', so_o?.source]}>{source}</SoLink>
			{/if}
			{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonial__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
		</figcaption>
	{/if}
</figure>

<style>
	/* The rail collapses until the letter has room for a signature alongside. */
	.testimonial {
		display: grid;
		grid-template-columns: minmax(0, max-content) auto;
		grid-template-rows: repeat(3, auto);
		justify-content: start;
		width: 100%;
		margin: 0;
		container-type: inline-size;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.testimonial:where(.testimonial--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.testimonial:where(.testimonial--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonial__body {
		grid-column: 1 / -1;
		margin: 0;
	}
	.testimonial__quote {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: pre-line;
		text-wrap: pretty;
	}
	.testimonial__quote:where(.testimonial--size-featured *) {
		font-family: var(--so-text-lead-family);
		font-size: max(var(--so-text-lead-size), var(--so-text-h3-size));
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}

	/* Keep name and town together even when the portrait is much taller than both lines. */
	.testimonial__attribution {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
	}
	.testimonial__identity {
		display: flex;
		align-items: start;
		justify-self: end;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--so-space-xs);
		max-width: 100%;
		text-align: end;
	}
	.testimonial__identity:where(.testimonial__body + * > *) {
		margin-block-start: var(--so-space-md);
	}
	.testimonial__frame {
		flex: none;
		width: 3rem;
		max-width: 100%;
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-sm);
		overflow: hidden;
	}
	:where(.testimonial__frame) > :global(.testimonial__portrait) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.testimonial__initials {
		display: grid;
		place-items: center;
		min-width: min(100%, 2.75rem);
		width: max-content;
		max-width: 100%;
		aspect-ratio: 1;
		padding-inline: var(--so-space-xs);
		background-color: color-mix(in srgb, currentColor 8%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.testimonial__signature {
		max-width: min(100%, 34em);
	}
	.testimonial__name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-caps: all-small-caps;
		text-wrap: balance;
	}
	.testimonial__role:where(.testimonial__name + *) {
		margin-block-start: var(--so-space-2xs);
	}
	.testimonial__role,
	.testimonial__disclosure,
	:where(.testimonial__attribution) > :global(.testimonial__source) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.testimonial__disclosure {
		max-width: var(--so-container-reading);
		font-style: italic;
		white-space: pre-line;
	}
	:where(.testimonial__attribution) > :global(a.testimonial__source) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-width: 100%;
		color: var(--so-color-brand);
	}
	:where(.testimonial--tone-inverse) .testimonial__role,
	:where(.testimonial--tone-inverse) .testimonial__disclosure,
	:where(.testimonial--tone-inverse) :global(.testimonial__source) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.testimonial--tone-inverse) :global(a.testimonial__source) {
		color: var(--so-color-on-inverse);
	}
	.testimonial__disclosure:where(:not(:first-child), .testimonial__body + * > *),
	:where(.testimonial__body + .testimonial__attribution, .testimonial__attribution:has(> .testimonial__identity)) > :global(.testimonial__source) {
		margin-block-start: var(--so-space-md);
	}
	.testimonial__disclosure:where(:global(.testimonial__source) + *) {
		margin-block-start: var(--so-space-2xs);
	}

	/* The caption shares the letter's first row so the signature can meet its last line.
	   The space over the quote stays selectable and directly editable. */
	@container (width >= 44rem) {
		.testimonial__body {
			grid-column: 1;
			grid-row: 1;
		}
		.testimonial__attribution:where(.testimonial__body + *) {
			grid-row: 1 / -1;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			pointer-events: none;
		}
		.testimonial__attribution > :global(*) {
			pointer-events: auto;
		}
		.testimonial__identity:where(.testimonial__body + * > *) {
			grid-column: 2;
			grid-row: 1;
			place-self: end start;
			justify-content: start;
			max-width: min(18rem, 36cqi);
			margin-block-start: 0;
			margin-inline-start: var(--so-space-xl);
			text-align: start;
		}
		:where(.testimonial__body + .testimonial__attribution) > :global(.testimonial__source) {
			grid-column: 1;
			grid-row: 2;
		}
		.testimonial__disclosure:where(.testimonial__body + * > *) {
			grid-column: 1;
			grid-row: 3;
		}
	}
</style>
