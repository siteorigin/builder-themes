<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	type Art =
		'timeline' | 'board' | 'guests' | 'list' | 'dependency' | 'table' | 'lanes' | 'calendar';

	/*
	 * Media is a snippet, which JSON fixtures cannot carry, so each fixture item names an `art` and
	 * the preview draws it: a schematic product surface in the neutral ramp, rising from the foot of
	 * the card. The schematics read the grid's private tokens, which every snippet inherits.
	 */
	const ARTS: Record<Art, Snippet> = {
		timeline,
		board,
		guests,
		list,
		dependency,
		table,
		lanes,
		calendar
	};

	type FixtureItem = Record<string, unknown> & { art?: Art };

	const subjectProps = $derived({
		...fixture.props,
		items: ((fixture.props.items as FixtureItem[] | undefined) ?? []).map(({ art, ...item }) => ({
			...item,
			media: art ? ARTS[art] : undefined
		}))
	});

	const rtl = $derived(fixture.id === 'rtl');

	type Bar = { label: string; s: number; w: number; row: 0 | 1; accent?: boolean };
	type Lane = { team: string; bars: Bar[] };

	/* Words inside the schematics follow the fixture's language, as a real screenshot would. */
	const COPY = {
		en: {
			quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
			lanes: [
				{
					team: 'Product',
					bars: [
						{ label: 'Board sync', s: 2, w: 36, row: 0 },
						{ label: 'Timeline export', s: 44, w: 34, row: 1 }
					]
				},
				{
					team: 'Engineering',
					bars: [
						{ label: 'Guest permissions', s: 16, w: 44, row: 0, accent: true },
						{ label: 'API v2', s: 64, w: 30, row: 1 }
					]
				},
				{
					team: 'Support',
					bars: [
						{ label: 'Help centre', s: 6, w: 30, row: 0 },
						{ label: 'Onboarding emails', s: 42, w: 40, row: 1 }
					]
				}
			] as Lane[],
			comment: 'Can comment',
			view: 'Can view'
		},
		ar: {
			quarters: ['الربع ١', 'الربع ٢', 'الربع ٣', 'الربع ٤'],
			lanes: [
				{
					team: 'المنتج',
					bars: [
						{ label: 'مزامنة اللوحات', s: 2, w: 36, row: 0 },
						{ label: 'تصدير المخطط', s: 44, w: 34, row: 1 }
					]
				},
				{
					team: 'الهندسة',
					bars: [
						{ label: 'صلاحيات الضيوف', s: 16, w: 44, row: 0, accent: true },
						{ label: 'الواجهة ٢', s: 64, w: 30, row: 1 }
					]
				},
				{
					team: 'الدعم',
					bars: [
						{ label: 'مركز المساعدة', s: 6, w: 30, row: 0 },
						{ label: 'رسائل الترحيب', s: 42, w: 40, row: 1 }
					]
				}
			] as Lane[],
			comment: 'يمكنه التعليق',
			view: 'يمكنه العرض'
		}
	};
	const copy = $derived(rtl ? COPY.ar : COPY.en);
</script>

{#snippet timeline()}
	<div class="art art--sized" aria-hidden="true">
		<div class="window window--timeline">
			<div class="tl-head">
				{#each copy.quarters as quarter (quarter)}<span>{quarter}</span>{/each}
			</div>
			{#each copy.lanes as lane (lane.team)}
				<div class="tl-lane">
					<span class="tl-team">{lane.team}</span>
					<span class="tl-track">
						{#each lane.bars as bar (bar.label)}
							<span
								class={['tl-bar', bar.accent && 'tl-bar--accent']}
								style="--s: {bar.s}%; --w: {bar.w}%; --r: {bar.row}">{bar.label}</span
							>
						{/each}
					</span>
				</div>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet board()}
	<div class="art" aria-hidden="true">
		<div class="window window--board">
			{#each [3, 2, 1] as count, i (i)}
				<span class="column">
					{#each Array.from({ length: count }, (_, j) => j) as j (j)}
						<span class={['chip', i === 1 && j === 0 && 'chip--accent']}></span>
					{/each}
				</span>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet guests()}
	<div class="art" aria-hidden="true">
		<div class="window window--rows">
			{#each [{ w: 52, pill: copy.comment }, { w: 40, pill: copy.view }] as row, i (i)}
				<span class="row">
					<span class="dot"></span>
					<span class="line" style="inline-size: {row.w}%"></span>
					<span class={['pill', i === 0 && 'pill--accent']}>{row.pill}</span>
				</span>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet list()}
	<div class="art" aria-hidden="true">
		<div class="window window--rows">
			{#each [72, 56, 64] as width, i (i)}
				<span class="row">
					<span class={['box', i === 0 && 'box--done']}></span>
					<span class="line" style="inline-size: {width}%"></span>
				</span>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet dependency()}
	<div class="art" aria-hidden="true">
		<div class="window window--dependency">
			<span class="bar bar--static" style="--w: 46%"></span>
			<span class="link-line"></span>
			<span class="bar bar--static bar--blocked" style="--s: 40%; --w: 50%">
				<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
					<rect x="2.5" y="5.5" width="7" height="5" rx="1" />
					<path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
				</svg>
			</span>
		</div>
	</div>
{/snippet}

{#snippet table()}
	<div class="art" aria-hidden="true">
		<div class="window window--table">
			{#each [0, 1, 2, 3] as r (r)}
				<span class={['cells', r === 0 && 'cells--head']}>
					<span style="inline-size: 44%"></span>
					<span style="inline-size: 22%"></span>
					<span style="inline-size: 18%"></span>
				</span>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet lanes()}
	<div class="art" aria-hidden="true">
		<div class="window window--lanes">
			{#each ['Slow', 'Slow', 'Slow', 'Medium', 'Medium', 'Medium', 'Fast', 'Fast'] as pace, i (i)}
				<span class={['lane', pace === 'Fast' && 'lane--accent']}>
					<span class="lane-label">{pace}</span>
				</span>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet calendar()}
	<div class="art art--sized" aria-hidden="true">
		<div class="window window--calendar">
			{#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as day, d (day)}
				<span class="day">
					<span class="day-label">{day}</span>
					{#each [0, 1, 2] as s (s)}
						<span
							class={[
								'slot',
								(d + s) % 3 === 0 && 'slot--taken',
								d === 2 && s === 1 && 'slot--accent'
							]}
						></span>
					{/each}
				</span>
			{/each}
		</div>
	</div>
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<Subject {...subjectProps} />
</div>

<style>
	/* Scoped CSS: the preview stylesheet compiles only utilities it finds in the exported source. */
	.scene {
		width: 100%;
	}

	/* The surface rises from the foot of the media area, inset to the card's 24 px text edge. */
	.art {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.window {
		position: absolute;
		inset: 24px 24px 0;
		box-sizing: border-box;
		padding: 16px;
		border-start-start-radius: 8px;
		border-start-end-radius: 8px;
		background: #fff;
		/* A hairline only: the windows sit flat on the media fill, as quiet as the cards around them. */
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
		font-size: 12px;
		line-height: 1;
		color: #71717a;
	}

	/* Sized schematics hide their last row when the media area is short, rather than slicing it. */
	.art--sized {
		container-type: size;
	}

	/* Timeline: quarters across the top, one lane per team, named initiatives on the lanes. */
	.window--timeline {
		display: grid;
		grid-template-columns: 88px minmax(0, 1fr);
		grid-template-rows: auto;
		grid-auto-rows: minmax(80px, 1fr);
		padding: 0;
	}
	.tl-head {
		grid-column: 2;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		padding-block: 12px;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.06);
		font-variant-numeric: tabular-nums;
	}
	.tl-head span {
		padding-inline-start: 8px;
	}
	.tl-lane {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.06);
	}
	.tl-team {
		align-self: center;
		padding-inline-start: 16px;
		font-weight: 500;
		color: #52525b;
	}
	/* Quarter rules run through the lanes, one hairline per quarter. */
	.tl-track {
		grid-column: 2;
		position: relative;
		background-image: linear-gradient(to right, rgb(0 0 0 / 0.06) 1px, transparent 1px);
		background-size: 25% 100%;
	}
	.tl-bar {
		position: absolute;
		inset-block-start: calc(50% - 28px + var(--r) * 32px);
		inset-inline-start: var(--s);
		inline-size: var(--w);
		min-inline-size: max-content;
		block-size: 24px;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		padding-inline: 8px;
		border-radius: 6px;
		background: #f4f4f5;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
		color: #52525b;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.tl-bar--accent {
		background: var(--_accent);
		box-shadow: none;
		color: #fff;
	}
	@container (max-height: 260px) {
		.tl-lane:last-child {
			display: none;
		}
	}
	@container (max-width: 420px) {
		.window--timeline {
			grid-template-columns: 0 minmax(0, 1fr);
		}
		.tl-team {
			display: none;
		}
	}

	.bar {
		display: block;
		block-size: 12px;
		inline-size: var(--w);
		margin-inline-start: var(--s, 0);
		border-radius: 4px;
		background: #e4e4e7;
	}

	/* Board: three columns of cards. */
	.window--board {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		align-items: start;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 8px;
		border-radius: 6px;
		background: #f4f4f5;
	}
	.chip {
		display: block;
		block-size: 20px;
		border-radius: 4px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	/* The selected card: a pale accent fill inside a one-pixel accent edge. */
	.chip--accent {
		background: color-mix(in oklab, var(--_accent) 10%, #fff);
		box-shadow: 0 0 0 1px color-mix(in oklab, var(--_accent) 45%, transparent);
	}

	/* Rows: people with a permission, or a checklist. */
	.window--rows {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.dot {
		flex: none;
		inline-size: 20px;
		block-size: 20px;
		border-radius: 9999px;
		background: #e4e4e7;
	}
	.line {
		display: block;
		block-size: 6px;
		border-radius: 4px;
		background: #e4e4e7;
	}
	.pill {
		margin-inline-start: auto;
		padding: 4px 8px;
		border-radius: 9999px;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
		white-space: nowrap;
	}
	.pill--accent {
		color: var(--_accent);
		box-shadow: 0 0 0 1px color-mix(in oklab, var(--_accent) 40%, transparent);
	}
	.box {
		flex: none;
		inline-size: 14px;
		block-size: 14px;
		border-radius: 4px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.2);
	}
	.box--done {
		background: var(--_accent);
		box-shadow: none;
	}

	/* Dependency: one bar blocking another. */
	/* The connector runs from the first bar's foot into the blocked bar, touching both. */
	.window--dependency {
		display: flex;
		flex-direction: column;
	}
	.bar--static {
		block-size: 20px;
	}
	.link-line {
		display: block;
		inline-size: 1px;
		block-size: 12px;
		margin-inline-start: 43%;
		background: #a1a1aa;
	}
	.bar--blocked {
		display: flex;
		align-items: center;
		padding-inline: 6px;
		box-sizing: border-box;
		background: #fff;
		box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--_accent) 50%, transparent);
		color: var(--_accent);
	}
	.bar--blocked svg {
		inline-size: 12px;
		block-size: 12px;
	}

	/* Table: a CSV preview. */
	.window--table {
		display: flex;
		flex-direction: column;
		padding-block: 8px;
	}
	.cells {
		display: flex;
		gap: 12px;
		padding-block: 8px;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.06);
	}
	.cells > span {
		display: block;
		block-size: 6px;
		border-radius: 4px;
		background: #e4e4e7;
	}
	.cells--head > span {
		background: #a1a1aa;
	}

	/* Lanes: a pool seen from above. */
	.window--lanes {
		display: flex;
		flex-direction: column;
		padding: 0;
		overflow: hidden;
	}
	.lane {
		flex: 1;
		display: flex;
		align-items: center;
		padding-inline: 16px;
		min-block-size: 0;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.06);
		background: #f4f4f5;
	}
	.lane:nth-child(odd) {
		background: #fafafa;
	}
	.lane--accent .lane-label {
		color: var(--_accent);
	}
	/* Muted rather than tertiary: #71717a falls to 4.4:1 on the darker lane fill. */
	.lane-label {
		color: var(--_muted);
		font-weight: 500;
	}

	/* Calendar: a week of appointment slots. */
	.window--calendar {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 8px;
		align-content: start;
	}
	.day {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.day-label {
		padding-block-end: 4px;
	}
	.slot {
		display: block;
		block-size: 24px;
		border-radius: 4px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.slot--taken {
		background: #f4f4f5;
		box-shadow: none;
	}
	@container (max-height: 150px) {
		.slot:nth-of-type(4) {
			display: none;
		}
	}
	.slot--accent {
		background: var(--_accent);
		box-shadow: none;
	}
</style>
