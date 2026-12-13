<script>
	/**
	 * Underlined tabs: a row of sans tab labels over a hairline, one panel at a time.
	 *
	 * The strong move: the tabs are plain sans labels on a single hairline, the open one marked by the theme's
	 * underline and full-strength ink (never colour alone, and `aria-selected` for the rest), over a panel of serif text
	 * beside a picture of a consistent shape. Panels without a picture keep a reading
	 * measure.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern: one opens first, the visitor chooses another, the arrow keys,
	 * Home and End move between them, and a closed panel takes so-state-off rather than leaving the page, so it still
	 * prints and still shows without scripts.
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Browse by subject',
		heading = 'Three things we keep looking at',
		headingLevel = 'h2',
		lead = 'Every piece in the magazine is filed under one of them. Choose a subject to see what it covers.',
		tabIcons = false,
		tabs,
		firstTab = 1,
		tabsLabel = 'Subjects',
		imageShape = 'auto',
		showWholeImage = false,
		variant_layout = 'default',
		so_oi,
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// One level below the section's heading, or the heading's own level when none is shown, so the outline skips none.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);

	/** The tab the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = (tab) => has(tab.actionLabel) && (has(tab.actionLink) || so_editing);
	const words = (tab) => has(tab.heading) || has(tab.copy) || action(tab);
	const shown = (tab) => words(tab) || has(tab.image);
	const panels = $derived(Array.isArray(tabs) ? tabs.filter(shown) : []);
	const multiple = $derived(panels.length > 1);
	const open = $derived(activeItem(panels, chosen, Math.max(0, Math.trunc(firstTab) - 1)));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : String(panels.indexOf(tab) + 1);
</script>

{#if hasIntro || panels.length || so_editing}
	<section
		class={[
			'tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`,
			`tabs--shape-${imageShape}`, showWholeImage && 'tabs--whole', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['tabs__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['tabs__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tabs__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<!-- With no tabs there is no tab list to name, only the section's own words. -->
			{#if panels.length}
				<div class={['tabs__tabs']}>
					{#if multiple}
						<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : has(tabsLabel) ? tabsLabel : 'Tabs'}>
							{#each tabs as tab (tab.id)}
								{#if shown(tab)}
									<SoLink
										data-so-text={has(tab.label) ? so_text?.('tabs.label', tab.id) : undefined}
										appearance="plain"
										so_control
										class={['tabs__tab', so_o?.tab, so_oi?.[tab.id]?.tab]}
										role="tab"
										id={tabId(tab)}
										aria-selected={open === tab.id}
										aria-controls={panelId(tab)}
										tabindex={open === tab.id ? 0 : -1}
										onclick={() => (chosen = tab.id)}
										onkeydown={tabKey}
									>
										{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}{label(tab)}
									</SoLink>
								{/if}
							{/each}
						</div>
					{:else if has(panels[0].label) && panels[0].label !== panels[0].heading}
						<p class="tabs__single" data-so-text={so_text?.('tabs.label', panels[0].id)}>{panels[0].label}</p>
					{/if}
					<div class={['tabs__panels', so_o?.panels]}>
						{#each tabs as tab (tab.id)}
							{#if shown(tab)}
								<!-- One remaining panel reads as a stand-alone article. Only tabs need
								     a labelled, focusable panel and its printed heading. -->
								<div
									class={[
										'tabs__panel', !has(tab.image) && 'tabs__panel--bare', !words(tab) && 'tabs__panel--art',
										open !== tab.id && 'so-state-off', so_o?.panel, so_oi?.[tab.id]?.panel
									]}
									{...(multiple ? {
										id: panelId(tab), role: 'tabpanel', 'aria-labelledby': tabId(tab),
										tabindex: 0, 'data-tab-label': label(tab)
									} : {})}
								>
									{#if words(tab)}
										<div class={['tabs__content', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}>
											{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.title, so_oi?.[tab.id]?.title]}>{tab.heading}</svelte:element>{/if}
											{#if has(tab.copy)}
												<div class={['tabs__copy', so_o?.body, so_oi?.[tab.id]?.body]}>
													<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} />
												</div>
											{/if}
											{#if action(tab)}
												<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.action, so_oi?.[tab.id]?.action]}>{tab.actionLabel}</SoLink>
											{/if}
										</div>
									{/if}
									{#if has(tab.image)}
										<figure class={['tabs__frame', so_o?.frame, so_oi?.[tab.id]?.frame]}>
											<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes="(min-width: 48rem) 66vw, 100vw" class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
										</figure>
									{/if}
								</div>
							{/if}
						{/each}
					</div>
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.tabs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--tabs-rule: var(--so-color-border);
		--tabs-muted: var(--so-color-muted);
		--tabs-kicker: var(--so-color-brand);
	}
	:where(.tabs--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tabs-rule: var(--so-color-border);
		--tabs-muted: var(--so-color-muted);
		--tabs-kicker: var(--so-color-brand);
	}
	:where(.tabs--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tabs-rule: color-mix(in srgb, currentColor 30%, transparent);
		--tabs-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--tabs-kicker: var(--so-color-accent);
	}

	.tabs {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.tabs__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.tabs__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.tabs__single,
	.tabs__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--tabs-kicker);
	}
	.tabs__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.tabs__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/* One hairline under the whole row; the open tab's bar (the theme's) sits over it. */
	.tabs__list {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		/* The tabs carry their own padding; pulled back so the first label starts on the section's edge. */
		margin-inline: calc(-1 * var(--so-space-xs));
	}
	.tabs__list::before {
		content: '';
		position: absolute;
		inset-inline: var(--so-space-xs);
		inset-block-end: 0;
		border-block-end: 1px solid var(--tabs-rule);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--tabs-muted);
	}
	/*
	 * The Panels' split: how many of twelve columns each panel's copy takes beside its picture. Stacked below tablet;
	 * from there, each takes its share of what the gap leaves.
	 */
	.tabs__panels {
		--tabs-split: 5;
	}
	.tabs__panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		padding-block-start: var(--so-space-xl);
	}
	.tabs__content {
		display: grid;
		justify-items: start;
		align-content: start;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.tabs__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.tabs__copy {
		max-width: 30em;
	}

	/* A text link keeps a 44px target. */
	:where(.tabs__content) :global(.tabs__action:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
	}
	.tabs__frame {
		min-width: 0;
		margin: 0;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}

	@container (min-width: 48rem) {
		.tabs__panel {
			display: flex;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.tabs__panel) > .tabs__content {
			flex: var(--tabs-split) 1 0;
		}
		:where(.tabs__panel) > .tabs__frame {
			flex: calc(12 - var(--tabs-split)) 1 0;
		}
		/* No picture: the text keeps a reading measure at the start. */
		:where(.tabs__panel--bare) > .tabs__content {
			flex: 0 1 40em;
		}
	}

	.tabs__single {
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-xs);
	}
	:where(.tabs--layout-media-first) .tabs__frame {
		order: -1;
	}
	:where(.tabs--layout-stacked) .tabs__panel {
		display: grid;
		max-inline-size: var(--so-container-reading);
	}
	:where(.tabs__panel--art) .tabs__frame {
		max-inline-size: var(--so-container-reading);
	}
	:where(.tabs--shape-square .tabs__frame) :global(.tabs__image) {
		aspect-ratio: 1;
	}
	:where(.tabs--shape-portrait .tabs__frame) :global(.tabs__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.tabs--shape-original .tabs__frame) :global(.tabs__image),
	:where(.tabs--layout-stacked.tabs--shape-auto .tabs__frame) :global(.tabs__image) {
		aspect-ratio: auto;
		max-block-size: var(--so-container-reading);
		object-fit: contain;
	}
	:where(.tabs--whole .tabs__frame) :global(.tabs__image) {
		object-fit: contain;
	}
</style>
