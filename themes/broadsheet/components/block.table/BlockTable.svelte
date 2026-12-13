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
	 * An instruction in the page’s language sits above a table wider than its column. It stays in the same
	 * place as the reader scrolls and describes the region for screen readers.
	 */
	import SoIcon from '../runtime/Icon.svelte';
	import SoTable from '../runtime/Table.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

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
	const words = visitorText();
	const textLang = visitorTextLang();
	// The Table runtime shades each edge that still has columns past it. Give the same information in words
	// when the region takes focus. Scroll offsets count down from zero on right-to-left pages.
	let scrolls = $state(false);
	let atEnd = $state(false);
	function watchScroll(region) {
		const check = () => {
			const left = region.scrollWidth - region.clientWidth;
			scrolls = left > 1;
			atEnd = left - Math.abs(region.scrollLeft) <= 1;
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
	<p class="table-block__more" id={moreId} lang={textLang('tableScroll')}>{words().tableScroll}<SoIcon name="arrow-right" class="table-block__more-icon" /></p>
	<SoTable {table} {caption} {rowHeaders} class="table-block__region" tableClass={so_o?.table} columnHeadClass={so_o?.columnHead} rowHeadClass={so_o?.rowHead} groupHeadClass={so_o?.rowHead} cellClass={so_o?.cell} aria-describedby={scrolls ? moreId : undefined} {@attach watchScroll} />
</div>

<style>
	/* The runtime Table's cells take their face and figures from here, at no weight of their own. */
	.table-block {
		width: 100%;
		min-width: 0;
		max-width: 100%;
		container: table-block / inline-size;
		/* The pinned cells have their own opaque ground. Keep its matching ink when the block’s text is restyled. */
		--so-table-pin-text: var(--so-surface-ink, var(--so-color-text));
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
			min-inline-size: 5em;
			inline-size: calc(9ch + 2 * var(--so-table-cell-padding-inline, 1em));
		}
	}
	/* A wide table of four columns with pinned row headings keeps to one and three quarter reading measures (or 100
	   characters): the region stops there, and the cue for more columns keeps to its end. */
	@container table-block (width >= 48rem) {
		/* design-lint-allow selector-weight: the runtime Table keeps its scrolling region to its container at its own class and scope (two classes, and it loads after the block's styles); the region carries only this block's own class, no part a placement styles */
		:where(.table-block) :global(.table-block__region.table-block__region.table-block__region:where(.so-table__scroll--pinned:has(tr > :nth-child(4):last-child))) {
			max-inline-size: min(100%, 100ch, 1.75 * var(--so-container-reading));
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

	/* A caption stays on the start edge while the reader scrolls through the values. */
	:where(.table-block) :global(.table-block__region) {
		container-type: inline-size;
	}
	:where(.table-block) :global(.so-table__caption) {
		position: sticky;
		inset-inline-start: 0;
		max-inline-size: 100cqi;
		overflow-wrap: anywhere;
	}
	/* design-lint-allow selector-weight: the runtime sets overflow-wrap on each cell at its own class and scope. Neither its colours nor its borders are restyled here. */
	:where(.table-block) :global(.so-table__cell.so-table__cell.so-table__cell) {
		overflow-wrap: anywhere;
	}
	:where(.table-block) :global(.so-table__cell-link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		max-inline-size: 100%;
	}
	:where(.table-block[class*='so-o-']) :global(.so-table__table > thead) {
		color: inherit;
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
		color: inherit;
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
		color: currentColor;
	}
	:where(.table-block__more) :global(.table-block__more-icon:where(:dir(rtl))) {
		scale: -1 1;
	}
	.table-block__more:where(.table-block--scrolls > *) {
		block-size: auto;
		padding-block-end: var(--so-space-xs);
		visibility: visible;
	}
	/* Leave the height in place at the end so the table doesn't jump as the hint disappears. */
	.table-block__more:where(.table-block--at-end > *) {
		visibility: hidden;
	}
	@media print {
		/* Keep even the last amount and a pinned row heading within the printed sheet. */
		/* design-lint-allow selector-weight: match the runtime cells and undo screen-only sizing for print. */
		:where(.table-block) :global(.so-table__cell.so-table__cell.so-table__cell) {
			inline-size: auto;
			min-inline-size: 0;
			max-inline-size: none;
			overflow-wrap: anywhere;
			white-space: normal;
			padding-inline: min(0.5em, 12cqi / var(--so-table-columns, 3));
		}
		.table-block__more {
			display: none;
		}
	}
</style>
