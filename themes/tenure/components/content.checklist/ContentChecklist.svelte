<script>
	/**
	 * A list to use rather than read: the heading, then each thing to find on a line of its own, its name large in the
	 * serif beside a box the size of a fingertip, with what counts as it at the end of the line (under the name on a
	 * phone). Anywhere on the line ticks it; a ticked line steps back, so what is left to find stands out. Nothing
	 * ticked is sent or kept. A button prints the page, where a browser can; on paper the boxes are empty squares to
	 * tick by hand.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'What to bring with you',
		headingLevel = 'h2',
		lead = 'Tick things off as you find them. You do not need everything before we meet.',
		items,
		note = '',
		printLabel = 'Print this page',
		variant_tone = 'default',
		so_text,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Without scripts a print button would do nothing, so it is drawn once there are some.
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
</script>

<section
	class={['checklist', 'so-section', `checklist--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['checklist__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['checklist__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="checklist__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['checklist__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['checklist__list', so_o?.list]} role="list">
				{#each items as item (item.id)}
					<li class={['checklist__item', so_o?.item]}>
						<input
							class="checklist__box"
							type="checkbox"
							autocomplete="off"
							aria-labelledby={`${uid}-${item.id}`}
							aria-describedby={has(item.description) ? `${uid}-${item.id}-text` : undefined}
						/>
						<p id={`${uid}-${item.id}`} data-so-text={so_text?.('items.title', item.id)} class={['checklist__title', so_o?.itemTitle, so_oi?.[item.id]?.itemTitle]}>{item.title}</p>
						{#if has(item.description)}
							<p id={`${uid}-${item.id}-text`} data-so-text={so_text?.('items.description', item.id)} class={['checklist__text', so_o?.itemText, so_oi?.[item.id]?.itemText]}>{item.description}</p>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['checklist__note', so_o?.note]}>{note}</p>{/if}
		{#if has(printLabel) && ready}
			<button type="button" class={['checklist__print', so_o?.print]} onclick={() => window.print()}><span data-so-text={so_text?.('printLabel')}>{printLabel}</span></button>
		{/if}
	</div>
</section>

<style>
	.checklist {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.checklist) {
		--checklist-mark: var(--so-color-brand);
		--checklist-on-mark: var(--so-color-on-brand);
		--checklist-ring: var(--so-color-focus);
	}
	:where(.checklist--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-inverse) {
		--checklist-mark: var(--so-color-on-inverse);
		--checklist-on-mark: var(--so-color-inverse);
		--checklist-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.checklist__inner {
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
	}
	.checklist__intro {
		display: grid;
		gap: var(--so-space-xs);
	}
	.checklist__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.checklist__heading {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.checklist__lead,
	.checklist__note {
		max-width: 36em;
		text-wrap: pretty;
	}

	.checklist__list {
		--checklist-title-share: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.checklist__item {
		position: relative;
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-2xs) var(--so-space-md);
	}
	/* The box is drawn here and its target covers the whole line. */
	.checklist__box {
		appearance: none;
		display: grid;
		place-items: center;
		grid-row: 1 / span 2;
		width: 2.75rem;
		height: 2.75rem;
		margin: 0;
		border: 1.5px solid currentColor;
		border-radius: var(--so-radius-sm);
		background-color: transparent;
		color: inherit;
		cursor: pointer;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.checklist__box::before {
		content: '';
		width: 0.7rem;
		height: 1.3rem;
		margin-block-start: -0.3rem;
		border: solid var(--checklist-on-mark);
		border-block-width: 0 3px;
		border-inline-width: 0 3px;
		opacity: 0;
		transform: rotate(42deg);
	}
	.checklist__box::after {
		content: '';
		position: absolute;
		inset: calc(-0.5 * var(--so-space-md)) 0;
	}
	.checklist__box:where(:checked) {
		border-color: var(--checklist-mark);
		background-color: var(--checklist-mark);
	}
	.checklist__box:where(:checked)::before {
		opacity: 1;
	}
	.checklist__box:where(:focus-visible) {
		outline: 3px solid var(--checklist-ring);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.checklist__box:where(:hover:not(:checked)) {
			background-color: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
	.checklist__title {
		align-self: center;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.checklist__text {
		grid-column: 2;
		max-width: 32em;
		text-wrap: pretty;
	}
	/* Found: the line steps back. The mix keeps its words readable on every ground. */
	:is(.checklist__title, .checklist__text):where(.checklist__box:checked ~ *) {
		color: color-mix(in srgb, currentColor 72%, transparent);
	}

	.checklist__print {
		justify-self: start;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.3em;
		cursor: pointer;
	}
	.checklist__print:where(:focus-visible) {
		outline: 2px solid var(--checklist-ring);
		outline-offset: 3px;
	}

	@media (min-width: 768px) {
		.checklist__list {
			gap: var(--so-space-xl);
		}
		.checklist__item {
			grid-template-columns: 3.5rem calc((100% - 3.5rem - 2 * var(--so-space-lg)) * var(--checklist-title-share) / 13) minmax(0, 1fr);
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		.checklist__box {
			grid-row: 1;
			width: 3.5rem;
			height: 3.5rem;
		}
		.checklist__title {
			line-height: 1.05;
		}
		.checklist__text {
			grid-column: 3;
		}
	}
	@media (min-width: 1024px) {
		.checklist__title {
			font-size: var(--so-text-display-size);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.checklist__box {
			transition: none;
		}
	}
	@media (forced-colors: active) {
		.checklist__box:where(:checked)::before {
			border-color: CanvasText;
		}
	}
	@media print {
		.checklist {
			padding-block: 1.5rem;
			background: none;
			color: CanvasText;
			break-inside: avoid;
		}
		.checklist__print {
			display: none;
		}
	}
</style>
