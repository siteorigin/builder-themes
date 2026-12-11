<script>
	/**
	 * The visiting facts in one band, set like the foot of a printed menu: where (the address and a directions link),
	 * when (the hours as a list, closed days written out) and what next (one action, outlined: the strip sits
	 * under a hero or a header that already owns the page's one filled action). Three columns divided by dotted
	 * rules on a wide screen, stacked on a phone with the hours first after the address. The `stop` layout leads with
	 * the heading as the place and time of a food truck's next stop. It never says whether the place is open now.
	 * Without a heading of its own (on a visit page, under the page's title and its double rule) the columns open on a
	 * single hairline, so two masthead rules never stack, and their titles can step up a level (labelLevel).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Visit us',
		heading = 'Come in, or ring ahead',
		headingLevel = 'h2',
		labelLevel = 'h3',
		addressHeading = 'Find us',
		address = '14 Juniper Lane, Harbour Quarter',
		addressNote = 'Entrance on the side street, opposite the bakery.',
		addressLabel = '',
		addressLink = { type: 'none', target: '' },
		hoursHeading = 'Opening hours',
		hours = [],
		hoursNote = 'Times are local. Holiday hours are posted a week ahead.',
		contactHeading = 'Reserve a table',
		contactText = 'Walk-ins welcome; tables are held for 15 minutes.',
		phone = '',
		phoneLink = { type: 'none', target: '' },
		primaryLabel = '',
		primaryLink = { type: 'none', target: '' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={['visit', 'so-section', `visit--tone-${variant_tone}`, `visit--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	<div class={['visit__container', so_o?.container]}>
		{#if has(eyebrow) || has(heading)}
			<div class={['visit__head', so_o?.head]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['visit__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['visit__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		<div class={['visit__grid', so_o?.grid]}>
			<div class={['visit__col', 'visit__where', so_o?.where]}>
				{#if has(addressHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('addressHeading')} class="visit__label">{addressHeading}</svelte:element>{/if}
				{#if has(address)}<address data-so-text={so_text?.('address')} class={['visit__address', so_o?.address]}>{address}</address>{/if}
				{#if has(addressNote)}<p data-so-text={so_text?.('addressNote')} class="visit__note">{addressNote}</p>{/if}
				{#if has(addressLink) && has(addressLabel)}
					<SoLink data-so-text={so_text?.('addressLabel')} link={addressLink} appearance="link" class="visit__link">{addressLabel}</SoLink>
				{/if}
			</div>
			<div class={['visit__col', 'visit__when', so_o?.when]}>
				{#if has(hoursHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('hoursHeading')} class="visit__label">{hoursHeading}</svelte:element>{/if}
				{#if has(hours)}
					<dl class="visit__hours">
						{#each hours as item (item.id)}
							<div class={['visit__hours-row', so_o?.['hours-row'], so_oi?.[item.id]?.['hours-row']]}>
								<dt data-so-text={so_text?.('hours.days', item.id)}>{item.days}</dt>
								<dd data-so-text={so_text?.('hours.time', item.id)}>{item.time}</dd>
							</div>
						{/each}
					</dl>
				{/if}
				{#if has(hoursNote)}<p data-so-text={so_text?.('hoursNote')} class="visit__note">{hoursNote}</p>{/if}
			</div>
			<div class={['visit__col', 'visit__next', so_o?.next]}>
				{#if has(contactHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('contactHeading')} class="visit__label">{contactHeading}</svelte:element>{/if}
				{#if has(contactText)}<p data-so-text={so_text?.('contactText')} class="visit__text">{contactText}</p>{/if}
				{#if has(phoneLink) && has(phone)}
					<SoLink data-so-text={so_text?.('phone')} link={phoneLink} appearance="link" class="visit__link visit__phone">{phone}</SoLink>
				{/if}
				{#if has(primaryLink) && has(primaryLabel)}
					<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="secondary" class={['visit__action', so_o?.action]}>{primaryLabel}</SoLink>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.visit {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.visit:where(.visit--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.visit:where(.visit--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.visit__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The head: a small eyebrow over a modest display heading, like the title block of a printed menu. */
	.visit__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.visit__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.visit--tone-inverse) .visit__eyebrow {
		color: var(--so-color-accent);
	}
	.visit__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
		max-width: 28ch;
	}

	/* The masthead rule over the columns: 2 px ink over a 1 px hairline. */
	.visit__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 2px solid currentColor;
		padding-block-start: 0;
		position: relative;
	}
	.visit__grid::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-start: 4px;
		border-block-start: 1px solid var(--so-color-border);
	}
	.visit__col {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-lg);
		border-block-start: 1px dotted var(--so-color-border);
	}
	.visit__where {
		border-block-start: 0;
		padding-block-start: var(--so-space-xl);
	}
	:where(.visit--tone-inverse) .visit__col {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
	}
	:where(.visit--tone-inverse) .visit__grid::before {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
	}
	/* No heading over it (a visit page, under the title's double rule): the columns open on one hairline instead. */
	.visit__grid:where(:first-child) {
		border-block-start: 1px solid var(--so-color-border);
	}
	.visit__grid:where(:first-child)::before {
		content: none;
	}
	:where(.visit--tone-inverse) .visit__grid:where(:first-child) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
	}

	.visit__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.visit--tone-inverse) .visit__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}

	/* The address and the next step's words are set in the display face, a size up from the body. */
	.visit__address {
		font-style: normal;
		white-space: pre-line;
		font-family: var(--so-text-h3-family, var(--so-font-display));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.visit__text {
		max-width: 34ch;
	}
	.visit__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		max-width: 38ch;
	}
	:where(.visit--tone-inverse) .visit__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}

	/* Hours: day on the start, time on the end of one row, tabular numerals so a column of times lines up. */
	.visit__hours {
		display: grid;
		width: 100%;
		margin: 0;
	}
	.visit__hours-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-2xs, 0.3rem);
		border-block-end: 1px dotted var(--so-color-border);
		font-variant-numeric: tabular-nums;
	}
	:where(.visit--tone-inverse) .visit__hours-row {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
	}
	.visit__hours dt {
		font-weight: 600;
	}
	.visit__hours dd {
		margin: 0;
		text-align: end;
	}

	/* Links and the action fill a 44 px target. */
	:where(.visit__col) :global(.visit__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		font-weight: 600;
	}
	:where(.visit__col) :global(.visit__action) {
		margin-block-start: var(--so-space-xs);
	}

	/* The stop layout: the heading is the place and time, large, and the first column is the widest. */
	:where(.visit--layout-stop) .visit__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		max-width: 20ch;
	}

	@media (min-width: 52rem) {
		.visit__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.visit__col {
			border-block-start: 0;
			padding-block: var(--so-space-xl) var(--so-space-md);
			padding-inline: var(--so-space-lg);
			border-inline-start: 1px dotted var(--so-color-border);
		}
		.visit__where {
			padding-block-start: var(--so-space-xl);
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.visit--tone-inverse) .visit__col {
			border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		}
		:where(.visit--layout-stop) .visit__grid {
			grid-template-columns: minmax(0, 1.4fr) repeat(2, minmax(0, 1fr));
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		:where(.visit__col) :global(.visit__link) {
			transition: color 160ms ease;
		}
	}
</style>
