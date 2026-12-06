<script lang="ts">
	import type { Component } from 'svelte';

	interface Amount {
		amountMinor: number;
		currency: string;
	}

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Field, fixture }: Props = $props();

	const uid = $props.id();
	const p = $derived(fixture.props);
	const rtl = $derived(fixture.id === 'rtl');

	/* The scenes read the field's value, so they keep their own copy of it. */
	let value = $derived((fixture.props.value as Amount | null) ?? null);

	/* The plan is 40 seats; the scene shows what the per-seat price adds up to. */
	const seats = (amount: Amount): Amount => ({ ...amount, amountMinor: amount.amountMinor * 40 });

	function money(amount: Amount | null, locale: string) {
		if (!amount) return '';
		const digits =
			new Intl.NumberFormat(locale, {
				style: 'currency',
				currency: amount.currency
			}).resolvedOptions().maximumFractionDigits ?? 2;
		return new Intl.NumberFormat(locale, { style: 'currency', currency: amount.currency }).format(
			amount.amountMinor / 10 ** digits
		);
	}
</script>

<div
	class={['stage', fixture.id === 'default' && 'stage--panel']}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'he' : fixture.id === 'de-eur' ? 'de' : undefined}
>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Lane rope appeal</p>
			<h2 class="title" id="{uid}-title">Help replace the lane ropes</h2>
			<p class="text">
				Harbourside Community Pool's ropes in lanes 1 to 4 have been in the water since 2009. A new
				set costs £2,400.
			</p>
			<div class="fields">
				<Field {...p} bind:value />
			</div>
			<button class="primary" type="submit">Donate{value ? ` ${money(value, 'en-GB')}` : ''}</button
			>
			<p class="note">You choose how to pay on the next page.</p>
		</form>
	{:else if fixture.id === 'select'}
		<form class="panel" aria-labelledby="{uid}-plan" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title title--app" id="{uid}-plan">Custom plan</h2>
			<p class="text">Northwind Studio · 40 seats, billed yearly.</p>
			<div class="fields">
				<Field {...p} bind:value />
			</div>
			<p class="total">
				<span>Annual total</span>
				<span class="total-value">{value ? money(seats(value), 'en-US') : '—'}</span>
			</p>
		</form>
	{:else}
		<div class="fields">
			<Field {...p} bind:value />
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 26rem;
		color: #18181b;
	}
	.panel {
		display: flex;
		flex-direction: column;
		padding: 24px;
		border-radius: 16px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.eyebrow {
		margin: 0 0 8px;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 0;
		font-size: 20px;
		line-height: 26px;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.title--app {
		font-size: 16px;
		letter-spacing: -0.011em;
	}
	.text {
		margin: 12px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.title--app + .text {
		margin-top: 4px;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	.primary {
		margin-top: 12px;
		min-height: 44px;
		padding: 0 18px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-size: 15px;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.primary:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.primary:active {
			transform: none;
		}
	}
	@media (hover: hover) {
		.primary:hover {
			background: #3f3f46;
		}
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.note {
		margin: 8px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
		text-align: center;
	}
	.total {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		margin: 4px 0 0;
		padding-top: 16px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
		line-height: 20px;
		color: #52525b;
	}
	.total-value {
		color: #18181b;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
