<script>
	/**
	 * Tabbed showcase: a row of tabs over one panel at a time, each a framed picture beside a heading, text and an
	 * optional action. The first tab is open until the visitor chooses another; the tabs move with the arrow keys.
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
		tabs = [],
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
					<div
						class={['tabs__panel', !has(tab.image) && 'tabs__panel--text', open !== tab.id && 'so-state-off']}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class={['tabs__content', so_o?.panelCopy]}>
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelTitle]}>{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelBody]} />{/if}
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
	}
	.tabs__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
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

	.tabs__showcase {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}

	/* The tabs sit on one hairline, which the chosen tab's underline overlaps; a row too long for the screen scrolls. */
	.tabs__rail {
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.tabs__list {
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		margin-block-end: -1px;
		margin-inline: calc(-1 * var(--so-space-xs));
		overflow-x: auto;
	}
	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--so-color-muted);
		display: flex;
		align-items: center;
		flex-shrink: 0;
		min-height: 44px;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: nowrap;
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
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
	/* As wide as its copy at most: the copy's 30em, in the body text's size. */
	.tabs__title {
		max-width: calc(30 * var(--so-text-body-size));
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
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

	/* A faint frame of the text colour round the picture, its corners nested inside the frame's. */
	.tabs__frame {
		min-width: 0;
		padding: var(--so-space-xs);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, currentColor 4%, transparent);
		box-shadow: var(--so-shadow-md);
	}
	:where(.tabs__frame) :global(.tabs__image) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}

	/* From tablet a panel lies on the site's grid: the copy takes its share of twelve of its columns (five by default)
	   beside the picture, a grid gutter apart, so both edges fall on the page's grid lines, and its first line sits
	   level with the frame's inner edge. The copy's share is rounded to whole columns, never all of them, and the picture starts on the line
	   after it, so on any column count the two fill one row (a one-column site splits in halves). A panel with no picture
	   gives the copy every column. */
	@media (min-width: 768px) {
		.tabs__showcase {
			gap: var(--so-space-2xl);
		}
		.tabs__list {
			gap: var(--so-space-md);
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
			padding-block-start: var(--so-space-xs);
		}
		:where(.tabs__panel--text) > .tabs__content {
			grid-column: 1 / -1;
		}
		.tabs__frame {
			grid-column: var(--tabs-line) / -1;
		}
	}
	@media (min-width: 1024px) {
		.tabs__lead {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
