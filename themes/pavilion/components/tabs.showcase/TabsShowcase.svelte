<script>
	/**
	 * Tabbed showcase, in Pavilion's language: the tabs as a ruled row on a hairline (the base stylesheet's tab list marks
	 * the chosen tab with a bar on it) over their panels, all one white panel: each panel a heading, rich text, an
	 * optional action and a picture beside the copy. The labels wrap onto a new line on a phone.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern: the chosen starting panel is open until the visitor chooses another, the arrow keys,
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
		heading = 'A week at the hall',
		headingLevel = 'h2',
		lead = 'Choose a session to see when to come and what to bring.',
		tabIcons = true,
		startTab = 1,
		tabListLabel = 'Tabs',
		tabs,
		variant_layout = 'default',
		so_oi,
		so_editing,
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

	// Opening positions count the panels a visitor can actually read. Keep a chosen ID through a reorder.
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasWords = (tab) => has(tab.heading) || has(tab.copy) || (has(tab.actionLabel) && has(tab.actionLink));
	const visible = (tab) => !!so_editing || hasWords(tab) || has(tab.image);
	const panels = $derived((tabs ?? []).filter(visible));
	let chosen = $state(null);
	const open = $derived(activeItem(panels, chosen, Math.max(0, Math.trunc(startTab || 1) - 1)));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => (has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : `Tab ${i + 1}`);
</script>

{#if hasIntro || panels.length || so_editing}
<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
			<div class="tabs__showcase so-surface">
				<div class="tabs__rail">
					<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : has(tabListLabel) ? tabListLabel : 'Tabs'}>
						{#each tabs as tab, i (tab.id)}
							{#if visible(tab)}
								<SoLink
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
									{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}
									<span data-so-text={so_text?.('tabs.label', tab.id)} class="tabs__label">{label(tab, i)}</span>
								</SoLink>
							{/if}
						{/each}
					</div>
				</div>
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab, i (tab.id)}
						{#if visible(tab)}
							<!-- data-tab-label names the panel where every panel shows at once (in print). -->
							<div
								class={['tabs__panel', !has(tab.image) && 'tabs__panel--text', !hasWords(tab) && 'tabs__panel--picture', open !== tab.id && 'so-state-off']}
								id={panelId(tab)}
								role="tabpanel"
								aria-labelledby={tabId(tab)}
								tabindex="0"
								data-tab-label={label(tab, i)}
							>
								{#if hasWords(tab) || so_editing}
									<div class={['tabs__content', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}>
										{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelTitle, so_oi?.[tab.id]?.panelTitle]}>{tab.heading}</svelte:element>{/if}
										{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelText]} />{/if}
										{#if has(tab.actionLabel) && has(tab.actionLink)}
											<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.panelAction, so_oi?.[tab.id]?.panelAction]}>{tab.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
								{#if has(tab.image)}
									<figure class={['tabs__frame', so_o?.frame, so_oi?.[tab.id]?.frame]}>
										<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw" class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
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
{/if}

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
		max-width: 44em;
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
		overflow-wrap: anywhere;
	}
	.tabs__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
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
		padding-inline: var(--so-space-sm);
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
		min-width: min(100%, 44px);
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
	.tabs__label {
		min-width: 0;
		text-align: start;
		overflow-wrap: anywhere;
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
		overflow-wrap: anywhere;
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
		overflow: hidden;
		border-radius: var(--so-radius-sm);
		margin: 0;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4/3;
		object-fit: cover;
	}

	@media (min-width: 768px) {
		.tabs__panels {
			padding: 0;
		}
		.tabs__panel {
			flex-direction: row;
			align-items: stretch;
			gap: 0;
		}
		:where(.tabs--layout-media-start) .tabs__panel {
			flex-direction: row-reverse;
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
		.tabs__frame {
			border-radius: 0;
			border-end-end-radius: var(--so-radius-md);
		}
		:where(.tabs--layout-media-start) .tabs__frame {
			border-end-start-radius: var(--so-radius-md);
			border-end-end-radius: 0;
		}
		:where(.tabs__panel--picture) .tabs__frame {
			flex: 1 1 0;
			border-end-start-radius: var(--so-radius-md);
			border-end-end-radius: var(--so-radius-md);
		}
		.tabs__content {
			justify-content: center;
			padding: var(--so-space-xl);
		}
		:where(.tabs__frame) :global(.tabs__image) {
			min-height: 100%;
			aspect-ratio: 3 / 2;
			border-radius: 0;
		}
	}
</style>
