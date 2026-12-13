<script>
	/**
	 * Amenities and specifications: groups of ruled lists. Each group hangs from a heavy rule under its title (the
	 * optional `group` of its items; items with none form one untitled list), and each item is a hairline-ruled row with
	 * an optional icon or small picture, a label, a line of detail and an optional link. The layout options set how many
	 * groups sit across, pin the heading beside a sheet or let a reader open named groups individually.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The house',
		heading = 'What to expect at the house',
		headingLevel = 'h2',
		lead = 'A room for reading, breakfast in the dining room and a path to the river from the gate.',
		showIcons = true,
		pictures = 'beside',
		openFirst = true,
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,

		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A group's title sits one level below the section's heading (Heading 6 at most), so the outline skips none; with no
	 * heading shown, the titles take the heading's own level and head the section themselves.
	 */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const groupHeading = $derived(`h${Math.min(has(heading) ? level + 1 : level, 6)}`);
	const uid = $props.id();
	// The groups in the order their names first appear; items with no group are one untitled list where the first of them is.
	const linked = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const usable = (item) => has(item.title) || has(item.description) || linked(item);
	const total = $derived((items ?? []).filter(usable).length);
	const groupOf = (item) => String(item?.group ?? '').trim();
	const groups = $derived.by(() => {
		const names = [];
		for (const item of items ?? []) if (usable(item) && !names.includes(groupOf(item))) names.push(groupOf(item));
		return names;
	});
	const firstGroup = $derived(groups.find((name) => name.length));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet rows(name)}
	<ul class={['features__list', (variant_layout === 'disclosures' || (groups.length === 1 && variant_layout !== 'sticky-split')) && so_o?.list]} role="list">
		{#each items as item (item.id)}
			{#if groupOf(item) === name && usable(item)}
				{@const picture = pictures !== 'none' && has(item.image)}
				{@const icon = !picture && showIcons && has(item.icon)}
				<li class={['features__card', (icon || (picture && pictures === 'beside')) && 'features__card--marked', so_o?.card]}>
					{#if picture}
						<div class={['features__frame', pictures === 'above' && 'features__frame--wide']}>
							<SoImage image={item.image} sizes={pictures === 'above' ? '(min-width: 768px) 420px, 100vw' : '120px'} class={['features__image', so_o?.cardImage]} />
						</div>
					{:else if icon}
						<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
					{/if}
					<div class={['features__body', so_o?.cardBody]}>
						{#if has(item.title)}<p data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle]}>{item.title}</p>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if linked(item)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
						{/if}
					</div>
				</li>
			{/if}
		{/each}
	</ul>
{/snippet}

{#if hasIntro || total || so_editing}
	<section
		class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['features__wrap', so_o?.wrap]}>
			<div class={['features__inner', so_o?.container]}>
				{#if hasIntro}
					<div class={['features__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if total}
					<div
						class={['features__grid', groups.length === 1 && 'features__grid--one', so_o?.grid]}
						style:--features-groups={groups.length}
						style:--features-total={total}
					>
						{#each groups as name, g (name)}
							{#if variant_layout === 'disclosures' && name}
								<details class="features__group" open={openFirst && firstGroup === name}>
									<summary class="features__summary">
										<span class={['features__group-title', so_o?.groupTitle]}>{name}</span>
										<span aria-hidden="true" class="features__toggle"></span>
									</summary>
									{@render rows(name)}
								</details>
							{:else}
								<div class="features__group" role={name ? 'group' : undefined} aria-labelledby={name ? `${uid}-group-${g}` : undefined}>
									{#if name}
										<svelte:element this={groupHeading} class={['features__group-title', so_o?.groupTitle]} id={`${uid}-group-${g}`}>{name}</svelte:element>
									{/if}
									{@render rows(name)}
								</div>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.features {
		--features-rule: var(--so-color-border);
		--features-strong: var(--so-color-text);
		--features-cols: 3;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.features:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--features-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.features:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--features-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--features-strong: var(--so-color-on-inverse);
	}
	.features:where(.features--layout-two-columns) {
		--features-cols: 2;
	}
	.features:where(.features--layout-four-columns) {
		--features-cols: 4;
	}

	/*
	 * The Container's split, in the sticky-split layout: how many of twelve columns the heading takes beside the
	 * groups. Side by side from tablet up on twelve tracks, each across its share; stacked below.
	 */
	.features__wrap {
		container: amenities / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.features__inner {
		--features-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}

	.features__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__eyebrow {
		color: var(--so-color-accent);
	}
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The groups: one across on a phone, two on a tablet, the layout's count from desktop. */
	.features__grid {
		--feature-group-split: 4;
		container: groups / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-space-xl);
		min-width: 0;
	}
	.features__group {
		min-width: 0;
		border-block-start: 1px solid var(--features-strong);
	}
	/* A group's title is ruled off like a row, so rows and title read as one list. */
	.features__group-title {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--features-rule);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.features__list {
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.features__card {
		container: amenity / inline-size;
		min-inline-size: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--features-rule);
	}
	.features__card:where(.features__card--marked) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	:where(.features__card) :global(.features__icon) {
		color: var(--so-color-brand);
		margin-block-start: calc((1lh - 1em) / 2);
	}
	:where(.features--tone-inverse .features__card) :global(.features__icon) {
		color: var(--so-color-accent);
	}
	.features__frame {
		inline-size: min(7.5rem, 33cqi);
		align-self: start;
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	.features__frame--wide {
		inline-size: 100%;
	}
	:where(.features__card) :global(.features__image) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.features__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		align-items: flex-start;
		min-width: 0;
	}
	.features__title {
		font-weight: var(--so-text-button-weight);
	}
	.features__text {
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
	:where(.features__body) :global(.features__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	.features__list:where(.features__grid--one *):where(:not(.features--layout-sticky-split *)),
	:where(.features--layout-disclosures) .features__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	/* One list alone (no group names, or a single one) is wide: its rows run in the layout's columns. */
	@container amenities (min-width: 44rem) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.features__list:where(.features__grid--one *) {
			display: grid;
			grid-template-columns: repeat(min(2, var(--features-total)), minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		.features__grid:where(.features__grid--one) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container amenities (min-width: 60rem) {
		/* The layout's columns, never more than there are groups, so none is left empty: two groups share the row in halves. */
		.features__grid {
			grid-template-columns: repeat(max(1, min(var(--features-cols), var(--features-groups, var(--features-cols)))), minmax(0, 1fr));
		}
		.features__list:where(.features__grid--one *) {
			grid-template-columns: repeat(min(var(--features-cols), var(--features-total)), minmax(0, 1fr));
		}
		.features__grid:where(.features__grid--one) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* The sheet: the heading pinned at the start, the groups at the end each with its title in a rail beside its rows. */
	@container amenities (min-width: 44rem) {
		:where(.features--layout-sticky-split) .features__inner {
			display: grid;
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro {
			grid-column: span var(--features-span);
			max-width: none;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			min-width: 0;
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: span calc(var(--features-columns) - var(--features-span));
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xl);
		}
		:where(.features--layout-sticky-split) .features__grid:where(:only-child),
		:where(.features--layout-sticky-split) .features__intro:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* Beside the heading a lone list is still one column of rows. */
		.features__list:where(.features--layout-sticky-split *) {
			display: block;
		}
	}
	@container groups (min-width: 32rem) {
		:where(.features--layout-sticky-split) .features__group:where([aria-labelledby]) {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-space-xl)) * var(--feature-group-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.features--layout-sticky-split) .features__group-title {
			grid-column: 1;
			border-block-end: 0;
		}
		:where(.features--layout-sticky-split .features__group[aria-labelledby]) .features__list {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}

	:where(.features--layout-disclosures) .features__grid {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	:where(.features--layout-disclosures) .features__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		column-gap: var(--so-space-xl);
	}
	.features__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		cursor: pointer;
		min-block-size: 44px;
		list-style: none;
	}
	.features__summary::-webkit-details-marker {
		display: none;
	}
	:where(.features__summary) .features__group-title {
		border: 0;
	}
	.features__toggle {
		flex: none;
		display: grid;
		place-items: center;
		inline-size: 1em;
		block-size: 1em;
	}
	.features__toggle::before,
	.features__toggle::after {
		content: '';
		grid-area: 1 / 1;
		inline-size: 100%;
		block-size: 2px;
		background: currentColor;
	}
	.features__toggle::after {
		transform: rotate(90deg);
	}
	:where(details[open]) .features__toggle::after {
		display: none;
	}
	@media (hover: hover) {
		:where(.features__summary:hover) .features__group-title {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	@media print {
		.features__toggle {
			display: none;
		}
	}
</style>
