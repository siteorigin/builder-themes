<script>
	/**
	 * Tabbed showcase, plain: an eyebrow, a heading and supporting copy, then a list of tabs over their panels, each
	 * panel a heading, rich text, an optional action and a picture. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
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
		eyebrow = 'Our work',
		heading = 'What we do around the home',
		headingLevel = 'h2',
		lead = 'Choose a job type to see how we approach it.',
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
						class={['tabs__panel', so_o?.panel, open !== tab.id && 'so-state-off']}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class="tabs__content">
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelCopy]} />{/if}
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
	/*
	 * Purlin's tabbed showcase: squared tabs on one hairline, the chosen one marked by the base stylesheet's brand
	 * underline, over a panel of copy beside a squared 3:2 picture. The row scrolls sideways when it is too long.
	 */
	:where(.tabs--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.tabs--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.tabs--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --tabs-rule: color-mix(in srgb, currentColor 24%, transparent); --tabs-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.tabs { align-content: center; padding-block: var(--so-space-section); }
	.tabs__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.tabs__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.tabs__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.tabs__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.tabs__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.tabs__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tabs-quiet, var(--so-color-muted));
	}

	.tabs__list { display: flex; flex-wrap: nowrap; align-items: stretch; overflow-x: auto; overscroll-behavior-inline: contain; border-block-end: 1px solid var(--tabs-rule, var(--so-color-border)); scrollbar-width: thin; column-gap: var(--so-space-sm); }
	:where(.tabs__list) :global(.tabs__tab) {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 48px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		max-inline-size: 16em;
		color: var(--tabs-quiet, var(--so-color-muted));
	}
	/* On a phone the tabs wrap onto rows rather than scroll, so no label is cut at the edge or hidden off it. */
	@media (max-width: 599.98px) {
		.tabs__list { flex-wrap: wrap; overflow-x: visible; }
		:where(.tabs__list) :global(.tabs__tab) { flex: 0 1 auto; }
	}
	.tabs__panels { --tabs-split: 5; min-width: 0; }
	.tabs__panel { display: grid; row-gap: var(--so-space-lg); min-width: 0; }
	.tabs__content { display: grid; align-content: center; justify-items: start; gap: var(--so-space-sm); min-width: 0; }
	.tabs__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	:where(.tabs__content) :global(.tabs__copy) { max-width: 32em; color: var(--tabs-quiet, var(--so-color-muted)); }
	:where(.tabs__content) :global(.tabs__action) { padding-block: var(--so-space-sm); padding-inline: 0; }
	:where(.tabs__list) :global(.tabs__tab):where(:first-child) { margin-inline-start: calc(-1 * var(--so-space-xs)); }
	.tabs__frame { margin: 0; min-width: 0; overflow: hidden; border-radius: var(--so-radius-md); background: var(--so-color-surface-alt); }
	:where(.tabs__frame) :global(.tabs__image) { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
	:where(.tabs__frame) :global(img.tabs__image) { display: block; }

	@media (min-width: 768px) {
		.tabs__panel { display: flex; align-items: center; column-gap: var(--so-space-2xl); }
		.tabs__content { flex: var(--tabs-split) 1 0; }
		.tabs__frame { flex: calc(12 - var(--tabs-split)) 1 0; }
		.tabs__content:where(:only-child) { flex: 1 1 auto; max-width: var(--so-container-reading); }
	}
	@media (forced-colors: active) { .tabs__eyebrow::before { background: Highlight; } }
</style>
