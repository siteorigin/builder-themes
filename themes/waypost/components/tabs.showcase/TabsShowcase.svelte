<script>
	/**
	 * A tabbed showcase as an index of places: a ruled row of text tabs (square, a bar under the one open) over one
	 * panel, which is a picture and a sand plate of copy that meet edge to edge: the heading and text at the start of
	 * the plate and the action at its foot. A panel with no picture is the plate alone, heading and text side by side.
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
		heading = 'One house, three ways to spend a day',
		headingLevel = 'h2',
		lead = 'Choose a tab to see the rooms, the table or the grounds.',
		tabIcons = true,
		tabs,
		variant_tone = 'default',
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
			<div class={['tabs__panels', so_o?.panels]}>
				{#each tabs as tab, i (tab.id)}
					<!-- data-tab-label names the panel where every panel shows at once (in print). -->
					<div
						class={['tabs__panel', !has(tab.image) && 'tabs__panel--bare', open !== tab.id && 'so-state-off']}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class={['tabs__content', so_o?.content]}>
							{#if has(tab.heading)}
								<div class="tabs__title-cell">
									<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.title, so_oi?.[tab.id]?.title]}>{tab.heading}</svelte:element>
								</div>
							{/if}
							{#if has(tab.copy)}
								<div class="tabs__copy-cell">
									<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.copy]} />
								</div>
							{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.action, so_oi?.[tab.id]?.action]}>{tab.actionLabel}</SoLink>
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
	.tabs {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--tabs-rule: var(--so-color-border);
		--tabs-muted: var(--so-color-muted);
		--tabs-accent: var(--so-color-brand);
		--tabs-plate: var(--so-color-sand, var(--so-color-surface-alt));
		--tabs-plate-ink: var(--so-color-text);
	}
	.tabs:where(.tabs--tone-muted) {
		background: var(--so-color-surface-alt);
		--tabs-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.tabs:where(.tabs--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tabs-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--tabs-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--tabs-accent: var(--so-color-accent);
		--tabs-plate: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
		--tabs-plate-ink: var(--so-color-on-inverse);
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
	.tabs__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tabs-accent);
	}
	.tabs__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tabs__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tabs-muted);
	}

	/* The tab row: text tabs on a hairline, scrolling sideways rather than wrapping when there are many. The base
	   stylesheet draws the bar under the open tab. */
	.tabs__list {
		display: flex;
		gap: var(--so-space-sm);
		overflow-x: auto;
		margin-block-end: calc(var(--so-space-lg) - var(--so-space-2xl));
		border-block-end: 1px solid var(--tabs-rule);
		color: inherit;
	}
	:where(.tabs__list) :global(.tabs__tab) {
		flex: none;
		min-height: 48px;
		align-items: center;
		display: inline-flex;
		white-space: nowrap;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--tabs-muted);
	}
	@media (min-width: 768px) {
		.tabs__list {
			gap: var(--so-space-lg);
		}
	}

	.tabs__panels {
		min-width: 0;
	}
	/* The panels' split: how many of twelve columns the copy plate takes beside its picture, from tablet up. */
	.tabs__panels {
		--tabs-split: 5;
	}
	/* A panel on a phone: the picture, then the plate meeting it. */
	.tabs__panel {
		display: flex;
		flex-direction: column;
	}
	.tabs__frame {
		order: -1;
		margin: 0;
		min-width: 0;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
		padding: var(--so-space-lg);
		background: var(--tabs-plate);
		color: var(--tabs-plate-ink);
	}
	.tabs__title-cell,
	.tabs__copy-cell {
		display: contents;
	}
	.tabs__title {
		max-width: 14em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.tabs__copy {
		max-width: 32em;
	}
	:where(.tabs__content) :global(.tabs__action) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: auto;
	}

	@media (min-width: 768px) {
		.tabs__panel {
			flex-direction: row;
			align-items: stretch;
		}
		.tabs__content {
			flex: 0 0 calc(100% * var(--tabs-split) / 12);
			padding: var(--so-space-xl);
			gap: var(--so-space-md);
		}
		.tabs__frame {
			order: 1;
			flex: 1 1 0;
			align-self: center;
		}
		/* No picture: the plate alone, the heading at its start and the text beside it. */
		:where(.tabs__panel--bare) .tabs__content {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
			flex: 1 1 100%;
		}
		:where(.tabs__panel--bare) .tabs__title-cell {
			display: block;
			grid-column: 1;
		}
		:where(.tabs__panel--bare) .tabs__copy-cell {
			display: block;
			grid-column: 2;
		}
		:where(.tabs__panel--bare) :global(.tabs__action) {
			grid-column: 2;
		}
	}
</style>
