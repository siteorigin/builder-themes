<script>
	/** Each panel keeps its place in print. Only sets with two or more panels need a tab list. */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'From first sketch to finished room',
		headingLevel = 'h2',
		lead = 'Every project moves through the same three stages. Choose one to see what it involves.',
		tabIcons = true,
		tabs = [],
		startTab = 1,
		tabListLabel = '',
		actionStyle = 'text',
		imageShape = 'landscape',
		frameStyle = 'site',
		so_editing = false,
		so_oi,
		variant_layout = 'default',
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each tab's heading sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);

	// Skip choices with just a label or a destination. Keep unfinished panels available while editing.
	const panels = $derived(tabs.filter((tab) => so_editing || has(tab.heading) || has(tab.copy) || has(tab.image) ||
		(has(tab.actionLabel) && has(tab.actionLink))));
	const switching = $derived(panels.length > 1);
	const index = $derived(variant_layout === 'index');
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	let chosen = $state(null);
	const open = $derived(activeItem(panels, chosen, Math.max(0, startTab - 1)));
	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : String(i + 1);

	// Horizontal lists use logical arrow keys. A vertical index uses Up and Down
	// and leaves horizontal scrolling to the browser. Both wrap and support Home and End.
	function move(event) {
		if (!index || event.key === 'Home' || event.key === 'End') return tabKey(event);
		if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
		if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
		const current = event.currentTarget;
		const list = current.parentElement;
		const next = event.key === 'ArrowUp'
			? current.previousElementSibling ?? list.lastElementChild
			: current.nextElementSibling ?? list.firstElementChild;
		event.preventDefault();
		next.focus();
		next.click();
	}
</script>

<section
	class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`, so_o?.root, className]}
	data-shape={imageShape}
	data-frame={frameStyle}
	hidden={!so_editing && !hasIntro && !panels.length}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
		{#if panels.length}
			<div class={['tabs__showcase', switching && 'tabs__showcase--set', so_o?.showcase]}>
				{#if switching}
					<div class="tabs__rail">
						<div
							class={['tabs__list', 'so-tablist', so_o?.list]}
							role="tablist"
							aria-label={has(tabListLabel) ? tabListLabel : has(heading) ? heading : label(panels[0], 0)}
							aria-orientation={index ? 'vertical' : 'horizontal'}
						>
							{#each tabs as tab, i (tab.id)}
								{#if panels.some((panel) => panel.id === tab.id)}
									<SoLink
										appearance="plain"
										so_control
										class={['tabs__tab', so_o?.tab, so_oi?.[tab.id]?.tab]}
										role="tab"
										id={tabId(tab)}
										aria-selected={open === tab.id}
										aria-controls={panelId(tab)}
										tabindex={open === tab.id ? 0 : -1}
										disabled={!ready}
										onclick={() => (chosen = tab.id)}
										onkeydown={move}
									>
										{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}
										<span class="tabs__label" data-so-text={so_text?.('tabs.label', tab.id)}>{label(tab, i)}</span>
									</SoLink>
								{/if}
							{/each}
						</div>
					</div>
				{/if}
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab (tab.id)}
						{#if panels.some((panel) => panel.id === tab.id)}
							<!-- svelte-ignore a11y_no_noninteractive_tabindex (Only a tabpanel is a focus stop.) -->
							<div
								class={['tabs__panel', so_o?.panel, so_oi?.[tab.id]?.panel, !has(tab.image) && 'tabs__panel--text', switching && open !== tab.id && 'so-state-off']}
								id={panelId(tab)}
								role={switching ? 'tabpanel' : undefined}
								aria-labelledby={switching ? tabId(tab) : undefined}
								tabindex={switching && ready ? 0 : undefined}
								data-tab-label={has(tab.label) && tab.label !== tab.heading ? tab.label : undefined}
							>
								{#if has(tab.heading) || has(tab.copy) || (has(tab.actionLabel) && (has(tab.actionLink) || so_editing)) || (!switching && has(tab.label))}
									<div class="tabs__content">
										{#if !switching && has(tab.label) && tab.label !== tab.heading}
											<p class="tabs__eyebrow">{tab.label}</p>
										{/if}
										{#if has(tab.heading)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelHeading, so_oi?.[tab.id]?.panelHeading]}>{tab.heading}</svelte:element>
										{/if}
										{#if has(tab.copy)}
											<div class={['tabs__copy', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}>
												<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} />
											</div>
										{/if}
										{#if has(tab.actionLabel) && (has(tab.actionLink) || so_editing)}
											<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance={actionStyle} class={['tabs__action', so_o?.panelAction, so_oi?.[tab.id]?.panelAction]}>{tab.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
								{#if has(tab.image)}
									<figure class="tabs__frame">
										<div class={['tabs__surround', frameStyle !== 'plain' && 'tabs__surround--mat', so_o?.frame, so_oi?.[tab.id]?.frame]}>
											<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes={index || variant_layout === 'stacked' ? 'auto, 100vw' : '(min-width: 1280px) 654px, (min-width: 768px) 50vw, 100vw'} class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
										</div>
										{#if has(tab.caption)}
											<figcaption data-so-text={so_text?.('tabs.caption', tab.id)} class={['tabs__caption', so_o?.caption, so_oi?.[tab.id]?.caption]}>{tab.caption}</figcaption>
										{/if}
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

<style>
	.tabs {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tabs:where(.tabs--tone-muted) {
		--tabs-mat: var(--so-color-mat-soft, var(--so-color-mat, var(--so-color-surface-alt)));
		background: var(--so-color-surface-alt);
	}
	.tabs:where(.tabs--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.tabs__inner {
		container: showcase / inline-size;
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
		max-width: var(--so-container-reading);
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
	}
	.tabs__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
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
	}

	.tabs__showcase {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}

	/* Keep all choices in sight, including long and translated labels. */
	.tabs__rail {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		margin-block-end: -1px;
		margin-inline: calc(-1 * var(--so-space-xs));
		column-gap: var(--so-space-xs);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--so-color-muted);
		display: flex;
		align-items: center;
		max-width: 100%;
		justify-content: flex-start;
		min-width: min(44px, 100%);
		padding-block: var(--so-space-xs);
		min-height: 44px;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: normal;
		text-align: start;
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--so-color-on-inverse);
		color: var(--so-color-on-inverse);
	}

	.tabs__label {
		min-width: 0;
		overflow-wrap: anywhere;
		text-wrap: pretty;
	}
	:where(:global(:root:not(.so-js))) .tabs__rail {
		display: none;
	}
	:where(.tabs--layout-index) .tabs__list {
		flex-direction: column;
		flex-wrap: nowrap;
	}
	:where(.tabs--layout-index) .tabs__rail {
		border: 0;
	}
	:where(.tabs--layout-index .tabs__list) :global(.tabs__tab) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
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
		gap: var(--so-space-lg);
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-sm);
	}
	.tabs__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.tabs__copy {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__copy {
		color: var(--so-color-on-inverse);
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		text-align: start;
		justify-content: start;
		max-width: 100%;
	}
	/* A caption belongs to the photograph, below its surround. */
	.tabs__frame {
		min-width: 0;
	}
	.tabs__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__caption {
		color: var(--so-color-on-inverse);
	}
	.tabs__surround:where(.tabs__surround--mat) {
		padding: var(--so-space-mat, var(--so-space-sm));
		border: var(--so-border-mat, 0 solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--tabs-mat, var(--so-color-mat, var(--so-color-surface-alt)));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
	}
	:where([data-frame='inset']) .tabs__surround {
		padding: max(var(--so-space-mat, 0px), var(--so-space-sm));
	}
	:where([data-shape='square']) .tabs__surround {
		--tab-ratio: 1;
	}
	:where([data-shape='wide']) .tabs__surround {
		--tab-ratio: 16 / 9;
	}
	:where([data-shape='portrait']) .tabs__surround {
		--tab-ratio: 4 / 5;
	}
	:where([data-shape='original']) .tabs__surround {
		--tab-ratio: auto;
	}
	:where(.tabs__surround) :global(.tabs__image) {
		aspect-ratio: var(--tab-ratio, 4 / 3);
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}

	@container showcase (width < 28rem) {
		.tabs__list {
			column-gap: 0;
		}
	}
	:where(.tabs--layout-stacked, .tabs--layout-index) .tabs__frame {
		order: -1;
	}
	:where(.tabs--layout-stacked, .tabs--layout-index) .tabs__copy {
		max-width: var(--so-container-reading);
	}
	/* From tablet a panel lies on the site's grid: the copy takes its share of twelve of its columns (five by default)
	   beside the picture, a grid gutter apart, so both edges fall on the page's grid lines, and its first line sits
	   level with the frame's inner edge. The copy's share is rounded to whole columns, never all of them, and the picture starts on the line
	   after it, so on any column count the two fill one row (a one-column site splits in halves). A panel with no picture
	   gives the copy every column. */
	@container showcase (width >= 44rem) {
		.tabs__showcase {
			gap: var(--so-space-2xl);
		}
		.tabs__list {
			column-gap: var(--so-space-sm);
		}
		.tabs__panel {
			--tabs-columns: max(2, var(--so-grid-columns));
			--tabs-span: round(max(1, min(var(--tabs-columns) - 1, var(--tabs-columns) * var(--tabs-split) / 12)), 1);
			--tabs-line: calc(var(--tabs-span) + 1);
			grid-template-columns: repeat(var(--tabs-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.tabs__content {
			grid-column: 1 / var(--tabs-line);
			align-self: center;
		}
		:where(.tabs__panel--text) > .tabs__content {
			grid-column: 1 / -1;
		}
		.tabs__frame {
			grid-column: var(--tabs-line) / -1;
		}
		:where(.tabs--layout-media-first) .tabs__panel {
			--tabs-line: calc(var(--tabs-columns) - var(--tabs-span) + 1);
		}
		:where(.tabs--layout-media-first) .tabs__frame {
			grid-column: 1 / var(--tabs-line);
			order: -1;
		}
		:where(.tabs--layout-media-first .tabs__panel:not(.tabs__panel--text)) .tabs__content {
			grid-column: var(--tabs-line) / -1;
		}
		:where(.tabs--layout-stacked, .tabs--layout-index) .tabs__content,
		:where(.tabs--layout-stacked, .tabs--layout-index) .tabs__frame,
		.tabs__frame:where(:only-child) {
			grid-column: 1 / -1;
		}
		.tabs__lead {
			margin-block-start: var(--so-space-sm);
		}
	}
	@media screen {
		@container showcase (width >= 50rem) {
			:where(:global(.so-js) .tabs--layout-index) .tabs__showcase:where(.tabs__showcase--set) {
				display: grid;
				grid-template-columns: minmax(0, 28%) minmax(0, 1fr);
				align-items: start;
				column-gap: var(--so-grid-gutter);
			}
			:where(.tabs--layout-index) .tabs__rail {
				padding-inline-end: var(--so-space-sm);
			}
		}
	}
	@media print {
		.tabs__rail {
			display: none;
		}
		.tabs__panel {
			break-inside: avoid;
		}
	}
</style>
