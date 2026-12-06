<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Group, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'he' : fixture.id === 'long' ? 'de' : undefined);

	/* The default scene's total follows the chosen speed, as the checkout it stands in for would. */
	const shipping: Record<string, number> = { standard: 0, express: 9, courier: 18 };
	let speed = $state('standard');
	const total = $derived((42 + (shipping[speed] ?? 0)).toFixed(2));
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} {lang}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Step 2 of 3</p>
			<h2 class="title" id="{uid}-title">Delivery</h2>
			<p class="text">Sending 2 bags of Ridgeline espresso beans to Carlton North VIC 3054.</p>
			<div class="field">
				<Group {...p} bind:value={speed} />
			</div>
			<div class="total">
				<span>Order total</span>
				<span class="total-value">${total}</span>
			</div>
			<button class="primary" type="submit">Continue to payment</button>
		</form>
	{:else}
		<Group {...p} />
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
		border-radius: 12px;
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
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.text {
		margin: 12px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.field {
		margin-top: 24px;
	}
	.total {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		/* The group holds a line for its error below the options, which is the space above this. */
		padding-top: 16px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
		line-height: 20px;
		color: #52525b;
	}
	.total-value {
		color: #18181b;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.primary {
		margin-top: 24px;
		min-height: 40px;
		padding: 0 18px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-size: 15px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (pointer: coarse) {
		.primary {
			min-height: 44px;
		}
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
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
