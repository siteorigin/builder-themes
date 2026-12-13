<script>
	/** A ruled list, a compact call card or a full-width phone sign. The card places an optional booking link immediately after its main contact. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How to reach us',
		headingLevel = 'h2',
		lead = 'Tell us the nearest town and a little about the job. If we miss your call, leave a number we can reach you on.',
		items,
		emphasis = 'phone',
		showIcons = true,
		so_editing,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'rows',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const methods = $derived((items ?? []).filter((item) => has(item.value)));
	const phone = $derived(methods.find((item) => /^tel:/i.test(item.link?.href ?? '')));
	const primary = $derived(emphasis === 'phone' ? phone?.id : emphasis === 'first' ? methods[0]?.id : undefined);
	const secondaryCount = $derived(Math.max(1, methods.length - (primary ? 1 : 0)));
	const leadId = $derived(primary ?? methods[0]?.id);
	const action = $derived(has(actionLabel) && (so_editing || actionLink?.href));
	const onCard = $derived(variant_layout === 'desk' && has(methods));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

<!-- Let a long address break at the domain. Copying it still gives the exact address. -->
{#snippet address(copy)}
	{#if /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(copy)}
		<bdi dir="ltr">{#each String(copy).split(/(?<=@)/u) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>
	{:else}
		{@render prose(copy)}
	{/if}
{/snippet}

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet booking()}
	<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', variant_layout === 'desk' && 'contact__action--card', so_o?.action]}>{actionLabel}</SoLink>
{/snippet}

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	tabindex={so_id ? -1 : undefined}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || (action && !onCard)}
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
				{#if action && !onCard}{@render booking()}{/if}
			</div>
		{/if}
		{#if has(methods)}
			<ul role="list" style:--contact-count={secondaryCount} class={['contact__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if has(item.value)}
						<li class={['contact__method', item.id === primary && 'contact__method--primary', so_o?.method, so_oi?.[item.id]?.method]}>
							{#if showIcons && has(item.icon) && variant_layout !== 'sign'}
								<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
							{/if}
							{#if has(item.label)}
								<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
							{/if}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]} dir={/^(tel|mailto):/i.test(item.link?.href ?? '') ? 'ltr' : 'auto'}>{@render address(item.value)}</SoLink>
						</li>
						{#if onCard && action && item.id === leadId}
							<li class="contact__method contact__method--action">{@render booking()}</li>
						{/if}
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's contact block: how to reach the business, ruled. A heading and an optional action at the start edge, the ways to
	 * reach us as hairline rows from 1024 px: an icon, a small label over its value. The phone number leads: set large, on a
	 * filled icon, a plain tap-to-call line. Hours and the service area are plain rows below it.
	 *
	 * The call card (layout desk) is the same list drawn compact, on its own squared ground: the heading small, the phone
	 * number large on an amber key, then the other ways in tight rows. It is what a request page puts first, so a visitor
	 * who would rather call sees the number, the hours and the area before the first question of the form.
	 */
	:where(.contact--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.contact--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.contact--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.contact) {
		--contact-rule: var(--so-color-border);
		--contact-quiet: var(--so-color-muted);
		--contact-field: var(--so-color-surface);
	}
	.contact {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.contact--tone-inverse) {
		--contact-rule: color-mix(in srgb, currentColor 26%, transparent);
		--contact-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--contact-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	/* The opening sign for a section that opens its page. */
	:where(.contact--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--contact-rule: color-mix(in srgb, currentColor 30%, transparent);
		--contact-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}
	/* The highlight as a whole panel: the board at its loudest. */
	:where(.contact--tone-accent) {
		background-color: var(--so-color-accent);
		color: var(--so-color-on-accent, var(--so-color-text));
		--contact-rule: color-mix(in srgb, currentColor 34%, transparent);
		--contact-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-on-accent, var(--so-color-text));
		--so-surface-ink-text: var(--so-color-accent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: currentColor;
	}

	.contact__inner {
		--contact-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.contact__intro { --contact-sign-split: 7; display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 36rem; }
	.contact__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.contact__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.contact__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* Heading 1 uses the page title scale. */
	.contact__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.contact__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--contact-quiet); text-wrap: pretty; }

	.contact__content { display: grid; align-content: start; gap: var(--so-space-lg); min-width: 0; }
	/* How to reach us, ruled: an icon at the start edge, the label over its value. The phone number leads. */
	.contact__list { --contact-scale: 100; display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--contact-rule); min-width: 0; }
	.contact__method {
		min-width: 0;
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		align-items: center;
		position: relative;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--contact-rule);
	}
	.contact__icon {
		grid-row: 1 / span 2;
		align-self: start;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-sm);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.contact__label {
		align-self: end;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--contact-quiet);
	}
	:where(.contact__method) :global(.contact__value) {
		align-self: start;
		justify-self: start;
		min-width: 0;
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.3;
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	:where(.contact__method) :global(a.contact__value) { text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: 0.25em; text-decoration-thickness: 1.5px; }
	/* Emphasise one method without changing reading or tab order. */
	.contact__method--primary { padding-block: var(--so-space-lg); }
	:where(.contact__method--primary) .contact__icon {
		background: var(--so-surface-ink, var(--so-color-brand));
		border-color: transparent;
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	:where(.contact__method--primary) :global(.contact__value) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.05;
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
	}
	/* A linked value is a tap target the size of its whole row. */
	:where(.contact__method) :global(a.contact__value)::after { content: ''; position: absolute; inset: 0; }
	:where(.contact__method) :global(a.contact__value:where(:focus-visible)) { outline: none; }
	.contact__method:where(:has(:global(a.contact__value:focus-visible))) { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; border-radius: var(--so-radius-sm); }
	@media (hover: hover) {
		:where(.contact__method) :global(a.contact__value:where(:hover)) { text-decoration-color: currentColor; }
	}
	/* The call card: one column at any width, its own ground and edge, everything a step smaller than the open rows. */
	.contact:where(.contact--layout-desk) { border-radius: var(--so-radius-lg); }
	/* A link to the call card (the form's way back to the contact details) moves focus onto it, so the next Tab reaches its phone. */
	.contact:where(.contact--layout-desk:focus:not(:focus-visible)) { outline: none; }
	.contact:where(.contact--layout-desk:focus-visible) { outline: 3px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
	:where(.contact--layout-desk.contact--tone-default) { background-color: var(--so-color-surface); border: 1px solid var(--so-color-border); }
	:where(.contact--layout-desk) .contact__inner { gap: var(--so-space-md); padding: clamp(var(--so-space-md), 4cqi, var(--so-space-lg)); }
	:where(.contact--layout-desk) .contact__content { gap: var(--so-space-sm); }
	:where(.contact--layout-desk) .contact__intro { gap: var(--so-space-xs); }
	:where(.contact--layout-desk) .contact__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	:where(.contact--layout-desk) .contact__lead { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); letter-spacing: 0; }
	:where(.contact--layout-desk) .contact__method { grid-template-columns: 1.25rem minmax(0, 1fr); column-gap: var(--so-space-sm); row-gap: 0; padding-block: var(--so-space-sm); }
	:where(.contact--layout-desk) .contact__icon { width: 1.25rem; height: 1.25rem; margin-block-start: 0.1rem; border: 0; }
	:where(.contact--layout-desk .contact__icon) :global(.so-icon) { width: 1.1rem; height: 1.1rem; }
	:where(.contact--layout-desk .contact__method) :global(.contact__value) { min-height: 1.75rem; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); }
	/* The number is the card's one large thing, on an amber key: the theme's highlight, kept to a small square. */
	:where(.contact--layout-desk) .contact__method--primary { grid-template-columns: 2.75rem minmax(0, 1fr); column-gap: var(--so-space-md); padding-block: var(--so-space-md); }
	:where(.contact--layout-desk .contact__method--primary) .contact__icon { width: 2.75rem; height: 2.75rem; margin: 0; background: var(--so-color-accent); color: var(--so-color-on-accent, var(--so-color-text)); }
	:where(.contact--layout-desk .contact__method--primary .contact__icon) :global(.so-icon) { width: 1.35rem; height: 1.35rem; }
	:where(.contact--layout-desk .contact__method--primary) :global(.contact__value) {
		min-height: 2.75rem;
		font-size: calc(var(--so-text-h3-size) * 1.4);
		line-height: 1.05;
	}
	/* Below the number the rows run edge to edge without a closing rule; the card's own edge closes them. */
	:where(.contact--layout-desk) .contact__list { border-block-end: 0; }
	:where(.contact--layout-desk) .contact__method:where(:first-child) { border-block-start: 0; padding-block-start: var(--so-space-xs); }
	:where(.contact--layout-desk) .contact__method--primary:where(:first-child) { padding-block-start: var(--so-space-xs); }
	/* On a phone the card keeps every way to reach us but closes up, so the form starts sooner. */
	@container (max-width: 30rem) {
		:where(.contact--layout-desk) .contact__inner { gap: var(--so-space-xs); }
		:where(.contact--layout-desk) .contact__method { padding-block: var(--so-space-xs); }
		:where(.contact--layout-desk) .contact__method--primary { padding-block: var(--so-space-xs) var(--so-space-sm); }
		:where(.contact--layout-desk .contact__method) :global(.contact__value) { min-height: 1.5rem; }
	}
	.contact__method:where(:not(:has(.contact__icon))) { grid-template-columns: minmax(0, 1fr); }
	.contact__method:where(:has(:global(a.contact__value))) { min-height: 2.75rem; }
	/* The card's button follows the phone, the width of the card, with no rule of its own. */
	:where(.contact--layout-desk) .contact__method--action { display: block; padding-block: 0 var(--so-space-sm); border-block-start: 0; }
	:where(.contact--layout-desk) :global(.contact__action--card) { display: flex; width: 100%; min-height: 2.75rem; justify-content: center; }
	@media (forced-colors: active) { :where(.contact--layout-desk) { border: 1px solid CanvasText; } }

	/* The phone sign: the heading, then the number as the largest thing on the page, and the other ways in one ruled row
	   under it. It opens a page for a business people ring. */
	:where(.contact--layout-sign) .contact__inner { gap: var(--so-space-lg); }
	:where(.contact--layout-sign) .contact__list { border-block-end: 0; }
	:where(.contact--layout-sign) .contact__method { grid-template-columns: minmax(0, 1fr); row-gap: 0; }
	:where(.contact--layout-sign .contact__method) :global(.contact__value) { font-size: var(--so-text-body-size); }
	:where(.contact--layout-sign) .contact__method--primary { border-block-start: 0; padding-block: 0 var(--so-space-lg); }
	:where(.contact--layout-sign) .contact__method--primary { row-gap: var(--so-space-sm); }
	:where(.contact--layout-sign .contact__method--primary) :global(a.contact__value) { text-decoration: none; }
	@media (hover: hover) {
		:where(.contact--layout-sign .contact__method--primary) :global(a.contact__value:where(:hover)) { text-decoration: underline; text-decoration-thickness: 0.035em; text-underline-offset: 0.07em; }
	}
	:where(.contact--layout-sign .contact__method--primary) :global(.contact__value) {
		font-size: min(13cqi, calc(var(--so-text-display-size) * 1.04 * var(--contact-scale) / 100));
		line-height: 1;
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: none;
	}

	/* From a tablet's width the details under the number share one row. */
	@container (min-width: 40rem) {
		:where(.contact--layout-sign) .contact__list { grid-template-columns: repeat(min(2, var(--contact-count)), minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		:where(.contact--layout-sign) .contact__method--primary { grid-column: 1 / -1; }
	}
	@container (min-width: 40rem) { :where(.contact--layout-sign .contact__method--primary) :global(.contact__value) { font-size: min(12cqi, calc(var(--so-text-display-size) * 1.4 * var(--contact-scale) / 100)); } }
	@container (min-width: 60rem) {
		:where(.contact--layout-sign .contact__method--primary) :global(.contact__value) { font-size: min(12cqi, calc(var(--so-text-display-size) * 1.75 * var(--contact-scale) / 100)); }
		.contact__inner {
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-line: calc(round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1) + 1);
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.contact__content { grid-column: 1 / var(--contact-line); }
		.contact__list { grid-column: var(--contact-line) / -1; }
		.contact__list:where(:only-child) { grid-column: 1 / span round(var(--contact-columns) * 2 / 3, 1); }
		:where(.contact--layout-desk) .contact__inner { grid-template-columns: minmax(0, 1fr); }
		:where(.contact--layout-desk) .contact__content, :where(.contact--layout-desk) .contact__list { grid-column: 1 / -1; }
		.contact__content:where(:only-child) { grid-column: 1 / -1; }
		:where(.contact--layout-sign) .contact__content, :where(.contact--layout-sign) .contact__list { grid-column: 1 / -1; }
		:where(.contact--layout-sign) .contact__intro { grid-template-columns: calc((100% - var(--so-space-xl)) * var(--contact-sign-split) / 12) minmax(0, 1fr); column-gap: var(--so-space-xl); align-items: end; max-width: none; }
		:where(.contact--layout-sign .contact__intro) > .contact__eyebrow { grid-column: 1 / -1; }
		:where(.contact--layout-sign) .contact__list { grid-template-columns: repeat(min(4, var(--contact-count)), minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		:where(.contact--layout-sign) .contact__method--primary { grid-column: 1 / -1; }
	}
	@media (forced-colors: active) { .contact__eyebrow::before { background: Highlight; } }
</style>
