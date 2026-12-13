<script>
	/**
	 * Tabbed showcase: a square tab strip between a heavy rule and a hairline, the chosen tab in ink with a heavy underline, over
	 * one panel at a time: a display-size statement and text beside a picture on a solid field it steps off. The first tab is open until
	 * the visitor chooses another; the tabs move with the arrow keys.
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'From first sketch to launched site',
		headingLevel = 'h2',
		lead = 'Every project moves through the same three stages. Choose one to see what it involves.',
		tabIcons = true,
		tabs = [],
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each tab's heading sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');

	/** The tab the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(tabs, chosen, 0));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => (has(tab.label) ? tab.label : `Tab ${i + 1}`);
</script>

<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['tabs__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tabs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tabs__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="tabs__showcase">
			<div class="tabs__rail so-tablist">
				<div class={['tabs__list', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : 'Tabs'}>
					{#each tabs as tab, i (tab.id)}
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
							{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}{label(tab, i)}
						</SoLink>
					{/each}
				</div>
			</div>
			<div class={['tabs__panels', so_o?.panels]}>
				{#each tabs as tab, i (tab.id)}
					<div
						class={['tabs__panel', !has(tab.image) && 'tabs__panel--text', open !== tab.id && 'so-state-off']}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class="tabs__content">
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelTitle, so_oi?.[tab.id]?.panelTitle]}>{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelCopy]} />{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
							{/if}
						</div>
						{#if has(tab.image)}
							<figure class={['tabs__frame', so_o?.frame]}>
								<SoImage image={tab.image} eager={so_eager} sizes="(min-width: 1280px) 654px, (min-width: 768px) 50vw, 100vw" class={['tabs__image', so_o?.image]} />
							</figure>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.tabs {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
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
	/* The eyebrow: a short line in the display face over the heading. */
	.tabs__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.tabs__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.tabs__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in from the far edge. */
	@media (min-width: 1024px) {
		.tabs__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-xs);
		}
		.tabs__eyebrow,
		.tabs__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.tabs__heading {
			max-width: none;
		}
		.tabs__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-sm);
		}
	}

	.tabs__showcase {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}

	/* A square tab strip: a heavy rule above it, a hairline below, each tab a box with a hairline between; the chosen tab
	   is ink with a heavy underline that sits on the hairline. A row too long for the screen scrolls. */
	.tabs__rail {
		border-block: 2px solid currentColor;
	}
	.tabs__list {
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		overflow-x: auto;
	}
	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: currentColor;
		position: relative;
		display: flex;
		align-items: center;
		flex-shrink: 0;
		min-height: 52px;
		padding-inline: var(--so-space-lg);
		border-block-end: 4px solid transparent;
		border-inline-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
		border-radius: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		text-decoration: none;
		white-space: nowrap;
		color: var(--so-color-muted);
	}
	/* On a phone three short names share the width; longer ones scroll. */
	@media (max-width: 767.98px) {
		:where(.tabs__list) :global(.tabs__tab) {
			flex: 1 0 auto;
			justify-content: center;
			padding-inline: var(--so-space-sm);
		}
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
	}
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		border-block-end-color: currentColor;
		color: var(--so-color-text);
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		:where(.tabs__list) :global(.tabs__tab:where(:hover)) {
			color: var(--so-color-text);
		}
		:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab:where(:hover)) {
			color: var(--so-color-on-inverse);
		}
	}
	/* The tabs' own mark, before the label. */
	:where(.tabs__list) :global(.so-link__icon) {
		margin-inline-end: var(--so-space-xs);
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
		align-items: start;
	}
	.tabs__title {
		margin-block-end: var(--so-space-md);
		max-width: 12em;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.8);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse .tabs__content) :global(.tabs__copy) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		margin-block-start: var(--so-space-md);
	}
	:where(.tabs--tone-inverse .tabs__content) :global(.tabs__action) {
		--so-btn-fg: var(--so-color-on-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The picture on a low step of the field colour, past its outer edge and under half its foot. */
	.tabs__frame {
		position: relative;
		min-width: 0;
		isolation: isolate;
	}
	.tabs__frame::before {
		content: '';
		position: absolute;
		inset-block: 50% calc(var(--so-space-lg) * -1);
		inset-inline: 50% calc(var(--so-space-md) * -1);
		z-index: -1;
		background: var(--so-color-field, var(--so-color-brand));
	}
	.tabs__frame:where(:has(.so-img--placeholder))::before {
		display: none;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}

	/* From tablet a panel lies on the site's grid: the copy takes its share of twelve of its columns (five by default)
	   beside the picture, a grid gutter apart, so both edges fall on the page's grid lines. The copy's share is rounded to
	   whole columns, never all of them, and the picture starts on the line after it, so on any column count the two fill
	   one row. A panel with no picture gives the copy every column. */
	@media (min-width: 768px) {
		.tabs__showcase {
			gap: var(--so-space-2xl);
		}
		.tabs__panel {
			--tabs-columns: max(2, var(--so-grid-columns));
			--tabs-span: round(max(1, min(var(--tabs-columns) - 1, var(--tabs-columns) * var(--tabs-split) / 12)), 1);
			--tabs-line: calc(var(--tabs-span) + 1);
			grid-template-columns: repeat(var(--tabs-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--tabs-columns));
		}
		.tabs__content {
			grid-column: 1 / var(--tabs-line);
		}
		:where(.tabs__panel--text) > .tabs__content {
			grid-column: 1 / -1;
		}
		.tabs__frame {
			grid-column: var(--tabs-line) / -1;
			margin-inline-end: var(--so-space-md);
		}
	}
</style>
