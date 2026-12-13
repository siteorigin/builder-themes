<script>
	/** A service index with a labelled panel for every job. All panels stay readable in print and without scripts. */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our work',
		heading = 'What we do around the home',
		headingLevel = 'h2',
		lead = 'How we trace a fault, plan a repair or fit something new.',
		tabIcons = true,
		openAt = 1,
		variant_layout = 'default',
		tabs,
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
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);

	const linked = (tab) => has(tab.actionLabel) && (so_editing || has(tab.actionLink?.href));
	const written = (tab) => has(tab.heading) || has(tab.copy) || linked(tab);
	const shown = (tab) => so_editing || written(tab) || has(tab.image?.src);
	const available = $derived((tabs ?? []).filter(shown));
	const multiple = $derived(available.length > 1);
	const switches = $derived(variant_layout === 'switches');

	// The choice stays with the item through reordering and falls back when the editor removes it.
	let chosen = $state(null);
	const open = $derived(activeItem(available, chosen, Math.max(0, Math.round(openAt) - 1)));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, i) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : String(i + 1);
</script>

{#snippet rocker(on)}
	<!-- The raised end, the line and the ring distinguish the switch positions even without colour. -->
	<svg class="tabs__rocker" viewBox="0 0 88 56" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6">
		<circle cx="9" cy="28" r="3.5" /><path d="M7 30l4-4"/>
		<circle cx="79" cy="28" r="3.5" /><path d="M77 26l4 4"/>
		<rect x="26" y="2" width="36" height="52" rx="3" fill="currentColor" />
		<g transform={on ? 'rotate(180 44 28)' : undefined}>
			<path d="M29 5h30v46H29z" fill="var(--tabs-plate)" stroke="none" />
			<path d="M29 5h30v9H29z" fill="currentColor" opacity=".24" />
			<path d="M29 14h30" />
		</g>
		{#if on}
			<path d="M44 11v13" stroke-width="3" />
		{:else}
			<circle cx="44" cy="38" r="5" stroke-width="2.5" />
		{/if}
	</svg>
{/snippet}

{#if has(available) || so_editing}
<section class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, (variant_layout === 'media-first' || switches) && 'tabs--first', switches && 'tabs--switches', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if has(available)}
			{#if multiple}
				<div
					class={['tabs__list', 'so-tablist', switches && available.length === 4 && 'tabs__list--four', so_o?.list]}
					role="tablist" aria-label={has(heading) ? heading : has(eyebrow) ? eyebrow : 'Services'}
				>
					{#each tabs as tab, i (tab.id)}
						{#if shown(tab)}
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
								{#if switches}
									<span class="tabs__plate">
										{@render rocker(open === tab.id)}
										<span>{label(tab, i)}</span>
									</span>
								{:else}
									{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}{label(tab, i)}
								{/if}
							</SoLink>
						{/if}
					{/each}
				</div>
			{:else if has(available[0].label) && available[0].label !== available[0].heading}
				<p class={['tabs__single', so_o?.tab]} data-so-text={so_text?.('tabs.label', available[0].id)}>{available[0].label}</p>
			{/if}
			<div class={['tabs__panels', so_o?.panels]}>
				{#each tabs as tab, i (tab.id)}
					{#if shown(tab)}
						<!-- data-tab-label names the panel where every panel shows at once (in print). -->
						<div
							class={['tabs__panel', so_o?.panel, so_oi?.[tab.id]?.panel, open !== tab.id && 'so-state-off']}
							id={panelId(tab)}
							role={multiple ? 'tabpanel' : undefined}
							aria-labelledby={multiple ? tabId(tab) : undefined}
							tabindex={multiple ? 0 : undefined}
							data-tab-label={multiple ? label(tab, i) : undefined}
						>
							{#if written(tab)}
								<div class="tabs__content">
									{#if has(tab.heading)}<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.panelTitle, so_oi?.[tab.id]?.panelTitle]}>{tab.heading}</svelte:element>{/if}
									{#if has(tab.copy)}<div class={['tabs__copy', so_o?.panelCopy, so_oi?.[tab.id]?.panelCopy]}><SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} /></div>{/if}
									{#if linked(tab)}
										<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.panelAction]}>{tab.actionLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(tab.image?.src)}
								<figure class={['tabs__frame', so_o?.frame, so_oi?.[tab.id]?.frame]}>
									<SoImage image={tab.image} eager={so_eager && open === tab.id} sizes="100vw" class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
								</figure>
							{/if}
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's tabbed showcase: squared tabs on one hairline, the chosen one marked by the base stylesheet's brand
	 * underline, over a panel of copy beside a squared 3:2 picture. Long labels wrap before they can hide a service off screen.
	 */
	:where(.tabs--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.tabs--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.tabs--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --tabs-rule: color-mix(in srgb, currentColor 24%, transparent); --tabs-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.tabs { align-content: center; padding-block: var(--so-space-section); overflow-wrap: anywhere; container: service-index / inline-size; }
	.tabs__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.tabs__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.tabs__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.tabs__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.tabs__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.tabs__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tabs-quiet, var(--so-color-muted));
	}

	.tabs__single {
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px solid var(--tabs-rule, var(--so-color-border));
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-stretch: var(--so-container-label-lettering, normal);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.tabs__list {
		--tabs-switch-size: 100;
		display: flex;
		flex-wrap: wrap;
		min-width: 0;
		align-items: stretch;
		border-block-end: 1px solid var(--tabs-rule, var(--so-color-border));
		margin-inline: calc(-1 * var(--so-space-xs));
		column-gap: var(--so-space-sm);
	}
	:where(.tabs__list) :global(.tabs__tab) {
		flex: 0 1 auto;
		min-inline-size: min(44px, 100%);
		text-align: start;
		white-space: normal;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 48px;
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		max-inline-size: min(16em, 100%);
		color: var(--tabs-quiet, var(--so-color-muted));
	}
	.tabs__panels { --tabs-split: 5; min-width: 0; }
	.tabs__panel { display: grid; row-gap: var(--so-space-lg); min-width: 0; }
	.tabs__content { display: grid; align-content: center; justify-items: start; gap: var(--so-space-sm); min-width: 0; }
	.tabs__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.tabs__copy { max-width: 32em; color: var(--tabs-quiet, var(--so-color-muted)); }
	:where(.tabs__content) :global(.tabs__action) { padding-block: var(--so-space-sm); padding-inline: 0; }
	.tabs__frame { margin: 0; min-width: 0; overflow: hidden; border-radius: var(--so-radius-md); background: var(--so-color-surface-alt); }
	:where(.tabs__frame) :global(.tabs__image) { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
	:where(.tabs__frame) :global(img.tabs__image) { display: block; }

	/* All panels have a generated label above them on paper and without scripts. Leave it the first row. */
	@container service-index (min-width: 768px) {
		.tabs__panel:where(:has(.tabs__content + .tabs__frame)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--tabs-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		:where(.tabs--first) .tabs__panel:where(:has(.tabs__content + .tabs__frame)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-space-2xl)) * var(--tabs-split) / 12));
		}
		.tabs__content:where(:only-child) { max-width: var(--so-container-reading); }
		.tabs__frame:where(:only-child) { max-width: var(--so-container-reading); }
	}
	:where(.tabs--first) .tabs__content { order: 1; }
	.tabs__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	/* A bank of wall switches for a lighting scheme. Each plate stays together on a narrow wall. */
	:where(.tabs--switches) .tabs__inner { gap: var(--so-space-lg); }
	:where(.tabs--switches) .tabs__list {
		--tabs-basis: max(5.5rem, 29%);
		margin-inline: 0;
		gap: var(--so-space-xs);
		border-block-end: 0;
	}
	.tabs__list--four { --tabs-basis: 44%; }
	:where(.tabs--switches .tabs__list) :global(.tabs__tab) {
		--tabs-plate: var(--so-color-surface);
		--tabs-legend: var(--so-color-text);
		--so-surface-ink: var(--tabs-legend);
		--so-surface-ink-text: var(--tabs-plate);
		--so-surface-ink-hover: var(--tabs-legend);
		--so-surface-ink-secondary: var(--tabs-legend);
		--so-surface-ink-secondary-edge: color-mix(in srgb, var(--tabs-legend) 64%, transparent);
		flex: 1 1 var(--tabs-basis);
		container: switch / inline-size;
		max-inline-size: 100%;
		justify-content: center;
		font-size: clamp(var(--so-text-body-size), 1.6cqi, var(--so-text-h3-size));
		padding-block: var(--so-space-sm);
		background-color: var(--tabs-plate);
		border-radius: var(--so-radius-md);
		outline: 1px solid color-mix(in srgb, var(--tabs-legend) 36%, transparent);
		outline-offset: -1px;
	}
	:where(.tabs--switches .tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
		--tabs-plate: var(--so-color-accent);
		--tabs-legend: var(--so-color-on-accent, var(--so-color-text));
	}
	.tabs__plate {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		align-items: center;
		text-align: center;
		color: var(--tabs-legend);
		min-width: 0;
		width: 100%;
	}
	.tabs__rocker {
		display: block;
		width: min(100%, 5rem * var(--tabs-switch-size) / 100);
		height: auto;
		flex: none;
	}
	:where(.tabs--switches .tabs__list) :global(.tabs__tab:where(:focus-visible)) {
		outline: 3px solid var(--tabs-legend);
		outline-offset: -5px;
	}
	@media (hover: hover) {
		:where(:global(.tabs__tab:hover)) .tabs__plate { text-decoration: underline; text-underline-offset: 0.2em; }
	}
	@container service-index (min-width: 48rem) {
		:where(.tabs--switches) .tabs__intro:where(:has(.tabs__heading + .tabs__lead)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			max-width: none;
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.tabs--switches) .tabs__eyebrow { grid-column: 1 / -1; }
		.tabs__list--four { --tabs-basis: 21%; }
	}
	@container service-index (min-width: 60rem) {
		:where(.tabs--switches) .tabs__list { --tabs-basis: 14%; }
	}
	@container switch (min-width: 13rem) {
		.tabs__plate { flex-direction: row; justify-content: center; text-align: start; }
		.tabs__rocker { width: min(48%, 6rem * var(--tabs-switch-size) / 100); }
	}
	@media (forced-colors: active) {
		.tabs__rocker { forced-color-adjust: none; color: ButtonText; --tabs-plate: ButtonFace; }
		:where(.tabs--switches .tabs__list) :global(.tabs__tab:where([aria-selected='true'])) { border: 3px double ButtonText; }
	}
	@media (forced-colors: active) { .tabs__eyebrow::before { background: Highlight; } }
</style>
