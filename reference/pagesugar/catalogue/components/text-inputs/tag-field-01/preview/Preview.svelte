<script lang="ts">
	import { onMount, tick, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Field, fixture }: Props = $props();

	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
	/* The fixtures the preview acts out; their sidecar entries are marked simulated. */
	const simulated = $derived(['paste', 'duplicate', 'editing'].includes(fixture.id));
	/* The props are the fixture's starting point; the field binds its own copy. */
	// svelte-ignore state_referenced_locally
	let tags = $state([...((fixture.props.value as string[]) ?? [])]);
	let host: HTMLDivElement | undefined = $state();

	const plural = (n: number) => (n === 1 ? 'תחום' : 'תחומים');
	const hebrew = {
		added: (added: string[], count: number) =>
			`נוסף: ${added.join(', ')}. ${count} ${plural(count)}.`,
		removed: (tag: string, count: number) => `הוסר: ${tag}. ${count} ${plural(count)}.`,
		editing: (tag: string) => `עריכת ${tag}. Enter לשמירה, Escape לביטול.`,
		duplicate: () => 'כבר ברשימה.',
		tooLong: (_tag: string, max: number) => `עד ${max} תווים לכל תחום.`,
		limit: () => 'מלא. יש להסיר אחד קודם.',
		count: (count: number, max: number | undefined) =>
			max === undefined ? `${count} ${plural(count)}` : `${count} מתוך ${max} ${plural(max)}`,
		remove: (tag: string) => `הסרת ${tag}`,
		chipInstructions: 'Enter לעריכה, Backspace להסרה, חיצים למעבר בין התחומים.',
		inputInstructions: 'כשהשדה ריק, Backspace עובר לתחומים שכבר נוספו.',
		errorPrefix: 'שגיאה:',
		instruction: (mode: 'add' | 'edit' | 'full') =>
			mode === 'edit'
				? 'Enter לשמירה, Esc לביטול'
				: mode === 'full'
					? 'יש להסיר תחום כדי להוסיף אחר'
					: 'Enter או פסיק להוספה'
	};

	/*
	 * Simulated fixtures drive the real field the way a person would: a paste, a typed duplicate
	 * and Enter, a double-click on a chip. Nothing here reaches into the component's state.
	 */
	onMount(async () => {
		if (!simulated || !host) return;
		await tick();
		const input = host.querySelector<HTMLInputElement>('.tag-field__input');
		if (!input) return;
		input.focus();
		if (fixture.id === 'paste') {
			const data = new DataTransfer();
			data.setData('text/plain', 'svelte, tailwind, kit');
			input.dispatchEvent(
				new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })
			);
		} else if (fixture.id === 'duplicate') {
			input.value = 'sql';
			input.dispatchEvent(new Event('input', { bubbles: true }));
			input.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
			);
		} else if (fixture.id === 'editing') {
			const chip = host.querySelectorAll<HTMLElement>('.tag-field__chip')[1];
			chip?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, detail: 2 }));
		}
	});
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined} bind:this={host}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Profile</p>
			<h2 class="title" id="{uid}-title">What you can help with</h2>
			<p class="text">Halcyon suggests you when someone mentions a skill on a card.</p>
			<div class="fields">
				<Field {...fixture.props} bind:value={tags} />
			</div>
			<div class="actions">
				<button class="primary" type="submit">Save profile</button>
			</div>
		</form>
	{:else if fixture.id === 'bakery'}
		<form class="panel" aria-labelledby="{uid}-bakery" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-bakery">Your cake order</h2>
			<p class="text">Harbour Street Bakery. Custom cakes need three days’ notice.</p>
			<div class="fields">
				<Field {...fixture.props} bind:value={tags} />
			</div>
		</form>
	{:else}
		{#if simulated}
			<p class="demo-label">Demonstration: the preview performs this action</p>
		{/if}
		<Field {...fixture.props} {...rtl ? { messages: hebrew } : {}} bind:value={tags} />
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
		font-size: 20px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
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
		margin-top: 24px;
	}
	.actions {
		display: flex;
		justify-content: flex-end;
		margin-top: 16px;
	}
	.primary {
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
	@media (hover: hover) {
		.primary:hover {
			background: #3f3f46;
		}
	}
	.primary:active {
		transform: scale(0.98);
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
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
	}
	.demo-label {
		margin: 0 0 16px;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.eyebrow:dir(rtl),
	.title:dir(rtl) {
		letter-spacing: 0;
		text-transform: none;
	}
</style>
