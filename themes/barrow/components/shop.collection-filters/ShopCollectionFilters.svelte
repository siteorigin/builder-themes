<script>
	/**
	 * Collection filters: the sorting and filters of the Product grid around it, as Barrow's toolbar above the grid. The
	 * runtime draws the controls (Shopify's own filter values as checkboxes with their counts, the price range and the
	 * sort); under them, every filter the visitor has applied is a button that takes it off again, with Clear all at the
	 * end, at every width. A filter the store no longer offers keeps a name from what it filters on, so it can still be
	 * taken off. Each is named "Remove …" in the site's words for removing a thing, which a site gets once it sells.
	 * On a phone, a store with more than a few filter values gets one Filters button that opens them, with the number
	 * applied on it; the sort and the applied filters stay in view, so the products are not pushed off the first screen.
	 */
	import { tick } from 'svelte';
	import ShopFilters from '../runtime/ShopFilters.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		showSort = true,
		showFilters = true,
		toggleLabel = 'Filters',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
	const text = visitorText();
	let root = $state();

	/** Every value the store offers, with the name of its group and how many groups use the same name. */
	const offered = $derived.by(() => {
		const values = new Map();
		const names = new Map();
		for (const group of grid?.filters ?? []) {
			for (const value of group.values ?? []) {
				values.set(value.input, { label: value.label, group: group.label });
				names.set(value.label, (names.get(value.label) ?? 0) + 1);
			}
		}
		return { values, names };
	});
	const read = (input) => {
		try {
			const value = JSON.parse(input);
			return value && typeof value === 'object' ? value : null;
		} catch {
			return null;
		}
	};
	const isPrice = (input) => !!read(input)?.price;

	/**
	 * A filter's own words: Shopify's name for the value, with its group's name when another group has a value of the
	 * same name ("Size: Small"); a price range by its bounds; else a name made from what it filters on.
	 */
	function nameOf(input) {
		const known = offered.values.get(input);
		if (known) return (offered.names.get(known.label) ?? 0) > 1 && known.group ? `${known.group}: ${known.label}` : known.label;
		const value = read(input);
		if (!value) return input;
		if (typeof value.available === 'boolean') return value.available ? text().shopInStock : text().shopSoldOut;
		if (value.price) {
			const { min, max } = value.price;
			const bounds = [min, max].map((n) => (typeof n === 'number' ? n.toLocaleString() : ''));
			return `${text().shopPrice} ${bounds[0] || '0'}–${bounds[1] || '…'}`;
		}
		const first = Object.values(value)[0];
		if (typeof first === 'string' || typeof first === 'number') return String(first);
		if (!first || typeof first !== 'object') return input;
		// An option or a metafield the store no longer offers: its name and value both, so two of them are told apart.
		const label = first.name ?? first.key;
		if (label && (typeof first.value === 'string' || typeof first.value === 'number')) return `${label}: ${first.value}`;
		const inner = Object.values(first).find((v) => typeof v === 'string' || typeof v === 'number');
		return inner === undefined ? input : String(inner);
	}
	// Every filter in force can be taken off, even with the filter controls hidden: a filtered address still narrows the list.
	const applied = $derived((grid?.view.filters ?? []).map((input) => ({ input, name: nameOf(input) })));
	/** Nothing matches: the grid's own message offers Clear all beside it, so this row doesn't repeat it. */
	const nothing = $derived(grid?.status === 'ready' && !grid.unreached && grid.products.length === 0);

	// The groups the runtime draws (a price range, or a list with values). More than one, or more than four values: on
	// a phone the filters fold behind one button.
	const usable = $derived((grid?.filters ?? []).filter((group) => group.type === 'PRICE_RANGE' || group.values?.length));
	const many = $derived(usable.length > 1 || usable.reduce((n, group) => n + (group.values?.length ?? 0), 0) > 4);
	let open = $state(false);
	const uid = $props.id();

	/**
	 * Where focus goes when what had it is gone: the first of the filter controls, the sort, the applied filters and
	 * the Filters button that can take it now (enabled, and shown: a folded panel's are not), else the toolbar itself.
	 */
	const firstControl = () =>
		[
			...(root?.querySelectorAll(
				'.shop-filters input:not([disabled]), .shop-filters select:not([disabled]), .collection-filters__remove, .collection-filters__toggle'
			) ?? [])
		].find((el) => el.getClientRects().length > 0) ?? root;
	/** Focus goes where the removed button was: the next applied filter, the one before it, or the first filter control. */
	async function remove(input, index) {
		if (isPrice(input)) grid.price(null);
		else grid.toggle(input);
		await tick();
		const left = root?.querySelectorAll('.collection-filters__remove');
		(left?.[Math.min(index, left.length - 1)] ?? firstControl())?.focus();
	}
	/** Clear all through the runtime's own button, which also forgets a price range it refused, then to the first control. */
	async function clearAll() {
		const own = root?.querySelector('.collection-filters__runtime-clear');
		if (own) own.click();
		else grid.clear();
		await tick();
		firstControl()?.focus();
	}

	// When the store answers a change, the checkbox that made it can go (its value no longer offered), be disabled
	// (none left to match) or be folded away (the filters grew past what a phone shows open). Focus then would fall to the page; it goes to the first filter control instead.
	let last = null;
	$effect(() => {
		if (!root || typeof MutationObserver === 'undefined') return;
		const watch = new MutationObserver(() => {
			const lost = last && (!last.isConnected || last.disabled || last.getClientRects().length === 0);
			const fell = !document.activeElement || document.activeElement === document.body || document.activeElement === last;
			if (lost && fell) {
				last = null;
				firstControl()?.focus();
			}
		});
		watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class'] });
		return () => watch.disconnect();
	});
</script>

<!-- With no store connected and no samples to show (a published site before its store is connected), the section
     draws nothing: no heading, control or note over an empty space. -->
{#if shopOn}
<div class={['collection-filters', so_o?.root, className]} id={so_id} tabindex="-1" bind:this={root} onfocusin={(event) => (last = event.target)}>
	{#if grid?.canSort}
		<!-- The filters, then the sort at the row's end: two runs of the runtime's controls, so the order they are read and
		     tabbed in is the order they are seen. -->
		<div class={['collection-filters__bar', showFilters && many && 'collection-filters__bar--folded', open && 'collection-filters__bar--open']}>
			{#if showFilters && many}
				<button type="button" class={['collection-filters__toggle', so_o?.toggle]} aria-expanded={open} aria-controls="{uid}-panel" onclick={() => (open = !open)}>
					<svg class="collection-filters__toggle-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 4.5h12M4.5 8h7M6.5 11.5h3" /></svg>
					<span>{toggleLabel.trim() || 'Filters'}</span>{#if applied.length}<span class="collection-filters__toggle-count">{applied.length}</span>{/if}
				</button>
			{/if}
			{#if showFilters}<div class="collection-filters__panel" id="{uid}-panel"><ShopFilters showSort={false} rootClass={['collection-filters__controls', so_o?.filters]} groupClass={so_o?.group} legendClass={so_o?.legend} optionClass={so_o?.option} clearClass="collection-filters__runtime-clear" /></div>{/if}
			{#if showSort}<ShopFilters showFilters={false} rootClass={['collection-filters__sort', so_o?.filters]} sortClass={so_o?.sort} clearClass="collection-filters__runtime-clear collection-filters__runtime-clear--sort" />{/if}
		</div>
		{#if applied.length}
			<ul class={['collection-filters__applied', so_o?.applied]} role="list">
				{#each applied as item, i (item.input)}
					<li>
						<button type="button" class="collection-filters__remove" aria-label={text().cartRemove ? fill(text().cartRemove, { item: item.name }) : undefined} onclick={() => remove(item.input, i)}>
							<span>{item.name}</span><svg class="collection-filters__cross" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
						</button>
					</li>
				{/each}
				{#if !nothing}<li><button type="button" class={['collection-filters__clear', so_o?.clear]} onclick={clearAll}>{text().browseClear}</button></li>{/if}
			</ul>
		{/if}
	{:else}<ShopHint needs="Product grid (showing a collection)" />{/if}
</div>
{/if}

<style>
	.collection-filters {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* The runtime's own Clear all is replaced by the one at the end of the applied filters, and stays in the page only
	   for Clear all to press, so it forgets a price range it refused. It is never shown, whatever a theme's buttons say. */
	:where(.collection-filters) :global(.collection-filters__runtime-clear) {
		display: none !important;
	}
	/* The filters take the row, the sort its end; on a phone the sort wraps under them, its label beside the select. */
	.collection-filters__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--so-space-md) var(--so-space-lg);
	}
	.collection-filters__panel {
		flex: 1 1 20rem;
		min-width: 0;
	}
	:where(.collection-filters__bar) > :global(.collection-filters__sort) {
		flex: 0 1 auto;
		width: auto;
		max-width: 100%;
		margin-inline-start: auto;
	}
	@media (max-width: 767.98px) {
		:where(.collection-filters__bar) > :global(.collection-filters__sort) {
			margin-inline-start: 0;
		}
		/* Folded: the Filters button and the sort share a row while both fit, else the sort goes under it; open,
		   the filters come between them, the width of the page, in the order they are tabbed through. */
		.collection-filters__bar:where(.collection-filters__bar--folded) {
			align-items: center;
		}
		.collection-filters__panel:where(.collection-filters__bar--folded:not(.collection-filters__bar--open) *) {
			display: none;
		}
		.collection-filters__panel:where(.collection-filters__bar--folded *) {
			flex-basis: 100%;
		}
		:where(.collection-filters__bar--folded) > :global(.collection-filters__sort) {
			flex: 1 1 10rem;
			min-width: 0;
		}
	}
	.collection-filters__toggle {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		max-width: 100%;
		overflow-wrap: anywhere;
		padding-inline: var(--so-space-sm);
		border: 1px solid var(--so-surface-ink-secondary-edge, var(--so-color-muted));
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
	}
	.collection-filters__toggle:where([aria-expanded='true']) {
		border-color: currentColor;
	}
	.collection-filters__toggle:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.collection-filters__toggle-icon {
		flex: none;
		width: 1rem;
		height: 1rem;
	}
	.collection-filters__toggle-count {
		min-width: 1.5em;
		padding-inline: 0.4em;
		border-radius: var(--so-radius-sm);
		background: var(--so-surface-ink, var(--so-color-text));
		color: var(--so-surface-ink-text, var(--so-color-background));
		font-variant-numeric: tabular-nums;
		text-align: center;
	}
	@media (min-width: 768px) {
		.collection-filters__toggle {
			display: none;
		}
	}
	/* Applied filters: one quiet pill each, the value's name and a cross, filled in ink so it reads as chosen without
	   relying on colour, then Clear all as a text action. Every target is 44 px tall. */
	.collection-filters__applied {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.collection-filters__remove {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		padding-block: 0;
		padding-inline: var(--so-space-sm) var(--so-space-xs);
		border: 1px solid var(--so-surface-ink, var(--so-color-text));
		border-radius: var(--so-radius-sm);
		background: var(--so-surface-ink, var(--so-color-text));
		color: var(--so-surface-ink-text, var(--so-color-background));
		font: inherit;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
		transition: background-color 150ms ease, color 150ms ease;
	}
	@media (hover: hover) {
		.collection-filters__remove:where(:hover) {
			background: transparent;
			color: inherit;
		}
	}
	.collection-filters__remove:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.collection-filters__cross {
		width: 1rem;
		height: 1rem;
		flex: none;
	}
	/* Clear all reads as a plain underlined action beside the pills, never as another chosen value. */
	.collection-filters__clear {
		min-height: 44px;
		padding-block: 0;
		padding-inline: var(--so-space-xs);
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		cursor: pointer;
	}
	.collection-filters__clear:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
</style>
