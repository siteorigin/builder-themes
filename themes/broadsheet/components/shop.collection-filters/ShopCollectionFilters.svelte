<script>
	/**
	 * Broadsheet's collection filters: the sorting and Shopify's own filters, with their counts, of the collection the
	 * Product grid around it shows, set like a newspaper's index rail. The sort is a run-in line of words after a
	 * small-caps "Sort by" where it has 54rem, else a labeled dropdown under it, the order in use pressed on a shallow fill, as a
	 * paper's section index marks the page you are on. Each filter group follows under its own small-caps name: its values an inline row of toggles in the label face,
	 * each with a square box and its count, the whole toggle the target; a price range is two short fields and Apply.
	 * A quiet text button clears what is chosen. Outside a grid of a collection it tells the editor where it belongs and
	 * shows visitors nothing.
	 *
	 * The controls are the theme's own, over the grid's view: choosing a sort or a value does what the runtime's own
	 * filters do, and the values and counts are Shopify's for the whole collection as filtered. The real check box covers
	 * each toggle unseen while the box is drawn on it; in forced colors the real one shows instead, in the flow. A price
	 * may be typed in any digits, with a comma or a point before the cents. When a control a visitor used from the
	 * keyboard goes (Clear all) or can no longer be used (a value that empties), focus moves on to the next value that
	 * can, else the sort in use, else the controls as a whole.
	 */
	import { tick, untrack } from 'svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { gridAround } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		showSort = true,
		compactSort = false,
		showFilters = true,
		showCounts = true,
		showPriceRange = true,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const grid = gridAround();
	const text = visitorText();
	const id = $props.id();
	/** The orders a collection can be sorted in, and the site's words for each. */
	const SORTS = [
		['featured', 'shopSortFeatured'],
		['best-selling', 'shopSortBest'],
		['newest', 'shopSortNewest'],
		['price-up', 'shopSortPriceUp'],
		['price-down', 'shopSortPriceDown'],
		['title-up', 'browseAscending'],
		['title-down', 'browseDescending']
	];
	const groups = $derived((grid?.filters ?? []).filter((f) => f.type === 'PRICE_RANGE' ? showPriceRange : f.values.length));
	const chosen = $derived(grid?.view.filters ?? []);

	/** A chosen filter's price range, or null when it is another kind. */
	function priceOf(input) {
		try {
			const v = JSON.parse(input);
			return v && typeof v === 'object' && v.price && typeof v.price === 'object' ? v.price : null;
		} catch {
			return null;
		}
	}
	const range = $derived(chosen.map(priceOf).find(Boolean));
	/** Each numbering system's digits, as Western ones, read from the browser's own number formats when first needed. */
	const DIGITS = new Map();
	function digit(d) {
		if (!DIGITS.size)
			for (const system of Intl.supportedValuesOf?.('numberingSystem') ?? []) {
				try {
					const format = new Intl.NumberFormat('en', { numberingSystem: system, useGrouping: false });
					for (let n = 0; n < 10; n++) DIGITS.set(format.format(n), String(n));
				} catch {
					// A system this browser can't format is left out.
				}
			}
		return DIGITS.get(d) ?? d;
	}
	/** What was typed, in Western digits with a point before the cents (so 12,50 and ١٢٫٥٠ read as 12.50). */
	const plain = (s) => s.trim().replace(/\p{Nd}/gu, digit).replace(/^(\d+)[,\u066B](\d{1,2})$/, '$1.$2');
	/** One end of the range: a number, undefined when left empty, or NaN when it is not a price. */
	const read = (s) => (/^\d{1,9}(?:\.\d{1,2})?$/.test(plain(s)) ? Number(plain(s)) : plain(s) === '' ? undefined : NaN);
	function priceFilter(min, max) {
		const [a, b] = [read(min), read(max)];
		if (Number.isNaN(a) || Number.isNaN(b) || (a === undefined && b === undefined) || (a !== undefined && b !== undefined && a > b)) return null;
		return JSON.stringify({ price: { ...(a === undefined ? {} : { min: a }), ...(b === undefined ? {} : { max: b }) } });
	}
	let root = $state();
	/**
	 * The control a visitor last used while it held focus, watched until focus moves on. Once it is gone (Clear all) or
	 * disabled (a value left with nothing in it, now or when the counts come back), focus goes to the next value that can
	 * be chosen, else the sort in use, else the controls as a whole, which take focus for this.
	 */
	let used = null;
	function hold(event) {
		used = document.activeElement === event.currentTarget ? event.currentTarget : null;
	}
	function settle() {
		const control = used;
		if (!control || !root) return;
		const active = document.activeElement;
		if (active && active !== document.body && active !== control) {
			used = null;
			return;
		}
		if (control.isConnected && !control.disabled) return;
		used = null;
		const open = [...root.querySelectorAll('.collection-filters__option > input:not(:disabled)')];
		const next = control.isConnected ? (open.find((input) => control.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING) ?? open.at(-1)) : open[0];
		const sorted = [root.querySelector('.collection-filters__order[aria-pressed="true"]'), root.querySelector('.collection-filters__select')].find((el) => el?.getClientRects().length);
		(next ?? sorted ?? root).focus();
	}
	$effect(() => {
		void groups;
		void chosen;
		tick().then(settle);
	});
	/**
	 * The sort is a row of orders when wide and a dropdown when narrow, and the one not in use is hidden. While a visitor
	 * is in the sort (focus or pointer last went there) and the rail changes width across that line, focus follows to the
	 * control now shown: the dropdown, or the order in use. Once they have moved on, focus is left alone.
	 */
	function followSort(root) {
		const sorting = (el) => el instanceof Element && root.contains(el) && !!el.closest('.collection-filters__sort, .collection-filters__picker');
		const shown = () => {
			const select = root.querySelector('.collection-filters__select');
			return select?.getClientRects().length ? select : (root.querySelector('.collection-filters__order[aria-pressed="true"]') ?? root.querySelector('.collection-filters__order'));
		};
		let inSort = false;
		const track = (event) => {
			inSort = sorting(event.target);
		};
		document.addEventListener('focusin', track);
		document.addEventListener('pointerdown', track);
		let narrow = null;
		const watch = new ResizeObserver(() => {
			const now = !!root.querySelector('.collection-filters__select')?.getClientRects().length;
			if (narrow === now) return;
			const crossed = narrow !== null;
			narrow = now;
			if (!crossed || !inSort) return;
			const active = document.activeElement;
			if (active && active !== document.body && !sorting(active)) return;
			const target = shown();
			if (target && target !== active) target.focus();
		});
		watch.observe(root);
		return () => {
			watch.disconnect();
			document.removeEventListener('focusin', track);
			document.removeEventListener('pointerdown', track);
		};
	}
	$effect(() => {
		if (root && typeof ResizeObserver !== 'undefined') return followSort(root);
	});
	/**
	 * The price fields' own text, emptied with everything else. Each follows its end of the range in use, set again only
	 * when that end changes, never by another filter changing. What the visitor typed stays as they wrote it (12,50 is not
	 * turned into 12.5) while it reads as the end now in use; an end that comes some other way, as going back to an
	 * earlier page, is written as the page's language writes a number, without grouping, when that reads back the same,
	 * and in plain digits when it would not.
	 */
	const appliedLow = $derived(range?.min);
	const appliedHigh = $derived(range?.max);
	const lang = (typeof document !== 'undefined' && document.documentElement.lang) || undefined;
	function written(n) {
		if (n === undefined) return '';
		// A language whose numerals the field cannot read back (a numbering system without decimal digits) gets the plain
		// digits instead, so the end it shows can be applied again.
		try {
			const text = new Intl.NumberFormat(lang, { useGrouping: false, maximumFractionDigits: 20 }).format(n);
			return read(text) === n ? text : String(n);
		} catch {
			return String(n);
		}
	}
	let low = $state('');
	let high = $state('');
	$effect(() => {
		const n = appliedLow;
		untrack(() => {
			if (read(low) !== n) low = written(n);
		});
	});
	$effect(() => {
		const n = appliedHigh;
		untrack(() => {
			if (read(high) !== n) high = written(n);
		});
	});
	function clearAll(event) {
		hold(event);
		low = '';
		high = '';
		lowWrong = highWrong = inverted = false;
		grid.clear();
	}
	/**
	 * What Apply found wrong: each field that is not a price on its own, and a minimum above the maximum, which marks
	 * both. Each clears as soon as the edit puts it right; Apply then sends focus to the first field still wrong.
	 */
	let lowWrong = $state(false);
	let highWrong = $state(false);
	let inverted = $state(false);
	let lowField = $state();
	let highField = $state();
	$effect(() => {
		if (!Number.isNaN(read(low))) lowWrong = false;
	});
	$effect(() => {
		if (!Number.isNaN(read(high))) highWrong = false;
	});
	$effect(() => {
		const [a, b] = [read(low), read(high)];
		if (!(a > b)) inverted = false;
	});
	/** A field's text that is not a number, said in the browser's own words for a value of the wrong form. */
	let malformed = $state('');
	async function setPrice(event) {
		event.preventDefault();
		const [a, b] = [read(low), read(high)];
		lowWrong = Number.isNaN(a);
		highWrong = Number.isNaN(b);
		inverted = a > b;
		if (lowWrong || highWrong) {
			const probe = document.createElement('input');
			probe.pattern = '\\d';
			probe.value = '-';
			malformed = probe.validationMessage;
		}
		const first = lowWrong || inverted ? lowField : highWrong ? highField : null;
		if (first) {
			await tick();
			return first.focus();
		}
		grid.price(priceFilter(low, high));
	}
</script>

<div
	bind:this={root}
	hidden={grid?.canSort && !showSort && (!showFilters || (!groups.length && !chosen.length))}
	class={['collection-filters', compactSort && 'collection-filters--compact', so_o?.root, className]}
	id={so_id}
	role={grid?.canSort ? 'group' : undefined}
	aria-label={grid?.canSort ? fill(text().browseLabel, { collection: grid.title }).trim() : undefined}
	tabindex="-1"
>
	{#if grid?.canSort}
		{#if showSort}
			<div class="collection-filters__sort" role="group" aria-labelledby="{id}-sort">
				<span class={['collection-filters__kicker', so_o?.sort]} id="{id}-sort">{text().browseSort}</span>
				{#snippet order(sort, word)}
					<button type="button" class={['collection-filters__order', so_o?.sort, so_o?.sortControl]} aria-pressed={grid.view.sort === sort} onclick={() => grid.sort(sort)}>{text()[word]}</button>
				{/snippet}
				<!-- The seven orders share one track after the kicker and wrap inside it. -->
				<span class="collection-filters__orders">
					{#each SORTS.slice(0, 5) as [sort, word] (sort)}{@render order(sort, word)}{/each}
					<!-- A to Z and Z to A, a pair that wraps together. -->
					<span class="collection-filters__pair">
						{#each SORTS.slice(5) as [sort, word] (sort)}{@render order(sort, word)}{/each}
					</span>
				</span>
			</div>
			<!-- Under 54rem the same seven orders, as a labeled dropdown. -->
			<div class="collection-filters__picker">
				<label class={['collection-filters__kicker', so_o?.sort]} for="{id}-order">{text().browseSort}</label>
				<!-- The native dropdown, its own indicator traded for a drawn chevron that takes no clicks. -->
				<span class="collection-filters__chooser">
					<select class={['collection-filters__select', so_o?.sort, so_o?.sortControl]} id="{id}-order" value={grid.view.sort} onchange={(event) => grid.sort(event.currentTarget.value)}>
						{#each SORTS as [sort, word] (sort)}<option value={sort}>{text()[word]}</option>{/each}
					</select>
				</span>
			</div>
		{/if}
		{#if showFilters}
			{#each groups as group (group.id)}
				<fieldset class="collection-filters__group">
					<legend class={['collection-filters__kicker', so_o?.legend]}>{group.label}</legend>
					{#if group.type === 'PRICE_RANGE'}
						<form class={['collection-filters__price', so_o?.group]} onsubmit={setPrice}>
							<div class="collection-filters__field">
								<label class="collection-filters__bound">{text().browseMin}<input class={so_o?.priceField} name="min" inputmode="decimal" autocomplete="off" bind:this={lowField} bind:value={low} aria-invalid={lowWrong || inverted || undefined} aria-describedby={[lowWrong && `${id}-low`, inverted && `${id}-wrong`].filter(Boolean).join(' ') || undefined} /></label>
								{#if lowWrong}<p class="collection-filters__wrong" id="{id}-low" role="alert">{malformed || text().browseRange}</p>{/if}
							</div>
							<div class="collection-filters__field">
								<label class="collection-filters__bound">{text().browseMax}<input class={so_o?.priceField} name="max" inputmode="decimal" autocomplete="off" bind:this={highField} bind:value={high} aria-invalid={highWrong || inverted || undefined} aria-describedby={[highWrong && `${id}-high`, inverted && `${id}-wrong`].filter(Boolean).join(' ') || undefined} /></label>
								{#if highWrong}<p class="collection-filters__wrong" id="{id}-high" role="alert">{malformed || text().browseRange}</p>{/if}
							</div>
							<button type="submit" class="so-btn so-btn--secondary collection-filters__apply">{text().shopApply}</button>
							<!-- A minimum above the maximum marks both fields; its one message follows the row. -->
							{#if inverted}<p class="collection-filters__wrong" id="{id}-wrong" role="alert">{text().browseRange}</p>{/if}
						</form>
					{:else}
						<div class={['collection-filters__toggles', so_o?.group]}>
							{#each group.values as value (value.id)}
								{@const on = chosen.includes(value.input)}
								<label class={['collection-filters__option', so_o?.option]}>
									<input type="checkbox" checked={on} disabled={!on && value.count === 0} onchange={(event) => (hold(event), grid.toggle(value.input))} />
									<span>{value.label}</span>{#if showCounts}<span class="collection-filters__count">({value.count})</span>{/if}
								</label>
							{/each}
						</div>
					{/if}
				</fieldset>
			{/each}
			{#if chosen.length}<button type="button" class={['so-btn', 'so-btn--text', 'collection-filters__clear', so_o?.clear]} onclick={clearAll}>{text().browseClear}</button>{/if}
		{/if}
	{:else}
		<ShopHint needs="Product grid (showing a collection)" />
	{/if}
</div>

<style>
	.collection-filters:where(:not([hidden])) {
		container: collection-filters / inline-size;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	/* Focus lands on the controls as a whole only when nothing in them can take it. */
	.collection-filters:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}

	/* The rail's labels, "Sort by" and each group's name, are a form's labels: the label face at `text.label`, the
	   field's x-height, at 600 and in sentence case, so the reader reads the question at the size of the answer they type;
	   errors stay `text.small` (REVIEW.md D20). */
	.collection-filters__kicker {
		padding: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}

	/*
	 * The sort: a run-in line, the kicker in a track of its own and the orders after it as words, wrapping in theirs, so
	 * no order falls under the kicker. The one in use is checked in the ink on a shallow fill. Under 54rem, in a rail or
	 * a narrow column, the same orders are a labeled dropdown under the kicker instead.
	 */
	.collection-filters__sort {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.collection-filters__orders {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
		min-inline-size: 0;
	}
	.collection-filters__picker {
		display: none;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		inline-size: 100%;
	}
	.collection-filters__picker:where(.collection-filters--compact *) {
		display: flex;
		max-inline-size: var(--so-container-reading);
	}
	.collection-filters__sort:where(.collection-filters--compact *) {
		display: none;
	}
	@container collection-filters (max-width: 53.98rem) {
		.collection-filters__sort {
			display: none;
		}
		.collection-filters__picker {
			display: flex;
		}
	}
	/* The dropdown keeps the native control; its chevron is drawn a small space in from its end, with room kept for it. */
	.collection-filters__chooser {
		position: relative;
		display: block;
	}
	.collection-filters__chooser::after {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-end: var(--so-space-sm);
		inline-size: 0.45em;
		block-size: 0.45em;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		font-size: var(--so-text-small-size);
		transform: translateY(-70%) rotate(45deg);
		pointer-events: none;
	}
	.collection-filters__select {
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: 44px;
		padding-inline: var(--so-space-sm) calc(var(--so-space-sm) + var(--so-space-lg));
		appearance: none;
		border: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		border-radius: var(--so-radius-sm);
		background-color: transparent;
		color: inherit;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.collection-filters__select:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* In forced colors the native indicator comes back and the drawn one steps aside. */
	@media (forced-colors: active) {
		.collection-filters__chooser::after {
			display: none;
		}
		.collection-filters__select {
			appearance: auto;
			padding-inline-end: var(--so-space-sm);
		}
	}
	.collection-filters__order {
		min-inline-size: 44px;
		min-block-size: 44px;
		padding: 0 var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		border: 0;
		background: none;
		color: inherit;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-align: start;
		text-decoration-line: none;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.3em;
		cursor: pointer;
	}
	/*
	 * Every order keeps room for a check at its start, so nothing moves; the one in use shows it, drawn in the ink, on a
	 * shallow fill. The others are plain, dotted under the pointer.
	 */
	.collection-filters__order::before {
		content: '';
		display: inline-block;
		inline-size: 0.35em;
		block-size: 0.7em;
		margin-inline: 0.2em calc(var(--so-space-2xs) + 0.2em);
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		transform: translateY(-0.1em) rotate(45deg);
		visibility: hidden;
	}
	.collection-filters__order:where([aria-pressed='true'])::before {
		visibility: visible;
	}
	.collection-filters__order:where([aria-pressed='true']) {
		background-color: color-mix(in srgb, currentColor 8%, transparent);
	}
	.collection-filters__pair {
		display: inline-flex;
		gap: var(--so-space-xs);
	}
	.collection-filters__order:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.collection-filters__order:where(:not([aria-pressed='true']):hover) {
			text-decoration-line: underline;
			text-decoration-style: dotted;
		}
	}

	/* A group: its name, then its values as an inline row of toggles. */
	.collection-filters__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	:where(.collection-filters__group) > legend {
		margin-block-end: var(--so-space-xs);
	}
	.collection-filters__toggles {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	/* A toggle: square-cornered, its box drawn at the start, its name in the label face and its count after it. */
	.collection-filters__option {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		box-sizing: border-box;
		padding-inline: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		cursor: pointer;
	}
	.collection-filters__count {
		font-variant-numeric: tabular-nums;
	}
	.collection-filters__option::before {
		content: '';
		flex: none;
		inline-size: 0.875rem;
		block-size: 0.875rem;
		box-sizing: border-box;
		padding: 2px;
		border: 1px solid currentColor;
		background-clip: content-box;
	}
	/* The real check box lies over the whole toggle, unseen, so the toggle is the target. */
	:where(.collection-filters__option) > input {
		position: absolute;
		inset: -1px;
		inline-size: calc(100% + 2px);
		block-size: calc(100% + 2px);
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	/* Chosen: the edge in full ink, a shallow fill, and a solid square in the box. */
	.collection-filters__option:where(:has(input:checked)) {
		border-color: currentColor;
		background-color: color-mix(in srgb, currentColor 8%, transparent);
	}
	/* An open value tints faintly under the pointer, more as it is pressed. */
	@media (hover: hover) {
		.collection-filters__option:where(:has(input:enabled:not(:checked)):hover) {
			background-color: color-mix(in srgb, currentColor 6%, transparent);
		}
	}
	.collection-filters__option:where(:has(input:enabled:not(:checked)):active) {
		background-color: color-mix(in srgb, currentColor 12%, transparent);
	}
	/* A chosen value deepens its fill the same way. */
	@media (hover: hover) {
		.collection-filters__option:where(:has(input:enabled:checked):hover) {
			background-color: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
	.collection-filters__option:where(:has(input:enabled:checked):active) {
		background-color: color-mix(in srgb, currentColor 16%, transparent);
	}
	.collection-filters__option:where(:has(input:checked))::before {
		background-color: currentColor;
	}
	.collection-filters__option:where(:has(input:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* A value with nothing in it can't be chosen: a dashed edge, and its name and count quieter but still legible. */
	.collection-filters__option:where(:has(input:disabled)) {
		border-style: dashed;
		color: color-mix(in srgb, currentColor 64%, transparent);
		cursor: default;
	}
	/* In forced colors the real check box shows, in the flow, and the drawn one steps aside; the toggle stays the target. */
	@media (forced-colors: active) {
		.collection-filters__option::before {
			display: none;
		}
		:where(.collection-filters__option) > input {
			position: static;
			inline-size: auto;
			block-size: auto;
			opacity: 1;
		}
		/* Forced colors drop the fill, so the order in use is underlined there. */
		.collection-filters__order:where([aria-pressed='true']) {
			text-decoration-line: underline;
			text-decoration-style: solid;
		}
	}

	/* A price range: two short fields in the label face, then Apply. */
	/*
	 * The fields keep their top line whatever error grows under one of them; Apply stands level with the fields, past
	 * the one line of their names and the small space under it. "Min" and "Max" are labels like any field's, the label
	 * face at `text.label`, the field's x-height, at 600 and in sentence case; the figure typed in the field is the
	 * same size at the reading weight (REVIEW.md D20).
	 */
	.collection-filters__price {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-xs);
	}
	.collection-filters__bound {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	:where(.collection-filters__bound) > input {
		box-sizing: border-box;
		inline-size: 6.5rem;
		max-inline-size: 100%;
		min-block-size: 44px;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
		font: inherit;
		font-weight: var(--so-text-small-weight);
		font-variant-numeric: tabular-nums;
	}
	.collection-filters__apply {
		min-block-size: 44px;
		margin-block-start: calc(var(--so-text-label-size, var(--so-text-small-size)) * var(--so-text-small-line-height) + var(--so-space-2xs));
	}
	.collection-filters__wrong {
		flex-basis: 100%;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Each end of the range with its own error, if any, directly under its field. */
	.collection-filters__field {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		max-inline-size: 6.5rem;
		max-inline-size: 100%;
	}
	.collection-filters__wrong:where(.collection-filters__field *) {
		flex-basis: auto;
	}
	/* In a rail of 20rem or less, Apply takes a full row of its own under the fields, the row's small space above it. */
	@container collection-filters (max-width: 20rem) {
		.collection-filters__apply {
			flex-basis: 100%;
			margin-block-start: 0;
		}
	}
	/* A field that Apply found wrong keeps a full-ink edge, twice as heavy, until the edit puts it right. */
	:where(.collection-filters__bound) > input:where([aria-invalid='true']) {
		border-color: currentColor;
		box-shadow: inset 0 0 0 1px currentColor;
	}

	.collection-filters__select :global(option) {
		background: Canvas;
		color: CanvasText;
	}
	.collection-filters__group,
	.collection-filters__field {
		max-inline-size: 100%;
	}
</style>
