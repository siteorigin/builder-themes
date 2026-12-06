<script lang="ts">
	import { untrack, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Counter, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	/* Each scene is the field a counter is attached to: a label, an optional hint and a textarea. */
	const scenes: Record<string, { label: string; hint?: string; rows: number }> = {
		default: { label: 'Bio', hint: 'Shown on your profile and beside your comments.', rows: 4 },
		'used-mode': { label: 'Card title', rows: 2 },
		near: { label: 'Reminder text', hint: 'Sent as one SMS the day before.', rows: 4 },
		'at-limit': { label: 'Note for the bakery', hint: 'Printed on your order slip.', rows: 3 },
		over: { label: 'Release summary', hint: 'Shown in the What’s new panel.', rows: 4 },
		emoji: { label: 'Notice', hint: 'Shown on the pool’s timetable screen.', rows: 3 },
		words: {
			label: 'Why do you want to join the evening course?',
			hint: 'A short paragraph is plenty.',
			rows: 7
		},
		empty: { label: 'Bio', hint: 'Shown on your profile and beside your comments.', rows: 4 },
		'alignment-start': { label: 'Card title', rows: 2 },
		'long-content': { label: 'Changelog line', hint: 'One sentence or two.', rows: 3 },
		rtl: { label: 'תיאור קצר', hint: 'יוצג בפרופיל שלך.', rows: 4 }
	};
	const scene = $derived(scenes[fixture.id] ?? { label: 'Text', rows: 4 });

	const hebrew = {
		remaining: (n: number) => (n === 1 ? 'נותר תו אחד' : `נותרו ${n} תווים`),
		over: (n: number) => (n === 1 ? 'תו אחד יותר מדי' : `${n} תווים יותר מדי`),
		used: (count: number, limit: number) => `${count} מתוך ${limit} תווים`
	};
	const sentences = {
		remaining: (n: number) => `You have ${n} ${n === 1 ? 'character' : 'characters'} left`,
		over: (n: number) =>
			`You have ${n} ${n === 1 ? 'character' : 'characters'} too many. Shorten the line before you publish it.`
	};
	const messages = $derived(rtl ? hebrew : fixture.id === 'long-content' ? sentences : undefined);

	let value = $state(untrack(() => (fixture.props.value as string) ?? ''));
	let over = $state(false);
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	<form
		class={['panel', fixture.id !== 'default' && 'panel--bare']}
		aria-labelledby={fixture.id === 'default' ? `${uid}-title` : undefined}
		onsubmit={(e) => e.preventDefault()}
	>
		{#if fixture.id === 'default'}
			<h2 class="title" id="{uid}-title">Edit profile</h2>
			<p class="text">Teammates and guests see this on cards you own.</p>
		{/if}
		<div class="field">
			<label class="label" for="{uid}-text">{scene.label}</label>
			<textarea
				id="{uid}-text"
				class="textarea"
				rows={scene.rows}
				style:--rows={scene.rows}
				aria-describedby={[scene.hint && `${uid}-hint`, `${uid}-count`].filter(Boolean).join(' ')}
				aria-invalid={over ? 'true' : undefined}
				bind:value></textarea>
			<div class="footer">
				{#if scene.hint}
					<p class="hint" id="{uid}-hint">{scene.hint}</p>
				{/if}
				<Counter
					{...p}
					{value}
					{messages}
					id="{uid}-count"
					bind:over
					class={p.alignment === 'start' ? 'counter' : 'counter counter--end'}
				/>
			</div>
			{#if fixture.id === 'emoji'}
				<div class="compare">
					<span class="compare-label">Counted by code unit</span>
					<!-- A second count of the same text, so it never announces; the field's own counter does. -->
					<Counter {...p} {value} countBy="code-unit" announceThreshold={-Infinity} />
				</div>
			{/if}
		</div>
		{#if fixture.id === 'default'}
			<button class="primary" type="submit">Save profile</button>
		{/if}
	</form>
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 30rem;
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
	.panel--bare {
		padding: 0;
		background: none;
		box-shadow: none;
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
		margin: 12px 0 24px;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.field {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.label {
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
		text-wrap: pretty;
	}
	.textarea {
		margin-top: 8px;
		width: 100%;
		box-sizing: border-box;
		padding: 8px 12px;
		border: 1px solid rgb(0 0 0 / 0.44);
		border-radius: 8px;
		background: #fff;
		color: #18181b;
		font: inherit;
		font-size: 14px;
		line-height: 20px;
		resize: vertical;
		/* The scene shows the whole value, so no line is sliced by the bottom edge. */
		field-sizing: content;
		min-height: calc(var(--rows) * 20px + 18px);
		outline: none;
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (pointer: coarse) {
		.textarea {
			font-size: 16px;
			line-height: 24px;
		}
	}
	@media (hover: hover) {
		.textarea:hover {
			border-color: rgb(0 0 0 / 0.6);
		}
	}
	.textarea:focus-visible {
		border-color: #18181b;
		box-shadow:
			0 0 0 1px #18181b,
			0 0 0 4px rgb(24 24 27 / 0.14);
	}
	/* The consumer's half of the contract: the field turns to the danger colour while over. */
	.textarea[aria-invalid='true'] {
		border-color: #b91c1c;
	}
	.textarea[aria-invalid='true']:focus-visible {
		box-shadow:
			0 0 0 1px #b91c1c,
			0 0 0 4px rgb(185 28 28 / 0.14);
	}
	/* Hint and counter share a row while both fit; otherwise the counter takes its own row. */
	.footer {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 4px 16px;
		margin-top: 4px;
	}
	.hint {
		flex: 1 1 14rem;
		min-width: 0;
		margin: 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
		text-wrap: pretty;
	}
	.footer > :global(.counter) {
		flex: 0 1 auto;
		max-width: 100%;
	}
	.footer > :global(.counter--end) {
		margin-inline-start: auto;
	}
	.compare {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-top: 16px;
		padding-top: 12px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.compare-label {
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	.primary {
		align-self: flex-start;
		margin-top: 24px;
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
		.textarea,
		.primary {
			transition: none;
		}
		.primary:active {
			transform: none;
		}
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
</style>
