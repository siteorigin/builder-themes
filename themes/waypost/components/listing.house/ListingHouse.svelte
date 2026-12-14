<script>
	/**
	 * A house for sale, told as a walk through it. Its name and price share one line, like a row of the agent's index. The
	 * outside stands beside the facts and the viewing request, so everything a buyer decides by comes before the door.
	 * Then the first room fills the window, and the next is inset again beside the account: the change of size is the
	 * walk. Any further rooms follow in pairs. On a phone the same rhythm runs inset, full width, inset.
	 */
	import { has } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'Mill House',
		headingLevel = 'h1',
		location = 'Village, converted mill',
		lead = 'The mill stands beside the stream, across a short bridge.',
		images = [],
		facts = [],
		status = '',
		statusKind = 'auto',
		price = '',
		priceNote = '',
		actionLabel = '',
		actionLink = null,
		actionAbout = '',
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: '' },
		body = [],
		items = [],
		variant_layout = 'walk',
		openPhotos = true,
		fitPhotos = false,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// A site without sample media can still have rows here. Only actual pictures claim space.
	const rooms = $derived((images ?? []).filter((item) => has(item.image)));
	const walkThrough = $derived(variant_layout !== 'gallery');
	const galleryStart = $derived(walkThrough ? 2 : 0);
	const factList = $derived((facts ?? []).filter((fact) => has(fact.label) && has(fact.value)));
	const primary = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const action = $derived(primary || secondary);
	const title = $derived(has(heading) || has(location) || has(price) || has(status));
	const summary = $derived(has(lead) || factList.length > 0 || action);
	const groupOf = (item) => item.group?.trim() || '';
	const groups = $derived([...new Set((items ?? []).filter((item) => has(item.title)).map(groupOf))]);
	const account = $derived(has(body) || groups.length > 0);
	/** A long name keeps the line to itself, and the price starts the next one. */
	const long = $derived(String(heading ?? '').length > 24);
	const groupHeading = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);

	// The status marks used on the listing cards, including a status the owner sets explicitly.
	const CLOSED = /^(?:(?:sold|withdrawn|fully booked|unavailable|not available|no availability)\b|let$)/i;
	const PENDING = /^(?:(?:under offer|sold subject to contract|sold stc|sstc|let agreed)\b|(?:reserved|pending)$)/i;
	const OPEN = /^(available|for sale|to let)$/i;
	const availability = $derived.by(() => {
		if (['open', 'pending', 'closed', 'stage'].includes(statusKind)) return statusKind;
		const words = String(status ?? '').trim();
		return PENDING.test(words) ? 'pending' : CLOSED.test(words) ? 'closed' : OPEN.test(words) ? 'open' : 'stage';
	});

	// The primary button's link, carrying what it asks about and its own words to the page it opens, whose contact form
	// can start with them (?waypost-about=…&waypost-ask=…). Only to a page of this site: never a file or another site.
	function carrying(link, about, words) {
		const href = typeof link?.href === 'string' ? link.href : '';
		if (typeof about !== 'string' || !about.trim() || !href.startsWith('/') || href.startsWith('//') || link.download) return link;
		const carried = new URLSearchParams({ 'waypost-about': about.trim() });
		if (typeof words === 'string' && words.trim()) carried.set('waypost-ask', words.trim());
		// After the link's own query as it is written, less any answers it already carried, and before its place on the page.
		const at = href.includes('#') ? href.indexOf('#') : href.length;
		const [path, query = ''] = href.slice(0, at).split(/\?(.*)/s);
		const kept = query.split('&').filter((pair) => pair && !/^waypost-(?:about|ask)(?:=|$)/.test(pair));
		return { ...link, href: path + '?' + [...kept, String(carried)].join('&') + href.slice(at) };
	}
	const carried = $derived(carrying(actionLink, actionAbout, actionLabel));
</script>

<!-- The rooms from one place in the walk to another, each in its own row of the list so the editor keeps its place. -->
{#snippet walk(from, to, sizes)}
	{#each images ?? [] as item (item.id)}
		{@const place = rooms.indexOf(item)}
		{#if place >= from && place < to}
			<SoAction mode={openPhotos ? 'image' : 'none'} image={item.image} group={[uid, 'rooms']}>
				<figure class="house__figure">
					<div class="house__frame">
						<SoImage image={item.image} eager={place === 0 && !has(image) && so_eager} {sizes} class={['house__photo', so_o?.photo]} />
					</div>
					{#if has(item.caption)}
						<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['house__caption', so_o?.caption]}>{item.caption}</figcaption>
					{/if}
				</figure>
			</SoAction>
		{/if}
	{/each}
{/snippet}

{#if title || summary || has(image) || rooms.length || account || so_editing}
	<section class={['house', 'so-section', `house--tone-${variant_tone}`, fitPhotos && 'house--fit', so_o?.root, className]} id={so_id}>
		{#if title}
			<div class={['house__title', long && 'house__title--long', so_o?.title]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['house__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(price)}<p class={['house__price', so_o?.price]} data-so-text={so_text?.('price')}>{price}</p>{/if}
				{#if has(location)}<p class={['house__location', so_o?.location]} data-so-text={so_text?.('location')}>{location}</p>{/if}
				{#if has(status) || (has(price) && has(priceNote))}
					<div class="house__terms">
						{#if has(status)}<p class={['house__status', `house__status--${availability}`, so_o?.status]} data-so-text={so_text?.('status')}>{status}</p>{/if}
						{#if has(price) && has(priceNote)}<p class={['house__basis', so_o?.priceNote]} data-so-text={so_text?.('priceNote')}>{priceNote}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#if has(image) || summary}
			<div class={['house__opening', so_o?.opening]}>
				{#if has(image)}
					<div class={['house__view', so_o?.view]}>
						<SoAction mode={openPhotos ? 'image' : 'none'} {image} group={[uid, 'rooms']}>
							<div class="house__frame">
								<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 780px, (min-width: 900px) 62vw, 100vw" class={['house__outside', so_o?.image]} />
							</div>
						</SoAction>
					</div>
				{/if}
				{#if summary}
					<div class={['house__summary', so_o?.summary]}>
						{#if has(lead)}<div class="house__lead-cell"><p class={['house__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p></div>{/if}
						{#if factList.length}
							<dl class={['house__facts', so_o?.facts]}>
								{#each facts as fact (fact.id)}
									{#if factList.includes(fact)}
										<div class="house__fact">
											<dt class={['house__label', so_o?.label, so_oi?.[fact.id]?.label]} data-so-text={so_text?.('facts.label', fact.id)}>{fact.label}</dt>
											<dd class={['house__value', so_o?.value, so_oi?.[fact.id]?.value]} data-so-text={so_text?.('facts.value', fact.id)}>{fact.value}</dd>
										</div>
									{/if}
								{/each}
							</dl>
						{/if}
						{#if action}
							<div class="house__ask">
								<div class="house__actions">
									{#if primary}
										<SoLink link={carried} appearance="primary" class={['house__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
									{/if}
									{#if secondary}
										<SoLink link={secondaryLink} appearance={primary ? 'secondary' : 'primary'} class={['house__action', so_o?.secondaryAction]} data-so-text={so_text?.('secondaryLabel')}>{secondaryLabel}</SoLink>
									{/if}
								</div>
								{#if has(note)}<p class={['house__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#if walkThrough && rooms.length}
			<div class="house__inside">{@render walk(0, 1, '(min-width: 600px) 100vw, 135vw')}</div>
		{/if}

		{#if account || (walkThrough && rooms.length > 1)}
			<div class={['house__details', so_o?.details]}>
				<div class={['house__detail-layout', so_o?.detailLayout]}>
					{#if account}
						<div class={['house__copy', so_o?.copy]}>
							{#if has(body)}<div class="house__body-cell"><SoRichText value={body} class={['house__body', so_o?.body]} data-so-text={so_text?.('body')} /></div>{/if}
							{#if groups.length}
								<div class={['house__groups', so_o?.groups]}>
									{#each groups as name (name)}
										<div>
											{#if name}<svelte:element this={groupHeading} class={['house__group', so_o?.group]}>{name}</svelte:element>{/if}
											<ul class={['house__list', so_o?.list]} role="list">
												{#each items as item (item.id)}
													{#if has(item.title) && groupOf(item) === name}
														<li>
															<p class={['house__item', so_o?.itemTitle]} data-so-text={so_text?.('items.title', item.id)}>{item.title}</p>
															{#if has(item.description)}<p class={['house__description', so_o?.description]} data-so-text={so_text?.('items.description', item.id)}>{item.description}</p>{/if}
														</li>
													{/if}
												{/each}
											</ul>
										</div>
									{/each}
								</div>
							{/if}
						</div>
					{/if}
					{#if walkThrough && rooms.length > 1}
						<div class={['house__second', so_o?.secondView]}>{@render walk(1, 2, '(min-width: 1280px) 780px, (min-width: 900px) 62vw, 85vw')}</div>
					{/if}
				</div>
			</div>
		{/if}

		{#if rooms.length > galleryStart}
			<div class={['house__gallery', so_o?.gallery]}>{@render walk(galleryStart, rooms.length, 'auto, 100vw')}</div>
		{/if}
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.house {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.house:where(.house--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.house:where(.house--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--house-muted: var(--so-color-on-inverse);
	}
	:is(.house__title, .house__opening, .house__details, .house__gallery) {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* The address line: the name and the price in one face, the kind of house and where the sale stands under them. */
	.house__title {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.house__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.house__price {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		color: var(--so-color-brand);
		text-wrap: balance;
	}
	:where(.house--tone-inverse) .house__price {
		color: var(--so-color-accent);
	}
	.house__terms {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
	}
	:is(.house__location, .house__label, .house__basis, .house__note, .house__description) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--house-muted, var(--so-color-muted));
	}
	:is(.house__basis, .house__note, .house__description) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:is(.house__status, .house__value, .house__item) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.house__status:where(:not(.house__status--stage))::before {
		content: '';
		display: inline-block;
		inline-size: 0.65em;
		block-size: 0.65em;
		margin-inline-end: var(--so-space-xs);
		border: 1px solid currentColor;
	}
	.house__status:where(.house__status--open)::before {
		background: currentColor;
	}
	.house__status:where(.house__status--pending)::before {
		background: linear-gradient(currentColor 50%, transparent 50%);
	}
	.house__status:where(.house__status--closed) {
		color: var(--house-muted, var(--so-color-muted));
	}

	/* The outside and what a buyer decides by. */
	.house__opening {
		container-type: inline-size;
		--house-split: 8;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	.house__view {
		min-inline-size: 0;
	}
	:where(.house__view) :global(.house__outside),
	:where(.house__figure) :global(.house__photo) {
		display: block;
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.house__summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: end;
		gap: var(--so-space-lg);
		min-inline-size: 0;
	}
	.house__lead {
		max-inline-size: 28ch;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	/* The facts read as lines of a sentence: the label, then its value on one edge. */
	.house__facts {
		container-type: inline-size;
		display: grid;
		grid-template-columns: fit-content(50%) minmax(0, 1fr);
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.house__fact {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: baseline;
	}
	@container (max-width: 13rem) {
		.house__fact {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.house__value {
		font-variant-numeric: tabular-nums;
	}
	.house__ask {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-xs);
	}

	/* On a phone the price, the house and the request share the first screen; the facts follow. */
	@media (max-width: 599.98px) {
		.house {
			padding-block-start: var(--so-space-lg);
		}
		.house__title:where(:not(:last-child)) {
			margin-block-end: calc(var(--so-space-md) - var(--so-space-xl));
		}
		.house__opening,
		.house__summary {
			gap: var(--so-space-md);
		}
		.house__facts {
			order: 1;
			margin-block-start: var(--so-space-md);
		}
	}

	/* Inside: the first room takes the whole window, its caption on the page's edge below. */
	.house__figure {
		margin: 0;
	}
	:where(.house__inside) :global(.house__photo) {
		aspect-ratio: 10 / 9;
		max-block-size: 60rem;
	}
	.house__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--house-muted, var(--so-color-muted));
	}
	.house__caption:where(.house__inside *) {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-block-start: var(--so-space-md);
		margin-inline: auto;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
		text-wrap: balance;
	}

	/* The quieter room stands in from the start edge, with the account before it. */
	.house__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.house__detail-layout {
		--house-detail-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: inherit;
	}
	.house__second {
		--house-photo-inset: 15;
		margin-inline-start: calc(var(--house-photo-inset) * 1%);
	}
	.house__copy {
		display: grid;
		gap: var(--so-space-lg);
		align-content: start;
	}
	:where(.house__copy) :global(.house__body) {
		max-inline-size: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.house__groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: var(--so-space-lg);
	}
	.house__group {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.house__list {
		display: grid;
		gap: var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.house__gallery {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--so-space-lg);
	}

	@media (min-width: 600px) {
		.house__title {
			grid-template-columns: minmax(0, 1fr) fit-content(50%);
			column-gap: var(--so-space-xl);
			align-items: baseline;
		}
		.house__price:where(.house__title:not(.house__title--long) .house__heading + *),
		.house__terms:where(.house__title:not(.house__title--long):has(.house__heading) *) {
			grid-column: 2;
			justify-content: flex-end;
			text-align: end;
		}
		.house__title:where(.house__title--long, :not(:has(.house__heading)), :not(:has(.house__price, .house__terms))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.house__location:where(:last-child) {
			grid-column: 1 / -1;
		}
		:where(.house__inside) :global(.house__photo) {
			aspect-ratio: 3 / 2;
		}
	}
	@media (min-width: 600px) and (max-width: 899px) {
		/* Under the picture: the opening words and the request on one side, the facts on the other. */
		@container (min-width: 33rem) {
			.house__summary:where(:has(.house__facts):has(.house__lead)) {
				grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
				grid-template-rows: auto 1fr;
				column-gap: var(--so-space-xl);
			}
			.house__facts:where(.house__lead-cell + *) {
				grid-row: 1 / span 2;
				grid-column: 2;
				align-content: start;
			}
		}
	}
	@media (min-width: 900px) {
		.house {
			gap: var(--so-space-2xl);
		}
		.house__title:where(:not(:last-child)) {
			margin-block-end: calc(var(--so-space-lg) - var(--so-space-2xl));
		}
		.house__opening {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-xl);
		}
		.house__view {
			flex: var(--house-split) 1 0;
		}
		.house__summary {
			min-inline-size: min(16rem, 44%);
			flex: calc(12 - var(--house-split)) 1 0;
		}
		/* With no picture of the outside, the opening words take its place and the facts stand beside them. */
		.house__summary:where(:only-child:has(.house__lead-cell:not(:only-child))) {
			grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
			align-content: start;
		}
		.house__lead-cell:where(.house__summary:only-child *) {
			grid-row: span 2;
		}
		.house__lead:where(.house__summary:only-child *) {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
		}
		.house__detail-layout:where(:has(> :nth-child(2))) {
			display: flex;
			align-items: end;
		}
		.house__copy:where(:not(:only-child)) {
			flex: var(--house-detail-split) 1 0;
			min-inline-size: 0;
		}
		.house__second:where(:not(:only-child)) {
			flex: calc(12 - var(--house-detail-split)) 1 0;
			min-inline-size: 0;
		}
		.house__second {
			margin-inline-start: 0;
		}
		/* No second room: the description and the features stand side by side. */
		.house__copy:where(:only-child:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			gap: var(--so-space-2xl);
		}
	}
	.house__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs);
		max-inline-size: 100%;
	}
	.house__frame {
		overflow: clip;
	}
	:where(.house--fit) :global(.house__photo),
	:where(.house--fit) :global(.house__outside) {
		aspect-ratio: auto;
		max-block-size: 60rem;
		object-fit: contain;
	}
</style>
