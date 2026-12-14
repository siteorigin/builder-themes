<script>
	/**
	 * Vantage's directory of what a business offers. In the Directory layout each offer is a row: its name (and a short
	 * note under it) on a continuous mist column, its description and link on the page's ground, and a small circle on
	 * the edge between the two holding a close picture, a short fact ("A6", "From 25") or an icon. The other layouts
	 * set the same entries as cards in two, three or four columns, a ruled list, or beside a pinned heading.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What we make, and how.',
		headingLevel = 'h2',
		lead = 'Every job is quoted before anything is printed, and checked by hand before it leaves.',
		items = [],
		routeView = 'all',
		referenceLabel = '',
		relatedSlug = '',
		visual = 'default',
		imageShape = 'default',
		linkStyle = 'text',
		so_editing = false,
		so_eager = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// On a profile, match the linked reference’s last path segment. Two people can share a name.
	// Keep the full list everywhere else, including when the owner disconnects the filter.
	const profile = $derived(relatedSlug?.trim());
	const matches = (item) => !profile || item.related?.some((block) =>
		block.spans?.some(({ link }) => link?.href?.split(/[?#]/, 1)[0].replace(/\/$/, '').endsWith('/' + profile))
	);
	// A list of starting choices can stand alone on Home. In the directory their short links
	// precede the detailed rows in reading and keyboard order, even after a new item is added.
	const start = (item) => has(item.kicker);
	const inList = (item) => matches(item) && (routeView === 'all' || start(item) === (routeView === 'starts'));
	const hasRows = $derived(items?.some((item) => matches(item) && (routeView !== 'starts' || start(item))));

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const pictures = $derived(visual === 'default' || visual === 'marks' || visual === 'pictures');
	const icons = $derived(visual === 'default' || visual === 'icons');
	/**
	 * A row that leads somewhere but names no link of its own (a list connected to a collection, each row an entry's
	 * page) makes its title the link, so the destination is the name a visitor is already reading.
	 */
	const titleLinked = (item) => has(item.link) && !has(item.linkLabel) && !so_editing;
	/**
	 * The circle holds a short code (A6, 1 copy, B1) and nothing longer: a phrase would be cut by the circle or shrunk
	 * to fit it. A longer fact (a day and time, an age range) is a line in the name's ink under the name, picture or not.
	 */
	const inDisc = (fact) => {
		const text = String(fact ?? '').trim();
		return text.length > 0 && text.length <= 7 && text.split(/\s+/).length <= 2;
	};
	const factLine = (item) => has(item.fact) && (!inDisc(item.fact) || (pictures && has(item.image)) || visual === 'none');
	// A row's white column holds its description and its destination's words.
	const references = (item) => has(referenceLabel) && !profile
		? item.related?.flatMap((block) => block.spans ?? []).filter((span) => span.link?.href && has(span.text)) ?? [] : [];
	const described = (item) => references(item).length > 0 || has(item.description) || (has(item.linkLabel) && (has(item.link) || so_editing));
	/*
	 * A directory row with nothing for its white column (an entry with no excerpt, as a newly added one often is) moves
	 * its note across the edge, so the row reads as finished rather than half empty. Keep the same marker and position while editing.
	 */
	const promoted = (item) => (variant_layout === 'default' || variant_layout === 'ledger') && !described(item) && has(item.note);
	// Title-only shortcuts share a line. Adding any detail brings back the full cards.
	const shortcuts = $derived(variant_layout === 'three-columns' && visual === 'none' && !hasIntro &&
		items?.every((item) => has(item.title) && !has(item.kicker) && !has(item.note) && !has(item.fact) && !has(item.fee) && !has(item.duration) && !described(item)));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', shortcuts && 'features--shortcuts', routeView === 'index' && 'features--index', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, `features--shape-${imageShape}`, `features--visual-${visual}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	hidden={!so_editing && !hasRows && (!hasIntro || !!profile)}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				<div class={['features__intro-split', so_o?.introSplit]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['features__intro-title', so_o?.introHeading]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}
						<div class={['features__intro-copy', so_o?.introCopy]}>
							<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if hasRows}
			<ul class={['features__grid', so_o?.grid]}>
				{#if routeView === 'index'}
					{#each items as item (item.id)}
						{#if matches(item) && start(item)}
							<li class={['features__card', 'features__card--start', so_o?.card, so_oi?.[item.id]?.card]}>
								<div class="features__name">
									<p data-so-text={so_text?.('items.kicker', item.id)} class="features__kicker">{item.kicker}</p>
									{#if has(item.link) && !so_editing}
										<SoLink link={item.link} appearance="plain" class="features__choice">{item.linkLabel || item.title || item.kicker}</SoLink>
									{:else}
										<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
									{/if}
								</div>
							</li>
						{/if}
					{/each}
				{/if}
				{#each items as item, i (item.id)}
					{#if inList(item) && (so_editing || has(item.title) || has(item.note) || has(item.fact) || has(item.description) || has(item.fee) || has(item.duration) || references(item).length || (pictures && has(item.image)) || (has(item.linkLabel) && has(item.link)))}
						<li class={['features__card', has(item.kicker) && 'features__card--start', so_o?.card, so_oi?.[item.id]?.card]}>
							<div class="features__name">
								{#if has(item.kicker)}<p data-so-text={so_text?.('items.kicker', item.id)} class="features__kicker">{item.kicker}</p>{/if}
								{#if has(item.title)}
									<svelte:element this={itemHeading} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{#if titleLinked(item)}<SoLink link={item.link} appearance="plain" class="features__title-link" data-so-text={so_text?.('items.title', item.id)}>{item.title}</SoLink>{:else}<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>{/if}</svelte:element>
								{/if}
								{#if factLine(item)}<p data-so-text={so_text?.('items.fact', item.id)} class="features__note features__note--fact">{item.fact}</p>{/if}
								{#if has(item.note) && !promoted(item)}<p data-so-text={so_text?.('items.note', item.id)} class="features__note">{item.note}</p>{/if}
								{#if has(item.duration) || has(item.fee)}
									<p class="features__terms">
										{#if has(item.duration)}<span data-so-text={so_text?.('items.duration', item.id)}>{item.duration}</span>{/if}
										{#if has(item.fee)}<strong data-so-text={so_text?.('items.fee', item.id)}>{item.fee}</strong>{/if}
									</p>
								{/if}
								{#if pictures && has(item.image)}
									<div class={['features__frame', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
										<SoImage
											image={item.image}
											eager={so_eager && i === 0}
											sizes={visual === 'marks' ? 'auto, 10rem' : variant_layout === 'default' || variant_layout === 'ledger' ? '6rem' : 'auto, (min-width: 768px) 50vw, 100vw'}
											class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
										/>
									</div>
								{:else if inDisc(item.fact) && visual !== 'none'}
									<p data-so-text={so_text?.('items.fact', item.id)} class="features__mark features__mark--fact">{item.fact}</p>
								{:else if icons && has(item.icon)}
									<div class="features__mark">
										<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
									</div>
								{/if}
							</div>
							{#if described(item) || promoted(item)}
								<div class="features__body">
									{#if promoted(item)}
										<p data-so-text={so_text?.('items.note', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{item.note}</p>
									{/if}
									{#if has(item.description)}
										<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									{/if}
									{#if references(item).length}
										<div class="features__references">
											<span data-so-text={so_text?.('referenceLabel')}>{referenceLabel}</span>
											{#each references(item) as ref, j (j)}
												<SoLink link={ref.link} appearance="text" class="features__link">{ref.text}</SoLink>
											{/each}
										</div>
									{/if}
									{#if has(item.linkLabel) && (has(item.link) || so_editing)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.features {
		--features-ground: var(--so-color-background);
		--features-column: var(--so-color-surface-alt);
		/* A row's mark is a little under the detail size, so rings on neighbouring rows never touch. */
		--features-disc: calc(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)) * 0.85);
		--features-ring: var(--so-space-detail-ring, 6px);
		--features-rule: var(--so-color-border);
		background-color: var(--features-ground);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
	}
	.features:where(.features--tone-default) { --features-column: color-mix(in srgb, var(--so-color-text) 5%, var(--so-color-surface-alt)); }
	.features:where(.features--tone-muted) { --features-ground: var(--so-color-surface-alt); --features-column: var(--so-color-background); }
	.features:where(.features--tone-inverse) {
		--features-ground: var(--so-color-inverse);
		--features-column: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--features-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		color: var(--so-color-on-inverse);
	}
	.features__inner {
		--features-split: 4;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The opening: the heading at the start, a sentence beside it at the end of the row. */
	.features__intro { margin-block-end: var(--so-space-2xl); }
	.features__intro-split { --features-intro-split: 7; display: grid; gap: var(--so-space-md) var(--so-grid-gutter); align-items: end; }
	.features__eyebrow { margin: 0 0 var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.features__heading { margin: 0; max-width: 18em; font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	.features__lead { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	/* Beside each other from desktop width only: on a tablet a long sentence would rise above a short heading. */
	@media (min-width: 1024px) {
		.features__intro-split { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		:where(.features__intro-split) > .features__intro-title { grid-column: span var(--features-intro-split); }
		:where(.features__intro-split) > .features__intro-copy { grid-column: span calc(12 - var(--features-intro-split)); }
		:where(.features__intro-split) > :only-child { grid-column: 1 / -1; }
	}

	.features__grid { margin: 0; padding: 0; list-style: none; }
	.features__card { position: relative; min-width: 0; }
	.features__name { position: relative; }
	.features__title { margin: 0; font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); text-wrap: balance; }
	.features__note { margin: var(--so-space-2xs) 0 0; color: var(--so-color-muted); font-size: var(--so-text-small-size); font-weight: 600; line-height: 1.35; }
	:where(.features--tone-inverse) .features__note { color: color-mix(in srgb, currentColor 78%, transparent); }
	/* A fact too long for the circle reads in the name's own ink, first under the name. */
	.features__note:where(.features__note--fact) { color: inherit; }
	.features__text { margin: 0; max-width: 36em; text-wrap: pretty; }
	:global(.features__link) { flex: none; font-weight: var(--so-text-button-weight); }
	/*
	 * The name is the row's link: a target at least 44 px each way, its extra height reaching up into the row's own
	 * room above the line (never over the note under it, which stays selectable), so the row keeps its rhythm, and the
	 * focus ring drawn round the whole target.
	 */
	:global(.features__title-link) {
		display: inline-block;
		min-width: 44px;
		padding-block-start: max(0px, calc(44px - 1lh));
		margin-block-start: min(0px, calc(1lh - 44px));
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:global(.features__title-link):where(:hover) { text-decoration-thickness: 2px; }
	}

	/* The circle: a picture, a fact or an icon, ringed in the section's ground. */
	.features__frame, .features__mark {
		width: var(--features-disc);
		aspect-ratio: 1;
		margin: 0;
		overflow: hidden;
		border-radius: 50%;
		box-shadow: 0 0 0 var(--features-ring) var(--features-ground);
	}
	:global(.features__image) { display: block; width: 100%; height: 100%; object-fit: cover; }
	:where(.features--visual-marks) :global(.features__image) { object-fit: contain; padding: 14%; background: var(--so-color-background); }
	.features__mark {
		display: grid;
		place-items: center;
		padding: calc(var(--features-disc) * 0.12);
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
		font-family: var(--so-font-display);
		font-size: calc(var(--features-disc) * 0.22);
		font-weight: var(--so-text-turn-weight, 750);
		line-height: 1;
		letter-spacing: var(--so-text-h3-tracking);
		text-align: center;
		overflow-wrap: anywhere;
	}
	:where(.features--tone-inverse) .features__mark { background: var(--so-color-accent); color: var(--so-color-inverse); }
	:global(.features__icon) { width: 42%; height: 42%; }

	/* Directory and ruled list: one row per entry, the name's column, the circle on its edge, the description after. */
	:where(.features--layout-default, .features--layout-ledger) .features__card { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); }
	:where(.features--layout-default, .features--layout-ledger) .features__name { grid-column: 1 / span var(--features-split); }
	:where(.features--layout-default, .features--layout-ledger) .features__body { grid-column: calc(var(--features-split) + 1) / -1; }
	:where(.features--layout-default) .features__name { background: var(--features-column); }
	:where(.features--layout-default, .features--layout-ledger) .features__name {
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg) calc(var(--features-disc) / 2 + var(--so-space-md));
	}
	:where(.features--layout-ledger) .features__name { padding-inline-start: 0; }
	:where(.features--layout-default, .features--layout-ledger) :is(.features__frame, .features__mark) { position: absolute; z-index: 1; inset-block-start: 50%; inset-inline-end: calc(var(--features-disc) / -2); translate: 0 -50%; }
	/* The description, then its destination right under it, where the eye already is. */
	:where(.features--layout-default, .features--layout-ledger) .features__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		padding-inline: calc(var(--features-disc) / 2 + var(--so-space-lg)) 0;
		border-block-end: 1px solid var(--features-rule);
	}
	:where(.features--layout-default, .features--layout-ledger) :where(.features__card:last-child) > .features__body { border-block-end-color: transparent; }
	:where(.features--layout-ledger) .features__card { border-block-start: 1px solid var(--features-rule); }
	:where(.features--layout-ledger) .features__body { border-block-end: 0; }
	/* An entry with no circle closes its space. */
	:where(.features--layout-default, .features--layout-ledger) .features__name:where(:not(:has(.features__frame, .features__mark))) { padding-inline-end: var(--so-space-lg); }
	:where(.features--layout-default, .features--layout-ledger) :where(.features__card:not(:has(.features__frame, .features__mark))) > .features__body { padding-inline-start: var(--so-space-lg); }
	@media (max-width: 767.98px) {
		/* On a phone the name is a band of mist, the circle on its lower edge at the end, the description under it. */
		:where(.features--layout-default, .features--layout-ledger) .features__card { grid-template-columns: minmax(0, 1fr); }
		:where(.features--layout-default, .features--layout-ledger) :is(.features__name, .features__body) { grid-column: 1; }
		:where(.features--layout-default, .features--layout-ledger) .features__name { min-height: calc(var(--features-disc) * 0.75); padding-block: var(--so-space-md); padding-inline: var(--so-space-md) calc(var(--features-disc) + var(--so-space-lg)); }
		:where(.features--layout-ledger) .features__name { padding-inline-start: 0; }
		:where(.features--layout-default, .features--layout-ledger) :is(.features__frame, .features__mark) { inset-block-start: 100%; inset-inline-end: var(--so-space-md); }
		:where(.features--layout-default, .features--layout-ledger) .features__body { display: block; padding: calc(var(--features-disc) / 2 + var(--so-space-xs)) var(--so-space-md) var(--so-space-xl); }
		:where(.features--layout-ledger) .features__body { padding-inline-start: 0; }
		/* With no circle on its edge the row closes round its words: no name band held open for one, no room under it. */
		:where(.features--layout-default, .features--layout-ledger) .features__name:where(:not(:has(.features__frame, .features__mark))) { min-height: 0; padding-inline-end: var(--so-space-md); }
		:where(.features--layout-default, .features--layout-ledger) :where(.features__card:not(:has(.features__frame, .features__mark))) > .features__body { padding-block-start: var(--so-space-md); padding-inline-start: var(--so-space-md); }
		:where(.features--layout-default, .features--layout-ledger) :global(.features__link) { margin-block-start: var(--so-space-xs); }
	}

	/* Cards: the picture square-cornered across the column, or the circle on its own, then the name and the words. */
	:where(.features--layout-two-columns, .features--layout-four-columns, .features--layout-three-columns, .features--layout-sticky-split) .features__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	@media (min-width: 768px) {
		:where(.features--layout-two-columns) .features__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.features--layout-three-columns) .features__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media (min-width: 1024px) {
		:where(.features--layout-four-columns) .features__grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	:where(.features--layout-two-columns, .features--layout-four-columns, .features--layout-three-columns, .features--layout-sticky-split) .features__card { display: flex; flex-direction: column; gap: var(--so-space-sm); padding-block-start: var(--so-space-md); border-block-start: 2px solid currentColor; }
	:where(.features--layout-two-columns, .features--layout-four-columns, .features--layout-three-columns, .features--layout-sticky-split) .features__name { display: flex; flex-direction: column; }
	:where(.features--layout-two-columns, .features--layout-four-columns, .features--layout-three-columns, .features--layout-sticky-split) :is(.features__frame, .features__mark) { order: -1; margin-block-end: var(--so-space-md); box-shadow: none; }
	:where(.features--layout-two-columns, .features--layout-four-columns, .features--layout-three-columns, .features--layout-sticky-split) .features__frame:where(:not(.features--visual-marks *)) { width: 100%; aspect-ratio: 4 / 3; border-radius: var(--so-radius-picture, 0); }
	:where(.features--shape-wide) .features__frame { aspect-ratio: 16 / 9; }
	:where(.features--shape-square) .features__frame { aspect-ratio: 1; }
	:where(.features--shape-portrait) .features__frame { aspect-ratio: 4 / 5; }
	:where(.features--layout-two-columns, .features--layout-four-columns, .features--layout-three-columns, .features--layout-sticky-split) .features__body { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-sm); }

	/* The heading pinned beside the cards. */
	@media (min-width: 768px) {
		:where(.features--layout-sticky-split) .features__inner { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); align-items: start; }
		:where(.features--layout-sticky-split) .features__intro { position: sticky; inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-xl)); grid-column: span var(--features-split); }
		:where(.features--layout-sticky-split) .features__intro-split { display: block; }
		:where(.features--layout-sticky-split) .features__lead { margin-block-start: var(--so-space-md); }
		:where(.features--layout-sticky-split) .features__grid { grid-column: span calc(12 - var(--features-split)); grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}

	.features__terms {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		margin: var(--so-space-xs) 0 0;
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	/* A title on its own takes the row. Keep a picture or mark inside the outer edge. */
	:where(.features--layout-default, .features--layout-ledger) .features__name:where(:only-child) {
		grid-column: 1 / -1;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--features-rule);
	}
	:where(.features--layout-default, .features--layout-ledger) .features__name:where(:only-child:has(.features__frame, .features__mark)) {
		min-height: calc(var(--features-disc) + var(--so-space-lg));
		padding-inline-end: calc(var(--features-disc) + var(--so-space-xl));
	}
	:where(.features--layout-default, .features--layout-ledger) :where(.features__name:only-child) :is(.features__frame, .features__mark) {
		inset: 50% auto auto;
		inset-inline-end: var(--so-space-md);
		translate: 0 -50%;
	}

	/* A dated list reads down the dates first, with a direct route to the person beside the description. */
	:where(.features--layout-ledger) .features__note:where(.features__note--fact) {
		order: -1;
		margin: 0 0 var(--so-space-sm);
		font-size: var(--so-text-lead-size);
		font-variant-numeric: tabular-nums;
		font-weight: 700;
	}
	.features__references {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0 var(--so-space-sm);
		margin-block-start: var(--so-space-xs);
	}
	/* A description without a title needs neither a name band nor an empty column. */
	.features__name:where(:not(:has(*))) { display: none; }
	:where(.features--layout-default, .features--layout-ledger) :where(.features__card > .features__name:not(:has(*))) + .features__body {
		grid-column: 1 / -1;
		padding-inline-start: 0;
	}
	.features__kicker { margin: 0 0 var(--so-space-sm); font-weight: 700; }
	:where(.features--layout-default) .features__grid:where(:has(.features__card--start)) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--so-grid-gutter);
	}
	:where(.features--layout-default) .features__card { grid-column: 1 / -1; }
	:where(.features--layout-default) .features__card:where(.features__card--start) {
		grid-column: auto;
		display: flex;
		flex-direction: column;
		border-block-start: 3px solid currentColor;
		margin-block-end: var(--so-space-lg);
	}
	:where(.features--layout-default .features__grid:not(:has(.features__card--start ~ .features__card--start))) .features__card {
		grid-column: 1 / -1;
	}
	/* A short index keeps the two starting links side by side. Full explanations still stack. */
	:where(.features--layout-default.features--index) .features__card:where(.features__card--start) {
		background: var(--features-column);
	}
	:where(.features--index .features__card--start) .features__name {
		padding: var(--so-space-sm) var(--so-space-md);
		min-height: 0;
	}
	:where(.features--index) .features__kicker { margin: 0; }
	:global(.features__choice) {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
	}
	@media (max-width: 767.98px) {
		:where(.features--layout-default:not(.features--index)) .features__grid:where(:has(.features__card--start)) { grid-template-columns: minmax(0, 1fr); }
		:where(.features--index) .features__grid { column-gap: var(--so-space-sm); }
		:where(.features--index .features__card--start) .features__name { padding: var(--so-space-sm) var(--so-space-xs) 0; }
		.features:where(.features--index) { padding-block-start: var(--so-space-lg); }
	}
	@media (max-width: 21rem) {
		:where(.features--layout-default.features--index) .features__grid { grid-template-columns: minmax(0, 1fr); }
	}
	:where(.features--layout-default .features__card--start) .features__body {
		padding: var(--so-space-md) var(--so-space-lg);
		border: 0;
	}

	/* Compact opening navigation. Long names wrap as units, then within their own line. */
	.features:where(.features--shortcuts) { padding-block: var(--so-space-md); }
	:where(.features--shortcuts) .features__grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
		border-block-start: 2px solid currentColor;
	}
	:where(.features--shortcuts) .features__card {
		flex: 1 1 auto;
		border: 0;
		padding: 0;
	}
	:where(.features--shortcuts) .features__title {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.features--shortcuts) :global(.features__title-link) {
		display: flex;
		align-items: center;
		min-height: 44px;
		margin: 0;
		padding-block: var(--so-space-xs);
	}
</style>
