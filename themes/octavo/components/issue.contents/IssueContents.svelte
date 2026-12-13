<script>
	/**
	 * An issue of a magazine, as the editor ordered it. The plate faces its contents. A print
	 * reference can stand at the head of each story, even if it has no page on the website.
	 * An optional note or a small block fills the space under the plate.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow,
		date,
		heading,
		headingLevel = 'h2',
		lead,
		image,
		showWholeImage = true,
		items,
		showCredits = true,
		showSummaries = true,
		folioLabel = 'Page',
		ruleColor,
		pinCover = false,
		variant_layout = 'spread',
		variant_marker = 'pages',
		variant_tone = 'default',
		variant_ink = 'second',
		slot_note = undefined,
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
	const hasWords = $derived(has(eyebrow) || has(date) || has(heading) || has(lead));
	const intro = $derived(hasWords || has(image));
	const side = $derived(intro || !!slot_note);
	const stories = $derived(Array.isArray(items) ? items.filter((item) => has(item?.title)) : []);
	const entryLevel = $derived(`h${Math.min(6, Number(headingLevel.slice(1)) + (has(heading) ? 1 : 0))}`);
	const numbered = $derived(variant_marker === 'numbers');
	const folios = $derived(variant_marker === 'pages' && stories.some((item) => has(item.folio)));
	const ranges = $derived(folios && stories.some((item) => item.folio?.length > 3));
	const paired = $derived(side && stories.length > 0 && variant_layout !== 'columns');
</script>

{#if side || stories.length || so_editing}
	<section
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
		class={[
			'contents', 'so-section', `contents--tone-${variant_tone}`, `contents--layout-${variant_layout}`,
			`contents--marker-${variant_marker}`, `contents--ink-${variant_ink}`, paired && 'contents--paired',
			paired && pinCover && !slot_note && 'contents--pinned', showWholeImage && 'contents--whole',
			(heading?.length ?? 0) > 48 && 'contents--long', ranges && 'contents--ranges',
			so_o?.root, className
		]}
		style:--contents-rule={ruleColor}
	>
		<div class={['contents__inner', so_o?.container]}>
			{#if side}
				<div class={['contents__side', so_o?.side]}>
					{#if intro}
						<header class={['contents__intro', so_o?.intro]}>
							{#if hasWords}
								<div class="contents__opening">
									{#if has(eyebrow) || has(date)}
										<div class="contents__issue">
											{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contents__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
											{#if has(date)}<p data-so-text={so_text?.('date')} class={['contents__date', so_o?.date]}>{date}</p>{/if}
										</div>
									{/if}
									{#if has(heading)}
										<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contents__heading', so_o?.heading]}>{heading}</svelte:element>
									{/if}
									{#if has(lead)}
										<p data-so-text={so_text?.('lead')} class={['contents__lead', so_o?.lead]}>{lead}</p>
									{/if}
								</div>
							{/if}
							{#if has(image)}
								<SoImage {image} eager={so_eager} sizes="(min-width: 56rem) 42vw, 100vw" class={['contents__image', so_o?.image]} />
							{/if}
						</header>
					{/if}
					{#if slot_note}
						<div class={['contents__note', so_o?.note]}>
							{@render slot_note()}
						</div>
					{/if}
				</div>
			{/if}
			{#if stories.length}
				<ol class={['contents__list', so_o?.list]} role="list">
					{#each items as item, index (item.id)}
						{#if has(item?.title)}
							{@const titleId = uid + '-story-' + index}
							{@const pageId = folios && has(item.folio) ? uid + '-page-' + index : undefined}
							<li class="contents__entry">
								<SoLink
									card="div"
									link={item.link}
									aria-labelledby={has(item.link) ? titleId : undefined}
									aria-describedby={has(item.link) ? pageId : undefined}
									class={['contents__item', so_o?.item, so_oi?.[item.id]?.item]}
								>
									{#if numbered || folios}
										<span id={pageId} class={['contents__folio', so_o?.folio, so_oi?.[item.id]?.folio]}>
											{#if numbered}
												<span aria-hidden="true">{String(stories.indexOf(item) + 1).padStart(2, '0')}</span>
											{:else if has(item.folio)}
												{#if has(folioLabel)}<span class="so-visually-hidden">{folioLabel} </span>{/if}
												<bdi data-so-text={so_text?.('items.folio', item.id)}>{item.folio}</bdi>
											{/if}
										</span>
									{/if}
									<div class="contents__copy">
										{#if has(item.department)}
											<p data-so-text={so_text?.('items.department', item.id)} class={['contents__department', so_o?.department, so_oi?.[item.id]?.department]}>{item.department}</p>
										{/if}
										<svelte:element this={entryLevel} id={titleId} data-so-text={so_text?.('items.title', item.id)} class={['contents__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
										{#if showCredits && has(item.credit)}
											<p data-so-text={so_text?.('items.credit', item.id)} class={['contents__credit', so_o?.credit, so_oi?.[item.id]?.credit]}>{item.credit}</p>
										{/if}
										{#if showSummaries && has(item.summary)}
											<p data-so-text={so_text?.('items.summary', item.id)} class={['contents__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>{item.summary}</p>
										{/if}
									</div>
									{#if has(item.link)}
										<span class="contents__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>
									{/if}
								</SoLink>
							</li>
						{/if}
					{/each}
				</ol>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.contents {
		container: contents / inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		--contents-ink: var(--so-color-brand);
		--contents-quiet: var(--so-color-muted);
	}
	.contents:where(.contents--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.contents:where(.contents--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--contents-ink: var(--so-color-accent);
		--contents-quiet: var(--so-color-on-inverse);
	}
	.contents__inner {
		--contents-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.contents__side,
	.contents__note {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
	}
	.contents__side {
		container: contents-side / inline-size;
	}
	.contents__intro {
		display: grid;
		align-content: start;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.contents__opening {
		display: grid;
		align-content: start;
		grid-template-columns: minmax(0, 1fr);
		row-gap: inherit;
	}
	.contents__issue {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid currentColor;
	}
	.contents__eyebrow,
	.contents__department {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.contents__date,
	.contents__credit {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.contents__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
	}
	.contents__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-inline-size: 36em;
	}
	:where(.contents__intro) :global(.contents__image) {
		display: block;
		aspect-ratio: 4 / 3;
		inline-size: 100%;
		max-block-size: 28rem;
		object-fit: cover;
	}
	:where(.contents--whole .contents__intro) :global(.contents__image) {
		aspect-ratio: auto;
		object-fit: contain;
	}

	/* A spread is a cover of its own, on one of the three printing inks. */
	:where(.contents--layout-spread) .contents__intro {
		border-block-start: 0;
		padding: clamp(var(--so-space-md), 2.5cqi, var(--so-space-xl));
	}
	:where(.contents--layout-spread.contents--ink-first) .contents__intro {
		background-color: var(--so-color-cover, var(--so-color-brand));
		color: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	:where(.contents--layout-spread.contents--ink-second) .contents__intro {
		background-color: var(--so-color-cover-2, var(--so-color-inverse));
		color: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	:where(.contents--layout-spread.contents--ink-third) .contents__intro {
		background-color: var(--so-color-cover-3, var(--so-color-accent));
		color: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	:where(.contents--layout-spread, .contents--layout-columns) .contents__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}

	@container contents-side (max-width: 26rem) {
		:where(.contents--layout-spread) .contents__heading {
			font-size: clamp(var(--so-text-h2-size), 13cqi, var(--so-text-h1-size));
		}
		:where(.contents--long) .contents__heading {
			font-size: clamp(var(--so-text-h3-size), 9cqi, var(--so-text-h2-size));
			line-height: var(--so-text-h2-line-height);
		}
	}

	/* One heavy rule in the editor’s ink. The type beneath always uses the page’s ink. */
	.contents__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		margin: 0;
		padding: 0;
		border-block-start: 4px solid var(--contents-rule, var(--so-color-brand));
		list-style: none;
	}
	.contents__entry {
		display: flex;
		border-block-end: 1px solid color-mix(in srgb, currentColor 30%, transparent);
	}
	:where(.contents__entry) :global(.contents__item) {
		container: entry / inline-size;
		display: flex;
		align-items: flex-start;
		column-gap: var(--so-space-md);
		inline-size: 100%;
		min-block-size: 44px;
		padding-block: var(--so-space-md);
	}
	.contents__folio {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		flex: 0 0 min(3.3ch, 22%);
		color: var(--contents-ink);
		font-variant-numeric: tabular-nums;
	}
	:where(.contents--ranges) .contents__folio {
		flex-basis: min(6.8ch, 26%);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.contents__copy {
		min-inline-size: 0;
		flex: 1;
	}
	.contents__department {
		color: var(--contents-ink);
	}
	.contents__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
		text-wrap: pretty;
	}
	.contents__credit {
		color: var(--contents-quiet);
	}
	.contents__summary {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		margin-block-start: var(--so-space-xs);
		max-inline-size: var(--so-container-reading);
	}
	.contents__arrow {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		display: flex;
		flex: none;
		padding-block-start: var(--so-space-xs);
		color: var(--contents-ink);
	}
	.contents__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	@media (hover: hover) {
		:where(.contents__entry :global(a:hover)) .contents__title {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.16em;
		}
	}
	:where(.contents__entry :global(a:focus-visible)) .contents__title {
		text-decoration: underline;
		text-underline-offset: 0.16em;
	}
	@container entry (min-width: 32rem) {
		.contents__title {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform);
		}
	}
	@container contents (min-width: 44rem) {
		:where(.contents--layout-columns) .contents__list {
			grid-template-columns: repeat(auto-fit, minmax(max(20rem, 45%), 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.contents--layout-columns) .contents__intro:where(:has(.contents__opening + :global(.contents__image))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 32%);
			align-items: start;
			column-gap: var(--so-space-xl);
		}
		:where(.contents--layout-columns .contents__opening) + :global(.contents__image) {
			max-block-size: 15rem;
			object-position: right top;
		}
		:where(.contents--layout-columns:dir(rtl) .contents__opening) + :global(.contents__image) {
			object-position: left top;
		}
	}
	@container contents (min-width: 54rem) {
		:where(.contents--paired) .contents__inner {
			--contents-columns: max(2, var(--so-grid-columns));
			--contents-span: round(clamp(1, var(--contents-columns) * var(--contents-share) / 12, var(--contents-columns) - 1), 1);
			grid-template-columns: repeat(var(--contents-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.contents--paired) .contents__side {
			grid-column: 1 / span var(--contents-span);
		}
		:where(.contents--paired) .contents__list {
			grid-column: calc(1 + var(--contents-span)) / -1;
		}
		@media (min-height: 42rem) {
			:where(.contents--pinned) .contents__side {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}
</style>
