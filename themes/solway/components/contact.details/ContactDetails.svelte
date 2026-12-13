<script>
	/**
	 * Contact details: how to reach a practice, in a hairline list. Each method (phone, email, address) has a line icon,
	 * a small label and its value, which is a tel:, mailto: or map link where it has one. Opening hours are rows of day
	 * and time kept together under their own label, and an optional directions link follows. Anything absent is left out
	 * rather than shown empty. An intro (eyebrow, heading, supporting copy and an optional action) hangs in a rail
	 * beside them from desktop.
	 *
	 * Columns sets the intro above, then the methods and the hours side by side. Hours on a card is an opening for a
	 * contact page: the intro and the methods on the page's own ground, the hours on the visit card over a panel of the
	 * opening colour, and a picture of the place, where there is one, stands behind it. Large sets the first method (a number to call) at the size of a headline, for a business that
	 * answers its phone, with the rest beneath it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Contact details',
		headingLevel = 'h2',
		lead = 'Call or email to arrange a visit. You’ll find us on Harbour Lane, opposite the library.',
		items,
		showIcons = true,
		hoursLabel = 'Opening hours',
		hours,
		hoursStyle = 'auto',
		directionsLabel = '',
		directionsLink = null,
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
		actionOn = 'always',
		image = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	const methods = $derived((Array.isArray(items) ? items : []).filter((item) => has(words(item?.value))));
	const rows = $derived((Array.isArray(hours) ? hours : []).filter((row) => has(words(row?.day)) && has(words(row?.time))));
	const action = $derived(has(actionLabel) && has(actionLink));
	const copy = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasIntro = $derived(copy || action);
	const directions = $derived(has(words(directionsLabel)) && has(directionsLink));
	const pictured = $derived(Boolean(image?.assetId || image?.src));
	// Only split the details when both sides of the layout have content.
	const panel = $derived(variant_layout === 'panel' && (copy || methods.length || directions) && (pictured || rows.length));
	const columns = $derived(rows.length && (variant_layout === 'large' ? methods.length > 1 : variant_layout === 'columns' && methods.length));
	const uid = $props.id();
	/**
	 * A clock range: a time ("9", "9am", "10 am", "8:00", "8.30 pm"), a dash or "to", and another time. Split on it, a
	 * day's hours alternate between the words around the ranges and the ranges themselves.
	 */
	const CLOCK_RANGE =
		/((?<![\p{N}:.])\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?(?:[ \u00a0\u202f]?[AaPp]\.?[Mm]\.?)?(?:[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*|[ \t\u00a0\u202f]+to[ \t\u00a0\u202f]+)\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?(?:[ \u00a0\u202f]?[AaPp]\.?[Mm]\.?)?(?![\p{L}\p{N}:]))/u;
	const ranges = (time) => String(time).trim().split(CLOCK_RANGE);
	/** An email address: a mailto: link, or one word with an @ in it. */
	const emailish = (value, link) => String(link?.href ?? '').startsWith('mailto:') || /^[^\s@]+@[^\s@]+$/.test(words(value));
</script>

<!-- Keep a phone number in dialling order on right-to-left pages. An address breaks at its @ first. -->
{#snippet address(value, link)}{#if emailish(value, link)}{#each String(value).split(/(?<=@)/) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else}{value}{/if}{/snippet}

{#if hasIntro || methods.length || rows.length || directions || pictured || so_editing}
<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, pictured && 'contact--pictured', panel && 'contact--paired', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['contact__content', so_o?.content]}>
				{#if copy}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="contact__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if action && actionOn === 'phone'}
					<div class="contact__phone"><SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={so_o?.action}>{actionLabel}</SoLink></div>
				{:else if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if methods.length || rows.length || directions || pictured}
			<div class={['contact__details', columns && 'contact__details--columns', so_o?.details]}>
				{#if methods.length}
					<ul role="list" class={['contact__list', so_o?.list]}>
						{#each items ?? [] as item (item.id)}
							{#if methods.includes(item)}
								<li class={['contact__method', words(item.value).length > 24 && 'contact__method--long', so_o?.method, so_oi?.[item.id]?.method]}>
									{#if showIcons && has(item.icon)}
										<div aria-hidden="true" class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} class="contact__glyph" /></div>
									{/if}
									{#if has(words(item.label))}<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>{/if}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class="contact__value">
										<bdi dir={item.link?.href?.startsWith('tel:') || emailish(item.value, item.link) ? 'ltr' : 'auto'}>{@render address(item.value, item.link)}</bdi>
									</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if pictured}
					<figure class={['contact__figure', so_o?.figure]}>
						<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 50vw, 100vw" frame={so_px?.media} class={['contact__media', so_o?.media]} />
					</figure>
				{/if}
				{#if rows.length}
					<div class={[
						'contact__hours',
						variant_layout === 'panel' && 'so-surface',
						variant_layout === 'columns' && so_o?.hoursColumn,
						hoursStyle === 'stack' && 'contact__hours--stack',
						so_o?.hours,
					]}>
						{#if has(hoursLabel)}<p data-so-text={so_text?.('hoursLabel')} class="contact__hours-label" id={uid + '-hours'}>{hoursLabel}</p>{/if}
						<dl class="contact__rows" aria-labelledby={has(hoursLabel) ? uid + '-hours' : undefined}>
							{#each hours ?? [] as row (row.id)}
								{#if rows.includes(row)}
									<div class={['contact__row', so_o?.hoursRow, so_oi?.[row.id]?.hoursRow]}>
										<dt data-so-text={so_text?.('hours.day', row.id)} class="contact__day">{row.day}</dt>
										<dd data-so-text={so_text?.('hours.time', row.id)} class="contact__time"><bdi>{#each ranges(row.time) as part, i (i)}{#if i % 2}<span class="contact__range">{part}</span>{:else}{part}{/if}{/each}</bdi></dd>
									</div>
								{/if}
							{/each}
						</dl>
					</div>
				{/if}
				{#if directions}
					<SoLink data-so-text={so_text?.('directionsLabel')} link={directionsLink} appearance="link" class={['contact__directions', so_o?.directions]}>{directionsLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.contact) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.contact--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
	}
	:where(.contact--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.contact {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.contact__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.contact__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.contact__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.contact__eyebrow:where(.contact--tone-opening .contact__eyebrow) {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	.contact__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.contact__lead {
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.contact__inner {
		--contact-split: 5;
		--contact-panel-shift: 0;
		display: grid;
		gap: var(--so-space-xl);
	}
	.contact__content {
		min-width: 0;
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xl);
	}
	.contact__details {
		--contact-methods-split: 6;
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xl);
		min-width: 0;
	}

	/* The methods: a closed hairline list, icon at the start, label over value. */
	.contact__list {
		display: grid;
		width: 100%;
		border-block-start: 1px solid var(--sx-rule);
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(2.25rem, max-content) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	.contact__method:where(:not(:has(> .contact__icon))) {
		grid-template-columns: minmax(0, 1fr);
	}
	.contact__icon {
		grid-row: span 2;
		display: grid;
		place-items: center;
		width: 1.5rem;
		max-width: 3rem;
		height: 1.5rem;
		color: var(--so-color-brand);
	}
	/* The mark a little over the text's size, sized on its own box rather than the tile's type. */
	:where(.contact__icon) :global(.contact__glyph) {
		inline-size: 1.5rem;
		block-size: 1.5rem;
	}
	:where(.contact--tone-inverse) .contact__icon {
		color: var(--so-color-accent);
	}
	.contact__label {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* Values at reading weight; a number to call or an address to write to keeps the weight of a thing to tap. As wide
	   as its words and at the line's start, so a number set left to right still starts where the page's lines do. */
	:global(.contact__value) {
		display: block;
		justify-self: start;
		padding-block: var(--so-space-xs);
		overflow-wrap: anywhere;
	}
	:global(.contact__value:where([href^='tel:'], [href^='mailto:'])) {
		font-weight: var(--so-text-button-weight);
	}
	:global(a.contact__value) {
		min-height: 2.75rem;
		box-sizing: border-box;
		margin-block-end: calc(var(--so-space-xs) * -1);
	}

	/* The hours: day and time kept together on each row, times set in tabular figures. */
	.contact__hours {
		width: 100%;
		min-width: 0;
		container: contact-hours / inline-size;
	}
	.contact__hours-label {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.contact__rows {
		border-block-start: 1px solid var(--sx-rule);
	}
	/* Day and times keep their sides on every row: a long day wraps within its own column, so the times stay one
	   right-aligned column down the list. The day always keeps a fair share of the row; hours with more to say wrap
	   between their words, and each range of times ("10 am–2 pm") stays on one line. */
	.contact__row {
		display: grid;
		grid-template-columns: minmax(min(9rem, 40%), 1fr) minmax(min-content, max-content);
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
		font-variant-numeric: tabular-nums;
	}
	.contact__day {
		font-weight: var(--so-text-button-weight);
	}
	.contact__time {
		margin: 0;
		color: var(--sx-quiet);
		text-align: end;
	}
	:where(.contact__hours--stack) .contact__row {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	:where(.contact__hours--stack) .contact__time {
		text-align: start;
	}
	.contact__range {
		display: inline-block;
		max-inline-size: 100%;
	}
	/* Too narrow for two fair columns (a phone, a sidebar): each row's times sit under its day, at the line's start. */
	@container contact-hours (max-width: 21rem) {
		.contact__row {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0;
		}
		.contact__time {
			text-align: start;
		}
	}
	:global(.contact__directions) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-weight: var(--so-text-button-weight);
	}

	.contact__icon:where(.contact--tone-opening .contact__icon) {
		color: inherit;
	}

	/* Large: the first method is the headline of the section; its label sits over it and its icon steps aside. */
	:where(.contact--layout-large) .contact__list {
		border-block-start: 0;
	}
	.contact__method:where(.contact--layout-large .contact__method:first-child) {
		display: block;
		padding-block-start: 0;
	}
	.contact__icon:where(.contact--layout-large .contact__method:first-child .contact__icon) {
		display: none;
	}
	:where(.contact--layout-large .contact__method:first-child) :global(.contact__value) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: tabular-nums;
	}

	/* Allow an email or a street address to lead without turning its words into a column of fragments. */
	:where(.contact--layout-large .contact__method--long:first-child) :global(.contact__value) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The picture of the place: a frame of its own, the hours' card crossing its foot where they are on one. */
	.contact__figure {
		width: 100%;
		margin: 0;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:where(.contact__figure) :global(.contact__media) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.contact__hours:where(.contact--layout-panel .contact__figure + .contact__hours) {
		position: relative;
		width: calc(100% - 2 * var(--so-space-md));
		margin-inline: var(--so-space-md);
		margin-block-start: calc(-1 * var(--so-space-3xl));
	}

	/* Hours on a card: the visit card over a panel of the opening colour. */
	.contact__hours:where(.contact--layout-panel .contact__hours) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		padding: var(--so-space-card-inset, var(--so-space-xl));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}
	.contact__row:where(.contact--layout-panel .contact__row:last-child) {
		border-block-end: 0;
		padding-block-end: 0;
	}

	@media (min-width: 1024px) {
		/* Columns: the intro on its own row, the methods and the hours beneath it side by side. */
		.contact__details--columns {
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--contact-methods-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		/* Large: the number across the page, then the other methods down one side and the hours down the other. */
		.contact__list:where(.contact--layout-large .contact__details--columns .contact__list) {
			display: contents;
		}
		.contact__details:where(.contact--layout-large .contact__details--columns) {
			row-gap: 0;
		}
		.contact__method:where(.contact--layout-large .contact__method) {
			grid-column: 1;
			width: 100%;
		}
		.contact__method:where(.contact--layout-large .contact__method:first-child) {
			grid-column: 1 / -1;
			padding-block-end: var(--so-space-xl);
		}
		.contact__hours:where(.contact--layout-large .contact__details--columns .contact__hours) {
			grid-row: 2 / span 7;
			grid-column: 2;
			padding-block-start: var(--so-space-md);
		}
		:where(.contact__details--columns) :global(.contact__directions) {
			grid-column: 1;
		}
		.contact__figure:where(:is(.contact--layout-columns, .contact--layout-large) .contact__figure) {
			grid-column: 1 / -1;
			order: 1;
			aspect-ratio: 21 / 9;
		}
		.contact__figure:where(.contact--layout-large .contact__details--columns .contact__figure) {
			margin-block-start: var(--so-space-xl);
		}
		.contact:where(.contact--paired) {
			container: contact / inline-size;
			overflow-x: clip;
			padding-block: 0;
		}
		/* The panel layout's three parts stand on one grid: the intro over the methods, the hours beside them. */
		.contact__inner:where(.contact--paired .contact__inner) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xl);
			padding-block: var(--so-space-3xl) var(--so-space-section);
		}
		.contact__inner:where(.contact--paired .contact__inner)::before {
			content: '';
			grid-row: 1 / -1;
			grid-column: calc(8 + var(--contact-panel-shift)) / -1;
			margin-block-start: calc(-1 * var(--so-space-3xl));
			margin-inline-end: calc(-1 * (var(--so-container-gutter) + max(0px, (100cqw - var(--so-container-content)) / 2)));
			background: var(--so-color-opening, var(--so-color-surface-alt));
		}
		.contact__details:where(.contact--paired .contact__details) {
			display: contents;
		}
		.contact__content:where(.contact--paired .contact__content) {
			grid-row: 1;
			grid-column: 1 / span calc(6 + var(--contact-panel-shift));
		}
		.contact__list:where(.contact--paired .contact__list) {
			grid-row: 2;
			grid-column: 1 / span calc(6 + var(--contact-panel-shift));
			align-self: start;
		}
		.contact__hours:where(.contact--paired .contact__hours) {
			grid-row: 1 / -1;
			grid-column: calc(7 + var(--contact-panel-shift)) / -1;
			align-self: center;
			position: relative;
			margin-block-end: calc(-1 * var(--so-space-xl));
		}
		/* A picture fills the panel but for a margin of its colour, and the hours stand across its lower half. */
		.contact__inner:where(.contact--paired.contact--pictured .contact__inner) {
			min-height: 44rem;
		}
		.contact__figure:where(.contact--paired .contact__figure) {
			grid-row: 1 / -1;
			grid-column: calc(8 + var(--contact-panel-shift)) / -1;
			aspect-ratio: auto;
			width: auto;
			min-width: 0;
			height: 0;
			min-height: calc(100% + var(--so-space-3xl));
			margin-block-start: calc(-1 * var(--so-space-3xl));
			margin-inline-start: var(--so-space-xl);
			border-start-start-radius: 0;
			border-start-end-radius: 0;
		}
		.contact__hours:where(.contact--paired .contact__figure + .contact__hours) {
			align-self: end;
			width: auto;
			margin-inline: 0 var(--so-space-xl);
			margin-block-start: calc(2 * var(--so-space-3xl));
		}
		:where(.contact--paired) :global(.contact__directions) {
			grid-row: 3;
			align-self: start;
			justify-self: start;
			grid-column: 1 / span calc(6 + var(--contact-panel-shift));
		}

		.contact__inner:where(.contact--layout-default .contact__inner:has(> .contact__content + .contact__details):not(:has(.contact__phone:only-child))) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: start;
		}
	}
	/* A button only a phone shows: its form is further down there than on a wide page. */
	@media (min-width: 768px) {
		.contact__phone,
		.contact__content:where(:has(> .contact__phone:only-child)),
		.contact:where(:has(> .contact__inner > .contact__content:only-child > .contact__phone:only-child)) {
			display: none;
		}
	}
</style>
