<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Requirements, fixture }: Props = $props();

	type FixtureRule = { id: string; label: string; check: string };

	/* The account email the 'not-email' rule compares against. */
	const email = 'mira@northwind.example';

	/*
	 * Fixtures are JSON, so each rule names its check and this scene turns it into the test
	 * function a consumer would write.
	 */
	function toTest(check: string): (password: string) => boolean {
		const [kind, arg] = check.split(':');
		switch (kind) {
			case 'min':
				return (p) => [...p].length >= Number(arg);
			case 'max':
				return (p) => [...p].length <= Number(arg);
			case 'digit':
				return (p) => /\p{Nd}/u.test(p);
			case 'upper':
				return (p) => /\p{Lu}/u.test(p);
			case 'lower':
				return (p) => /\p{Ll}/u.test(p);
			case 'symbol':
				return (p) => /[^\p{L}\p{N}\s]/u.test(p);
			case 'no-edge-space':
				return (p) => p === p.trim();
			case 'not-email':
				return (p) => !p.toLowerCase().includes(email);
			case 'not-email-name': {
				const name = email.split('@')[0];
				return (p) => !p.toLowerCase().includes(email) && !p.toLowerCase().includes(name);
			}
			default:
				return () => false;
		}
	}

	const fixtureProps: Record<string, unknown> = $derived(fixture.props);
	const rules = $derived(
		((fixtureProps.rules as FixtureRule[]) ?? []).map(({ id, label, check }) => ({
			id,
			label,
			test: toTest(check)
		}))
	);

	const uid = $props.id();
	const rtl = $derived(fixture.id === 'rtl');
	const dental = $derived(fixture.id === 'partial');
	/* The consumer's page owns direction and copy; the preview sets Hebrew only for the RTL fixture. */
	type Count = ((met: number, total: number) => string) | undefined;
	const summary: Count = $derived(
		rtl
			? (met: number, total: number) =>
					met === total ? `כל ${total} הדרישות מתקיימות` : `${met} מתוך ${total} דרישות מתקיימות`
			: undefined
	);
	const meterCount: Count = $derived(
		rtl ? (met: number, total: number) => `${met} מתוך ${total}` : undefined
	);

	/* Starts at the fixture's password, server render included, and follows typing after that. */
	let password: string = $derived((fixture.props.password as string) ?? '');
	let shown = $state(false);

	/*
	 * A demonstration of what a form does on save. With a rule unmet the field takes the danger
	 * edge and focus; with every rule met the button says so for a moment. Neither moves anything,
	 * and a hidden status line announces both. The real check is the server's.
	 */
	let field: HTMLInputElement | undefined = $state();
	let attempt: 'idle' | 'failed' | 'passed' = $state('idle');
	/* A server rejection belongs to the password it judged: it marks the field until that changes. */
	let rejected = $derived(fixtureProps.noteTone === 'error' && !!fixtureProps.note);
	let resetTimer: ReturnType<typeof setTimeout> | undefined;
	function save(event: SubmitEvent) {
		event.preventDefault();
		const ok = password.length > 0 && rules.every((rule) => rule.test(password));
		attempt = ok ? 'passed' : 'failed';
		clearTimeout(resetTimer);
		if (ok) resetTimer = setTimeout(() => (attempt = 'idle'), 2400);
		else field?.focus();
	}
	$effect(() => () => clearTimeout(resetTimer));
	const copy = $derived(
		rtl
			? {
					save: 'שמירה',
					passed: 'הדגמה: הדרישות מתקיימות',
					failed: 'יש לעמוד בכל הדרישות לפני השמירה.',
					unmet: 'הדרישות לא מתקיימות'
				}
			: {
					save: 'Save password',
					passed: 'Demonstration: rules met',
					failed: 'Meet every requirement before saving.',
					unmet: 'Requirements not met'
				}
	);
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	<form class="panel" aria-labelledby="{uid}-title" onsubmit={save}>
		{#if dental}
			<p class="eyebrow">Harbourside Dental</p>
			<h2 class="title" id="{uid}-title">Set up your patient portal</h2>
			<p class="text">Book appointments, see your treatment plan and pay invoices online.</p>
		{:else if rtl}
			<h2 class="title" id="{uid}-title">בחירת סיסמה</h2>
		{:else}
			<p class="eyebrow">Step 2 of 3</p>
			<h2 class="title" id="{uid}-title">Choose a password</h2>
			<p class="text">You sign in to Halcyon as {email}.</p>
		{/if}

		<div class="field">
			<label class="label" for="{uid}-password">{rtl ? 'סיסמה חדשה' : 'New password'}</label>
			<div class="control">
				<input
					class="input"
					id="{uid}-password"
					name="new-password"
					type={shown ? 'text' : 'password'}
					autocomplete="new-password"
					spellcheck="false"
					aria-describedby="{uid}-rules"
					aria-invalid={attempt === 'failed' || rejected ? 'true' : undefined}
					bind:value={password}
					bind:this={field}
					oninput={() => {
						attempt = 'idle';
						rejected = false;
					}}
				/>
				<button
					class="reveal"
					type="button"
					aria-pressed={shown}
					aria-controls="{uid}-password"
					onclick={() => (shown = !shown)}
				>
					<span class={['reveal-label', shown && 'reveal-label--hidden']}
						>{rtl ? 'הצג' : 'Show'}</span
					>
					<span class={['reveal-label', !shown && 'reveal-label--hidden']}
						>{rtl ? 'הסתר' : 'Hide'}</span
					>
				</button>
			</div>
			<Requirements
				{...fixtureProps}
				note={fixtureProps.noteTone === 'error' && !rejected ? undefined : fixtureProps.note}
				{password}
				{rules}
				{summary}
				{meterCount}
				id="{uid}-rules"
			/>
		</div>

		<button class="primary" type="submit">
			<!-- Every label shares one cell, so the button never changes size. -->
			<span class={['primary-label', attempt !== 'idle' && 'primary-label--hidden']}
				>{copy.save}</span
			>
			<span class={['primary-label', attempt !== 'passed' && 'primary-label--hidden']}
				>{copy.passed}</span
			>
			<span class={['primary-label', attempt !== 'failed' && 'primary-label--hidden']}
				>{copy.unmet}</span
			>
		</button>
		<p class="sr-only" role="status">
			{attempt === 'passed' ? copy.passed : attempt === 'failed' ? copy.failed : ''}
		</p>
	</form>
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
		overflow-wrap: anywhere;
	}
	.field {
		display: flex;
		flex-direction: column;
		margin-top: 32px;
	}
	.label {
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
	}
	.control {
		display: flex;
		align-items: stretch;
		margin: 8px 0 12px;
		min-height: 40px;
		border: 1px solid rgb(0 0 0 / 0.44);
		border-radius: 8px;
		background: #fff;
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.control:has(.input:focus-visible) {
		border-color: #18181b;
		box-shadow:
			0 0 0 1px #18181b,
			0 0 0 4px rgb(24 24 27 / 0.14);
	}
	.input {
		flex: 1;
		min-width: 0;
		padding: 0 12px;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 16px;
		outline: none;
	}
	.reveal {
		display: grid;
		place-items: center;
		margin: 4px;
		padding: 0 12px;
		border: 0;
		border-radius: 4px;
		background: transparent;
		color: #52525b;
		font: inherit;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.primary {
		display: grid;
		place-items: center;
	}
	.primary-label {
		grid-area: 1 / 1;
	}
	.primary-label--hidden {
		visibility: hidden;
	}
	.control:has(.input[aria-invalid='true']) {
		border-color: #b91c1c;
	}
	.control:has(.input[aria-invalid='true']:focus-visible) {
		border-color: #b91c1c;
		box-shadow:
			0 0 0 1px #b91c1c,
			0 0 0 4px rgb(185 28 28 / 0.14);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.reveal-label {
		grid-area: 1 / 1;
	}
	.reveal-label--hidden {
		visibility: hidden;
	}
	.reveal:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.primary {
		margin-top: 32px;
		min-height: 40px;
		padding: 0 16px;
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
	.primary:active {
		transform: scale(0.98);
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.primary:hover {
			background: #3f3f46;
		}
		.reveal:hover {
			background: #f4f4f5;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.primary:active {
			transform: none;
		}
	}
	@media (pointer: coarse) {
		.primary {
			min-height: 44px;
		}
		/* The reveal button runs the field's full height, so its touch target clears 44 px. */
		.control {
			min-height: 48px;
		}
		.reveal {
			margin: 0;
			padding: 0 16px;
			border-radius: 0 7px 7px 0;
		}
		.reveal:dir(rtl) {
			border-radius: 7px 0 0 7px;
		}
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
