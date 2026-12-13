<script>
	/**
	 * A fee schedule: an intro, then the items grouped under their category, each group one ruled panel of rows (the
	 * name and its price on one line, a short description and small labels under them), and a note after them. By
	 * default the category names sit in a rail beside its panel from tablet width; the Two columns layout puts the
	 * category above and the rows in two columns.
	 *
	 * Items that name the same category are listed together under it, in the order each is first named; items that name
	 * none come first, under the section's own heading. An item's badges are the words between the commas of its
	 * Badges field.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Fee schedule',
		headingLevel = 'h2',
		lead = 'Most workshop fees include materials. Tell us which session you’re interested in and we’ll confirm the cost.',
		items,
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_badges = 'outline',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * Each category's heading sits one level below the section's (Heading 6 at most), or at the
	 * heading's own level when the section has no heading, so the outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/**
	 * The items by category, each category once, in the order the items first name it and spelt as it is there ("Mains"
	 * and " mains" are one). Items that name none come first. An item with no words of its own shows nothing.
	 */
	const groups = $derived.by(() => {
		const named = [];
		const plain = { key: '', label: '', items: [] };
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(item?.name) && !has(item?.price) && !has(item?.description) && !has(badges(item?.tags))) continue;
			const label = words(item.category);
			const key = label.toLowerCase();
			let group = key ? named.find((g) => g.key === key) : plain;
			if (!group) named.push((group = { key, label, items: [] }));
			group.items.push(item);
		}
		return [plain, ...named].filter((g) => g.items.length);
	});
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && has(actionLink));
	const shown = $derived(hasIntro || groups.length > 0 || has(note) || action || !!so_editing);
</script>

{#if shown}
<section
	class={['menu', 'so-section', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, `menu--badges-${variant_badges}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['menu__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['menu__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each groups as group (group.key)}
			<div class={['menu__group', so_o?.group]}>
				{#if has(group.label)}
					<svelte:element this={itemHeading} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
				{/if}
				<ul class={['menu__items', 'so-surface', so_o?.board]}>
					{#each group.items as item (item.id)}
						<li class={['menu__item', so_o?.item]}>
							{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['menu__name', so_o?.name]}>{item.name}</p>{/if}
							<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
							{#if has(item.price)}<p class={['menu__price', so_o?.price]}><bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi></p>{/if}
							{#if has(item.description)}
								<div class="menu__detail"><p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p></div>
							{/if}
							{#if has(badges(item.tags))}
								<ul class="menu__badges">
									{#each badges(item.tags) as badge, i (i)}<li class={['menu__badge', so_o?.badge]}><bdi>{badge}</bdi></li>{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
		{#if has(note) || action}
			<div class="menu__end">
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={variant_tone === 'inverse' ? 'light' : 'primary'} class={['menu__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.menu {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.menu:where(.menu--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.menu:where(.menu--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The category's share: how many of twelve columns its name takes beside its items, from tablets up. */
	.menu__inner {
		--menu-category-split: 3;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.menu__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.menu__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.menu__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.menu--tone-inverse) .menu__eyebrow {
		color: var(--so-color-accent);
	}
	.menu__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.menu__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}

	/* A group: its category, then its rows in one ruled panel. */
	.menu__group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.menu__group:where(:not(:first-child)) {
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.menu__category {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.menu__items {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.menu__item {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-content: start;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-md);
		padding: var(--so-space-md) clamp(var(--so-space-md), 3cqi, var(--so-space-lg));
		break-inside: avoid;
	}
	.menu__item:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.menu__name {
		flex: 1 1 6em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h2-weight);
	}
	.menu__price {
		max-width: 100%;
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
	}
	.menu__detail {
		flex-basis: 100%;
	}
	.menu__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.menu__badges {
		flex-basis: 100%;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-2xs);
	}
	.menu__badge {
		padding: 0 var(--so-space-xs);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.menu--badges-soft) .menu__badge {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		border: 0;
	}
	:where(.menu--badges-highlight) .menu__badge {
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		border: 0;
	}
	.menu__end {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-md);
		justify-content: space-between;
	}
	.menu__note {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.menu--tone-inverse) .menu__note {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}
	/* Beside: the category in a rail, the panel taking the rest. */
	@container (min-width: 42rem) {
		:where(.menu--layout-default) .menu__group:where(:has(> .menu__category)) {
			grid-template-columns: max(9rem, calc((100% - var(--so-space-lg)) * var(--menu-category-split) / 12)) minmax(0, 1fr);
			gap: var(--so-space-lg);
		}
		:where(.menu--layout-default) .menu__category {
			padding-block-start: var(--so-space-md);
		}
		:where(.menu--layout-columns) .menu__items:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.menu--layout-columns) .menu__item:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		:where(.menu--layout-columns) .menu__item:where(:nth-child(even)) {
			border-inline-start: var(--so-border-default);
		}
		:where(.menu--layout-columns) .menu__item:where(:nth-child(2)) {
			border-block-start: 0;
		}
	}
</style>
