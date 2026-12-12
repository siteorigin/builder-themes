<script>
	/**
	 * Contact details: how to reach a practice, in a hairline list. Each method (phone, email, address) has a line icon,
	 * a small label and its value, which is a tel:, mailto: or map link where it has one. Opening hours are rows of day
	 * and time kept together under their own label, and an optional directions link follows. Anything absent is left out
	 * rather than shown empty. An intro (eyebrow, heading, supporting copy and an optional action) hangs in a rail
	 * beside them from desktop.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Contact details',
		headingLevel = 'h2',
		lead = 'Call, email or call in. We usually reply within one working day.',
		items,
		hoursLabel = 'Opening hours',
		hours,
		directionsLabel = '',
		directionsLink = null,
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const words = (value) => (value && (typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	const methods = $derived((Array.isArray(items) ? items : []).filter((item) => has(words(item?.value))));
	const rows = $derived((Array.isArray(hours) ? hours : []).filter((row) => has(words(row?.day)) && has(words(row?.time))));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || has(actionLabel));
	const directions = $derived(has(words(directionsLabel)) && has(directionsLink));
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

<!-- An email address may break after its @ and before each dot, never mid-word; the text stays the same to copy or hear. -->
{#snippet address(value, link)}{#if emailish(value, link)}{#each String(value).split(/(?<=@)|(?=\.)/) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else}{value}{/if}{/snippet}

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['contact__content', so_o?.content]}>
				{#if has(eyebrow) || has(heading) || has(lead)}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="contact__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'primary' ? 'primary' : 'secondary'} class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if methods.length || rows.length || directions}
			<div class={['contact__details', so_o?.details]}>
				{#if methods.length}
					<ul class={['contact__list', so_o?.list]}>
						{#each items ?? [] as item (item.id)}
							{#if methods.includes(item)}
								<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
									<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} class="contact__glyph" /></div>
									{#if has(words(item.label))}<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>{/if}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class="contact__value">{@render address(item.value, item.link)}</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if rows.length}
					<div class={['contact__hours', so_o?.hours]}>
						{#if has(hoursLabel)}<p data-so-text={so_text?.('hoursLabel')} class="contact__hours-label" id={uid + '-hours'}>{hoursLabel}</p>{/if}
						<dl class="contact__rows" aria-labelledby={has(hoursLabel) ? uid + '-hours' : undefined}>
							{#each rows as row (row.id)}
								<div class="contact__row">
									<dt data-so-text={so_text?.('hours.day', row.id)} class="contact__day">{row.day}</dt>
									<dd data-so-text={so_text?.('hours.time', row.id)} class="contact__time"><bdi>{#each ranges(row.time) as part, i (i)}{#if i % 2}<span class="contact__range">{part}</span>{:else}{part}{/if}{/each}</bdi></dd>
								</div>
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

<style>
	:where(.contact) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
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
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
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
		margin-block-end: var(--so-space-2xl);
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
	.contact__lead {
		max-width: 34em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.contact__inner {
		--contact-split: 5;
		display: grid;
		gap: var(--so-space-xl);
	}
	.contact__content {
		min-width: 0;
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.contact__intro {
		margin-block-end: 0;
	}
	.contact__details {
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
		grid-template-columns: 2.25rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	/* The icon on the theme's accent-washed tile, as in the practical facts panel: the same mark wherever practical
	   facts are listed. */
	.contact__icon {
		grid-row: span 2;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--so-color-brand-strong) 12%, transparent);
		color: var(--so-color-brand-strong);
	}
	/* The mark a little over the text's size, sized on its own box rather than the tile's type. */
	:where(.contact__icon) :global(.contact__glyph) {
		inline-size: 1.375em;
		block-size: 1.375em;
	}
	:where(.contact--tone-inverse) .contact__icon {
		background: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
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
	.contact__range {
		white-space: nowrap;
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

	@media (min-width: 1024px) {
		.contact__inner:where(:has(> .contact__content + .contact__details)) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: start;
		}
	}
</style>
