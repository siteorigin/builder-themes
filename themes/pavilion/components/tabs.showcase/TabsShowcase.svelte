<script>
	/**
	 * Tabbed showcase, in Pavilion's language: the tabs as a ruled row on a hairline (the base stylesheet's tab list marks
	 * the chosen tab with a bar on it) over their panels, all one white panel: each panel a heading, rich text, an
	 * optional action and a picture beside the copy. The row scrolls sideways on a phone rather than wrapping.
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
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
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
	/**
	 * Each panel's heading sits one level below the section's heading (Heading 6 at most), or at the
	 * heading's own level when the section has no heading, so the outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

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
			<div class="tabs__showcase so-surface">
				<div class="tabs__rail">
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
				</div>
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab, i (tab.id)}
						<!-- data-tab-label names the panel where every panel shows at once (in print). -->
						<div
							class={['tabs__panel', !has(tab.image) && 'tabs__panel--text', open !== tab.id && 'so-state-off']}
							id={panelId(tab)}
							role="tabpanel"
							aria-labelledby={tabId(tab)}
							tabindex="0"
							data-tab-label={label(tab, i)}
						>
							<div class={['tabs__content', so_o?.panelCopy]}>
								{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
								{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelText]} />{/if}
								{#if has(tab.actionLabel)}
									<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
								{/if}
							</div>
							{#if has(tab.image)}
								<figure class={['tabs__frame', so_o?.frame]}>
									<SoImage image={tab.image} eager={so_eager} sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw" class={['tabs__image', so_o?.image]} />
								</figure>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.tabs {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
	}
	.tabs:where(.tabs--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tabs:where(.tabs--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.tabs__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tabs__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.tabs__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tabs--tone-inverse) .tabs__eyebrow {
		color: var(--so-color-accent);
	}
	.tabs__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: break-word;
	}
	.tabs__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* One white panel on a hairline: the tab row on its own rule, then the chosen tab's panel. */
	.tabs__showcase {
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	/*
	 * The rule the chosen tab's bar sits on. Tabs that don't fit wrap onto another line, and a label too long for the
	 * panel wraps within its tab, so the rail never runs wider than the screen.
	 */
	.tabs__rail {
		padding-inline: var(--so-space-md);
		border-block-end: 1px solid var(--so-color-border);
	}
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		margin-block-end: -1px;
		margin-inline: calc(-1 * var(--so-space-xs));
	}
	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--so-color-muted);
		display: flex;
		align-items: center;
		flex: 0 1 auto;
		min-width: 0;
		max-width: 100%;
		min-height: 48px;
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
		color: var(--so-color-muted);
	}
	@media (min-width: 768px) {
		.tabs__rail {
			padding-inline: var(--so-space-lg);
		}
		.tabs__list {
			gap: var(--so-space-md);
		}
	}

	/* The Panels part. Its split is how many of twelve columns each panel's copy takes beside its picture from tablets up. */
	.tabs__panels {
		--tabs-split: 5;
		padding: var(--so-space-lg) var(--so-space-md);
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
		min-width: 0;
	}
	.tabs__title {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: break-word;
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		margin-block-start: var(--so-space-sm);
	}
	.tabs__frame {
		min-width: 0;
		margin: 0;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}

	@media (min-width: 768px) {
		.tabs__panels {
			padding: var(--so-space-xl) var(--so-space-lg);
		}
		.tabs__panel {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-xl);
		}
		:where(.tabs__panel > .tabs__content) {
			flex: var(--tabs-split) 1 0;
		}
		:where(.tabs__panel > .tabs__frame) {
			flex: calc(12 - var(--tabs-split)) 1 0;
		}
		/* A panel with no picture keeps its copy to a reading width rather than the whole panel. */
		:where(.tabs__panel--text) > .tabs__content {
			flex: 1 1 0;
		}
	}
	@media (min-width: 1024px) {
		.tabs__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* From tablets the open panel is two joined cells: the copy in the middle of its own, the picture to the board's edges. */
	@media (min-width: 768px) {
		.tabs__panels {
			padding: 0;
		}
		.tabs__panel {
			align-items: stretch;
			gap: 0;
		}
		.tabs__content {
			justify-content: center;
			padding: var(--so-space-xl);
		}
		:where(.tabs__frame) :global(.tabs__image) {
			height: 100%;
			aspect-ratio: 3/2;
			border-radius: 0;
		}
	}
</style>
