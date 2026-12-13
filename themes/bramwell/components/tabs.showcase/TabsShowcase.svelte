<script>
	/**
	 * Ruled tabs. The move: the tab row is a ruled strip, a strong rule above it and a hairline below, the chosen tab
	 * marked by its bar and its ink, and under it a panel of copy beside a framed picture. Nothing is a card.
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
		eyebrow = 'Who we help',
		heading = 'Where owners ask for a second opinion',
		headingLevel = 'h2',
		lead = 'From a founder stretched thin to a family planning a handover, the first question is often who gets to make a decision.',
		tabIcons = true,
		listLabel = '',
		tabs = [],
		variant_tone = 'default',
		variant_layout = 'tabs',
		variant_picture = 'end',
		so_editing,
		so_oi,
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
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);

	const hasAction = (tab) => has(tab.actionLabel) && (has(tab.actionLink) || so_editing);
	const hasBody = (tab) => has(tab.heading) || has(tab.copy) || hasAction(tab);
	const panels = $derived(tabs.filter((tab) => so_editing || hasBody(tab) || has(tab.image)));
	const interactive = $derived(variant_layout === 'tabs' && panels.length > 1);

	/** The tab the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(panels, chosen, 0));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	// A standalone topic has neither tab semantics nor a place in the tab order. The printed
	// label belongs to the panel, above the pair of columns that holds its picture and copy.
	function panelAttributes(tab) {
		if (!interactive) return {};
		return {
			id: panelId(tab),
			role: 'tabpanel',
			'aria-labelledby': tabId(tab),
			tabindex: 0,
			'data-tab-label': has(tab.label) && tab.label !== tab.heading ? tab.label : undefined
		};
	}
	function label(tab) {
		if (has(tab.label)) return tab.label;
		if (has(tab.heading)) return tab.heading;
		if (has(tab.image?.alt)) return tab.image.alt;
		return String(panels.indexOf(tab) + 1).padStart(2, '0');
	}
	// A partially visible tab can receive focus without the browser bringing its full label into view.
	// Move only the strip, keeping the panel and the page still.
	function reveal(event) {
		const button = event.currentTarget;
		const strip = button.parentElement;
		if (!strip || strip.scrollWidth <= strip.clientWidth) return;
		const edge = strip.getBoundingClientRect();
		const box = button.getBoundingClientRect();
		const shift = Math.min(0, box.left - edge.left) + Math.max(0, box.right - edge.right);
		if (shift) strip.scrollBy({ left: shift, behavior: 'instant' });
	}
</script>

<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['tabs__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['tabs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tabs__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if interactive}
			<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(listLabel) ? listLabel : has(heading) ? heading : has(eyebrow) ? eyebrow : 'Tabs'}>
				{#each tabs as tab (tab.id)}
					{#if panels.includes(tab)}
						<SoLink
							appearance="plain"
							so_control
							class="tabs__tab"
							role="tab"
							id={tabId(tab)}
							aria-selected={open === tab.id}
							aria-controls={panelId(tab)}
							tabindex={open === tab.id ? 0 : -1}
							onfocus={reveal}
							onclick={(event) => { chosen = tab.id; reveal(event); }}
							onkeydown={tabKey}
						>
							{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}
							<span class="tabs__label">{label(tab)}</span>
						</SoLink>
					{/if}
				{/each}
			</div>
		{/if}
		{#if has(panels)}
			<div class={['tabs__panels', variant_picture === 'start' && 'tabs__panels--start', so_o?.panels]}>
				{#each tabs as tab (tab.id)}
					{#if panels.includes(tab)}
						<div class={['tabs__panel', !interactive && 'tabs__panel--open', interactive && open !== tab.id && 'so-state-off']} {...panelAttributes(tab)}>
							{#if !interactive && has(tab.label) && tab.label !== tab.heading}
								<p class="tabs__tag">
									{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} />{/if}
									<span data-so-text={so_text?.('tabs.label', tab.id)}>{tab.label}</span>
								</p>
							{/if}
							<div class="tabs__pair">
								{#if hasBody(tab)}
									<div class={['tabs__content', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}>
										{#if has(tab.heading)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelTitle, so_oi?.[tab.id]?.panelTitle]}>{tab.heading}</svelte:element>
										{/if}
										{#if has(tab.copy)}
											<div class={['tabs__copy', so_o?.panelText, so_oi?.[tab.id]?.panelText]}>
												<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} />
											</div>
										{/if}
										{#if hasAction(tab)}
											<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class="tabs__action">{tab.actionLabel}</SoLink>
										{/if}
									</div>
								{/if}
								{#if has(tab.image)}
									<figure class={['tabs__frame', so_o?.frame, so_oi?.[tab.id]?.frame]}>
										<div class={['tabs__crop', tab.image.height > tab.image.width && 'tabs__crop--portrait']}>
											<SoImage image={tab.image} eager={so_eager && (!interactive || open === tab.id)} sizes="auto, (min-width: 1024px) 600px, 100vw" class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
										</div>
									</figure>
								{/if}
							</div>
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground at no specificity. */
	:where(.tabs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.tabs--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tabs {
		--tabs-quiet: var(--so-color-muted);
		--tabs-rule: color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.tabs:where(.tabs--tone-inverse) {
		--tabs-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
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
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tabs--tone-inverse) .tabs__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.tabs__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tabs__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--tabs-quiet);
	}

	/* The tab row: a strong rule above, a hairline below, the chosen tab's bar sitting on that hairline. A row too long
	   for the screen scrolls sideways. */
	.tabs__list {
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		gap: var(--so-space-md);
		overflow-x: auto;
		border-block-start: 1px solid currentColor;
		border-block-end: 1px solid var(--tabs-rule);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--tabs-quiet);
		display: flex;
		align-items: center;
		flex-shrink: 0;
		min-width: 44px;
		max-width: min(24em, 86%);
		min-height: 48px;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-align: start;
		color: var(--tabs-quiet);
	}
	/* Long labels wrap within their own tab, leaving a glimpse of the next one on a phone. */
	.tabs__label {
		padding-block: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: anywhere;
		white-space: normal;
	}
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		color: inherit;
		--so-btn-fg: currentColor;
	}

	/* The Panels part. Its split is how many of twelve columns each panel's copy takes beside its picture from tablet
	   up. */
	.tabs__panels {
		--tabs-split: 5;
		container-type: inline-size;
	}
	.tabs__panel--open {
		border-block-start: 1px solid var(--tabs-rule);
		padding-block-start: var(--so-space-xl);
	}
	.tabs__panel--open:where(:first-child) {
		border-color: currentColor;
	}
	.tabs__panel--open:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
	}
	.tabs__tag {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--tabs-quiet);
	}
	.tabs__pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.tabs__title {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.tabs__copy {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--tabs-quiet);
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		margin-block-start: var(--so-space-md);
	}
	/* The picture: a framed print, a hairline and a narrow mat, never stretched. */
	.tabs__frame {
		padding: var(--so-space-xs);
		border: 1px solid var(--tabs-rule);
		border-radius: var(--so-radius-lg);
	}
	.tabs__crop {
		overflow: clip;
	}
	:where(.tabs__crop) :global(.tabs__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:where(.tabs__crop--portrait) :global(.tabs__image) {
		object-position: 50% 16%;
	}

	@container (min-width: 42rem) {
		.tabs__pair {
			display: flex;
			gap: var(--so-space-2xl);
		}
		:where(.tabs__pair) > .tabs__content {
			flex: var(--tabs-split) 1 0;
			min-width: 0;
		}
		:where(.tabs__pair) > .tabs__frame {
			flex: calc(12 - var(--tabs-split)) 1 0;
			min-width: 0;
		}
		:where(.tabs__panels--start) .tabs__frame {
			order: -1;
		}
		/* Content on its own keeps a reading measure. */
		:where(.tabs__pair) > .tabs__content:where(:only-child),
		:where(.tabs__pair) > .tabs__frame:where(:only-child) {
			flex: 0 1 40rem;
		}
	}
</style>
