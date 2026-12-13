<script>
	/** A single feature with an optional screen or icon, a mono tag and a next step. */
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
		pictureFit = 'contain',
		variant_layout = 'default',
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
	const showLink = $derived(has(linkLabel) && (so_editing || has(link)));
	const showCopy = $derived(has(title) || has(description) || showLink);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if so_editing || showCopy || has(image)}
<div
	class={['feature', `feature--tone-${variant_tone}`, `feature--layout-${variant_layout}`, pictureFit === 'contain' && 'feature--contain', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="feature__content">
		{#if has(image)}
			<div class={['feature__frame', so_o?.frame]}>
				<SoImage {image} eager={so_eager} sizes="auto, 100vw" class={['feature__image', so_o?.image]} />
			</div>
		{:else if has(icon)}
			<div class="feature__icon-cell">
				<SoIcon name={icon} class={['feature__icon', so_o?.icon]} />
			</div>
		{/if}
		{#if showCopy || has(badge) || so_editing}
			<div class="feature__copy">
				{#if has(badge)}<p data-so-text={so_text?.('badge')} class={['feature__badge', so_o?.badge]}>{badge}</p>{/if}
				{#if has(title)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('title')} class={['feature__title', so_o?.title]}>{title}</svelte:element>
				{/if}
				{#if has(description)}<p data-so-text={so_text?.('description')} class={['feature__description', so_o?.description]}>{@render prose(description)}</p>{/if}
				{#if showLink}
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['feature__link', so_o?.link]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</div>
{/if}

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
		container-type: inline-size;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--feature-rule);
	}

	/* One rule on the page, a padded panel on a soft or dark ground. */
	.feature:where(.feature--tone-muted, .feature--tone-inverse) {
		padding: var(--so-space-lg);
		border: 1px solid var(--feature-line);
		border-radius: var(--so-radius-lg);
	}

	.feature__content {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-sm);
		column-gap: var(--so-space-md);
	}
	.feature__copy {
		display: contents;
	}
	.feature__frame,
	.feature__copy > :global(:where(*)) {
		grid-column: 1 / -1;
		min-width: 0;
	}
	.feature__frame {
		align-self: start;
		min-height: 0;
		aspect-ratio: 3 / 2;
		overflow: clip;
		border: 1px solid var(--feature-line);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
	}
	:where(.feature--tone-inverse) .feature__frame {
		box-shadow: none;
	}
	:where(.feature__frame) :global(.feature__image) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.feature--contain) :global(.feature__image) {
		object-fit: contain;
	}
	.feature__icon-cell {
		display: flex;
		align-items: start;
		grid-column: 1;
		grid-row: 1;
	}
	:where(.feature__icon-cell) :global(.feature__icon) {
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		color: var(--feature-mark);
	}
	.feature__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The badge is a mono tag: above the title, or at the end of the icon's row. */
	.feature__badge {
		justify-self: start;
		max-width: 100%;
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
	:where(.feature__icon-cell + .feature__copy) .feature__badge {
		grid-row: 1;
		grid-column: 2;
		justify-self: end;
		align-self: start;
	}
	.feature__description {
		max-width: 48em;
		color: var(--feature-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.feature__content) :global(.feature__link) {
		display: inline-flex;
		justify-self: start;
		align-items: center;
		min-width: min(100%, 2.75rem);
		max-width: 100%;
		min-height: max(44px, 2.75rem);
	}
	/* A side illustration yields the whole row to the copy in narrow slots. */
	@container (min-width: 25rem) {
		:where(.feature--layout-beside) .feature__content:where(:has(> .feature__frame:not(:only-child))) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:where(.feature--layout-beside) .feature__frame:where(:not(:only-child)) {
			grid-column: 1;
		}
		:where(.feature--layout-beside) .feature__copy:where(:not(:only-child)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			row-gap: var(--so-space-sm);
			min-width: 0;
		}
		:where(.feature--layout-beside) .feature__badge {
			grid-column: 1;
			justify-self: start;
			align-self: start;
		}
	}
</style>
