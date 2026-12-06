<script lang="ts">
	import { onMount, type Component, type Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: SplitButton, fixture }: Props = $props();

	type FixtureItem = { id: string; label: string; iconName?: string } & Record<string, unknown>;
	type Item = Omit<FixtureItem, 'iconName'> & { icon?: Snippet };

	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl: boolean = $derived(fixture.id === 'rtl');
	const p: Record<string, unknown> = $derived(fixture.props);
	/* Open fixtures need room below the control for the menu to hang into. */
	const roomy: boolean = $derived(p.open === true || fixture.id === 'open');

	/* Stroke paths for the 16 px item icons, drawn on whole pixels per DESIGN §3.7. */
	const ICONS: Record<string, string> = {
		draft: 'M10.25 3.25 12.75 5.75M3.25 12.75l.5-2.75 7-7 2.25 2.25-7 7z',
		share: 'M13.25 2.75 6.75 9.25M13.25 2.75 9 13.25l-2.25-4-4-2.25z',
		template: 'M2.75 3.25h10.5v3H2.75zM2.75 8.75h4v4h-4zM9.25 8.75h4M9.25 12.75h4',
		table: 'M2.75 3.25h10.5v9.5H2.75zM2.75 6.5h10.5M2.75 9.75h10.5M6.25 6.5v6.25',
		file: 'M4.25 2.75h5l2.5 2.5v8H4.25zM9 2.75v2.75h2.75',
		image: 'M2.75 3.25h10.5v9.5H2.75zM2.75 10.5l3-3 2.5 2.5 1.5-1.5 3.5 3.5M10 6.25h.01',
		trash: 'M2.75 4.25h10.5M6.25 4.25v-1.5h3.5v1.5M4.25 4.25l.5 9h6.5l.5-9M6.75 7v3.75M9.25 7v3.75',
		clock: 'M8 2.75a5.25 5.25 0 1 0 0 10.5A5.25 5.25 0 0 0 8 2.75zM8 5.25V8l2 1.5',
		copy: 'M5.75 5.75V3.5a1 1 0 0 1 1-1h5.75a1 1 0 0 1 1 1v5.75a1 1 0 0 1-1 1h-2.25M3.5 5.75h5.75a1 1 0 0 1 1 1v5.75a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V6.75a1 1 0 0 1 1-1z',
		message: 'M2.75 3.75h10.5v7h-6l-3 2.5v-2.5h-1.5z',
		calendar: 'M2.75 3.75h10.5v9.5H2.75zM2.75 6.75h10.5M5.5 2.25v3M10.5 2.25v3',
		exit: 'M9.75 2.75h-6v10.5h6M7.25 8h6M10.75 5.5 13.25 8l-2.5 2.5',
		link: 'M6.75 9.25a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.5.5M9.25 6.75a2.5 2.5 0 0 0-3.5 0l-2 2a2.5 2.5 0 0 0 3.5 3.5l.5-.5'
	};

	/* Top-level snippets below, one per icon name the fixtures use. */
	const icons: Record<string, Snippet> = {
		draft,
		share,
		template,
		table,
		file,
		image,
		trash,
		clock,
		copy,
		message,
		calendar,
		exit,
		link
	};

	const items: Item[] = $derived(
		((p.items as FixtureItem[] | undefined) ?? []).map(({ iconName, ...item }) => ({
			...item,
			icon: iconName ? icons[iconName] : undefined
		}))
	);

	/* What the scene shows after a choice, so the preview reacts the way a real page would. */
	let status = $state<string | null>(null);
	const controlProps: Record<string, unknown> = $derived({
		...p,
		items,
		open: fixture.id === 'open' ? false : p.open,
		onAction: () => (status = `${p.label as string}: done`),
		onSelect: (id: string) => (status = `${items.find((i) => i.id === id)?.label ?? id}: done`)
	});

	let stage = $state<HTMLElement | null>(null);

	/* The keyboard-opened fixture: focus the trigger and press ArrowDown, as a visitor would. */
	onMount(() => {
		if (fixture.id !== 'open' || !stage) return;
		const trigger = stage.querySelector<HTMLElement>('[aria-haspopup="menu"]');
		if (!trigger) return;
		trigger.focus();
		trigger.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
		);
	});
</script>

{#snippet glyph(d: string)}
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"
		><path
			{d}
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

{#snippet draft()}{@render glyph(ICONS.draft)}{/snippet}
{#snippet share()}{@render glyph(ICONS.share)}{/snippet}
{#snippet template()}{@render glyph(ICONS.template)}{/snippet}
{#snippet table()}{@render glyph(ICONS.table)}{/snippet}
{#snippet file()}{@render glyph(ICONS.file)}{/snippet}
{#snippet image()}{@render glyph(ICONS.image)}{/snippet}
{#snippet trash()}{@render glyph(ICONS.trash)}{/snippet}
{#snippet clock()}{@render glyph(ICONS.clock)}{/snippet}
{#snippet copy()}{@render glyph(ICONS.copy)}{/snippet}
{#snippet message()}{@render glyph(ICONS.message)}{/snippet}
{#snippet calendar()}{@render glyph(ICONS.calendar)}{/snippet}
{#snippet exit()}{@render glyph(ICONS.exit)}{/snippet}
{#snippet link()}{@render glyph(ICONS.link)}{/snippet}

<div
	bind:this={stage}
	class={['stage', roomy && 'stage--roomy']}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	{#if fixture.id === 'secondary'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="bar">
				<div class="intro">
					<h2 class="title" id="{uid}-title">Q4 roadmap</h2>
					<p class="meta">Timeline · 5 Oct to 27 Dec 2026</p>
				</div>
				<div class="actions">
					<SplitButton {...controlProps} />
					<button type="button" class="btn btn--primary">Share</button>
				</div>
			</header>
		</section>
	{:else if fixture.id === 'edge' || fixture.id === 'align-start'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class={['bar', fixture.id === 'align-start' && 'bar--start']}>
				{#if fixture.id === 'align-start'}
					<SplitButton {...controlProps} />
					<p class="meta" id="{uid}-title">18 initiatives · 3 owners</p>
				{:else}
					<div class="intro">
						<h2 class="title" id="{uid}-title">Q4 roadmap update</h2>
						<p class="meta">Ready to publish · reviewed by Platform team</p>
					</div>
					<div class="end"><SplitButton {...controlProps} /></div>
				{/if}
			</header>
		</section>
	{:else if fixture.id === 'clinic'}
		<section class="card" aria-labelledby="{uid}-title">
			<div class="body">
				<p class="eyebrow">Harbour Street Dental</p>
				<h2 class="title" id="{uid}-title">Hygienist appointment</h2>
				<p class="meta">Thursday 15 October 2026, 9:30&nbsp;am · 45&nbsp;minutes · Room&nbsp;2</p>
			</div>
			<footer class="foot">
				<p class="note">{status ?? 'Patient: new, no recall on file'}</p>
				<div class="end"><SplitButton {...controlProps} /></div>
			</footer>
		</section>
	{:else}
		<section class="card" aria-labelledby="{uid}-title">
			<div class="body">
				<h2 class="title" id="{uid}-title">
					{rtl ? 'تحديث خارطة الربع الرابع' : 'Q4 roadmap update'}
				</h2>
				<p class="text">
					{rtl
						? 'يصل وصول الضيوف أولًا، في ١٤ نوفمبر. تبدأ مزامنة التقويم في ١٩ أكتوبر وتستمر حتى ديسمبر.'
						: 'Guest access ships first, on 14 November. Calendar sync starts on 19 October and runs into December.'}
				</p>
			</div>
			<footer class="foot">
				<p class="note">
					{status ?? (rtl ? 'مسودة · آخر حفظ ١٠:٤٢' : 'Draft · last saved 10:42')}
				</p>
				<div class="end"><SplitButton {...controlProps} /></div>
			</footer>
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 40rem;
		color: #18181b;
		font-size: 14px;
		line-height: 1.5;
	}
	.stage--roomy {
		padding-bottom: 15rem;
	}

	.card {
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.body {
		padding: 24px;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 16px 24px;
	}
	.bar--start {
		justify-content: flex-start;
	}
	.bar--start .meta {
		margin: 0 0 0 auto;
	}
	.intro {
		min-width: 0;
	}
	.actions {
		display: flex;
		gap: 8px;
		margin-inline-start: auto;
	}
	/* A wrapped footer keeps the control on the end edge, where its menu lines up. */
	.end {
		margin-inline-start: auto;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 16px;
		padding: 16px 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.eyebrow {
		margin: 0 0 8px;
		font-size: 11px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
		text-wrap: balance;
	}
	.stage[dir='rtl'] .title {
		letter-spacing: 0;
	}
	.meta {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
	}
	.text {
		margin: 8px 0 0;
		max-width: 32em;
		color: #52525b;
		text-wrap: pretty;
	}
	.note {
		margin: 0;
		font-size: 13px;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}

	/* A plain primary standing in for the page's own button. */
	.btn {
		display: inline-flex;
		align-items: center;
		min-height: 36px;
		padding: 8px 16px;
		border: 0;
		border-radius: 8px;
		font: inherit;
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
		cursor: pointer;
	}
	.btn--primary {
		background: #18181b;
		color: #fff;
	}
	@media (hover: hover) {
		.btn--primary:hover {
			background: #2f2f33;
		}
	}
	.btn:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	@media (pointer: coarse) {
		.btn {
			min-height: 44px;
		}
	}
</style>
