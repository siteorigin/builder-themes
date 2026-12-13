<script>
	import { has } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'Valley Room',
		headingLevel = 'h1',
		location = 'First floor, valley side',
		lead = 'From the window seat you can see over the alders to the river.',
		images = [],
		facts = [],
		status = '',
		statusKind = 'auto',
		price = '',
		priceNote = '',
		actionLabel = '',
		actionLink = null,
		note = '',
		image = { src: null, alt: '' },
		body = [],
		items = [],
		so_text,
		so_eager = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// A kit without sample media can still have gallery rows. Only actual pictures claim space.
	const pictures = $derived((images ?? []).filter((item) => has(item.image)));
	const factList = $derived((facts ?? []).filter((fact) => has(fact.label) && has(fact.value)));
	const action = $derived(has(actionLabel) && has(actionLink));
	const offer = $derived(has(status) || has(price) || action);
	const summary = $derived(has(lead) || factList.length || offer);
	const groupOf = (item) => item.group?.trim() || '';
	const groups = $derived([...new Set((items ?? []).filter((item) => has(item.title)).map(groupOf))]);
	const groupHeading = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
	const long = $derived((heading ?? '').length > 24);

	// Keep the status marks used on the listing cards, including a status the owner sets explicitly.
	const CLOSED = /^(?:(?:sold|withdrawn|fully booked|unavailable|not available|no availability)\b|let$)/i;
	const PENDING = /^(?:(?:under offer|sold subject to contract|sold stc|sstc|let agreed)\b|(?:reserved|pending)$)/i;
	const OPEN = /^(available|for sale|to let)$/i;
	const availability = $derived.by(() => {
		if (['open', 'pending', 'closed', 'stage'].includes(statusKind)) return statusKind;
		const words = String(status ?? '').trim();
		return PENDING.test(words) ? 'pending' : CLOSED.test(words) ? 'closed' : OPEN.test(words) ? 'open' : 'stage';
	});
</script>

{#snippet picture(item, first)}
	<SoAction mode="image" image={item.image} group={[uid, 'photos']}>
		<figure class="room__figure">
			<SoImage
				image={item.image}
				eager={first && so_eager}
				sizes={first ? '(min-width: 900px) 65vw, 140vw' : 'auto, 100vw'}
				class={['room__photo', so_o?.photo]}
			/>
			{#if has(item.caption)}
				<figcaption data-so-text={so_text?.('images.caption', item.id)} class={['room__caption', so_o?.caption]}>{item.caption}</figcaption>
			{/if}
		</figure>
	</SoAction>
{/snippet}

{#if has(heading) || has(location) || pictures.length || summary || has(image) || has(body) || groups.length}
	<section class={['room', 'so-section', 'room--tone-default', so_o?.root, className]} id={so_id}>
		{#if has(heading) || has(location)}
			<div class={['room__title', so_o?.title]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['room__heading', long && 'room__heading--long', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(location)}<p class={['room__location', so_o?.location]} data-so-text={so_text?.('location')}>{location}</p>{/if}
			</div>
		{/if}

		{#if pictures.length || summary}
			<div class={['room__opening', so_o?.opening]}>
				{#if pictures.length}
					<div class={['room__view', so_o?.view]}>{@render picture(pictures[0], true)}</div>
				{/if}
				{#if summary}
					<div class={['room__summary', so_o?.summary]}>
						{#if has(lead)}<div class="room__lead-cell"><p class={['room__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p></div>{/if}
						{#if factList.length}
							<dl class={['room__facts', so_o?.facts]}>
								{#each facts as fact (fact.id)}
									{#if factList.includes(fact)}
										<div>
											<dt class={['room__label', so_o?.label, so_oi?.[fact.id]?.label]} data-so-text={so_text?.('facts.label', fact.id)}>{fact.label}</dt>
											<dd class={['room__value', so_o?.value, so_oi?.[fact.id]?.value]} data-so-text={so_text?.('facts.value', fact.id)}>{fact.value}</dd>
										</div>
									{/if}
								{/each}
							</dl>
						{/if}
						{#if offer}
							<div class={['room__offer', so_o?.offer]}>
								{#if has(status)}
									<p class={['room__status', `room__status--${availability}`, so_o?.status]} data-so-text={so_text?.('status')}>{status}</p>
								{/if}
								{#if has(price)}
									<p class="room__rate">
										<span class={['room__price', so_o?.price]} data-so-text={so_text?.('price')}>{price}</span>
										{#if has(priceNote)}<span class={['room__basis', so_o?.priceNote]} data-so-text={so_text?.('priceNote')}>{priceNote}</span>{/if}
									</p>
								{/if}
								{#if action}
									<SoLink link={actionLink} appearance="primary" class={['room__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
									{#if has(note)}<p class={['room__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#if has(image)}
			<div class={['room__panorama', so_o?.panorama]}>
				<SoAction mode="image" {image} group={[uid, 'photos']}>
					<SoImage {image} eager={!pictures.length && so_eager} sizes="100vw" class={['room__bedroom', so_o?.image]} />
				</SoAction>
			</div>
		{/if}

		{#if has(body) || groups.length || pictures.length > 1}
			<div class={['room__details', so_o?.details]}>
				{#if has(body) || groups.length}
					<div class={['room__copy', so_o?.copy]}>
						{#if has(body)}<div class="room__body-cell"><SoRichText value={body} class={['room__body', so_o?.body]} data-so-text={so_text?.('body')} /></div>{/if}
						{#if groups.length}
							<div class={['room__groups', so_o?.groups]}>
								{#each groups as name (name)}
									<div>
										{#if name}<svelte:element this={groupHeading} class={['room__group', so_o?.group]}>{name}</svelte:element>{/if}
										<ul class={['room__list', so_o?.list]} role="list">
											{#each items as item (item.id)}
												{#if has(item.title) && groupOf(item) === name}
													<li>
														<p class={['room__item', so_o?.itemTitle]} data-so-text={so_text?.('items.title', item.id)}>{item.title}</p>
														{#if has(item.description)}
															<p class={['room__description', so_o?.description]} data-so-text={so_text?.('items.description', item.id)}>{item.description}</p>
														{/if}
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
				{#if pictures.length > 1}
					<div class={['room__gallery', so_o?.gallery]}>
						{#each pictures.slice(1) as item (item.id)}
							{@render picture(item, false)}
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</section>
{/if}

<style>
	.room {
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.room__title,
	.room__opening,
	.room__details {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.room__title {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin-block-end: var(--so-space-lg);
	}
	.room__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.4);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: calc(var(--so-text-display-tracking) * 1.75);
		text-wrap: balance;
	}
	.room__heading:where(.room__heading--long) {
		font-size: var(--so-text-display-size);
	}
	.room__location {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	.room__opening {
		--room-split: 7;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
	}
	.room__summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		gap: var(--so-space-xl);
		min-inline-size: 0;
	}
	.room__lead {
		max-inline-size: 26ch;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.9);
		font-weight: var(--so-text-h2-weight);
		line-height: calc(var(--so-text-h2-line-height) + 0.05);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	.room__facts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	.room__label,
	.room__basis,
	.room__note,
	.room__caption,
	.room__description {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.room__value,
	.room__item,
	.room__status {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	.room__offer {
		display: grid;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.room__status:where(:not(.room__status--stage))::before {
		content: '';
		display: inline-block;
		inline-size: 0.65em;
		block-size: 0.65em;
		margin-inline-end: var(--so-space-sm);
		border: 1px solid currentColor;
	}
	.room__status:where(.room__status--open)::before { background: currentColor; }
	.room__status:where(.room__status--pending)::before { background: linear-gradient(currentColor 50%, transparent 50%); }
	.room__status:where(.room__status--closed) { color: var(--so-color-muted); }
	.room__rate {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-sm);
	}
	.room__price,
	.room__group {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.room__offer) :global(.room__action) {
		min-block-size: calc(var(--so-space-xl) + var(--so-space-lg));
		padding-inline: var(--so-space-xl);
	}
	.room__view {
		min-inline-size: 0;
	}
	.room__figure {
		margin: 0;
	}
	:where(.room__figure) :global(.room__photo),
	:where(.room__panorama) :global(.room__bedroom) {
		display: block;
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.room__view) :global(.room__photo) {
		aspect-ratio: 1;
	}
	.room__caption {
		margin-block-start: var(--so-space-sm);
	}
	.room__panorama,
	.room__details {
		--room-detail-width: 60;
		margin-block-start: var(--so-space-2xl);
	}
	.room__details,
	.room__copy,
	.room__groups,
	.room__list,
	.room__gallery {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-xl);
	}
	:where(.room__copy) :global(.room__body) {
		max-inline-size: min(56ch, var(--so-container-reading));
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.room__groups {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
	}
	.room__group {
		margin-block-end: var(--so-space-sm);
	}
	.room__list {
		margin: 0;
		padding: 0;
		gap: var(--so-space-sm);
		list-style: none;
	}
	.room__gallery {
		gap: var(--so-space-lg);
	}
	/* On a phone the name, the view, the rate and the request share the first screen; the facts follow. */
	@media (max-width: 599.98px) {
		.room {
			padding-block-start: var(--so-space-lg);
		}
		.room__heading {
			font-size: var(--so-text-display-size);
		}
		.room__title {
			gap: var(--so-space-2xs);
			margin-block-end: var(--so-space-md);
		}
		.room__opening {
			row-gap: var(--so-space-md);
		}
		.room__summary {
			gap: var(--so-space-md);
		}
		.room__lead {
			max-inline-size: 30ch;
			font-size: var(--so-text-h3-size);
		}
		.room__offer {
			gap: var(--so-space-xs);
		}
		.room__facts {
			order: 1;
			margin-block-start: var(--so-space-md);
		}
		:where(.room__view) :global(.room__photo) {
			aspect-ratio: 4 / 3;
		}
	}
	@media (min-width: 600px) {
		.room__title {
			flex-direction: row;
			align-items: baseline;
			justify-content: space-between;
			gap: var(--so-space-lg);
			margin-block-end: var(--so-space-xl);
		}
		.room__location {
			flex: none;
			max-inline-size: 30%;
			text-align: end;
			text-wrap: balance;
		}
		:where(.room__panorama) :global(.room__bedroom) {
			aspect-ratio: 2.35 / 1;
		}
		.room__gallery {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		}
	}
	@media (min-width: 600px) and (max-width: 899.98px) {
		:where(.room__view) :global(.room__photo) {
			aspect-ratio: 3 / 2;
		}
		.room__summary:where(:has(.room__facts + .room__offer)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.room__lead-cell {
			grid-column: 1 / -1;
		}
		.room__lead {
			max-inline-size: 34ch;
		}
	}
	@media (min-width: 900px) {
		.room {
			padding-block: var(--so-space-2xl) var(--so-space-3xl);
		}
		.room__opening {
			flex-direction: row;
			align-items: center;
			column-gap: min(5vw, var(--so-space-3xl));
		}
		.room__view { flex: var(--room-split) 1 0; }
		.room__summary {
			flex: calc(12 - var(--room-split)) 1 0;
		}
		/* With no detail photograph the lead takes its place beside the practical information. */
		.room__summary:where(:only-child:has(.room__lead-cell:not(:only-child))) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		.room__lead-cell:where(.room__summary:only-child *) {
			grid-row: span 2;
		}
		.room__lead:where(.room__summary:only-child *) {
			font-size: var(--so-text-h1-size);
		}
		.room__panorama,
		.room__details {
			margin-block-start: var(--so-space-3xl);
		}
		.room__details:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--room-detail-width) / 100)) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: center;
		}
		.room__copy {
			gap: var(--so-space-2xl);
		}
		.room__copy:where(:only-child:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:where(.room__gallery:not(:only-child)) :global(.room__photo) {
			aspect-ratio: 4 / 5;
		}
	}
	@media (min-width: 1120px) {
		.room__heading:where(:not(.room__heading--long)) {
			font-size: calc(var(--so-text-display-size) * 1.55);
		}
		.room__summary {
			gap: var(--so-space-2xl);
		}
		:where(.room__view) :global(.room__photo) {
			aspect-ratio: 5 / 4;
		}
	}
</style>
