<script lang="ts">
	import { untrack, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Field, fixture }: Props = $props();

	type Availability = { available: boolean; message?: string; suggestion?: string };

	const uid = $props.id();
	const p = $derived(fixture.props);
	const rtl = $derived(fixture.id === 'rtl');
	const simulated = $derived(
		['default', 'edited', 'checking', 'taken', 'check-error', 'long', 'rtl'].includes(fixture.id)
	);

	/* The source field the slug derives from, shown whenever the fixture has one. */
	const SOURCE_LABELS: Record<string, string> = {
		taken: 'Collection name',
		'check-error': 'Class name',
		rtl: 'כותרת'
	};
	const sourceLabel = $derived(
		p.source === undefined ? undefined : (SOURCE_LABELS[fixture.id] ?? 'Title')
	);

	/* Seeded once from the fixture, then the visitor's to type in. */
	let title = $state(untrack(() => (fixture.props.source as string | undefined) ?? ''));

	/* Addresses the demonstration treats as used, so typing one of them shows the taken state. */
	const TAKEN = new Set([
		'spring-sale',
		'roadmaps',
		'release-notes',
		'adult-swim-lessons',
		'northwind',
		'q3-planning'
	]);

	function wait(ms: number, signal: AbortSignal) {
		return new Promise<void>((resolve, reject) => {
			const timer = setTimeout(resolve, ms);
			signal.addEventListener('abort', () => {
				clearTimeout(timer);
				reject(signal.reason);
			});
		});
	}

	async function check(slug: string, signal: AbortSignal): Promise<Availability> {
		if (fixture.id === 'checking') return new Promise<Availability>(() => {});
		await wait(120, signal);
		if (fixture.id === 'check-error') throw new Error('Demonstration: the check failed');
		if (!TAKEN.has(slug)) return { available: true };
		let n = 2;
		while (TAKEN.has(`${slug}-${n}`)) n += 1;
		return {
			available: false,
			suggestion: `${slug}-${n}`
		};
	}

	/*
	 * The normalised fixture shows the state after a blur: type its text through the input, as a
	 * person would, then leave the field.
	 */
	let stage: HTMLElement | undefined = $state();
	$effect(() => {
		if (fixture.id !== 'normalised' || !stage) return;
		const input = stage.querySelector('input');
		if (!input) return;
		input.value = 'Autumn Menu 2026!';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		input.dispatchEvent(new FocusEvent('blur'));
	});
</script>

<div bind:this={stage} class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<div class="panel-head">
				<h2 class="heading" id="{uid}-title">New post</h2>
				<span class="draft">Draft</span>
			</div>
			<div class="fields">
				<div class="source">
					<label class="source-label" for="{uid}-source">{sourceLabel}</label>
					<input class="source-input" id="{uid}-source" bind:value={title} autocomplete="off" />
				</div>
				<Field {...p} source={title} checkAvailability={check} />
			</div>
		</form>
	{:else}
		<div class="fields">
			{#if sourceLabel}
				<div class="source">
					<label class="source-label" for="{uid}-source">{sourceLabel}</label>
					<input class="source-input" id="{uid}-source" bind:value={title} autocomplete="off" />
				</div>
			{/if}
			<Field
				{...p}
				source={p.source === undefined ? undefined : title}
				checkAvailability={simulated ? check : undefined}
			/>
		</div>
	{/if}
	{#if simulated}
		<p class="demo">
			{rtl ? 'הדגמה: בדיקת הזמינות מדומה' : 'Demonstration — availability is simulated'}
		</p>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 28rem;
		color: #18181b;
	}
	.panel {
		padding: 24px;
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.panel-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 24px;
	}
	.heading {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.draft {
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		color: #52525b;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.source {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.source-label {
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
	}
	.source-input {
		height: 36px;
		padding: 0 12px;
		border: 1px solid rgb(0 0 0 / 0.44);
		border-radius: 8px;
		background: #fff;
		color: #18181b;
		font: inherit;
		font-size: 14px;
		outline: none;
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (pointer: coarse) {
		.source-input {
			height: 44px;
			font-size: 16px;
		}
	}
	.source-input:focus-visible {
		border-color: #18181b;
		box-shadow:
			0 0 0 1px #18181b,
			0 0 0 4px rgb(24 24 27 / 0.14);
	}
	.demo {
		margin: 16px 0 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
</style>
