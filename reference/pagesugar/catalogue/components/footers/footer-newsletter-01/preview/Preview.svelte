<script lang="ts">
	import { onMount, tick, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	type SubscribeResult = { ok: true } | { ok: false; message: string };

	let root = $state<HTMLElement>();

	const rtl = $derived(fixture.id === 'rtl');
	const dark = $derived(fixture.id === 'dark');

	/* These fixtures submit a demonstration address on load, so the state shows without a click. */
	const AUTO_SUBMIT = new Set(['success', 'error', 'pending']);

	async function simulateSubscribe(email: string): Promise<SubscribeResult> {
		void email;
		if (fixture.id === 'pending') return new Promise<SubscribeResult>(() => {});
		await new Promise((resolve) => setTimeout(resolve, fixture.id === 'default' ? 900 : 300));
		if (fixture.id === 'error') {
			return { ok: false, message: 'We could not subscribe that address. Please try again.' };
		}
		return { ok: true };
	}

	onMount(async () => {
		if (!AUTO_SUBMIT.has(fixture.id)) return;
		await tick();
		const input = root?.querySelector<HTMLInputElement>('input[type="email"]');
		const form = input?.form;
		if (!input || !form) return;
		input.value = 'sam@example.com';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		await tick();
		form.requestSubmit();
	});
</script>

<div
	bind:this={root}
	class={['scene', dark && 'scene--dark']}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	<p class="demo-label">Demonstration — no data is sent</p>
	<Subject {...fixture.props} onSubscribe={simulateSubscribe} />
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. */
	.scene {
		display: flow-root;
	}

	/* The dark palette, as a consumer would set it on the footer or an ancestor. */
	.scene--dark {
		background: #09090b;
		--footer-newsletter-surface: #09090b;
		--footer-newsletter-field: #18181b;
		--footer-newsletter-ink: #fafafa;
		--footer-newsletter-muted: #a1a1aa;
		--footer-newsletter-rule: #fafafa;
		--footer-newsletter-hairline: rgb(255 255 255 / 0.1);
		--footer-newsletter-accent: #fafafa;
		--footer-newsletter-on-accent: #09090b;
		--footer-newsletter-control-border: #6b6b70;
		--footer-newsletter-success: #4ade80;
		--footer-newsletter-error: #f87171;
		--footer-newsletter-color-scheme: dark;
	}

	.demo-label {
		width: fit-content;
		margin: 1rem auto;
		border-radius: 9999px;
		background: #fef3c7;
		padding: 0.25rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		color: #78350f;
	}
</style>
