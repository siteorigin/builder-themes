<script>
	/**
	 * Underlined tabs: a row of sans tab labels over a hairline, one panel at a time.
	 *
	 * The strong move: the tabs are plain sans labels on a single hairline, the open one marked by the theme's
	 * underline and full-strength ink (never colour alone, and `aria-selected` for the rest), over a panel of serif text
	 * beside a fixed 3:2 picture, so switching tabs never moves what is below. Panels without a picture keep a reading
	 * measure.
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
		eyebrow = 'Browse by subject',
		heading = 'Three things we keep looking at',
		headingLevel = 'h2',
		lead = 'Every piece in the magazine is filed under one of them. Choose a subject to see what it covers.',
		tabIcons = false,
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
	/** Each panel's heading sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	// One level below the section's heading, or the heading's own level when none is shown, so the outline skips none.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);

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
			<div class={['tabs__tabs']}>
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
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab, i (tab.id)}
						<!-- data-tab-label names the panel where every panel shows at once (in print). -->
						<div
							class={['tabs__panel', !has(tab.image) && 'tabs__panel--bare', open !== tab.id && 'so-state-off', so_o?.panel]}
							id={panelId(tab)}
							role="tabpanel"
							aria-labelledby={tabId(tab)}
							tabindex="0"
							data-tab-label={label(tab, i)}
						>
							<div class={['tabs__content', so_o?.panelCopy]}>
								{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
								{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.body]} />{/if}
								{#if has(tab.actionLabel)}
									<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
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
			</div>
		{/if}
	</div>
</section>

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
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: 30em;
	}

	/* A text link keeps a 44px target. */
	:where(.tabs__content) :global(.tabs__action:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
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

	@media (min-width: 768px) {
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
</style>
