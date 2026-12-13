<script>
	/**
	 * Feature, Bramwell: a hanging-rule item. Without a box, one ink hairline runs over the picture or icon, the title
	 * (with its badge as a small square tag on the same line), a short description and a text link, so a few sit side by
	 * side as ruled columns rather than as cards. Set a picture, number or icon above or alongside the copy.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'file-text',
		image = { src: null, alt: '' },
		media = 'auto',
		imageShape = 'auto',
		number = '01',
		title = 'A written scope',
		headingLevel = 'h3',
		badge = 'Fixed fee',
		description = 'Before work starts, we send you one page setting out the work, the fee and the timetable.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'stacked',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
	const pictured = $derived(media === 'auto' && has(image));
	const numbered = $derived(media === 'number' && has(number));
	const symbol = $derived(!pictured && (media === 'auto' || media === 'icon') && has(icon));
	const labelled = $derived(has(linkLabel) && (has(link) || so_editing));
	const linkedTitle = $derived(has(link) && has(title) && !labelled);
	const copy = $derived(has(title) || has(badge) || has(description) || labelled);
	const ratio = $derived(['1/1', '3/2', '4/3', '3/4', '16/9'].includes(imageShape) ? imageShape :
		imageShape === 'original' ? 'auto' : undefined);

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if copy || pictured || so_editing}
<div
	class={['feature', variant_tone === 'default' ? 'feature--open' : `feature--tone-${variant_tone}`, so_o?.root, className]}
	style:--feature-ratio={ratio}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div
		class={['feature__row', so_o?.row, pictured && 'feature__row--picture',
			copy && (pictured || numbered || symbol) && variant_layout === 'beside' && 'feature__row--beside']}
	>
		{#if pictured}
			<div class={['feature__media', so_o?.media]}>
				<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
			</div>
		{:else if numbered}
			<p data-so-text={so_text?.('number')} class={['feature__number', so_o?.number]}>{number}</p>
		{:else if symbol}
			<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
		{/if}
		{#if copy}
			<div class={['feature__body', so_o?.body]}>
				{#if has(title) || has(badge)}
					<div class="feature__head">
						{#if has(title)}
							<svelte:element this={headingLevel} class={['feature__title', so_o?.title]}>
								{#if linkedTitle}
									<SoLink {link} appearance="plain" class={['feature__link', so_o?.link]} data-so-text={so_text?.('title')}>{title}<span aria-hidden="true" class="feature__go"></span></SoLink>
								{:else}
									<span data-so-text={so_text?.('title')}>{title}</span>
								{/if}
							</svelte:element>
						{/if}
						{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
					</div>
				{/if}
				{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
				{#if labelled}
					<div class="feature__foot">
						<SoLink {link} appearance="plain" class={['feature__link', so_o?.link]} data-so-text={so_text?.('linkLabel')}>{linkLabel}<span aria-hidden="true" class="feature__go"></span></SoLink>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>
{/if}

<style>
	/* The open column shares its parent's colour, including on a dark surface. */
	.feature {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		container: feature / inline-size;
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.feature:where(.feature--open) {
		padding: var(--so-space-md) var(--so-space-2xs) var(--so-space-2xs);
		border-block-start: 1px solid currentColor;
	}
	.feature:where(:not(.feature--open)) {
		padding: var(--so-space-md) min(8%, var(--so-space-lg)) var(--so-space-lg);
		border-radius: var(--so-radius-md);
		color: var(--so-color-text);
	}
	.feature:where(.feature--tone-card) {
		background: var(--so-color-surface);
		border: var(--so-border-default);
	}
	.feature:where(.feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.feature:where(.feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.feature__row {
		--feature-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm) var(--so-space-lg);
		flex-grow: 1;
	}
	.feature__row:where(:has(> :nth-child(2))) {
		grid-template-rows: auto 1fr;
	}
	.feature__media {
		align-self: start;
		overflow: clip;
		border-radius: var(--so-radius-md);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	:where(.feature__media) :global(.feature__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: var(--feature-ratio, var(--feature-crop, 3 / 2));
		object-fit: cover;
	}
	@container feature (min-width: 28rem) {
		.feature__row:where(.feature__row--beside) {
			grid-template-rows: auto;
			grid-template-columns: fit-content(25%) minmax(0, 1fr);
		}
		.feature__row:where(.feature__row--beside.feature__row--picture) {
			grid-template-columns: calc((100% - var(--so-space-lg)) * var(--feature-share) / 12) minmax(0, 1fr);
			--feature-crop: 1;
		}
		:where(.feature__row--beside.feature__row--picture) .feature__body {
			align-self: center;
		}
	}
	@container feature (min-width: 45rem) {
		.feature__row:where(:not(.feature__row--beside)) {
			--feature-crop: 21 / 9;
		}
		.feature__row:where(.feature__row--beside) {
			--feature-crop: 3 / 2;
		}
	}
	.feature__number {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		font-size: var(--so-text-h3-size);
		font-variant-numeric: tabular-nums;
	}
	:where(.feature__row) :global(.feature__icon) {
		width: 1.5em;
		height: 1.5em;
	}
	.feature__body {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-sm);
	}
	.feature__head {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	.feature__title {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* A small square tag beside the title, wrapping under it when the line is short. */
	.feature__badge {
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.feature:not(.feature--open)) :is(.feature__badge, .feature__number),
	:where(.feature:not(.feature--open)) :global(.feature__icon) {
		color: var(--so-color-brand);
	}
	:where(.feature--tone-inverse) :is(.feature__badge, .feature__number),
	:where(.feature--tone-inverse) :global(.feature__icon) {
		color: var(--so-color-accent);
	}

	.feature__description {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.feature:not(.feature--open)) .feature__description {
		color: var(--so-color-muted);
	}
	:where(.feature--tone-inverse) .feature__description {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* Either the title or the label carries one link across the card. The focus ring
	   sits just inside its edges so it survives a clipped parent. */
	.feature__foot {
		margin-block-start: auto;
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.feature__body) :global(.feature__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		padding-inline-end: calc(var(--so-space-xs) + 1em);
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
		color: inherit;
	}
	:where(.feature__body) :global(a.feature__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.feature__body) :global(.feature__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.feature__body) :global(.feature__link:where(:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	/* The arrow is a box of its own, so no underline reaches it. It counts
	   no width, so it keeps to the last word's line, and draws in the room
	   the link keeps at its end. */
	.feature__go::after {
		content: '→';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
	}
	.feature__go:where(:dir(rtl))::after,
	:global(:where(html[dir="rtl"])) .feature__go::after {
		content: '←';
	}
	@media (hover: hover) {
		:where(.feature__body) :global(a.feature__link:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
</style>
