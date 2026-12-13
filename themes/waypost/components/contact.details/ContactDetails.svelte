<script>
	/**
	 * Contact details: the heading, a line on how soon you reply and an optional action in a rail at the start, beside
	 * a ruled list of ways to reach the place: label over value on a phone, label and value in columns from tablet, each
	 * value a real link where it has one (an email address, a phone number, a map). The icon of a method is optional.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Alder House',
		heading = 'Contact details',
		headingLevel = 'h2',
		lead = 'Reception answers the telephone from 7am to 10pm. Emails are read every day and answered within two working days.',
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const actionShown = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || actionShown}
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
				{#if actionShown}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['contact__list', so_o?.list]}>
				{#each items as item (item.id)}
					<li class={['contact__method', has(item.icon) && 'contact__method--icon', so_o?.method, so_oi?.[item.id]?.method]}>
						{#if has(item.icon)}
							<div class="contact__icon-cell">
								<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
							</div>
						{/if}
						<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>
						<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class="contact__value">{item.value}</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.contact {
		--contact-rule: var(--so-color-border);
		--contact-strong: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.contact:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--contact-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.contact:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--contact-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--contact-strong: var(--so-color-on-inverse);
	}

	.contact__inner {
		--contact-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The rail: heading, a line on how to reach us and the one action. */
	.contact__content {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--contact-strong);
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		color: var(--so-color-accent);
	}
	.contact__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.contact__lead {
		max-width: 26em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The methods: label over value on a phone, each row ruled off below the strong rule the list hangs from. */
	.contact__list {
		min-width: 0;
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--contact-strong);
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--contact-rule);
	}
	.contact__method:where(.contact__method--icon) {
		grid-template-columns: minmax(1.5rem, max-content) minmax(0, 1fr);
		column-gap: var(--so-space-md);
	}
	.contact__icon-cell {
		grid-row: 1 / span 2;
		display: flex;
		align-items: flex-start;
	}
	.contact__icon {
		display: flex;
		align-items: flex-start;
		inline-size: 1.25em;
		color: var(--so-color-brand);
	}
	:where(.contact__icon) :global(.so-icon) {
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 1;
	}
	:where(.contact--tone-inverse) .contact__icon {
		color: var(--so-color-accent);
	}
	.contact__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.contact__method) :global(.contact__value) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-height: 44px;
	}

	/* From tablet the label and the value take columns of their own, so the values line up down the list. */
	@media (min-width: 768px) {
		:where(.contact__method) :global(.contact__value) {
			font-family: var(--so-text-lead-family);
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			letter-spacing: var(--so-text-lead-tracking);
		}
		.contact__method {
			grid-template-columns: minmax(8rem, 12rem) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		.contact__method:where(.contact__method--icon) {
			grid-template-columns: minmax(1.5rem, max-content) minmax(7rem, 11rem) minmax(0, 1fr);
		}
		.contact__icon-cell {
			grid-row: auto;
		}
	}
	@media (min-width: 1024px) {
		.contact__inner {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-3xl);
		}
		.contact__content {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			flex: var(--contact-split) 1 0;
			min-width: 0;
		}
		.contact__list {
			flex: calc(12 - var(--contact-split)) 1 0;
			min-width: 0;
		}
	}
</style>
