<script>
	/**
	 * Product showcase tabs: an eyebrow, a heading and supporting copy, then a selector list (each tab a mono index, a title
	 * and a one-line summary) beside the open tab's panel: an interface frame with its caption (heading, text, action)
	 * under it. On a phone the list comes first and the frame follows it.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern for a vertical list: the first is open until the visitor chooses another,
	 * the arrow keys, Home and End move between them, and a closed panel takes so-state-off rather than leaving the page,
	 * so it still prints and still shows without scripts (the theme then shows every panel under its tab's label).
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Product',
		heading = 'See Taskline at work',
		headingLevel = 'h2',
		lead = 'Choose a part of the product to see what it looks like.',
		tabIcons = true,
		tabs,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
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

	/** Whether the open tab has a picture: without one the stage has nothing to stand on its edge, and carries it all. */
	const pictured = $derived(has((tabs ?? []).find((tab) => tab.id === open)?.image));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const nameId = (tab) => `${uid}-name-${itemKey(tab.id)}`;
	const summaryId = (tab) => `${uid}-summary-${itemKey(tab.id)}`;
	const label = (tab, i) => (has(tab.label) ? tab.label : `Tab ${i + 1}`);
	const index = (i) => String(i + 1).padStart(2, '0');

	/** The list is vertical, so Up and Down move as Right and Left do (whichever way the page runs). */
	function listKey(event) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
			const key = (event.key === 'ArrowDown') !== rtl ? 'ArrowRight' : 'ArrowLeft';
			tabKey({ key, altKey: event.altKey, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey, currentTarget: event.currentTarget, preventDefault: () => event.preventDefault() });
			return;
		}
		tabKey(event);
	}
</script>

<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`, !pictured && 'tabs--bare', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['tabs__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['tabs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tabs__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['tabs__title-column', so_o?.titleColumn]}><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element></div>
				{/if}
				{#if has(lead)}<div class={['tabs__lead-column', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		<!-- With no tabs there is no tab list to name, only the section's own words. -->
		{#if has(tabs)}
			<div class={['tabs__layout', so_o?.layout]}>
				<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-orientation={variant_layout === 'wide' ? 'horizontal' : 'vertical'} aria-label={has(heading) ? heading : 'Tabs'}>
					{#each tabs as tab, i (tab.id)}
						<button
							type="button"
							class={['tabs__tab', so_o?.tab, so_oi?.[tab.id]?.tab]}
							role="tab"
							id={tabId(tab)}
							aria-selected={open === tab.id}
							aria-controls={panelId(tab)}
							aria-labelledby={nameId(tab)}
							aria-describedby={has(tab.summary) ? summaryId(tab) : undefined}
							tabindex={open === tab.id ? 0 : -1}
							onclick={() => (chosen = tab.id)}
							onkeydown={listKey}
						>
							<span class="tabs__bar" aria-hidden="true"></span>
							<span class="tabs__index" aria-hidden="true">{index(i)}</span>
							<span class="tabs__name" id={nameId(tab)}>
								{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="tabs__icon" />{/if}{label(tab, i)}
							</span>
							{#if has(tab.summary)}<span class="tabs__summary" id={summaryId(tab)} data-so-text={so_text?.('tabs.summary', tab.id)}>{tab.summary}</span>{/if}
						</button>
					{/each}
				</div>
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab, i (tab.id)}
						<!-- data-tab-label names the panel where every panel shows at once (in print). -->
						<div
							class={['tabs__panel', open !== tab.id && 'so-state-off', so_o?.panel, so_oi?.[tab.id]?.panel]}
							id={panelId(tab)}
							role="tabpanel"
							aria-labelledby={tabId(tab)}
							tabindex="0"
							data-tab-label={label(tab, i)}
						>
							{#if has(tab.image)}
								<figure class={['tabs__frame', so_o?.frame]}>
									<SoImage image={tab.image} eager={so_eager} sizes="100vw" class={['tabs__image', has(tab.imagePhone) && 'tabs__image--wide', so_o?.image]} />
									{#if has(tab.imagePhone)}<SoImage image={tab.imagePhone} sizes="100vw" fallbackAlt="" class={['tabs__image', 'tabs__image--phone', so_o?.image]} />{/if}
								</figure>
							{/if}
							<div class="tabs__content" data-figure={index(i)}>
								{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
								{#if has(tab.copy)}
									<div class="tabs__copy-cell">
										<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.captionCopy]} />
									</div>
								{/if}
								{#if has(tab.actionLabel)}
									<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: a selector list beside the product. Each tab is a mono index, a title and its one-line summary, ruled like the
	 * steps list; the open one is marked by a brand bar above it and the ink colour. Its panel is an interface frame on a
	 * quiet stage, cropped by the stage's end and foot, with a caption under it: a mono figure number, the heading, the text.
	 */
	:where(.tabs) {
		--tabs-muted: var(--so-color-muted);
		--tabs-line: var(--so-color-border);
		--tabs-mark: var(--so-color-brand);
		--tabs-rule: var(--so-color-text);
	}
	:where(.tabs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tabs-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.tabs--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tabs-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--tabs-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--tabs-mark: var(--so-color-accent);
		--tabs-rule: var(--so-color-on-inverse);
	}

	.tabs {
		align-content: center;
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

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.tabs__title-column, .tabs__lead-column { display: contents; }
	.tabs__intro {
		--tabs-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.tabs__eyebrow {
		color: var(--tabs-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.tabs__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tabs__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--tabs-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		.tabs__intro {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--tabs-title-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.tabs__eyebrow {
			grid-column: 1 / -1;
		}
		.tabs__title-column {
			display: flow-root;
			grid-column: 1;
		}
		.tabs__lead-column {
			display: flow-root;
			grid-column: 2;
			align-self: end;
		}
		.tabs__lead {
			margin-block-start: 0;
		}
	}

	:where(.tabs) {
		--tabs-ink: var(--so-color-text);
	}
	:where(.tabs--tone-inverse) {
		--tabs-ink: var(--so-color-on-inverse);
	}
	.tabs__layout {
		--tabs-list-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}

	/* The selector list. */
	.tabs__list {
		display: grid;
		min-width: 0;
		border-block-end: 1px solid var(--tabs-line);
	}
	.tabs__tab {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
		align-items: baseline;
		width: 100%;
		padding: var(--so-space-md) 0;
		border: 0;
		border-block-start: 1px solid var(--tabs-line);
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		cursor: pointer;
	}
	.tabs__bar {
		position: absolute;
		inset-inline: 0;
		inset-block-start: -1px;
		border-block-start: 2px solid transparent;
	}
	:where(.tabs__tab:where([aria-selected='true'])) .tabs__bar {
		border-block-start-color: var(--tabs-mark);
	}
	.tabs__index {
		grid-row: 1;
		color: var(--tabs-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.tabs__tab:where([aria-selected='true'])) .tabs__index {
		color: var(--tabs-mark);
	}
	.tabs__name {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		color: var(--tabs-muted);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.tabs__tab:where([aria-selected='true'])) .tabs__name {
		color: var(--tabs-ink);
	}
	@media (hover: hover) {
		:where(.tabs__tab:hover) .tabs__name {
			color: var(--tabs-ink);
		}
	}
	:where(.tabs__name) :global(.tabs__icon) {
		flex: none;
	}
	:where(.tabs__tab:where([aria-selected='true'])) :global(.tabs__icon) {
		color: var(--tabs-mark);
	}
	.tabs__summary {
		grid-column: 2;
		max-width: 26em;
		color: var(--tabs-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The panel: frame first, caption under it. */
	.tabs__panels {
		--tabs-split: 8;
		--tabs-caption-title-split: 5;
		--tabs-caption-share: var(--tabs-caption-title-split);
		min-width: 0;
	}
	.tabs__panel {
		display: grid;
		row-gap: var(--so-space-lg);
		min-width: 0;
	}
	.tabs__frame {
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	/* The stage is a tint, not a second frame: the picture's own hairline and shadow are the one boundary. */
	:where(.tabs--tone-default) .tabs__frame {
		background: var(--so-color-stage-soft, var(--so-color-surface-alt));
	}
	:where(.tabs--tone-muted) .tabs__frame {
		background: var(--so-color-stage-soft, var(--so-color-surface));
	}
	:where(.tabs--tone-inverse) .tabs__frame {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	:where(.tabs__frame) :global(.tabs__image) {
		width: 100%;
		aspect-ratio: 16 / 10;
		border: 1px solid var(--tabs-line);
		border-block-end: 0;
		border-inline-end: 0;
		border-start-start-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.tabs__frame) :global(.tabs__image:where(.so-img--placeholder)) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		margin-inline-end: var(--so-space-lg);
		border-inline-end: 1px solid var(--tabs-line);
		border-start-end-radius: var(--so-radius-md);
		box-shadow: none;
		color: var(--tabs-muted);
	}
	:where(.tabs__frame) :global(.tabs__image:where(.so-img--placeholder))::after {
		content: 'Image';
		content: 'Image' / '';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	@media (max-width: 767.98px) {
		:where(.tabs__frame) :global(.tabs__image:where(:not(.so-img--placeholder))) {
			align-self: flex-start;
			width: var(--tabs-crop, 135%);
			max-width: none;
		}
	}

	/* The caption: a mono figure number beside the words, which keep their own measure. */
	.tabs__content {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-md);
		justify-items: start;
		align-content: start;
		align-items: baseline;
		min-width: 0;
	}
	.tabs__content::before {
		content: attr(data-figure);
		content: attr(data-figure) / '';
		grid-row: 1;
		grid-column: 1;
		color: var(--tabs-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.tabs__title {
		grid-column: 2;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.tabs__copy-cell {
		grid-column: 2;
		margin-block-start: var(--so-space-xs);
	}
	:where(.tabs__copy-cell) :global(.tabs__copy) {
		color: var(--tabs-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.tabs__content) :global(.tabs__action) {
		grid-column: 2;
		margin-block-start: var(--so-space-md);
		margin-inline-start: -1px;
	}
	@media (any-pointer: coarse) {
		:where(.tabs__content) :global(.tabs__action) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	/* Desktop: the list at the start, the panel at the end, on the site grid. */
	@media (min-width: 1024px) {
		.tabs__layout {
			--tabs-list-columns: max(2, var(--so-grid-columns));
			--tabs-list-span: round(max(1, min(var(--tabs-list-columns) - 1, var(--tabs-list-columns) * var(--tabs-list-split) / 12)), 1);
			grid-template-columns: repeat(var(--tabs-list-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.tabs__list {
			grid-column: 1 / span var(--tabs-list-span);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		.tabs__panels {
			grid-column: calc(var(--tabs-list-span) + 1) / -1;
		}
		.tabs__content {
			max-width: calc(100% * var(--tabs-split) / 12);
		}
	}

	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.tabs--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 80% 60%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--tabs-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--tabs-line: color-mix(in srgb, currentColor 30%, transparent);
		--tabs-mark: currentColor;
		--tabs-rule: currentColor;
		--tabs-ink: currentColor;
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.tabs__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.tabs__heading:where(h1):where(.tabs--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.tabs--tone-stage) .tabs__frame {
		padding: 0;
		border: 1px solid var(--so-color-frame-edge, transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-lg));
	}
	:where(.tabs--tone-stage .tabs__frame) :global(.tabs__image) {
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}

	/* Wide: the tabs in one row, the picture under them across the whole container. */
	.tabs__layout:where(.tabs--layout-wide *) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	.tabs__list:where(.tabs--layout-wide *) {
		grid-column: 1 / -1;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--so-grid-gutter);
		border-block-end: 0;
	}
	.tabs__panels:where(.tabs--layout-wide *) {
		grid-column: 1 / -1;
	}
	.tabs__content:where(.tabs--layout-wide *) {
		max-width: none;
	}
	@media (min-width: 768px) {
		.tabs__list:where(.tabs--layout-wide *) {
			grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		}
		.tabs__content:where(.tabs--layout-wide *) {
			grid-template-columns: auto minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-grid-gutter);
		}
		@container style(--tabs-caption-share: 4) {
			.tabs__content:where(.tabs--layout-wide *) {
				grid-template-columns: auto minmax(0, 4fr) minmax(0, 8fr);
			}
		}
		@container style(--tabs-caption-share: 6) {
			.tabs__content:where(.tabs--layout-wide *) {
				grid-template-columns: auto minmax(0, 6fr) minmax(0, 6fr);
			}
		}
		@container style(--tabs-caption-share: 7) {
			.tabs__content:where(.tabs--layout-wide *) {
				grid-template-columns: auto minmax(0, 7fr) minmax(0, 5fr);
			}
		}
		@container style(--tabs-caption-share: 8) {
			.tabs__content:where(.tabs--layout-wide *) {
				grid-template-columns: auto minmax(0, 8fr) minmax(0, 4fr);
			}
		}
		.tabs__copy-cell:where(.tabs--layout-wide *) {
			grid-column: 3;
			margin-block-start: 0;
		}
		:where(.tabs--layout-wide .tabs__content) :global(.tabs__action) {
			grid-column: 3;
		}
	}
	/* On the stage the wide picture comes down off it: the colour stops behind the picture and the caption reads on the
	   page. */
	.tabs:where(.tabs--layout-wide.tabs--tone-stage:not(.tabs--bare)) {
		position: relative;
		isolation: isolate;
		padding-block-end: var(--so-space-2xl);
		background: var(--so-color-background);
	}
	.tabs:where(.tabs--layout-wide.tabs--tone-stage:not(.tabs--bare))::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0 0 clamp(16rem, 30vw, 27rem);
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 80% 60%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.tabs__content:where(.tabs--layout-wide.tabs--tone-stage:not(.tabs--bare) *) {
		--tabs-muted: var(--so-color-muted);
		--so-surface-link: initial;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		color: var(--so-color-text);
	}

	@media (min-width: 768px) {
		:where(.tabs--layout-wide .tabs__frame) :global(.tabs__image) {
			aspect-ratio: 2 / 1;
		}
	}

	/* A picture drawn for phones takes the wide one's place there, whole. */
	@media (max-width: 767.98px) {
		:where(.tabs__frame) :global(.tabs__image--wide) {
			display: none;
		}
		:where(.tabs__frame) :global(.tabs__image--phone) {
			--tabs-crop: 100%;
			aspect-ratio: auto;
		}
	}
	@media (min-width: 768px) {
		:where(.tabs__frame) :global(.tabs__image--phone) {
			display: none;
		}
	}
</style>
