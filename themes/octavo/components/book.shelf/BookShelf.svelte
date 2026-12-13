<script>
	/**
	 * A reading list kept in the order its editor chose. On the counter the little
	 * jackets are tabs. For print and without scripts they give way to the whole list.
	 * A title set in the reading face can stand in for a jacket still at the printer.
	 */
	import { activeItem, has, itemKey, tabKey, thumbnail } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow,
		heading,
		headingLevel = 'h2',
		lead,
		items,
		columns = '3',
		firstBook = 1,
		tabsLabel = 'Choose a book',
		showCovers = true,
		showNumbers = true,
		showAuthors = true,
		showEditions = true,
		showSummaries = true,
		ruleColor,
		variant_layout = 'shelf',
		variant_tone = 'default',
		variant_ink = 'first',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const books = $derived(Array.isArray(items) ? items.filter((item) => has(item?.title)) : []);
	const level = $derived('h' + Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6));
	const counter = $derived(variant_layout === 'counter');
	const choosing = $derived(counter && books.length > 1);
	let chosen = $state(null);
	const current = $derived(activeItem(books, chosen, counter ? Math.max(0, Math.trunc(firstBook) - 1) : 0));
	const tabId = (item) => uid + '-choose-' + itemKey(item.id);
	const panelId = (item) => uid + '-book-' + itemKey(item.id);
	const number = (item) => String(books.indexOf(item) + 1).padStart(2, '0');
</script>

{#if intro || books.length || so_editing}
	<section
		class={[
			'shelf', 'so-section', 'shelf--tone-' + variant_tone, 'shelf--layout-' + variant_layout,
			'shelf--ink-' + variant_ink, 'shelf--columns-' + columns, showCovers && books.length > 0 && 'shelf--illustrated',
			books.length === 1 && 'shelf--single', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
		style:--shelf-rule={ruleColor}
	>
		<div class={['shelf__inner', so_o?.container]}>
			{#if intro}
				<div class={['shelf__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['shelf__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shelf__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shelf__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if choosing}
				<div role="tablist" class={['shelf__chooser', 'so-tablist', so_o?.chooser]} aria-label={tabsLabel?.trim() || heading?.trim() || 'Books'}>
					{#each books as book (book.id)}
						<button
							type="button" role="tab" class="shelf__tab"
							id={tabId(book)} aria-controls={panelId(book)} aria-selected={current === book.id}
							aria-label={book.title} tabindex={current === book.id ? 0 : -1}
							onclick={() => (chosen = book.id)} onkeydown={tabKey}
						>
							{#if showCovers && has(book.cover)}
								<SoImage image={thumbnail(book.cover)} sizes="64px" class="shelf__thumbnail" aria-hidden="true" />
							{:else}
								<span aria-hidden="true">{number(book)}</span>
							{/if}
						</button>
					{/each}
				</div>
			{/if}
			{#if books.length}
				<div class={['shelf__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if has(item?.title)}
							{@const titleId = panelId(item) + '-title'}
							{@const hint = has(item.linkLabel) && has(item.link)}
							{@const labelId = panelId(item) + '-label'}
							<div
								class={['shelf__volume', choosing && current !== item.id && 'so-state-off']}
								{...(choosing ? { id: panelId(item), role: 'tabpanel', 'aria-labelledby': tabId(item), tabindex: 0 } : {})}
							>
								<SoLink
									card="div"
									link={item.link}
									aria-labelledby={has(item.link) ? (hint ? labelId + ' ' + titleId : titleId) : undefined}
									class={['shelf__item', so_o?.item, so_oi?.[item.id]?.item]}
								>
									{#if showCovers}
										<div class={['shelf__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
											{#if has(item.cover)}
												<SoImage
													image={item.cover}
													class={['shelf__cover', so_o?.cover, so_oi?.[item.id]?.cover]}
													eager={so_eager && current === item.id}
													sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 45vw, 90vw"
												/>
											{:else}
												<!-- This typographic jacket repeats only words printed in the caption. -->
												<div class="shelf__proof" aria-hidden="true">
													{#if has(item.kind) && item.kind.length <= 30}
														<span class="shelf__imprint">{item.kind}</span>
													{/if}
													{#if item.title.length <= 42}
														<span class="shelf__lettering">{item.title}</span>
													{/if}
													<span class="shelf__folio">{number(item)}</span>
													{#if showAuthors && has(item.author) && item.author.length <= 32}
														<span class="shelf__signature">{item.author}</span>
													{/if}
												</div>
											{/if}
										</div>
									{/if}
									<div class={['shelf__copy', so_o?.copy, so_oi?.[item.id]?.copy]}>
										{#if showNumbers || has(item.kind)}
											<p class="shelf__line">
												{#if showNumbers}<span class="shelf__number" aria-hidden="true">{number(item)}</span>{/if}
												{#if has(item.kind)}
													<span data-so-text={so_text?.('items.kind', item.id)} class={['shelf__kind', so_o?.kind, so_oi?.[item.id]?.kind]}>{item.kind}</span>
												{/if}
											</p>
										{/if}
										<svelte:element this={level} id={titleId} data-so-text={so_text?.('items.title', item.id)} class={['shelf__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
										{#if showAuthors && has(item.author)}
											<p data-so-text={so_text?.('items.author', item.id)} class={['shelf__author', so_o?.author, so_oi?.[item.id]?.author]}>{item.author}</p>
										{/if}
										{#if showSummaries && has(item.summary)}
											<p data-so-text={so_text?.('items.summary', item.id)} class={['shelf__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>{item.summary}</p>
										{/if}
										{#if showEditions && has(item.edition)}
											<p data-so-text={so_text?.('items.edition', item.id)} class={['shelf__edition', so_o?.edition, so_oi?.[item.id]?.edition]}>{item.edition}</p>
										{/if}
										{#if has(item.link)}
											<span class="shelf__link">
												{#if hint}
													<span id={labelId} data-so-text={so_text?.('items.linkLabel', item.id)} class={['shelf__link-label', so_o?.linkLabel, so_oi?.[item.id]?.linkLabel]}>{item.linkLabel}</span>
												{/if}
												<span class="shelf__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>
											</span>
										{/if}
									</div>
								</SoLink>
							</div>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.shelf {
		container: shelf / inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		--shelf-ink: var(--so-color-brand);
		--shelf-quiet: var(--so-color-muted);
		--shelf-line: var(--shelf-rule, var(--so-color-brand));
		--shelf-ground: var(--so-color-cover, var(--so-color-brand));
		--shelf-letter: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.shelf:where(.shelf--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.shelf:where(.shelf--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--shelf-quiet: var(--so-color-on-inverse);
		--shelf-ink: var(--so-color-accent);
		--shelf-line: currentColor;
	}
	.shelf:where(.shelf--ink-second) {
		--shelf-ground: var(--so-color-cover-2, var(--so-color-inverse));
		--shelf-letter: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.shelf:where(.shelf--ink-third) {
		--shelf-ground: var(--so-color-cover-3, var(--so-color-surface-alt));
		--shelf-letter: var(--so-color-on-cover-3, var(--so-color-text));
	}
	.shelf__inner {
		--shelf-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-lg);
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.shelf__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		border-block-start: 2px solid var(--shelf-line);
		padding-block-start: var(--so-space-sm);
	}
	.shelf__eyebrow,
	.shelf__line,
	.shelf__link {
		color: var(--shelf-ink);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shelf__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.shelf__lead {
		max-inline-size: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.shelf__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.shelf__volume {
		min-inline-size: 0;
	}
	:where(.shelf__volume) :global(.shelf__item) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md) var(--so-grid-gutter);
		min-block-size: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	.shelf__frame {
		display: grid;
		container: shelf-plate / size;
		grid-template-rows: minmax(0, 1fr);
		grid-template-columns: minmax(0, 1fr);
		place-items: center;
		max-inline-size: 25rem;
		aspect-ratio: 4 / 5;
		min-block-size: 0;
		inline-size: 100%;
		padding: var(--so-space-md);
		background-color: var(--shelf-ground);
		color: var(--shelf-letter);
	}
	:where(.shelf__frame) :global(.shelf__cover) {
		display: block;
		inline-size: 100%;
		max-inline-size: 22rem;
		block-size: 100%;
		min-block-size: 0;
		object-fit: contain;
		aspect-ratio: 2 / 3;
	}
	/* A title page in the absence of a printed cover. Keep the whole caption below. */
	.shelf__proof {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr) auto minmax(0, 1fr);
		place-items: center;
		inline-size: min(100%, 66cqb, 22rem);
		aspect-ratio: 2 / 3;
		padding: var(--so-space-md);
		text-align: center;
		text-wrap: balance;
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-body-family);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.shelf__imprint,
	.shelf__signature {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shelf__imprint {
		grid-row: 1;
		color: var(--so-color-brand);
	}
	.shelf__signature {
		grid-row: 3;
	}
	.shelf__lettering,
	.shelf__folio {
		grid-row: 2;
		grid-column: 1;
		padding-block: var(--so-space-sm);
		border-block: 1px solid currentColor;
		font-size: var(--so-text-h2-size);
	}
	.shelf__folio {
		font-size: var(--so-text-h1-size);
		font-variant-numeric: tabular-nums;
	}
	:where(.shelf__lettering) + .shelf__folio {
		display: none;
	}
	@container shelf-plate (max-width: 19rem) or (max-height: 27rem) {
		.shelf__lettering {
			font-size: var(--so-text-h3-size);
		}
	}
	@container shelf-plate (max-width: 14rem) or (max-height: 20rem) {
		.shelf__signature,
		.shelf__imprint,
		.shelf__lettering {
			display: none;
		}
		:where(.shelf__lettering) + .shelf__folio {
			display: block;
		}
	}
	.shelf__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.shelf__line,
	.shelf__link {
		display: flex;
		align-items: baseline;
		column-gap: var(--so-space-sm);
	}
	.shelf__number {
		flex: none;
		font-variant-numeric: tabular-nums;
	}
	.shelf__number:where(:not(:last-child)) {
		padding-inline-end: var(--so-space-sm);
		border-inline-end: 1px solid;
	}
	.shelf__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.shelf__summary {
		max-inline-size: 45ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.shelf__author,
	.shelf__edition {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.shelf__edition {
		color: var(--shelf-quiet);
		font-variant-numeric: tabular-nums;
	}
	.shelf__arrow {
		display: inline-flex;
		align-self: center;
	}
	.shelf__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	:where(.shelf__volume:has(:global(a:focus-visible))) .shelf__title {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.shelf__volume:has(:global(a:hover))) .shelf__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The shelf uses a smaller number of columns when there are fewer titles. */
	:where(.shelf--layout-shelf.shelf--single) .shelf__volume {
		max-inline-size: 25rem;
	}
	@container shelf (min-width: 34rem) {
		:where(.shelf--layout-shelf:not(.shelf--single)) .shelf__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container shelf (min-width: 48rem) {
		:where(.shelf--layout-shelf:not(.shelf--columns-2)) .shelf__list:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container shelf (min-width: 64rem) {
		:where(.shelf--layout-shelf.shelf--columns-4) .shelf__list:where(:has(> :nth-child(4))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}


	/* Catalogue rows also carry every book on the counter in print and without scripts. */
	:where(.shelf--layout-catalogue) .shelf__list,
	:where(.shelf--layout-counter) .shelf__list {
		row-gap: var(--so-space-lg);
	}
	:where(.shelf--layout-catalogue, .shelf--layout-counter) .shelf__volume {
		border-block-start: var(--so-border-default);
		padding-block-start: var(--so-space-md);
	}
	:where(.shelf--layout-catalogue, .shelf--layout-counter) .shelf__copy {
		border: 0;
		padding: 0;
	}
	:where(.shelf--layout-catalogue) .shelf__frame {
		padding: 0;
		background: transparent;
		aspect-ratio: 2 / 3;
		max-inline-size: 10rem;
	}
	:where(.shelf--layout-catalogue .shelf__frame) :global(.shelf__cover) {
		block-size: auto;
	}
	:where(.shelf--layout-catalogue) .shelf__proof {
		inline-size: 100%;
		padding: var(--so-space-xs);
		background-color: var(--shelf-ground);
		color: var(--shelf-letter);
		font-size: var(--so-text-small-size);
	}
	:where(.shelf--layout-catalogue) .shelf__folio {
		font-size: var(--so-text-h3-size);
	}
	:where(.shelf--layout-catalogue.shelf--illustrated) :global(.shelf__item) {
		grid-template-columns: minmax(0, min(25%, 10rem)) minmax(0, 1fr);
	}
	@container shelf (min-width: 40rem) {
		:where(.shelf--layout-counter.shelf--illustrated) :global(.shelf__item) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:where(.shelf--layout-catalogue) .shelf__title {
			font-size: var(--so-text-h2-size);
		}
	}
	@container shelf (max-width: 34rem) {
		:where(.shelf--layout-catalogue) .shelf__folio {
		font-size: var(--so-text-h3-size);
	}
	:where(.shelf--layout-catalogue.shelf--illustrated) :global(.shelf__item) {
			column-gap: var(--so-space-sm);
		}
	}

	/* Small jackets pick the book on the counter. A double rule marks the selection. */
	.shelf__chooser {
		display: flex;
		align-items: stretch;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	.shelf__tab {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		place-items: center;
		inline-size: 3.5rem;
		min-block-size: 2.75rem;
		border: 0;
		border-block-end: 4px solid transparent;
		padding: 0;
		padding-block-end: var(--so-space-xs);
		background: transparent;
		color: inherit;
		cursor: pointer;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		font-variant-numeric: tabular-nums;
	}
	:where(.shelf__tab) :global(.shelf__thumbnail) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 2 / 3;
		object-fit: contain;
	}
	.shelf__tab:where([aria-selected='true']) {
		border-block-end: 4px double var(--shelf-ink);
	}
	@media (hover: hover) {
		.shelf__tab:where(:hover:not([aria-selected='true'])) {
			border-block-end-color: currentColor;
		}
	}
	.shelf__tab:where(:focus-visible),
	.shelf__volume:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-xs);
	}
	:where(.shelf--layout-counter) .shelf__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.shelf--layout-counter) .shelf__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/* At full width the chosen jacket stands beside the opening and the note. The
	   section's height is still made by the type, including longer titles and translations. */
	@media screen {
		@container shelf (min-width: 52rem) {
			:where(:global(.so-js) .shelf--layout-counter.shelf--illustrated) .shelf__inner {
				--shelf-width: calc((100% - var(--so-grid-gutter)) * var(--shelf-share) / 12);
				position: relative;
				grid-template-columns: minmax(0, 1fr) var(--shelf-width);
				column-gap: var(--so-grid-gutter);
				min-block-size: clamp(28rem, 50cqi, 38rem);
				align-content: center;
			}
			:where(:global(.so-js) .shelf--layout-counter.shelf--illustrated) .shelf__intro,
			:where(:global(.so-js) .shelf--layout-counter.shelf--illustrated) .shelf__chooser,
			:where(:global(.so-js) .shelf--layout-counter.shelf--illustrated) .shelf__list {
				grid-column: 1;
			}
			:where(:global(.so-js) .shelf--layout-counter.shelf--illustrated) :global(.shelf__item) {
				grid-template-columns: minmax(0, 1fr);
			}
			:where(:global(.so-js) .shelf--layout-counter.shelf--illustrated) .shelf__frame {
				position: absolute;
				inset-block: 0;
				inset-inline-end: 0;
				inline-size: var(--shelf-width);
				max-inline-size: none;
				aspect-ratio: auto;
				padding: var(--so-space-xl);
				grid-template-rows: minmax(0, 1fr);
			}
		}
	}
	@media print {
		.shelf__volume {
			break-inside: avoid;
		}
		.shelf__frame {
			max-inline-size: 10rem;
		}
	}
</style>
