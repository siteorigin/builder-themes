<script>
	/**
	 * Broadsheet's issue archive. In Rows, each issue is a row: its number set large in the figure face and its date in
	 * small capitals in a start column, then its title and the pieces inside it (each title, a comma and its writer) on
	 * the reading measure beside them, rows parted by space. In Columns the issues stand side by side as columns of
	 * type parted by column rules, the number heading each. On a phone the number and date share one line over the
	 * title. An issue with a page links its title there; one without shows the title on its own. An issue with a cover
	 * shows it whole at 4:5, with no plate behind it: in Rows at the start of the row, the number, date, title and
	 * contents beside it, centred on it; in Columns over the issue; on a phone over the issue at a reading size
	 * (REVIEW.md D60).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Every issue, back to the first',
		headingLevel = 'h2',
		lead = 'Four issues a year since the autumn of 2023, each one built around a single subject. Subscribers read every back issue in full.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'rows',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each issue's title sits one level below the section's heading (Heading 6 at most), so the outline skips none; with
	 *  no heading it takes the heading's level itself. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// The issues a visitor sees: those with something to show. In Edit every issue stays, to be filled in.
	const visible = (item) => has(item?.number) || has(item?.date) || has(item?.title) || has(item?.contents) || has(item?.cover);
	const listed = $derived(so_editing ? (items ?? []) : (items ?? []).filter(visible));
	/** One issue shown by its cover, or by its contents, is the current number, not an archive: it takes the page. */
	const lone = $derived(variant_layout === 'rows' && listed.length === 1 && (has(listed[0].cover) || has(listed[0].contents)));
</script>

<!-- An archive with no intro and no issue to show leaves no empty band in the page; in Edit it stays, to be filled. -->
{#if so_editing || hasIntro || listed.length}

<section
	class={['issues', 'so-section', `issues--tone-${variant_tone}`, `issues--layout-${variant_layout === 'numerals' ? 'columns' : variant_layout}`, variant_layout === 'numerals' && 'issues--numerals', lone && 'issues--lone', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	{#if hasIntro}
		<div class="issues__intro">
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['issues__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['issues__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['issues__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
	{#if listed.length}
		<ol class={['issues__list', so_o?.list]}>
			{#each items ?? [] as item (item.id)}
				{#if so_editing || visible(item)}
					<li class={['issues__issue', has(item.cover) && 'issues__issue--covered', so_o?.issue, so_oi?.[item.id]?.issue]}>
						{#snippet words()}
							{#if has(item.number) || has(item.date)}
								<p class="issues__rail">
									{#if has(item.number)}<span data-so-text={so_text?.('items.number', item.id)} class={['issues__number', so_o?.issueNumber, so_oi?.[item.id]?.issueNumber]}>{item.number}</span>{/if}
									{#if has(item.date)}<span data-so-text={so_text?.('items.date', item.id)} class={['issues__date', so_o?.issueDate, so_oi?.[item.id]?.issueDate]}>{item.date}</span>{/if}
								</p>
							{/if}
							{#if has(item.title) || has(item.contents)}
								<div class="issues__body">
									{#if has(item.title)}
										<svelte:element this={itemHeading} class={['issues__title', so_o?.issueTitle, so_oi?.[item.id]?.issueTitle]}>
											{#if has(item.link)}
												<SoLink link={item.link} appearance="plain" class="issues__title-link"><span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span><svg class="issues__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8h10.5M9 4l4 4-4 4" /></svg></SoLink>
											{:else}
												<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
											{/if}
										</svelte:element>
									{/if}
									{#if has(item.contents)}
										<SoRichText data-so-text={so_text?.('items.contents', item.id)} value={item.contents} class={['issues__contents', so_o?.issueContents, so_oi?.[item.id]?.issueContents]} />
									{/if}
								</div>
							{/if}
						{/snippet}
						<!-- The current number on its own: the cover at the start, everything said about it beside it. -->
						{#if lone && has(item.cover)}
							<div class={['issues__spread', so_o?.currentIssue]}>
								<div class={['issues__plate', so_o?.currentCover]}>
									<SoImage image={item.cover} sizes="(min-width: 768px) 40vw, 100vw" class={['issues__cover', so_o?.issueCover, so_oi?.[item.id]?.issueCover]} />
								</div>
								<div class={['issues__story', so_o?.currentStory]}>{@render words()}</div>
							</div>
						{:else}
							{#if has(item.cover)}
								<SoImage image={item.cover} sizes="(min-width: 768px) 16rem, 14rem" class={['issues__cover', so_o?.issueCover, so_oi?.[item.id]?.issueCover]} />
							{/if}
							{@render words()}
						{/if}
					</li>
				{/if}
			{/each}
		</ol>
	{/if}
</section>
{/if}

<style>
	.issues {
		align-content: center;
		container: issues / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.issues:where(.issues--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.issues:where(.issues--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The kicker, heading and an italic standfirst on one start edge (spaced by REVIEW.md D19), then the archive
	   `space.xl` below: closer than the issues' `space.2xl` to each other, so the heading reads as theirs (D1). */
	.issues__intro {
		margin-block-end: var(--so-space-xl);
	}
	.issues__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.issues--tone-inverse) .issues__eyebrow {
		color: var(--so-color-accent);
	}
	/* The heading no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.issues__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.issues__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.issues__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.issues__list {
		--issues-row-cover: 16;
		--issues-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.issues__issue {
		position: relative;
		min-width: 0;
	}

	/* A cover, whole at 4:5 with no plate behind it (the cover is its own ground), over its issue on a phone and in
	   Columns, at a reading size rather than the column's whole width. */
	:where(.issues__issue) :global(.issues__cover) {
		display: block;
		inline-size: 100%;
		max-inline-size: 14rem;
		block-size: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		margin-block-end: var(--so-space-lg);
	}

	/* The number in the figure face with the date in small capitals on its baseline, then the title and contents. */
	.issues__rail {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		margin-block-end: var(--so-space-xs);
	}
	.issues__number {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.issues__date {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.issues--tone-inverse) .issues__date {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* The title and contents on the reading measure, or their column where it is narrower (REVIEW.md D4). */
	.issues__body {
		min-width: 0;
		max-width: var(--so-container-reading);
	}
	.issues__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	:where(.issues__title) :global(.issues__title-link) {
		display: inline-block;
		min-block-size: 24px;
	}
	/* A linked title ends in a thin arrow in its own ink, pointing the way the line reads. */
	.issues__arrow {
		display: inline-block;
		inline-size: 0.75em;
		block-size: 0.75em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: baseline;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
	}
	.issues__arrow:where(:dir(rtl)) {
		scale: -1 1;
	}
	/* Wherever a finger can tap, a linked title is a fingertip in both directions however short it is. */
	@media (any-pointer: coarse) {
		:where(.issues__title) :global(.issues__title-link) {
			min-block-size: 44px;
			min-inline-size: 44px;
			align-content: center;
		}
		/* In Columns, a linked title with contents under it sits at the foot of its target, next to the pieces it heads,
		   and the rail above it closes up, since the target already adds room over the words. */
		:where(.issues--layout-columns .issues__body:has(:global(.issues__contents)) .issues__title) :global(.issues__title-link) {
			align-content: end;
		}
		.issues__rail:where(.issues--layout-columns .issues__issue:has(:global(.issues__contents)):has(:global(.issues__title-link)) *) {
			margin-block-end: var(--so-space-2xs);
		}
		/* With no contents under it, the title's words sit at the top of the target, on the line under the number. */
		:where(.issues--layout-columns .issues__body:not(:has(.issues__contents)) .issues__title) :global(.issues__title-link) {
			align-content: start;
		}
	}

	/* The contents: one piece a line in the reading face, no bullets, the writer's name in italic as the author sets it. */
	:where(.issues__body) :global(.issues__contents) {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		text-wrap: pretty;
	}
	/* In Columns, where each issue stacks, the contents sit close under the title. */
	:where(.issues--layout-columns .issues__body) :global(.issues__contents) {
		margin-block-start: var(--so-space-2xs);
	}
	:where(.issues__body) :global(.issues__contents :is(ul, ol)) {
		display: grid;
		gap: var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.issues__body) :global(.issues__contents li) {
		padding-inline-start: 0;
	}
	:where(.issues__body) :global(.issues__contents li::before) {
		content: none;
	}
	/* The writer's credit, in italic as the author sets it, keeps the ink of the piece it credits, the ground's primary
	   ink, so the reader takes the name with the title; only the issue's date steps down to the muted ink (REVIEW.md
	   D7). */
	:where(.issues__body) :global(.issues__contents em) {
		color: inherit;
	}

	/* Stacked in Columns, an issue with contents and another after it keeps a small step of its own below its last piece,
	   on top of the list's gap. */
	@container issues (max-width: 679.98px) {
		.issues__issue:where(.issues--layout-columns *):where(:has(:global(.issues__contents))):where(:not(:last-child)) {
			padding-block-end: var(--so-space-xs);
		}
	}

	@container issues (min-width: 680px) {
		/* Rows: the number and date stacked in a start column, the title and contents beside them. */
		.issues__issue:where(.issues--layout-rows *) {
			display: grid;
			grid-template-columns: 11rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		.issues__rail:where(.issues--layout-rows *) {
			flex-direction: column;
			align-items: start;
			grid-column: 1;
			margin-block-end: 0;
		}
		.issues__body:where(.issues--layout-rows *) {
			grid-column: 2;
		}
		/* The title sits on the number's line. */
		.issues__title:where(.issues--layout-rows *) {
			padding-block-start: var(--so-space-xs);
		}

		/* Rows, an issue with a cover: the cover at the start, then the number and date on one line over the title and
		   contents, the words centred on the cover's height. */
		.issues__issue:where(.issues--layout-rows .issues__issue--covered) {
			grid-template-columns: minmax(0, calc(var(--issues-row-cover) * 1rem)) minmax(0, 1fr);
			grid-template-rows: 1fr auto auto 1fr;
			column-gap: var(--so-space-2xl);
		}
		:where(.issues--layout-rows .issues__issue--covered) :global(.issues__cover) {
			grid-column: 1;
			grid-row: 1 / -1;
			max-inline-size: none;
			margin-block-end: 0;
		}
		.issues__rail:where(.issues--layout-rows .issues__issue--covered *) {
			flex-direction: row;
			align-items: baseline;
			grid-column: 2;
			grid-row: 2;
			margin-block-end: var(--so-space-xs);
		}
		.issues__body:where(.issues--layout-rows .issues__issue--covered *) {
			grid-column: 2;
			grid-row: 3;
		}
		.issues__title:where(.issues--layout-rows .issues__issue--covered *) {
			padding-block-start: 0;
		}

		/* Columns: the issues side by side. Each after the first in its row keeps half the site grid's gutter (REVIEW.md
		 * D18) inside its start edge; the list's gap, half the gutter unless the author sets one, is the space before it.
		 * The column rule stands a seventh of the gutter into that gap, a little nearer the text before it (REVIEW.md D44). */
		.issues__list:where(.issues--layout-columns *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: calc(var(--so-grid-gutter) / 2);
		}
		.issues__issue:where(.issues--layout-columns *):where(:nth-child(even)) {
			margin-inline-start: calc(var(--so-grid-gutter) / -7);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--so-grid-gutter) / 7);
			border-inline-start: var(--issues-rule);
		}
		/* An issue left alone at the start of the last row takes the whole row, its contents still on their measure. */
		.issues__issue:where(.issues--layout-columns *):where(:nth-child(odd):last-child) {
			grid-column: 1 / -1;
		}
	}
	@container issues (min-width: 900px) {
		.issues__list:where(.issues--layout-columns *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Three to a row: the rule opens the second and third. */
		.issues__issue:where(.issues--layout-columns *):where(:nth-child(even)) {
			margin-inline-start: 0;
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.issues__issue:where(.issues--layout-columns *):where(:not(:nth-child(3n + 1))) {
			margin-inline-start: calc(var(--so-grid-gutter) / -7);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--so-grid-gutter) / 7);
			border-inline-start: var(--issues-rule);
		}
		.issues__issue:where(.issues--layout-columns *):where(:nth-child(odd):last-child) {
			grid-column: auto;
		}
		.issues__issue:where(.issues--layout-columns *):where(:nth-child(3n + 1):last-child) {
			grid-column: 1 / -1;
		}
		/* Two issues stand as a pair and four two by two, rather than leaving a column empty or one alone, the rule opening
		   the second of each pair. */
		.issues__list:where(.issues--layout-columns *):where(:has(> .issues__issue:is(:nth-child(2), :nth-child(4)):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.issues__issue:where(.issues--layout-columns .issues__list:has(> .issues__issue:is(:nth-child(2), :nth-child(4)):last-child) > *) {
			grid-column: auto;
			margin-inline-start: 0;
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.issues__issue:where(.issues--layout-columns .issues__list:has(> .issues__issue:is(:nth-child(2), :nth-child(4)):last-child) > :nth-child(even)) {
			margin-inline-start: calc(var(--so-grid-gutter) / -7);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--so-grid-gutter) / 7);
			border-inline-start: var(--issues-rule);
		}
		/* Rows on a wide page read as a contents page: one title column for every issue, as wide as the longest title up
		 * to 21rem, and the pieces on their measure beside it. Each issue and its body take the list's columns
		 * (subgrid), so the contents share one start edge down the page, an issue with no title included. */
		.issues__list:where(.issues--layout-rows *) {
			grid-template-columns: 11rem fit-content(21rem) minmax(0, var(--so-container-reading));
			column-gap: var(--so-space-lg);
		}
		.issues__issue:where(.issues--layout-rows *) {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
		}
		.issues__body:where(.issues--layout-rows *) {
			display: grid;
			grid-column: 2 / -1;
			grid-template-columns: subgrid;
			align-items: start;
			max-width: none;
		}
		.issues__title:where(.issues--layout-rows *) {
			grid-column: 1;
		}
		:where(.issues--layout-rows .issues__body) :global(.issues__contents) {
			grid-column: 2;
			margin-block-start: 0;
			padding-block-start: var(--so-space-xs);
		}
		/* An issue with a cover keeps its own two columns, out of the contents page's. */
		.issues__issue:where(.issues--layout-rows .issues__issue--covered) {
			grid-template-columns: minmax(0, calc(var(--issues-row-cover) * 1rem)) minmax(0, 1fr);
		}
		.issues__body:where(.issues--layout-rows .issues__issue--covered *) {
			display: block;
			grid-column: 2;
			max-width: var(--so-container-reading);
		}
		:where(.issues--layout-rows .issues__issue--covered .issues__body) :global(.issues__contents) {
			margin-block-start: var(--so-space-sm);
			padding-block-start: 0;
		}
	}

	/* The current number on its own: the cover in five of the row's twelve parts, its title at a page title's size, and
	   the pieces as a compact index, one to a row between hairlines (REVIEW.md D9). */
	:where(.issues--lone .issues__issue) :global(.issues__cover) {
		max-inline-size: none;
	}
	.issues__title:where(.issues--lone *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.issues--lone .issues__body) :global(.issues__contents) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.issues--lone .issues__body) :global(.issues__contents :is(ul, ol)) {
		gap: 0;
	}
	:where(.issues--lone .issues__body) :global(.issues__contents li) {
		padding-block: var(--so-space-sm);
		border-block-start: var(--issues-rule);
	}
	/* Its split is how many of twelve parts of the row the cover takes. */
	.issues__spread {
		--issues-cover-split: 5;
	}
	.issues__plate,
	.issues__story {
		min-width: 0;
	}
	@container issues (min-width: 680px) {
		.issues__issue:where(.issues--lone .issues__issue--covered) {
			display: block;
		}
		.issues__spread {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--issues-cover-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.issues__story {
			align-self: center;
		}
		.issues__list:where(.issues--lone *) {
			grid-template-columns: minmax(0, 1fr);
		}
		.issues__issue:where(.issues--lone *) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-grid-gutter);
		}
		.issues__body:where(.issues--lone *) {
			display: block;
			max-width: none;
		}
		.issues__body:where(.issues--lone .issues__issue:not(.issues__issue--covered) *) {
			grid-column: 2;
		}
		.issues__title:where(.issues--lone *) {
			padding-block-start: 0;
		}
		:where(.issues--lone .issues__body) :global(.issues__contents) {
			margin-block-start: var(--so-space-lg);
			padding-block-start: 0;
		}
	}
	/* Without a cover its number stands in the cover's place, as large as the Large numerals layout sets one. */
	.issues__rail:where(.issues--lone .issues__issue:not(.issues__issue--covered) *) {
		row-gap: var(--so-space-sm);
	}
	.issues__number:where(.issues--lone .issues__issue:not(.issues__issue--covered) *) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 2.4);
		margin-inline-start: -0.05em;
		line-height: 0.8;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums proportional-nums;
	}

	/* Large numerals: the columns with each issue's number as its picture, set more than twice the size of the page's
	   headline, the season under it and the title and pieces below, so a page of issues is read by its numbers. */
	.issues__rail:where(.issues--numerals *) {
		flex-direction: column;
		align-items: start;
		row-gap: var(--so-space-sm);
		margin-block-end: var(--so-space-lg);
	}
	.issues__number:where(.issues--numerals *) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 2.4);
		/* The numeral's own side room comes off its start, so its stem stands on the column's edge. */
		margin-inline-start: -0.05em;
		line-height: 0.72;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums proportional-nums;
	}
	.issues__title:where(.issues--numerals *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.issues__intro:where(.issues--numerals *) {
		margin-block-end: var(--so-space-2xl);
	}
	/* On a phone the season and the title stand beside their numeral and the pieces run the full width under all three, so
	   an issue is taken in at once and the next one's number is already in sight. */
	@container issues (max-width: 679.98px) {
		.issues__issue:where(.issues--numerals *):where(:has(.issues__number):not(.issues__issue--covered)) {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-md);
		}
		.issues__rail:where(.issues--numerals .issues__issue:has(.issues__number):not(.issues__issue--covered) > *),
		.issues__body:where(.issues--numerals .issues__issue:has(.issues__number):not(.issues__issue--covered) > *) {
			display: contents;
		}
		.issues__number:where(.issues--numerals .issues__issue:not(.issues__issue--covered) *) {
			grid-row: 1 / span 2;
			font-size: calc(var(--so-text-display-size) * 2);
		}
		.issues__date:where(.issues--numerals .issues__issue:not(.issues__issue--covered) *) {
			grid-column: 2;
		}
		.issues__title:where(.issues--numerals .issues__issue:has(.issues__number):not(.issues__issue--covered) *) {
			grid-column: 2;
			align-self: end;
		}
		:where(.issues--numerals .issues__issue:has(.issues__number):not(.issues__issue--covered) .issues__body) :global(.issues__contents) {
			grid-column: 1 / -1;
			margin-block-start: var(--so-space-md);
		}
	}
</style>
