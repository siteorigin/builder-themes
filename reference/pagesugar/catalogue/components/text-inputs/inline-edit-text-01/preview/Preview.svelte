<script lang="ts">
	import { tick, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Edit, fixture }: Props = $props();

	type SaveResult = { ok: true; value?: string } | { ok: false; message: string };

	const p = $derived(fixture.props);
	const uid = $props.id();
	const rtl = $derived(fixture.id === 'rtl');

	/* Fixtures that show the editor mid-flow open it, type a draft and, for some, press Save. */
	const SCRIPTS: Record<string, { draft: string; save: boolean }> = {
		editing: { draft: 'Website redesign, phase two', save: false },
		validation: { draft: '', save: true },
		'save-error': { draft: 'Brand refresh', save: true },
		saving: { draft: 'Website redesign 2027', save: true },
		saved: { draft: 'Website redesign 2027', save: true }
	};
	const script = $derived(SCRIPTS[fixture.id]);

	let host: HTMLElement | undefined = $state();

	/* Demonstration only: nothing leaves the page. Saves trim the name, as a real backend might. */
	async function simulateSave(next: string): Promise<SaveResult> {
		if (fixture.id === 'saving') return new Promise<SaveResult>(() => {});
		/* The saved fixture resolves at once, so the capture lands inside the two-second check. */
		if (fixture.id !== 'saved') await new Promise((resolve) => setTimeout(resolve, 700));
		if (fixture.id === 'save-error')
			return { ok: false, message: 'Name already in use in Northwind Studio. Choose another.' };
		return { ok: true, value: next.trim() };
	}

	const requireName = (next: string) => (next.trim() ? null : 'Enter a project name.');

	$effect(() => {
		if (!host || !script) return;
		const run = script;
		void tick().then(() => {
			const field = host?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
			if (!field) return;
			field.value = run.draft;
			field.dispatchEvent(new Event('input', { bubbles: true }));
			if (run.save) [...host!.querySelectorAll('button')].at(-1)?.click();
		});
	});
</script>

{#snippet boardTitle(text: string)}
	<h2 class="board-title">{text}</h2>
{/snippet}

<div class="stage" bind:this={host} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<section class="panel" aria-labelledby="{uid}-title">
			<header class="panel-head">
				<h2 class="panel-title" id="{uid}-title">Project settings</h2>
				<p class="panel-meta">Northwind Studio · 4 boards</p>
			</header>
			<div class="rows">
				<div class="row">
					<Edit {...p} validate={requireName} onSave={simulateSave} />
				</div>
				<div class="row">
					<Edit
						label="Description"
						value="Rebuild halcyon.app on the new design system before the October launch."
						multiline
						editing
						onSave={simulateSave}
					/>
				</div>
			</div>
		</section>
	{:else if fixture.id === 'heading'}
		<div class="board">
			<p class="crumbs">Northwind Studio / Boards</p>
			<div class="board-title-host">
				<Edit {...p} display={boardTitle} onSave={simulateSave} />
			</div>
			<p class="board-meta">38 cards · 6 members, 2 guests</p>
		</div>
	{:else if fixture.id === 'bakery'}
		<section class="panel" aria-labelledby="{uid}-shop">
			<header class="panel-head">
				<h2 class="panel-title" id="{uid}-shop">Shop details</h2>
				<p class="panel-meta">Shown on your order page and receipts</p>
			</header>
			<div class="rows">
				<div class="row">
					<Edit {...p} onSave={simulateSave} />
				</div>
				<div class="row">
					<Edit
						label="Pickup note"
						value="Orders placed by 2 pm are ready from 7 am the next day. Ring the side bell before 8."
						multiline
						editButton="text"
						onSave={simulateSave}
					/>
				</div>
			</div>
		</section>
	{:else}
		<!-- A settings row, as the component is used: the row's padding holds the field's bleed. -->
		<div class="panel">
			<div class="row">
				<Edit
					{...p}
					validate={fixture.id === 'validation' ? requireName : undefined}
					onSave={simulateSave}
				/>
			</div>
		</div>
	{/if}

	{#if fixture.id !== 'readonly'}
		<p class="demo">
			{rtl ? 'הדגמה: השינויים נשארים בעמוד הזה.' : 'Demonstration: changes stay on this page.'}
		</p>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 30rem;
		color: #18181b;
	}
	.panel {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.panel-head {
		padding: 20px 24px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}
	.panel-title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.panel-meta {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	.row {
		padding: 20px 24px;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.board {
		display: flex;
		flex-direction: column;
	}
	.crumbs,
	.board-meta {
		margin: 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	.board-title-host {
		margin: 8px 0;
	}
	/* At rest the title and its pencil hug the text, as a page header would; the editor takes the row. */
	.board-title-host:not(:has(:global([data-editing]))) {
		width: fit-content;
		max-width: 100%;
	}
	/* What a consumer's class="text-2xl font-semibold tracking-tight" does on the root. */
	.board-title-host :global(.inline-edit-text) {
		font-size: 24px;
		line-height: 32px;
		font-weight: 600;
		letter-spacing: -0.02em;
	}
	.board-title {
		margin: 0;
		font: inherit;
		letter-spacing: inherit;
		text-wrap: balance;
	}
	.demo {
		margin: 16px 0 0;
		font-size: 12px;
		line-height: 16px;
		color: #71717a;
	}
	.panel-title:dir(rtl),
	.board-title-host :global(.inline-edit-text:dir(rtl)) {
		letter-spacing: 0;
	}
</style>
