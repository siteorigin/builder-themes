<script>
	/**
	 * A ruled index above or beside a topic. A single topic stands on its own. Print, a continuous
	 * guide and a visit without scripts give every topic its own heading and picture in reading order.
	 */
	import { onMount } from 'svelte';
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Who we help',
		heading = 'What would you like to plan for?',
		headingLevel = 'h2',
		lead = 'Three questions our planners hear at different points in a working life.',
		tabIcons = false,
		tabs,
		startAt = 1,
		showFrame = true,
		pictureFirst = false,
		indexLabel = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const action = (tab) => has(tab.actionLabel) && (has(tab.actionLink) || so_editing);
	const written = (tab) => has(tab.heading) || has(tab.copy) || action(tab);
	const included = (tab) => written(tab) || has(tab.image);
	const topics = $derived((tabs ?? []).filter(included));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!intro && !topics.length);
	const indexed = $derived(variant_layout !== 'all' && topics.length > 1);
	const vertical = $derived(variant_layout === 'index');
	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : String(topics.indexOf(tab) + 1).padStart(2, '0');
	const listName = $derived([indexLabel, heading, eyebrow].find(has) || topics.map(label).join(' · '));

	let chosen = $state(null);
	const open = $derived(activeItem(topics, chosen, Math.max(0, startAt - 1)));
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});

	function navigate(event) {
		if (!vertical || !['ArrowUp', 'ArrowDown'].includes(event.key)) return tabKey(event);
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const button = event.currentTarget;
		const choices = [...button.parentElement.querySelectorAll('[role="tab"]')].filter((el) => el.getClientRects().length);
		const at = choices.indexOf(button);
		if (at < 0) return;
		event.preventDefault();
		const next = choices[(at + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length];
		next.focus();
		next.click();
	}
</script>

<section
	class={[
		'tabs', !empty && 'so-section', `tabs--tone-${variant_tone}`, `tabs--layout-${variant_layout}`,
		indexed && 'tabs--interactive', pictureFirst && 'tabs--picture-first', so_o?.root, className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tabs__inner', so_o?.container]}>
		{#if intro}
			<div class={['tabs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tabs__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if indexed}
			<div
				class={['tabs__list', 'so-tablist', so_o?.list]}
				role="tablist"
				aria-orientation={vertical ? 'vertical' : 'horizontal'}
				aria-label={listName}
			>
				{#each tabs as tab (tab.id)}
					{#if included(tab)}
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
							onkeydown={navigate}
						>
							{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}
							<span class="tabs__label" data-so-text={has(tab.label) ? so_text?.('tabs.label', tab.id) : undefined}>{label(tab)}</span>
						</SoLink>
					{/if}
				{/each}
			</div>
		{/if}
		{#if topics.length}
			<div class={['tabs__panels', so_o?.panels]}>
				{#each tabs as tab (tab.id)}
					{#if included(tab)}
						<div
							class={[
								'tabs__panel', indexed && open !== tab.id && 'so-state-off',
								written(tab) && has(tab.image) && 'tabs__panel--paired'
							]}
							id={panelId(tab)}
							role={ready && indexed ? 'tabpanel' : undefined}
							aria-labelledby={ready && indexed ? tabId(tab) : undefined}
							tabindex={ready && indexed ? 0 : undefined}
						>
							{#if has(tab.label) && tab.label !== tab.heading}
								<p class="tabs__topic" data-so-text={indexed ? undefined : so_text?.('tabs.label', tab.id)}>{tab.label}</p>
							{/if}
							{#if written(tab)}
								<div class={['tabs__content', so_o?.tabCopy, so_oi?.[tab.id]?.tabCopy]}>
									{#if has(tab.heading)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.tabTitle, so_oi?.[tab.id]?.tabTitle]}>{tab.heading}</svelte:element>
									{/if}
									{#if has(tab.copy)}
										<div class={['tabs__copy', so_o?.tabText, so_oi?.[tab.id]?.tabText]}>
											<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} />
										</div>
									{/if}
									{#if action(tab)}
										<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.action, so_oi?.[tab.id]?.action]}>{tab.actionLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(tab.image)}
								<figure class={['tabs__frame', showFrame && 'tabs__frame--mounted', so_o?.frame, so_oi?.[tab.id]?.frame]}>
									<div class="tabs__clip">
										<SoImage
											image={tab.image} eager={so_eager && (!indexed || open === tab.id)}
											sizes="(min-width: 1200px) 700px, (min-width: 800px) 62vw, 100vw"
											class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]}
										/>
									</div>
								</figure>
							{/if}
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.tabs {
		display: grid;
		align-content: center;
		grid-template-columns: minmax(0, 1fr);
		container: topics / inline-size;
		overflow-wrap: anywhere;
		padding: var(--so-space-section) var(--so-container-gutter);
	}
	.tabs:where([hidden]) {
		display: none;
	}
	:where(.tabs) {
		--tabs-mark: var(--so-color-brand);
		--tabs-rule: var(--so-color-border);
	}
	:where(.tabs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.tabs--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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
		--tabs-mark: var(--so-color-accent);
		--tabs-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.tabs) {
		--tabs-mat: var(--so-color-surface-alt);
	}
	:where(.tabs--tone-muted) {
		--tabs-mat: var(--so-color-background);
		--tabs-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.tabs--tone-inverse) {
		--tabs-mat: color-mix(in srgb, currentColor 8%, transparent);
	}

	.tabs__inner {
		--tabs-index: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tabs__intro {
		grid-column: 1 / -1;
		max-width: 44rem;
	}
	.tabs__eyebrow,
	.tabs__topic {
		color: var(--tabs-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.tabs__eyebrow) + .tabs__heading {
		margin-block-start: var(--so-space-xs);
	}
	.tabs__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tabs__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.tabs__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	/* Labels take another line before a choice disappears beyond the edge. */
	.tabs__list {
		display: flex;
		flex-wrap: wrap;
		align-self: start;
		gap: var(--so-space-xs) var(--so-space-md);
		border-block-end: 1px solid var(--tabs-rule);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		display: inline-flex;
		align-items: center;
		min-width: min(44px, 100%);
		max-width: 100%;
		min-height: 44px;
		padding-block: var(--so-space-xs);
		color: inherit;
		text-align: start;
		white-space: normal;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.tabs__label {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	:where(.tabs__list) :global(.tabs__tab::after) {
		inset-inline: 0;
	}
	:where(.tabs--layout-index) .tabs__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		border-block-start: 1px solid currentColor;
	}
	:where(.tabs--layout-index .tabs__list) :global(.tabs__tab) {
		justify-content: start;
		padding-block: var(--so-space-md);
	}
	:where(.tabs--layout-index .tabs__list) :global(.tabs__tab:where(:not(:first-child))) {
		border-block-start: 1px solid var(--tabs-rule);
	}

	.tabs__panels {
		--tabs-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container: pages / inline-size;
		gap: var(--so-space-xl);
	}
	.tabs__panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		align-items: start;
		gap: var(--so-space-md);
	}
	.tabs__topic {
		grid-column: 1 / -1;
	}
	.tabs__content {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.tabs__title {
		max-width: 17em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tabs__copy {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-height: 44px;
		max-width: 100%;
	}
	.tabs__frame {
		width: 100%;
		max-width: var(--so-container-reading);
		margin: 0;
	}
	.tabs__frame--mounted {
		padding: var(--so-space-md);
		border: 1px solid var(--tabs-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--tabs-mat);
	}
	.tabs__clip {
		overflow: hidden;
	}
	:where(.tabs__clip) :global(.tabs__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	@media screen {
		:global(:where(.so-js)) :where(.tabs--interactive) .tabs__topic {
			display: none;
		}
		@container topics (min-width: 54rem) {
			:global(:where(.so-js)) :where(.tabs--interactive.tabs--layout-index) .tabs__inner {
				--tabs-columns: max(2, var(--so-grid-columns));
				--tabs-span: max(1, round(var(--tabs-columns) * var(--tabs-index) / 12, 1));
				grid-template-columns: repeat(var(--tabs-columns), minmax(0, 1fr));
				column-gap: var(--so-grid-gutter);
			}
			:global(:where(.so-js)) :where(.tabs--interactive.tabs--layout-index) .tabs__list {
				grid-column: 1 / span var(--tabs-span);
			}
			:global(:where(.so-js)) :where(.tabs--interactive.tabs--layout-index) .tabs__panels {
				grid-column: calc(var(--tabs-span) + 1) / -1;
			}
		}
	}
	:where(.tabs:not(.tabs--interactive)) .tabs__panel,
	:global(:where(:root:not(.so-js))) .tabs__panel {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	@container pages (min-width: 42rem) {
		.tabs__panel--paired {
			--tabs-tracks: max(2, var(--so-grid-columns));
			--tabs-words: min(var(--tabs-tracks) - 1, max(1, round(var(--tabs-tracks) * var(--tabs-split) / 12, 1)));
			grid-template-columns: repeat(var(--tabs-tracks), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.tabs__panel--paired) .tabs__content {
			grid-column: 1 / span var(--tabs-words);
		}
		:where(.tabs__panel--paired) .tabs__frame {
			grid-column: calc(var(--tabs-words) + 1) / -1;
			max-width: none;
		}
		:where(.tabs--picture-first .tabs__panel--paired) .tabs__frame {
			order: 1;
			grid-column: 1 / calc(-1 - var(--tabs-words));
		}
		:where(.tabs--picture-first .tabs__panel--paired) .tabs__content {
			order: 2;
			grid-column: calc(-1 - var(--tabs-words)) / -1;
		}
	}
	@media print {
		.tabs__panel {
			break-inside: avoid;
		}
	}
</style>
