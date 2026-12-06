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
	const wide = $derived(fixture.id === 'label-start');

	const inviteLink = 'halcyon.app/join/7QX2-M8';
	let copied = $state(false);
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	/* Shows Copied only once the clipboard accepted the text. */
	async function copyInvite() {
		try {
			await navigator.clipboard.writeText(`https://${inviteLink}`);
		} catch {
			return;
		}
		copied = true;
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copied = false), 2000);
	}

	$effect(() => () => clearTimeout(copiedTimer));
</script>

{#snippet workspacePrefix()}halcyon.app/{/snippet}
{#snippet at()}@{/snippet}
{#snippet dotCom()}.com{/snippet}
{#snippet boardPrefix()}halcyon.app/northwind/{/snippet}
{#snippet copy()}
	<button class="copy" type="button" onclick={copyInvite}>
		<!-- Both labels share one grid cell, so the button keeps the width of the longer one. -->
		<span class={['copy-label', copied && 'copy-label--hidden']}>Copy</span>
		<span class={['copy-label', !copied && 'copy-label--hidden']}>Copied</span>
	</button>
	<span class="sr-only" role="status">{copied ? 'Invite link copied' : ''}</span>
{/snippet}

<div
	class={['stage', wide && 'stage--wide']}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'he' : undefined}
>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Step 2 of 3</p>
			<h2 class="title" id="{uid}-title">Create your workspace</h2>
			<p class="text">Your team joins at this address. You can rename it later.</p>
			<div class="fields">
				<Field {...p} requiredIndicator="none" />
				<Field
					label="Workspace address"
					name="workspace"
					value="northwind-studio"
					required
					requiredIndicator="none"
					autocomplete="off"
					spellcheck={false}
					prefix={workspacePrefix}
					hint="Lowercase letters, numbers and hyphens."
				/>
				<Field
					label="Job title"
					name="job-title"
					autocomplete="organization-title"
					placeholder="Product lead"
					requiredIndicator="optional"
				/>
			</div>
			<button class="primary" type="submit">Create workspace</button>
		</form>
	{:else if fixture.id === 'hint-and-error'}
		<div class="fields">
			<Field {...p} />
		</div>
	{:else if fixture.id === 'optional'}
		<form class="panel" aria-labelledby="{uid}-bakery" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-bakery">Pickup details</h2>
			<p class="text">Harbour Street Bakery. Orders placed by 2 pm are ready from 7 am tomorrow.</p>
			<div class="fields">
				<Field
					label="Name for the order"
					name="name"
					autocomplete="name"
					required
					requiredIndicator="none"
				/>
				<Field {...p} />
			</div>
		</form>
	{:else if fixture.id === 'adornments'}
		<div class="fields">
			<Field {...p} prefix={at} />
			<Field
				label="Custom domain"
				name="domain"
				value="roadmap.northwind"
				spellcheck={false}
				suffix={dotCom}
				adornmentStyle="attached"
				hint="Ends in .com. Point a CNAME record at boards.halcyon.app."
			/>
			<Field label="Guest invite link" name="invite" value={inviteLink} readonly suffix={copy} />
		</div>
	{:else if fixture.id === 'disabled-readonly'}
		<div class="fields">
			<Field {...p} />
			<Field
				label="Billing email"
				name="billing-email"
				type="email"
				value="accounts@northwind.example"
				disabled
				hint="Managed by your organisation's admin."
			/>
		</div>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md', 'lg'] as const as size (size)}
				<div class="size-row">
					<Field
						{...p}
						{size}
						label={size === 'sm' ? 'Small' : size === 'md' ? 'Medium' : 'Large'}
					/>
					<button class={['primary', 'primary--row', `primary--${size}`]} type="button"
						>Rename</button
					>
				</div>
			{/each}
		</div>
	{:else if fixture.id === 'label-start'}
		<section class="panel panel--rows" aria-labelledby="{uid}-settings">
			<h2 class="title" id="{uid}-settings">Board settings</h2>
			<div class="rows">
				<Field {...p} />
				<Field
					labelPosition="start"
					label="Public link"
					name="slug"
					value="q4-roadmap"
					spellcheck={false}
					prefix={boardPrefix}
				/>
				<Field
					labelPosition="start"
					label="Summary"
					name="summary"
					placeholder="What this board tracks"
					requiredIndicator="optional"
					hint="Shown on the board list."
				/>
			</div>
		</section>
	{:else if fixture.id === 'long-label'}
		<div class="fields">
			<Field {...p} />
		</div>
	{:else if fixture.id === 'rtl'}
		<div class="fields">
			<Field {...p} />
			<Field
				label="טלפון"
				name="phone"
				type="tel"
				autocomplete="tel"
				required
				requiredLabel="חובה"
				errorPrefix="שגיאה:"
				error="יש להזין מספר טלפון כדי שנוכל לעדכן על ההזמנה."
			/>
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
	.stage--wide {
		max-width: 38rem;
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
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	.primary {
		margin-top: 32px;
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
	}
	@media (pointer: coarse) {
		.primary {
			min-height: 44px;
		}
	}
	.primary,
	.copy {
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.primary:active,
	.copy:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.primary:active,
		.copy:active {
			transform: none;
		}
	}
	.primary:hover {
		background: #3f3f46;
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.sizes {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.size-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: 8px;
	}
	.primary--row {
		margin-top: 0;
	}
	.primary--sm {
		min-height: 32px;
		padding: 0 12px;
		border-radius: 6px;
		font-size: 13px;
	}
	.primary--md {
		min-height: 36px;
		padding: 0 16px;
		font-size: 14px;
	}
	.primary--lg {
		min-height: 40px;
		font-size: 15px;
	}
	@media (pointer: coarse) {
		.primary--sm,
		.primary--md,
		.primary--lg {
			min-height: 44px;
		}
	}
	.panel--rows {
		padding: 0;
	}
	.panel--rows .title {
		padding: 20px 24px;
		font-size: 16px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}
	.rows {
		display: flex;
		flex-direction: column;
	}
	.rows > :global(*) {
		padding: 20px 24px;
	}
	.rows > :global(* + *) {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.copy {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 28px;
		padding: 0 10px;
		border: 0;
		border-radius: 6px;
		background: #f4f4f5;
		color: #18181b;
		font: inherit;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	/* The hit area reaches the field's full height on touch, without the button looking larger. */
	.copy::after {
		content: '';
		position: absolute;
		inset: -8px -6px;
	}
	.copy-label {
		grid-area: 1 / 1;
	}
	.copy-label--hidden {
		visibility: hidden;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.copy:hover {
		background: #e4e4e7;
	}
	.copy:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
