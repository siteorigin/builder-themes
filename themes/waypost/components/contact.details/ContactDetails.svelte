<script>
	/**
	 * Contact details: the heading, a line on how soon you reply and an optional action in a rail at the start, beside
	 * a ruled list of ways to reach the place: label over value on a phone, label and value in columns from tablet, each
	 * value a real link where it has one (an email address, a phone number, a map). Columns puts the methods below the introduction, side by side as space allows.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Reception',
		heading = 'Contact details',
		headingLevel = 'h2',
		lead = 'Call about an arrival today or email us with dates for a future stay.',
		items,
		actionLabel = '',
		actionLink = null,
		showIcons = true,
		variant_layout = 'rail',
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const methods = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.value) || (so_editing && has(item?.label))));
	const columns = $derived(variant_layout === 'columns');
	const split = $derived(!columns && methods.length > 0 && (hasIntro || actionShown));
</script>

{#if hasIntro || actionShown || methods.length || so_editing}
	<section
		class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['contact__inner', so_o?.container]}>
			{#if hasIntro || actionShown}
				<div class={['contact__content', so_o?.content, split && so_o?.railIntro]}>
					{#if hasIntro}
						<div class={['contact__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
			{#if methods.length}
				<ul class={['contact__list', columns && 'contact__list--columns', so_o?.list, columns && so_o?.columns, split && so_o?.railMethods]} role="list">
					{#each items as item (item.id)}
						{#if methods.includes(item)}
							{@const icon = showIcons && has(item.icon)}
							<li class={['contact__method', icon && 'contact__method--icon', so_o?.method, so_oi?.[item.id]?.method]}>
								{#if icon}
									<div class="contact__icon-cell">
										<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
									</div>
								{/if}
								{#if has(item.label)}
									<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
								{/if}
								{#if has(item.value)}
									<span class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>
										<SoLink
										data-so-text={so_text?.('items.value', item.id)}
										link={item.link}
										appearance="plain"
										dir={item.link?.href?.startsWith('tel:') ? 'ltr' : 'auto'}
										class="contact__detail"
									>{item.value}</SoLink>
									</span>
									{#if has(item.note)}
										<span data-so-text={so_text?.('items.note', item.id)} class={['contact__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</span>
									{/if}
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.contact {
		overflow-wrap: anywhere;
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
		min-inline-size: 0;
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
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: var(--so-color-on-inverse);
	}

	/* The methods: label over value on a phone, each row ruled off below the strong rule the list hangs from. */
	.contact__list {
		--contact-measure: 17;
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
		align-content: start;
		min-inline-size: 0;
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
		grid-row: 1 / span 3;
		max-inline-size: 3rem;
		display: flex;
		align-items: flex-start;
	}
	.contact__icon {
		display: flex;
		align-items: flex-start;
		inline-size: 1.25em;
		max-inline-size: 100%;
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
		color: var(--so-color-on-inverse);
	}
	:is(.contact__value, .contact__note):where(.contact__method--icon > *) {
		grid-column: 2;
	}
	.contact__value {
		min-inline-size: 0;
	}
	:where(.contact__value) :global(.contact__detail) {
		display: inline-flex;
		align-items: center;
		max-inline-size: 100%;
		min-block-size: 44px;
		color: inherit;
	}
	:where(.contact__value) :global(.contact__detail:where([href])) {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.contact__value) :global(.contact__detail:where([href]:hover)) {
			text-decoration-color: currentColor;
		}
	}
	.contact__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__note {
		color: var(--so-color-on-inverse);
	}

	/* The rail can take up to seven columns. Only put the label beside
	   the value if the list itself still has room for both. */
	:where(.contact--layout-rail) .contact__list {
		container-type: inline-size;
	}
	@container (min-width: 34rem) {
		.contact__method:where(.contact--layout-rail *) {
			grid-template-columns: minmax(0, 30%) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: center;
		}
		.contact__method:where(.contact--layout-rail *):where(.contact__method--icon) {
			grid-template-columns: minmax(1.5rem, max-content) minmax(0, 1fr) minmax(0, calc(70% - var(--so-space-md)));
		}
		.contact__icon-cell:where(.contact--layout-rail *) {
			grid-row: auto;
		}
		:is(.contact__value, .contact__note):where(.contact--layout-rail *) {
			grid-column: -2;
		}
	}

	/* The second layout reads across, with a rule above each method. */
	.contact__list--columns {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--contact-measure) * 1rem), 1fr));
		column-gap: var(--so-space-lg);
		border: 0;
	}
	.contact__method:where(.contact--layout-columns *) {
		border-block-start: 1px solid var(--contact-strong);
		border-block-end: 0;
	}
	@media (min-width: 768px) {
		.contact__value {
			font-family: var(--so-text-lead-family);
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			font-weight: var(--so-text-lead-weight);
			letter-spacing: var(--so-text-lead-tracking);
		}
		.contact__content:where(.contact--layout-columns *) {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: end;
			justify-content: space-between;
			border: 0;
			padding-block-start: 0;
		}
		.contact__intro:where(.contact--layout-columns *) {
			flex: 1 1 24rem;
		}
		:where(.contact--layout-columns) :global(.contact__action) {
			flex: none;
		}
		.contact__lead:where(.contact--layout-columns *) {
			max-width: 40em;
		}
	}
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--layout-rail *) {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-3xl);
		}
		.contact__content:where(.contact--layout-rail *) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			flex: var(--contact-split) 1 0;
		}
		.contact__list:where(.contact--layout-rail *) {
			flex: calc(12 - var(--contact-split)) 1 0;
		}
	}
</style>
