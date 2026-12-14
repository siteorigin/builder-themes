<script>
	/**
	 * Pages are paragraph breaks chosen by the author. A reader may take them one at
	 * a time or as a continuous passage. In the editor, in print and without scripts
	 * all the words are present, in order, with the folios of the printed book.
	 */
	import { onMount, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow,
		heading,
		headingLevel = 'h2',
		lead,
		pages,
		actionLabel,
		actionLink,
		runningHead,
		showFolios = true,
		firstPage = 1,
		indent = true,
		showBookmark = false,
		bookmarkColor,
		pageLabel = 'Page',
		previousLabel = 'Previous',
		nextLabel = 'Next',
		allLabel = 'All pages',
		variant_layout = 'rail',
		variant_flow = 'pages',
		variant_tone = 'muted',
		so_editing,
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const leaves = $derived(Array.isArray(pages) ? pages.filter((page) => has(page?.body)) : []);
	const first = $derived(Math.max(1, Math.trunc(firstPage) || 1));
	const label = $derived(has(pageLabel) ? pageLabel : 'Page');
	const longLabel = $derived(label.length > 12);
	const longControls = $derived(previousLabel?.length > 12 || nextLabel?.length > 12);
	const chapterLevel = $derived(`h${Math.min(6, Number(headingLevel.slice(1)) + (has(heading) ? 1 : 0))}`);

	let live = $state(false);
	let choice = $state(0);
	let paper = $state();
	onMount(() => {
		live = true;
	});

	const paged = $derived(live && !so_editing && leaves.length > 1 && variant_flow === 'pages');
	const selected = $derived(paged ? Math.min(choice, leaves.length - 1) : -1);
	const together = $derived(selected === -1);

	async function turn(to) {
		if (to < 0 || to >= leaves.length) return;
		choice = to;
		await tick();
		// After turning from the foot, read the new page from the top. The page
		// picker itself keeps focus through a keyboard selection.
		paper?.focus({ preventScroll: true });
		paper?.scrollIntoView({ block: 'start' });
	}
</script>

{#snippet title()}
	{#if has(runningHead)}
		<span class={['excerpt__title', so_o?.runningHead]} data-so-text={so_text?.('runningHead')}>{runningHead}</span>
	{/if}
{/snippet}

{#if intro || leaves.length || so_editing}
	<section
		class={[
			'excerpt', 'so-section', `excerpt--layout-${variant_layout}`, `excerpt--tone-${variant_tone}`,
			intro && leaves.length && 'excerpt--paired', indent && 'excerpt--indent', showBookmark && 'excerpt--marked',
			so_o?.root, className
		]}
		style:--excerpt-bookmark={bookmarkColor}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['excerpt__inner', so_o?.container]}>
			{#if intro}
				<header class={['excerpt__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['excerpt__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['excerpt__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['excerpt__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if action}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['excerpt__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</header>
			{/if}
			{#if leaves.length}
				<div
					class={['excerpt__paper', 'so-surface', so_o?.paper]}
					bind:this={paper} tabindex="-1"
					role={paged ? 'group' : undefined}
					aria-label={paged ? together ? has(allLabel) ? allLabel : 'All pages' : label + ' ' + (first + selected) : undefined}
				>
					{#if paged}
						<div class="excerpt__running excerpt__picker">
							{@render title()}
							{#if longLabel && !together}
								<span class="excerpt__page-label" aria-hidden="true">{label}</span>
							{/if}
							<select
								class={['excerpt__select', so_o?.folio]} aria-label={label}
								value={selected} onchange={(event) => (choice = Number(event.currentTarget.value))}
							>
								{#each leaves as leaf, index (leaf.id)}
									<option value={index}>{longLabel ? first + index : label + ' ' + (first + index)}</option>
								{/each}
								<option value={-1}>{has(allLabel) ? allLabel : 'All pages'}</option>
							</select>
						</div>
					{/if}
					{#each pages as page (page.id)}
						{#if has(page?.body)}
							{@const index = leaves.indexOf(page)}
							<div class={[
								'excerpt__page', !together && index !== selected && 'excerpt__page--closed',
								together && index > 0 && 'excerpt__page--next', so_o?.page, so_oi?.[page.id]?.page
							]}>
								{#if has(runningHead) || showFolios}
									<div class={['excerpt__running', paged && (!together || !index) && 'excerpt__running--print']}>
										{@render title()}
										{#if showFolios}<span class={['excerpt__folio', so_o?.folio]}>{label} {first + index}</span>{/if}
									</div>
								{/if}
								{#if has(page.chapter)}
									<svelte:element this={chapterLevel} data-so-text={so_text?.('pages.chapter', page.id)} class={['excerpt__chapter', so_o?.chapter, so_oi?.[page.id]?.chapter]}>{page.chapter}</svelte:element>
								{/if}
								<div class={['excerpt__body', so_o?.body, so_oi?.[page.id]?.body]}>
									<SoRichText data-so-text={so_text?.('pages.body', page.id)} value={page.body} />
								</div>
								{#if has(page.note)}
									<p data-so-text={so_text?.('pages.note', page.id)} class={['excerpt__note', so_o?.note, so_oi?.[page.id]?.note]}>{page.note}</p>
								{/if}
							</div>
						{/if}
					{/each}
					{#if !together}
						<div class={['excerpt__controls', longControls && 'excerpt__controls--long', so_o?.controls]}>
							<button class="excerpt__turn" type="button" disabled={selected === 0} onclick={() => turn(selected - 1)}>
								<span class="excerpt__arrow" aria-hidden="true">←</span>
								<span class="excerpt__label">{has(previousLabel) ? previousLabel : 'Previous'}</span>
							</button>
							<span class="excerpt__count" dir="ltr">{selected + 1} / {leaves.length}</span>
							<button class="excerpt__turn" type="button" disabled={selected === leaves.length - 1} onclick={() => turn(selected + 1)}>
								<span class="excerpt__label">{has(nextLabel) ? nextLabel : 'Next'}</span>
								<span class="excerpt__arrow" aria-hidden="true">→</span>
							</button>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.excerpt {
		container: excerpt / inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--excerpt-ink: var(--so-color-brand);
		overflow-wrap: anywhere;
	}
	.excerpt:where(.excerpt--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.excerpt:where(.excerpt--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--excerpt-ink: var(--so-color-accent);
	}
	.excerpt:where(.excerpt--tone-cover) {
		--excerpt-field: var(--so-color-cover, var(--so-color-brand));
		--excerpt-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
		--excerpt-ink: currentColor;
	}
	.excerpt:where(.excerpt--tone-cover-2) {
		--excerpt-field: var(--so-color-cover-2, var(--so-color-inverse));
		--excerpt-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
		--excerpt-ink: currentColor;
	}
	.excerpt:where(.excerpt--tone-cover-3) {
		--excerpt-field: var(--so-color-cover-3, var(--so-color-accent));
		--excerpt-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
		--excerpt-ink: currentColor;
	}
	.excerpt:where(.excerpt--tone-cover, .excerpt--tone-cover-2, .excerpt--tone-cover-3) {
		background-color: var(--excerpt-field);
		color: var(--excerpt-on-field);
		--so-surface-ink: var(--excerpt-on-field);
		--so-surface-ink-text: var(--excerpt-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--excerpt-on-field) 86%, var(--excerpt-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}

	.excerpt__inner {
		--excerpt-share: 4;
		display: grid;
		align-items: start;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-inline-size: var(--so-container-reading);
		margin-inline: auto;
	}
	.excerpt__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-sm);
	}
	.excerpt__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--excerpt-ink);
	}
	.excerpt__heading {
		font-family: var(--so-font-body);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-book-weight, 500);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.excerpt__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-inline-size: 32em;
	}
	:where(.excerpt__intro) :global(.excerpt__action) {
		justify-self: start;
		max-inline-size: 100%;
		min-block-size: 44px;
		margin-block-start: var(--so-space-sm);
	}

	/* The bookmark belongs to the top edge. Reserve its own strip, even when a
	   very long running head or the page chooser takes a whole line. */
	.excerpt__paper {
		--excerpt-measure: 62;
		container: paper / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		position: relative;
		inline-size: 100%;
		justify-self: center;
		padding: var(--so-space-lg) var(--so-space-md);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		scroll-margin-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
	}
	:where(.excerpt--tone-default) .excerpt__paper {
		border: 1px solid var(--so-color-border);
	}
	:where(.excerpt--marked) .excerpt__paper::before {
		content: '';
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: var(--so-space-lg);
		inline-size: var(--so-space-md);
		block-size: var(--so-space-lg);
		background-color: var(--excerpt-bookmark, var(--so-color-brand));
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%);
	}
	:where(.excerpt--marked) .excerpt__paper {
		padding-block-start: var(--so-space-xl);
	}
	.excerpt__running {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		border-block-end: 1px solid currentColor;
		padding-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.excerpt__title {
		flex: 1 1 8em;
		min-inline-size: 0;
	}
	.excerpt__page-label {
		flex: 1 0 50%;
	}
	.excerpt__folio,
	.excerpt__select {
		margin-inline-start: auto;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		font-variant-numeric: tabular-nums;
	}
	.excerpt__select {
		min-inline-size: min(100%, 4em);
		max-inline-size: 100%;
		min-block-size: 44px;
		padding-inline: var(--so-space-xs);
		border: 1px solid currentColor;
		border-radius: 0;
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		cursor: pointer;
	}
	.excerpt__page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
	}
	.excerpt__page:where(.excerpt__page--next) {
		border-block-start: 1px solid var(--so-color-border);
	}
	.excerpt__chapter {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
		text-align: center;
		text-wrap: balance;
		padding-block-start: var(--so-space-xs);
	}
	.excerpt__note,
	.excerpt__body {
		inline-size: 100%;
		max-inline-size: calc(var(--excerpt-measure) * 1ch);
		margin-inline: auto;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	:where(.excerpt--indent) .excerpt__body :global(:where(.so-rich > p + p)) {
		margin-block-start: 0;
		text-indent: 1.6em;
	}
	.excerpt__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.excerpt__note::before {
		content: '';
		display: block;
		inline-size: 4em;
		border-block-start: 1px solid currentColor;
		margin-block-end: var(--so-space-sm);
	}

	.excerpt__controls {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-xs);
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.excerpt__turn {
		display: inline-flex;
		justify-self: start;
		min-inline-size: min(100%, 44px);
		align-items: center;
		gap: var(--so-space-xs);
		background: none;
		border: 0;
		color: var(--so-color-brand);
		font: inherit;
		font-weight: var(--so-text-eyebrow-weight);
		text-align: start;
		min-block-size: 44px;
		max-inline-size: 100%;
		padding: 0;
		cursor: pointer;
	}
	.excerpt__turn:where(:last-child) {
		justify-self: end;
		justify-content: end;
		text-align: end;
	}
	.excerpt__turn:where(:disabled) {
		color: var(--so-color-muted);
		font-weight: var(--so-text-small-weight);
		cursor: default;
	}
	.excerpt__count {
		font-variant-numeric: tabular-nums;
	}
	.excerpt__arrow {
		font-size: var(--so-text-body-size);
	}
	.excerpt__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	@container paper (max-width: 30rem) {
		.excerpt__controls:where(.excerpt__controls--long) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.excerpt__controls--long) .excerpt__count {
			justify-self: center;
		}
	}
	/* Under the words alone, never the arrow beside them. */
	@media (hover: hover) {
		:where(.excerpt__turn:enabled:hover) .excerpt__label {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@container excerpt (min-width: 36rem) {
		.excerpt__paper {
			padding: var(--so-space-xl);
		}
		:where(.excerpt--marked) .excerpt__paper::before {
			inset-inline-start: var(--so-space-xl);
			block-size: var(--so-space-xl);
		}
		.excerpt__page {
			padding-block: var(--so-space-xl);
		}
	}
	@container excerpt (min-width: 56rem) {
		:where(.excerpt--layout-rail.excerpt--paired) .excerpt__inner {
			--excerpt-cols: max(2, var(--so-grid-columns));
			--excerpt-span: round(clamp(1, var(--excerpt-cols) * var(--excerpt-share) / 12, var(--excerpt-cols) - 1), 1);
			grid-template-columns: repeat(var(--excerpt-cols), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			max-inline-size: var(--so-container-content);
		}
		:where(.excerpt--layout-rail.excerpt--paired) .excerpt__intro {
			grid-column: 1 / span var(--excerpt-span);
		}
		:where(.excerpt--layout-rail.excerpt--paired) .excerpt__paper {
			grid-column: calc(var(--excerpt-span) + 1) / -1;
			justify-self: end;
		}
	}
	@media screen {
		.excerpt__page--closed,
		.excerpt__running--print {
			display: none;
		}
	}
	@media print {
		.excerpt__controls,
		.excerpt__picker,
		.excerpt__paper::before {
			display: none;
		}
		.excerpt__page,
		.excerpt__paper {
			display: block;
		}
		.excerpt__chapter,
		.excerpt__running {
			margin-block-end: var(--so-space-md);
			break-after: avoid;
		}
		.excerpt__note {
			margin-block-start: var(--so-space-sm);
		}
	}
</style>
