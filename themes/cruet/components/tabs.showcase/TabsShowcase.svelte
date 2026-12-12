<script>
	/**
	 * Tabbed showcase, Cruet's way: the tabs read like a menu's section headings (Fraunces labels along a dotted baseline,
	 * the chosen one marked by a rust bar), over a panel of copy beside a 4:3 picture on a paper mat. The move: the tab
	 * row as a menu's section index.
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
		eyebrow = 'How to eat with us',
		heading = 'Three ways to share a table',
		headingLevel = 'h2',
		lead = 'Sitting down tonight, taking something home or planning for a crowd: choose the one that fits.',
		tabIcons = true,
		tabs,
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
	/** Each panel's heading sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});

	/** The tab the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(tabs, chosen, 0));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => (has(tab.label) ? tab.label : `Tab ${i + 1}`);
</script>

<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['tabs__inner', 'so-container', so_o?.container]}>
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
						class={['tabs__panel', !has(tab.image) && 'tabs__panel--plain', open !== tab.id && 'so-state-off', so_o?.panel]}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class="tabs__content">
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}
								<div class="tabs__words">
									<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelCopy]} />
								</div>
							{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.panelAction]}>{tab.actionLabel}</SoLink>
							{/if}
						</div>
						{#if has(tab.image)}
							<figure class={['tabs__frame', so_o?.frame]}>
								<SoImage image={tab.image} eager={so_eager} sizes="100vw" class={['tabs__image', so_o?.image]} />
							</figure>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The section head: eyebrow, heading and lead, unruled (the masthead rule is kept for a page's key heads). */
	.tabs__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.tabs__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.tabs__heading {
		margin: 0;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tabs__lead {
		margin: 0;
		margin-block-start: var(--so-space-xs);
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.tabs--tone-inverse) .tabs__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* The tab row: section labels on a dotted baseline. The base stylesheet draws the chosen tab's bar at its foot. */
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		/* The tab's own inset (the base stylesheet's) is pulled back so the first label starts on the page's edge. */
		margin-inline-start: calc(var(--so-space-xs) * -1);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		display: inline-flex;
		align-items: center;
		min-block-size: 3rem;
		padding-block: var(--so-space-sm);
		gap: var(--so-space-xs);
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
		color: var(--so-color-muted);
		cursor: pointer;
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		color: inherit;
	}
	:where(.tabs__list) :global(.so-link__icon) {
		color: var(--so-color-olive, var(--so-color-muted));
		inline-size: 1em;
		block-size: 1em;
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.so-link__icon) {
		color: var(--so-color-accent);
	}

	/*
	 * The Panels' split: how many of twelve columns each panel's copy takes beside its picture. Stacked on a phone,
	 * side by side from tablet up. A panel with no picture lets its copy run the width of a reading column.
	 */
	.tabs__panels {
		--tabs-split: 5;
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 45%, transparent);
	}
	.tabs__panel {
		display: grid;
		gap: var(--so-space-xl);
	}
	.tabs__content {
		display: grid;
		gap: var(--so-space-md);
		align-content: start;
		justify-items: start;
		min-width: 0;
	}
	.tabs__title {
		margin: 0;
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
	}
	/* The copy fills its side, and keeps its own measure inside it. */
	.tabs__words {
		justify-self: stretch;
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-inline-size: 34em;
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse .tabs__content) :global(.tabs__copy) {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	:where(.tabs__content) :global(.tabs__action) {
		padding-inline: 0;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
	}
	@media (min-width: 768px) {
		.tabs__panel {
			display: flex;
			align-items: flex-start;
			gap: var(--so-space-2xl);
		}
		.tabs__panel > :where(.tabs__content) {
			flex: var(--tabs-split) 1 0;
		}
		.tabs__panel > :where(.tabs__frame) {
			flex: calc(12 - var(--tabs-split)) 1 0;
			min-width: 0;
		}
	}

	/* No picture: the heading in a rail beside the copy, as a menu section sets its title beside its dishes. */
	@media (min-width: 768px) {
		:where(.tabs__panel--plain) .tabs__content {
			grid-template-columns: minmax(0, calc(var(--tabs-split) * 1fr)) minmax(0, calc((12 - var(--tabs-split)) * 1fr));
			column-gap: var(--so-space-2xl);
		}
		:where(.tabs__panel--plain .tabs__content) > :where(.tabs__title) {
			grid-column: 1;
			grid-row: 1 / span 3;
		}
		:where(.tabs__panel--plain .tabs__content) > :global(*:not(.tabs__title)) {
			grid-column: 2;
		}
	}

	/* The picture: 4:3 on a thin paper mat. */
	.tabs__frame {
		margin: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.tabs--tone-inverse) .tabs__frame {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.tabs__frame) :global(.tabs__image) {
		inline-size: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.tabs__frame) :global(.tabs__image:where(.so-img--placeholder)) {
		border: 1px dotted color-mix(in srgb, currentColor 30%, transparent);
	}
	:where(.tabs__frame) :global(.tabs__image:where(.so-img--placeholder) svg) {
		opacity: 0.55;
	}
</style>
