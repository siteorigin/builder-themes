<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	interface Feature {
		value: string;
		label: string;
		title: string;
		description: string;
		points?: string[];
		media?: Snippet;
	}

	const rtl = $derived(fixture.id === 'rtl');
	const withMedia = $derived(['default', 'invalid-value', 'remove-selected'].includes(fixture.id));
	const removable = $derived(fixture.id === 'remove-selected');

	/*
	 * Media is a snippet, which JSON fixtures cannot carry, so the preview supplies one product
	 * surface per Halcyon feature. Each is drawn in markup and is decoration beside the panel's
	 * own copy, so it is hidden from assistive technology.
	 */
	const surfaces: Record<string, Snippet> = {
		boards: boardSurface,
		timelines: timelineSurface,
		guests: guestSurface
	};

	function dress(list: Feature[]): Feature[] {
		if (!withMedia) return list;
		return list.map((feature) => ({ ...feature, media: surfaces[feature.value] }));
	}

	// The remove-selected fixture owns its list and selection so the demonstration can change them.
	// svelte-ignore state_referenced_locally
	let features = $state<Feature[]>(dress((fixture.props.features as Feature[]) ?? []));
	// svelte-ignore state_referenced_locally
	let value = $state<string | undefined>(fixture.props.value as string | undefined);
	let changes = $state(0);

	const selectedLabel = $derived(
		features.find((feature) => feature.value === value)?.label ?? features[0]?.label ?? ''
	);

	function removeSelected() {
		const current = features.some((feature) => feature.value === value)
			? value
			: features[0]?.value;
		features = features.filter((feature) => feature.value !== current);
	}

	const board = [
		{
			name: 'Backlog',
			cards: [
				['Calendar sync', 'MR · 4 Nov'],
				['Board templates', 'TN · 11 Nov']
			]
		},
		{
			name: 'Doing',
			cards: [
				['Timeline filters', 'AK · 14 Oct'],
				['Guest seats', 'MR · 21 Oct'],
				['Audit log export', 'JS · 28 Oct']
			]
		},
		{
			name: 'Review',
			cards: [
				['Faster search', 'TN · 9 Oct'],
				['Slack summaries', 'AK · 11 Oct']
			]
		},
		{
			name: 'Done',
			cards: [
				['Card dependencies', 'MR · 2 Oct'],
				['CSV reports', 'JS · 30 Sep']
			]
		}
	];

	const weeks = ['6 Oct', '13 Oct', '20 Oct', '27 Oct', '3 Nov', '10 Nov'];
	const bars: { name: string; start: number; span: number; current?: boolean }[] = [
		{ name: 'Faster search', start: 1, span: 2 },
		{ name: 'Timeline filters', start: 2, span: 2, current: true },
		{ name: 'Guest seats', start: 3, span: 2 },
		{ name: 'Audit log export', start: 4, span: 2 },
		{ name: 'Calendar sync', start: 5, span: 2 }
	];

	const guests = [
		['studio@northwind.example', 'Guest', 'Can comment'],
		['finance@northwind.example', 'Guest', 'Can view'],
		['Product team', 'Team', 'Can edit']
	];
</script>

{#snippet chrome(name: string, views: string[], current: number)}
	<div class="bar">
		<span class="bar-name">{name}</span>
		<span class="bar-views">
			{#each views as view, index (view)}
				<span class={index === current ? 'bar-view is-current' : 'bar-view'}>{view}</span>
			{/each}
		</span>
	</div>
{/snippet}

{#snippet boardSurface()}
	<div class="window" aria-hidden="true">
		{@render chrome('Q4 roadmap', ['Board', 'Timeline', 'Docs'], 0)}
		<div class="columns">
			{#each board as column (column.name)}
				<div class="column">
					<p class="column-heading">
						<span>{column.name}</span><span class="count">{column.cards.length}</span>
					</p>
					{#each column.cards as [title, meta] (title)}
						<div class="card">
							<span class="card-title">{title}</span>
							<span class="meta">{meta}</span>
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet timelineSurface()}
	<div class="window" aria-hidden="true">
		{@render chrome('Q4 roadmap', ['Board', 'Timeline', 'Docs'], 1)}
		<div class="timeline">
			<div class="weeks">
				{#each weeks as week (week)}<span class="week">{week}</span>{/each}
			</div>
			{#each bars as item (item.name)}
				<div class="track">
					<span class="track-name">{item.name}</span>
					<span
						class={item.current ? 'span is-current' : 'span'}
						style:grid-column="{item.start} / span {item.span}">{item.name}</span
					>
				</div>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet guestSurface()}
	<div class="window" aria-hidden="true">
		{@render chrome('Share “Q4 roadmap”', ['Guests', 'Link'], 0)}
		<div class="share">
			<div class="invite">
				<span class="invite-field">Email address</span>
				<span class="invite-button">Invite</span>
			</div>
			<ul class="people" role="list">
				{#each guests as [who, kind, access] (who)}
					<li class="person">
						<span class="person-name">{who}</span>
						<span class="meta">{kind}</span>
						<span class="access">{access}</span>
					</li>
				{/each}
			</ul>
			<p class="note">Guest links expire on 24 Oct.</p>
		</div>
	</div>
{/snippet}

<div dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if removable}
		<div class="demo">
			<span class="demo-label">Demonstration</span>
			<button
				type="button"
				class="demo-button"
				disabled={features.length === 0}
				onclick={removeSelected}
			>
				Remove “{selectedLabel || 'nothing left'}”
			</button>
			<span class="demo-note">onValueChange calls: {changes}</span>
		</div>
		<Subject {...fixture.props} {features} bind:value onValueChange={() => (changes += 1)} />
	{:else}
		<Subject {...fixture.props} {features} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. Spacing stays on 4, 8, 12 and 16. */
	.demo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 16px;
		margin: 0 auto;
		max-width: 72rem;
		padding: 16px 16px 0;
		font-size: 13px;
		color: #52525b;
	}
	.demo-label {
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.demo-button {
		min-height: 36px;
		padding: 0 12px;
		border: 1px solid #d4d4d8;
		border-radius: 8px;
		background: #ffffff;
		font-weight: 500;
		color: #18181b;
		cursor: pointer;
	}
	.demo-button:hover {
		background: #f4f4f5;
	}
	.demo-button:disabled {
		cursor: not-allowed;
		opacity: 0.6;
	}
	.demo-button:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.demo-note {
		font-variant-numeric: tabular-nums;
	}

	/* A product window: white chrome over a quiet field. It sits in an 8 px frame, so it takes 8 px corners from the component. */
	.window {
		container-type: inline-size;
		background: #fafafa;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
		text-align: start;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 16px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		background: #ffffff;
	}
	.bar-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 13px;
		font-weight: 600;
		color: #18181b;
	}
	.bar-views {
		display: flex;
		gap: 12px;
		font-weight: 500;
	}
	.bar-view.is-current {
		color: #18181b;
	}
	.meta,
	.count {
		font-variant-numeric: tabular-nums;
	}

	/* Board: two columns in a narrow frame, four once there is room. */
	.columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px 12px;
		padding: 16px;
	}
	@container (min-width: 34rem) {
		.columns {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}
	.column-heading {
		display: flex;
		justify-content: space-between;
		margin: 0 0 4px;
		font-weight: 500;
		color: #52525b;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 6px;
		background: #ffffff;
	}
	.card-title {
		overflow-wrap: anywhere;
		font-size: 13px;
		font-weight: 600;
		color: #18181b;
	}

	/* Timeline: one track per card on a six-week grid, with a hairline per week. */
	.timeline {
		padding: 16px;
	}
	.weeks,
	.track {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
	}
	.weeks {
		margin-bottom: 8px;
		font-variant-numeric: tabular-nums;
	}
	.week {
		padding-inline-start: 4px;
		white-space: nowrap;
		overflow: hidden;
	}
	.track {
		padding: 4px 0;
		background-image: linear-gradient(to right, rgb(0 0 0 / 0.06) 1px, transparent 1px);
		background-size: calc(100% / 6) 100%;
	}
	.span {
		overflow: hidden;
		padding: 8px;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 6px;
		background: #ffffff;
		font-weight: 500;
		color: #18181b;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	/* In a narrow frame the name sits above a slim bar, so no name is cut short. */
	.track-name {
		display: none;
	}
	@container (max-width: 33.999rem) {
		.track {
			row-gap: 4px;
			padding: 8px 0;
		}
		.track-name {
			display: block;
			grid-column: 1 / -1;
			font-weight: 500;
			color: #18181b;
		}
		.span {
			height: 8px;
			padding: 0;
			border-color: transparent;
			border-radius: 4px;
			background: #d4d4d8;
			font-size: 0;
		}
		/* Every other week is labelled, so the dates never touch. */
		.week:nth-child(even) {
			visibility: hidden;
		}
	}
	.span.is-current {
		border-color: #18181b;
		background: #18181b;
		color: #fafafa;
	}

	/* Share sheet: an invite row treated as one shape, then who has access. */
	.share {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 16px;
	}
	.invite {
		display: flex;
		gap: 8px;
	}
	.invite-field,
	.invite-button {
		display: flex;
		align-items: center;
		height: 32px;
		padding: 0 12px;
		border-radius: 6px;
		font-size: 13px;
	}
	.invite-field {
		flex: 1;
		min-width: 0;
		border: 1px solid #d4d4d8;
		background: #ffffff;
	}
	.invite-button {
		background: #18181b;
		font-weight: 500;
		color: #fafafa;
	}
	.people {
		margin: 0;
		padding: 0 12px;
		list-style: none;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 6px;
		background: #ffffff;
	}
	.person {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 4px 12px;
		padding: 12px 0;
	}
	.person + .person {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.person-name {
		overflow-wrap: anywhere;
		font-size: 13px;
		font-weight: 600;
		color: #18181b;
	}
	.person .meta {
		grid-column: 1;
	}
	.access {
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: center;
		font-weight: 500;
		color: #52525b;
	}
	/* In a narrow frame each person takes the full width, with kind and access on one line below. */
	@container (max-width: 33.999rem) {
		.person {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.person-name {
			grid-column: 1 / -1;
		}
		.person .meta {
			grid-column: 1;
			grid-row: 2;
		}
		.access {
			grid-column: 2;
			grid-row: 2;
		}
	}
	.note {
		margin: 0;
	}
</style>
