<script>
	/**
	 * Contact details: a display-size heading with its standfirst and one action stepped in beside it, then the ways to
	 * reach the business (email, phone, address, hours) as ruled rows of icon, label and value, the first value
	 * (the email) set large. A method with a link is one generous target, its value the link.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Contact',
		heading = 'Let’s talk about your project',
		headingLevel = 'h2',
		lead = 'The quickest way to reach us is by email or phone. We reply to every message within two working days.',
		items = [],
		actionLabel = '',
		actionLink = { href: '' },
		variant_tone = 'default',
		variant_emphasis = 'first',
		showIcons = true,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (so_editing === true || has(actionLink)));
	const present = (item) => has(item?.value) || has(item?.label);
	const methods = $derived(items.some(present));
	const icons = $derived(showIcons && items.some((item) => present(item) && has(item.icon)));
	const phone = (value) => /^\+?[\d\s().–-]+$/.test(String(value).trim());

	// Prefer breaks at punctuation and after the @ in a long address. Leave other values alone.
	function emailParts(value) {
		const address = typeof value === 'string' ? value.trim() : '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(address)) return null;
		const at = address.indexOf('@') + 1;
		return [...address.slice(0, at).split(/(?=[.+])/), ...address.slice(at).split(/(?=\.)/)];
	}
</script>

<!-- Soft breaks never enter a copied address. Keep the + at the start of a phone number in both directions. -->
{#snippet value(copy)}
	{@const parts = emailParts(copy)}
	{#if parts}<bdi dir="ltr">{#each parts as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>
	{:else if phone(copy)}<bdi dir="ltr">{copy}</bdi>
	{:else}{copy}{/if}
{/snippet}

<section class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--emphasis-${variant_emphasis}`, so_editing === true && 'contact--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger} hidden={!hasIntro && !action && !methods && so_editing !== true}>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasIntro || has(actionLabel)}
			<div class={['contact__content', so_o?.content]} hidden={!hasIntro && !action}>
				{#if hasIntro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={so_o?.action}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if methods}
			<ul class={['contact__list', !icons && 'contact__list--plain', so_o?.list]}>
				{#each items as item (item.id)}
					{#if present(item)}
						{@const icon = icons && has(item.icon)}
						{@const labelled = has(item.label) && has(item.value)}
						<li class={['contact__method', !icon && 'contact__method--plain', !labelled && 'contact__method--single', String(item.value || item.label).length > 36 && 'contact__method--long', so_o?.method, so_oi?.[item.id]?.method]}>
							{#if icon}<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>{/if}
							<div class="contact__text">
								{#if labelled}<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>{/if}
								{#if has(item.value)}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={['contact__value', has(item.link) && 'so-stretched-link', so_o?.value, so_oi?.[item.id]?.value]}>{@render value(item.value)}</SoLink>
								{:else}
									<SoLink data-so-text={so_text?.('items.label', item.id)} link={item.link} appearance="plain" class={['contact__value', has(item.link) && 'so-stretched-link', so_o?.value, so_oi?.[item.id]?.value]}>{item.label}</SoLink>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.contact {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.contact:where(.contact--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.contact:where(.contact--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.contact__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xl);
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: 100%;
	}
	.contact__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.contact__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		min-width: 0;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.contact__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.8;
	}

	/* The methods: a heavy rule opens the list and a hairline closes each row, on the section's own ground. */
	.contact__list {
		--contact-label-split: 2;
		display: flex;
		flex-direction: column;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.contact__method {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-areas:
			'icon label'
			'value value';
		align-items: center;
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.contact__icon {
		grid-area: icon;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--so-color-brand);
	}
	:where(.contact--tone-inverse) .contact__icon {
		color: var(--so-color-accent);
	}
	/* The label and its value are the row's own cells from tablet up. */
	.contact__text {
		display: contents;
	}
	.contact__label {
		grid-area: label;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__label {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* The value is the row's statement in display type; the first, the email, is set large. */
	:where(.contact__method) :global(.contact__value) {
		--so-btn-fg: currentColor;
		grid-area: value;
		min-width: 0;
		justify-self: start;
		color: inherit;
		font-family: var(--so-text-h2-family);
		font-size: max(var(--so-text-body-size), calc(var(--so-text-h2-size) * 0.65));
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	:where(.contact--emphasis-first .contact__method:first-child:not(.contact__method--long)) :global(.contact__value) {
		font-size: calc(var(--so-text-h1-size) * 0.8);
		line-height: 1;
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* A linked value is underlined at rest, so a touch screen shows which rows can be tapped; the line thickens under
	   the pointer. */
	:where(.contact__method) :global(a.contact__value) {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.12em;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: a class and :hover, as heavy as the theme's own hover of a plain link (.so-plain-link:hover), which it follows, so the value keeps its thicker underline */
		:where(.contact__method) :global(a.contact__value:hover) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.12em;
		}
	}

	@media (min-width: 768px) {
		.contact__inner {
			display: grid;
			--contact-line: calc(round(var(--so-grid-columns) * 5 / 12, 1) + 1);
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-2xl);
		}
		.contact__content {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			align-items: start;
			row-gap: var(--so-space-xl);
		}
		/* The heading runs across; the standfirst and the action step in from the edge. */
		.contact__intro {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-sm);
		}
		.contact__eyebrow,
		.contact__heading {
			grid-column: 1 / -1;
		}
		.contact__lead {
			grid-column: var(--contact-line) / -1;
		}
		:where(.contact__content) > :global(.so-btn) {
			grid-column: var(--contact-line) / -1;
			justify-self: start;
		}
		.contact__list {
			grid-column: 1 / -1;
		}
		.contact__method {
			grid-template-columns: 2.5rem minmax(7rem, calc((100% - 2.5rem - 2 * var(--so-grid-gutter)) * var(--contact-label-split) / 11)) minmax(0, 1fr);
			grid-template-areas: 'icon label value';
			column-gap: var(--so-grid-gutter);
			padding-block: var(--so-space-xl);
		}
	}

	@media (min-width: 1024px) {
		.contact__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* Keep the label column aligned across methods. Without any icons, give it the first column. */
	@media (max-width: 767.98px) {
		:where(.contact--emphasis-first .contact__method:first-child:not(.contact__method--long)) :global(.contact__value) {
			font-size: max(var(--so-text-h3-size), calc(var(--so-text-h1-size) * 0.72));
		}
		.contact__method:where(.contact__method--single) {
			grid-template-areas: 'icon value';
		}
		.contact__method:where(.contact__method--plain) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'label' 'value';
		}
		.contact__method:where(.contact__method--plain.contact__method--single) {
			grid-template-areas: 'value';
		}
	}
	@media (min-width: 768px) {
		:where(.contact__list--plain) .contact__method {
			grid-template-columns: minmax(7rem, calc((100% - var(--so-grid-gutter)) * var(--contact-label-split) / 11)) minmax(0, 1fr);
			grid-template-areas: 'label value';
		}
		:where(.contact__list--plain) .contact__method:where(.contact__method--single) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'value';
		}
	}
	:where(.contact--emphasis-compact) .contact__method {
		padding-block: var(--so-space-sm);
	}
	:where(.contact--emphasis-compact) :global(.contact__value) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* Keep the label and icon separate in the editor and give visitors the full linked row. */
	:where(.contact:not(.contact--editing) .contact__method) :global(a.contact__value)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.contact:not(.contact--editing) .contact__method) :global(a.contact__value:where(:focus-visible)) {
		outline: none;
	}
	:where(.contact__method) :global(a.contact__value:where(:focus-visible))::after {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}

	/* A short value is still a fingertip wide and tall. */
	:where(.contact__text) :global(a.contact__value) {
		min-width: 44px;
		min-height: 44px;
		align-content: center;
	}
	.contact:where([hidden]),
	.contact__content:where([hidden]) {
		display: none;
	}
</style>
