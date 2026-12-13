<script>
	/**
	 * Broadsheet's section tabs: the opening and, under it, the sections' names in small capitals on one row (wrapping
	 * only when they outgrow the page) are centred from tablet width and share the start edge on a phone. The chosen name
	 * is in full ink over the theme's red bar, its one mark, as the masthead marks its current link; the others are muted
	 * (REVIEW.md D33). The panel is a picture beside text: the panel's heading, copy and action in the start column, and
	 * by default the picture at 3:2 in the wide one. Its name comes from the tab. Published with no picture, its frame
	 * closes and the panel becomes two columns of type, the heading in a start rail and the copy beside it, parted by a
	 * column rule; the editor keeps the empty frame so a picture can be added.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern: the opening panel is the author's choice, the arrow keys,
	 * Home and End move between them, and a closed panel takes so-state-off rather than leaving the page, so it still
	 * prints and still shows without scripts.
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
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
		firstTab = 1,
		fit = 'crop',
		variant_layout = 'default',
		tabs,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi,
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

	const text = visitorText();
	const action = (tab) => has(tab.actionLabel) && (so_editing || has(tab.actionLink));
	const words = (tab) => has(tab.heading) || has(tab.copy) || action(tab);
	const pictured = (tab) => so_editing || has(tab.image);
	const populated = (tab) => pictured(tab) || words(tab);
	const visible = $derived((tabs ?? []).filter(populated));
	const many = $derived(visible.length > 1);
	let chosen = $state(null);
	const open = $derived(activeItem(visible, chosen, Math.max(0, Math.floor(firstTab) - 1)));

	const tabId = (tab) => `${uid}-tab-${itemKey(tab.id)}`;
	const panelId = (tab) => `${uid}-panel-${itemKey(tab.id)}`;
	const label = (tab, index) => has(tab.label) ? tab.label : has(tab.heading) ? tab.heading : fill(text().imageCount, { index: index + 1, count: visible.length });
	const names = $derived(visible.map(label));
	const listName = $derived(has(heading) ? heading : has(eyebrow) ? eyebrow : names.join(', '));
	const railed = (tab) => !pictured(tab) && has(tab.heading) && (has(tab.copy) || action(tab));
</script>

<section
	class={['tabs', 'so-section', `tabs--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div data-layout={variant_layout} class={['tabs__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="tabs__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tabs__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tabs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tabs__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div hidden={!visible.length} class={['tabs__showcase', so_o?.showcase]}>
			{#if many}
				<div class={['tabs__list', 'so-tablist', so_o?.list]} role="tablist" aria-label={listName} data-long={names.some((name) => name.length > 18)}>
					{#each tabs as tab (tab.id)}
						{#if populated(tab)}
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
								{#if tabIcons && has(tab.icon)}<SoIcon name={tab.icon} class="so-link__icon so-link__icon--start" />{/if}<span data-so-text={so_text?.('tabs.label', tab.id)} class="tabs__label">{label(tab, visible.indexOf(tab))}</span>
							</SoLink>
						{/if}
					{/each}
				</div>
			{/if}
			<div class={['tabs__panels', so_o?.panels]}>
				{#each tabs as tab (tab.id)}
					{@const active = open === tab.id}
					<!-- The tab's label prints above its panel. A lone panel needs no controls. -->
					<div
						hidden={!populated(tab)}
						class={['tabs__panel', railed(tab) && 'tabs__panel--rail', !active && 'so-state-off', so_o?.panel, so_oi?.[tab.id]?.panel]}
						id={panelId(tab)}
						role={many && populated(tab) ? 'tabpanel' : undefined}
						aria-labelledby={many && populated(tab) ? tabId(tab) : undefined}
						tabindex={many && populated(tab) ? 0 : undefined}
						data-tab-label={many && has(tab.label) ? tab.label : undefined}
					>
						{#if !many && has(tab.label) && tab.label !== tab.heading}
							<p data-so-text={so_text?.('tabs.label', tab.id)} class="tabs__single">{tab.label}</p>
						{/if}
						<div hidden={!words(tab)} class="tabs__content">
							{#if has(tab.heading)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('tabs.heading', tab.id)} class={['tabs__title', so_o?.title, so_oi?.[tab.id]?.title]}>{tab.heading}</svelte:element>
							{/if}
							{#if has(tab.copy)}
								<div class={['tabs__copy', so_o?.copy, so_oi?.[tab.id]?.copy]}>
									<SoRichText data-so-text={so_text?.('tabs.copy', tab.id)} value={tab.copy} />
								</div>
							{/if}
							{#if has(tab.actionLabel)}
								<SoLink data-so-text={so_text?.('tabs.actionLabel', tab.id)} link={tab.actionLink} appearance="text" class={['tabs__action', so_o?.action, so_oi?.[tab.id]?.action]}>{tab.actionLabel}</SoLink>
							{/if}
						</div>
						{#if pictured(tab)}
							<div data-fit={has(tab.image) ? fit : 'crop'} class={['tabs__figure', so_o?.frame, so_oi?.[tab.id]?.frame]}>
								<SoImage image={tab.image} eager={so_eager && active} sizes="auto, (min-width: 768px) 58vw, 100vw" class={['tabs__image', so_o?.image, so_oi?.[tab.id]?.image]} />
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.tabs {
		padding-block: var(--so-space-section);
		/* A taller minimum height, set by the owner, centres the content; at its own height it changes nothing. */
		align-content: center;
		overflow-wrap: anywhere;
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
	.tabs__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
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
	.tabs__lead:where(.tabs__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.tabs__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.tabs__showcase:where(:not([hidden])) {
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
		/* Out by a tab's own padding, so the first name starts on the opening's edge. */
		margin-inline-start: calc(var(--so-space-xs) * -1);
	}
	/* Short names pair on a phone. Give long labels or enlarged type room for a line of their own. */
	@media (max-width: 599.98px) {
		.tabs__list:where(:has(> :global(:nth-child(4)))) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(34%, 8rem)), 1fr));
		}
		.tabs__list:where([data-long='true']) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
	}

	:where(.tabs__list) :global(.tabs__tab) {
		--so-btn-fg: var(--so-color-muted);
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		flex-shrink: 0;
		min-height: 44px;
		min-width: min(44px, 100%);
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
	/* The chosen section: full ink, over the bar the theme's tab rows draw at its foot. */
	:where(.tabs__list) :global(.tabs__tab:where([aria-selected='true'])) {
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

	.tabs__single {
		grid-column: 1 / -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tabs--tone-inverse) .tabs__single {
		color: var(--so-color-on-inverse);
	}

	/* The panels' split: how many of twelve columns each panel's copy takes beside its figure from tablet, of what the
	   gap leaves; the figure takes the rest. */
	.tabs__panels {
		--tabs-split: 5;
	}

	/* The panel: the copy, then its figure, one under the other on a phone. */
	.tabs__panel:where(:not([hidden])) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
	}
	.tabs__content:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.tabs__title:where(:not(:last-child)) {
		margin-block-end: var(--so-space-md);
	}
	.tabs__title {
		max-width: 20em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.tabs__copy {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.tabs__content) :global(.tabs__action) {
		min-block-size: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}
	:where(.tabs__copy) + :global(.tabs__action) {
		margin-block-start: var(--so-space-md);
	}

	.tabs__figure {
		overflow: hidden;
		width: 100%;
		min-width: 0;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-md);
	}
	:where(.tabs__figure) :global(.tabs__image) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.tabs__figure[data-fit='whole']) :global(.tabs__image) {
		object-fit: contain;
	}
	.tabs__figure:where([data-fit='original']) {
		aspect-ratio: auto;
	}
	:where(.tabs__figure[data-fit='original']) :global(.tabs__image) {
		display: block;
		height: auto;
		max-height: 36rem;
		object-fit: contain;
	}

	@media (min-width: 768px) {
		/* The opening and its tabs stand on the masthead's axis, as every section's opening does (REVIEW.md D11). */
		.tabs__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.tabs__lead {
			text-wrap: balance;
		}
		.tabs__list {
			justify-content: center;
			margin-inline: 0;
		}
		:where(.tabs__list) :global(.tabs__tab) {
			padding-inline: var(--so-space-md);
		}
		/* Only split a panel with copy and a picture. Keep the printed label above both columns. */
		:where(.tabs__inner:not([data-layout='stacked'])) .tabs__panel:where(:has(.tabs__content:not([hidden]) + .tabs__figure)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--tabs-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.tabs__inner[data-layout='media-first']) .tabs__panel:where(:has(.tabs__content:not([hidden]) + .tabs__figure)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-grid-gutter)) * var(--tabs-split) / 12));
		}
		:where(.tabs__inner[data-layout='media-first']) .tabs__content {
			order: 1;
		}

		/* With no picture, the title faces the copy across a column rule. */
		:where(.tabs__panel--rail) .tabs__content:where(:not([hidden])) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			justify-items: start;
			column-gap: var(--so-grid-gutter);
			position: relative;
		}
		:where(.tabs__panel--rail) .tabs__content::after {
			content: '';
			grid-column: 2;
			grid-row: 1 / -1;
			align-self: stretch;
			margin-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
			pointer-events: none;
		}
		:where(.tabs__panel--rail) .tabs__title {
			grid-column: 1;
			grid-row: 1 / -1;
			margin-block-end: 0;
		}
		:where(.tabs__panel--rail) .tabs__copy {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.tabs__panel--rail .tabs__content) :global(.tabs__action) {
			grid-column: 2;
			grid-row: 2;
		}
	}
</style>
