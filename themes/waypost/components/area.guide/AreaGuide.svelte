<script>
	/**
	 * Nearby places as a ruled list with owner-supplied distances. Each row is a kind label (Walk, Food, Beach), the
	 * place's name (a link when it has one), a line or two of text, and its distance at the end edge in tabular numerals,
	 * exactly as the owner wrote it. `rows` sets the heading in a rail beside one wide list; `columns` puts the list in
	 * two columns under the heading. A row without a distance simply has none. A linked place carries a small arrow after
	 * its name at rest, so on a touch screen it reads as a way on from its unlinked neighbours, and the whole row is its
	 * target, ringed as one when it has the keyboard's focus.
	 */
	import { onMount } from 'svelte';
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = '',
		heading = 'Around the village',
		headingLevel = 'h2',
		lead = 'A few places we send guests to, from a riverside walk to the village market.',
		items,
		note = 'Allow a little longer on the paths after rain. All times are approximate.',
		variant_layout = 'rows',
		variant_tone = 'default',
		showKinds = variant_layout !== 'across',
		filterByKind = false,
		stickyIntro = true,
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const places = $derived((items ?? []).filter((item) => has(item.name)));
	const hasMain = $derived(places.length > 0 || has(note));
	/**
	 * Each place's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. With
	 * no heading shown, the names take the heading's own level and head the section themselves, never above Heading 2.
	 */
	const placeHeading = $derived(`h${Math.min(Math.max(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 2), 6)}`);
	const paired = $derived(variant_layout === 'rows' && hasIntro && places.length > 0);
	const labelled = $derived(showKinds && places.some((place) => has(place.kind)));
	const position = (place) => Math.min(100, Math.max(0, Number(place.across) || 0)) / 100;

	// Keep the whole list in the document for print and restore a visitor's choice on Back.
	const text = visitorText();
	let ready = $state(false);
	let chosen = $state(null);
	onMount(() => { ready = true; });
	const categories = $derived(filterByKind ? filterCategories(places, 'kind') : []);
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((entry) => entry.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? places.length : places.filter((item) => filterKey(item.kind) === active).length);
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => { chosen = typeof saved.category === 'string' ? saved.category : null; }
		});
	}
</script>

{#if hasIntro || hasMain || so_editing}
	<section
		class={['guide', 'so-section', `guide--tone-${variant_tone}`, `guide--layout-${variant_layout}`, paired && 'guide--paired', stickyIntro && 'guide--sticky', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['guide__wrap', so_o?.wrap]}>
			<div class={['guide__inner', so_o?.container]}>
				{#if hasIntro}
					<div class={['guide__rail', paired && so_o?.headingRail]}>
						<div class={['guide__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['guide__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['guide__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['guide__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					</div>
				{/if}
				{#if hasMain}
					<div class={['guide__main', paired && so_o?.main]}>
						{#if places.length > 0}
							{#if filtering}
								<div class="guide__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
									<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
									{#each categories as category (category.key)}
										<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
									{/each}
									<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
								</div>
							{/if}
							<ul role="list" class={['guide__list', labelled && 'guide__list--labelled', shown === 1 && 'guide__list--single', so_o?.list, variant_layout === 'columns' && so_o?.columns, variant_layout === 'distances' && so_o?.distances]}>
								{#each items ?? [] as place (place.id)}
									{#if places.includes(place)}
										{@const way = variant_layout === 'across' ? position(place) : undefined}
										<li
											class={[
												'guide__item', way > 0 && 'guide__item--offset', so_o?.item, so_oi?.[place.id]?.item,
												active !== null && filterKey(place.kind) !== active && 'so-state-off'
											]}
											style:--guide-way={way}
										>
											{#if showKinds && has(place.kind)}<p data-so-text={so_text?.('items.kind', place.id)} class={['guide__kind', so_o?.kind, so_oi?.[place.id]?.kind]}>{place.kind}</p>{/if}
											<svelte:element this={placeHeading} class={['guide__name', so_o?.name, so_oi?.[place.id]?.name]}>
												{#if has(place.link)}
													<SoLink link={place.link} appearance="plain" class="guide__link"><span data-so-text={so_text?.('items.name', place.id)}>{place.name}</span><span class="guide__arrow">&#8288;<SoIcon name="arrow-right" class="guide__arrow-icon" /></span></SoLink>
												{:else}
													<span data-so-text={so_text?.('items.name', place.id)}>{place.name}</span>
												{/if}
											</svelte:element>
											{#if has(place.distance)}<p data-so-text={so_text?.('items.distance', place.id)} class={['guide__distance', so_o?.distance, so_oi?.[place.id]?.distance]}>{place.distance}</p>{/if}
											{#if has(place.text)}<div class="guide__text-cell"><p data-so-text={so_text?.('items.text', place.id)} class={['guide__text', so_o?.text, so_oi?.[place.id]?.text]}>{place.text}</p></div>{/if}
										</li>
									{/if}
								{/each}
							</ul>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['guide__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{:else if !hasIntro}
					<!-- In Edit only: a section with nothing in it yet keeps a place to click, so places can be added. -->
					<p class="guide__empty">Add a heading or places to show the guide.</p>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* In Edit only, a section with nothing in it yet: a quiet place to click. */
	.guide__empty {
		margin: 0;
		grid-column: 1 / -1;
		padding: var(--so-space-xl);
		border: 1px dashed var(--guide-rule);
		color: var(--guide-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	.guide {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--guide-rule: var(--so-color-border);
		--guide-muted: var(--so-color-muted);
		--guide-accent: var(--so-color-brand);
	}
	.guide:where(.guide--tone-muted) {
		background: var(--so-color-surface-alt);
		--guide-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.guide:where(.guide--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--guide-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--guide-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--guide-accent: var(--so-color-accent);
	}

	.guide__wrap {
		container: guide / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.guide__inner {
		--guide-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.guide__rail {
		min-inline-size: 0;
	}
	.guide__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.guide__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--guide-accent);
	}
	.guide__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.guide__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--guide-muted);
	}

	.guide__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.guide__list {
		--guide-distance-share: 7;
		--guide-extent: 56;
		container: places / inline-size;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--guide-rule);
	}

	/* A row on a phone: the kind and the distance on one line, then the name and the text. */
	.guide__item {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(55%);
		grid-template-areas: 'kind distance' 'name name' 'text text';
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--guide-rule);
	}
	.guide__kind,
	.guide__name,
	.guide__distance,
	.guide__text-cell {
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.guide__kind {
		grid-area: kind;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--guide-muted);
	}
	.guide__name {
		grid-area: name;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The name's link is a block at least 44 px tall and its overlay covers the row, so the whole row is the target. */
	:where(.guide__name) :global(.guide__link) {
		display: block;
		min-height: 44px;
		align-content: center;
	}
	:where(.guide__name) :global(.guide__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The keyboard's ring goes round the whole row the link covers, not the name alone. */
	:where(.guide__name) :global(.guide__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.guide__name) :global(.guide__link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
		border-radius: var(--so-radius-sm);
	}
	/* The arrow keeps to the name's last word, so a name that wraps never leaves it alone on a line. */
	.guide__arrow {
		white-space: nowrap;
		color: var(--guide-accent);
	}
	:where(.guide__arrow) :global(.guide__arrow-icon) {
		display: inline-block;
		width: 0.75em;
		height: 0.75em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: -0.05em;
	}
	:where(.guide__arrow:dir(rtl)) :global(.guide__arrow-icon) {
		transform: scaleX(-1);
	}
	.guide__distance {
		grid-area: distance;
		text-align: end;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--guide-accent);
	}
	.guide__text-cell {
		grid-area: text;
		min-inline-size: 0;
	}
	.guide__text {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--guide-muted);
	}
	.guide__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--guide-muted);
	}

	@media (hover: hover) {
		:where(.guide__item:hover) :global(.guide__link) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
			text-decoration-thickness: 1px;
		}
	}

	@container guide (min-width: 43rem) {
		/* Columns: two columns of rows, each ruled across the top. */
		:where(.guide--layout-columns) .guide__list:where(:not(.guide__list--single)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			border-block-start: 0;
		}
		/* Each column's rows are ruled across the top, so no rule bridges the gap between the columns. */
		:where(.guide--layout-columns .guide__list:not(.guide__list--single)) .guide__item {
			border-block-start: 1px solid var(--guide-rule);
			border-block-end: 0;
		}
	}
	@container places (min-width: 35rem) {
		/* Rows: the kind in a column of its own, the name and text beside it, the distance at the end edge. */
		:where(.guide--layout-rows .guide__list--labelled) .guide__item {
			grid-template-columns: 7rem minmax(0, 1fr) fit-content(30%);
			grid-template-areas: 'kind name distance' '. text .';
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
		:where(.guide--layout-rows .guide__list:not(.guide__list--labelled)) .guide__item {
			grid-template-areas: 'name distance' 'text .';
			align-items: baseline;
		}
	}
	@container guide (min-width: 58rem) {
		:where(.guide--paired) .guide__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--guide-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		/* A long list scrolls past its rail, so the heading stays in view beside it, under the header. */
		:where(.guide--paired.guide--sticky) .guide__rail {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}

	/* Distances: how far it is comes first, in the display face, and the place reads on from it like the rest of the
	   sentence. The words need no rules between them. */
	.guide__list:where(.guide--layout-distances *) {
		display: grid;
		row-gap: var(--so-space-xl);
		border-block-start: 0;
	}
	.guide__item:where(.guide--layout-distances *) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'distance' 'name' 'text' 'kind';
		row-gap: var(--so-space-xs);
		padding-block: 0;
		border-block-end: 0;
	}
	.guide__distance:where(.guide--layout-distances *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-align: start;
		text-wrap: balance;
	}
	@container places (min-width: 44rem) {
		.guide__item:where(.guide--layout-distances *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--guide-distance-share) / 12)) minmax(0, 1fr);
			grid-template-areas: 'distance name' 'distance text' 'distance kind';
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-2xl);
		}
		/* A place with no distance given reads from the start, its name where the distance would be. */
		.guide__item:where(.guide--layout-distances *):where(:not(:has(.guide__distance))) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--guide-distance-share) / 12)) minmax(0, 1fr);
			grid-template-areas: 'name text' 'name kind';
			grid-template-rows: auto 1fr;
			align-items: baseline;
		}
		.guide__name:where(.guide--layout-distances *) {
			padding-block-start: var(--so-space-xs);
		}
	}

	/*
	 * Across: the start of the line is the door, and each place stands as far along it as it is from there. The rule that
	 * leads to it is the way you go; it has no ends of its own, so nothing is claimed to scale.
	 */
	.guide__list:where(.guide--layout-across *) {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		border: 0;
	}
	.guide__heading:where(.guide--layout-across *) {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.25);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.guide__item:where(.guide--layout-across *) {
		--guide-run: calc(var(--guide-way, 0) * min(34%, var(--guide-extent) * 1%));
		grid-template-columns: var(--guide-run) minmax(0, 1fr);
		grid-template-areas: 'line distance' '. name' '. text' '. kind';
		column-gap: 0;
		padding: 0;
		border: 0;
	}
	/* The rule and distance share one row, with the line level with the first line of text.
	   When a place has no distance the rule leads instead to its name. */
	.guide__item:where(.guide--layout-across *):where(:not(:has(.guide__distance))) {
		grid-template-areas: 'line name' '. text' '. kind';
	}
	.guide__item:where(.guide--layout-across *)::before {
		content: '';
		grid-area: line;
		border-block-start: 2px solid var(--guide-accent);
		align-self: start;
		transform: translateY(calc(var(--so-text-body-size) * var(--so-text-body-line-height) / 2 - 1px));
	}
	.guide__distance:where(.guide--layout-across *) {
		text-align: start;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--guide-accent);
	}
	:where(.guide__item--offset) .guide__distance,
	:where(.guide__item--offset:not(:has(.guide__distance))) .guide__name {
		padding-inline-start: var(--so-space-xs);
	}
	.guide__name:where(.guide--layout-across *) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.72);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.guide__text-cell:where(.guide--layout-across *) {
		max-inline-size: 30rem;
		margin-block-start: var(--so-space-xs);
	}
	@container places (min-width: 44rem) {
		.guide__item:where(.guide--layout-across *) {
			--guide-run: calc(var(--guide-way, 0) * min(var(--guide-extent) * 1%, 100% - 19rem));
		}
	}

	.guide__filter {
		display: none;
		margin-block-end: 0;
	}
	@media screen {
		:global(:where(.so-js)) .guide__filter {
			display: flex;
		}
	}
	.guide__filter :where(button) {
		max-inline-size: 100%;
		min-block-size: 44px;
		white-space: normal;
		overflow-wrap: anywhere;
	}
</style>
