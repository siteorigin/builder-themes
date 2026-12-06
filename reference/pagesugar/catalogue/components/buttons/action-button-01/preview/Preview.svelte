<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Button, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');
</script>

{#snippet plus()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M8 3.5v9M3.5 8h9"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet download()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M8 2.75v7.5M5 7.5l3 3 3-3M3 13.25h10"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet eye()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linejoin="round"
		/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.75" /></svg
	>
{/snippet}
{#snippet trash()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M2.75 4.25h10.5M6.25 4.25V2.75h3.5v1.5M4.25 4.25l.6 8.1a1 1 0 0 0 1 .9h4.3a1 1 0 0 0 1-.9l.6-8.1"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet chevron()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M4.5 6.25 8 9.75l3.5-3.5"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet arrow()}
	<svg class="directional" viewBox="0 0 16 16" fill="none"
		><path
			d="M3 8h10M9 4l4 4-4 4"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet calendar()}
	<svg viewBox="0 0 16 16" fill="none"
		><rect
			x="2.25"
			y="3.25"
			width="11.5"
			height="10.5"
			rx="2"
			stroke="currentColor"
			stroke-width="1.5"
		/><path
			d="M2.25 6.75h11.5M5.5 1.75v3M10.5 1.75v3"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet phone()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M5.9 2.25H3.75a1.5 1.5 0 0 0-1.5 1.6c.4 5.3 4.6 9.5 9.9 9.9a1.5 1.5 0 0 0 1.6-1.5v-2.15l-2.9-1.2-1.3 1.6a8 8 0 0 1-4.1-4.1l1.6-1.3-1.15-2.85Z"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'pending' || fixture.id === 'rtl'}
		<section class="panel" aria-labelledby="{uid}-title">
			<div class="body">
				<h2 class="title" id="{uid}-title">
					{rtl ? 'إعدادات اللوحة' : 'Board settings'}
				</h2>
				<p class="text">
					{rtl
						? 'تسري التغييرات على كل من في لوحة خارطة الربع الرابع، بمن فيهم أربعة ضيوف.'
						: 'Changes apply to everyone on the Q4 roadmap board, including its four guests.'}
				</p>
			</div>
			<div class="footer">
				{#if fixture.id === 'pending'}
					<Button variant="ghost">Discard</Button>
					<Button variant="secondary" icon={download} pending pendingLabel="Exporting"
						>Export as CSV</Button
					>
					<Button {...p}>Save changes</Button>
				{:else if rtl}
					<Button variant="ghost">تجاهل</Button>
					<Button variant="secondary" icon={eye}>معاينة كضيف</Button>
					<Button {...p} trailingIcon={arrow}>حفظ التغييرات</Button>
				{:else}
					<Button variant="ghost">Discard</Button>
					<Button variant="secondary" icon={eye}>Preview as guest</Button>
					<Button {...p}>Save changes</Button>
				{/if}
			</div>
			{#if fixture.id === 'default'}
				<div class="danger">
					<div>
						<h3 class="row-title">Delete this board</h3>
						<p class="text">Removes 38 cards and their comments. Guests lose access at once.</p>
					</div>
					<Button variant="destructive" size="sm" icon={trash}>Delete board</Button>
				</div>
			{/if}
		</section>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md', 'lg'] as const as size (size)}
				<div class="size-row">
					<p class="caption">{size === 'sm' ? 'Small' : size === 'md' ? 'Medium' : 'Large'}</p>
					<div class="row">
						<Button {size} icon={plus} {...p}>New board</Button>
						<Button {size} variant="secondary" icon={download} {...p}>Export CSV</Button>
						<Button {size} variant="ghost" trailingIcon={chevron} {...p}>Filters</Button>
					</div>
				</div>
			{/each}
		</div>
	{:else if fixture.id === 'disabled'}
		<div class="stack">
			<div class="row">
				<Button {...p}>Publish roadmap</Button>
				<p class="hint">Add a title to the board before publishing.</p>
			</div>
			<div class="row">
				<Button variant="secondary" href="#public" trailingIcon={arrow} {...p}
					>View public page</Button
				>
				<p class="hint">Opens once the roadmap is published.</p>
			</div>
		</div>
	{:else if fixture.id === 'destructive'}
		<section class="panel panel--dialog" aria-labelledby="{uid}-confirm">
			<div class="body">
				<h2 class="title" id="{uid}-confirm">Delete the Q4 roadmap board?</h2>
				<p class="text">
					Its 38 cards, their comments and the guest links go with it. This cannot be undone.
				</p>
			</div>
			<div class="footer">
				<Button variant="ghost">Cancel</Button>
				<Button {...p} icon={trash}>Delete board</Button>
			</div>
		</section>
	{:else if fixture.id === 'as-link'}
		<div class="row">
			<Button {...p} trailingIcon={arrow}>Open the roadmap</Button>
			<Button variant="secondary" icon={plus}>Duplicate board</Button>
		</div>
	{:else if fixture.id === 'long-label'}
		<div class="narrow">
			<Button {...p} icon={arrow}
				>Send the Q4 roadmap to all four guests for review by Friday.</Button
			>
		</div>
	{:else if fixture.id === 'block'}
		<div class="column">
			<h2 class="title">Invite your team</h2>
			<p class="text">Starter is free for up to three people. You can add more seats later.</p>
			<div class="block-actions">
				<Button {...p}>Continue to workspace</Button>
				<Button {...p} variant="secondary">Skip for now</Button>
			</div>
		</div>
	{:else if fixture.id === 'clinic'}
		<div class="column">
			<h2 class="title">Book a check-up at Harbourside Dental</h2>
			<p class="text">
				New patients are seen within two weeks. A check-up and clean takes 45 minutes.
			</p>
			<div class="row row--gap">
				<Button {...p} icon={calendar}>Book an appointment</Button>
				<Button {...p} variant="secondary" href="tel:+15550100" icon={phone}>Call the clinic</Button
				>
			</div>
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 36rem;
		color: #18181b;
	}
	.panel {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.body {
		padding: 24px;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
		text-wrap: balance;
	}
	.column .title {
		font-size: 24px;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}
	.row-title {
		margin: 0;
		font-size: 14px;
		line-height: 1.4;
		font-weight: 600;
	}
	.text {
		margin: 4px 0 0;
		max-width: 52ch;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.column .text {
		margin-top: 8px;
	}
	.footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8px;
		padding: 16px 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		background: #fafafa;
	}
	.footer:last-child {
		border-radius: 0 0 12px 12px;
	}
	.danger {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.stack,
	.sizes {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.size-row {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.caption,
	.hint {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}
	.row--gap,
	.block-actions {
		margin-top: 24px;
	}
	.block-actions {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.column {
		max-width: 24rem;
	}
	.narrow {
		width: 200px;
	}
	:global([dir='rtl']) .directional {
		transform: scaleX(-1);
	}
	.danger > div {
		flex: 1 1 16rem;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
	/* On a phone the footer stacks in reading and tab order, each button the panel's full width. */
	@media (max-width: 480px) {
		.footer {
			flex-direction: column;
		}
	}
</style>
