<script>
	/**
	 * Contact details: the strong move is one ruled definition list (label left, value right, a hairline between rows)
	 * hung from a single ink rule in the wide column, beside the heading rail. Every value that has somewhere to go is an
	 * underlined, tappable link; an address or opening hours are plain words. An optional note sits under the list.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Contact',
		heading = 'How to reach us',
		headingLevel = 'h2',
		lead = 'Tell us what you’d like to discuss and the best time to call you back.',
		items,
		note = '',
		actionLabel = '',
		actionLink = null,
		showIcons = true,
		variant_layout = 'rail',
		so_editing = false,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasRail = $derived(hasIntro || hasAction);
	const shown = $derived((items ?? []).filter(item => so_editing || has(item.value) || has(item.detail)));
	const paired = $derived(shown.every(item => has(item.label)));
	const columnCount = $derived(shown.length === 1 ? 1 : [3, 6].includes(shown.length) ? 3 : 2);

	// Keep a range of times in start-to-end order inside an otherwise right-to-left address or schedule.
	const range = /(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})/u;
</script>

{#snippet line(text)}
	{#each text.split(range) as piece, i (i)}
		{#if i % 2}<bdo dir="ltr">{piece}</bdo>{:else}{piece}{/if}
	{/each}
{/snippet}

{#if shown.length || hasAction || has(note) || so_editing}
<section
	class={['contact', 'so-section', `contact--layout-${variant_layout}`, `contact--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', (!hasRail || (!shown.length && !has(note))) && 'contact__inner--bare', so_o?.container]}>
		{#if hasRail}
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
		{#if shown.length || has(note)}
			<div class={['contact__body', so_o?.body]}>
				{#if shown.length}
					<svelte:element this={paired ? 'dl' : 'div'} class={['contact__list', so_o?.list]} style:--contact-columns={columnCount}>
						{#each items as item (item.id)}
							{#if shown.includes(item)}
								<div class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
									{#if has(item.label)}
										<svelte:element this={paired ? 'dt' : 'p'} class={['contact__term', so_o?.term, so_oi?.[item.id]?.term]}>
											{#if showIcons && has(item.icon)}
												<span class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]} aria-hidden="true"><SoIcon name={item.icon} /></span>
											{/if}
											<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>
										</svelte:element>
									{/if}
									<svelte:element this={paired ? 'dd' : 'div'} class={['contact__definition', so_o?.definition, so_oi?.[item.id]?.definition]}>
										{#if has(item.value)}
											<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class="contact__value"><bdi>{@render line(item.value)}</bdi></SoLink>
										{/if}
										{#if has(item.detail)}
											<p data-so-text={so_text?.('items.detail', item.id)} class={['contact__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{@render line(item.detail)}</p>
										{/if}
									</svelte:element>
								</div>
							{/if}
						{/each}
					</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['contact__note', so_o?.note]}>{@render line(note)}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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

	.contact {
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.contact__inner {
		--contact-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The rail: the intro and its action, flush to the start edge. */
	.contact__content {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	.contact__intro {
		width: 100%;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34rem;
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
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.contact__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.contact__lead {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The list hangs from one ink rule; each row below it is a hairline. */
	.contact__body {
		container: methods / inline-size;
		min-width: 0;
	}
	.contact__list {
		margin: 0;
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.contact__term {
		display: flex;
		gap: var(--so-space-xs);
		align-items: flex-start;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__term {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.contact__icon {
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		min-height: 1lh;
		color: inherit;
	}
	.contact__definition {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	.contact__definition:where(:only-child) {
		grid-column: 1 / -1;
	}
	:where(.contact__definition) :global(.contact__value) {
		white-space: pre-line;
	}
	:where(.contact__definition) :global(a.contact__value) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-height: 44px;
		min-width: min(44px, 100%);
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
	}
	.contact__detail,
	.contact__note {
		max-width: 34rem;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.contact__detail {
		white-space: pre-line;
	}
	.contact__detail:where(:only-child) {
		margin-block-start: 0;
	}
	:where(.contact--tone-inverse) .contact__detail,
	:where(.contact--tone-inverse) .contact__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* Even on desktop, a wide introduction can leave only a phone's width for the list. */
	@container methods (min-width: 32rem) {
		:where(.contact:not(.contact--layout-columns)) .contact__method {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-lg);
			align-items: baseline;
		}
	}
	:where(.contact--layout-columns) .contact__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
	}
	:where(.contact--layout-columns) .contact__method {
		align-content: start;
		grid-row: span 2;
		grid-template-rows: subgrid;
	}
	:where(.contact--layout-columns) .contact__definition:where(:only-child) {
		grid-row: 1 / -1;
	}
	@container methods (min-width: 34rem) {
		:where(.contact--layout-columns) .contact__list {
			grid-template-columns: repeat(min(2, var(--contact-columns)), minmax(0, 1fr));
		}
		:where(.contact--layout-columns) .contact__method:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container methods (min-width: 52rem) {
		:where(.contact--layout-columns) .contact__method:where(:last-child:nth-child(3)) {
			grid-column: auto;
		}

		:where(.contact--layout-columns) .contact__list {
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		:where(.contact--layout-columns, .contact--layout-stacked) .contact__content {
			flex-direction: row;
			justify-content: space-between;
			align-items: end;
			flex-wrap: wrap;
		}
		:where(.contact--layout-columns, .contact--layout-stacked) .contact__intro {
			flex: 1 1 24rem;
		}
	}
	@media (min-width: 1024px) {
		:where(.contact--layout-rail) .contact__inner {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.contact--layout-rail) .contact__inner:where(.contact__inner--bare) {
			grid-template-columns: minmax(0, var(--so-container-reading));
		}
	}
</style>
