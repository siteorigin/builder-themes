<script>
	/**
	 * The visiting facts in one band, set like the foot of a printed menu: where (the address and a directions link),
	 * when (the hours as a list, closed days written out) and what next (one action, outlined: the strip sits
	 * under a hero or a header that already owns the page's one filled action). Three columns divided by dotted
	 * rules on a wide screen, stacked on a phone with the hours first after the address. The `stop` layout leads with
	 * the heading as the place and time of a food truck's next stop. It never says whether the place is open now.
	 * The `bag` layout is for a bakery: the next step is printed on one large paper bag with a saw-tooth mouth, its picture
	 * showing through an oval window and the address on the fold at its foot, the hours and the way there under it.
	 * The `counter` layout is a bakery's counter with a low end: the picture stands on it, its worktop steps down towards the
	 * end of the page, and the address, the hours and the way in are written on its front, the way in at the low end. The
	 * picture is one taken straight on of a counter that steps down at five eighths of its width; with none, the step is drawn.
	 * The `linen` layout is a place laid for the visitor: the cloth in the picture hangs over the edge of the table and runs
	 * on down the page, its woven stripes with it, and the invitation, the hours and the address are read on it. Its picture
	 * is one whose foot is plain ivory cloth from side to side; with none, the cloth begins at its own hem.
	 * The `stall` layout is the way to the door as you walk up to it: the address and the directions on the opening's colour
	 * beside the tall flowers, the street under them, then the week and the way in on the service colour. Its picture is one
	 * of the street along its lower part, its upper part clear except for flowers on the left. An ordinary photograph
	 * can instead stand beside or below the words, keeping its natural proportions.
	 * Without a heading of its own (on a visit page, under the page's title and its double rule) the columns open on a
	 * single hairline, so two masthead rules never stack, and their titles can step up a level (labelLevel).
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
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
		hours,
		hoursNote = 'Times are local. Holiday hours are posted a week ahead.',
		contactHeading = 'Reserve a table',
		contactText = 'Walk in when there’s room. We hold reserved tables for 15 minutes.',
		phone = '',
		phoneLink = { type: 'none', target: '' },
		primaryLabel = '',
		primaryLink = { type: 'none', target: '' },
		secondaryLabel = '',
		secondaryLink = { type: 'none', target: '' },
		image = { assetId: null, alt: '' },
		streetPhoto = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	// A column shows only with something under its title: an owner who fills in the address alone gets the address,
	// not an hours title over nothing. In the editor every column keeps its place, so each can be filled in.
	const hasDirections = $derived(has(addressNote) || (has(addressLink) && has(addressLabel)));
	const hasWhere = $derived(has(address) || hasDirections);
	// The hours a visitor sees: a row with neither days nor time is left out, and a note alone (about times that are
	// not there) does not make a column.
	// Each layout iterates the original hours here in the markup, so the editor can pick and restyle one row.
	const listed = (item) => so_editing || has(item?.days) || has(item?.time);
	const hasWhen = $derived((hours ?? []).some(listed));
	const hasNext = $derived(
		has(contactText) || has(phone) || (has(primaryLink) && has(primaryLabel)) ||
		(variant_layout === 'linen' && has(secondaryLink) && has(secondaryLabel))
	);
	const filled = $derived(variant_layout === 'bag' || variant_layout === 'linen');
	const showWhere = $derived(hasWhere || !!so_editing);
	const showWhen = $derived(hasWhen || !!so_editing);
	const showNext = $derived(hasNext || !!so_editing);
	const count = $derived([showWhere, showWhen, showNext].filter(Boolean).length);
</script>

{#snippet masthead()}
	{#if has(eyebrow) || has(heading)}
		<div class={['visit__head', so_o?.head]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['visit__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['visit__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet telephone()}
	{#if has(phone)}
		<SoLink data-so-text={so_text?.('phone')} link={phoneLink} appearance={has(phoneLink) ? 'link' : 'plain'} class={['visit__link', 'visit__phone', so_o?.phone]}>{phone}</SoLink>
	{/if}
{/snippet}

{#snippet action()}
	{#if has(primaryLabel)}
		<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance={filled ? 'primary' : 'secondary'} class={['visit__action', so_o?.action]}>{primaryLabel}</SoLink>
	{/if}
{/snippet}

{#snippet directions()}
	{#if has(addressLabel)}
		<SoLink data-so-text={so_text?.('addressLabel')} link={addressLink} appearance="text" class={['visit__link', so_o?.directions]}>{addressLabel}</SoLink>
	{/if}
{/snippet}

{#snippet secondAction()}
	{#if variant_layout === 'linen' && has(secondaryLabel)}
		<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['visit__link', so_o?.secondAction]}>{secondaryLabel}</SoLink>
	{/if}
{/snippet}

<!-- With no column filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if variant_layout === 'bag' && (count || has(heading) || so_editing)}
<section class={['visit', 'so-section', `visit--tone-${variant_tone}`, 'visit--layout-bag', so_o?.root, className]} id={so_id}>
	<div class={['visit__container', so_o?.container]}>
		<div class={['visit__grid', 'visit__bag', so_o?.grid]}>
			{@render masthead()}
			{#if has(image)}<div class="visit__window"><SoImage {image} sizes="(min-width: 768px) 24rem, 60vw" class={['visit__picture', so_o?.picture]} /></div>{/if}
			{#if showNext}
				<div class={['visit__offer', so_o?.next]}>
					{#if has(contactHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('contactHeading')} class="visit__label">{contactHeading}</svelte:element>{/if}
					{#if has(contactText)}<p data-so-text={so_text?.('contactText')} class={['visit__text', so_o?.contactText]}>{contactText}</p>{/if}
					{@render action()}
					{@render telephone()}
				</div>
			{/if}
			{#if has(address)}
				<div class="visit__fold"><address data-so-text={so_text?.('address')} class={['visit__address', so_o?.address]}>{address}</address></div>
			{/if}
		</div>
		{#if hasDirections || showWhen}
			<div class="visit__after">
				{#if showWhen}
					<div class={['visit__when', so_o?.when]}>
						{#if has(hoursHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('hoursHeading')} class="visit__label">{hoursHeading}</svelte:element>{/if}
						{#if hasWhen}
							<dl class="visit__hours">
								{#each hours ?? [] as item (item.id)}
									{#if listed(item)}
										<div class={['visit__hours-row', so_o?.['hours-row'], so_oi?.[item.id]?.['hours-row']]}>
											<dt data-so-text={so_text?.('hours.days', item.id)}>{item.days}</dt>
											<dd data-so-text={so_text?.('hours.time', item.id)}>{item.time}</dd>
										</div>
									{/if}
								{/each}
							</dl>
						{/if}
						{#if has(hoursNote)}<p data-so-text={so_text?.('hoursNote')} class="visit__note">{hoursNote}</p>{/if}
					</div>
				{/if}
				{#if hasDirections || so_editing}
					<div class={['visit__there', so_o?.where]}>
						{#if has(addressNote)}<p data-so-text={so_text?.('addressNote')} class="visit__text">{addressNote}</p>{/if}
						{@render directions()}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{:else if variant_layout === 'counter' && (count || has(heading) || so_editing)}
<section class={['visit', 'so-section', `visit--tone-${variant_tone}`, 'visit--layout-counter', so_o?.root, className]} id={so_id}>
	{@render masthead()}
	<div class={['visit__top', !has(image) && 'visit__top--bare']}>
		{#if has(image)}<SoImage {image} eager sizes="100vw" class="visit__picture" />{/if}
	</div>
	<div class="visit__front">
		<div class={['visit__container', so_o?.container]}>
			<div class={['visit__grid', 'visit__panels', so_o?.grid]}>
				{#if has(address) || so_editing}
					<address data-so-text={so_text?.('address')} class={['visit__address', so_o?.address]}>{address}</address>
				{/if}
				{#if showWhen}
					<div class={['visit__when', so_o?.when]}>
						{#if has(hoursHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('hoursHeading')} class="visit__label">{hoursHeading}</svelte:element>{/if}
						{#if hasWhen}
							<dl class="visit__hours">
								{#each hours ?? [] as item (item.id)}
									{#if listed(item)}
										<div class={['visit__hours-row', so_o?.['hours-row'], so_oi?.[item.id]?.['hours-row']]}>
											<dt data-so-text={so_text?.('hours.days', item.id)}>{item.days}</dt>
											<dd data-so-text={so_text?.('hours.time', item.id)}>{item.time}</dd>
										</div>
									{/if}
								{/each}
							</dl>
						{/if}
						{#if has(hoursNote)}<p data-so-text={so_text?.('hoursNote')} class="visit__note">{hoursNote}</p>{/if}
					</div>
				{/if}
				{#if hasDirections || showNext}
					<div class="visit__low">
						{#if hasDirections || so_editing}
							<div class={['visit__where', so_o?.where]}>
								{#if has(addressHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('addressHeading')} class="visit__label">{addressHeading}</svelte:element>{/if}
								{#if has(addressNote)}<p data-so-text={so_text?.('addressNote')} class="visit__said">{addressNote}</p>{/if}
								{@render directions()}
							</div>
						{/if}
						{#if showNext}
							<div class={['visit__next', so_o?.next]}>
								{#if has(contactHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('contactHeading')} class="visit__label">{contactHeading}</svelte:element>{/if}
								{#if has(contactText)}<p data-so-text={so_text?.('contactText')} class={['visit__text', so_o?.contactText]}>{contactText}</p>{/if}
								{@render telephone()}
								{@render action()}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</div>
</section>
{:else if variant_layout === 'stall' && (count || has(heading) || so_editing)}
<section class={['visit', 'so-section', `visit--tone-${variant_tone}`, 'visit--layout-stall', so_o?.root, className]} id={so_id}>
	<div class={['visit__street', !has(image) && 'visit__street--bare', streetPhoto && has(image) && 'visit__street--photo']}>
		<div class={['visit__sign', so_o?.where]}>
			{@render masthead()}
			{#if has(address) || so_editing}
				<address data-so-text={so_text?.('address')} class={['visit__address', so_o?.address]}>{address}</address>
			{/if}
			{@render directions()}
		</div>
		{#if has(image)}<SoImage {image} eager sizes={streetPhoto ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 100vw, 190vw'} class="visit__picture" />{/if}
	</div>
	<div class="visit__front">
		<div class={['visit__container', so_o?.container]}>
			<div class={['visit__grid', 'visit__panels', so_o?.grid]}>
				{#if showWhen}
					<div class={['visit__when', so_o?.when]}>
						{#if has(hoursHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('hoursHeading')} class="visit__label">{hoursHeading}</svelte:element>{/if}
						{#if hasWhen}
							<dl class="visit__hours">
								{#each hours ?? [] as item (item.id)}
									{#if listed(item)}
										<div class={['visit__hours-row', so_o?.['hours-row'], so_oi?.[item.id]?.['hours-row']]}>
											<dt data-so-text={so_text?.('hours.days', item.id)}>{item.days}</dt>
											<dd data-so-text={so_text?.('hours.time', item.id)}>{item.time}</dd>
										</div>
									{/if}
								{/each}
							</dl>
						{/if}
						{#if has(hoursNote)}<p data-so-text={so_text?.('hoursNote')} class="visit__note">{hoursNote}</p>{/if}
					</div>
				{/if}
				{#if has(addressNote) || so_editing}
					<div class="visit__way">
						{#if has(addressHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('addressHeading')} class="visit__label">{addressHeading}</svelte:element>{/if}
						{#if has(addressNote)}<p data-so-text={so_text?.('addressNote')} class="visit__said">{addressNote}</p>{/if}
					</div>
				{/if}
				{#if showNext}
					<div class={['visit__next', so_o?.next]}>
						{#if has(contactHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('contactHeading')} class="visit__label">{contactHeading}</svelte:element>{/if}
						{#if has(contactText)}<p data-so-text={so_text?.('contactText')} class={['visit__text', so_o?.contactText]}>{contactText}</p>{/if}
						{@render telephone()}
						{@render action()}
					</div>
				{/if}
			</div>
		</div>
	</div>
</section>
{:else if variant_layout === 'linen' && (count || has(heading) || so_editing)}
<section class={['visit', 'so-section', `visit--tone-${variant_tone}`, 'visit--layout-linen', so_o?.root, className]} id={so_id}>
	<div class={['visit__container', so_o?.container]}>
		<div class={['visit__grid', 'visit__cloth', !has(image) && 'visit__cloth--bare', so_o?.grid]}>
			{#if has(image)}<SoImage {image} sizes="(min-width: 768px) 42rem, 100vw" class={['visit__picture', so_o?.picture]} />{/if}
			{@render masthead()}
			{#if showWhen}
				<div class={['visit__when', so_o?.when]}>
					{#if has(hoursHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('hoursHeading')} class="visit__label">{hoursHeading}</svelte:element>{/if}
					{#if hasWhen}
						<dl class="visit__hours">
							{#each hours ?? [] as item (item.id)}
								{#if listed(item)}
									<div class={['visit__hours-row', so_o?.['hours-row'], so_oi?.[item.id]?.['hours-row']]}>
										<dt data-so-text={so_text?.('hours.days', item.id)}>{item.days}</dt>
										<dd data-so-text={so_text?.('hours.time', item.id)}>{item.time}</dd>
									</div>
								{/if}
							{/each}
						</dl>
					{/if}
					{#if has(hoursNote)}<p data-so-text={so_text?.('hoursNote')} class="visit__note">{hoursNote}</p>{/if}
				</div>
			{/if}
			{#if showNext}
				<div class={['visit__next', so_o?.next]}>
					{#if has(contactHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('contactHeading')} class="visit__label">{contactHeading}</svelte:element>{/if}
					{@render action()}
					{#if has(contactText)}<p data-so-text={so_text?.('contactText')} class={['visit__text', so_o?.contactText]}>{contactText}</p>{/if}
					{@render telephone()}
					{@render secondAction()}
				</div>
			{/if}
			{#if showWhere}
				<div class={['visit__where', so_o?.where]}>
					{#if has(addressHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('addressHeading')} class="visit__label">{addressHeading}</svelte:element>{/if}
					{#if has(address)}<address data-so-text={so_text?.('address')} class={['visit__address', so_o?.address]}>{address}</address>{/if}
					{#if has(addressNote)}<p data-so-text={so_text?.('addressNote')} class="visit__text">{addressNote}</p>{/if}
					{@render directions()}
				</div>
			{/if}
		</div>
	</div>
</section>
{:else if !['bag', 'counter', 'stall', 'linen'].includes(variant_layout) && (count || so_editing)}
<section class={['visit', 'so-section', `visit--tone-${variant_tone}`, `visit--layout-${variant_layout}`, `visit--cols-${count}`, so_o?.root, className]} id={so_id}>
	<div class={['visit__container', so_o?.container]}>
		{@render masthead()}
		{#if count}
		<div class={['visit__grid', so_o?.grid]}>
			{#if showWhere}
			<div class={['visit__col', 'visit__where', so_o?.where]}>
				{#if has(addressHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('addressHeading')} class="visit__label">{addressHeading}</svelte:element>{/if}
				{#if has(address)}<address data-so-text={so_text?.('address')} class={['visit__address', so_o?.address]}>{address}</address>{/if}
				{#if has(addressNote)}<p data-so-text={so_text?.('addressNote')} class="visit__note">{addressNote}</p>{/if}
				{@render directions()}
			</div>
			{/if}
			{#if showWhen}
			<div class={['visit__col', 'visit__when', so_o?.when]}>
				{#if has(hoursHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('hoursHeading')} class="visit__label">{hoursHeading}</svelte:element>{/if}
				{#if hasWhen}
					<dl class="visit__hours">
						{#each hours ?? [] as item (item.id)}
							{#if listed(item)}
								<div class={['visit__hours-row', so_o?.['hours-row'], so_oi?.[item.id]?.['hours-row']]}>
									<dt data-so-text={so_text?.('hours.days', item.id)}>{item.days}</dt>
									<dd data-so-text={so_text?.('hours.time', item.id)}>{item.time}</dd>
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if has(hoursNote)}<p data-so-text={so_text?.('hoursNote')} class="visit__note">{hoursNote}</p>{/if}
			</div>
			{/if}
			{#if showNext}
			<div class={['visit__col', 'visit__next', so_o?.next]}>
				{#if has(contactHeading)}<svelte:element this={labelLevel} data-so-text={so_text?.('contactHeading')} class="visit__label">{contactHeading}</svelte:element>{/if}
				{#if has(contactText)}<p data-so-text={so_text?.('contactText')} class={['visit__text', so_o?.contactText]}>{contactText}</p>{/if}
				{@render telephone()}
				{@render action()}
			</div>
			{/if}
		</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.visit {
		align-content: center;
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
		max-width: 20em;
	}

	/* The masthead rule over the columns: 2 px ink over a 1 px hairline. */
	.visit__grid {
		--visit-stop-address-weight: 14;
		--visit-bag-width: 100;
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
		inset-block-start: 3px;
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
	.visit__col:where(:first-child) {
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
		text-wrap: balance;
		font-style: normal;
		white-space: pre-line;
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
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
		padding-block: var(--so-space-xs);
		border-block-end: 1px dotted var(--so-color-border);
		font-variant-numeric: tabular-nums;
	}
	:where(.visit--tone-inverse) .visit__hours-row {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
	}
	.visit__hours dt {
		font-weight: var(--so-text-h3-weight);
	}
	/* A time keeps to the end edge, on its days' line or, under a long label, on the line below. */
	.visit__hours dd {
		margin: 0;
		margin-inline-start: auto;
		text-align: end;
	}

	/* Links and the action fill a 44 px target. A number without a destination is printed as plain ink. */
	:where(.visit) :global(.visit__link) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.visit) :global(.visit__link:where([href])) {
		min-inline-size: min(44px, 100%);
	}
	:where(.visit) :global(.visit__phone:where(:not([href]))) {
		color: inherit;
		unicode-bidi: plaintext;
	}
	:where(.visit__col) :global(.visit__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		font-weight: var(--so-text-button-weight);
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

	/* One column alone (only the address, say) keeps to a reading measure, its rule no longer than its words need. */
	:where(.visit--cols-1) .visit__grid {
		max-inline-size: var(--so-container-reading);
	}

	/* A tablet: two columns, the address and the next step down the start, the hours beside them. */
	@media (min-width: 36rem) and (max-width: 51.99rem) {
		:where(.visit--cols-2, .visit--cols-3) .visit__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.visit--cols-3) .visit__when {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		/* The start column keeps the same gutter from the dotted rule as the hours take after it. */
		:where(.visit--cols-3) :is(.visit__where, .visit__next),
		:where(.visit--cols-2) .visit__col:where(:first-child) {
			padding-inline-end: var(--so-space-lg);
		}
		:where(.visit--cols-3) .visit__when,
		:where(.visit--cols-2) .visit__col:where(:last-child) {
			border-block-start: 0;
			padding-block-start: var(--so-space-xl);
			padding-inline-start: var(--so-space-lg);
			border-inline-start: 1px dotted var(--so-color-border);
		}
		:where(.visit--tone-inverse) .visit__col {
			border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		}
	}

	@media (min-width: 52rem) {
		:where(.visit--cols-2) .visit__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.visit--cols-3) .visit__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.visit__col {
			border-block-start: 0;
			padding-block: var(--so-space-xl) var(--so-space-md);
			padding-inline: var(--so-space-lg);
			border-inline-start: 1px dotted var(--so-color-border);
		}
		.visit__col:where(:first-child) {
			padding-block-start: var(--so-space-xl);
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.visit--tone-inverse) .visit__col {
			border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		}
		:where(.visit--layout-stop.visit--cols-3) .visit__grid {
			/* The address takes its weight against ten for each of the others. */
			grid-template-columns: minmax(0, calc(100% * var(--visit-stop-address-weight) / (var(--visit-stop-address-weight) + 20))) repeat(2, minmax(0, 1fr));
		}
	}

	/*
	 * The bag: paper in the opening's own colour, a saw-tooth mouth, a darker gusset down each side and the fold at its
	 * foot. Everything printed on it keeps to the flat middle, and the bag grows with the words.
	 */
	:where(.visit--layout-bag) .visit__container {
		align-items: center;
		gap: var(--so-space-lg);
	}
	.visit__bag {
		--bag: var(--so-color-opening, var(--so-color-surface-alt));
		--bag-ink: var(--so-color-on-opening, var(--so-color-text));
		--bag-shade: color-mix(in srgb, var(--bag) 86%, var(--bag-ink));
		--bag-corner: clamp(1.75rem, 7vw, 3.5rem);
		--bag-gusset: clamp(0.6rem, 2.6vw, 1.5rem);
		--so-surface-ink: var(--so-color-opening-accent, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-opening-accent, var(--so-color-on-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-md);
		inline-size: clamp(min(17rem, 100%), calc(min(100%, 38rem) * var(--visit-bag-width) / 100), 100%);
		margin-block-start: var(--so-space-sm);
		border: 0;
		padding: var(--so-space-xl) calc(var(--bag-gusset) + var(--so-space-sm)) 0;
		background:
			linear-gradient(90deg, var(--bag-shade) var(--bag-gusset), transparent 0 calc(100% - var(--bag-gusset)), var(--bag-shade) 0),
			var(--bag);
		color: var(--bag-ink);
		text-align: center;
	}
	.visit__bag:where(*)::before {
		content: '';
		border: 0;
		position: absolute;
		inset-inline: 0;
		inset-block: auto calc(100% - 1px);
		block-size: 0.7rem;
		background: conic-gradient(from 135deg at 50% 0, var(--bag-shade) 90deg, transparent 0) 50% 0 / 1.4rem 100%;
	}
	:where(.visit__bag) .visit__head {
		align-items: center;
	}
	:where(.visit__bag) .visit__eyebrow {
		color: inherit;
	}
	:where(.visit__bag) .visit__heading {
		max-inline-size: 9em;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.86);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.visit__window {
		inline-size: 68%;
		padding: var(--so-space-2xs);
		border-radius: 50%;
		background-color: var(--bag-shade);
	}
	:where(.visit__window) :global(.visit__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 5 / 4;
		object-fit: cover;
		border-radius: 50%;
	}
	.visit__offer,
	.visit__there {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-xs);
		max-inline-size: 100%;
		text-align: center;
		text-wrap: balance;
	}
	:where(.visit__offer) .visit__label {
		color: inherit;
	}
	:where(.visit__offer, .visit__there) .visit__text {
		text-wrap: balance;
	}
	:where(.visit__offer) .visit__text {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.visit__offer, .visit__there) :global(.visit__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		font-weight: var(--so-text-button-weight);
	}
	:where(.visit__offer) :global(.visit__action) {
		margin-block-start: var(--so-space-xs);
	}
	/* The foot, folded up: its own strip of the shade with the two corners turned in. */
	.visit__fold {
		align-self: stretch;
		margin-block-start: var(--so-space-xs);
		margin-inline: calc((var(--bag-gusset) + var(--so-space-sm)) * -1);
		padding: var(--so-space-md) calc(var(--bag-corner) + var(--so-space-xs));
		background:
			linear-gradient(to top right, var(--bag) 50%, transparent 50%) 0 0 / var(--bag-corner) 100% no-repeat,
			linear-gradient(to top left, var(--bag) 50%, transparent 50%) 100% 0 / var(--bag-corner) 100% no-repeat,
			var(--bag-shade);
	}
	:where(.visit__after) {
		display: grid;
		gap: var(--so-space-md);
		inline-size: min(100%, 30rem);
	}
	:where(.visit__after) .visit__label {
		text-align: center;
	}
	:where(.visit__after) .visit__when {
		display: grid;
		gap: var(--so-space-sm);
	}
	:where(.visit__after) .visit__hours-row {
		border: 0;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.visit__after) .visit__note {
		max-inline-size: none;
		text-align: center;
		text-wrap: balance;
	}

	/*
	 * The counter: the picture from edge to edge on the opening's colour, then the counter's own front in the service
	 * colour. The front also rises over the foot of the picture as far as the step, so the drawn counter and the one in
	 * the picture are the same counter.
	 */
	.visit:where(.visit--layout-counter) {
		--counter-front: var(--so-color-service, var(--so-color-inverse));
		--counter-ink: var(--so-color-on-service, var(--so-color-on-inverse));
		--counter-step: 61.9%;
		padding-block: var(--so-space-xl) 0;
		padding-inline: 0;
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.visit--layout-counter) .visit__head {
		align-items: center;
		max-inline-size: none;
		padding-inline: var(--so-container-gutter);
		text-align: center;
	}
	:where(.visit--layout-counter) .visit__eyebrow {
		color: inherit;
	}
	:where(.visit--layout-counter) .visit__heading {
		max-inline-size: 16em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.visit__top {
		position: relative;
		margin-block-start: var(--so-space-lg);
	}
	:where(.visit__top) :global(.visit__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 1672 / 735;
		object-fit: cover;
		object-position: 50% 100%;
	}
	.visit__top::after {
		content: '';
		position: absolute;
		inset-block: 83.9% -1px;
		inset-inline: 0 auto;
		inline-size: var(--counter-step);
		background-color: var(--counter-front);
	}
	/* The photograph's high end is always on the left, whatever the direction of the type. */
	.visit__top:where(:not(.visit__top--bare):dir(rtl))::after {
		inset-inline: auto 0;
	}
	/* With no picture the step is drawn: a worktop's edge along each height. */
	.visit__top:where(.visit__top--bare) {
		block-size: clamp(3.5rem, 8vw, 6.5rem);
		border-block-end: 0.5rem solid var(--counter-front);
		box-shadow: inset 0 -2px 0 currentColor;
	}
	.visit__top:where(.visit__top--bare)::after {
		inset-block: 0 -0.5rem;
		border-block-start: 2px solid currentColor;
	}
	.visit__front {
		padding-block: var(--so-space-xl) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--counter-front);
		color: var(--counter-ink);
		--so-surface-ink: currentColor;
		--so-surface-ink-text: var(--counter-front);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	.visit__front:where(:not(:has(.visit__panels > *))) {
		display: none;
	}
	:where(.visit__front) .visit__panels {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-2xl);
		border: 0;
	}
	:where(.visit__front) .visit__address {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.visit__front) .visit__when,
	:where(.visit__front) .visit__where,
	:where(.visit__front) .visit__next {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		padding: 0;
		border: 0;
	}
	:where(.visit__front) .visit__hours {
		align-self: stretch;
	}
	:where(.visit__front) .visit__hours-row {
		padding-block: var(--so-space-xs);
		border: 0;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.visit__front) :is(.visit__label, .visit__note, .visit__text) {
		max-inline-size: 28em;
		color: inherit;
	}
	.visit__low {
		display: grid;
		gap: var(--so-space-lg);
		align-content: start;
	}
	.visit__said {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		text-wrap: pretty;
	}
	:where(.visit__front) :global(.visit__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		font-weight: var(--so-text-button-weight);
	}
	@media (min-width: 900px) {
		/* Cropped to what stands on the worktop, so the address is in the first window too. */
		:where(.visit__top) :global(.visit__picture) {
			aspect-ratio: 1672 / 545;
		}
		.visit__top:where(:not(.visit__top--bare))::after {
			inset-block-start: 78.4%;
		}
		/* The low end's words keep to the low end. */
		:where(.visit__front) .visit__panels {
			grid-template-columns: minmax(0, 5fr) minmax(0, 3fr);
		}
		:where(.visit__front) .visit__low {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.visit--layout-counter:has(.visit__top:not(.visit__top--bare)):dir(rtl)) .visit__panels {
			grid-template-columns: minmax(0, 3fr) minmax(0, 5fr);
		}
		:where(.visit--layout-counter:has(.visit__top:not(.visit__top--bare)):dir(rtl)) .visit__low {
			grid-column: 1;
		}
		:where(.visit__front) .visit__when {
			max-inline-size: 32rem;
		}
	}

	/* The stall: the address beside the flowers, on the clear part of the picture, and the street under it. */
	.visit:where(.visit--layout-stall) {
		--counter-front: var(--so-color-service, var(--so-color-inverse));
		--counter-ink: var(--so-color-on-service, var(--so-color-on-inverse));
		padding: 0;
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.visit__street {
		--street-wide: 190cqi;
		--sign-inset: 31cqi;
		container-type: inline-size;
		overflow: hidden;
	}
	.visit__sign {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-block-start: var(--so-space-lg);
		padding-inline: var(--sign-inset) var(--so-space-sm);
	}
	/* The flowers in the cutout are always on the left. Preserve the street's lettering in both
	   directions. Leave paper behind the words even if the replacement has an opaque sky. */
	.visit__sign:where(:dir(rtl)) {
		padding-inline: var(--so-container-gutter) var(--sign-inset);
	}
	.visit__sign:where(:not(.visit__street--bare *, .visit__street--photo *))::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 0;
		inset-inline: calc(var(--sign-inset) - var(--so-space-xs)) 0;
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		pointer-events: none;
	}
	.visit__sign:where(:dir(rtl))::before {
		inset-inline: 0 calc(var(--sign-inset) - var(--so-space-xs));
	}
	.visit__sign:where(.visit__street--bare *, .visit__street--photo *) {
		padding-block-end: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
	}
	:where(.visit__sign) .visit__address {
		order: -1;
		font-family: var(--so-text-h1-family);
		font-size: min(calc(var(--so-text-display-size) * 0.95), 8.4cqi);
		white-space: pre-line;
		line-height: 1.08;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.visit__sign:where(:not(:has(> *))) {
		display: none;
	}
	:where(.visit__sign) .visit__head {
		margin-block: var(--so-space-2xs) 0;
	}
	:where(.visit__sign) .visit__heading {
		font-size: min(var(--so-text-h2-size), 5.6cqi);
		line-height: 1.15;
	}
	:where(.visit__sign) :global(.visit__link) {
		min-block-size: 44px;
		color: inherit;
	}
	:where(.visit__street) :global(.visit__picture) {
		display: block;
		max-inline-size: none;
		inline-size: var(--street-wide);
		block-size: auto;
		aspect-ratio: 16 / 7;
		object-fit: cover;
		/* The clear part of the picture goes up behind the words, so the flowers stand beside them. */
		margin-block-start: calc(var(--street-wide) * 0.4375 * -0.35);
	}
	:where(.visit--layout-stall .visit__front) .visit__note {
		margin: 0;
	}
	.visit__way {
		display: grid;
		gap: var(--so-space-xs);
		align-content: start;
	}
	@media (min-width: 768px) {
		.visit__street {
			--street-wide: 100cqi;
			--sign-inset: 18cqi;
		}
		.visit__sign {
			padding-block-start: clamp(var(--so-space-lg), 2.6cqi, var(--so-space-2xl));
			padding-inline: var(--sign-inset) var(--so-container-gutter);
		}
		:where(.visit__sign) .visit__address {
			font-size: min(calc(var(--so-text-display-size) * 1.15), 5.4cqi);
			line-height: 1;
		}
		:where(.visit__street) :global(.visit__picture) {
			margin-block-start: calc(var(--street-wide) * 0.4375 * -0.37);
		}
		:where(.visit--layout-stall .visit__front) .visit__panels {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.visit--layout-stall .visit__front) .visit__when {
			grid-column: 1 / -1;
			max-inline-size: none;
		}
		:where(.visit--layout-stall .visit__front) .visit__hours {
			display: grid;
			inline-size: 100%;
			max-inline-size: none;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
			gap: var(--so-space-md) var(--so-space-lg);
		}
		:where(.visit--layout-stall .visit__front) .visit__hours-row {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			padding: 0;
		}
		.visit__hours dd:where(.visit--layout-stall *) {
			margin: 0;
			text-align: start;
			font-family: var(--so-text-h3-family);
			font-size: calc(var(--so-text-h3-size) * 1.1);
			line-height: 1.25;
			font-weight: var(--so-text-h3-weight);
		}
	}

	:where(.visit__street) :global(.visit__picture:where(:dir(rtl))) {
		margin-inline-start: calc(100% - var(--street-wide));
	}
	:where(.visit__street--photo) :global(.visit__picture) {
		inline-size: 100%;
		margin: 0;
		aspect-ratio: auto;
		max-block-size: min(180cqi, 54rem);
	}
	@media (min-width: 768px) {
		.visit__sign:where(:dir(rtl)) {
			padding-inline: var(--so-container-gutter) var(--sign-inset);
		}
		.visit__sign:where(.visit__street--bare *, .visit__street--photo *) {
			padding-inline: var(--so-container-gutter);
		}
		.visit__street:where(.visit__street--photo:has(.visit__sign > *)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
		}
		:where(.visit__street--photo) .visit__address {
			font-size: min(var(--so-text-display-size), 4.4cqi);
			line-height: 1.08;
		}
		:where(.visit__street--photo) :global(.visit__picture) {
			block-size: 100%;
			max-block-size: min(82cqi, 54rem);
		}
		:where(.visit__front .visit__panels) > :where(.visit__low, .visit__where, .visit__next, .visit__when, .visit__way, .visit__address):only-child {
			grid-column: 1 / -1;
			grid-row: auto;
		}
	}

	/*
	 * The linen: ivory cloth on the dark table in every look (the ink of the dark sections is its ground), two woven
	 * stripes down each side where the picture's own stripes are, so the one runs on from the other. The picture's foot
	 * fades into it.
	 */
	.visit:where(.visit--layout-linen) {
		padding-block: 0 var(--so-space-2xl);
		padding-inline: 0;
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.visit--layout-linen) .visit__container {
		container-type: inline-size;
		align-items: center;
		max-inline-size: none;
	}
	.visit__cloth {
		--cloth: var(--so-color-on-inverse);
		--cloth-ink: var(--so-color-inverse);
		--cloth-width: min(100cqi, 42rem);
		--cloth-stripe: var(--so-color-service, var(--so-color-brand));
		--so-surface-ink: var(--cloth-stripe);
		--so-surface-ink-text: var(--so-color-on-service, var(--so-color-on-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-lg);
		inline-size: var(--cloth-width);
		padding: 0 calc(var(--cloth-width) * 0.13) var(--so-space-2xl);
		border: 0;
		background:
			linear-gradient(90deg, transparent 2.7%, var(--cloth-stripe) 0 3.25%, transparent 0 5.12%, var(--cloth-stripe) 0 5.75%, transparent 0 94%, var(--cloth-stripe) 0 94.7%, transparent 0 96.55%, var(--cloth-stripe) 0 97.2%, transparent 0),
			var(--cloth);
		color: var(--cloth-ink);
		text-align: center;
	}
	.visit__cloth:where(.visit__cloth--bare) {
		padding-block-start: var(--so-space-2xl);
		margin-block-start: var(--so-space-2xl);
	}
	/* The hem at its end: a line of stitches. */
	.visit__cloth:where(*)::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block: auto 0.8rem;
		border: 0;
		border-block-end: 2px dashed color-mix(in srgb, var(--cloth-ink) 28%, transparent);
	}
	:where(.visit__cloth) :global(.visit__picture) {
		display: block;
		inline-size: var(--cloth-width);
		max-inline-size: none;
		block-size: auto;
		margin-block-end: calc(var(--so-space-lg) * -1);
		aspect-ratio: 1620 / 972;
		object-fit: cover;
		mask-image: linear-gradient(currentColor 76%, transparent);
	}
	:where(.visit__cloth) .visit__head {
		align-items: center;
	}
	:where(.visit__cloth) :is(.visit__eyebrow, .visit__label, .visit__note, .visit__text) {
		color: inherit;
	}
	:where(.visit__cloth) .visit__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.88);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.visit__cloth) .visit__when,
	:where(.visit__cloth) .visit__next,
	:where(.visit__cloth) .visit__where {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-xs);
		inline-size: 100%;
		max-inline-size: 26rem;
		padding: 0;
		border: 0;
	}
	:where(.visit__cloth) .visit__hours {
		align-self: stretch;
	}
	:where(.visit__cloth) .visit__hours-row {
		padding-block: var(--so-space-2xs);
		border: 0;
		text-align: start;
	}
	:where(.visit__cloth) :is(.visit__note, .visit__text) {
		max-inline-size: 26em;
		text-wrap: balance;
	}
	:where(.visit__cloth) :global(.visit__action) {
		margin-block-end: var(--so-space-xs);
	}
	:where(.visit__cloth) :global(.visit__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		color: inherit;
		text-align: center;
		font-weight: var(--so-text-button-weight);
	}

	@media (prefers-reduced-motion: no-preference) {
		:where(.visit__col) :global(.visit__link) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
</style>
