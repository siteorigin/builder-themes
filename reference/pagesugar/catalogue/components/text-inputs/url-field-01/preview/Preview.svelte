<script lang="ts">
	import { onMount, type Component } from 'svelte';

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

	/*
	 * Each fixture shows the field as someone left it: the value typed, then blurred. validate()
	 * runs the same check blur does, so the notice or error is the component's own.
	 */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const fields: any[] = $state([]);
	onMount(() => {
		for (const field of fields) field?.validate?.();
	});
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Workspace profile</p>
			<h2 class="title" id="{uid}-title">Links on your public roadmap</h2>
			<p class="text">Visitors to halcyon.app/northwind see these under your workspace name.</p>
			<div class="fields">
				<Field bind:this={fields[0]} {...p} />
				<Field
					label="Help centre"
					name="help-url"
					protocol="prefix-adornment"
					value="https://help.northwind.studio"
					hint="The Help link in your board's footer opens this."
				/>
			</div>
			<button class="primary" type="submit">Save links</button>
		</form>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md'] as const as size (size)}
				<div class="size-row">
					<Field {...p} {size} reserveFeedback={false} label={size === 'sm' ? 'Small' : 'Medium'} />
					<button class={['primary', 'primary--row', `primary--${size}`]} type="button">Save</button
					>
				</div>
			{/each}
		</div>
	{:else}
		<div class="fields">
			<Field bind:this={fields[0]} {...p} />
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
		gap: 16px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	.primary {
		margin-top: 16px;
		align-self: flex-start;
		min-height: 36px;
		padding: 0 16px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-size: 14px;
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
	.sizes {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	/* The field reserves its feedback line, so the button aligns to the input, not the bottom. */
	.size-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: 8px;
	}
	.primary--row {
		margin-top: 28px;
	}
	.primary--sm {
		min-height: 32px;
		padding: 0 12px;
		border-radius: 6px;
		font-size: 13px;
	}
	@media (pointer: coarse) {
		.primary--sm {
			min-height: 44px;
		}
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
