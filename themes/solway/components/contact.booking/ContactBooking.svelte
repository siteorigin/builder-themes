<script>
	/**
	 * A reception desk in two parts. Each reason has its own instructions and destination. A radio changes the
	 * instructions only. The visitor follows the link to get in touch. With one reason, in Edit and on paper the
	 * directions stand beside their labels without needing a choice.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How can we help?',
		headingLevel = 'h2',
		lead = '',
		items,
		showIcons = true,
		actionStyle = 'primary',
		variant_tone = 'default',
		variant_layout = 'choose',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const linked = (item) => has(item.actionLabel) && has(item.actionLink);
	const shown = $derived((items ?? []).filter((item) =>
		so_editing || (has(item.title) && (has(item.heading) || has(item.text) || has(item.note) || linked(item)))
	));
	const choose = $derived(!so_editing && variant_layout === 'choose' && shown.length > 1);
</script>

{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['booking', 'so-section', `booking--tone-${variant_tone}`, `booking--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['booking__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['booking__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['booking__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} id={`${uid}-heading`} data-so-text={so_text?.('heading')} class={['booking__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['booking__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<fieldset class={['booking__routes', so_o?.routes]} data-choose={choose || undefined} data-many={shown.length > 4 || undefined} style:--booking-count={shown.length}
				aria-labelledby={has(heading) ? `${uid}-heading` : undefined}>
				{#each items as item, index (item.id)}
					{#if shown.includes(item)}
						<svelte:element
							this={choose ? 'label' : 'div'} id={`${uid}-reason-${index}`}
							class={['booking__choice', so_o?.choice, so_oi?.[item.id]?.choice]}
						>
							{#if choose}
								<input class="booking__radio" type="radio" name={`${uid}-reason`} value={item.id}
									checked={shown[0] === item} aria-controls={`${uid}-step-${index}`} />
							{/if}
							<span data-so-text={so_text?.('items.title', item.id)} class={['booking__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</span>
						</svelte:element>
						<div class={['booking__panel', choose && 'so-surface', so_o?.panel, so_oi?.[item.id]?.panel]}
							id={`${uid}-step-${index}`} role="group" aria-labelledby={`${uid}-reason-${index}`}>
							{#if showIcons && has(item.icon)}
								<span aria-hidden="true" class={['booking__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} class="booking__glyph" /></span>
							{/if}
							{#if has(item.heading)}
								<p data-so-text={so_text?.('items.heading', item.id)} class={['booking__next', so_o?.next, so_oi?.[item.id]?.next]}>{item.heading}</p>
							{/if}
							{#if has(item.text)}
								<p data-so-text={so_text?.('items.text', item.id)} class={['booking__text', so_o?.text, so_oi?.[item.id]?.text]}>{item.text}</p>
							{/if}
							{#if has(item.note)}
								<p data-so-text={so_text?.('items.note', item.id)} class={['booking__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>
							{/if}
							{#if linked(item)}
								<SoLink data-so-text={so_text?.('items.actionLabel', item.id)} link={item.actionLink} appearance={actionStyle}
									class={['booking__action', so_o?.action, so_oi?.[item.id]?.action]}>{item.actionLabel}</SoLink>
							{/if}
						</div>
					{/if}
				{/each}
			</fieldset>
		{/if}
	</div>
</section>
{/if}

<style>
	.booking {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.booking:where(.booking--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.booking:where(.booking--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.booking__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.booking__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.booking--tone-inverse) .booking__eyebrow {
		color: var(--so-color-accent);
	}
	.booking__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	.booking__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.booking--tone-inverse) .booking__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.booking:where(.booking--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.booking--tone-opening) .booking__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.booking--tone-opening) .booking__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}

	.booking__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
		container-type: inline-size;
	}
	.booking__routes {
		--booking-choice: 5;
		--booking-first: calc((100% - var(--so-grid-gutter)) * var(--booking-choice) / 12);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		border: none;
		min-inline-size: 0;
	}
	.booking__choice {
		min-width: 0;
		display: flex;
		gap: var(--so-space-md);
		align-items: flex-start;
		padding-block: var(--so-space-md);
		min-height: 2.75rem;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.booking__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-width: 27em;
	}
	.booking__radio {
		display: none;
	}
	.booking__panel {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-sm);
		padding-block-end: var(--so-space-lg);
	}
	.booking__icon {
		width: 2rem;
		height: auto;
		aspect-ratio: 1;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.booking__icon) :global(.booking__glyph) {
		display: block;
		width: 100%;
		height: 100%;
	}
	.booking__next {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
	}
	.booking__text {
		max-width: 27em;
	}
	.booking__note {
		max-width: 27em;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.booking__panel) :global(.booking__action) {
		margin-block-start: var(--so-space-xs);
		min-height: 2.75rem;
	}

	:where(.booking__routes[data-choose]) .booking__panel {
		padding: var(--so-space-card-inset, var(--so-space-lg));
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}

	/* A list on paper and in browsers without :has(). The radio and its step are neighbours in the
	   reading order. On a phone, group the short options above the selected step to avoid moving them. */
	@supports selector(:has(*)) {
		@media screen {
			.booking__radio {
				/* Let even a small mark keep a 44px hit area, in addition to its full-row label. */
				--mark: 1.25rem;
				border-radius: var(--so-radius-pill);
				--edge: calc(var(--mark) / 2 - 22px);
				appearance: none;
				flex: none;
				display: grid;
				place-items: center;
				width: 44px;
				height: 44px;
				margin-inline: var(--edge);
				margin-block: max(var(--edge), 0.8rem - 22px) var(--edge);
				border: 0;
				padding: 0;
				background: transparent;
				color: inherit;
				cursor: pointer;
			}
			.booking__radio::before {
				content: '';
				grid-area: 1 / 1;
				box-sizing: border-box;
				width: var(--mark);
				aspect-ratio: 1;
				border: 2px solid currentColor;
				border-radius: var(--so-radius-pill);
			}
			.booking__radio:where(:checked)::after {
				content: '';
				grid-area: 1 / 1;
				border: 0.3rem solid currentColor;
				border-radius: var(--so-radius-pill);
			}
			.booking__radio:where(:focus-visible) {
				outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
				outline-offset: calc(var(--edge) + 3px);
			}
			:where(.booking__routes[data-choose]) .booking__choice {
				cursor: pointer;
				scroll-margin-block: var(--so-space-md);
			}
			:where(.booking__choice:has(.booking__radio:not(:checked))) + .booking__panel {
				display: none;
			}
			:where(.booking__routes[data-choose]) .booking__panel {
				order: 1;
				align-self: start;
				margin-block-start: var(--so-space-md);
			}
		}
	}

	/* With many reasons on a phone, keep the selected step next to its label, in sight. */
	@container (max-width: 43.99rem) {
		:where(.booking__routes[data-choose][data-many]) .booking__panel {
			order: 0;
			margin-block: 0 var(--so-space-md);
		}
	}
	@container (min-width: 44rem) {
		.booking__routes {
			grid-template-columns: var(--booking-first) minmax(0, 1fr);
		}
		:where(.booking__routes:not([data-choose])) .booking__panel {
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}
		@supports selector(:has(*)) {
			@media screen {
				.booking__routes:where([data-choose]) {
					grid-template-rows: repeat(var(--booking-count), auto);
				}
				:where(.booking__routes[data-choose]) .booking__choice {
					grid-column: 1;
					align-items: center;
				}
				:where(.booking__routes[data-choose]) .booking__radio {
					margin-block: var(--edge);
				}
				:where(.booking__routes[data-choose]) .booking__panel {
					grid-column: 2;
					grid-row: 1 / -1;
					margin-block-start: 0;
				}
			}
		}
	}
	@media print {
		.booking__choice {
			break-after: avoid;
		}
		.booking__panel {
			break-inside: avoid;
			box-shadow: none;
			margin-block-end: var(--so-space-md);
		}
	}
</style>
