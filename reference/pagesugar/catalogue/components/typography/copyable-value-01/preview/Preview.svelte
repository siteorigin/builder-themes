<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Value, fixture }: Props = $props();

	const p = $derived(fixture.props);
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	const simulated = $derived(fixture.id === 'copied' || fixture.id === 'failed');

	let stage = $state<HTMLElement>();

	/*
	 * Copied and failed are captured mid-state: the clipboard is replaced with one that accepts or
	 * refuses, and the Copy button is pressed once on mount. The real clipboard comes back after.
	 */
	$effect(() => {
		const outcome = fixture.id === 'copied' ? 'accept' : fixture.id === 'failed' ? 'refuse' : null;
		if (!outcome || !stage) return;
		const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
		const execCommand = document.execCommand;
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: {
				writeText: () =>
					outcome === 'accept'
						? Promise.resolve()
						: Promise.reject(new DOMException('Demonstration', 'NotAllowedError'))
			}
		});
		document.execCommand = () => false;
		stage.querySelector<HTMLButtonElement>('button[aria-label^="Copy"]')?.click();
		return () => {
			if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard);
			else delete (navigator as { clipboard?: unknown }).clipboard;
			document.execCommand = execCommand;
		};
	});
</script>

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if simulated}
		<p class="demo-label">Demonstration — the clipboard reply is simulated</p>
	{/if}

	{#if fixture.id === 'default'}
		<section class="panel" aria-label="Receipt">
			<p class="eyebrow">Receipt</p>
			<h2 class="title">Payment received</h2>
			<p class="text">
				Halcyon Team plan, 8 seats at $12 per seat. $96.00 was charged on 2 October 2026.
			</p>
			<div class="block">
				<Value {...p} />
			</div>
			<p class="note">Quote the order number if you contact billing about this payment.</p>
		</section>
	{:else if fixture.id === 'many'}
		<section class="panel" aria-label="API access">
			<h2 class="title">API access</h2>
			<p class="text">
				Use these to connect Halcyon to your own tools. Keep the secret key private.
			</p>
			<div class="stack block">
				<Value {...p} />
				<Value label="Publishable key" value="hlc_pub_Q8m2Lk7Tz4" mono />
				<Value label="Secret key" value="hlc_live_4fT9kQ2mX8vR1nB7cW3zP6" mono mask />
			</div>
		</section>
	{:else if fixture.id === 'inline'}
		<section class="panel" aria-label="Board details">
			<h2 class="title">Q4 roadmap</h2>
			<dl class="rows">
				<div class="row">
					<dt>Board ID</dt>
					<dd><Value {...p} /></dd>
				</div>
				<div class="row">
					<dt>Workspace</dt>
					<dd>Northwind Studio</dd>
				</div>
				<div class="row">
					<dt>Region</dt>
					<dd>fra1</dd>
				</div>
			</dl>
		</section>
	{:else if fixture.id === 'bakery'}
		<section class="panel" aria-label="Order confirmation">
			<p class="eyebrow">Harbour Street Bakery</p>
			<h2 class="title">Your order is in</h2>
			<p class="text">
				Two sourdough loaves and a dozen cinnamon buns, ready to collect from 7 am on Saturday.
			</p>
			<div class="block">
				<Value {...p} />
			</div>
			<p class="note">15% off your next order. Enter the code at checkout before 30 November.</p>
		</section>
	{:else}
		<Value {...p} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 26rem;
		color: #18181b;
	}
	.demo-label {
		width: fit-content;
		margin: 0 0 16px;
		padding: 2px 8px;
		border-radius: 9999px;
		font-size: 12px;
		line-height: 20px;
		color: #52525b;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
	}
	.panel {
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
		font-size: 20px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.text {
		margin: 8px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.block {
		margin-top: 24px;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.note {
		margin: 2px 0 0;
		font-size: 13px;
		line-height: 1.4;
		color: #71717a;
		text-wrap: pretty;
	}
	.rows {
		margin: 16px 0 0;
	}
	.row {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		align-items: center;
		gap: 12px;
		min-height: 44px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
		line-height: 20px;
	}
	.row dt {
		color: #52525b;
	}
	.row dd {
		margin: 0;
		min-width: 0;
	}
	/* Narrow: the term sits above its value, so the value keeps the full row. */
	@media (max-width: 30rem) {
		.row {
			grid-template-columns: minmax(0, 1fr);
			gap: 4px;
			padding: 12px 0;
		}
	}
</style>
