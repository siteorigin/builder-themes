<script>
	/**
	 * A preparation sheet. The reader can mark the native boxes even on a printed or script-free
	 * page. The running total is local to this copy of the sheet. There is no form or persistence.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Before we meet',
		heading = 'What to bring to the workshop',
		headingLevel = 'h2',
		lead = 'Pick one job the team finished recently. Bring enough to follow the work from the first call to the last invoice.',
		items,
		note = 'Leave names and account details off any copies.',
		showProgress = true,
		progressLabel = 'Ready',
		barColor = 'var(--so-color-accent)',
		printLabel = 'Print this page',
		resetLabel = 'Clear ticks',
		pinIntro = true,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_density = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_editing = false,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	let ready = $state(false);
	let checked = $state([]);
	const listed = $derived(items.filter((item) => has(item.title) || has(item.detail)));
	const total = $derived(listed.length);
	const count = $derived(listed.filter((item) => checked.includes(item.id)).length);
	const tools = $derived(total > 0 && (has(printLabel) || has(resetLabel)));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasRail = $derived(intro || (total > 0 && showProgress) || tools);
	const linked = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const sheet = $derived(variant_layout === 'sheet' || !intro);
	const pinned = $derived(pinIntro && !sheet && (heading + lead + eyebrow).length < 360);
	onMount(() => {
		ready = true;
	});
</script>

{#if so_editing || intro || total || has(note)}
	<section
		class={[
			'checklist',
			'so-section',
			`checklist--tone-${variant_tone}`,
			`checklist--density-${variant_density}`,
			sheet && 'checklist--sheet',
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['checklist__inner', so_o?.container]}>
			{#if hasRail}
				<div class={['checklist__intro', pinned && 'checklist__intro--pinned', !intro && 'checklist__intro--tools', so_o?.intro]}>
					{#if intro}
						<div class="checklist__words">
							{#if has(eyebrow)}<p class={['checklist__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} class={['checklist__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p class={['checklist__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
						</div>
					{/if}
					{#if (total && showProgress) || tools}
						<div class={['checklist__tools', so_o?.tools]}>
							{#if total && showProgress}
								<div class={['checklist__status', so_o?.status]} role="status" aria-atomic="true">
									{#if has(progressLabel)}<span data-so-text={so_text?.('progressLabel')}>{progressLabel}</span>{/if}
									<bdi dir="ltr">{count} / {total}</bdi>
								</div>
								<div class="checklist__track" aria-hidden="true" style:--checklist-ink={barColor}>
									<div class="checklist__fill" style:inline-size={`${100 * count / total}%`}></div>
								</div>
							{/if}
							{#if tools}
								<div class="checklist__actions">
									{#if has(printLabel)}
										<button
											class={['so-btn', variant_tone === 'inverse' ? 'so-btn--light' : 'so-btn--secondary', 'checklist__print', so_o?.print]}
											type="button" disabled={!ready || so_editing} onclick={() => window.print()}
										><span data-so-text={so_text?.('printLabel')}>{printLabel}</span></button>
									{/if}
									{#if has(resetLabel)}
										<button class={['checklist__reset', so_o?.reset]} type="button" aria-disabled={!count} onclick={() => (checked = [])}>
											<span data-so-text={so_text?.('resetLabel')}>{resetLabel}</span>
										</button>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if total || has(note) || so_editing}
				<div class={['checklist__body', so_o?.body]}>
					{#if total || so_editing}
						<ul class="checklist__list">
							{#each items as item (item.id)}
								{#if so_editing || has(item.title) || has(item.detail)}
									<li class={['checklist__row', so_o?.row, so_oi?.[item.id]?.row]}>
										<label class="checklist__label">
											<input type="checkbox" class="checklist__choice" value={item.id} bind:group={checked} autocomplete="off" disabled={so_editing} />
											<span class="checklist__box" aria-hidden="true"></span>
											<span class="checklist__copy">
												{#if has(item.title)}
													<span class={['checklist__title', so_o?.title, so_oi?.[item.id]?.title]} data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
												{/if}
												{#if has(item.detail)}
													<span class={['checklist__detail', so_o?.detail, so_oi?.[item.id]?.detail]} data-so-text={so_text?.('items.detail', item.id)}>{item.detail}</span>
												{/if}
											</span>
										</label>
										{#if linked(item)}
											<div class="checklist__reference">
												<SoLink class={['checklist__link', so_o?.link, so_oi?.[item.id]?.link]} appearance="text" link={item.link} data-so-text={so_text?.('items.linkLabel', item.id)}>{item.linkLabel}</SoLink>
											</div>
										{/if}
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['checklist__note', so_o?.note]}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	:where(.checklist--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.checklist {
		--checklist-pitch: var(--so-space-md);
		--checklist-rule: color-mix(in srgb, currentColor 22%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
		container: checklist / inline-size;
	}
	.checklist:where(.checklist--density-compact) {
		--checklist-pitch: var(--so-space-xs);
	}
	.checklist__inner {
		--checklist-share: 4;
		max-width: var(--so-container-content);
		margin-inline: auto;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
	}
	.checklist__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		min-width: 0;
	}
	.checklist__words {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.checklist__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.checklist__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	:where(.checklist--sheet) .checklist__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.checklist__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.checklist__tools {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 32rem;
	}
	.checklist__status {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-2xs) var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.checklist__status :where(bdi) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.checklist__track {
		height: 4px;
		background: var(--checklist-rule);
	}
	.checklist__fill {
		height: 100%;
		background: color-mix(in srgb, var(--checklist-ink) 78%, currentColor);
	}
	.checklist__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		align-items: center;
	}
	.checklist__print,
	.checklist__reset {
		min-height: 44px;
		max-width: 100%;
	}
	.checklist__reset {
		min-width: min(44px, 100%);
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		cursor: pointer;
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.22em;
		overflow-wrap: anywhere;
	}
	.checklist__reset:where([aria-disabled='true']) {
		cursor: default;
		text-decoration: none;
		color: var(--so-color-muted);
	}
	/* Keep the native inputs when scripts are disabled. Only the controls that need
	   the page script stand down. */
	:where(:global(:root:not(.so-js))) :is(.checklist__tools, .checklist__intro--tools) {
		display: none;
	}
	.checklist__body {
		--checklist-spacing: 1;
		--checklist-side: 1.5rem;
		--checklist-gap: var(--so-space-sm);
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.checklist__list {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.checklist__row {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: start;
		padding-block: calc(var(--checklist-pitch) * var(--checklist-spacing));
		border-block-end: 1px solid var(--checklist-rule);
	}
	.checklist__label {
		position: relative;
		display: grid;
		grid-template-columns: var(--checklist-side) minmax(0, 1fr);
		column-gap: var(--checklist-gap);
		align-items: start;
		align-content: center;
		cursor: pointer;
		min-height: 44px;
		width: 100%;
	}
	/* The native target spans the label. A separate link below it never toggles the box. */
	.checklist__choice {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.checklist__choice:where(:disabled) {
		pointer-events: none;
	}
	.checklist__box {
		display: grid;
		place-items: center;
		width: var(--checklist-side);
		height: var(--checklist-side);
		margin: 0;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	/* Form the mark from borders. A tick remains a tick with all backgrounds turned off. */
	:where(.checklist__choice:checked) + .checklist__box::before {
		content: '';
		width: 30%;
		height: 58%;
		direction: ltr;
		border-block-end: 2px solid currentColor;
		border-inline-end: 2px solid currentColor;
		transform: translateY(-10%) rotate(45deg);
	}
	.checklist__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		max-width: 42em;
	}
	.checklist__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
	}
	:where(.checklist--density-compact) .checklist__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.checklist__detail {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	.checklist__reference {
		max-width: calc(100% - var(--checklist-side) - var(--checklist-gap));
		margin-inline-start: calc(var(--checklist-side) + var(--checklist-gap));
	}
	:where(.checklist__row) :global(.checklist__link) {
		min-width: min(44px, 100%);
		min-height: 44px;
		max-width: 100%;
		align-content: center;
		color: inherit;
	}
	.checklist__note {
		max-width: 58em;
		padding-block-start: var(--so-space-md);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-wrap: pretty;
	}
	:where(.checklist--tone-inverse) :is(.checklist__lead, .checklist__eyebrow, .checklist__note, .checklist__reset) {
		color: inherit;
	}
	:where(.checklist__choice:focus-visible) + .checklist__box,
	.checklist__reset:where(:focus-visible),
	:where(.checklist__row) :global(.checklist__link:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.checklist__print:where(:focus-visible) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}
	:where(.checklist--tone-inverse) .checklist__print:where(:focus-visible) {
		outline-color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		:where(.checklist__label:hover) .checklist__box {
			border-width: 2px;
		}
		.checklist__reset:where(:hover) {
			text-decoration-thickness: 2px;
		}
	}
	@media (forced-colors: active) {
		.checklist__box {
			border-color: CanvasText;
			color: CanvasText;
		}
		.checklist__track {
			display: none;
		}
	}
	@container checklist (min-width: 54rem) {
		:where(.checklist:not(.checklist--sheet)) .checklist__inner:where(:has(> .checklist__intro + .checklist__body)) {
			--checklist-columns: max(2, var(--so-grid-columns));
			--checklist-span: round(clamp(1, var(--checklist-columns) * var(--checklist-share) / 12, var(--checklist-columns) - 1), 1);
			grid-template-columns: repeat(var(--checklist-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.checklist:not(.checklist--sheet)) .checklist__intro:where(:has(+ .checklist__body)) {
			grid-column: 1 / calc(var(--checklist-span) + 1);
		}
		:where(.checklist:not(.checklist--sheet) .checklist__intro) + .checklist__body {
			grid-column: calc(var(--checklist-span) + 1) / -1;
		}
		:where(.checklist--sheet) .checklist__intro:where(:has(> .checklist__words + .checklist__tools)) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			align-items: end;
			column-gap: var(--so-grid-gutter);
		}
		@media screen and (min-height: 45rem) {
			.checklist__intro:where(.checklist__intro--pinned) {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			}
		}
	}
	@media print {
		.checklist__inner,
		.checklist__intro,
		.checklist__row {
			display: block;
		}
		.checklist__words {
			margin-block-end: var(--so-space-md);
			break-after: avoid;
		}
		.checklist__tools,
		.checklist__reference {
			display: none;
		}
		.checklist__row {
			padding-block: var(--so-space-sm);
			break-inside: avoid;
		}
		.checklist__label {
			min-height: 0;
		}
	}
</style>
