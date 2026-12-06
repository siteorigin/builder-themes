<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	type SubscribeResult = { ok: true } | { ok: false; message: string };
	type Outcome = 'success' | 'error' | 'empty-error' | 'rejected' | 'retry' | 'pending';

	/** Each fixture demonstrates one documented outcome of the onSubscribe contract. */
	const OUTCOMES: Record<string, Outcome> = {
		'subscribe-error': 'error',
		'empty-error': 'empty-error',
		rejected: 'rejected',
		retry: 'retry',
		'rtl-long': 'retry',
		pending: 'pending'
	};

	const outcome = $derived<Outcome>(OUTCOMES[fixture.id] ?? 'success');
	const dir = $derived(fixture.id === 'rtl-long' ? 'rtl' : undefined);

	let attempts = 0;

	async function simulateSubscribe(email: string): Promise<SubscribeResult> {
		void email;
		attempts += 1;
		if (outcome === 'pending') return new Promise<SubscribeResult>(() => {});
		await new Promise((resolve) => setTimeout(resolve, 900));
		switch (outcome) {
			case 'error':
				return { ok: false, message: 'This demonstration always fails. Please try again later.' };
			case 'empty-error':
				return { ok: false, message: '' };
			case 'rejected':
				throw new Error('Demonstration: the callback rejected');
			case 'retry':
				if (attempts > 1) return { ok: true };
				// The RTL fixture shows the component's own errorMessage; the retry fixture explains itself.
				return {
					ok: false,
					message:
						fixture.id === 'rtl-long'
							? ''
							: 'The first attempt fails in this demonstration. Submit again.'
				};
			default:
				return { ok: true };
		}
	}
</script>

<div {dir}>
	<p class="demo-label">Demonstration — no data is sent</p>
	<Subject {...fixture.props} onSubscribe={simulateSubscribe} />
</div>

<style>
	/* Scoped CSS so the label does not depend on the preview stylesheet scanning this file. */
	.demo-label {
		width: fit-content;
		margin: 1rem auto 0;
		border-radius: 9999px;
		background: #fef3c7;
		padding: 0.25rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		color: #78350f;
	}
</style>
