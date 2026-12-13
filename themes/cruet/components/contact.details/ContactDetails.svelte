<script>
	/**
	 * Ways to reach us, set as a plain list. The heading, a line of copy and the one action sit in a rail at the start;
	 * beside it the list hangs from one ink hairline, each way (address, hours, phone, email) a row on a dotted hairline
	 * with a small label over the value, set in the menu's display face so it scans like a line of the menu. A value
	 * that is a link (a phone number, an email address, a map) takes the brand colour and an underline. The stacked list
	 * gives long addresses room, and two columns set the details in pairs, with their labels above them.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Visit us',
		heading = 'Find us, call us, or write',
		headingLevel = 'h2',
		lead = 'Call during service for a table tonight, or email us about a private dinner.',
		items = [],
		showIcons = true,
		actionLabel = 'Email us',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && has(actionLink));
	const filled = (item) => has(item?.label) || has(item?.value);
	const hasMethods = $derived((items ?? []).some(filled));
</script>

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} hidden={!intro && !action && !hasMethods && !so_editing} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', variant_layout === 'default' && (intro || action) && hasMethods && 'contact__inner--split', so_o?.container]}>
		{#if intro || has(actionLabel)}
			<div class={['contact__content', so_o?.content]}>
				{#if intro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				<!-- A follow-on action, outlined: a page's one filled action is its masthead's or its closing band's. -->
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if hasMethods}
			<ul class={['contact__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if filled(item)}
						<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
							{#if showIcons && has(item.icon)}
								<div class="contact__mark"><div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div></div>
							{/if}
							{#if has(item.label)}
								<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
							{/if}
							{#if has(item.value)}
								<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.contact {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts read, set at no weight so each tone below can restate them. */
	:where(.contact) {
		--contact-rule: color-mix(in srgb, currentColor 38%, transparent);
		--contact-quiet: var(--so-color-muted);
		--contact-label: var(--so-color-brand);
		--contact-mark: var(--so-color-olive, var(--so-color-muted));
		--contact-link: var(--so-color-brand);
	}
	:where(.contact--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.contact--tone-inverse) {
		--contact-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--contact-label: var(--so-color-accent);
		--contact-mark: var(--so-color-accent);
		--contact-link: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.contact__inner {
		--contact-split: 4;
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* From desktop the words and the action sit in a rail beside the list. */
	@media (min-width: 1024px) {
		.contact__inner--split {
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-line: calc(round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1) + 1);
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
			align-items: start;
		}
		/* The rail every Cruet section shares beside a list: a third for the words to start, the rest for the list. */
		:where(.contact__inner--split) .contact__content {
			grid-column: 1 / var(--contact-line);
		}
		:where(.contact__inner--split) .contact__list {
			grid-column: var(--contact-line) / -1;
		}
	}
	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
	}
	/* SoLink leaves out an unlinked button. Its rail must leave the grid with it. */
	.contact__content:where(:not(:has(> *))) {
		display: none;
	}
	.contact__intro {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.contact__eyebrow {
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--contact-label);
	}
	.contact__heading {
		margin: 0;
		max-inline-size: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.contact__lead {
		margin: var(--so-space-sm) 0 0;
		max-inline-size: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--contact-quiet);
		text-wrap: balance;
	}

	.contact__eyebrow:where(:last-child) {
		margin-block-end: 0;
	}
	.contact__lead:where(:first-child) {
		margin-block-start: 0;
	}

	/* The list: hung from one ink hairline (the masthead rule is kept for a page's key heads), a row for each way to reach us. */
	.contact__list {
		--contact-label-width: 9;
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		list-style: none;
		margin: 0;
		padding: 0;
		border-block-start: 1px solid currentColor;
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--contact-rule);
	}
	.contact__method:where(:has(> .contact__mark)) {
		grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
	}
	.contact__method:where(:first-child) {
		border-block-start: 0;
	}
	/* The icon's column is as wide as the icon's own box. */
	.contact__mark {
		grid-row: 1 / span 2;
	}
	.contact__icon {
		display: grid;
		place-items: center;
		inline-size: var(--so-space-lg);
		max-inline-size: 18cqi;
		min-block-size: 1lh;
		color: var(--contact-mark);
	}
	.contact__label {
		grid-column: -2;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--contact-quiet);
	}
	:where(.contact__method) :global(.contact__value) {
		grid-column: -2;
		display: block;
		/* A phone or an email always reads left to right; on a right-to-left page it still starts beside its label. */
		justify-self: start;
		max-inline-size: 100%;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-h2-weight);
		font-variant-numeric: lining-nums;
	}
	/*
	 * A value that goes somewhere is a link: the brand colour and the family's resting underline, so a phone or an
	 * email reads as one to tap beside a value that stays ink, by more than its colour.
	 */
	:where(.contact__method) :global(:where(a).contact__value) {
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		color: var(--contact-link);
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.contact__method) :global(:where(a).contact__value:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
	/* On a phone a linked value's 44 px target reaches into the row's padding above and below it, so a one-line row
	   keeps even space over its label and under its value. */
	:where(.contact__method) :global(:where(a).contact__value) {
		--contact-target-pad: max(0px, calc((44px - 1lh) / 2));
		padding-block: var(--contact-target-pad);
		margin-block: calc(-1 * var(--contact-target-pad));
	}
	/* Let the actual width of the list decide when a method can carry its label beside it. */
	@container (min-width: 32rem) {
		:where(.contact:not(.contact--layout-columns)) .contact__method {
			grid-template-columns: minmax(0, min(32%, var(--contact-label-width) * 1rem)) minmax(0, 1fr);
			align-items: center;
		}
		:where(.contact:not(.contact--layout-columns)) .contact__method:where(:has(> .contact__mark)) {
			grid-template-columns: minmax(0, max-content) minmax(0, min(32%, var(--contact-label-width) * 1rem)) minmax(0, 1fr);
		}
		:where(.contact:not(.contact--layout-columns)) .contact__mark {
			grid-row: 1;
		}
		:where(.contact:not(.contact--layout-columns)) .contact__label {
			grid-column: -3;
		}
		:where(.contact:not(.contact--layout-columns) .contact__method) :global(.contact__value) {
			min-block-size: 44px;
			align-content: center;
			padding-block: 0;
			margin-block: 0;
		}
		:where(.contact:not(.contact--layout-columns)) .contact__label:where(:last-child),
		:where(.contact:not(.contact--layout-columns) .contact__method:not(:has(.contact__label))) :global(.contact__value) {
			grid-column: -3 / -1;
		}
	}
	@container (min-width: 42rem) {
		:where(.contact--layout-stacked, .contact--layout-columns) .contact__content {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
		}
		:where(.contact--layout-stacked, .contact--layout-columns) :global(.contact__action) {
			max-inline-size: 40%;
		}
		:where(.contact--layout-columns) .contact__list:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.contact--layout-columns) .contact__method:where(:nth-child(2)) {
			border-block-start: 0;
		}
		:where(.contact--layout-columns) .contact__method:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
</style>
