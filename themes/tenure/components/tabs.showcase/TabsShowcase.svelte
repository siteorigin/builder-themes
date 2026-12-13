<script>
	/**
	 * A ruled index of tabs: the labels sit on one hairline like the tabs of a ledger's dividers, the chosen one carried
	 * by a short bar in the brand colour, and under them the open panel: a serif heading, text and a link beside a
	 * picture mounted in a linen mat, its corners square. Marks before the labels are off unless asked for.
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
		heading = 'Advice shaped to where you are',
		headingLevel = 'h2',
		lead = 'The questions change with the stage of life you are in. Choose the one closest to yours.',
		tabIcons = false,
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
						class={['tabs__tab', so_o?.tab]}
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
						<div class={['tabs__content', so_o?.tabCopy]}>
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.tabTitle]}>{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.tabText]} />{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
							{/if}
						</div>
						{#if has(tab.image)}
							<figure class={['tabs__frame', so_o?.frame]}>
								<SoImage image={tab.image} eager={so_eager} sizes="(min-width: 768px) 55vw, 100vw" class={['tabs__image', so_o?.image]} />
							</figure>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.tabs {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.tabs) {
		--tabs-mark: var(--so-color-brand);
		--tabs-mat: var(--so-color-surface-alt);
		--tabs-rule: var(--so-color-border);
	}
	:where(.tabs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tabs-mat: var(--so-color-background);
	}
	:where(.tabs--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tabs-mark: var(--so-color-accent);
		--tabs-mat: color-mix(in srgb, currentColor 8%, transparent);
		--tabs-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.tabs__inner {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.tabs__intro {
		max-width: 44rem;
	}
	.tabs__eyebrow {
		color: var(--tabs-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.tabs__eyebrow) + .tabs__heading {
		margin-block-start: var(--so-space-xs);
	}
	.tabs__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tabs__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The labels on one hairline; on a phone they scroll sideways rather than wrap. */
	.tabs__list {
		display: flex;
		gap: var(--so-space-lg);
		overflow-x: auto;
		scrollbar-width: none;
		border-block-end: 1px solid var(--tabs-rule);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		display: inline-flex;
		flex: none;
		align-items: center;
		min-height: 44px;
		padding-inline: 0;
		color: color-mix(in srgb, currentColor 72%, transparent);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		white-space: nowrap;
	}
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		color: inherit;
	}
	:where(.tabs__list) :global(.tabs__tab::after) {
		inset-inline: 0;
	}

	.tabs__panel {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.tabs__title {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* The mount: a linen mat inside a hairline, the picture square-cornered within it. */
	.tabs__frame {
		min-width: 0;
		margin: 0;
		padding: var(--so-space-md);
		border: 1px solid var(--tabs-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--tabs-mat);
	}
	:where(.tabs__frame) :global(.tabs__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	.tabs__panels {
		--tabs-split: 5;
	}
	@media (min-width: 768px) {
		.tabs__panel {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-grid-gutter);
		}
		.tabs__content {
			flex: var(--tabs-split) 1 0;
		}
		.tabs__frame {
			flex: calc(12 - var(--tabs-split)) 1 0;
		}
	}
</style>
