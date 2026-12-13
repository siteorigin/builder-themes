<script>
	/** The small square in a picture tab is a crop of the openable panel, never its only label. */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Care by material',
		headingLevel = 'h2',
		lead = 'Look for the fibre on the label before washing. Give clothes time to air between wears.',
		tabIcons = true,
		tabs = [],
		variant_tone = 'default',
		variant_navigation = 'labels',
		variant_layout = 'default',
		variant_frame = 'landscape',
		firstTab = 1,
		groupLabel = 'Options',
		so_oi,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// Clearing the field can leave an empty paragraph or an empty list.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && (value.type === 'image' || value.type === 'hr' || readable(value.spans ?? value.items ?? value.rows ?? value.text));
	const uid = $props.id();
	const itemHeading = $derived(has(heading) ? `h${Math.min(6, (Number(headingLevel.slice(1)) || 2) + 1)}` : headingLevel);
	// A label alone has nothing to open. A picture, on the other hand, can carry the whole panel.
	const action = (tab) => has(tab.actionLabel) && has(tab.actionLink);
	const copy = (tab) => has(tab.heading) || readable(tab.copy) || action(tab);
	const visible = (tab) => !!tab && (has(tab.image) || copy(tab));
	const panels = $derived(Array.isArray(tabs) ? tabs.filter(visible) : []);
	const multiple = $derived(panels.length > 1);
	const swatches = $derived(variant_navigation === 'swatches' && panels.some((tab) => has(tab.image)));
	const label = (tab) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : `Tab ${panels.indexOf(tab) + 1}`;
	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;

	let chosen = $state(null);
	const open = $derived(activeItem(panels, chosen, Math.max(0, Math.round(firstTab || 1) - 1)));
</script>

<section
	class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`, `tabs--frame-${variant_frame}`, swatches && 'tabs--swatches', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['tabs__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['tabs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['tabs__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['tabs__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['tabs__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if panels.length}
			<div class="tabs__showcase">
				{#if multiple}
					<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={has(heading) ? heading : has(groupLabel) ? groupLabel : 'Options'}>
						{#each tabs as tab (tab.id)}
							{#if visible(tab)}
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
									{#if swatches && has(tab.image)}
										<span class="tabs__sample" aria-hidden="true"><SoImage image={tab.image} sizes="64px" class="tabs__swatch" /></span>
									{:else if !swatches && tabIcons && has(tab.icon)}
										<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />
									{/if}
									<span class="tabs__label" data-so-text={has(tab.label) ? so_text?.('tabs.label', tab.id) : undefined}>{label(tab)}</span>
								</SoLink>
							{/if}
						{/each}
					</div>
				{/if}
				<div class={['tabs__panels', so_o?.panels]}>
					{#each tabs as tab (tab.id)}
						{#if visible(tab)}
							{@const singleLabel = !multiple && has(tab.label) && tab.label !== tab.heading}
							<div
								class={['tabs__panel', has(tab.image) && (copy(tab) || singleLabel) && 'tabs__panel--pair', open !== tab.id && 'so-state-off']}
								id={panelId(tab)}
								{...(multiple ? { role: 'tabpanel', tabindex: 0, 'aria-labelledby': tabId(tab) } : {})}
								data-tab-label={multiple && has(tab.label) && tab.label !== tab.heading ? tab.label : undefined}
							>
								{#if has(tab.image)}
									<figure class={['tabs__frame', so_o?.frame, so_oi?.[tab.id]?.frame]}>
										<SoImage
											image={tab.image}
											fallbackAlt={has(tab.heading) ? tab.heading : tab.label}
											eager={so_eager && open === tab.id}
											sizes="auto, (min-width: 1280px) 720px, (min-width: 768px) 60vw, 100vw"
											class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]}
										/>
									</figure>
								{/if}
								{#if copy(tab) || singleLabel}
									<div class={['tabs__content', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}>
										{#if singleLabel}
											<p class="tabs__standalone" data-so-text={so_text?.('tabs.label', tab.id)}>{tab.label}</p>
										{/if}
										{#if has(tab.heading)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelTitle, so_oi?.[tab.id]?.panelTitle]}>{tab.heading}</svelte:element>
										{/if}
										{#if readable(tab.copy)}
											<div class={['tabs__copy', so_o?.panelBody, so_oi?.[tab.id]?.panelBody]}>
												<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} />
											</div>
										{/if}
										{#if action(tab)}
											<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.action, so_oi?.[tab.id]?.action]}>{tab.actionLabel}</SoLink>
										{/if}
									</div>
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
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.tabs:where(.tabs--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tabs:where(.tabs--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .tabs:where(:not(:has(.tabs__inner > *))) {
		display: none;
	}
	.tabs__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: swatch-card / inline-size;
	}
	.tabs__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.tabs__showcase {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: var(--so-space-xs) var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		text-align: start;
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-xs);
		color: var(--so-color-muted);
		white-space: normal;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
	}
	:where(.tabs--tone-inverse .tabs__list) :global(.tabs__tab) {
		color: var(--so-color-on-inverse);
	}
	.tabs__label {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	:global(:where(.tabs__tab[aria-selected='true'])) .tabs__label {
		font-weight: var(--so-text-h3-weight);
	}
	:where(.tabs--swatches) .tabs__list {
		gap: var(--so-space-xs);
	}
	:where(.tabs--swatches .tabs__list) :global(.tabs__tab) {
		flex: 1 1 8.5em;
		gap: var(--so-space-sm);
		flex-wrap: wrap;
		padding-block: var(--so-space-sm);
	}
	:where(.tabs--swatches) .tabs__label {
		flex: 1 1 3.5em;
	}
	.tabs__sample {
		flex: 0 1 auto;
		width: min(100%, 2.75rem);
	}
	:where(.tabs__sample) :global(.tabs__swatch) {
		width: 100%;
		aspect-ratio: 1;
		object-fit: cover;
	}

	/* On a narrow shelf keep a set of three together, samples above their names.
	   Larger type gives each tab as much room as it needs. */
	@container swatch-card (max-width: 32rem) {
		:where(.tabs--swatches .tabs__list) :global(.tabs__tab) {
			flex: 1 1 max(min(100%, 5em), 27%);
			flex-direction: column;
			justify-content: center;
			gap: var(--so-space-xs);
			text-align: center;
		}
		:where(.tabs--swatches .tabs__list:has(> :nth-child(4):last-child)) :global(.tabs__tab) {
			flex-basis: 40%;
		}
		:where(.tabs--swatches) .tabs__label {
			flex: none;
			max-width: 100%;
		}
	}

	.tabs__panels {
		--tabs-split: 5;
	}
	.tabs__panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-lg);
	}
	.tabs__content {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.tabs__standalone {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.tabs__title {
		max-width: 28em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.tabs__content) .tabs__copy {
		max-width: min(100%, 38em);
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.tabs--tone-inverse .tabs__content) .tabs__copy {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		max-width: 100%;
		text-align: start;
	}
	:where(.tabs--tone-inverse .tabs__content) :global(.tabs__action) {
		color: var(--so-color-on-inverse);
	}
	.tabs__frame {
		width: 100%;
		max-width: 46rem;
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.tabs__frame) :global(.tabs__image) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.tabs--frame-portrait .tabs__frame) :global(.tabs__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.tabs--frame-square .tabs__frame) :global(.tabs__image) {
		aspect-ratio: 1;
	}
	@container swatch-card (min-width: 43rem) {
		.tabs__panel:where(.tabs__panel--pair) {
			grid-auto-flow: dense;
			--tabs-columns: max(2, var(--so-grid-columns));
			--tabs-share: clamp(4, var(--tabs-split), 8);
			--tabs-span: clamp(1, round(var(--tabs-columns) * var(--tabs-share) / 12, 1), var(--tabs-columns) - 1);
			grid-template-columns: repeat(var(--tabs-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.tabs__panel--pair) .tabs__content {
			grid-column: 1 / span var(--tabs-span);
		}
		:where(.tabs__panel--pair) .tabs__frame {
			grid-column: calc(var(--tabs-span) + 1) / -1;
			max-width: none;
		}
		:where(.tabs--layout-picture-first .tabs__panel--pair) .tabs__frame {
			grid-column: 1 / span calc(var(--tabs-columns) - var(--tabs-span));
		}
		:where(.tabs--layout-picture-first .tabs__panel--pair) .tabs__content {
			grid-column: span var(--tabs-span) / -1;
		}
	}
</style>
