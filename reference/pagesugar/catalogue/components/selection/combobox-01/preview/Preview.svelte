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
	const rtl = $derived(fixture.id === 'rtl');

	/* Fixtures shown mid-search: the scene types this, as a visitor would. */
	const TYPED: Record<string, string> = {
		default: 'land',
		keywords: 'deutsch',
		'no-results': 'Atlantis',
		async: 'ma',
		'async-loading': 'ma',
		'async-error': 'ma'
	};
	/* Fixtures shown open with nothing typed: the scene presses the field. */
	const OPENED = ['clinic', 'long-list', 'long-labels', 'single', 'empty', 'rtl'];
	const roomy = $derived(fixture.id in TYPED || OPENED.includes(fixture.id));

	/* A pretend workspace directory, answering after 700 ms and honouring the abort signal. */
	const MEMBERS = [
		{ value: 'mira', label: 'Mira Castellanos', description: 'Product lead' },
		{ value: 'marcus', label: 'Marcus Oyelaran', description: 'Engineering manager' },
		{ value: 'tomasz', label: 'Tomasz Malik', description: 'Designer' },
		{ value: 'amara', label: 'Amara Okafor', description: 'Customer success' },
		{ value: 'malia', label: 'Malia Fonoti', description: 'Support · guest' },
		{ value: 'emma', label: 'Emma Lindqvist', description: 'Marketing' },
		{ value: 'devi', label: 'Devi Raman', description: 'Engineer' }
	];
	/* 'slow' never answers inside a capture, so the waiting state can be seen. */
	function directory(fail: boolean, delay = 700) {
		return (query: string, signal: AbortSignal) =>
			new Promise<typeof MEMBERS>((resolve, reject) => {
				const timer = setTimeout(() => {
					if (fail) reject(new Error('Directory unavailable'));
					else {
						const q = query.trim().toLowerCase();
						resolve(MEMBERS.filter((m) => m.label.toLowerCase().includes(q)));
					}
				}, delay);
				signal.addEventListener('abort', () => {
					clearTimeout(timer);
					reject(new DOMException('Aborted', 'AbortError'));
				});
			});
	}

	const extra = $derived(
		fixture.id === 'async'
			? { onSearch: directory(false) }
			: fixture.id === 'async-loading'
				? { onSearch: directory(false, 600_000) }
				: fixture.id === 'async-error'
					? { onSearch: directory(true) }
					: fixture.id === 'rtl'
						? { countText: (n: number) => (n === 1 ? 'תוצאה אחת' : `${n} תוצאות`) }
						: {}
	);

	let stage = $state<HTMLElement | null>(null);
	onMount(() => {
		const input = stage?.querySelector<HTMLInputElement>('input[role="combobox"]');
		if (!input) return;
		const typed = TYPED[fixture.id];
		if (typed) {
			input.focus();
			input.dispatchEvent(new KeyboardEvent('keydown', { key: typed[0], bubbles: true }));
			input.value = typed;
			input.dispatchEvent(new Event('input', { bubbles: true }));
		} else if (OPENED.includes(fixture.id)) {
			input.focus();
			input.click();
		}
	});
</script>

<div
	bind:this={stage}
	class={['stage', roomy && 'stage--roomy']}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'he' : undefined}
>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-title">Billing details</h2>
			<p class="text">Halcyon Team, 8 seats at $12. Invoices go out on the 1st of each month.</p>
			<div class="fields">
				<Field {...p} />
			</div>
			<button class="primary" type="submit">Save billing details</button>
		</form>
	{:else if fixture.id.startsWith('async')}
		<p class="demo">
			{fixture.id === 'async-loading'
				? 'Demonstration: a simulated directory that has not answered yet.'
				: 'Demonstration: a simulated directory answers after 700 ms.'}
		</p>
		<div class="fields">
			<Field {...p} {...extra} />
		</div>
	{:else if fixture.id === 'compact'}
		<div class="toolbar">
			<div class="toolbar-field"><Field {...p} /></div>
			<button class="secondary" type="button">Clear filters</button>
		</div>
	{:else}
		<div class="fields">
			<Field {...p} {...extra} />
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
	.stage--roomy {
		padding-bottom: 21rem;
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
		gap: 20px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	.demo {
		margin: 0 0 16px;
		text-wrap: pretty;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.primary,
	.secondary {
		min-height: 40px;
		padding: 0 18px;
		border: 0;
		border-radius: 8px;
		font: inherit;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.primary {
		align-self: flex-start;
		margin-top: 32px;
		background: #18181b;
		color: #fff;
	}
	.primary:hover {
		background: #3f3f46;
	}
	.secondary {
		min-height: 32px;
		padding: 0 12px;
		border-radius: 6px;
		font-size: 13px;
		background: #fff;
		color: #18181b;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
	}
	.secondary:hover {
		background: #f4f4f5;
	}
	@media (pointer: coarse) {
		.primary,
		.secondary {
			min-height: 44px;
		}
	}
	.primary:active,
	.secondary:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.primary:active,
		.secondary:active {
			transform: none;
		}
	}
	.primary:focus-visible,
	.secondary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.toolbar {
		display: flex;
		align-items: flex-end;
		gap: 8px;
	}
	.toolbar-field {
		flex: 1;
		min-width: 0;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
</style>
