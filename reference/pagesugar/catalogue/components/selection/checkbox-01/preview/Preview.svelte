<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Checkbox, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	const rtl = $derived(fixture.id === 'rtl');

	/* The select-all row: the preview computes the mixed state from the rows, as a consumer would. */
	let cards = $state([
		{ id: 'pay', title: 'Payments migration', due: '18 Nov', selected: true },
		{ id: 'beta', title: 'Mobile beta', due: '12 Nov', selected: false },
		{ id: 'sso', title: 'SSO for guests', due: '2 Dec', selected: true },
		{ id: 'export', title: 'CSV export', due: '9 Dec', selected: false }
	]);
	const selectedCount = $derived(cards.filter((c) => c.selected).length);
	const allSelected = $derived(selectedCount === cards.length);
	const someSelected = $derived(selectedCount > 0 && !allSelected);

	function selectAll(value: boolean) {
		for (const card of cards) card.selected = value;
	}

	/*
	 * The required consent: the scene opens just after a submit with the box unticked. The error
	 * stays until the next submit, as GOV.UK forms do, so ticking the box never moves the button.
	 */
	let agreed = $state(false);
	/* A writable derived: it starts from the fixture and each submit overrides it. */
	let consentError = $derived(p.error as string | undefined);
</script>

{#snippet termsHelp()}
	Read the <a href="/legal/terms">terms of service</a> and the
	<a href="/legal/dpa">data processing addendum</a> before you agree.
{/snippet}

{#snippet exportHelp()}
	Guests can download every card as a CSV, comments included.
	<a href="/help/guest-access">What guests can see</a>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || rtl}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<div class="intro">
				<h2 class="title" id="{uid}-title">
					{rtl ? 'إشعارات البريد الإلكتروني' : 'Email notifications'}
				</h2>
				<p class="text">
					{rtl
						? 'تصل الإشارات إليك دائمًا. اختر ما يُرسل إليك غير ذلك.'
						: 'Mentions always reach you. Choose what else we send.'}
				</p>
			</div>
			<div class="list">
				<Checkbox {...p} />
				<Checkbox
					label={rtl ? 'عندما يعلّق أحد على بطاقتي' : 'Someone comments on my card'}
					name="notify"
					value="comments"
					checked
				/>
				<Checkbox
					label={rtl ? 'عندما ينضم ضيف إلى إحدى لوحاتي' : 'A guest joins one of my boards'}
					description={rtl
						? 'لا يشغل الضيوف مقعدًا مدفوعًا.'
						: "Guests don't take a paid seat, so this is for your records."}
					name="notify"
					value="guests"
				/>
			</div>
			<div class="actions">
				<button class="button" type="submit">{rtl ? 'حفظ التفضيلات' : 'Save preferences'}</button>
			</div>
		</form>
	{:else if fixture.id === 'indeterminate'}
		<section class="table" aria-labelledby="{uid}-title">
			<div class="table-head">
				<Checkbox
					{...p}
					label={selectedCount ? `${selectedCount} of ${cards.length} selected` : p.label}
					checked={allSelected}
					indeterminate={someSelected}
					onCheckedChange={selectAll}
				/>
				<h2 class="table-title" id="{uid}-title">Q4 roadmap</h2>
			</div>
			<ul class="rows">
				{#each cards as card (card.id)}
					<li class="row">
						<Checkbox
							label={card.title}
							size="sm"
							name="card"
							value={card.id}
							bind:checked={card.selected}
						/>
						<span class="due">{card.due}</span>
					</li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'description'}
		<div class="panel">
			<Checkbox {...p} description={exportHelp} />
		</div>
	{:else if fixture.id === 'error'}
		<form
			class="panel"
			aria-labelledby="{uid}-title"
			novalidate
			onsubmit={(e) => {
				e.preventDefault();
				consentError = agreed ? undefined : (p.error as string);
				if (!agreed)
					e.currentTarget.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus();
			}}
		>
			<div class="intro">
				<h2 class="title" id="{uid}-title">Create your workspace</h2>
				<p class="text">Team plan, $12 per seat per month. Your 14‑day trial starts today.</p>
			</div>
			<Checkbox {...p} description={termsHelp} bind:checked={agreed} error={consentError} />
			<div class="actions">
				<button class="button" type="submit">Create workspace</button>
			</div>
		</form>
	{:else if fixture.id === 'disabled'}
		<div class="panel">
			<div class="list">
				<Checkbox {...p} />
				<Checkbox
					label="Two-step verification"
					description="Required by your workspace owner for every member."
					checked
					disabled
				/>
			</div>
		</div>
	{:else if fixture.id === 'size-sm'}
		<section class="panel compact" aria-labelledby="{uid}-title">
			<h2 class="small-title" id="{uid}-title">Timeline view</h2>
			<div class="list tight">
				<Checkbox {...p} />
				<Checkbox label="Highlight today" size="sm" checked />
				<Checkbox
					label="Show cards without dates"
					description="They collect in a lane under the timeline."
					size="sm"
				/>
			</div>
		</section>
	{:else if fixture.id === 'clinic'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<div class="intro">
				<h2 class="title" id="{uid}-title">Confirm your check-up</h2>
				<p class="text">Thursday 12 November, 10:15. 45 minutes with a dentist and a hygienist.</p>
			</div>
			<div class="list">
				<Checkbox {...p} />
				<Checkbox
					label="I have read the cancellation policy"
					description="Cancel at least 24 hours ahead, or we charge a&nbsp;£20&nbsp;fee."
					name="policy"
					required
				/>
			</div>
			<div class="actions">
				<button class="button" type="submit">Confirm booking</button>
			</div>
		</form>
	{:else}
		<div class="panel">
			<Checkbox {...p} />
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		inline-size: 28rem;
		max-inline-size: 100%;
		margin-inline: auto;
		text-align: start;
	}

	.panel {
		display: grid;
		gap: 24px;
		padding: 32px;
		border-radius: 16px;
		background: #ffffff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}

	.compact {
		gap: 16px;
		padding: 24px;
	}

	.intro {
		display: grid;
		gap: 8px;
	}

	.title {
		margin: 0;
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: #18181b;
		text-wrap: balance;
	}

	.text {
		margin: 0;
		font-size: 14px;
		line-height: 20px;
		color: #52525b;
		text-wrap: pretty;
	}

	.small-title {
		margin: 0;
		font-size: 14px;
		line-height: 20px;
		font-weight: 600;
		color: #18181b;
	}

	.list {
		display: grid;
		gap: 20px;
	}

	.list.tight {
		gap: 12px;
	}

	.actions {
		display: flex;
	}

	.button {
		min-height: 40px;
		padding: 0 16px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #ffffff;
		font: inherit;
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}

	.button:active {
		background: #09090b;
		transform: translateY(1px);
	}

	@media (hover: hover) {
		.button:hover:not(:active) {
			background: #27272a;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.button:active {
			transform: none;
		}
	}

	.button:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}

	.table {
		inline-size: 100%;
		border-radius: 12px;
		background: #ffffff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
		overflow: hidden;
	}

	.table-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 16px;
		background: #fafafa;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}

	.table-title {
		margin: 0;
		font-size: 12px;
		line-height: 16px;
		font-weight: 500;
		color: #71717a;
	}

	.rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 16px;
	}

	.row + .row {
		border-block-start: 1px solid rgb(0 0 0 / 0.06);
	}

	.due {
		font-size: 13px;
		line-height: 20px;
		color: #71717a;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	[dir='rtl'] .title {
		letter-spacing: 0;
	}

	/* Forced colours drop the shadows that frame the panels and fill the button; draw them in system colours. */
	@media (forced-colors: active) {
		.panel,
		.table {
			border: 1px solid CanvasText;
		}

		.button {
			border: 1px solid ButtonText;
			background: ButtonFace;
			color: ButtonText;
		}
	}

	@media (pointer: coarse) {
		.button {
			min-height: 44px;
		}
	}

	@media (max-width: 480px) {
		.panel {
			padding: 24px 20px;
		}
	}
</style>
