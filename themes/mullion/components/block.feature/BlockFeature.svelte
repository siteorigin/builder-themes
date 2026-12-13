<script>
	/**
	 * A single service on the surrounding ground or on its own. Hang a picture
	 * in a fixed frame, with a small mark taking its place when there is no file.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		showIcon = true,
		icon = 'file-text',
		image = { src: null, alt: '' },
		title = 'A fixed fee, agreed first',
		headingLevel = 'h3',
		badge = '',
		description = 'We agree on the work, timing and cost in writing before we begin.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_fit = 'cover',
		variant_shape = 'landscape',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};
	const sizes = $derived(so_eager ? '100vw' : 'auto, 100vw');
	const ratio = $derived(variant_shape === 'upright' ? 4 / 5 : variant_shape === 'square' ? 1 : 3 / 2);
	const shown = $derived(has(title) || has(badge) || has(description) || has(image) || (has(linkLabel) && has(link)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	// Only a block that paints its own background starts a new colour scheme.
	const ground = $derived(variant_tone === 'default' ? 'plain' : `tone-${variant_tone}`);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div hidden={!shown && !so_editing} class={['feature', `feature--fit-${variant_fit}`, `feature--shape-${variant_shape}`, `feature--${ground}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<div class={['feature__frame', so_o?.frame]}>
			<SoImage {image} eager={so_eager} sizes={variant_fit === 'contain' ? sizes : cropped(image, ratio, sizes)} class={['feature__image', so_o?.image]} />
		</div>
	{:else if showIcon && has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if has(title)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
	{/if}
	{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(linkLabel)}
		<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
	{/if}
</div>

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.feature:where(:not([hidden])) {
		display: flex;
	}
	.feature {
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
	}
	.feature:where(.feature--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		padding: var(--so-space-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.feature__frame {
		width: 100%;
		margin-block-end: var(--so-space-xs);
		overflow: clip;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
	}
	:where(.feature--shape-square) .feature__frame {
		aspect-ratio: 1;
	}
	:where(.feature--shape-upright) .feature__frame {
		aspect-ratio: 4 / 5;
	}
	:where(.feature--fit-contain) .feature__frame {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.feature__frame) :global(.feature__image) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: inherit;
		object-position: inherit;
		border-radius: inherit;
	}
	:where(.feature) :global(.feature__icon) {
		width: 1.5em;
		height: 1.5em;
		margin-block-end: var(--so-space-xs);
		opacity: 0.78;
	}
	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The badge is a caption under the title: small, quiet, sentence case. */
	.feature__badge {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.78;
	}
	.feature__description {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		opacity: 0.78;
	}
	/* A text link keeps a 44px target and gives the room back with a negative margin, so rows keep their rhythm. */
	:where(.feature) :global(.feature__link) {
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		margin-block: 0 calc(-1 * var(--so-space-xs));
		align-self: flex-start;
	}
	:where(.feature--plain) :global(.feature__link) {
		color: inherit;
		outline-color: currentColor;
	}
</style>
