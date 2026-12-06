<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Select, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	const currencies = [
		{ value: 'USD', label: 'US dollar (USD)' },
		{ value: 'EUR', label: 'Euro (EUR)' },
		{ value: 'GBP', label: 'British pound (GBP)' },
		{ value: 'AUD', label: 'Australian dollar (AUD)' },
		{ value: 'CAD', label: 'Canadian dollar (CAD)' }
	];
	const cycles = [
		{ value: 'monthly', label: 'Monthly' },
		{ value: 'yearly', label: 'Yearly, 2 months free' }
	];
	const clinics = [
		{ value: 'either', label: 'Either clinic' },
		{ value: 'harbour', label: 'Harbour Street' },
		{ value: 'northside', label: 'Northside, Level 2' }
	];
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'error'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Billing</p>
			<h2 class="title" id="{uid}-title">How should we bill your team?</h2>
			<p class="text">
				Halcyon bills per seat, monthly or yearly. You can change these before your next invoice.
			</p>
			<div class="fields">
				<!-- The error line is held in both states, so a failed submit moves nothing below. -->
				<Select {...p} requiredIndicator="none" reserveError />
				<div class="pair">
					<Select label="Currency" name="currency" value="USD" options={currencies} />
					<Select label="Billing cycle" name="cycle" value="monthly" options={cycles} />
				</div>
			</div>
			<button class="primary" type="submit">Save billing details</button>
		</form>
	{:else if fixture.id === 'clinic'}
		<form class="panel" aria-labelledby="{uid}-clinic" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-clinic">Book a visit</h2>
			<p class="text">Brightwater Dental. New patients are welcome at both clinics.</p>
			<div class="fields">
				<Select {...p} />
				<Select
					label="Clinic"
					name="clinic"
					value="either"
					requiredIndicator="optional"
					options={clinics}
				/>
			</div>
			<button class="primary" type="submit">See times</button>
		</form>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md', 'lg'] as const as size (size)}
				<div class="size-row">
					<Select
						{...p}
						{size}
						label={size === 'sm' ? 'Small' : size === 'md' ? 'Medium' : 'Large'}
					/>
					<button class={['primary', 'primary--row', `primary--${size}`]} type="button"
						>Apply</button
					>
				</div>
			{/each}
		</div>
	{:else}
		<div class="fields">
			<Select {...p} />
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
	.fields {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	/* Two short fields share a row once there is room for both; narrower, they stack. */
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 20px 12px;
	}
	.primary {
		margin-top: 32px;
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
	/* One shared action column, sized by the widest button, so the compared selects end on one line. */
	.sizes {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: 24px 8px;
	}
	.size-row {
		display: contents;
	}
	.primary--row {
		justify-self: start;
		margin-top: 0;
	}
	.primary--sm {
		min-height: 32px;
		padding: 0 12px;
		border-radius: 6px;
		font-size: 13px;
	}
	.primary--md {
		min-height: 36px;
		padding: 0 16px;
		font-size: 14px;
	}
	.primary--lg {
		min-height: 40px;
		font-size: 15px;
	}
	@media (pointer: coarse) {
		.primary--sm,
		.primary--md,
		.primary--lg {
			min-height: 44px;
		}
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
