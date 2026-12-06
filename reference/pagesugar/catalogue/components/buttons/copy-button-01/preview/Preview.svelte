<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: CopyButton, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	/*
	 * The copied and failed fixtures replace the clipboard with a stand-in that resolves or
	 * rejects, then press the install row's button once, so the capture holds that state.
	 */
	const simulated = $derived(
		fixture.id === 'copied'
			? { writeText: () => Promise.resolve(), resetAfter: Infinity }
			: fixture.id === 'failed'
				? { writeText: () => Promise.reject(new Error('Demonstration: clipboard refused')) }
				: {}
	);

	/* The page's fixture list carries ids and props only, so the simulated pair is named here. */
	const demo = $derived(fixture.id === 'copied' || fixture.id === 'failed');

	let stage = $state<HTMLElement>();

	$effect(() => {
		if (!demo) return;
		stage?.querySelector<HTMLButtonElement>('[data-press] button')?.click();
	});
</script>

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if demo}
		<p class="demo-label">Demonstration — the clipboard is simulated</p>
	{/if}

	{#if fixture.id === 'icon-only'}
		<section class="panel" aria-labelledby="{uid}-title">
			<p class="crumb">Q4 roadmap · Share</p>
			<h2 class="title" id="{uid}-title">Share a link for comments</h2>
			<p class="text">
				Anyone with the link can view the board and leave comments. They can't see your other
				boards.
			</p>
			<div class="rows">
				<CopyButton {...p} />
			</div>
		</section>
	{:else if fixture.id === 'long-value' || fixture.id === 'empty'}
		<section class="panel" aria-labelledby="{uid}-title">
			<p class="crumb">Workspace settings · API</p>
			<h2 class="title" id="{uid}-title">CI deploy token</h2>
			<p class="text">
				{fixture.id === 'empty'
					? 'Create a token for your build server. You can copy it again from here at any time.'
					: 'Created 3 October 2026. Scoped to read boards and post status updates.'}
			</p>
			<div class="rows">
				<CopyButton {...p} />
			</div>
		</section>
	{:else if fixture.id === 'bakery'}
		<section class="panel" aria-labelledby="{uid}-title">
			<p class="crumb">Rosewood Bakery · Bread club</p>
			<h2 class="title" id="{uid}-title">15% off your first bread box</h2>
			<p class="text">
				Enter the code at checkout. It works on a first order of any box until 30&nbsp;November
				2026.
			</p>
			<div class="offer">
				<span class="code">FIRSTLOAF</span>
				<CopyButton {...p} />
			</div>
		</section>
	{:else}
		<section class="panel" aria-labelledby="{uid}-title">
			<p class="crumb">{rtl ? 'التوثيق · سطر الأوامر' : 'Docs · Command line'}</p>
			<h2 class="title" id="{uid}-title">
				{rtl ? 'ثبّت واجهة Halcyon لسطر الأوامر' : 'Install the Halcyon CLI'}
			</h2>
			<p class="text">
				{rtl
					? 'تحتاج إلى Node 20 أو أحدث. تسجّل الواجهة دخولك بالحساب نفسه الذي تستخدمه على الويب.'
					: 'Needs Node 20 or later. The CLI signs in with the same account you use on the web.'}
			</p>
			<ol class="rows">
				<li class="step">
					<span class="step-label">{rtl ? 'ثبّت الواجهة' : 'Install the CLI'}</span>
					<div data-press>
						<CopyButton {...p} {...simulated} />
					</div>
				</li>
				<li class="step">
					<span class="step-label"
						>{rtl ? 'سجّل الدخول إلى مساحة عملك' : 'Sign in to your workspace'}</span
					>
					<CopyButton
						value="halcyon login --workspace northwind"
						showValue
						valueLabel={rtl ? 'سجّل الدخول إلى مساحة عملك' : 'Sign in to your workspace'}
						label={rtl ? 'نسخ' : 'Copy'}
						copiedLabel={rtl ? 'تم النسخ' : 'Copied'}
					/>
				</li>
			</ol>
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 36rem;
		color: #18181b;
	}
	.demo-label {
		margin: 0 0 12px;
		font-size: 12px;
		line-height: 16px;
		color: #52525b;
	}
	.panel {
		padding: 24px;
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.crumb {
		margin: 0;
		font-size: 12px;
		line-height: 16px;
		color: #52525b;
	}
	.title {
		margin: 8px 0 0;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.text {
		margin: 12px 0 0;
		max-width: 30em;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.rows {
		display: grid;
		gap: 24px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	}
	.step {
		display: grid;
		gap: 8px;
	}
	.step-label {
		font-size: 13px;
		line-height: 20px;
		font-weight: 500;
	}
	.offer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 16px;
		margin-top: 24px;
	}
	.code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 24px;
		line-height: 32px;
		font-weight: 600;
		letter-spacing: 0.04em;
		font-variant-numeric: tabular-nums;
		font-variant-ligatures: none;
	}
	@media (max-width: 480px) {
		.panel {
			padding: 16px;
		}
	}
	.stage[dir='rtl'] .title {
		letter-spacing: 0;
	}
</style>
