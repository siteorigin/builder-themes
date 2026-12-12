<script>
	/**
	 * Feature card, plain: a picture, or an icon when there is none, then a title with an optional badge, a short
	 * description and an optional link. Its tone is a modifier class for the theme to design, and it has nothing around
	 * it for the column, slot or design it is placed in. It keeps the contract and carries no design: redesign it in the
	 * theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'list-checks',
		image = { src: null, alt: '' },
		title = 'Assign every task',
		headingLevel = 'h3',
		badge = 'New',
		description = 'Give each task one owner and a date, so everyone can see who has it and when it is due.',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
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

<div class={['feature', `feature--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(image)}
		<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
	{:else if has(icon)}
		<div class="feature__icon-cell">
			<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
		</div>
	{/if}
	{#if has(title)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
	{/if}
	{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
	{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
	{#if has(link) && has(linkLabel)}
		<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
	{/if}
</div>

<style>
	:where(.feature) {
		--feature-muted: var(--so-color-muted);
		--feature-line: var(--so-color-border);
		--feature-mark: var(--so-color-brand);
		--feature-rule: var(--so-color-text);
	}
	:where(.feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--feature-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--feature-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--feature-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--feature-mark: var(--so-color-accent);
		--feature-rule: var(--so-color-on-inverse);
	}

	.feature {
		padding-block: var(--so-space-section);
	}
	.feature__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.feature {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-content: start;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--feature-rule);
	}

	/* On a soft or dark ground the block is a panel on it; on the page it is a ruled run with no box. */
	:where(.feature--tone-muted, .feature--tone-inverse) {
		padding: var(--so-space-lg);
		border: 1px solid var(--feature-line);
		border-radius: var(--so-radius-lg);
		border-block-start-color: var(--feature-line);
	}

	:where(.feature--tone-muted, .feature--tone-inverse) {
		padding-block-start: var(--so-space-lg);
	}
	:where(.feature) :global(.feature__image) {
		order: -2;
		grid-column: 1 / -1;
	}
	:where(.feature) :global(.feature__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		margin-block-end: var(--so-space-md);
		border: 1px solid var(--feature-line);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.feature) :global(.feature__image:where(.so-img--placeholder)) {
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: none;
		color: var(--feature-muted);
	}
	:where(.feature) :global(.feature__image:where(.so-img--placeholder))::after {
		content: 'Image';
		content: 'Image' / '';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.feature__icon-cell {
		display: flex;
		flex-direction: column;
		align-items: start;
		order: -2;
		grid-row: 1;
		grid-column: 1;
	}
	:where(.feature__icon-cell) :global(.feature__icon) {
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		margin-block-end: var(--so-space-md);
		color: var(--feature-mark);
	}
	.feature__title {
		grid-column: 1 / -1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The badge is a mono tag: above the title, or at the end of the icon's row. */
	.feature__badge {
		order: -1;
		grid-column: 1 / -1;
		justify-self: start;
		margin-block-end: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border: 1px solid var(--feature-line);
		border-radius: var(--so-radius-sm);
		color: var(--feature-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	:where(.feature:has(> .feature__icon-cell)) .feature__badge {
		grid-row: 1;
		grid-column: 2;
		justify-self: end;
		align-self: start;
		order: -2;
	}
	.feature__description {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-xs);
		color: var(--feature-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.feature) :global(.feature__link) {
		grid-column: 1 / -1;
		justify-self: start;
		margin-block-start: var(--so-space-md);
		margin-inline-start: -1px;
	}
	@media (any-pointer: coarse) {
		:where(.feature) :global(.feature__link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}
</style>
