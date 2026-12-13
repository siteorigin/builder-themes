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
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const source = $derived(parseEmbedUrl(url));
	const valid = $derived(!!source);
	const name = $derived(has(title) ? title : source?.host || '');
	const reserve = $derived(size === 'fixed' ? Math.min(1600, Math.max(100, height)) : 0);
	const framed = $derived(variant_view === 'default');
	const action = $derived(has(actionLabel) && has(actionLink));
	const shown = $derived(valid || action || has(notes) || so_editing);
	const empty = $derived(!shown);
</script>

<div
	class={['embed-block', `embed-block--tone-${variant_tone}`, so_o?.root, className]}
	style:--embed-block-ratio={size === 'fixed' ? 'auto' : size.replace(':', ' / ')}
	style:--embed-block-height={reserve + 'px'}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if framed && (valid || so_editing)}
		<EmbedFrame {url} title={name} {size} {height} {clickToLoad} class={['embed-block__frame', so_o?.frame]} />
	{:else if source}
		<div class={['embed-block__external', so_o?.external]}>
			<SoLink link={{ href: source.src }} appearance="text" class={['embed-block__open', so_o?.title]}>
				<span data-so-text={so_text?.('title')}>{name}</span>
			</SoLink>
			{#if name !== source.host}<bdi class="embed-block__host">{source.host}</bdi>{/if}
		</div>
	{:else if so_editing}
		<p class="embed-block__caption">Enter an address to link to the service.</p>
	{/if}
	{#if valid && has(caption)}
		<p data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</p>
	{/if}
	{#if has(notes) || action}
		<div class={['embed-block__details', so_o?.details]}>
			{#if has(notes)}
				<SoRichText data-so-text={so_text?.('notes')} value={notes} class={['embed-block__notes', so_o?.notes]} />
			{/if}
			{#if action}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['embed-block__link', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	:where(.embed-block) {
		--embed-block-mark: var(--so-color-brand);
		--embed-block-rule: var(--so-color-border);
		--embed-block-quiet: var(--so-color-muted);
	}
	:where(.embed-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-block--tone-card, .embed-block--tone-inverse) {
		padding: min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-sm);
	}
	:where(.embed-block--tone-card) {
		border: 1px solid var(--embed-block-rule);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.embed-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--embed-block-mark: var(--so-color-accent);
		--embed-block-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--embed-block-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.embed-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		margin: 0;
	}
	/* Empty placements must also stay out of flex and grid layouts on export. */
	.embed-block:where([hidden]) {
		display: none;
	}
	:where(.embed-block) :global(.embed-block__frame) {
		--so-radius-lg: var(--so-radius-sm);
	}
	/* The runtime sizes its frame inline. Before a visitor opens it, put
	   the reserved space and the Show button in one grid cell. The taller
	   of the two wins, including on short players and at larger text sizes.
	   The actual frame keeps the size set in the inspector. */
	@media screen {
		.embed-block :global(div:where(.embed-block__frame > :first-child:not(:has(iframe)))) {
			container-type: normal;
			height: auto !important;
			aspect-ratio: auto !important;
			min-height: 0;
		}
		.embed-block :global(div:where(.embed-block__frame > :first-child:has(> button)))::before {
			content: '';
			grid-area: 1 / 1;
			align-self: start;
			width: 100%;
			aspect-ratio: var(--embed-block-ratio);
			min-height: var(--embed-block-height);
		}
		.embed-block :global(:where(.embed-block__frame > div:first-child) > button),
		.embed-block :global(:where(.embed-block__frame > div:first-child) > div) {
			grid-area: 1 / 1;
			position: static;
			height: auto;
			overflow: visible;
		}
	}
	.embed-block__external {
		display: flex;
		align-items: flex-start;
		flex-direction: column;
		padding-block-start: var(--so-space-sm);
		gap: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
	}
	:where(.embed-block__external) :global(.embed-block__open) {
		min-height: 44px;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.embed-block__host {
		color: var(--embed-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.embed-block__caption {
		max-width: 44em;
		white-space: pre-line;
		color: var(--embed-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.embed-block__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--embed-block-rule);
	}
	:where(.embed-block__details) :global(.embed-block__notes) {
		max-width: var(--so-container-reading);
	}
	:where(.embed-block) :global(.embed-block__link) {
		min-height: 44px;
		max-width: 100%;
	}
</style>
