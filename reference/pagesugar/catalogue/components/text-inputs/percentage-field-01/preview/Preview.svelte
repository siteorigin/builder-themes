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

	/* The scene binds the stored value so it can show exactly what the field hands back. */
	// svelte-ignore state_referenced_locally
	let value = $state(fixture.props.value as number | null);
	let turkish = $state<number | null>(0.125);
	let status = $state<string | undefined>();
	let turkishStatus = $state<string | undefined>();

	const seatPrice = 12;
	const yearly = $derived(
		value == null
			? null
			: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
					seatPrice * (1 - value)
				)
	);
	const unit = $derived(
		p.storage === 'ratio' ? 'ratio' : p.storage === 'percent' ? 'percent' : 'basis points'
	);

	let stage: HTMLDivElement | undefined = $state();

	/* The invalid-text scene types a word into the field and leaves it, as a person would. */
	$effect(() => {
		if (fixture.id !== 'invalid-text' || !stage) return;
		const input = stage.querySelector<HTMLInputElement>('input[type="text"]');
		if (!input) return;
		input.value = 'twelve';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new FocusEvent('blur'));
	});
</script>

{#snippet stored(v: number | null, s: string | undefined, label = unit)}
	<!-- Scene caption, not part of the component: English, with its own language boundary. -->
	<div class="readout" lang="en" dir="ltr">
		{#if s === 'out-of-range' && v != null}
			<span class="readout-label">Supplied value, outside the range</span>
			<span class="readout-value"
				><code>{String(v)}</code><span class="readout-unit">not submitted</span></span
			>
		{:else}
			<span class="readout-label">Stored value</span>
			<span class="readout-value"
				><code>{v == null ? 'null' : String(v)}</code><span class="readout-unit">{label}</span
				></span
			>
		{/if}
	</div>
{/snippet}

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Billing</p>
			<h2 class="title" id="{uid}-title">Annual plans</h2>
			<p class="text">One discount for yearly billing, on every seat and plan.</p>
			<div class="fields">
				<Field {...p} bind:value bind:status />
			</div>
			<dl class="summary">
				<div class="summary-row">
					<dt>Team plan, paid yearly</dt>
					<dd>{yearly ?? '—'} <span class="per">per seat a month</span></dd>
				</div>
				<div class="summary-row">
					<dt>Stored value</dt>
					<dd>
						<code>{value == null ? 'null' : String(value)}</code> <span class="per">ratio</span>
					</dd>
				</div>
			</dl>
		</form>
	{:else if fixture.id === 'fr-locale'}
		<div class="fields">
			<div class="group">
				<div lang="fr"><Field {...p} bind:value bind:status /></div>
				{@render stored(value, status)}
			</div>
			<div class="group">
				<div lang="tr">
					<Field
						label="İndirim oranı"
						name="indirim"
						storage="ratio"
						fractionDigits={1}
						locale="tr-TR"
						hint="Yıllık ödemede kullanıcı başı fiyattan düşülür."
						rangePrefix="Yüzde, izin verilen aralık"
						invalidMessage={'Yüzdeyi sayı olarak girin, örneğin {example}.'}
						rangeMessage={'{min} ile {max} arasında bir yüzde girin.'}
						errorPrefix="Hata:"
						bind:value={turkish}
						bind:status={turkishStatus}
					/>
				</div>
				{@render stored(turkish, turkishStatus, 'ratio')}
			</div>
		</div>
	{:else if fixture.id === 'disabled'}
		<div class="fields">
			<Field {...p} />
			<Field
				label="VAT on hot food and drinks"
				name="vat-rate"
				storage="percent"
				value={20}
				fractionDigits={1}
				readonly
				hint="Set by your accountant. Changes apply from the next tax quarter."
			/>
		</div>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md'] as const as size (size)}
				<div class="size-row">
					<Field {...p} {size} label={size === 'sm' ? 'Small' : 'Medium'} reserveError={false} />
					<button class={['primary', `primary--${size}`]} type="button">Apply</button>
				</div>
			{/each}
		</div>
	{:else if fixture.id === 'rtl'}
		<div class="fields">
			<Field {...p} bind:value />
		</div>
	{:else}
		<div class="group">
			<Field {...p} bind:value bind:status />
			{@render stored(value, status)}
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
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.summary {
		margin: 24px 0 0;
	}
	.summary-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		padding-top: 12px;
		font-size: 13px;
		line-height: 20px;
	}
	.summary dt {
		color: #52525b;
	}
	.summary dd {
		/* A value that wraps under its label stays on the end edge, in the same column. */
		margin: 0;
		margin-inline-start: auto;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}
	.per,
	.readout-unit {
		font-weight: 400;
		color: #71717a;
	}
	code {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-size: 12px;
	}
	.readout {
		display: flex;
		align-items: baseline;
		gap: 8px;
		font-size: 12px;
		line-height: 16px;
		color: #71717a;
	}
	.readout-value {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
		color: #18181b;
	}
	.readout-label::after {
		content: ':';
	}
	.sizes {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.size-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: 8px;
	}
	.primary {
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-weight: 500;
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
	@media (pointer: coarse) {
		.primary--sm,
		.primary--md {
			min-height: 44px;
		}
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
