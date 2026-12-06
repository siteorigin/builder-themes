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

	let stage: HTMLElement | undefined = $state();

	/*
	 * Caps Lock cannot be switched on from a page, so the caps-lock fixture focuses the field and
	 * sends it the key event a real keypress with Caps Lock on would.
	 */
	$effect(() => {
		if (fixture.id !== 'caps-lock' || !stage) return;
		const frame = requestAnimationFrame(() => {
			const input = stage?.querySelector('input');
			if (!input) return;
			input.focus();
			input.setSelectionRange(input.value.length, input.value.length);
			input.dispatchEvent(
				new KeyboardEvent('keyup', { key: 'N', bubbles: true, modifierCapsLock: true })
			);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

{#snippet forgot()}<a href="#reset">Forgot password?</a>{/snippet}
{#snippet forgotHe()}<a href="#reset">שכחת סיסמה?</a>{/snippet}

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-title">Sign in to Halcyon</h2>
			<p class="text">Pick up your boards and timelines where you left them.</p>
			<div class="fields">
				<div class="email">
					<label class="email-label" for="{uid}-email">Work email</label>
					<input
						class="email-input"
						id="{uid}-email"
						name="email"
						type="email"
						autocomplete="username"
						value="mira@northwind.example"
					/>
				</div>
				<Field {...p} labelAction={forgot} reserveError />
			</div>
			<button class="primary" type="submit">Sign in</button>
		</form>
	{:else if fixture.id === 'caps-lock'}
		<p class="demo">Demonstration: Caps Lock simulated with a key event</p>
		<Field {...p} />
	{:else if fixture.id === 'rtl'}
		<Field {...p} labelAction={forgotHe} />
	{:else}
		<Field {...p} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 24rem;
		color: #18181b;
	}
	.panel {
		display: flex;
		flex-direction: column;
		padding: 32px;
		border-radius: 16px;
		background: #fff;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.08);
	}
	@media (max-width: 400px) {
		.panel {
			padding: 24px;
		}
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
		margin: 8px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 20px;
		margin-top: 28px;
	}
	.email {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.email-label {
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
	}
	.email-input {
		min-height: 36px;
		padding: 0 12px;
		border: 1px solid rgb(0 0 0 / 0.44);
		border-radius: 8px;
		background: #fff;
		color: #18181b;
		font: inherit;
		font-size: 14px;
		outline: none;
	}
	.email-input:focus-visible {
		border-color: #18181b;
		box-shadow:
			0 0 0 1px #18181b,
			0 0 0 4px rgb(24 24 27 / 0.14);
	}
	/* The field holds one line for an error, so the button sits 28 px below the field at rest
	   and does not move when a sign-in fails. */
	.primary {
		margin-top: 4px;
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
		.email-input,
		.primary {
			min-height: 44px;
			font-size: 16px;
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
	.demo {
		margin: 0 0 16px;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
</style>
