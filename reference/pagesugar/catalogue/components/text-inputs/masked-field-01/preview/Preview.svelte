<script lang="ts">
	import { tick, type Component } from 'svelte';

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

	let pastedPlain = $state('');
	let pastedSpaced = $state('');
	// svelte-ignore state_referenced_locally
	let typed = $state(String(fixture.props.value ?? ''));
	let completed = $state<string | null>(null);
	let host: HTMLDivElement | undefined = $state();

	/*
	 * The form scenes answer their own submit the way a consumer's code would: a length check that
	 * sets the field's error, or a confirmation that keeps the form in place. Nothing is sent.
	 */
	// svelte-ignore state_referenced_locally
	let main = $state(String(fixture.props.value ?? ''));
	let account = $state('41022186');
	let mainError = $state<string | null>(null);
	let accountError = $state<string | null>(null);
	let confirmation = $state('');

	/* A corrected field drops its error as soon as it is complete, not on the next submit. */
	const needed = $derived(
		({ default: 6, 'us-phone': 10, 'product-key': 12 } as Record<string, number>)[fixture.id] ?? 0
	);
	$effect(() => {
		if (mainError && main.length === needed) mainError = null;
		if (accountError && account.length === 8) accountError = null;
	});

	function submit(event: SubmitEvent, needed: number, done: string, partial: string) {
		event.preventDefault();
		mainError = main.length === needed ? null : partial;
		accountError =
			fixture.id === 'default' && account.length !== 8
				? 'Enter all 8 digits of your account number.'
				: null;
		confirmation = mainError || accountError ? '' : done;
		/* Take the person to the first field that needs them; its error is in its description. */
		if (mainError || accountError) {
			const form = event.currentTarget as HTMLFormElement;
			tick().then(() => form.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus());
		}
	}

	/*
	 * The paste, complete and rejected scenes play the keystrokes they describe, through the same
	 * beforeinput and paste events a keyboard and clipboard send, so the capture shows the field's own response.
	 */
	$effect(() => {
		if (!host || fixture.id !== 'paste') return;
		const inputs = host.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])');
		['123456', '12 34 56'].forEach((text, i) => {
			const clipboardData = new DataTransfer();
			clipboardData.setData('text/plain', text);
			inputs[i]?.dispatchEvent(
				new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true })
			);
		});
	});

	$effect(() => {
		if (!host || (fixture.id !== 'complete' && fixture.id !== 'rejected')) return;
		const input = host.querySelector<HTMLInputElement>('input:not([type="hidden"])');
		if (!input) return;
		const keys = fixture.id === 'complete' ? ['2'] : ['O', 'O'];
		for (const key of keys) {
			input.setSelectionRange(input.value.length, input.value.length);
			input.dispatchEvent(
				new InputEvent('beforeinput', {
					inputType: 'insertText',
					data: key,
					bubbles: true,
					cancelable: true
				})
			);
		}
	});
</script>

<div class="stage" bind:this={host} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form
			class="panel"
			oninput={() => (confirmation = '')}
			aria-labelledby="{uid}-title"
			onsubmit={(e) =>
				submit(
					e,
					6,
					'Ready: Halcyon will confirm the Direct Debit by email.',
					'Enter all 6 digits of your sort code.'
				)}
		>
			<p class="eyebrow">Billing</p>
			<h2 class="title" id="{uid}-title">Pay by Direct Debit</h2>
			<p class="text">
				Halcyon collects your Team plan on the 1st of each month. You can switch to a card at any
				time.
			</p>
			<div class="fields">
				<Field {...p} bind:value={main} error={mainError} requiredIndicator="none" />
				<Field
					label="Account number"
					mask="99999999"
					name="account-number"
					bind:value={account}
					error={accountError}
					required
					requiredIndicator="none"
					hint="8 digits. If yours has 7, add a 0 at the start."
				/>
			</div>
			<div class="actions">
				<button class="primary" type="submit">Set up Direct Debit</button>
				<p class="confirm" role="status">{confirmation}</p>
			</div>
		</form>
	{:else if fixture.id === 'us-phone'}
		<form
			class="panel"
			oninput={() => (confirmation = '')}
			aria-labelledby="{uid}-clinic"
			onsubmit={(e) =>
				submit(
					e,
					10,
					'Saved. Your next reminder comes the day before.',
					'Enter all 10 digits of your mobile number.'
				)}
		>
			<p class="eyebrow">Brightside Dental</p>
			<h2 class="title" id="{uid}-clinic">Appointment reminders</h2>
			<p class="text">We text you at 9 am the day before. Reply STOP to any text to opt out.</p>
			<div class="fields">
				<Field {...p} bind:value={main} error={mainError} />
			</div>
			<div class="actions">
				<button class="primary" type="submit">Save number</button>
				<p class="confirm" role="status">{confirmation}</p>
			</div>
		</form>
	{:else if fixture.id === 'product-key'}
		<form
			class="panel"
			oninput={() => (confirmation = '')}
			aria-labelledby="{uid}-bakery"
			onsubmit={(e) =>
				submit(
					e,
					12,
					'Code accepted. The counter will show your balance.',
					'Enter all 12 characters of the code.'
				)}
		>
			<p class="eyebrow">Harbour Street Bakery</p>
			<h2 class="title" id="{uid}-bakery">Check a gift card balance</h2>
			<p class="text">The code is on the back of the card, under the silver strip.</p>
			<div class="fields">
				<Field {...p} bind:value={main} error={mainError} />
			</div>
			<div class="actions">
				<button class="primary" type="submit">Check balance</button>
				<p class="confirm" role="status">{confirmation}</p>
			</div>
		</form>
	{:else if fixture.id === 'paste'}
		<p class="demo">Demonstration: two pastes, one value</p>
		<div class="fields">
			<div>
				<Field {...p} bind:value={pastedPlain} reserveFeedback={false} />
				<p class="readout">Pasted <code>123456</code> · raw value <code>{pastedPlain}</code></p>
			</div>
			<div>
				<Field {...p} bind:value={pastedSpaced} reserveFeedback={false} />
				<p class="readout">Pasted <code>12 34 56</code> · raw value <code>{pastedSpaced}</code></p>
			</div>
		</div>
	{:else if fixture.id === 'complete'}
		<p class="demo">Demonstration: the last digit typed</p>
		<div class="fields">
			<div>
				<Field
					{...p}
					bind:value={typed}
					reserveFeedback={false}
					onComplete={(raw: string) => (completed = raw)}
				/>
				<p class="readout">
					{#if completed}onComplete called with <code>{completed}</code>{:else}Waiting for the last
						digit{/if}
				</p>
			</div>
		</div>
	{:else if fixture.id === 'rejected'}
		<p class="demo">Demonstration: the letter O typed twice</p>
		<div class="fields">
			<Field {...p} bind:value={typed} />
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
	/* Each field holds a line for its feedback, which already spaces it from the next label. */
	.fields {
		display: flex;
		flex-direction: column;
	}
	.fields:has(.readout) {
		gap: 24px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	/*
	 * The confirmation sits beside the button on wide screens and under it on narrow ones. It
	 * appears only after a submit, so the resting layout (the thumbnail) carries no empty line.
	 */
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 16px;
		margin-top: 8px;
	}
	.confirm {
		flex: 1 1 10rem;
		margin: 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
		text-wrap: pretty;
	}
	.confirm:empty {
		display: none;
	}
	.primary {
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
	.demo {
		margin: 0 0 16px;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.readout {
		margin: 8px 0 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	.readout code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 12px;
		color: #18181b;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
