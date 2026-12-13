<script>
	/** A calendar, form or player. Keep the alternative contact route outside the
	 * frame so it also works before loading the service and when scripts are off.
	 */
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		caption = '',
		notes = [],
		actionLabel = '',
		actionLink = null,
		variant_view = 'default',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const source = $derived(parseEmbedUrl(url));
	const valid = $derived(!!source);
	const name = $derived(has(title) ? title : has(heading) ? heading : source?.host || '');
	const reserve = $derived(size === 'fixed' ? Math.min(1600, Math.max(100, height)) : 0);
	const framed = $derived(variant_view === 'default');
	const action = $derived(has(actionLabel) && has(actionLink));
	const shown = $derived(valid || action || has(notes) || so_editing);
	const empty = $derived(!hasIntro && !shown);
</script>

<section
	class={['embed', !empty && 'so-section', `embed--tone-${variant_tone}`, `embed--layout-${variant_layout}`, so_o?.root, className]}
	style:--embed-ratio={size === 'fixed' ? 'auto' : size.replace(':', ' / ')}
	style:--embed-height={reserve + 'px'}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['embed__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['embed__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown}
			<div class={['embed__card', so_o?.media]}>
				{#if framed && (valid || so_editing)}
					<EmbedFrame {url} title={name} {size} {height} {clickToLoad} class={['embed__frame', so_o?.frame]} />
				{:else if source}
					<div class={['embed__external', so_o?.external]}>
						<SoLink link={{ href: source.src }} appearance="text" class={['embed__open', so_o?.title]}>
							<span data-so-text={so_text?.('title')}>{name}</span>
						</SoLink>
						{#if name !== source.host}<bdi class="embed__host">{source.host}</bdi>{/if}
					</div>
				{:else if so_editing}
					<p class="embed__caption">Enter an address to link to the service.</p>
				{/if}
				{#if valid && has(caption)}
					<p data-so-text={so_text?.('caption')} class={['embed__caption', so_o?.caption]}>{caption}</p>
				{/if}
				{#if has(notes) || action}
					<div class={['embed__details', so_o?.details]}>
						{#if has(notes)}
							<SoRichText data-so-text={so_text?.('notes')} value={notes} class={['embed__notes', so_o?.notes]} />
						{/if}
						{#if action}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['embed__link', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
		:where(.embed) {
		--embed-mark: var(--so-color-brand);
		--embed-quiet: var(--so-color-muted);
		--embed-rule: var(--so-color-border);
	}
	:where(.embed--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.embed--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.embed--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--embed-mark: var(--so-color-accent);
		--embed-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--embed-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.embed {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		container: embed / inline-size;
	}
	.embed__inner {
		--embed-split: 4;
		display: grid;
		align-items: start;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	.embed__intro {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 40em;
	}
	.embed__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--gallery-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.embed__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.embed__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.embed__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	@container embed (min-width: 56rem) {
		:where(.embed--layout-default) .embed__inner:where(:has(.embed__intro + .embed__card)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--embed-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			max-width: var(--so-container-content);
		}
	}
	.embed__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.embed:where([hidden]) {
		display: none;
	}
	:where(.embed__card) :global(.embed__frame) {
		--so-radius-lg: var(--so-radius-sm);
	}
	/* The runtime sizes its frame inline. Before a visitor opens it, put
	   the reserved space and the Show button in one grid cell. The taller
	   of the two wins, including on short players and at larger text sizes.
	   The actual frame keeps the size set in the inspector. */
	@media screen {
		.embed__card :global(div:where(.embed__frame > :first-child:not(:has(iframe)))) {
			container-type: normal;
			height: auto !important;
			aspect-ratio: auto !important;
			min-height: 0;
		}
		.embed__card :global(div:where(.embed__frame > :first-child:has(> button)))::before {
			content: '';
			grid-area: 1 / 1;
			align-self: start;
			width: 100%;
			aspect-ratio: var(--embed-ratio);
			min-height: var(--embed-height);
		}
		.embed__card :global(:where(.embed__frame > div:first-child) > button),
		.embed__card :global(:where(.embed__frame > div:first-child) > div) {
			grid-area: 1 / 1;
			position: static;
			height: auto;
			overflow: visible;
		}
	}
	.embed__external {
		display: flex;
		align-items: flex-start;
		flex-direction: column;
		padding-block-start: var(--so-space-sm);
		gap: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
	}
	:where(.embed__external) :global(.embed__open) {
		min-height: 44px;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.embed__host {
		color: var(--embed-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.embed__caption {
		max-width: 44em;
		white-space: pre-line;
		color: var(--embed-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.embed__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--embed-rule);
	}
	:where(.embed__details) :global(.embed__notes) {
		max-width: var(--so-container-reading);
	}
	:where(.embed__card) :global(.embed__link) {
		min-height: 44px;
		max-width: 100%;
	}
</style>
