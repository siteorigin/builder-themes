<script lang="ts">
	import type { Component } from 'svelte';
	import { onMount } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/** Which demonstration scene the fixture shows; every other fixture shares the deploy confirmation. */
	const scene = $derived(
		fixture.id === 'container' ? 'goal' : fixture.id === 'paired' ? 'order' : 'deploy'
	);

	const uid = $props.id();

	let trigger = $state(0);
	let reduced = $state(false);
	let order = $state<'idle' | 'pending' | 'placed'>('idle');
	let timers: ReturnType<typeof setTimeout>[] = [];

	/** The demonstration caption says what this scene does, not what every scene does. */
	const label = $derived(
		scene === 'order'
			? 'Demonstration: no order is placed and nothing is sent.'
			: reduced
				? 'Demonstration: reduced motion is on in this browser, so the burst is skipped.'
				: 'Demonstration: the burst plays once on load, then on the button.'
	);

	const later = (fn: () => void, ms: number) => {
		timers.push(setTimeout(fn, ms));
	};

	function play() {
		if (fixture.id === 'rapid') {
			// Five changes inside one burst: the component plays the first and coalesces the rest.
			for (let i = 0; i < 5; i++) later(() => (trigger += 1), i * 40);
			return;
		}
		trigger += 1;
	}

	/** One button carries the whole flow, so focus never lands on a control that is about to go. */
	function orderAction() {
		if (order === 'pending') return;
		if (order === 'placed') {
			order = 'idle';
			return;
		}
		order = 'pending';
		// A stand-in for the request; the burst fires only after it resolves.
		later(() => {
			order = 'placed';
			trigger += 1;
		}, 700);
	}

	onMount(() => {
		const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
		const sync = () => (reduced = query?.matches ?? false);
		sync();
		query?.addEventListener?.('change', sync);
		// The demonstration plays once as the scene appears, so a first look shows the effect.
		if (scene !== 'order') later(play, 120);
		return () => {
			query?.removeEventListener?.('change', sync);
			for (const t of timers) clearTimeout(t);
			timers = [];
		};
	});
</script>

<div class={['demo', fixture.id === 'centre' && 'demo--centre']}>
	{#if scene === 'goal'}
		<Subject {...fixture.props} {trigger}>
			<section class="card" aria-labelledby="{uid}-goal">
				<h2 class="eyebrow" id="{uid}-goal">Q3 activation goal</h2>
				<p class="figure">
					<span class="numeral">1,000</span>
					<span class="of">of 1,000 workspaces</span>
				</p>
				<p class="meta">Reached on 18 September, twelve days early.</p>
				<div class="actions">
					<button type="button" class="button" onclick={play}>Replay the burst</button>
				</div>
			</section>
		</Subject>
	{:else if scene === 'order'}
		<div class="panel">
			<p class="eyebrow">Halcyon Pro, annual</p>
			<h2 class="title">{order === 'placed' ? 'Order placed' : 'Review and place your order'}</h2>
			<!-- One persistent detail region: the terms before, the confirmation after, announced politely. -->
			<p class="lede lede--live" role="status" aria-live="polite">
				{#if order === 'placed'}
					<svg class="mark" viewBox="0 0 16 16" fill="none" aria-hidden="true">
						<path
							d="M3.5 8.5l3 3 6-7"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
					<span>Order HL-4821 placed. The receipt is on its way to your inbox.</span>
				{:else}
					$348.00 today, then $348.00 each year. Cancel from billing at any time.
				{/if}
			</p>
			<Subject {...fixture.props} {trigger}>
				<div class="actions">
					<button
						type="button"
						class="button"
						aria-disabled={order === 'pending' ? 'true' : undefined}
						onclick={orderAction}
					>
						<span class="label" aria-hidden={order === 'idle' ? undefined : 'true'}
							>Place order</span
						>
						<span class="label" aria-hidden={order === 'pending' ? undefined : 'true'}
							>Placing order…</span
						>
						<span class="label" aria-hidden={order === 'placed' ? undefined : 'true'}
							>Start over</span
						>
					</button>
				</div>
			</Subject>
		</div>
	{:else}
		<div class="panel">
			<div class="glyph" aria-hidden="true">
				<svg viewBox="0 0 20 20" fill="none">
					<path
						d="M5 10.5l3.5 3.5L15 7"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</div>
			<h2 class="title">Deployed to production</h2>
			<p class="lede">
				halcyon-api v2.14.0 is live in fra1, iad1 and sin1. Rollout 48 s, no dropped requests.
			</p>
			<Subject {...fixture.props} {trigger}>
				<div class="actions">
					<button type="button" class="button" onclick={play}>
						{fixture.id === 'rapid' ? 'Fire five triggers' : 'Replay the burst'}
					</button>
				</div>
			</Subject>
		</div>
	{/if}
	<p class="demo-label">{label}</p>
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	/* Spacing uses five values: 4, 8, 12, 16 and 24 px. */
	.demo {
		width: 100%;
		max-width: 24rem;
		color: #18181b;
	}
	/* A page-level burst starts at the viewport's centre, so this scene sits around that point. */
	.demo--centre {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: min(100vh - 6rem, 36rem);
	}
	.panel,
	.card {
		text-align: center;
	}
	.card {
		border-radius: 16px;
		background: #fff;
		padding: 24px;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.glyph {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		margin: 0 auto 16px;
		border-radius: 9999px;
		background: #09090b;
		color: #fafafa;
	}
	.glyph svg {
		width: 20px;
		height: 20px;
	}
	.eyebrow {
		margin: 0;
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 8px 0 0;
		font-size: 24px;
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		margin: 12px auto 0;
		max-width: 34ch;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.figure {
		margin: 8px 0 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}
	.numeral {
		font-size: 48px;
		line-height: 1.05;
		font-weight: 600;
		letter-spacing: -0.022em;
		font-variant-numeric: tabular-nums;
	}
	.of {
		font-size: 14px;
		color: #52525b;
	}
	.meta {
		margin: 12px 0 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}
	.actions {
		margin-top: 24px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}
	.button {
		display: inline-grid;
		place-items: center;
		height: 36px;
		padding: 0 16px;
		border: 0;
		border-radius: 8px;
		background: #09090b;
		font: inherit;
		font-size: 14px;
		font-weight: 500;
		color: #fafafa;
		cursor: pointer;
		transition:
			background-color 120ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.button:hover {
		background: #27272a;
	}
	.button:active {
		transform: scale(0.98);
	}
	.button:focus-visible {
		outline: 2px solid #09090b;
		outline-offset: 2px;
	}
	.button[aria-disabled='true'] {
		cursor: progress;
	}
	@media (pointer: coarse) {
		.button {
			height: 44px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.button {
			transition: none;
		}
		.button:active {
			transform: none;
		}
	}
	/* Both labels share one cell, so the button holds its width while pending. */
	.label {
		grid-area: 1 / 1;
		align-self: center;
	}
	.label[aria-hidden='true'] {
		visibility: hidden;
	}
	/* Two lines are reserved ahead of time, so the confirmation replaces the terms without a shift. */
	.lede--live {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 42px;
	}
	.lede--live span {
		text-align: left;
		font-weight: 500;
		color: #18181b;
	}
	.mark {
		flex: none;
		width: 16px;
		height: 16px;
		color: #15803d;
	}
	/* An unboxed caption: the disclosure stays, the celebration keeps the stage. */
	.demo-label {
		margin: 24px auto 0;
		max-width: 34ch;
		font-size: 12px;
		line-height: 1.35;
		text-align: center;
		text-wrap: pretty;
		color: #71717a;
	}
</style>
