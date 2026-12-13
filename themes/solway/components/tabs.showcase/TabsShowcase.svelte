<script>
	/**
	 * Tabbed showcase: a short row of tabs over a framed panel, each panel a heading, rich text, an optional action and a
	 * 3:2 picture. A calm way to hold the same kind of information in parallel (the kinds of session, the people a service
	 * is for) without a long page.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern: a chosen panel opens first, the arrow keys,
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
		heading = 'Ways to work with us',
		headingLevel = 'h2',
		lead = 'Meet at the practice, join us online or come along to a small group.',
		tabIcons = false,
		tabs,
		variant_tone = 'default',
		variant_layout = 'default',
		actionStyle = 'text',
		firstTab = 1,
		showWholePictures = false,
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
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const hasAction = (tab) => has(tab.actionLabel) && has(tab.actionLink);
	const hasText = (tab) => tab.copy?.some((block) => block.spans ? block.spans.some((span) => has(span.text)) : has(block));
	const hasWords = (tab) => has(tab.heading) || hasText(tab) || hasAction(tab);
	const shown = $derived((tabs ?? []).filter((tab) => hasWords(tab) || has(tab.image) || so_editing));
	const multiple = $derived(shown.length > 1);
	let chosen = $state(null);
	const open = $derived(activeItem(shown, chosen, Math.max(0, Math.round(firstTab) - 1)));
	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : hasAction(tab) ? tab.actionLabel : String(i + 1);
</script>

{#if shown.length || has(heading) || has(eyebrow) || has(lead) || so_editing}
<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`,
	showWholePictures && 'tabs--whole', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if shown.length}
			<div class={['tabs__widget', so_o?.widget]}>
				{#if multiple}
					<div class={['tabs__list', shown.length >= 4 && 'tabs__list--many', tabIcons && 'tabs__list--icons', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : has(eyebrow) ? eyebrow : shown.map(label).join(', ')}>
						{#each shown as tab, i (tab.id)}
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
								{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}
								<span data-so-text={so_text?.('tabs.label', tab.id)}>{label(tab, i)}</span>
							</SoLink>
						{/each}
					</div>
				{/if}
				<div class={['tabs__panels', so_o?.panels]}>
					{#each shown as tab, i (tab.id)}
						{@const showLabel = !multiple && !has(tab.heading) && has(tab.label)}
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Only an active tab panel takes focus. A single panel has no tab stop.) -->
						<div
							class={['tabs__panel', has(tab.image) && (hasWords(tab) || showLabel) && 'tabs__panel--pair', open !== tab.id && 'so-state-off']}
							id={panelId(tab)}
							role={multiple ? 'tabpanel' : undefined}
							aria-labelledby={multiple ? tabId(tab) : undefined}
							tabindex={multiple ? 0 : undefined}
							data-tab-label={multiple && label(tab, i) !== tab.heading ? label(tab, i) : undefined}
						>
							{#if hasWords(tab) || showLabel || so_editing}
								<div class={['tabs__content', so_o?.panelCopy]}>
									{#if has(tab.heading) || showLabel}
										<svelte:element this={itemHeading} data-so-text={so_text?.(showLabel ? 'tabs.label' : 'tabs.heading', tab.id)} class={['tabs__title', so_o?.panelHeading]}>
											{showLabel ? tab.label : tab.heading}
										</svelte:element>
									{/if}
									{#if hasText(tab)}
										<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelText]} />
									{/if}
									{#if hasAction(tab)}
										<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance={actionStyle} class={['tabs__action', so_o?.action]}>{tab.actionLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(tab.image)}
								<figure class={['tabs__frame', so_o?.frame]}>
									<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes="auto, 100vw" class={['tabs__image', so_o?.image]} />
								</figure>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.tabs {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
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
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.tabs__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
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
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.tabs:where(.tabs--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.tabs--tone-opening) .tabs__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.tabs--tone-opening) .tabs__lead {
		color: inherit;
	}
	.tabs__widget {
		container: showcase / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* Keep every option in reach, including on a phone with six tabs. The theme draws the selected bar. */
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		display: inline-flex;
		flex: 0 1 auto;
		max-inline-size: 100%;
		min-inline-size: min(100%, 44px);
		justify-content: flex-start;
		white-space: normal;
		text-align: start;
		padding-block: var(--so-space-xs);
		align-items: center;
		gap: var(--so-space-xs);
		min-height: max(44px, 2.75rem);
		margin-block-end: -1px;
		color: var(--so-color-muted);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	:where(.tabs--tone-opening) :global(.tabs__tab) {
		color: inherit;
	}
	@container showcase (width < 30rem) {
		.tabs__list {
			column-gap: var(--so-space-xs);
		}
		:where(.tabs__list--many) :global(.tabs__tab) {
			flex-basis: calc((100% - var(--so-space-xs)) / 2);
		}
		:where(.tabs__list--many.tabs__list--icons) :global(.tabs__tab) {
			min-inline-size: min(100%, 10rem);
			flex-grow: 1;
		}
	}
	/* The panels: each is the copy beside a framed 3:2 picture (copy first, from tablet up). The Panels' split is how
	   many of twelve columns the copy takes. */
	.tabs__panels {
		--tabs-split: 5;
	}
	.tabs__panel {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.tabs__panel:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, currentColor);
		outline-offset: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.tabs__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse .tabs__content) :global(.tabs__copy) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.tabs--tone-opening .tabs__content) :global(.tabs__copy) {
		color: inherit;
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		margin-block-start: var(--so-space-xs);
		display: inline-flex;
		align-items: center;
		min-height: max(44px, 2.75rem);
	}
	/* The picture's frame keeps a 3:2 shape whichever tab is open, so changing tabs moves little. */
	.tabs__frame {
		margin: 0;
		min-width: 0;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:where(.tabs--whole) .tabs__frame {
		background: var(--so-color-surface-alt);
	}
	:where(.tabs__frame) :global(.tabs__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
	}
	:where(.tabs--whole) :global(.tabs__image) {
		object-fit: contain;
		object-position: center;
	}
	@media screen {
		:where(:global(.so-js)) .tabs__frame {
			order: -1;
		}
	}
	@container showcase (width >= 48rem) {
		.tabs__panel:where(.tabs__panel--pair) {
			flex-flow: row wrap;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.tabs__panel--pair) > .tabs__content {
			flex: var(--tabs-split) 1 0;
		}
		:where(.tabs__panel--pair) > .tabs__frame {
			order: 0;
			flex: calc(12 - var(--tabs-split)) 1 0;
		}
		:where(.tabs--layout-media-first .tabs__panel--pair) > .tabs__content {
			order: 1;
		}
		:where(.tabs--layout-above) .tabs__panel {
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-lg);
		}
		:where(.tabs--layout-above) .tabs__frame {
			flex: auto;
		}
		:where(.tabs--layout-above) .tabs__content {
			flex: auto;
			order: 1;
		}
		:where(.tabs--layout-above) :global(.tabs__image) {
			aspect-ratio: 5 / 2;
		}
	}
</style>
