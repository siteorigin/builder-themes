<script>
	/** Each tick belongs to this visit to the page. Nothing is sent or stored. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Before the walk',
		headingLevel = 'h2',
		lead = 'Tick things off as you go, or print the list to take with you.',
		image,
		items,
		variant_layout = 'rail',
		variant_tone = 'default',
		showCount = variant_layout !== 'compact',
		countLabel = 'Checked',
		doneLabel = 'All done',
		resetLabel = 'Clear ticks',
		slot_notes = undefined,
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const named = $derived((items ?? []).filter((item) => has(item.name)));
	const groupHeading = $derived(`h${Math.min(6, Math.max(2, Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0)))}`);
	const groups = $derived(new Set(named.filter((item, index) =>
		has(item.group) && item.group.trim() !== named[index - 1]?.group?.trim()
	).map((item) => item.id)));

	let checked = $state([]);
	const count = $derived(named.filter((item) => checked.includes(item.id)).length);
	const label = $derived(count === named.length && has(doneLabel) ? doneLabel : countLabel);
</script>

{#if hasIntro || named.length || has(image) || slot_notes || so_editing}
	<section
		class={['packing', 'so-section', `packing--tone-${variant_tone}`, `packing--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['packing__inner', so_o?.container]}>
			{#if hasIntro || has(image)}
				<div class={['packing__opening', so_o?.opening]}>
					{#if hasIntro}
						<div class={['packing__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['packing__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['packing__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['packing__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if has(image)}
						<div class="packing__frame">
							<SoImage image={image} fallbackAlt={heading} sizes="(min-width: 832px) 45vw, 100vw" class={['packing__image', so_o?.image]} />
						</div>
					{/if}
				</div>
			{/if}
			{#if named.length || slot_notes || so_editing}
				<div class={['packing__sheet', so_o?.sheet]}>
					{#if named.length}
						{#if showCount}
							<div class="packing__progress">
								<p class={['packing__count', so_o?.count]} role="status" aria-atomic="true">
									<bdi dir="ltr">{count} / {named.length}</bdi>
									{#if has(label)}<span class={['packing__caption', so_o?.caption]}>{label}</span>{/if}
								</p>
								{#if has(resetLabel)}
									<button class="packing__clear so-btn so-btn--secondary" type="button"
										aria-disabled={!count} onclick={() => { checked = []; }}
									>{resetLabel}</button>
								{/if}
								<div class="packing__marks" aria-hidden="true">
									{#each named as item, index (item.id)}
										<span class={['packing__mark', index < count && 'packing__mark--done']}></span>
									{/each}
								</div>
							</div>
						{/if}
						<ul class={['packing__list', so_o?.list]} role="list">
							{#each items as item (item.id)}
								{#if has(item.name)}
									<li class={['packing__item', so_o?.item, so_oi?.[item.id]?.item]}>
										{#if groups.has(item.id)}
											<svelte:element this={groupHeading} data-so-text={so_text?.('items.group', item.id)} class={['packing__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</svelte:element>
										{/if}
										<label class={['packing__row', so_o?.row, so_oi?.[item.id]?.row]}>
											<input class="packing__box" type="checkbox" value={item.id} autocomplete="off" disabled={so_editing} bind:group={checked} />
											<span class="packing__text">
												<span class={['packing__name', so_o?.name, so_oi?.[item.id]?.name]} data-so-text={so_text?.('items.name', item.id)}>{item.name}</span>
												{#if has(item.detail)}
													<span class={['packing__detail', so_o?.detail, so_oi?.[item.id]?.detail]} data-so-text={so_text?.('items.detail', item.id)}>{item.detail}</span>
												{/if}
											</span>
										</label>
									</li>
								{/if}
							{/each}
						</ul>
					{:else if so_editing && !slot_notes}
						<p>Name an item to start the list.</p>
					{/if}
					{#if slot_notes}
						<div class={['packing__notes', so_o?.notes]}>
							{@render slot_notes()}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.packing {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		container: packing / inline-size;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		--packing-rule: var(--so-color-border);
		--packing-muted: var(--so-color-muted);
		--packing-accent: var(--so-color-brand);
	}
	.packing:where(.packing--tone-muted) {
		background: var(--so-color-surface-alt);
		--packing-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.packing:where(.packing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--packing-rule: color-mix(in srgb, var(--so-color-on-inverse) 32%, transparent);
		--packing-muted: var(--so-color-on-inverse);
		--packing-accent: var(--so-color-accent);
	}
	.packing__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		--packing-share: 5;
	}
	.packing__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.packing__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--packing-accent);
	}
	.packing__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 22ch;
		text-wrap: balance;
	}
	.packing__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 48ch;
		color: var(--packing-muted);
	}
	.packing__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	.packing__opening,
	.packing__sheet,
	.packing__notes {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.packing__frame {
		overflow: clip;
		max-width: 38rem;
	}
	.packing__image {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.packing__progress {
		display: none;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--so-space-sm);
	}
	.packing__count {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		flex-wrap: wrap;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.packing__caption,
	.packing__group {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--packing-accent);
	}
	.packing__clear {
		max-width: 100%;
		min-width: 0;
	}
	.packing__clear:where([aria-disabled="true"]) {
		cursor: default;
		border-color: var(--packing-rule);
		color: var(--packing-muted);
		background: transparent;
	}
	.packing__marks {
		flex-basis: 100%;
		display: flex;
		gap: 2px;
	}
	.packing__mark {
		flex: 1;
		border-block-start: 3px solid var(--packing-rule);
	}
	.packing__mark:where(.packing__mark--done) {
		border-color: var(--packing-accent);
	}
	.packing__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.packing__item {
		border-block-end: 1px solid var(--packing-rule);
	}
	.packing__group {
		padding-block-end: var(--so-space-sm);
	}
	.packing__group:where(.packing__item:not(:first-child) *) {
		padding-block-start: var(--so-space-xl);
	}
	.packing__row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--so-space-sm);
		align-items: center;
		cursor: pointer;
		padding-block: var(--so-space-sm);
	}
	.packing__row:where(.packing__item:first-child *),
	.packing__row:where(.packing__group + *) {
		border-block-start: 1px solid var(--packing-rule);
	}
	.packing__row:where(.packing--layout-compact *) {
		padding-block: var(--so-space-xs);
	}
	.packing__box {
		display: grid;
		place-items: center;
		appearance: none;
		background: transparent;
		color: inherit;
		margin: 0;
		padding: 0;
		width: 44px;
		height: 44px;
		border: 0;
		cursor: inherit;
	}
	.packing__box::before,
	.packing__box:where(:checked)::after {
		content: '';
		grid-area: 1 / 1;
	}
	.packing__box::before {
		border: 1px solid currentColor;
		width: 1.375rem;
		height: 1.375rem;
		border-radius: var(--so-radius-sm);
	}
	.packing__box:where(:checked)::after {
		direction: ltr;
		border-inline-end: 2px solid currentColor;
		border-block-end: 2px solid currentColor;
		width: 0.5rem;
		height: 0.875rem;
		transform: translateY(-0.125rem) rotate(45deg);
	}
	.packing__box:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.packing__box:where(.packing__row:hover *)::before {
			border-width: 2px;
		}
	}
	.packing__text {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.packing__name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.packing__detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--packing-muted);
		max-width: 60ch;
	}
	@media screen {
		:global(:where(.so-js)) .packing__progress {
			display: flex;
		}
	}
	@container packing (min-width: 52rem) {
		.packing__inner:where(.packing--layout-rail *):where(:has(.packing__opening + .packing__sheet)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter, var(--so-space-lg))) * var(--packing-share) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
		}
		.packing__opening:where(:not(.packing--layout-rail *)):where(:has(.packing__intro + .packing__frame)) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			align-items: center;
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
		}
	}
	@media print {
		.packing__opening:where(:not(:has(.packing__intro))),
		.packing__frame,
		.packing__progress {
			display: none;
		}
		.packing__opening:where(:has(.packing__intro)),
		.packing__inner {
			display: block;
		}
		.packing__intro {
			margin-block-end: var(--so-space-lg);
		}
		.packing__item {
			break-inside: avoid;
		}
		.packing__row {
			padding-block: var(--so-space-xs);
		}
	}
</style>
