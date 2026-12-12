<script>
	/**
	 * Booking panel: the deliberate end of a journey, on a dark ground of its own, a step lighter than the footer that
	 * follows, so the close never reads as the footer's small print. The heading, the lead and exactly one primary action
	 * stand at the start, with an honest note under them (what the button does and does not do) and, right under that,
	 * the direct telephone and email: real tel: and mailto: links in the plain face, which stay when the booking link is
	 * missing, so there is always a way to get in touch. A ruled list of practical details stands at the end, label over
	 * value in the plain face, so the heading keeps the display scale to itself. The stacked layout puts the copy first and
	 * the details beneath it in a row.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Ask about your dates',
		headingLevel = 'h2',
		lead = 'Tell us when you would like to stay and we will reply within one working day.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		details = [
			{ id: 'item-1', label: 'Check-in', value: 'From 3pm' },
			{ id: 'item-2', label: 'Check-out', value: 'By 11am' }
		],
		phone = '',
		email = '',
		note = '',
		variant_tone = 'inverse',
		variant_layout = 'split',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const facts = $derived((Array.isArray(details) ? details : []).filter((item) => has(item?.label) && has(item?.value)));
	// A button with no destination is not drawn, so an action counts only with its label and its link.
	const primaryShown = $derived(has(primaryLabel) && has(primaryLink));
	const secondaryShown = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primaryShown || secondaryShown);
	// With no primary action the secondary one is the only one, so it takes the primary look.
	const secondaryAppearance = $derived(primaryShown ? 'secondary' : 'primary');
	const hasContact = $derived(has(phone) || has(email));
	const hasAside = $derived(facts.length > 0);
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note) || hasContact);
	// The runtime link reads a resolved href, so the dial string and the address are written as tel: and mailto: here.
	const dial = $derived(String(phone ?? '').replace(/[^\d+]/g, ''));
	const address = $derived(String(email ?? '').trim());
	const tel = $derived(dial ? { href: `tel:${dial}` } : null);
	const mail = $derived(address ? { href: `mailto:${address}` } : null);
</script>

{#if hasCopy || hasAside}
	<section class={['booking', 'so-section', `booking--tone-${variant_tone}`, `booking--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
		<div class={['booking__inner', so_o?.inner]}>
			{#if hasCopy}
				<div class={['booking__copy', so_o?.copy]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="booking__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['booking__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['booking__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasActions}
						<div class={['booking__actions', so_o?.actions]}>
							{#if primaryShown}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['booking__primary', so_o?.primary]}>{primaryLabel}</SoLink>{/if}
							{#if secondaryShown}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['booking__secondary', so_o?.secondary]}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['booking__note', so_o?.note]}>{note}</p>{/if}
					{#if hasContact}
						<ul class={['booking__contact', so_o?.contact]}>
							{#if has(phone)}
								<li><span class="booking__contact-label">Telephone</span><SoLink link={tel} appearance="plain" class="booking__contact-link"><span data-so-text={so_text?.('phone')}>{phone}</span></SoLink></li>
							{/if}
							{#if has(email)}
								<li><span class="booking__contact-label">Email</span><SoLink link={mail} appearance="plain" class="booking__contact-link"><span data-so-text={so_text?.('email')}>{email}</span></SoLink></li>
							{/if}
						</ul>
					{/if}
				</div>
			{/if}
			{#if hasAside}
				<div class="booking__aside">
					{#if facts.length}
						<dl class={['booking__details', so_o?.details]}>
							{#each details ?? [] as item (item.id)}
								{#if facts.includes(item)}
									<div class={['booking__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>
										<dt data-so-text={so_text?.('details.label', item.id)} class={['booking__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
										<dd data-so-text={so_text?.('details.value', item.id)} class={['booking__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</dd>
									</div>
								{/if}
							{/each}
						</dl>
					{/if}
				</div>
			{/if}
		</div>
	</section>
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

	/* One gap each side of the rule between the copy and the details, on a phone. */
	.booking__inner {
		display: grid;
		gap: var(--so-space-lg);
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
		gap: var(--so-space-md);
		align-content: start;
		justify-items: start;
		min-width: 0;
	}

	.booking__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--booking-accent);
	}
	.booking__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.booking__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.booking__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-md);
	}
	/* The note is the same ink as the rest, at its own small size: it is never faded out of reach. */
	.booking__note {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}

	/* The direct contact, right under the action: a row of label-and-link pairs under a short rule of their own. */
	.booking__contact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--booking-line);
	}
	/* On a phone each label sits on the line of its number or address, which wraps under it when it must. */
	.booking__contact li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		min-width: 0;
	}
	.booking__contact-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--booking-accent);
	}
	:where(.booking__contact) :global(.booking__contact-link) {
		justify-self: start;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: lining-nums tabular-nums;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
	}
	/* On a touch screen, and on any phone-width window, each contact link is a full 44px row: the rows' own height
	   spaces them, as the footer's links are. */
	@media (pointer: coarse), (max-width: 599.98px) {
		:where(.booking__contact) :global(.booking__contact-link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
		.booking__contact {
			gap: 0;
		}
	}
	@media (hover: hover) {
		:where(.booking__contact) :global(.booking__contact-link:where([href]:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	/* The practical side: a ruled list, label over value, under one rule. */
	.booking__aside {
		display: grid;
		align-content: start;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--booking-line);
	}
	.booking__details {
		display: grid;
	}
	.booking__detail {
		display: grid;
		align-content: start;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--booking-line);
	}
	.booking__detail:where(:first-child) {
		padding-block-start: 0;
	}
	.booking__label {
		display: block;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--booking-accent);
	}
	/* Values in the plain face at reading size: the practical side informs, the heading leads. */
	.booking__value {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: lining-nums tabular-nums;
		text-wrap: pretty;
		overflow-wrap: break-word;
	}
	/* Stacked: the details follow the copy as a row of facts. From tablet the contact methods stand side by side, each
	   label over its link. */
	@media (min-width: 768px) {
		.booking {
			padding-block: var(--so-space-3xl);
		}
		.booking__contact {
			flex-direction: row;
			flex-wrap: wrap;
			gap: var(--so-space-sm) var(--so-space-xl);
		}
		.booking__contact li {
			display: grid;
			gap: var(--so-space-2xs);
		}
		:where(.booking--layout-stacked) .booking__aside {
			display: flex;
			flex-wrap: wrap;
			align-items: flex-start;
			justify-content: space-between;
			gap: var(--so-space-lg) var(--so-space-2xl);
		}
		:where(.booking--layout-stacked) .booking__details {
			flex: 1 1 100%;
			grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.booking--layout-stacked) .booking__detail {
			padding-block: 0;
			border-block-end: 0;
		}
	}

	/* Split: the copy at the start and the practical side at the end, hung from a hairline as tall as the details. */
	@media (min-width: 1024px) {
		:where(.booking--layout-split) .booking__inner {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-3xl);
		}
		:where(.booking--layout-split) .booking__aside {
			align-self: start;
			padding-block-start: 0;
			padding-inline-start: var(--so-space-xl);
			border-block-start: 0;
			border-inline-start: 1px solid var(--booking-line);
		}
		:where(.booking--layout-split) .booking__inner:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.booking--layout-split) .booking__aside:where(:only-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
	}
</style>
