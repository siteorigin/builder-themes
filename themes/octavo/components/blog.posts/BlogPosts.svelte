<script>
	/**
	 * Posts: the editorial hierarchy that shows several stories at once. The strong move is the Lead layout, a
	 * broadsheet group: one dominant story set at the display size, two supporting stories under it and a narrow,
	 * ruled "latest" rail of compact rows beside them, in reading order (lead, supporting, rail). The other layouts are
	 * the same stories at other densities and all hang from 1px rules, so each one is complete with no picture: Rows
	 * (kicker, title, deck, byline and date, with a small thumbnail at the end when there is one), Ledger (the date at
	 * the start, for an archive), Grid (3:2 covers) and Text (headlines only).
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component draws what an entry
	 * has and nothing it lacks (no empty wrappers, no stray separators). The whole card is the title's link: the title
	 * link stretches over the card, so a picture or a deck needs no link of its own, and the Read more cue (shown when
	 * asked) is left out of the Tab order and hidden from screen readers, which hear the title's link once.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Field Notes Quarterly',
		heading = 'Latest stories',
		headingLevel = 'h2',
		lead = '',
		railLabel = 'Latest',
		collection = '',
		category = '',
		tag = '',
		count = 6,
		skip = 0,
		limit = 0,
		leaveOut = undefined,
		leaveOutAlso = undefined,
		hideWhenEmpty = false,
	emptyText = 'Nothing has been published here yet.',
		columns = '3',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		actionLabel = '',
		actionLink = undefined,
		items = [],
		variant_tone = 'default',
		variant_layout = 'rows',
		variant_thumbnail = 'landscape',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// `skip` leaves out the newest entries, for a list placed under a section that already features them; `leaveOut`
	// and `leaveOutAlso` leave out entries the page already links to (an entry page's previous and next), and `limit`
	// keeps the most shown after them, so a list can ask for a few more than it shows and still show that many.
	const hrefOf = (link) => (link && typeof link === 'object' && typeof link.href === 'string' ? link.href : '');
	const leftOut = $derived(new Set([hrefOf(leaveOut), hrefOf(leaveOutAlso)].filter(Boolean)));
	const entries = $derived.by(() => {
		const kept = items
			.filter((item) => has(item.pageLink) && has(item.title) && !leftOut.has(hrefOf(item.pageLink)))
			.slice(Math.max(0, Math.floor(Number(skip) || 0)));
		const most = Math.floor(Number(limit) || 0);
		return most > 0 ? kept.slice(0, most) : kept;
	});
	/**
	 * Each story's headline sits one level below the section's heading (Heading 6 at most), so the outline skips none;
	 * with no heading shown, the stories' headlines take the heading's own level. In the Lead layout only the lead
	 * story does, and the supporting and rail stories sit one below it, so a front page can make its lead headline the
	 * page's one Heading 1.
	 */
	const level = $derived(Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6));
	const itemHeading = $derived(`h${level}`);
	const headingFor = (kind) => (kind === 'support' || kind === 'brief' ? `h${Math.min(level + 1, 6)}` : itemHeading);

	// The Lead layout's three parts: the lead story, up to two supporting stories, and the rest as the rail.
	const isLead = $derived(variant_layout === 'lead');
	const leadStory = $derived(isLead ? entries[0] : undefined);
	const supporting = $derived(isLead ? entries.slice(1, 3) : []);
	const rail = $derived(isLead ? entries.slice(3) : []);
	// With a rail, the lead group is two thirds of the width; without one (three stories or fewer) it spans it all.
	const railed = $derived(rail.length > 0);

	const headed = $derived(has(eyebrow) || has(heading) || has(lead));
	// Rows, Ledger and Text hang the heading in a rail beside the list from desktop up; Lead and Grid keep it above.
	const hungHead = $derived(headed && ['rows', 'ledger', 'text'].includes(variant_layout));

	// What each kind of card shows. A kind is where the story sits, not the layout: the Lead layout has three.
	const PICTURED = ['lead', 'support', 'row', 'grid'];
	const DECKED = ['lead', 'support', 'brief', 'row', 'ledger', 'grid'];
	const TITLED = ['lead', 'support', 'brief', 'row', 'ledger', 'grid', 'text'];
	const SIZES = { lead: '(min-width: 56rem) 64vw, 100vw', support: '(min-width: 56rem) 32vw, (min-width: 40rem) 50vw, 100vw', row: '30vw', grid: '(min-width: 56rem) 33vw, (min-width: 40rem) 50vw, 100vw' };
	const dated = (item) => showDate && has(item.dateLabel);
	// A section filtered to one topic names it in its heading, so its stories do not repeat it as a kicker each.
	const kickered = (item) => showCategories && !has(category) && has(item.category);
	const authored = (item) => showAuthor && has(item.byline);
	const kinds = (kind) => ({
		picture: PICTURED.includes(kind),
		deck: DECKED.includes(kind),
		kicker: kind !== 'text',
		more: ['lead', 'support', 'row', 'grid'].includes(kind)
	});
</script>

{#snippet when(item)}
	{#if isDate(item.date)}<time class="posts__date" datetime={item.date}>{item.dateLabel}</time>{:else}<span class="posts__date">{item.dateLabel}</span>{/if}
{/snippet}

{#snippet meta(item, kind)}
	{#if dated(item) || authored(item)}
		<p class={['posts__meta', so_o?.cardMeta]}>
			{#if kind === 'ledger'}
				{#if dated(item)}{@render when(item)}{/if}
				{#if authored(item)}<span class="posts__byline">{item.byline}</span>{/if}
			{:else}
				{#if authored(item)}<span class={['posts__byline', dated(item) && 'posts__byline--then']}>{item.byline}</span>{/if}
				{#if dated(item)}{@render when(item)}{/if}
			{/if}
		</p>
	{/if}
{/snippet}

{#snippet card(item, kind)}
	{@const show = kinds(kind)}
	{@const picture = show.picture && has(item.image)}
	<article class={['posts__card', `posts__card--${kind}`, picture && 'posts__card--pictured', isLead && !railed && 'posts__card--open', so_o?.card]}>
		{#if kind === 'ledger'}{@render meta(item, kind)}{/if}
		{#if picture}<SoImage image={item.image} sizes={SIZES[kind]} class={['posts__image', so_o?.cardImage]} />{/if}
		<div class={['posts__body', so_o?.cardBody]}>
			{#if show.kicker && kickered(item)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
			<svelte:element this={headingFor(kind)} class="posts__headline">
				<SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink>
			</svelte:element>
			{#if kind === 'row'}{@render meta(item, kind)}{/if}
			{#if show.deck && showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
			{#if kind !== 'ledger' && kind !== 'row'}{@render meta(item, kind)}{/if}
			{#if show.more && showReadMore && has(readMoreLabel)}
				<span aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</span>
			{/if}
		</div>
	</article>
{/snippet}

<!-- A list that asks to be hidden while empty (more from a collection with nothing more in it, or every entry already
     linked from the page) is left out whole; otherwise it keeps its heading and empty state. -->
{#if entries.length > 0 || !hideWhenEmpty}
<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--thumbnail-${variant_thumbnail}`,
		`posts--columns-${columns}`,
		headed && 'posts--headed',
		railed && 'posts--railed',
		hungHead && 'posts--hung',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if headed}
			<div class="posts__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			{#if isLead}
				<div class="posts__stories">
					<ul class={['posts__list', 'posts__list--grouped', supporting.length === 1 && 'posts__list--solo', so_o?.list]}>
						<li class="posts__item posts__item--lead">{@render card(leadStory, 'lead')}</li>
						{#each supporting as item (item.id)}
							<li class="posts__item posts__item--support">{@render card(item, 'support')}</li>
						{/each}
					</ul>
					{#if rail.length > 0}
						<section class="posts__rail" aria-labelledby={has(railLabel) ? `${uid}-rail` : undefined}>
							{#if has(railLabel)}<p id="{uid}-rail" class="posts__rail-label">{railLabel}</p>{/if}
							<ul class={['posts__list', 'posts__list--rail', so_o?.list]}>
								{#each rail as item (item.id)}
									<li class="posts__item">{@render card(item, 'brief')}</li>
								{/each}
							</ul>
						</section>
					{/if}
				</div>
			{:else}
				<ul class={['posts__list', so_o?.list]}>
					{#each entries as item (item.id)}
						<li class="posts__item">{@render card(item, variant_layout === 'rows' ? 'row' : variant_layout)}</li>
					{/each}
				</ul>
			{/if}
		{:else if has(emptyText)}
			<!-- Nothing to list yet: a plain line in the list's place. A lead group with no heading of its own gives it the
			     heading's level, so a front page whose collection is still empty keeps its one main heading. -->
			{#if isLead && !has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('emptyText')} class="posts__empty posts__empty--title">{emptyText}</svelte:element>
			{:else}
				<p data-so-text={so_text?.('emptyText')} class="posts__empty">{emptyText}</p>
			{/if}
		{/if}
		{#if has(actionLabel) && entries.length > 0}
			<p class="posts__action">
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['posts__action-link', so_o?.action]}>{actionLabel}</SoLink>
			</p>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * The section is the container its layouts answer to, so a story group placed in a narrow column folds the way a
	 * phone does. Each tone sets its ground and the three colours the rest reads: the rule, the muted text, the kicker.
	 */
	.posts {
		align-content: center;
		container: posts / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.posts--tone-default, .posts--tone-muted) {
		color: var(--so-color-text);
		--posts-ink: var(--so-color-text);
		--posts-rule: var(--so-color-border);
		--posts-muted: var(--so-color-muted);
		--posts-kicker: var(--so-color-brand);
	}
	:where(.posts--tone-default) {
		background-color: var(--so-color-background);
	}
	:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	:where(.posts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--posts-ink: var(--so-color-on-inverse);
		--posts-rule: color-mix(in srgb, currentColor 26%, transparent);
		--posts-muted: color-mix(in srgb, currentColor 74%, transparent);
		--posts-kicker: var(--so-color-accent);
	}

	.posts__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The section head: a strong rule, then the kicker, the heading and the deck. */
	.posts__head {
		display: grid;
		row-gap: var(--so-space-xs);
		align-content: start;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.posts__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--posts-kicker);
	}
	.posts__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.posts__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--posts-muted);
	}

	/* A lead group with no head above it opens on the strong rule itself. */
	:where(.posts--layout-lead:not(.posts--headed)) .posts__stories {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}

	/* The stories. */
	.posts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		row-gap: var(--so-space-lg);
	}
	.posts__item {
		min-width: 0;
	}
	/* A list of rows, a ledger or headlines is one ruled run: its closing rule is the last row's. */
	:where(.posts--layout-rows, .posts--layout-ledger, .posts--layout-text) .posts__list {
		row-gap: 0;
		border-block-end: 1px solid var(--posts-rule);
	}

	.posts__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-block-size: 2.75rem;
		row-gap: var(--so-space-sm);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--posts-rule);
	}
	.posts__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	:where(.posts__card) :global(.posts__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* Square row pictures, for cover art (an episode's, an edition's) that the archive shows square too. */
	:where(.posts--thumbnail-square .posts__card--row) :global(.posts__image) {
		aspect-ratio: 1;
	}

	.posts__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--posts-kicker);
	}

	/* The headline: the title's link, stretched over the whole card. */
	.posts__headline {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.posts__card) :global(.posts__title) {
		display: block;
		color: inherit;
		text-decoration: none;
		text-wrap: balance;
	}
	:where(.posts__card) :global(.posts__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	/*
	 * A story's summary is for choosing, not reading: the reading serif a step below the body size, on tighter leading,
	 * so a headline and its summary are two clearly different sizes and two lines hold a whole sentence on a phone.
	 */
	.posts__text {
		max-width: 38em;
		font-family: var(--so-text-body-family);
		font-size: calc(var(--so-text-body-size) * 0.9);
		line-height: 1.5;
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--posts-muted);
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
	}

	/* Byline, then date, on one line: the comma is drawn only when both are there. */
	.posts__meta {
		display: flex;
		flex-wrap: wrap;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--posts-muted);
	}
	.posts__byline--then::after {
		content: ', ';
		white-space: pre;
	}
	/*
	 * The Read more cue is a word inside the card's one link, not a link of its own: the link's text colour and an
	 * underline, so it reads as the way in.
	 */
	.posts__more {
		align-self: start;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--posts-kicker);
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.18em;
	}
	/* Keyboard focus on the title rings the whole card it opens. */
	.posts__card:where(:has(:global(.posts__title:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	:where(.posts__card) :global(.posts__title:where(:focus-visible)) {
		outline: none;
	}

	/* Lead layout: the lead story. Its picture is a 16:9 band, so the headline under it is on the first screen. */
	:where(.posts__card--lead) :global(.posts__image) {
		aspect-ratio: 16 / 9;
	}
	.posts__card:where(.posts__card--lead) {
		border-block-start: 0;
		padding-block-start: 0;
		row-gap: var(--so-space-md);
	}
	:where(.posts__card--lead) .posts__body {
		gap: var(--so-space-sm);
	}
	:where(.posts__card--lead) .posts__headline {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.posts__card--lead) .posts__text {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: inherit;
		/* The lead's standfirst is the reason to open the story: it finishes, held to its measure. */
		display: block;
		-webkit-line-clamp: unset;
		line-clamp: none;
		overflow: visible;
	}

	/* The supporting stories. */
	:where(.posts__card--support) .posts__headline {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	.posts__stories {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}

	/* Nothing to list yet: a line under the list's rule, in the muted summary voice. */
	.posts__empty {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--posts-rule);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--posts-muted);
	}
	.posts__empty:where(.posts__empty--title) {
		padding-block-start: var(--so-space-sm);
		border-block-start-color: currentColor;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: var(--posts-ink);
	}

	/* The rail: compact rows, no pictures; a short summary only beside the lead on a wide screen. */
	.posts__rail {
		display: grid;
		row-gap: var(--so-space-sm);
		align-content: start;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	/* Where the rest are: a text link after the list, on the list's start edge, a fingertip tall. */
	.posts__action {
		margin: 0;
	}
	:where(.posts__action) :global(.posts__action-link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}

	.posts__rail-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.posts__list--rail {
		row-gap: 0;
	}
	:where(.posts__card--brief) .posts__text {
		display: none;
	}

	/* Rows: a thumbnail at the end when there is a picture. */
	.posts__card:where(.posts__card--row) {
		padding-block: var(--so-space-md);
	}
	.posts__card:where(.posts__card--row.posts__card--pictured) {
		grid-template-columns: minmax(0, 1fr) clamp(5.5rem, 24cqi, 10rem);
		column-gap: var(--so-space-md);
		align-items: start;
	}
	:where(.posts__card--row.posts__card--pictured) :global(.posts__image) {
		grid-column: 2;
		grid-row: 1;
	}
	:where(.posts__card--row.posts__card--pictured) .posts__body {
		grid-column: 1;
		grid-row: 1;
	}
	/*
	 * A list with pictures keeps its thumbnail track on the rows without one, so every summary in the run keeps one
	 * width and the right edge stays square.
	 */
	@container posts (min-width: 40rem) {
		.posts__card:where(.posts__list:has(.posts__card--pictured) .posts__card--row:not(.posts__card--pictured)) {
			grid-template-columns: minmax(0, 1fr) clamp(5.5rem, 24cqi, 10rem);
			column-gap: var(--so-space-md);
		}
	}
	/* Rows and the ledger let an authored summary finish, held to a reading measure. */
	:where(.posts__card--row, .posts__card--ledger) .posts__text {
		max-width: 32em;
		display: block;
		-webkit-line-clamp: unset;
		line-clamp: none;
		overflow: visible;
	}

	/* The ledger, the rail and headlines are ruled runs of rows. */
	.posts__card:where(.posts__card--ledger, .posts__card--brief, .posts__card--text) {
		padding-block: var(--so-space-sm);
	}
	:where(.posts__card--ledger) .posts__meta {
		flex-direction: column;
		color: var(--posts-muted);
	}
	:where(.posts__card--ledger) .posts__date {
		color: var(--posts-ink);
	}

	/* Grid: the card hangs from its rule, the cover under it. */
	.posts__card:where(.posts__card--grid) {
		padding-block-end: var(--so-space-sm);
	}

	/* Text: a headline, its date at the end where there is room. The link is the row, so it is 44px tall. */
	.posts__card:where(.posts__card--text) {
		padding-block: 0;
	}
	:where(.posts__card--text) :global(.posts__title) {
		display: block;
		padding-block: var(--so-space-sm);
	}
	:where(.posts__card--text) .posts__body {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		column-gap: var(--so-space-md);
	}
	:where(.posts__card--text) .posts__headline {
		flex: 1 1 18em;
	}

	/* Hover is the card's, since the whole card is the link. */
	@media (hover: hover) {
		:where(.posts__card:hover) :global(.posts__title) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.18em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.posts__card) :global(.posts__title) {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/*
	 * On a phone the supporting stories step down to rows, the picture a thumbnail at the end, so the lead is the one
	 * large picture and the rail starts within reach.
	 */
	@container posts (max-width: 39.99rem) {
		.posts__card:where(.posts__card--support.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) clamp(5.5rem, 28cqi, 8rem);
			column-gap: var(--so-space-md);
			align-items: start;
		}
		:where(.posts__card--support.posts__card--pictured) :global(.posts__image) {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.posts__card--support.posts__card--pictured) .posts__body {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.posts__card--support) .posts__headline {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
		}
		:where(.posts__card--support) .posts__text {
			-webkit-line-clamp: 3;
			line-clamp: 3;
		}
		/*
		 * A pictured supporting story or row: the topic and headline beside the thumbnail, then the summary and byline
		 * across the whole row, so the thumbnail does not narrow the words long after it has done its job.
		 */
		.posts__card:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) {
			grid-template-rows: auto 1fr;
			row-gap: var(--so-space-xs);
		}
		:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) :is(.posts__category, .posts__headline) {
			align-self: start;
		}
		/* A ledger row on a phone reads as the archive's does: topic, headline, then the date, then the summary. */
		:where(.posts__card--ledger) .posts__body {
			display: contents;
		}
		:where(.posts__card--ledger) .posts__meta {
			order: 1;
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-sm);
		}
		:where(.posts__card--ledger) .posts__text {
			order: 2;
		}
		:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) .posts__body {
			display: contents;
		}
		:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) :global(.posts__image) {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) :is(.posts__category, .posts__headline) {
			grid-column: 1;
		}
		:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) :is(.posts__text, .posts__meta) {
			grid-column: 1 / -1;
		}
		/* A row's byline and date stay beside its picture too, as the archive sets them; only the summary runs across. */
		.posts__card:where(.posts__card--row.posts__card--pictured) {
			grid-template-rows: auto auto 1fr;
		}
		/* With no topic over it (a list filtered to one), the title and byline are the only two rows beside the picture. */
		.posts__card:where(.posts__card--row.posts__card--pictured:not(:has(.posts__category))) {
			grid-template-rows: auto 1fr;
		}
		:where(.posts__card--row.posts__card--pictured) :global(.posts__image) {
			grid-row: 1 / span 3;
		}
		:where(.posts__card--row.posts__card--pictured:not(:has(.posts__category))) :global(.posts__image) {
			grid-row: 1 / span 2;
		}
		:where(.posts__card--row.posts__card--pictured) .posts__meta {
			grid-column: 1;
			align-self: start;
		}
		:where(.posts__card--support.posts__card--pictured, .posts__card--row.posts__card--pictured) :global(.posts__more) {
			grid-column: 1 / -1;
		}
	}

	/* From tablet up. */
	@container posts (min-width: 40rem) {
		.posts__list--grouped {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.posts--layout-lead) .posts__item--lead,
		:where(.posts__list--solo) .posts__item--support {
			grid-column: 1 / -1;
		}
		:where(.posts--layout-grid) .posts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* A lone supporting story sits beside its cover instead of under it. */
		.posts__card:where(.posts__list--solo .posts__card--support.posts__card--pictured) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		.posts__card:where(.posts__card--ledger) {
			grid-template-columns: 10rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		:where(.posts__card--ledger) .posts__body {
			grid-column: 2;
		}
		:where(.posts__card--text) .posts__headline {
			flex-basis: 24em;
		}
	}

	/*
	 * A tablet: the supporting stories are full-width rows, the picture a thumbnail at the end, so both headlines come
	 * into view under the lead instead of after two more large pictures.
	 */
	@container posts (min-width: 40rem) and (max-width: 55.99rem) {
		:where(.posts--layout-lead) .posts__item--support {
			grid-column: 1 / -1;
		}
		/* The lead's picture gives up some height, so a supporting headline is on the first screen too. */
		:where(.posts__card--lead) :global(.posts__image) {
			max-block-size: 20rem;
		}
		.posts__card:where(.posts__card--support.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) clamp(8rem, 26cqi, 12rem);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.posts__card--support.posts__card--pictured) :global(.posts__image) {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.posts__card--support.posts__card--pictured) .posts__body {
			grid-column: 1;
			grid-row: 1;
		}
	}

	/* Desktop: the lead group's rail beside the stories, the heading hung beside a list. */
	@container posts (min-width: 56rem) {
		/*
		 * The front page: the lead story and the rail share the first row, so the rail ends with the lead; the supporting
		 * stories run beneath both, each with its picture beside its text. The story list is a subgrid of the group, so
		 * the reading order stays lead, supporting, rail.
		 */
		:where(.posts--railed) .posts__stories {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.posts--railed) .posts__list--grouped {
			grid-column: 1 / -1;
			grid-row: 1 / span 2;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-lg);
		}
		:where(.posts--railed) .posts__item--lead {
			grid-column: 1 / 9;
			grid-row: 1;
		}
		:where(.posts--railed) .posts__item--support {
			grid-column: span 6;
			grid-row: 2;
		}
		:where(.posts--railed .posts__list--solo) .posts__item--support {
			grid-column: 1 / -1;
		}
		/* A third for the picture, so a long supporting headline keeps a measure beside it. */
		.posts__card:where(.posts--railed .posts__card--support.posts__card--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
		/*
		 * The rail ends with its last story, so its rule never runs on beside empty paper, and each of its stories brings
		 * a two-line summary, so a short rail still holds its column beside the lead. The lead's picture gives way on a
		 * short screen, so its headline and byline are on the first one.
		 */
		:where(.posts--railed .posts__card--lead) :global(.posts__image) {
			max-block-size: max(15rem, 100svh - 32rem);
		}
		:where(.posts--railed .posts__card--brief) .posts__text {
			display: -webkit-box;
			-webkit-line-clamp: 2;
			line-clamp: 2;
		}
		:where(.posts--railed) .posts__rail {
			align-self: start;
			grid-column: 9 / -1;
			grid-row: 1;
			padding-block-start: 0;
			padding-inline-start: var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--posts-rule);
		}
		/* The lead story without a rail: the cover and the headline side by side. */
		.posts__card:where(.posts__card--lead.posts__card--open.posts__card--pictured) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-lg);
			align-items: end;
		}
		:where(.posts--layout-grid.posts--columns-3) .posts__list {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/*
		 * The section grid every headed band shares: the site's columns and gutter, the heading in the rail (a quarter of
		 * the columns, three of twelve) and the list from the next column line, the seam the prose, questions, schedules,
		 * contact and signup bands start on too.
		 */
		:where(.posts--hung) .posts__inner {
			--posts-columns: max(2, var(--so-grid-columns));
			--posts-rail: round(max(1, var(--posts-columns) / 4), 1);
			grid-template-columns: repeat(var(--posts-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.posts--hung) .posts__head {
			grid-column: 1 / span var(--posts-rail);
			grid-row: 1;
		}
		:where(.posts--hung) .posts__list {
			grid-column: calc(var(--posts-rail) + 1) / -1;
			grid-row: 1;
		}
		:where(.posts--hung) .posts__action {
			grid-column: calc(var(--posts-rail) + 1) / -1;
		}
	}
</style>
