<script>
	/**
	 * Broadsheet's table block is a plain newspaper table: every cell in the label face at the small size with tabular
	 * figures, so a column of prices lines up on its last digit, and the column names in the quiet ink.
	 * The rules are the site's runtime Table's own, a hairline under each row; they stay its own, since the cells and
	 * column headings are parts whose borders a placement may set, and a heavier rule here would outweigh them. Compact
	 * draws the cells closer.
	 *
	 * The table, its column headings, its row headings and its other cells are parts of their own: their classes go to
	 * the runtime Table, which gives each to its elements.
	 *
	 * While columns still run past the scrolling region's end, its end edge fades into the ground, and a line above it
	 * says so in the page's language beside an arrow. The stylesheet ties both to the region's own sideways scroll, so
	 * they go as the table reaches its end and a table that fits has neither. The line describes the region to a screen
	 * reader while the table is wider than it.
	 */
	import SoIcon from '../runtime/Icon.svelte';
	import SoTable from '../runtime/Table.svelte';
	import { visitorLanguage } from '../runtime/visitor-text.js';

	let {
		caption = '',
		table,
		rowHeaders = false,
		variant_density = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const moreId = `${uid}-more`;
	const language = visitorLanguage();
	const MORE = {
		en: 'Scroll for more columns',
		es: 'Desplázate para ver más columnas',
		fr: 'Faites défiler pour voir plus de colonnes',
		de: 'Für weitere Spalten scrollen',
		pt: 'Role para ver mais colunas',
		it: 'Scorri per vedere altre colonne',
		nl: 'Scroll voor meer kolommen',
		ja: 'スクロールすると他の列が表示されます',
		zh: '滚动查看更多列',
		'zh-hant': '捲動查看更多欄',
		ko: '스크롤하여 더 많은 열 보기'
	};
	function moreText(code) {
		code = String(code ?? 'en').toLowerCase();
		if (Object.hasOwn(MORE, code)) return MORE[code];
		if (/^zh-(hant|tw|hk|mo)/.test(code)) return MORE['zh-hant'];
		const base = code.split('-')[0];
		return Object.hasOwn(MORE, base) ? MORE[base] : MORE.en;
	}
	const more = $derived(moreText(language?.()));

	// Whether the table runs past the region, so the line describes the region only while there is more to scroll to.
	let scrolls = $state(false);
	// Whether it is scrolled to its last column, within 2px, for a browser whose stylesheet can't follow the scroll. The
	// distance left is the same reading either way: a right-to-left region counts its scroll down from 0.
	let atEnd = $state(false);
	function watchScroll(region) {
		const check = () => {
			const left = region.scrollWidth - region.clientWidth;
			scrolls = left > 1;
			atEnd = left - Math.abs(region.scrollLeft) <= 2;
		};
		const observer = new ResizeObserver(check);
		observer.observe(region);
		if (region.firstElementChild) observer.observe(region.firstElementChild);
		region.addEventListener('scroll', check, { passive: true });
		check();
		return () => {
			observer.disconnect();
			region.removeEventListener('scroll', check);
		};
	}
</script>

<div class={['table-block', `table-block--density-${variant_density}`, scrolls && 'table-block--scrolls', scrolls && atEnd && 'table-block--at-end', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<p class="table-block__more" id={moreId}>{more}<SoIcon name="arrow-right" class="table-block__more-icon" /></p>
	<div class="table-block__frame">
		<SoTable {table} {caption} {rowHeaders} class="table-block__region" tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} cellClass={so_o?.cell} aria-describedby={scrolls ? moreId : undefined} {@attach watchScroll} />
		<span class="table-block__fade" aria-hidden="true"></span>
	</div>
</div>

<style>
	/* The runtime Table's cells take their face and figures from here, at no weight of their own. */
	.table-block {
		width: 100%;
		min-width: 0;
		max-width: 100%;
		container: table-block / inline-size;
		timeline-scope: --table-block-scroll;
		--so-table-cell-padding-block: var(--so-space-sm);
		--so-table-cell-padding-inline: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* At a reading measure or wider the columns stand a full gutter apart; narrower, they sit closer so more fit. */
	@container (width >= 32rem) {
		:where(.table-block:not(.table-block--density-compact)) :global(.table-block__region) {
			--so-table-cell-padding-inline: var(--so-space-lg);
		}
	}
	/* A ledger: a wide table of three columns that doesn't pin its row headings, no wider than one and a half reading
	   measures or 88 characters. The subject takes most of it, and the two columns after it (a date and a price) share the rest at the
	   end, a gutter apart; a long value in them wraps. The cue for more columns keeps to the ledger's end edge. */
	@container (width >= 32rem) {
		:where(.table-block) :global(:where(.so-table__scroll:not(.so-table__scroll--pinned)) .so-table__table:where(:has(tr > :nth-child(3):last-child))) {
			max-inline-size: min(1.5 * var(--so-container-reading), 88ch);
		}
		:where(.table-block:not(.table-block--density-compact)) :global(:where(.so-table__scroll:not(.so-table__scroll--pinned)) .so-table__table:where(:has(tr > :nth-child(3):last-child))) {
			--so-table-cell-padding-inline: calc(var(--so-space-lg) / 2);
		}
		:where(.table-block) :global(:where(.so-table__scroll:not(.so-table__scroll--pinned) tr:has(> :nth-child(3):last-child)) > .so-table__cell:where(:first-child)) {
			width: 60%;
		}
		.table-block__fade:where(.table-block:has(:global(.so-table__scroll:not(.so-table__scroll--pinned) tr:has(> :nth-child(3):last-child))) *) {
			inset-inline-end: max(0px, 100% - min(1.5 * var(--so-container-reading), 88ch));
		}
		.table-block__more:where(.table-block:has(:global(.so-table__scroll:not(.so-table__scroll--pinned) tr:has(> :nth-child(3):last-child))) > *) {
			padding-inline-end: max(0px, 100% - min(1.5 * var(--so-container-reading), 88ch));
		}
	}
	/* A wide table's pinned row headings take a name of up to 18 characters on a line, rather than the runtime's narrow
	   share, which a phone keeps. */
	@container table-block (width >= 48rem) {
		/* design-lint-allow selector-weight: the runtime Table sizes its pinned row headings at its own class and scope (two classes, and it loads after the block's styles); only their least width is set here, which leaves a placement's own row-heading styles (colours, borders, type) untouched */
		:where(.table-block) :global(:where(.so-table__scroll--pinned) .so-table__cell.so-table__cell.so-table__cell:where(:first-child)) {
			min-inline-size: 18ch;
		}
	}
	/* A narrow ledger whose last column holds figures aligned to its end (a price) keeps that column to about nine
	   characters rather than the runtime's 8em, so the date beside it has the room; a longer value still wraps or
	   widens it. */
	@container table-block (width < 32rem) {
		/* design-lint-allow selector-weight: the runtime Table gives every cell its least width at its own class and scope (two classes, and it loads after the block's styles); only the width of a ledger's end-aligned last column is set here, which leaves a placement's own cell styles (colours, borders, type) untouched */
		:where(.table-block) :global(:where(.so-table__scroll:not(.so-table__scroll--pinned) tr:has(> :nth-child(3):last-child)) > .so-table__cell--end.so-table__cell.so-table__cell:where(:last-child)) {
			min-inline-size: 0;
			inline-size: calc(9ch + 2 * var(--so-table-cell-padding-inline, 1em));
		}
	}
	/* A wide table of four columns with pinned row headings keeps to one and three quarter reading measures (or 100
	   characters): the region stops there, and the cue for more columns and the fade keep to its end. */
	@container table-block (width >= 48rem) {
		/* design-lint-allow selector-weight: the runtime Table keeps its scrolling region to its container at its own class and scope (two classes, and it loads after the block's styles); the region carries only this block's own class, no part a placement styles */
		:where(.table-block) :global(.table-block__region.table-block__region.table-block__region:where(.so-table__scroll--pinned:has(tr > :nth-child(4):last-child))) {
			max-inline-size: min(100%, 100ch, 1.75 * var(--so-container-reading));
		}
		.table-block__fade:where(.table-block:has(:global(.so-table__scroll--pinned tr > :nth-child(4):last-child)) *) {
			inset-inline-end: max(0px, 100% - min(100ch, 1.75 * var(--so-container-reading)));
		}
		.table-block__more:where(.table-block:has(:global(.so-table__scroll--pinned tr > :nth-child(4):last-child)) > *) {
			padding-inline-end: max(0px, 100% - min(100ch, 1.75 * var(--so-container-reading)));
		}
	}
	.table-block:where(.table-block--density-compact) {
		--so-table-cell-padding-block: var(--so-space-xs);
		--so-table-cell-padding-inline: var(--so-space-sm);
	}
	/* The column names in the section's quiet ink, inherited by the headings the runtime draws, so a placement's own
	   column-heading colour still wins. Not in capitals: a pinned row heading's column is narrow, and a tracked capital
	   name ("Subscription") would break inside the word. */
	:where(.table-block) :global(.so-table__table > thead) {
		color: var(--so-surface-ink, var(--so-color-muted));
	}

	/* While columns still run past the region's end, its end fades into the ground, and a line above it says so beside an
	   arrow at the end. The line takes no room while the table fits. */
	:where(.table-block) :global(.table-block__region) {
		scroll-timeline: --table-block-scroll inline;
	}
	.table-block__frame {
		position: relative;
	}
	.table-block__fade {
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		inline-size: var(--so-space-md);
		pointer-events: none;
		opacity: 0;
		background: linear-gradient(to left, var(--so-table-pin-fill, var(--so-color-background)), transparent);
	}
	.table-block__fade:where(:dir(rtl)) {
		background: linear-gradient(to right, var(--so-table-pin-fill, var(--so-color-background)), transparent);
	}
	.table-block__more {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--so-space-2xs);
		block-size: 0;
		margin: 0;
		overflow: clip;
		visibility: hidden;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		text-align: end;
	}
	:where(.table-block__more) :global(.table-block__more-icon) {
		flex: none;
		inline-size: 1.25rem;
		block-size: 1.25rem;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.table-block__more) :global(.table-block__more-icon:where(:dir(rtl))) {
		scale: -1 1;
	}
	/* Where a style can't follow scrolling, the region's end edge shades in the brand ink whenever columns run past it,
	   and the shade is covered once the table is scrolled to its end: a background that scrolls with the table covers
	   one that stays with the region. A table that fits never shows it. */
	@supports not (animation-timeline: scroll()) {
		.table-block__more:where(.table-block--scrolls > *) {
			block-size: auto;
			visibility: visible;
		}
		/* Scrolled to its end, the line goes in one step, as it does where the stylesheet follows the scroll, and keeps
		   its row. */
		.table-block__more:where(.table-block--at-end > *) {
			visibility: hidden;
		}
		:where(.table-block) :global(.table-block__region) {
			background:
				linear-gradient(to left, var(--so-table-pin-fill, var(--so-color-background)) 50%, transparent) right / var(--so-space-md) 100% no-repeat local,
				linear-gradient(to left, color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 45%, transparent), transparent) right / var(--so-space-md) 100% no-repeat scroll;
		}
		:where(.table-block) :global(.table-block__region:where(:dir(rtl))) {
			background:
				linear-gradient(to right, var(--so-table-pin-fill, var(--so-color-background)) 50%, transparent) left / var(--so-space-md) 100% no-repeat local,
				linear-gradient(to right, color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 45%, transparent), transparent) left / var(--so-space-md) 100% no-repeat scroll;
		}
	}
	@supports (animation-timeline: scroll()) {
		.table-block__fade {
			/* design-lint-allow linear-motion: the cue follows the region's scroll position, not a change of state */
			animation: table-block-fade linear both;
			animation-timeline: --table-block-scroll;
			animation-range: max(50%, calc(100% - 3rem)) 100%;
		}
		/* The line holds its room for as long as the table scrolls, so the table never moves under the reader, and stays
		   at full strength until the last column is in view, then goes in one step: never half-faded where a reader
		   stops scrolling. */
		.table-block__more {
			animation: table-block-more steps(1, end) both;
			animation-timeline: --table-block-scroll;
			/* The step comes a hair before the very end, so a scroll that stops a fraction of a pixel short still ends it. */
			animation-range: max(50%, calc(100% - 3rem)) calc(100% - 2px);
		}
	}
	@keyframes table-block-fade {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes table-block-more {
		from {
			block-size: auto;
			visibility: visible;
			opacity: 1;
		}
		to {
			block-size: auto;
			visibility: hidden;
			opacity: 0;
		}
	}
	@media print {
		.table-block__more,
		.table-block__fade {
			display: none;
		}
	}
</style>
