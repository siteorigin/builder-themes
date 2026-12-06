<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Switch, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	const rtl = $derived(fixture.id === 'rtl');
	const simulated = $derived(fixture.id === 'pending' || fixture.id === 'failed');

	type SwitchResult = { ok: boolean; message?: string };

	/* Pending never settles; failed always fails after a short wait. Nothing is saved anywhere. */
	function simulateSave(): Promise<SwitchResult> {
		if (fixture.id === 'pending') return new Promise<SwitchResult>(() => {});
		return new Promise((resolve) =>
			setTimeout(
				() =>
					resolve({
						ok: false,
						message: 'Couldn’t save. Desktop notifications are still off.'
					}),
				400
			)
		);
	}

	/* The two simulated scenes flip their switch once on load, so the capture shows the state. */
	let scene: HTMLElement | undefined = $state();
	$effect(() => {
		if (!simulated || !scene) return;
		const timer = setTimeout(
			() => scene?.querySelector<HTMLButtonElement>('[data-demo-target] [role="switch"]')?.click(),
			50
		);
		return () => clearTimeout(timer);
	});

	/* Live scene state, so every switch in a scene works. */
	let mentions = $state(true);
	let digest = $state(false);
	let weekends = $state(false);
	let cardIds = $state(true);
	let compact = $state(false);
	let autoArchive = $state(true);
	let guestComments = $state(true);
	let sendCopy = $state(true);
	let recall = $state(false);
	let closedOnly = $state(false);
	let mentionsAr = $state(true);
	let digestAr = $state(false);
</script>

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined} bind:this={scene}>
	{#if fixture.id === 'default' || fixture.id === 'rtl'}
		<section class="panel" role="group" aria-labelledby="{uid}-title" aria-describedby="{uid}-lead">
			<header class="head">
				<h2 class="title" id="{uid}-title">
					{rtl ? 'إشعارات البريد الإلكتروني' : 'Email notifications'}
				</h2>
				<p class="lead" id="{uid}-lead">
					{rtl ? 'تُرسل إلى dana@northwind.example.' : 'Delivered to dana@northwind.example.'}
				</p>
			</header>
			<ul class="rows">
				<li class="row">
					{#if rtl}
						<Switch {...p} bind:checked={mentionsAr} />
					{:else}
						<Switch {...p} bind:checked={mentions} />
					{/if}
				</li>
				<li class="row">
					{#if rtl}
						<Switch
							label="الملخص الأسبوعي"
							description="ملخص كل يوم اثنين لما تغيّر في لوحاتك خلال الأسبوع الماضي."
							bind:checked={digestAr}
						/>
					{:else}
						<Switch
							label="Weekly digest"
							description="A Monday summary of what moved on your boards last week."
							bind:checked={digest}
						/>
					{/if}
				</li>
			</ul>
		</section>
	{:else if fixture.id === 'description'}
		<section class="panel">
			<ul class="rows">
				<li class="row"><Switch {...p} /></li>
				<li class="row"><Switch label="Show weekends" bind:checked={weekends} /></li>
			</ul>
		</section>
	{:else if fixture.id === 'pending' || fixture.id === 'failed'}
		<p class="demo">Demonstration — nothing is saved</p>
		<section class="panel">
			<ul class="rows">
				<li class="row" data-demo-target><Switch {...p} onCheckedChange={simulateSave} /></li>
				<li class="row">
					<Switch
						label="Mentions and replies"
						description="Email me when someone mentions me or replies on a card I follow."
						bind:checked={mentions}
					/>
				</li>
			</ul>
		</section>
	{:else if fixture.id === 'disabled'}
		<section class="panel">
			<ul class="rows">
				<li class="row"><Switch {...p} /></li>
				<li class="row">
					<Switch
						label="Guest access"
						description="People outside Northwind can view boards they are invited to."
						checked={false}
						disabled
					/>
				</li>
			</ul>
			<p class="foot">Locked by a workspace admin in Security settings.</p>
		</section>
	{:else if fixture.id === 'settings-list'}
		<section class="panel" role="group" aria-labelledby="{uid}-title" aria-describedby="{uid}-lead">
			<header class="head">
				<h2 class="title" id="{uid}-title">Board settings</h2>
				<p class="lead" id="{uid}-lead">Q4 roadmap · Changes apply for everyone on this board.</p>
			</header>
			<ul class="rows">
				<li class="row"><Switch {...p} bind:checked={weekends} /></li>
				<li class="row">
					<Switch
						label="Show card IDs"
						description="Print each card's ID, such as HAL-482, on the board and timeline."
						bind:checked={cardIds}
					/>
				</li>
				<li class="row">
					<Switch
						label="Compact cards"
						description="Hide descriptions on the board so more cards fit."
						bind:checked={compact}
					/>
				</li>
				<li class="row">
					<Switch
						label="Archive done cards after 30 days"
						description="Archived cards stay searchable and can be restored."
						bind:checked={autoArchive}
					/>
				</li>
				<li class="row">
					<Switch
						label="Guests can comment"
						description="Guests can already view this board."
						bind:checked={guestComments}
					/>
				</li>
			</ul>
		</section>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md'] as const as size (size)}
				<p class="caption">{size === 'sm' ? 'Small · 36 × 20' : 'Medium · 44 × 24'}</p>
				<div class="pair">
					<Switch {size} {...p} checked={false} />
					<Switch {size} {...p} checked />
				</div>
			{/each}
		</div>
	{:else if fixture.id === 'label-end'}
		<section class="panel panel--narrow">
			<div class="filters">
				<p class="caption">Search cards</p>
				<Switch {...p} />
				<Switch label="Closed cards only" labelPosition="end" size="sm" bind:checked={closedOnly} />
			</div>
		</section>
	{:else if fixture.id === 'long-content'}
		<section class="panel panel--narrow">
			<ul class="rows">
				<li class="row"><Switch {...p} /></li>
			</ul>
		</section>
	{:else if fixture.id === 'form'}
		<form class="panel panel--narrow form" onsubmit={(e) => e.preventDefault()}>
			<div class="rows">
				<div class="row"><Switch {...p} bind:checked={sendCopy} /></div>
			</div>
			<p class="foot foot--mono">
				Posts {sendCopy ? `${String(p.name)}=${String(p.value)}` : 'nothing for send_copy'}
			</p>
		</form>
	{:else if fixture.id === 'clinic'}
		<section class="panel" role="group" aria-labelledby="{uid}-title" aria-describedby="{uid}-lead">
			<header class="head">
				<h2 class="title" id="{uid}-title">Reminders</h2>
				<p class="lead" id="{uid}-lead">
					Harbour Street Dental · Your next check-up is on Thursday 14 November.
				</p>
			</header>
			<ul class="rows">
				<li class="row"><Switch {...p} /></li>
				<li class="row">
					<Switch
						label="Six-month recall emails"
						description="An email when you are due for a check-up and a clean."
						bind:checked={recall}
					/>
				</li>
			</ul>
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.scene {
		width: 100%;
		max-width: 34rem;
		color: #18181b;
	}
	.panel {
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.panel--narrow {
		max-width: 22rem;
		margin-inline: auto;
	}
	.head {
		padding: 20px 20px 4px;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
	.lead {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
	.rows {
		margin: 0;
		padding: 0 20px;
		list-style: none;
	}
	.row {
		padding: 16px 0;
	}
	.row + .row {
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
	}
	.foot {
		margin: 0;
		padding: 12px 20px;
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.foot--mono {
		font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
	}
	.caption {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		color: #71717a;
	}
	.sizes {
		display: grid;
		gap: 12px;
	}
	.pair {
		display: grid;
		gap: 24px;
		max-width: 16rem;
	}
	.pair + .caption {
		margin-block-start: 12px;
	}
	.filters {
		display: grid;
		gap: 24px;
		padding: 20px;
	}
	.demo {
		width: fit-content;
		margin: 0 0 12px;
		border-radius: 9999px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		padding: 4px 12px;
		font-size: 12px;
		font-weight: 500;
		color: #52525b;
	}
	@media (max-width: 480px) {
		.head {
			padding-inline: 16px;
		}
		.rows {
			padding-inline: 16px;
		}
	}
</style>
