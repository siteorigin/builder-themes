<script>
	/**
	 * Tabbed showcase: plain-text tabs on a hairline, and under the open one a large picture with its words in a
	 * four-column rail beside it, level with the picture's foot. Tabs follow the WAI-ARIA tabs pattern; a closed panel takes
	 * so-state-off, so it still prints and still shows without scripts. Every picture sits in one 3:2 slot, so switching
	 * tabs moves nothing.
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Services',
		heading = 'Three ways to work with us',
		headingLevel = 'h2',
		lead = 'Choose the one that fits where you are; they can lead into each other.',
		tabIcons = false,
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

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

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
						class={['tabs__panel', open !== tab.id && 'so-state-off', so_o?.panel, so_oi?.[tab.id]?.panel]}
						id={panelId(tab)}
						role="tabpanel"
						aria-labelledby={tabId(tab)}
						tabindex="0"
						data-tab-label={label(tab, i)}
					>
						<div class={['tabs__content', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}>
							{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
							{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.panelText]} />{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.panelAction, so_oi?.[tab.id]?.panelAction]}>{tab.actionLabel}</SoLink>
							{/if}
						</div>
						{#if has(tab.image)}
							<figure class={['tabs__frame', so_o?.frame]}>
								<SoImage image={tab.image} eager={so_eager} sizes={cropped(tab.image, 3 / 2, '(min-width: 1024px) 66vw, 100vw')} class={['tabs__image', so_o?.image]} />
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
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--tabs-quiet: var(--so-color-muted);
		--tabs-line: var(--so-color-border);
		--tabs-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tabs:where(.tabs--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tabs:where(.tabs--tone-inverse) {
		--tabs-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--tabs-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--tabs-rule: var(--so-color-on-inverse);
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
		min-width: 0;
	}
	.tabs__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tabs-quiet);
	}
	.tabs__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tabs__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tabs-quiet);
	}

	/* The tabs are plain text on a hairline; the open one takes the ink and the bar the theme draws under it. */
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		margin-block-end: calc(-1 * var(--so-space-lg));
		border-block-end: 1px solid var(--tabs-line);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		padding-inline: 0;
		color: var(--tabs-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.tabs__list) :global(.tabs__tab)::after {
		inset-inline: 0;
	}
	.tabs__panels {
		--tabs-split: 4;
		min-width: 0;
	}
	/* A panel: a large picture and, beside it, the words in a rail. The picture leads on narrow screens. */
	.tabs__panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
	}
	.tabs__frame {
		order: -1;
		min-width: 0;
		margin: 0;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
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
		max-width: 28em;
		color: var(--tabs-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A text link keeps a 44px target and gives the room back with a negative margin, so rows keep their rhythm. */
	:where(.tabs__content) :global(.tabs__action) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block: 0 calc(-1 * var(--so-space-xs));
	}

	@media (min-width: 1024px) {
		.tabs__panel {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		.tabs__content {
			grid-column: 1 / span var(--tabs-split);
			grid-row: 1;
		}
		.tabs__frame {
			order: 0;
			grid-column: calc(var(--tabs-split) + 1) / -1;
			grid-row: 1;
		}
		/* A panel with no picture keeps its words in the same rail. */
		.tabs__panel:where(:not(:has(.tabs__frame))) {
			align-items: start;
		}
	}
</style>
