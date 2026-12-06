<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Field, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	let clampStage: HTMLElement | undefined = $state();

	/*
	 * The clamp fixture shows the state a person reaches by typing past the maximum and leaving
	 * the field: the preview types 35 into it and blurs it once, after it hydrates.
	 */
	$effect(() => {
		const input = clampStage?.querySelector('input:not([type="hidden"])');
		if (!(input instanceof HTMLInputElement)) return;
		input.value = '35';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new FocusEvent('blur'));
	});
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Step 2 of 3</p>
			<h2 class="title" id="{uid}-title">Size your workspace</h2>
			<p class="text">
				Halcyon suggests a plan and a board layout from these. Change either later.
			</p>
			<div class="fields">
				<Field {...p} />
				<Field
					label="Sprint length"
					name="sprint-length"
					value={2}
					min={1}
					max={6}
					unit="weeks"
					hint="Sets the columns on your first timeline."
					reserveError
				/>
			</div>
			<button class="primary" type="submit">Continue</button>
		</form>
	{:else if fixture.id === 'clamp'}
		<div class="fields" bind:this={clampStage}>
			<Field {...p} />
		</div>
	{:else}
		<div class="fields">
			<Field {...p} />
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
		gap: 24px;
	}
	.panel .fields {
		margin-top: 24px;
		/* Each field reserves a feedback line below it, which carries the space between fields. */
		gap: 8px;
	}
	.primary {
		align-self: flex-start;
		margin-top: 8px;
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
	@media (hover: hover) {
		.primary:hover {
			background: #3f3f46;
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
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
