<script>
	/** Buying advice for a column or the full width of a shelf. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'ruler',
		eyebrow = '',
		heading = 'Between two sizes?',
		headingLevel = 'h3',
		text = 'Measure a shirt you already own. If you plan to wear a jumper underneath, leave a little extra room.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'note',
		appearance = 'primary',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const linked = $derived(has(actionLabel) && has(actionLink));
	const words = $derived(has(eyebrow) || has(heading) || has(text));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['callout', `callout--tone-${variant_tone}`, `callout--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if words || linked}
		{#if variant_layout === 'note' && has(icon)}
			<div class={['callout__gutter', so_o?.icon]}>
				<div class="callout__icon-line"><SoIcon name={icon} class="callout__icon" /></div>
				<div class="callout__rail"></div>
			</div>
		{/if}
		<div class={['callout__content', so_o?.content]}>
			{#if words}
				<div class="callout__words">
					{#if has(eyebrow)}<p class={['callout__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{@render prose(text)}</p>{/if}
				</div>
			{/if}
			{#if linked}
				<SoLink {appearance} data-so-text={so_text?.('actionLabel')} link={actionLink} class={['callout__action', appearance === 'text' && 'callout__action--text', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* On a note the icon heads a fine rule the height of the words. */
	.callout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow-wrap: anywhere;
		gap: var(--so-space-xs) var(--so-space-sm);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-lg);
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
		color: var(--so-color-text);
	}
	.callout:where(:has(.callout__gutter)) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	:global(:where(html:not([data-so-editing]))) .callout:where(:not(:has(.callout__content))) {
		display: none;
	}
	.callout:where(.callout--layout-line) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.callout:where(.callout--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.callout:where(.callout--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.callout__eyebrow {
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.callout--tone-inverse) .callout__eyebrow {
		color: var(--so-color-accent);
	}

	.callout__gutter {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-2xs);
		color: var(--so-color-brand);
	}
	:where(.callout--tone-inverse) .callout__gutter {
		color: var(--so-color-accent);
	}
	/* One line of the heading tall, so the icon sits level with its first line. */
	.callout__icon-line {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.callout__rail {
		flex-grow: 1;
		width: 1px;
		margin-block-end: var(--so-space-2xs);
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, currentColor 18%, transparent);
	}

	.callout__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.callout__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.callout__text {
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.callout--tone-inverse) .callout__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	:where(.callout__content) :global(.callout__action) {
		margin-block-start: var(--so-space-md);
	}
	.callout__words {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	:where(.callout--tone-inverse) :global(.callout__action--text) {
		color: var(--so-color-on-inverse);
	}
	:where(.callout__content) :global(.callout__action:where(:only-child)) {
		margin-block-start: 0;
	}
	@container (width < 30rem) {
		:where(.callout__content) :global(.callout__action:where(:not(.callout__action--text))) {
			width: 100%;
		}
	}
	@container (min-width: 36rem) {
		:where(.callout--layout-strip) .callout__content {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			gap: var(--so-space-lg);
		}
		:where(.callout--layout-strip) :global(.callout__action:where(:not(:only-child))) {
			margin-block-start: 0;
			max-width: 42%;
			flex-shrink: 0;
		}
	}
</style>
