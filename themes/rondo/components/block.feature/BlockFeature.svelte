<script>
	/**
	 * Feature: a heavy ink rule over an icon on a square lime tile (or a square-cornered picture), a display-type title
	 * with an optional badge, a short description, and a link pinned to the foot so the links in a row line up. No
	 * card on paper; the muted and dark tones are solid fields.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'pencil',
		image = null,
		title = 'A two-hour brand workshop',
		headingLevel = 'h3',
		badge = 'Fixed fee',
		description = 'We talk through what you make, who buys it and what the current brand gets wrong, then send a written brief within the week.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_media = 'above',
		wholeLink = true,
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	const pictured = $derived(variant_media !== 'icon' && variant_media !== 'none' && has(image));
	const hasCopy = $derived(has(title) || has(badge) || has(description) || (has(linkLabel) && has(link)));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div
	class={['feature', variant_tone !== 'default' && `feature--tone-${variant_tone}`, `feature--${variant_media}`, wholeLink && so_editing !== true && 'feature--linked', so_o?.root, className]}
	hidden={!pictured && !hasCopy && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['feature__layout', pictured && hasCopy && 'feature__layout--paired']}>
		{#if pictured}
			<div class="feature__media">
				<SoImage {image} eager={so_eager} sizes="auto, 100vw" fallbackAlt="" class={['feature__image', so_o?.image]} />
			</div>
		{/if}
		<div class="feature__copy" hidden={!hasCopy && so_editing !== true}>
			{#if !pictured && variant_media !== 'none' && has(icon)}
				<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
			{/if}
			{#if has(title) || has(badge)}
				<div class="feature__title-row">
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
			{#if has(linkLabel)}
				<div class="feature__foot" hidden={!has(link) && so_editing !== true}>
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	.feature {
		position: relative;
		container-type: inline-size;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		width: 100%;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.feature:where(.feature--tone-muted, .feature--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start: 0;
	}
	.feature:where(.feature--tone-muted) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.feature__layout,
	.feature__copy {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: inherit;
		min-inline-size: 0;
	}
	.feature__copy {
		align-items: start;
	}

	/* The picture runs the block's width, square-cornered, under the rule. */
	.feature__media {
		container-type: inline-size;
		margin-block-end: var(--so-space-sm);
		overflow: clip;
		border-radius: 0;
		background: color-mix(in srgb, currentColor 4%, transparent);
	}
	:where(.feature__media) :global(.feature__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	/* A card as wide as a section takes a letterbox picture rather than a tall one. */
	@container (min-width: 720px) {
		:where(.feature__media) :global(.feature__image) {
			aspect-ratio: 21 / 9;
		}
	}
	/* The enclosing block measures the pair. The picture measures its own crop. */
	@container (min-width: 580px) {
		:where(.feature--start, .feature--end) .feature__layout--paired {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		:where(.feature--end) .feature__layout--paired {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
		:where(.feature--end .feature__layout--paired) .feature__media {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.feature--start, .feature--end) .feature__media {
			margin-block-end: 0;
		}
	}
	/* The icon sits on a square lime tile, ink on it on every ground. */
	:where(.feature) :global(.feature__icon) {
		box-sizing: content-box;
		width: 24px;
		height: 24px;
		margin-block-end: var(--so-space-xs);
		padding: var(--so-space-xs);
		background: var(--so-color-accent);
		color: var(--so-color-text);
	}

	.feature__title-row {
		display: flex;
		max-width: 100%;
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
		flex-shrink: 0;
		max-width: 100%;
		min-height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.feature__badge {
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid currentColor;
		border-radius: 0;
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	.feature__description {
		max-width: 34em;
		color: var(--so-surface-ink, var(--so-color-muted));
		text-wrap: pretty;
	}
	:where(.feature--tone-inverse) .feature__description {
		color: var(--so-color-on-inverse);
	}

	/* Pinned to the foot, so the links in a row of cards line up; a 44px target that takes no more room than its line. */
	.feature__foot {
		max-width: 100%;
		margin-block-start: auto;
		padding-block-start: var(--so-space-sm);
	}
	:where(.feature__foot) :global(.feature__link) {
		align-items: last baseline;
		justify-content: start;
		min-height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		padding-inline: 0;
		text-align: start;
	}
	:where(.feature--linked) :global(a.feature__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.feature--linked) :global(a.feature__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.feature--linked) :global(a.feature__link:where(:focus-visible))::before {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	@media (hover: hover) {
		:where(.feature--linked:hover:has(:global(a.feature__link))) .feature__title {
			text-decoration: underline;
			text-decoration-thickness: 0.07em;
			text-underline-offset: 0.14em;
		}
	}
	.feature:where([hidden]),
	.feature__copy:where([hidden]) {
		display: none;
	}
</style>
