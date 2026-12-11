<script>
	/**
	 * Ruled tabs. The move: the tab row is a ruled strip, a strong rule above it and a hairline below, the chosen tab
	 * marked by its bar and its ink, and under it a panel of copy beside a framed picture. Nothing is a card.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern: the first is open until the visitor chooses another, the arrow keys,
	 * Home and End move between them, and a closed panel takes so-state-off rather than leaving the page, so it still
	 * prints and still shows without scripts.
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Who we help',
		heading = 'Three kinds of business we know well',
		headingLevel = 'h2',
		lead = 'Choose the one that sounds most like yours to see how we usually begin.',
		tabIcons = true,
		tabs = [],
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	/** Each panel's heading sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);

	/** The tab the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(tabs, chosen, 0));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => (has(tab.label) ? tab.label : `Tab ${i + 1}`);
</script>

<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['tabs__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['tabs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tabs__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<!-- With no tabs there is no tab list to name, only the section's own words. -->
		{#if has(tabs)}
			<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : 'Tabs'}>
				{#each tabs as tab, i (tab.id)}
					<SoLink
						appearance="plain"
						so_control
						class="tabs__tab"
						role="tab"
						id={tabId(tab)}
						aria-selected={open === tab.id}
						aria-controls={panelId(tab)}
						tabindex={open === tab.id ? 0 : -1}
						onclick={() => (chosen = tab.id)}
						onkeydown={tabKey}
					>
						{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}{label(tab, i)}
					</SoLink>
				{/each}
			</div>
			<div class={['tabs__panels', so_o?.panels]}>
				{#each tabs as tab, i (tab.id)}
					<!-- data-tab-label names the panel where every panel shows at once (in print). -->
					<div
						class={['tabs__panel', open !== tab.id && 'so-state-off']}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class="tabs__content">
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class="tabs__copy" />{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
							{/if}
						</div>
						{#if has(tab.image)}
							<figure class={['tabs__frame', so_o?.frame]}>
								<SoImage image={tab.image} eager={so_eager} sizes="auto, (min-width: 1024px) 600px, 100vw" class={['tabs__image', so_o?.image]} />
							</figure>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground at no specificity. */
	:where(.tabs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tabs {
		--tabs-quiet: var(--so-color-muted);
		--tabs-rule: color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.tabs:where(.tabs--tone-inverse) {
		--tabs-quiet: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}

	.tabs__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tabs__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The gold square before the eyebrow is a mark, never text. */
	.tabs__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.tabs__eyebrow::before {
		content: '';
		flex: none;
		width: 0.5em;
		height: 0.5em;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 0.5em) / 2);
		background: var(--so-color-accent);
	}
	:where(.tabs--tone-inverse) .tabs__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.tabs__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tabs__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--tabs-quiet);
	}

	/* The tab row: a strong rule above, a hairline below, the chosen tab's bar sitting on that hairline. A row too long
	   for the screen scrolls sideways. */
	.tabs__list {
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		gap: var(--so-space-md);
		overflow-x: auto;
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid var(--tabs-rule);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--tabs-quiet);
		display: flex;
		align-items: center;
		flex-shrink: 0;
		min-height: 48px;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: nowrap;
		color: var(--tabs-quiet);
	}
	/* The first label starts on the section's start edge: the tab's own padding hangs out of the row. */
	:where(.tabs__list) :global(.tabs__tab:where(:first-child)) {
		margin-inline-start: calc(-1 * var(--so-space-xs));
	}
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		color: inherit;
		--so-btn-fg: currentColor;
	}

	/* The Panels part. Its split is how many of twelve columns each panel's copy takes beside its picture from tablet
	   up. */
	.tabs__panels {
		--tabs-split: 5;
	}
	.tabs__panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.tabs__title {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--tabs-quiet);
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		margin-block-start: var(--so-space-md);
	}
	/* The picture: a framed print, a hairline and a narrow mat, never stretched. */
	.tabs__frame {
		padding: var(--so-space-xs);
		border: 1px solid var(--tabs-rule);
		border-radius: var(--so-radius-lg);
	}
	:where(.tabs__frame) :global(.tabs__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}

	@media (min-width: 768px) {
		.tabs__panel {
			display: flex;
			gap: var(--so-space-2xl);
		}
		:where(.tabs__panel) > .tabs__content {
			flex: var(--tabs-split) 1 0;
			min-width: 0;
		}
		:where(.tabs__panel) > .tabs__frame {
			flex: calc(12 - var(--tabs-split)) 1 0;
			min-width: 0;
		}
		/* A panel with no picture gives its copy the width of a reading column, not the copy's share. */
		:where(.tabs__panel) > .tabs__content:where(:only-child) {
			flex: 0 1 40rem;
		}
	}
</style>
