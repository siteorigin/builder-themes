<script>
	/**
	 * Broadsheet's section tabs: after the kicker, heading and italic standfirst on one start edge, the tabs are the
	 * sections' names in small capitals on one row (wrapping only when they outgrow the page), the chosen one in full
	 * ink on a shallow grey-paper fill (with the theme's red bar at its foot), the others muted; the focus ring is the theme's, apart from both. The panel is a
	 * captioned figure beside text: the panel's heading, copy and action in the start column, and the picture at 3:2
	 * in the wide one with its number and the section's name as its caption. Published with no picture, the figure
	 * closes and the panel becomes two columns of type, the heading in a start rail and the copy beside it, parted by a
	 * column rule; the editor keeps the empty frame so a picture can be added.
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
		heading = 'Four departments, in the same order every quarter',
		headingLevel = 'h2',
		lead = 'Every issue is built the same way. Choose a department to see what it holds.',
		tabIcons = false,
		tabs,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each panel's heading sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);

	/** The tab the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(tabs, chosen, 0));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => (has(tab.label) ? tab.label : `Tab ${i + 1}`);
	/** A panel with a heading and something to set beside it takes the heading rail when it has no picture. */
	const railed = (tab) => has(tab.heading) && (has(tab.copy) || has(tab.actionLabel));

</script>

<section
	class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, so_editing && 'tabs--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="tabs__inner">
		{#if hasIntro}
			<div class="tabs__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tabs__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="tabs__lead">{lead}</p>{/if}
			</div>
		{/if}
		<!-- With no tabs there is no tab list to name, only the section's own words. -->
		{#if has(tabs)}
			<div class="tabs__showcase">
				<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : 'Tabs'}>
					{#each tabs as tab, i (tab.id)}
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
							{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}<span data-so-text={so_text?.('tabs.label', tab.id)} class="tabs__label">{label(tab, i)}</span>
						</SoLink>
					{/each}
				</div>
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab, i (tab.id)}
						<!-- data-tab-label names the panel where every panel shows at once (in print). -->
						<div
							class={['tabs__panel', railed(tab) && 'tabs__panel--rail', open !== tab.id && 'so-state-off']}
							id={panelId(tab)}
							role="tabpanel"
							aria-labelledby={tabId(tab)}
							tabindex="0"
							data-tab-label={label(tab, i)}
						>
							<div class="tabs__content">
								{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class="tabs__title">{tab.heading}</svelte:element>{/if}
								{#if has(tab.copy)}<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class="tabs__copy" />{/if}
								{#if has(tab.actionLabel)}
									<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
								{/if}
							</div>
							<figure class="tabs__figure">
								<SoImage image={tab.image} eager={so_eager} sizes="auto, (min-width: 1280px) 720px, (min-width: 768px) 58vw, 100vw" class="tabs__image" />
								<figcaption class="tabs__caption"><span class="tabs__caption-number">{i + 1}</span> {label(tab, i)}</figcaption>
							</figure>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.tabs {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tabs:where(.tabs--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.tabs:where(.tabs--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.tabs__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.tabs__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.tabs__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.tabs__showcase {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}

	/* The section names on one row; a row too long for the page wraps onto a second line rather than hiding names past
	 * its edge, so every choice stays in view. On a phone a name longer than the screen wraps inside its own tab. */
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: var(--so-space-2xs);
	}
	/* On a phone, four tabs or more sit in two equal columns, so none is left alone on a row. */
	@media (max-width: 599.98px) {
		.tabs__list:where(:has(> :global(:nth-child(4)))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--so-color-muted);
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		flex-shrink: 0;
		min-height: 44px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-width: 100%;
		color: var(--so-color-muted);
	}
	/* A label of any length wraps inside its own tab at every width rather than running out of it. */
	.tabs__label {
		min-inline-size: 0;
		text-align: start;
		overflow-wrap: anywhere;
	}
	/* The chosen section: full ink on a shallow fill of the ground's own ink, so it reads on paper, grey paper and ink. */
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		background-color: color-mix(in srgb, currentColor 8%, transparent);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		--so-btn-fg: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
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

	/* The panel: the copy, then its figure, one under the other on a phone. */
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
		min-width: 0;
	}
	.tabs__title {
		max-width: 20em;
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.tabs__content) :global(.tabs__action) {
		min-block-size: 24px;
		margin-block-start: var(--so-space-md);
	}
	@media (pointer: coarse) {
		:where(.tabs__content) :global(.tabs__action) {
			min-block-size: 44px;
		}
	}

	/* The figure: the picture square-cornered at 3:2, so switching tabs never moves the page, its caption under it. */
	.tabs__figure {
		min-width: 0;
		margin: 0;
	}
	:where(.tabs__figure) :global(.tabs__image) {
		width: 100%;
		min-height: 0;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.tabs__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.tabs__caption-number {
		margin-inline-end: var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-text);
	}
	:where(.tabs--tone-inverse) .tabs__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.tabs--tone-inverse) .tabs__caption-number {
		color: var(--so-color-on-inverse);
	}

	/* Published with no picture the figure closes; the editor keeps its frame so one can be added. */
	.tabs__figure:where(:not(.tabs--editing *)):where(:has(:global(.so-img--placeholder))) {
		display: none;
	}

	/* From tablet the copy takes the start column and the figure the wide one, the copy's first line level with the
	 * picture's top. With no picture, the heading holds a start rail and the copy runs beside it past a column rule. */
	@media (min-width: 768px) {
		:where(.tabs__list) :global(.tabs__tab) {
			padding-inline: var(--so-space-md);
		}
		.tabs__panel {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
		}
		.tabs__panel:where(:not(.tabs--editing *)):where(:has(.tabs__figure :global(.so-img--placeholder))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.tabs__content:where(:not(.tabs--editing *)):where(.tabs__panel--rail:has(.tabs__figure :global(.so-img--placeholder)) *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			align-items: start;
		}
		.tabs__content:where(:not(.tabs--editing *)):where(.tabs__panel--rail:has(.tabs__figure :global(.so-img--placeholder)) *)::after {
			content: '';
			grid-column: 2;
			grid-row: 1 / -1;
			align-self: stretch;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
			pointer-events: none;
		}
		.tabs__title:where(:not(.tabs--editing *)):where(.tabs__panel--rail:has(.tabs__figure :global(.so-img--placeholder)) *) {
			grid-column: 1;
			grid-row: 1 / -1;
			margin-block-end: 0;
			padding-inline-end: calc(var(--so-grid-gutter) / 2);
		}
		/* Each placed on its own row beside the rail, so the column rule's box does not push them below it. */
		:where(.tabs__panel--rail:not(.tabs--editing *):has(.tabs__figure :global(.so-img--placeholder)) .tabs__content) :global(.tabs__copy) {
			grid-column: 2;
			grid-row: 1;
			margin-inline-start: calc(var(--so-grid-gutter) / 2);
		}
		:where(.tabs__panel--rail:not(.tabs--editing *):has(.tabs__figure :global(.so-img--placeholder)) .tabs__content) :global(.tabs__action) {
			grid-column: 2;
			grid-row: 2;
			margin-inline-start: calc(var(--so-grid-gutter) / 2);
		}
	}
</style>
