<script>
	/**
	 * A date book for a kitchen that runs classes and suppers. Each date is printed exactly as the host
	 * writes it. The last line is their price, booking note and own link, never a live count of places.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'At the kitchen table',
		heading = 'Suppers and workshops',
		headingLevel = 'h2',
		lead = '',
		items,
		showPictures = true,
		shape = 'square',
		note = '',
		actionLabel = '',
		actionLink = { type: 'none', target: '' },
		variant_tone = 'default',
		variant_layout = 'programme',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && has(actionLink));
	const listed = $derived(has(items));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// In right-to-left prose a range on the clock still reads from its start time.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet time(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['events', 'so-section', `events--tone-${variant_tone}`, `events--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!intro && !listed && !has(note) && !action && !so_editing}
	data-empty={!intro && !has(note) && !action && !so_editing ? '' : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['events__inner', so_o?.container]}>
		{#if intro}
			<div class={['events__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['events__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['events__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['events__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if listed}
			<ul class={['events__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if has(item.name)}
						<li class={['events__item', so_o?.item, so_oi?.[item.id]?.item]}>
							{#if has(item.date) || has(item.time)}
								<div class="events__when">
									{#if has(item.date)}
										<p data-so-text={so_text?.('items.date', item.id)} class={['events__date', so_o?.date, so_oi?.[item.id]?.date]}>{item.date}</p>
									{/if}
									{#if has(item.time)}
										<p data-so-text={so_text?.('items.time', item.id)} class={['events__time', so_o?.time, so_oi?.[item.id]?.time]}>{@render time(item.time)}</p>
									{/if}
								</div>
							{/if}
							<div class="events__body">
								{#if has(showPictures) && has(item.image)}
									<div class="events__frame" data-shape={shape}>
										<SoImage image={item.image} class={['events__image', so_o?.media, so_oi?.[item.id]?.media]} sizes={variant_layout === 'tickets' ? '(min-width: 1024px) 40vw, 100vw' : '(min-width: 768px) 20vw, 100vw'} />
									</div>
								{/if}
								<div class="events__copy">
									{#if has(heading)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.name', item.id)} class={['events__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>
									{:else}
										<svelte:element this={headingLevel} data-so-text={so_text?.('items.name', item.id)} class={['events__title', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>
									{/if}
									{#if has(item.detail)}
										<p data-so-text={so_text?.('items.detail', item.id)} class={['events__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>
									{/if}
								</div>
							</div>
							<div class="events__booking" hidden={!has(item.price) && !has(item.status) && !(has(item.actionLabel) && has(item.actionLink))}>
								{#if has(item.price) || has(item.status)}
									<div class="events__terms">
										{#if has(item.price)}<p data-so-text={so_text?.('items.price', item.id)} class={['events__price', so_o?.price, so_oi?.[item.id]?.price]}>{item.price}</p>{/if}
										{#if has(item.status)}<p data-so-text={so_text?.('items.status', item.id)} class={['events__status', so_o?.status, so_oi?.[item.id]?.status]}>{item.status}</p>{/if}
									</div>
								{/if}
								{#if has(item.actionLabel) && has(item.actionLink)}
									<SoLink link={item.actionLink} appearance="secondary" data-so-text={so_text?.('items.actionLabel', item.id)} class={['events__enquiry', so_o?.enquiry, so_oi?.[item.id]?.enquiry]}>{item.actionLabel}</SoLink>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		<div class={['events__foot', so_o?.foot]} hidden={!has(note) && !action}>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['events__note', so_o?.note]}>{note}</p>{/if}
			{#if has(actionLabel) && has(actionLink)}
				<SoLink link={actionLink} appearance="secondary" data-so-text={so_text?.('actionLabel')} class={['events__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</div>
</section>

<style>
	.events {
		--events-edge: color-mix(in srgb, currentColor 42%, transparent);
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.events:where(.events--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.events:where(.events--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.events:where([data-empty]:not(:has(.events__item))) {
		padding-block: 0;
	}
	.events__inner {
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	.events__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.events__eyebrow,
	.events__time {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.events__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.events__lead {
		margin: 0;
		max-inline-size: 40em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}

	/* In the programme each line can break twice, once for the booking and once for the date. The
	   picture and words also share a line only when they both fit. A long list still lines up by date. */
	.events__list {
		--events-date: 10;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.events__intro) + .events__list:where(:not(:empty)) {
		margin-block-start: var(--so-space-xl);
	}
	.events__item {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px dotted var(--events-edge);
	}
	.events__when {
		flex: 1 1 calc(var(--events-date) * 1em);
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.events__date,
	.events__price {
		margin: 0;
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: pretty;
	}
	.events__date {
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-brand);
	}
	:where(.events--tone-inverse) .events__date {
		color: var(--so-color-on-inverse);
	}
	.events__body {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-inline-size: 0;
		flex: 6 1 26rem;
	}
	.events__frame {
		flex: 1 1 7rem;
		min-inline-size: 0;
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.events__frame) :global(.events__image) {
		display: block;
		inline-size: 100%;
		aspect-ratio: 1;
		object-fit: cover;
	}
	:where(.events__frame[data-shape='landscape']) :global(.events__image) {
		aspect-ratio: 3 / 2;
	}
	:where(.events__frame[data-shape='wide']) :global(.events__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.events__frame[data-shape='whole']) :global(.events__image) {
		aspect-ratio: 3 / 2;
		object-fit: contain;
	}
	.events__copy {
		min-inline-size: 0;
		flex: 4 1 15rem;
	}
	.events__name,
	.events__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	.events__detail {
		margin: var(--so-space-xs) 0 0;
		max-inline-size: 52ch;
		white-space: pre-line;
	}
	.events__booking:where(:not([hidden])) {
		flex: 1 1 13rem;
		min-inline-size: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--so-space-md);
	}
	.events__terms {
		flex: 1 1 11rem;
		min-inline-size: 0;
		display: grid;
		gap: var(--so-space-2xs);
	}
	.events__price {
		font-size: var(--so-text-lead-size);
		unicode-bidi: plaintext;
	}
	.events__status,
	.events__note {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.events--tone-inverse) .events__status,
	:where(.events--tone-inverse) .events__note {
		color: var(--so-color-on-inverse);
	}
	.events__foot:where(:not([hidden])) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	:where(.events__list:not(:empty), .events__intro) ~ .events__foot {
		margin-block-start: var(--so-space-xl);
	}
	.events__note {
		flex: 1 1 22rem;
		max-inline-size: 52ch;
		white-space: pre-line;
	}

	/* Invitations stand on separate sheets with a perforation above the price. */
	:where(.events--layout-tickets) .events__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		column-gap: var(--so-grid-gutter);
	}
	:where(.events--layout-tickets) .events__list:where(:has(> :only-child)) {
		max-inline-size: var(--so-container-reading);
	}
	:where(.events--layout-tickets) .events__item {
		min-inline-size: 0;
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: stretch;
		gap: var(--so-space-md);
		border: 1px solid var(--events-edge);
		border-radius: var(--so-radius-sm);
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface);
	}
	:where(.events--layout-tickets.events--tone-inverse) .events__item {
		background-color: var(--so-color-inverse);
	}
	:where(.events--layout-tickets) .events__when {
		flex: none;
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
	}
	:where(.events--layout-tickets) .events__body {
		flex: auto;
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: stretch;
		gap: var(--so-space-md);
	}
	:where(.events--layout-tickets) .events__frame,
	:where(.events--layout-tickets) .events__copy {
		flex: none;
	}
	:where(.events--layout-tickets) .events__booking {
		flex: none;
		align-content: flex-start;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dashed var(--events-edge);
	}
	/* Where all invitations have both a date and a booking line, line up their pictures and
	   perforations even if their titles and descriptions run to different lengths. */
	:where(.events--layout-tickets .events__list:not(:has(.events__body:first-child, .events__booking[hidden]))) .events__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		grid-row: span 3;
	}
</style>
