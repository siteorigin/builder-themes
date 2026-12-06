<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Stepper, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	const cart = $derived(fixture.id === 'sm-size' || fixture.id === 'pending');

	const SEAT = 12;
	// svelte-ignore state_referenced_locally
	let seats = $state(Number(fixture.props.value));
	let shirts = $state(2);
	let totes = $state(3);

	const money = (n: number) => `$${n.toLocaleString('en-US')}`;

	/* The typed-invalid scene types 12 into the field as a person would, and leaves it there. */
	let stage: HTMLDivElement | undefined = $state();
	$effect(() => {
		if (fixture.id !== 'typed-invalid' || !stage) return;
		const field = stage.querySelector('input');
		if (!field) return;
		field.value = '12';
		field.dispatchEvent(new Event('input', { bubbles: true }));
	});
</script>

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Team plan</p>
			<h2 class="title" id="{uid}-title">Add seats to Northwind</h2>
			<p class="text">$12 per seat per month. New seats are prorated on your next invoice.</p>
			<div class="body">
				<Stepper {...p} bind:value={seats} />
			</div>
			<dl class="total">
				<dt>Added to your bill</dt>
				<dd>{money(seats * SEAT)} <span>per month</span></dd>
			</dl>
			<button class="primary" type="submit">Add {seats} {seats === 1 ? 'seat' : 'seats'}</button>
		</form>
	{:else if cart}
		<section class="panel panel--rows" aria-labelledby="{uid}-cart">
			<h2 class="title title--rows" id="{uid}-cart">Your bag</h2>
			<ul class="rows">
				<li class="row">
					<div class="item">
						<p class="item-name">Linen shirt</p>
						<p class="item-meta">Oat, size M · $68</p>
					</div>
					<Stepper
						label="Quantity"
						name="qty-linen-shirt"
						min={1}
						max={10}
						size="sm"
						labelVisibility="hidden"
						itemName="Linen shirt"
						{...fixture.id === 'sm-size' ? p : {}}
						bind:value={shirts}
					/>
					<p class="line-total">{money(shirts * 68)}</p>
				</li>
				<li class="row">
					<div class="item">
						<p class="item-name">Canvas tote</p>
						<p class="item-meta">Natural · $24</p>
					</div>
					<Stepper
						label="Quantity"
						name="qty-canvas-tote"
						min={1}
						max={10}
						size="sm"
						labelVisibility="hidden"
						itemName="Canvas tote"
						{...fixture.id === 'pending' ? p : {}}
						bind:value={totes}
					/>
					<!-- Both totals share one cell, so the row holds its width while the update runs. -->
					<p class="line-total">
						<span class={['line-total__value', fixture.id === 'pending' && 'is-hidden']}
							>{money(totes * 24)}</span
						>
						<span class={['line-total__pending', fixture.id !== 'pending' && 'is-hidden']}
							>Updating…</span
						>
					</p>
				</li>
			</ul>
		</section>
	{:else}
		<Stepper {...p} />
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
	.body {
		margin-top: 24px;
	}
	.total {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		margin: 24px 0 0;
		padding-top: 16px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
	}
	.total dt {
		color: #52525b;
	}
	.total dd {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.total dd span {
		font-size: 14px;
		font-weight: 400;
		color: #52525b;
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
		font-variant-numeric: tabular-nums;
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
	@media (hover: hover) {
		.primary:hover {
			background: #3f3f46;
		}
	}
	.primary:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.primary {
			transition: none;
		}
		.primary:active {
			transform: none;
		}
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.panel--rows {
		padding: 0;
	}
	.title--rows {
		padding: 20px 24px;
		font-size: 16px;
		letter-spacing: -0.011em;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}
	.rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'item item' 'stepper total';
		align-items: center;
		gap: 12px 16px;
		padding: 16px 24px;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	@media (min-width: 30rem) {
		.row {
			grid-template-columns: minmax(0, 1fr) auto 4.5rem;
			grid-template-areas: 'item stepper total';
		}
	}
	.item {
		grid-area: item;
		min-width: 0;
	}
	.item-name {
		margin: 0;
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
	}
	.item-meta {
		margin: 2px 0 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	.row > :global(.quantity-stepper) {
		grid-area: stepper;
	}
	.line-total {
		grid-area: total;
		margin: 0;
		font-size: 14px;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		text-align: end;
	}
	.line-total {
		display: grid;
		justify-items: end;
	}
	.line-total > span {
		grid-area: 1 / 1;
	}
	.line-total__pending {
		font-weight: 400;
		color: #52525b;
	}
	.is-hidden {
		visibility: hidden;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
