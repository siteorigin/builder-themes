<script>
	/** A shelf item with a real destination and a short label that can grow to multiple lines. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'scissors',
		image = { src: null, alt: '' },
		title = 'At the repair counter',
		headingLevel = 'h3',
		badge = 'In store',
		description = 'Show us a seam that has come loose or a zip that catches. We’ll look at the piece and talk through the repair.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'shelf',
		variant_shape = 'portrait',
		wholeCard = true,
		showIcon = true,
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

	const linked = $derived(has(link) && has(linkLabel));
	const copy = $derived(has(title) || has(badge) || has(description) || linked);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['feature', `feature--tone-${variant_tone}`, 'feature--layout-' + variant_layout, 'feature--shape-' + variant_shape, wholeCard && linked && 'feature--linked', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<div class={['feature__media', so_o?.media]}>
			<SoImage {image} eager={so_eager} sizes="auto, 100vw" fallbackAlt="" class={['feature__image', so_o?.image]} />
		</div>
	{:else if copy && showIcon && has(icon)}
		<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
	{/if}
	{#if copy}
		<div class="feature__copy">
			{#if has(title) || has(badge)}
				<div class={['feature__title-row', so_o?.titleRow]}>
					{#if has(title)}
						<svelte:element data-so-text={so_text?.('title')} this={headingLevel} class={['feature__title', so_o?.title]}>{title}</svelte:element>
					{/if}
					{#if has(badge)}
						<p class="feature__badge-line"><span data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</span></p>
					{/if}
				</div>
			{/if}
			{#if has(description)}
				<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>
			{/if}
			{#if linked}
				<div class="feature__foot">
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.feature {
		--feature-share: 36;
		container: shop-card / inline-size;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	:global(:where(html:not([data-so-editing]))) .feature:where(:not(:has(.feature__media, .feature__copy))) {
		display: none;
	}
	.feature:where(.feature--layout-panel) {
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		background: var(--so-color-surface);
	}
	.feature:where(.feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.feature__media {
		overflow: hidden;
		min-width: 0;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.feature__media) :global(.feature__image) {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	:where(.feature--shape-square) :global(.feature__image) {
		aspect-ratio: 1;
	}
	:where(.feature--shape-wide) :global(.feature__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.feature) :global(.feature__icon) {
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) :global(.feature__icon) {
		color: var(--so-color-accent);
	}
	.feature__copy {
		display: flex;
		flex-direction: column;
		flex: 1;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	:where(.feature--layout-shelf) .feature__copy {
		padding-block-end: var(--so-space-sm);
	}
	:where(.feature--layout-shelf:not(.feature--tone-default)) .feature__copy,
	:where(.feature--layout-shelf:not(.feature--tone-default)) :global(.feature__icon) {
		margin-inline: var(--so-space-sm);
	}
	:where(.feature--layout-shelf:not(.feature--tone-default)) :global(.feature__icon),
	:where(.feature--layout-shelf:not(.feature--tone-default)) .feature__copy:where(:only-child) {
		margin-block-start: var(--so-space-sm);
	}
	.feature:where(.feature--layout-row) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		padding: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.feature:where(.feature--layout-row:has(.feature__media + .feature__copy)) {
		grid-template-columns: minmax(0, calc(var(--feature-share) * 1%)) minmax(0, 1fr);
	}
	:where(.feature--layout-row) .feature__media {
		align-self: start;
	}
	:where(.feature--layout-row) .feature__copy {
		align-self: center;
	}
	/* A wide shelf item keeps the product in view. */
	@container shop-card (min-width: 38rem) {
		:where(.feature--layout-shelf) :global(.feature__image) {
			max-height: 32rem;
			object-fit: contain;
		}
	}
	.feature__title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	.feature__title {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* One line of the title tall, so the badge sits level with its first line, beside it or wrapped below. */
	.feature__badge-line {
		display: flex;
		align-items: center;
		min-width: 0;
		max-width: 100%;
		min-height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.feature__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
		border-radius: var(--so-radius-sm);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.feature--tone-inverse) .feature__badge {
		color: var(--so-color-accent);
	}

	.feature__description {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.feature--tone-inverse) .feature__description {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.feature__foot {
		margin-block-start: auto;
	}
	:where(.feature__foot) :global(.feature__link) {
		min-height: 44px;
	}
	:where(.feature--tone-inverse) :global(.feature__link) {
		color: var(--so-color-on-inverse);
	}
	.feature--linked {
		position: relative;
		isolation: isolate;
	}
	:global(:where(html:not([data-so-editing]))) :where(.feature--linked) :global(.feature__link)::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset: 0;
	}
	:where(.feature--linked) :global(.feature__link:where(:focus-visible)) {
		outline: none;
	}
	.feature--linked:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -2px;
	}
	@media (hover: hover) {
		:where(.feature--linked:hover) .feature__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
