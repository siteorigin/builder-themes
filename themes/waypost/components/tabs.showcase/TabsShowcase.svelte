<script>
	/**
	 * A tabbed showcase as an index of places: a ruled row of text tabs (square, a bar under the one open) over one
	 * panel, which is a picture and a sand plate of copy that meet edge to edge: the heading and text at the start of
	 * the plate and the action at its foot. A panel with no picture is the plate alone, heading and text side by side.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern: one tab is open, the arrow keys,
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
		lead = 'Spend a morning in the gardens, stay for lunch or take a room for the night.',
		tabIcons = true,
		tabs,
		firstTab = 1,
		wrapTabs = false,
		tabListLabel = 'Highlights',
		showWhole = false,
		variant_layout = 'media-end',
		variant_tone = 'default',
		so_text,
		so_editing,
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
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);

	/** The tab the visitor chose; until then (or once it is removed) the chosen starting panel is open. */
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = (tab) => has(tab.actionLabel) && (has(tab.actionLink) || so_editing);
	const words = (tab) => has(tab.heading) || has(tab.copy) || action(tab);
	const usable = (tab) => words(tab) || has(tab.image);
	const available = $derived((tabs ?? []).filter(usable));
	const multiple = $derived(available.length > 1);
	const open = $derived(activeItem(available, chosen, Math.max(0, Math.round(firstTab) - 1)));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : String(available.findIndex((item) => item.id === tab.id) + 1);

	// Bring even a later starting tab into the scrollable index, without moving the page.
	let index = $state();
	let indexWidth = $state(0);
	$effect(() => {
		if (!index || !indexWidth || !open || wrapTabs) return;
		const selected = index.querySelector('[aria-selected="true"]');
		if (!selected) return;
		const row = index.getBoundingClientRect();
		const tab = selected.getBoundingClientRect();
		if (tab.left < row.left) index.scrollLeft += tab.left - row.left;
		else if (tab.right > row.right) index.scrollLeft += tab.right - row.right;
	});
</script>

{#if hasIntro || available.length || so_editing}
	<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`, showWhole && 'tabs--whole', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['tabs__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['tabs__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tabs__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} id={`${uid}-title`} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if available.length}
				<div class="tabs__switcher">
					{#if multiple}
						<div
							class={['tabs__list', 'so-tablist', wrapTabs && 'tabs__list--wrap', so_o?.list]}
							role="tablist"
							bind:this={index}
							bind:clientWidth={indexWidth}
							aria-labelledby={has(heading) ? `${uid}-title` : undefined}
							aria-label={has(heading) ? undefined : has(tabListLabel) ? tabListLabel : 'Highlights'}
						>
							{#each tabs as tab (tab.id)}
								{#if usable(tab)}
									<SoLink
										data-so-text={so_text?.('tabs.label', tab.id)}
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
										{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}
										<span>{label(tab)}</span>
									</SoLink>
								{/if}
							{/each}
						</div>
					{:else if has(available[0].label) && available[0].label !== available[0].heading}
						<p class="tabs__eyebrow" data-so-text={so_text?.('tabs.label', available[0].id)}>{available[0].label}</p>
					{/if}
					<div class={['tabs__panels', so_o?.panels]}>
						{#each tabs as tab (tab.id)}
							{#if usable(tab)}
								{@const bare = !has(tab.image)}
								{@const spread = bare && has(tab.heading) && (has(tab.copy) || action(tab))}
								<!-- data-tab-label restores the index label when all panels are read in print. -->
								<div
									class={['tabs__panel', bare && 'tabs__panel--bare', spread && 'tabs__panel--spread', !words(tab) && 'tabs__panel--photo', open !== tab.id && 'so-state-off', so_o?.panel]}
									id={panelId(tab)}
									role={multiple ? 'tabpanel' : undefined}
									aria-labelledby={multiple ? tabId(tab) : undefined}
									tabindex={multiple ? 0 : undefined}
									data-tab-label={multiple ? label(tab) : undefined}
								>
									{#if words(tab)}
										<div class={['tabs__content', so_o?.content]}>
											{#if has(tab.heading)}
												<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.title, so_oi?.[tab.id]?.title]}>{tab.heading}</svelte:element>
											{/if}
											{#if has(tab.copy)}
												<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} class={['tabs__copy', so_o?.copy]} />
											{/if}
											{#if action(tab)}
												<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.action, so_oi?.[tab.id]?.action]}>{tab.actionLabel}</SoLink>
											{/if}
										</div>
									{/if}
									{#if has(tab.image)}
										<figure class={['tabs__frame', so_o?.frame]}>
											<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes={words(tab) ? '(min-width: 1280px) 710px, (min-width: 768px) 60vw, 100vw' : '100vw'} class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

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

	/* Keep the active tab in view, even for labels wider than the row. */
	.tabs__switcher {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.tabs__list {
		display: flex;
		gap: var(--so-space-xs);
		overflow-x: auto;
		border-block-end: 1px solid var(--tabs-rule);
		color: inherit;
	}
	:where(.tabs__list) :global(.tabs__tab) {
		flex: none;
		min-height: 48px;
		align-items: center;
		display: inline-flex;
		white-space: normal;
		text-align: start;
		max-inline-size: 100%;
		min-inline-size: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--tabs-muted);
	}
	.tabs__list--wrap {
		flex-wrap: wrap;
	}
	@container showcase (min-width: 44rem) {
		.tabs__list {
			gap: var(--so-space-lg);
		}
	}

	.tabs__panels {
		min-width: 0;
	}
	.tabs__panel {
		--tabs-split: 5;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.tabs__panel:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.tabs__frame {
		order: 0;
		margin: 0;
		min-width: 0;
		overflow: clip;
	}
	:where(.tabs__frame) :global(.tabs__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.tabs--whole) :global(.tabs__image) {
		aspect-ratio: auto;
		object-fit: contain;
	}
	.tabs__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
		padding: var(--so-space-lg);
		order: 1;
		background: var(--tabs-plate);
		color: var(--tabs-plate-ink);
	}
	.tabs__title {
		max-width: min(14em, 100%);
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.tabs__content) :global(.tabs__copy) {
		max-width: min(32em, 100%);
		min-inline-size: 0;
	}
	:where(.tabs__content) :global(.tabs__action) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: auto;
	}

	/* The split divides only the picture and plate. On paper the index name takes a row above them. */
	@container showcase (min-width: 44rem) {
		.tabs__panel {
			display: grid;
			--tabs-plate-width: calc(100% * var(--tabs-split) / 12);
			grid-template-columns: var(--tabs-plate-width) minmax(0, 1fr);
		}
		:where(.tabs--layout-media-start) .tabs__panel {
			grid-template-columns: minmax(0, 1fr) var(--tabs-plate-width);
		}
		.tabs__content {
			padding: var(--so-space-xl);
		}
		:where(.tabs--layout-media-end) .tabs__frame {
			order: 2;
		}
		.tabs__frame {
			align-self: center;
		}
		:where(.tabs__panel--bare) .tabs__content,
		:where(.tabs__panel--photo) .tabs__frame {
			grid-column: 1 / -1;
		}
		:where(.tabs__panel--spread) .tabs__content {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.tabs__panel--spread) :global(.tabs__copy),
		:where(.tabs__panel--spread) :global(.tabs__action) {
			grid-column: 2;
			justify-self: start;
		}
	}
</style>
