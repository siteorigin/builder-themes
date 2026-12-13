<script>
	/**
	 * A sign for opening or session times. Its words are the schedule, including exceptions,
	 * late nights, split hours and days closed. The optional marker only identifies a weekday.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Millbrook Community Hall',
		heading = 'When to come by',
		headingLevel = 'h2',
		lead = 'Join us for lunch, bring a repair or spend a morning in the garden.',
		signTitle = 'Weekly sessions',
		items,
		showToday = false,
		timeZone = '',
		todayLabel = 'Today',
		notice = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'hanging',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && has(actionLink));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const filled = (item) => has(item.hours) && has(item.day);
	const listed = $derived(items?.some(filled));
	const scheduled = $derived(items?.some((item) => filled(item) && item.weekday && item.weekday !== 'none'));

	// The site can be exported months before a visit. Only add the marker on the visitor's device,
	// using the venue's clock. A missing or unknown zone leaves the weekly sign as printed.
	let today = $state('');
	$effect(() => {
		today = '';
		const zone = timeZone?.trim();
		if (!showToday || !scheduled || !has(todayLabel) || !zone) return;
		let day;
		try {
			day = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: zone });
		} catch {
			return;
		}
		let timer;
		const refresh = () => {
			clearTimeout(timer);
			if (document.hidden) return;
			const now = Date.now();
			today = day.format(now).toLowerCase();
			timer = setTimeout(refresh, 60000 - now % 60000);
		};
		refresh();
		document.addEventListener('visibilitychange', refresh);
		return () => {
			clearTimeout(timer);
			document.removeEventListener('visibilitychange', refresh);
		};
	});

	// Numerical ranges stay in start-to-finish order in right-to-left prose. Keep a time with its am or pm.
	const CLOCK = /(?<![\p{N}:])(\p{Nd}{1,2}[:.]\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}[:.]\p{Nd}{2}(?:[ \u00a0\u202f]?[ap]\.?m(?:\.|\b))?|\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?[ \u00a0\u202f]?[ap]\.?m(?:\.|\b))(?![\p{N}:])/iu;
</script>

{#snippet clock(value)}{#if CLOCK.test(value)}{#each String(value).split(CLOCK) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{value}{/if}{/snippet}

{#if intro || listed || has(notice) || so_editing}
<section
	class={['hours', 'so-section', `hours--tone-${variant_tone}`, `hours--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hours__inner', so_o?.container]}>
		{#if intro}
			<div class={['hours__rail', so_o?.introColumn]}>
				<div class={['hours__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hours__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['hours__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hours__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['hours__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
				</div>
			</div>
		{/if}
		{#if listed || has(notice)}
			<div class={['hours__board', so_o?.board]}>
				{#if listed && variant_layout === 'hanging'}
					<svg class="hours__cord" viewBox="0 0 400 88" aria-hidden="true">
						<path class="hours__loop" d="M7 90 185 19Q200 13 215 19L393 90" />
						<circle class="hours__peg" cx="200" cy="17" r="14" />
						<path class="hours__slot" d="m195 22 10-10" />
					</svg>
				{/if}
				<div class={['hours__sign', so_o?.sign]}>
					{#if listed}
						{#if has(signTitle)}<p data-so-text={so_text?.('signTitle')} class={['hours__name', so_o?.signTitle]}>{signTitle}</p>{/if}
						<dl class={['hours__times', so_o?.list]}>
							{#each items as item (item.id)}
								{#if filled(item)}
									<div class={['hours__row', so_o?.row, so_oi?.[item.id]?.row]}>
										<dt aria-current={today && item.weekday === today ? 'date' : undefined} class={['hours__day', so_o?.day, so_oi?.[item.id]?.day]}>
											<span data-so-text={so_text?.('items.day', item.id)} class={['hours__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.day}</span>
											{#if today && item.weekday === today}
												<span data-so-text={so_text?.('todayLabel')} class={['hours__today', so_o?.today]}>{todayLabel}</span>
											{/if}
										</dt>
										<dd class={['hours__entry', so_o?.entry, so_oi?.[item.id]?.entry]}>
											<p data-so-text={so_text?.('items.hours', item.id)} class={['hours__value', so_o?.value, so_oi?.[item.id]?.value]}>{@render clock(item.hours)}</p>
											{#if has(item.note)}<p data-so-text={so_text?.('items.note', item.id)} class={['hours__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>{/if}
										</dd>
									</div>
								{/if}
							{/each}
						</dl>
					{/if}
					{#if has(notice)}<p data-so-text={so_text?.('notice')} class={['hours__notice', so_o?.notice]}>{notice}</p>{/if}
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.hours {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.hours:where(.hours--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hours:where(.hours--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hours__inner {
		--hours-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}
	.hours__rail,
	.hours__board {
		min-width: 0;
	}
	.hours__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.hours__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hours--tone-inverse) .hours__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.hours__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.hours__lead {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	:where(.hours__intro) :global(.hours__action) {
		max-width: 100%;
		margin-block-start: var(--so-space-md);
	}
	@media (max-width: 767.98px) {
		:where(.hours__intro) :global(.hours__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.hours__inner:where(:not(.hours--layout-stacked *)):where(:has(> .hours__rail + .hours__board)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--hours-share) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		:where(.hours--layout-hanging) .hours__rail:where(:not(:only-child)) {
			padding-block-start: var(--so-space-xl);
		}
	}
	:where(.hours--layout-hanging) .hours__board:where(:only-child) {
		max-width: var(--so-container-reading);
		width: 100%;
		margin-inline: auto;
	}

	/* The cord runs under the upper edge at either end. The peg holds it in the middle. */
	.hours__cord {
		display: block;
		width: min(72%, 24rem);
		height: auto;
		margin-inline: auto;
		margin-block-end: -1px;
		fill: none;
		stroke: currentColor;
		stroke-width: 4;
	}
	.hours__peg {
		fill: var(--so-color-accent);
	}
	.hours__slot {
		stroke: var(--so-color-inverse);
		stroke-linecap: round;
	}
	:where(.hours--layout-hanging) .hours__sign {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		border: var(--so-space-xs) solid var(--so-color-brand);
		overflow: clip;
	}
	.hours__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		padding-block-end: var(--so-space-md);
		text-wrap: balance;
	}
	:where(.hours--layout-hanging) .hours__name {
		text-align: center;
		padding: var(--so-space-xs) var(--so-space-md) var(--so-space-md);
	}
	.hours__times {
		--hours-day-share: 42;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}
	:where(.hours--layout-hanging) .hours__times {
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border-block-end: 0;
		padding-inline: var(--so-space-md);
	}
	.hours__row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}
	:where(.hours--layout-hanging) .hours__row:where(:first-child) {
		border-block-start: 0;
	}
	.hours__day {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		flex: var(--hours-day-share) 1 0;
		min-width: min(100%, 9rem);
	}
	.hours__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.hours__today {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		padding-inline: var(--so-space-xs);
		padding-block: 2px;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hours__entry {
		flex: calc(100 - var(--hours-day-share)) 1 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: min(100%, 12rem);
		margin: 0;
	}
	.hours__value {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		white-space: pre-line;
		text-wrap: balance;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.hours__value :where(bdo) {
		display: inline-block;
		max-width: 100%;
	}
	.hours__note {
		max-width: 54ch;
		text-wrap: pretty;
	}
	.hours__notice {
		margin-block-start: var(--so-space-md);
		white-space: pre-line;
	}
	:where(.hours--layout-hanging) .hours__notice {
		margin-block-start: 0;
		padding: var(--so-space-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	@media print {
		.hours__today,
		.hours__cord {
			display: none;
		}
		.hours__row {
			break-inside: avoid;
		}
	}
</style>
