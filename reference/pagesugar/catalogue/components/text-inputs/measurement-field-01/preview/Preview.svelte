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
	const rtl = $derived(fixture.id === 'rtl');

	/* The consumer owns conversion and its rounding; these are what a real form would pass. */
	const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places;
	const factors: Record<string, number> = {
		cm: 1,
		in: 2.54,
		m: 1,
		ft: 0.3048,
		kg: 1,
		lb: 0.45359237
	};
	function convertLength(amount: number, from: string, to: string) {
		return round((amount * factors[from]) / factors[to], 2);
	}
	function convertTemperature(amount: number, from: string, to: string) {
		if (from === to) return amount;
		return round(to === 'f' ? (amount * 9) / 5 + 32 : ((amount - 32) * 5) / 9, 1);
	}

	const arabic = {
		unit: 'الوحدة',
		errorPrefix: 'خطأ:',
		notANumber: 'أدخل رقمًا.',
		outOfRange: ({ min, max, unit }: { min?: string; max?: string; unit: string }) =>
			`أدخل قيمة بين ${min} و${max} ${unit}.`,
		converted: ({ amount, unit }: { amount: string; unit: string }) =>
			`تم التحويل من ${amount} ${unit}.`,
		unchanged: (unit: string) => `لم يتم تحويل القيمة. تأكد أنها بوحدة ${unit}.`
	};

	/*
	 * The two unit-change fixtures show the state after a person picks the second unit, so the
	 * scene makes that pick once it mounts, through the same change event a person would fire.
	 */
	let weight = $state({ amount: 30 as number | null, unit: 'kg' });

	let stage: HTMLElement | undefined = $state();
	$effect(() => {
		if (!['select-convert', 'select-no-convert', 'converted-error'].includes(fixture.id)) return;
		const select = stage?.querySelector('select');
		if (!select || select.selectedIndex !== 0) return;
		select.selectedIndex = 1;
		select.dispatchEvent(new Event('change', { bubbles: true }));
	});
</script>

<div bind:this={stage} class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Step 2 of 3</p>
			<h2 class="title" id="{uid}-title">Parcel details</h2>
			<p class="text">Weigh the packed parcel and measure its longest side. Quotes use both.</p>
			<div class="fields">
				<Field {...p} />
				<Field
					label="Longest side"
					name="length"
					value={{ amount: 48, unit: 'cm' }}
					units={[
						{ id: 'cm', label: 'cm', spokenLabel: 'centimetres' },
						{ id: 'in', label: 'in', spokenLabel: 'inches' }
					]}
					convert={convertLength}
					digits={5}
				/>
			</div>
			<button class="primary" type="submit">Get quotes</button>
		</form>
	{:else if fixture.id === 'select-convert'}
		<section class="panel" aria-labelledby="{uid}-intake">
			<h2 class="title title--sm" id="{uid}-intake">About you</h2>
			<p class="text">Northside Physio uses this to set up equipment before your first visit.</p>
			<div class="fields">
				<Field {...p} convert={convertLength} />
			</div>
		</section>
	{:else if fixture.id === 'converted-error'}
		<div class="fields">
			<!-- Bounds follow the unit, as a real form derives them: 30 kg is 66.14 lb, past 66. -->
			<Field
				{...p}
				bind:value={weight}
				max={weight.unit === 'kg' ? 30 : 66}
				convert={convertLength}
			/>
		</div>
	{:else if fixture.id === 'narrow'}
		<div class="fields fields--narrow">
			<Field {...p} convert={convertLength} />
		</div>
	{:else if fixture.id === 'temperature'}
		<div class="fields">
			<Field {...p} convert={convertTemperature} />
		</div>
	{:else if fixture.id === 'unit-below'}
		<div class="fields">
			<Field {...p} convert={convertLength} />
		</div>
	{:else if fixture.id === 'rtl'}
		<div class="fields">
			<Field {...p} messages={arabic} />
			<Field
				label="الطول"
				name="length"
				value={{ amount: 48, unit: 'cm' }}
				units={[
					{ id: 'cm', label: 'سم', spokenLabel: 'سنتيمتر' },
					{ id: 'in', label: 'إنش', spokenLabel: 'إنش' }
				]}
				locale="ar"
				digits={5}
				convert={convertLength}
				messages={arabic}
			/>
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
	.title--sm {
		font-size: 18px;
		letter-spacing: -0.015em;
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
		/* Each field already holds a 20 px message line under it, so 12 px more makes 36 px between
		   fields, the same distance as from the last field to the action. */
		gap: 12px;
	}
	.fields--narrow {
		max-width: 14rem;
	}
	.panel .fields {
		margin-top: 24px;
	}
	.primary {
		align-self: flex-start;
		margin-top: 12px;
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
