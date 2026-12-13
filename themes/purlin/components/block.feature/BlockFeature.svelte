<script>
	/**
	 * Feature card: a picture, or an icon when there is none, then a title with an optional badge, a short
	 * description and an optional link. It has nothing around it for the column, slot or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'wrench',
		image = { src: null, alt: '' },
		title = 'Tap repairs',
		headingLevel = 'h3',
		badge = 'Kitchen and bathroom',
		description = 'Tell us which tap is dripping and whether water is coming from the spout or the base.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_shape = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['feature', `feature--tone-${variant_tone}`, `feature--shape-${variant_shape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<div class="feature__frame">
			<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
		</div>
	{:else if has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if has(title)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
	{/if}
	{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(linkLabel) && (so_editing || link?.href)}
		<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
	{/if}
</div>

<style>
	/*
	 * Purlin's feature: one service or point as a squared, hairline-ruled block. A work picture in a 3:2 frame at the top
	 * (or a square icon tile when there is none), an Archivo title, one short line, a plain text link. A badge is a
	 * small marked label, never a promise.
	 */
	.feature { background-color: var(--so-color-surface); color: var(--so-color-text); }
	.feature:where(.feature--tone-muted) { background-color: var(--so-color-surface-alt); }
	.feature:where(.feature--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.feature { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-sm); min-width: 0; padding: var(--so-space-lg); border-radius: var(--so-radius-md); }
	.feature--tone-default { border: 1px solid var(--so-color-border); }
	.feature--tone-inverse { border: 1px solid color-mix(in srgb, currentColor 24%, transparent); }
	.feature__frame { order: -2; width: 100%; overflow: hidden; border-radius: var(--so-radius-sm); }
	:where(.feature) :global(.feature__image) { display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: var(--so-radius-sm); }
	:where(.feature--shape-square) :global(.feature__image) { aspect-ratio: 1; }
	:where(.feature--shape-wide) :global(.feature__image) { aspect-ratio: 16 / 9; }
	:where(.feature) :global(.feature__icon) {
		order: -2;
		box-sizing: content-box;
		width: 1.5rem;
		height: 1.5rem;
		padding: var(--so-space-sm);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) :global(.feature__icon) { border-color: color-mix(in srgb, currentColor 28%, transparent); background: transparent; color: var(--so-color-accent); }
	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.feature__badge {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) .feature__badge { color: var(--so-color-on-inverse); }
	.feature__badge::before { content: ''; flex: none; width: 0.6em; height: 0; border-block-start: 0.6em solid var(--so-color-accent); }
	.feature__description { max-width: 36em; line-height: var(--so-text-body-line-height); color: var(--so-color-muted); }
	:where(.feature--tone-inverse) .feature__description { color: var(--so-color-on-inverse); }
	:where(.feature) :global(.feature__link) { margin-block-start: var(--so-space-2xs); padding-inline: 0; }
</style>
