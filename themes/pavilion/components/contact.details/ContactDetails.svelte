<script>
	/**
	 * Contact details: practical contact methods as one ruled list (icon, label, value; the value a link where it has
	 * one), the heading, lead and optional action in a rail beside it from desktop and above it before that. Rows never
	 * show an empty method: a method with no value is left out.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Contact',
		heading = 'How to reach us',
		headingLevel = 'h2',
		lead = 'Ask about a session, a seat at the table or the way in from Cedar Lane. We check messages on weekdays.',
		showIcons = true,
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'beside',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	/** A method with no value has nothing to show, so it is left out rather than drawn as an empty row. */
	const methods = $derived((items ?? []).filter((item) => has(item.value)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || hasAction || methods.length > 0 || !!so_editing);
</script>

{#if shown}
<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasIntro || hasAction}
			<div class={['contact__content', so_o?.content]}>
				{#if hasIntro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if hasAction}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if methods.length > 0}
			<ul class={['contact__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if methods.includes(item)}
						<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
							{#if showIcons && has(item.icon)}
								<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]} aria-hidden="true"><SoIcon name={item.icon} /></div>
							{/if}
							{#if has(item.label)}
								<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
							{/if}
							<SoLink
								data-so-text={so_text?.('items.value', item.id)}
								link={item.link}
								appearance="link"
								dir={item.link?.href?.startsWith('tel:') ? 'ltr' : 'auto'}
								class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}
							>{item.value}</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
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
	}

	:where(.contact) {
		--contact-rule: var(--so-color-border);
		--contact-panel: var(--so-color-surface);
	}
	:where(.contact--tone-inverse) {
		--contact-rule: color-mix(in srgb, currentColor 16%, transparent);
		--contact-panel: color-mix(in srgb, currentColor 6%, transparent);
	}
	.contact {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.contact__inner {
		--contact-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: min(100%, 32rem);
	}
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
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
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* A compact list above or below other reading material, or pairs of cells under an open heading. */
	.contact__inner:where(.contact--layout-stacked *) {
		max-width: var(--so-container-reading);
	}
	.contact__list {
		container: methods / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: clip;
		border: 1px solid var(--contact-rule);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background: var(--contact-panel);
		min-width: 0;
	}
	/* The panel stays light even on a dark opening ground. Unlinked values inherit its ink. */
	.contact__list:where(.contact--tone-opening *) {
		color: var(--so-color-text);
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'label' 'value';
		column-gap: var(--so-space-md);
		align-items: center;
		align-content: center;
		min-width: 0;
		padding: var(--so-space-md);
	}
	.contact__method:where(:has(> .contact__icon)) {
		grid-template-columns: minmax(1.5rem, auto) minmax(0, 1fr);
		grid-template-areas: 'icon label' 'icon value';
	}
	.contact__method:where(:not(:first-child)) {
		border-block-start: 1px solid var(--contact-rule);
	}
	.contact__icon {
		grid-area: icon;
		display: grid;
		place-items: center;
		align-self: start;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.contact__label {
		grid-area: label;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.contact--tone-default, .contact--tone-muted) .contact__label {
		color: var(--so-color-muted);
	}
	:where(.contact__list) :global(.contact__value) {
		grid-area: value;
		display: inline-flex;
		align-items: center;
		justify-self: start;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		min-width: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	:where(.contact__list) :global(a.contact__value) {
		text-decoration-color: currentColor;
		min-height: 44px;
		min-width: min(100%, 44px);
		margin-block: calc(-1 * var(--so-space-xs));
	}

	/* Use a single row only when this list, inside its share of the section, has room for all three cells. */
	@container methods (min-width: 34rem) {
		.contact__method:where(:not(.contact--layout-grid *)) {
			grid-template-columns: minmax(0, 9rem) minmax(0, 1fr);
			grid-template-areas: 'label value';
			padding-inline: var(--so-space-lg);
		}
		.contact__method:where(:not(.contact--layout-grid *):has(> .contact__icon)) {
			grid-template-columns: minmax(1.5rem, auto) minmax(0, 9rem) minmax(0, 1fr);
			grid-template-areas: 'icon label value';
		}
		.contact__method:where(:not(.contact--layout-grid *):not(:has(> .contact__label))) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'value';
		}
		.contact__method:where(:not(.contact--layout-grid *):not(:has(> .contact__label)):has(> .contact__icon)) {
			grid-template-columns: minmax(1.5rem, auto) minmax(0, 1fr);
			grid-template-areas: 'icon value';
		}
		.contact__icon:where(:not(.contact--layout-grid *)) {
			align-self: center;
		}
	}
	@media (min-width: 768px) {
		.contact__list:where(.contact--layout-grid *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.contact__method:where(.contact--layout-grid *) {
			padding: var(--so-space-lg);
		}
		.contact__method:where(.contact--layout-grid *:nth-child(2)) {
			border-block-start: 0;
		}
		.contact__method:where(.contact--layout-grid *:nth-child(even)) {
			border-inline-start: 1px solid var(--contact-rule);
		}
		.contact__method:where(.contact--layout-grid *:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--layout-beside *:has(> .contact__content + .contact__list)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.contact:where(.contact--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.contact__intro:where(.contact--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.contact__eyebrow:where(.contact--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.contact__heading:where(.contact--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.contact__lead:where(.contact--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.contact--tone-opening) :global(:is(.contact__action)) {
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	@media (min-width: 768px) {
		.contact:where(.contact--tone-opening) {
			padding-block-start: var(--so-space-2xl);
		}
	}

	.contact__label:where(.contact--tone-opening *) {
		color: var(--so-color-muted);
	}
</style>
