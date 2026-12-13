<script>
	/** Each panel keeps its place in print. Only sets with two or more panels need a tab list. */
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
		tabs,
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
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	let chosen = $state(null);
	const open = $derived(activeItem(panels, chosen, Math.max(0, startTab - 1)));
	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : String(i + 1);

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
							aria-orientation="horizontal"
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
										onkeydown={tabKey}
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
											<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes="auto, 100vw" class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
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
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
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
	/*
	 * The Panels' split: how many of twelve columns each panel's copy takes beside its picture. Plainly: side by side
	 * from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.tabs__panels) {
		--tabs-split: 5;
	}
	@media (min-width: 768px) {
		:where(.tabs--layout-media-first .tabs__content) {
			order: 1;
		}
		:where(.tabs--layout-default .tabs__panel, .tabs--layout-media-first .tabs__panel) {
			display: flex;
		}
		:where(.tabs__panel > .tabs__content) {
			flex: var(--tabs-split) 1 0;
			min-width: 0;
		}
		:where(.tabs__panel > .tabs__frame) {
			flex: calc(12 - var(--tabs-split)) 1 0;
			min-width: 0;
		}
	}
</style>
