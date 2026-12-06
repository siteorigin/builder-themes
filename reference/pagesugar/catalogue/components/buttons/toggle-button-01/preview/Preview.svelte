<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: ToggleButton, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	/* Live scene state: the toggles drive the timeline, as they would on a real page. */
	let grid = $state(true);
	let today = $state(false);
	let bold = $state(true);
	let italic = $state(false);
	let underline = $state(false);
	let favourite = $state(true);
	let archived = $state(true);
	let closed = $state(false);
	let bound = $state(false);
	let saved = $state(false);

	const months = $derived(rtl ? ['أكتوبر', 'نوفمبر', 'ديسمبر'] : ['Oct', 'Nov', 'Dec']);
	/* Start and span in weeks, on a twelve-week quarter. */
	const items = $derived(
		rtl
			? [
					{ name: 'قوالب اللوحات', start: 0, span: 4 },
					{ name: 'وصول الضيوف إلى الجداول الزمنية', start: 1, span: 6 },
					{ name: 'الفوترة لكل مقعد', start: 4, span: 6 }
				]
			: [
					{ name: 'Board templates', start: 0, span: 4 },
					{ name: 'Guest access for timelines', start: 1, span: 6 },
					{ name: 'Per-seat billing', start: 4, span: 6 }
				]
	);
</script>

{#snippet gridIcon(on: boolean)}
	<svg viewBox="0 0 16 16" fill="none"
		><rect
			x="2.5"
			y="2.5"
			width="11"
			height="11"
			rx="2"
			stroke="currentColor"
			stroke-width="1.5"
			fill={on ? 'currentColor' : 'none'}
			fill-opacity={on ? 0.2 : 0}
		/><path d="M6.25 2.5v11M9.75 2.5v11" stroke="currentColor" stroke-width="1.5" /></svg
	>
{/snippet}
{#snippet boldIcon()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M4.5 2.75h4.25a2.6 2.6 0 0 1 0 5.2H4.5zm0 5.2h4.9a2.65 2.65 0 0 1 0 5.3H4.5z"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet italicIcon()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M6.5 2.75h5M4.5 13.25h5M9.5 2.75l-3 10.5"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet underlineIcon()}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M4.5 2.5v4.75a3.5 3.5 0 0 0 7 0V2.5M3.5 13.75h9"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet starIcon(on: boolean)}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="m8 2.25 1.75 3.6 3.95.55-2.87 2.77.7 3.93L8 11.22 4.47 13.1l.7-3.93L2.3 6.4l3.95-.55z"
			fill={on ? 'currentColor' : 'none'}
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet heartIcon(on: boolean)}
	<svg viewBox="0 0 16 16" fill="none"
		><path
			d="M8 13.5S2.25 10.25 2.25 6.1A2.85 2.85 0 0 1 8 4.6a2.85 2.85 0 0 1 5.75 1.5C13.75 10.25 8 13.5 8 13.5Z"
			fill={on ? 'currentColor' : 'none'}
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

{#snippet timeline()}
	<section class="panel" aria-labelledby="{uid}-title">
		<header class="head">
			<div class="heading">
				<p class="crumb">{rtl ? 'الجدول الزمني · أكتوبر – ديسمبر' : 'Timeline · Oct – Dec'}</p>
				<h2 class="title" id="{uid}-title">{rtl ? 'خارطة الربع الرابع' : 'Q4 roadmap'}</h2>
			</div>
			<div class="tools">
				<ToggleButton {...p} bind:pressed={grid} />
				<ToggleButton label={rtl ? 'إظهار اليوم' : 'Show today'} bind:pressed={today} />
			</div>
		</header>
		<div class="chart" class:chart--grid={grid}>
			<div class="months" aria-hidden="true">
				{#each months as month (month)}<span>{month}</span>{/each}
			</div>
			<ul class="rows">
				{#each items as item (item.name)}
					<li class="item" style:--start={item.start} style:--span={item.span}>
						<span class="item-name">{item.name}</span>
						<span class="bar" aria-hidden="true"></span>
					</li>
				{/each}
			</ul>
			{#if today}
				<span class="today" aria-hidden="true"
					><span class="today-tag">{rtl ? '22 أكتوبر' : '22 Oct'}</span></span
				>
			{/if}
		</div>
	</section>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'rtl'}
		{@render timeline()}
	{:else if fixture.id === 'icon-only'}
		<section class="panel" aria-labelledby="{uid}-card">
			<header class="head head--card">
				<div class="heading">
					<p class="crumb">Q4 roadmap · Now</p>
					<h2 class="title" id="{uid}-card">Guest access for timelines</h2>
				</div>
				<ToggleButton
					label="Add to favourites"
					iconOnly
					size="sm"
					icon={starIcon}
					bind:pressed={favourite}
				/>
			</header>
			<div class="editor">
				<div class="format" role="toolbar" aria-label="Text formatting">
					<ToggleButton {...p} icon={boldIcon} bind:pressed={bold} />
					<ToggleButton label="Italic" iconOnly size="sm" icon={italicIcon} bind:pressed={italic} />
					<ToggleButton
						label="Underline"
						iconOnly
						size="sm"
						icon={underlineIcon}
						bind:pressed={underline}
					/>
				</div>
				<p
					class="text"
					class:text--bold={bold}
					class:text--italic={italic}
					class:text--underline={underline}
				>
					Lets guests comment on a timeline without seeing the rest of the board.
				</p>
			</div>
		</section>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md'] as const as size (size)}
				<p class="caption">{size === 'sm' ? 'Small · 32 px' : 'Medium · 36 px'}</p>
				<div class="row">
					<ToggleButton {size} {...p} pressed={false} />
					<ToggleButton {size} {...p} pressed />
					<ToggleButton {size} {...p} icon={gridIcon} pressed={false} />
					<ToggleButton {size} {...p} icon={gridIcon} pressed />
				</div>
			{/each}
		</div>
	{:else if fixture.id === 'disabled'}
		<div class="locked">
			<div class="row">
				<ToggleButton {...p} />
				<ToggleButton label="Show today" pressed={false} disabled />
			</div>
			<p class="caption">View options are locked while this board is being presented.</p>
		</div>
	{:else if fixture.id === 'long-label'}
		<section class="filters" aria-labelledby="{uid}-filters">
			<h2 class="label" id="{uid}-filters">Search filters</h2>
			<ToggleButton {...p} bind:pressed={archived} />
			<ToggleButton label="Closed cards only" bind:pressed={closed} />
		</section>
	{:else if fixture.id === 'bound'}
		<div class="row">
			<ToggleButton {...p} icon={gridIcon} bind:pressed={bound} />
			<p class="caption caption--mono" aria-live="polite">pressed = {bound}</p>
		</div>
	{:else if fixture.id === 'bakery'}
		<article class="panel loaf" aria-labelledby="{uid}-loaf">
			<div class="loaf-body">
				<p class="crumb">Hollis Street Bakery · Weekend menu</p>
				<h2 class="title" id="{uid}-loaf">Seeded rye</h2>
				<p class="text">
					Dark rye with sunflower, pumpkin and flax seeds. 800 g, sliced on request. Baked Saturday
					and Sunday from 7 am.
				</p>
			</div>
			<footer class="loaf-foot">
				<p class="price">$9.50</p>
				<ToggleButton {...p} icon={heartIcon} bind:pressed={saved} />
			</footer>
		</article>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 40rem;
		color: #18181b;
	}
	.panel {
		/* Contains the last child's margin, so nothing sits on the panel's bottom edge. */
		display: flow-root;
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		padding: 24px 24px 0;
	}
	.head--card {
		align-items: flex-start;
	}
	.heading {
		min-width: 0;
	}
	.tools,
	.row,
	.format {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.crumb,
	.caption {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.caption--mono {
		font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
		font-variant-numeric: tabular-nums;
	}
	.title {
		margin: 8px 0 0;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
	.text {
		margin: 0;
		max-width: 30em;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.text--bold {
		font-weight: 600;
		color: #18181b;
	}
	.text--italic {
		font-style: italic;
	}
	.text--underline {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	/* The timeline: twelve week columns; Show grid draws their lines, Show today adds a marker. */
	.chart {
		--weeks: 12;
		position: relative;
		margin: 24px;
		padding-block-end: 12px;
		background-size: calc(100% / var(--weeks)) 100%;
		background-position: 0 0;
	}
	.chart--grid {
		background-image: linear-gradient(to right, rgb(0 0 0 / 0.08) 1px, transparent 1px);
		/* The last week closes on the content edge too. */
		box-shadow: inset -1px 0 0 rgb(0 0 0 / 0.08);
	}
	.chart--grid:dir(rtl) {
		background-image: linear-gradient(to left, rgb(0 0 0 / 0.08) 1px, transparent 1px);
		background-position: 100% 0;
		box-shadow: inset 1px 0 0 rgb(0 0 0 / 0.08);
	}
	.months {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		padding-block-end: 12px;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		color: #71717a;
	}
	.months span {
		padding-inline-start: 8px;
	}
	.rows {
		display: grid;
		gap: 16px;
		margin: 0;
		padding: 16px 0 0;
		list-style: none;
	}
	.item {
		display: grid;
		gap: 6px;
		margin-inline-start: calc(100% / var(--weeks) * var(--start));
		width: calc(100% / var(--weeks) * var(--span));
	}
	.item-name {
		padding-inline-start: 8px;
		font-size: 13px;
		line-height: 1.35;
		font-weight: 500;
		white-space: nowrap;
	}
	.bar {
		height: 8px;
		border-radius: 4px;
		background: #18181b;
	}
	.today {
		position: absolute;
		inset-block: 0;
		/* 22 October: three and a bit weeks into the quarter. */
		inset-inline-start: calc(100% / 12 * 3.1);
		width: 2px;
		margin-inline-start: -1px;
		background: #18181b;
	}
	.today-tag {
		position: absolute;
		inset-block-start: -2px;
		inset-inline-start: 6px;
		padding: 0 4px;
		border-radius: 4px;
		background: #18181b;
		color: #fff;
		font-size: 11px;
		line-height: 16px;
		font-weight: 500;
		white-space: nowrap;
	}

	.editor {
		display: grid;
		gap: 12px;
		margin: 16px 24px 24px;
		padding: 12px;
		border-radius: 8px;
		box-shadow: inset 0 0 0 1px #d4d4d8;
	}
	.format {
		gap: 4px;
	}
	.sizes {
		display: grid;
		gap: 8px;
	}
	.sizes .row + .caption {
		margin-block-start: 16px;
	}
	.locked {
		display: grid;
		gap: 12px;
	}
	.filters {
		display: grid;
		gap: 8px;
		width: 100%;
		max-width: 15rem;
	}
	.label {
		margin: 0 0 4px;
		font-size: 13px;
		line-height: 1.35;
		font-weight: 600;
	}
	.loaf {
		max-width: 24rem;
	}
	.loaf-body {
		padding: 24px 24px 0;
	}
	.loaf .text {
		margin-block-start: 8px;
	}
	.loaf-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 24px;
	}
	.price {
		margin: 0;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 480px) {
		.head,
		.loaf-body {
			padding-inline: 16px;
		}
		.chart {
			margin-inline: 16px;
		}
		.editor {
			margin-inline: 16px;
		}
		.loaf-foot {
			padding-inline: 16px;
		}
	}
</style>
