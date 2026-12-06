<script lang="ts">
	import { createRawSnippet, type Component, type Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	interface Panel {
		lede?: string;
		rows?: [string, string][];
		list?: [string, string][];
		note?: string;
		/** Price lists: the value hugs the end so long item names keep the width. */
		layout?: 'prices';
	}

	interface FixtureTab {
		id: string;
		label: string;
		badge?: string;
		badgeLabel?: string;
		disabled?: boolean;
		panel?: Panel;
	}

	/*
	 * Panels are snippets, which JSON fixtures cannot carry, so the preview draws each tab's
	 * panel from plain data: a short lede, a hairline list of label and value rows, a list of
	 * items, and a note. The scene above the tabs names the page they sit on.
	 */
	const scenes: Record<string, { meta: string; title: string; note?: string }> = {
		card: { meta: 'Q4 roadmap / Doing', title: 'Timeline filters' },
		'disabled-tab': {
			meta: 'Q4 roadmap / Doing',
			title: 'Timeline filters',
			note: 'Automations are part of the Business plan.'
		},
		'manual-activation': { meta: 'Halcyon / Q4 roadmap', title: 'Reports' },
		pills: { meta: 'Harbour Dental', title: 'Treatments and prices' },
		vertical: { meta: 'Northwind Studio', title: 'Workspace settings' },
		'vertical-pills': { meta: 'Riverside Pool', title: 'Timetable, week of 6 Oct' },
		overflow: { meta: 'Hartley’s Bakery, Bridge Street', title: 'Today’s menu' },
		'long-content': { meta: 'Evening course, 12 weeks', title: 'Watercolour for beginners' },
		rtl: { meta: 'خارطة الربع الرابع / قيد التنفيذ', title: 'مرشحات الجدول الزمني' },
		cjk: { meta: 'Q4ロードマップ / 進行中', title: 'タイムラインのフィルター' }
	};

	const scene = $derived(scenes[fixture.id] ?? scenes.card);
	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);
	const wide = $derived(fixture.props.orientation === 'vertical');

	/* The settings rail shows the icon slot: one 16 px stroke glyph per destination. */
	const icons: Record<string, Snippet> = {
		general: iconGeneral,
		members: iconMembers,
		guests: iconGuests,
		billing: iconBilling,
		notifications: iconNotifications,
		integrations: iconIntegrations
	};

	const tabs = $derived(
		((fixture.props.tabs as FixtureTab[]) ?? []).map((tab) => ({
			...tab,
			icon: fixture.id === 'vertical' ? icons[tab.id] : undefined,
			content: panelSnippet(tab.panel ?? {})
		}))
	);

	const escape = (text: string) =>
		text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

	/* Static markup for one panel; it is styled from the scene's global rules below. */
	function panelSnippet(panel: Panel): Snippet {
		const lede = panel.lede ? `<p class="lede">${escape(panel.lede)}</p>` : '';
		const rows = panel.rows
			? `<dl class="rows">${panel.rows
					.map(
						([label, value]) =>
							`<div class="row"><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`
					)
					.join('')}</dl>`
			: '';
		const list = panel.list
			? `<ul class="rows" role="list">${panel.list
					.map(
						([title, meta]) =>
							`<li class="item"><span class="item-title">${escape(title)}</span><span class="item-meta">${escape(meta)}</span></li>`
					)
					.join('')}</ul>`
			: '';
		const note = panel.note ? `<p class="note">${escape(panel.note)}</p>` : '';
		const kind = panel.layout === 'prices' ? ' is-prices' : '';
		return createRawSnippet(() => ({
			render: () => `<div class="panel${kind}">${lede}${rows}${list}${note}</div>`
		}));
	}
</script>

{#snippet glyph(d: string)}
	<svg
		viewBox="0 0 16 16"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"><path {d} /></svg
	>
{/snippet}
{#snippet iconGeneral()}{@render glyph('M2.5 4.5h7m3 0h1m-11 7h1m3 0h7M11 3v3M6 10v3')}{/snippet}
{#snippet iconMembers()}{@render glyph(
		'M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.5-2.3 2.2-3.5 4.5-3.5s4 1.2 4.5 3.5M11 2.7a2.5 2.5 0 0 1 0 4.6M12.5 10.3c1 .5 1.7 1.6 2 3.2'
	)}{/snippet}
{#snippet iconGuests()}{@render glyph(
		'M6.5 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 13.5c.5-2.3 2.2-3.5 4.5-3.5 1.2 0 2.2.3 3 1M12.5 9.5v4M10.5 11.5h4'
	)}{/snippet}
{#snippet iconBilling()}{@render glyph(
		'M2.5 4.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-7ZM2.5 6.5h11M5 10h2'
	)}{/snippet}
{#snippet iconNotifications()}{@render glyph(
		'M4 11V7a4 4 0 1 1 8 0v4l1 1.5H3L4 11ZM6.5 14h3'
	)}{/snippet}
{#snippet iconIntegrations()}{@render glyph(
		'M6 2.5v3M10 2.5v3M4.5 5.5h7v2.5a3.5 3.5 0 0 1-7 0V5.5ZM8 11.5v2'
	)}{/snippet}

<div class={['scene', wide && 'is-wide']} dir={rtl ? 'rtl' : undefined} {lang}>
	<p class="meta">{scene.meta}</p>
	<h2 class="title">{scene.title}</h2>
	{#if scene.note}
		<p class="scene-note">{scene.note}</p>
	{/if}
	<div class="subject">
		<Subject {...fixture.props} {tabs} />
	</div>
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. Spacing stays on 4, 8, 12, 16 and 24. */
	.scene {
		--ink: var(--content-tabs-ink, #18181b);
		--muted: var(--content-tabs-muted, #52525b);
		--hairline: var(--content-tabs-hairline, rgb(0 0 0 / 0.1));
		box-sizing: border-box;
		width: 100%;
		max-width: 48rem;
		margin: 0 auto;
		padding: 48px 16px;
		color: var(--ink);
		text-align: start;
	}
	.scene.is-wide {
		max-width: 56rem;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 64px 24px;
		}
	}
	:global(.dark) .scene {
		--ink: var(--content-tabs-ink, #fafafa);
		--muted: var(--content-tabs-muted, #a1a1aa);
		--hairline: var(--content-tabs-hairline, rgb(255 255 255 / 0.1));
	}

	.meta {
		margin: 0;
		font-size: 13px;
		line-height: 1.35;
		color: var(--muted);
	}
	.title {
		margin: 8px 0 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.subject {
		margin-top: 24px;
	}

	.scene-note {
		margin: 8px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: var(--muted);
	}
	.scene :global(.panel) {
		font-size: 14px;
		line-height: 1.5;
	}
	.scene :global(.lede) {
		max-inline-size: 30em;
		margin: 0 0 16px;
		color: var(--muted);
		text-wrap: pretty;
	}
	.scene :global(.rows) {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--hairline);
	}
	/* A list that opens the panel hangs straight from the tab row's hairline; no second rule. */
	.scene :global(.rows:first-child) {
		border-top: 0;
	}
	.scene :global(.rows:first-child > :first-child) {
		padding-top: 0;
	}
	.scene :global(.row),
	.scene :global(.item) {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: 16px;
		padding: 12px 0;
		border-bottom: 1px solid var(--hairline);
	}
	.scene :global(dt),
	.scene :global(.item-meta) {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.scene :global(.is-prices .row) {
		grid-template-columns: minmax(0, 1fr) auto;
	}
	.scene :global(.is-prices dd) {
		text-align: end;
	}
	.scene :global(dd) {
		margin: 0;
		font-weight: 500;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}
	.scene :global(.item) {
		grid-template-columns: minmax(0, 1fr) auto;
	}
	.scene :global(.item-title) {
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	.scene :global(.item-meta) {
		text-align: end;
		font-variant-numeric: tabular-nums;
	}
	.scene :global(.note) {
		max-inline-size: 30em;
		margin: 12px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: var(--muted);
	}
	.scene:dir(rtl) .title {
		letter-spacing: 0;
	}
	.scene:lang(ja) :is(.title, :global(.lede), :global(.note)) {
		word-break: auto-phrase;
	}
</style>
