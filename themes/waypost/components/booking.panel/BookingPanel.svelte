<script>
	/**
	 * Booking panel: the deliberate end of a journey, built as the opening is: the heading at the display scale, the lead,
	 * one primary action and an honest note (what the button does and does not do) beside it, and the particulars in a
	 * ruled row across the foot, label over a value in the display face. The direct telephone and email stand in that same
	 * row: real tel: and mailto: links, which stay when the booking link is missing, so there is always a way to get in
	 * touch. Its dark ground is a step lighter than the footer that follows, so the close never reads as the footer's
	 * small print. The stacked layout puts everything in one column, the heading over its copy.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Ask about your dates',
		headingLevel = 'h2',
		lead = 'Send your dates and the number of people staying. We will reply with the rooms available and the rate for your stay.',
		primaryLabel = '',
		primaryLink = null,
		primaryAbout = '',
		secondaryLabel = '',
		secondaryLink = null,
		details = [
			{ id: 'item-1', label: 'Check-in', value: 'From 3pm' },
			{ id: 'item-2', label: 'Check-out', value: 'By 11am' }
		],
		phoneLabel = 'Telephone',
		phone = '',
		emailLabel = 'Email',
		contactInCopy = false,
		stackButtons = false,
		email = '',
		note = '',
		variant_tone = 'inverse',
		variant_layout = 'split',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const facts = $derived((Array.isArray(details) ? details : []).filter((item) => has(item?.label) && has(item?.value)));
	// Keep a draft label in reach in Edit. Visitors only see actions with destinations.
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primaryShown || secondaryShown);
	// With no primary action the secondary one is the only one, so it takes the primary look.
	const secondaryAppearance = $derived(primaryShown ? 'secondary' : 'primary');
	const hasContact = $derived(has(phone) || has(email));
	const contactBelow = $derived(hasContact && !contactInCopy);
	const singleRow = $derived(
		facts.length <= (contactBelow ? 3 : 5)
		&& facts.every((item) => item.label.length < 20 && item.value.length < 32)
		&& (!contactBelow || (String(email ?? '').length < 33 && String(phone ?? '').length < 24))
	);
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasRequest = $derived(has(lead) || hasActions || has(note) || (contactInCopy && hasContact));
	const hasCopy = $derived(hasTitle || hasRequest);
	const splitCopy = $derived(variant_layout !== 'stacked' && hasTitle && hasRequest);
	// Preserve the written number. Dial Arabic and Persian digits as well, and omit the optional
	// trunk zero in international numbers. Leave notes in either field as plain, selectable text.
	function telephone(value) {
		const digits = String(value ?? '').normalize('NFKC').trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16));
		const dial = digits.replace(/^([+]\d{1,3})\s*\(0\)/, '$1').replace(/[\s.()–-]/g, '');
		return /^\+?\d{3,15}$/.test(dial) ? { href: `tel:${dial}` } : null;
	}
	const tel = $derived(telephone(phone));
	const address = $derived(String(email ?? '').trim());
	const mail = $derived(/^[^@\s?#&]+@[^@\s?#&]+$/.test(address) ? { href: `mailto:${address}` } : null);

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
	const carried = $derived(carrying(primaryLink, primaryAbout, primaryLabel));
</script>

{#snippet direct()}
	<ul class={['booking__contact', so_o?.contact]} role="list">
		{#if has(phone)}
			<li>
				{#if has(phoneLabel)}<span class="booking__label" data-so-text={so_text?.('phoneLabel')}>{phoneLabel}</span>{/if}
				<SoLink link={tel} appearance="plain" class="booking__contact-link"><bdi class="booking__number" dir={tel ? 'ltr' : 'auto'} data-so-text={so_text?.('phone')}>{phone}</bdi></SoLink>
			</li>
		{/if}
		{#if has(email)}
			<li>
				{#if has(emailLabel)}<span class="booking__label" data-so-text={so_text?.('emailLabel')}>{emailLabel}</span>{/if}
				<SoLink link={mail} appearance="plain" class="booking__contact-link"><bdi data-so-text={so_text?.('email')}>{email}</bdi></SoLink>
			</li>
		{/if}
	</ul>
{/snippet}

{#if hasCopy || facts.length || hasContact || so_editing}
	<section class={['booking', 'so-section', `booking--tone-${variant_tone}`, `booking--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['booking__inner', so_o?.inner]}>
			{#if hasCopy}
				<div class={['booking__copy', so_o?.copy]}>
					<div class={['booking__layout', so_o?.copyLayout]}>
						{#if hasTitle}
							<div class={['booking__title', splitCopy && so_o?.titleColumn]}>
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="booking__eyebrow">{eyebrow}</p>{/if}
								{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['booking__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
							</div>
						{/if}
						{#if hasRequest}
							<div class={['booking__ask', splitCopy && so_o?.requestColumn]}>
								{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['booking__lead', so_o?.lead]}>{lead}</p>{/if}
								{#if hasActions}
									<div class={['booking__actions', stackButtons && 'booking__actions--stacked', so_o?.actions]}>
										{#if primaryShown}<SoLink data-so-text={so_text?.('primaryLabel')} link={carried} appearance="primary" class={['booking__primary', so_o?.primary]}>{primaryLabel}</SoLink>{/if}
										{#if secondaryShown}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['booking__secondary', so_o?.secondary]}>{secondaryLabel}</SoLink>{/if}
									</div>
								{/if}
								{#if contactInCopy && hasContact}{@render direct()}{/if}
								{#if has(note)}<p data-so-text={so_text?.('note')} class={['booking__note', so_o?.note]}>{note}</p>{/if}
							</div>
						{/if}
					</div>
				</div>
			{/if}
			{#if facts.length || contactBelow}
				<div class={['booking__foot', singleRow && 'booking__foot--row']}>
					{#if facts.length}
						<dl class={['booking__details', so_o?.details]}>
							{#each details ?? [] as item (item.id)}
								{#if facts.includes(item)}
									<div class={['booking__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>
										<dt data-so-text={so_text?.('details.label', item.id)} class={['booking__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
										<dd class={['booking__value', so_o?.value, so_oi?.[item.id]?.value]}>
											<SoLink link={item.link} appearance="plain" class="booking__fact-link" data-so-text={so_text?.('details.value', item.id)}>{item.value}</SoLink>
										</dd>
									</div>
								{/if}
							{/each}
						</dl>
					{/if}
					{#if contactBelow}{@render direct()}{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* The tone is the band's ground. Dark is the default: the base stylesheet gives it the dark ground's button and link
	   colours. Its ground is the dark one lifted by a little of its own ink, so it stays a band of its own above the darker
	   footer; the accent takes a little of the ink too, to keep its labels clear on that lighter ground. */
	.booking {
		align-content: center;
		--booking-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--booking-ink: var(--so-color-on-inverse);
		--booking-line: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--booking-accent: color-mix(in srgb, var(--so-color-on-inverse) 30%, var(--so-color-accent));
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--booking-ground);
		color: var(--booking-ink);
	}
	.booking:where(.booking--tone-default) {
		--booking-ground: var(--so-color-background);
		--booking-ink: var(--so-color-text);
		--booking-line: var(--so-color-border);
		--booking-accent: var(--so-color-brand);
	}
	.booking:where(.booking--tone-sand) {
		--booking-ground: var(--so-color-sand, var(--so-color-surface-alt));
		--booking-ink: var(--so-color-text);
		--booking-line: color-mix(in srgb, var(--so-color-text) 24%, transparent);
		--booking-accent: var(--so-color-brand);
	}

	.booking__inner {
		container: booking / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* On the page's own ground the close opens with a hairline across the content, as a listing does, so it stays a
	   section of its own when it joins the band of a section above it on the same ground. */
	.booking__inner:where(.booking--tone-default *) {
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--booking-line);
	}
	.booking__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.booking__layout {
		--booking-split: 7;
		display: contents;
	}
	.booking__title,
	.booking__ask {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-inline-size: 0;
	}
	.booking__ask {
		gap: var(--so-space-md);
		align-items: flex-start;
	}
	.booking__eyebrow,
	.booking__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--booking-accent);
	}
	.booking__label {
		display: block;
	}
	.booking__heading {
		max-width: 15em;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.86);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.booking__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.booking__actions {
		display: flex;
		max-inline-size: 100%;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	.booking__actions--stacked {
		width: 100%;
		flex-direction: column;
	}
	:where(.booking__actions--stacked) > :global(*) {
		width: 100%;
	}
	.booking__number:where([dir='ltr']) {
		unicode-bidi: isolate-override;
	}
	/* One line: the close joins the footer under it on the same ground, ruled from it, with the heading at a section's
	   size and the action at the end. For an inner page, where the full band would repeat Home's. */
	.booking:where(.booking--layout-line) {
		padding-block-end: 0;
	}
	.booking:where(.booking--layout-line.booking--tone-inverse) {
		--booking-ground: var(--so-color-inverse);
		--booking-accent: var(--so-color-accent);
	}
	.booking__inner:where(.booking--layout-line *) {
		gap: var(--so-space-lg);
		padding-block-end: var(--so-space-2xl);
		border-block-end: 1px solid var(--booking-line);
	}
	.booking__heading:where(.booking--layout-line *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.booking__lead:where(.booking--layout-line *) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* The note is the same ink as the rest, at its own small size: it is never faded out of reach. */
	.booking__note {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}

	/* The foot: the particulars and the direct contact, each a small label over a value in the display face. A ruled
	   column on a phone, one ruled row from a desktop up. */
	.booking__foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.booking__details,
	.booking__contact {
		display: grid;
		min-width: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.booking__detail,
	.booking__contact li {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--booking-line);
	}
	.booking__value {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.82);
		line-height: 1.3;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.booking__contact) :global(.booking__contact-link) {
		justify-self: start;
		min-inline-size: 0;
		font-weight: var(--so-text-button-weight);
		line-height: 1.5;
		color: inherit;
	}
	:where(.booking__contact) :global(.booking__contact-link),
	:where(.booking__value) :global(.booking__fact-link) {
		color: inherit;
		overflow-wrap: anywhere;
		max-inline-size: 100%;
	}
	:where(.booking__contact) :global(.booking__contact-link:where([href])),
	:where(.booking__value) :global(.booking__fact-link:where([href])) {
		display: block;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.booking__contact) :global(.booking__contact-link:where([href]:hover)),
		:where(.booking__value) :global(.booking__fact-link:where([href]:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	.booking__details {
		--booking-detail: 18;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(var(--booking-detail) * 1rem)), 1fr));
		column-gap: var(--so-space-md);
	}
	.booking__contact {
		width: 100%;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		column-gap: var(--so-space-md);
	}
	.booking__detail,
	.booking__contact li {
		grid-template-columns: minmax(0, 1fr);
	}
	@media (pointer: coarse), (max-width: 767.98px) {
		:where(.booking__contact) :global(.booking__contact-link:where([href])),
		:where(.booking__value) :global(.booking__fact-link:where([href])) {
			display: block;
			align-content: center;
			min-height: 44px;
		}
		.booking__contact li {
			gap: 0;
			padding-block-end: var(--so-space-xs);
		}
	}

	@container booking (max-width: 44rem) {
		:where(.booking__actions) > :global(*) {
			flex: 1 1 auto;
			min-height: 48px;
		}
	}
	@container booking (min-width: 19rem) and (max-width: 32rem) {
		.booking__details:where(:has(> :nth-child(3))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.booking__detail:where(:nth-child(odd):last-child) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 768px) {
		.booking__inner {
			gap: var(--so-space-2xl);
		}
	}
	@media (min-width: 1024px) {
		.booking {
			padding-block: max(var(--so-space-section) * 0.9, 4.5rem) var(--so-space-2xl);
		}
		.booking:where(.booking--layout-line) {
			padding-block: var(--so-space-2xl) 0;
		}
	}
	@container booking (min-width: 55rem) {
		:where(.booking--layout-split, .booking--layout-line) .booking__layout:where(:has(> :nth-child(2))) {
			display: flex;
			column-gap: var(--so-space-2xl);
			align-items: flex-end;
		}
		:where(.booking__layout) .booking__title {
			flex: var(--booking-split) 1 0px;
			overflow-wrap: anywhere;
		}
		:where(.booking__layout) .booking__ask {
			flex: calc(12 - var(--booking-split)) 1 0px;
			overflow-wrap: anywhere;
		}
		.booking__layout:where(.booking--layout-line *),
		.booking__layout:where(:has(.booking__contact)) {
			align-items: flex-start;
		}
	}
	/* Short particulars hang from a single rule. Keep a full ledger or longer words on their
	   own lines, with the contact details together on the rule below. */
	@container booking (min-width: 62rem) {
		.booking__foot--row {
			display: flex;
			border-block-start: 1px solid var(--booking-line);
		}
		:where(.booking__foot--row) .booking__details {
			display: flex;
			flex: 1 1 0;
			column-gap: 0;
		}
		:where(.booking__foot--row) .booking__contact {
			display: flex;
			flex: 0 1 auto;
			width: auto;
			max-width: 55%;
			column-gap: 0;
		}
		:where(.booking__foot--row) .booking__contact:where(:only-child) {
			max-width: 100%;
			flex: 1 1 auto;
		}
		:where(.booking__foot--row) .booking__detail,
		:where(.booking__foot--row) .booking__contact li {
			flex: 1 1 auto;
			padding: var(--so-space-md) var(--so-space-lg) 0;
			border-block-start: 0;
			border-inline-start: 1px solid var(--booking-line);
		}
		:where(.booking__foot--row) .booking__detail:where(:first-child),
		:where(.booking__foot--row) .booking__contact:where(:first-child) li:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.booking__foot--row) .booking__contact li:where(:last-child),
		:where(.booking__foot--row .booking__details:last-child) .booking__detail:where(:last-child) {
			padding-inline-end: 0;
		}
	}
</style>
