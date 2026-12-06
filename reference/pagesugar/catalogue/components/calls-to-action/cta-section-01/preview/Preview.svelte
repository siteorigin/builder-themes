<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'rtl' ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);
	/*
	 * Media is a snippet, which JSON fixtures cannot carry, so the preview supplies a drawn
	 * Halcyon timeline for the two media fixtures. It is decoration beside the section's own
	 * copy, so it is hidden from assistive technology.
	 */
	const withMedia = $derived(['with-media', 'centered-media'].includes(fixture.id));

	const weeks = ['6 Oct', '13 Oct', '20 Oct', '27 Oct', '3 Nov', '10 Nov'];
	const bars: { name: string; start: number; span: number; current?: boolean }[] = [
		{ name: 'Faster search', start: 1, span: 2 },
		{ name: 'Timeline filters', start: 2, span: 2, current: true },
		{ name: 'Guest seats', start: 3, span: 2 },
		{ name: 'Audit log export', start: 4, span: 2 },
		{ name: 'Calendar sync', start: 5, span: 2 }
	];
</script>

{#snippet timeline()}
	<div class="window" aria-hidden="true">
		<div class="bar">
			<span class="bar-name">Q4 roadmap</span>
			<span class="bar-views">
				<span class="bar-view">Board</span>
				<span class="bar-view is-current">Timeline</span>
			</span>
		</div>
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

<div {dir} {lang}>
	{#if withMedia}
		<Subject {...fixture.props} media={timeline} />
	{:else}
		<Subject {...fixture.props} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. */
	/* A dark product window, one step above the band, so the drawing supports the offer rather
	   than out-shining the one bright action. */
	.window {
		container-type: inline-size;
		background: #141416;
		font-size: 12px;
		line-height: 1.35;
		color: #a1a1aa;
		text-align: start;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px 16px;
		border-bottom: 1px solid rgb(255 255 255 / 0.08);
		background: #18181b;
	}
	.bar-name {
		font-size: 13px;
		font-weight: 600;
		color: #fafafa;
	}
	.bar-views {
		display: flex;
		gap: 12px;
		font-weight: 500;
	}
	.bar-view.is-current {
		color: #fafafa;
	}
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
		overflow: hidden;
		white-space: nowrap;
	}
	.track {
		padding: 4px 0;
		background-image: linear-gradient(to right, rgb(255 255 255 / 0.06) 1px, transparent 1px);
		background-size: calc(100% / 6) 100%;
	}
	.span {
		overflow: hidden;
		padding: 8px;
		border: 1px solid rgb(255 255 255 / 0.08);
		border-radius: 6px;
		background: #27272a;
		font-weight: 500;
		color: #e4e4e7;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.span.is-current {
		border-color: rgb(255 255 255 / 0.24);
		background: #3f3f46;
		color: #fafafa;
	}
	/* In a narrow frame the name sits above a slim bar, so no name is cut short. */
	.track-name {
		display: none;
	}
	@container (max-width: 29.999rem) {
		.track {
			row-gap: 4px;
			padding: 8px 0;
		}
		.track-name {
			display: block;
			grid-column: 1 / -1;
			font-weight: 500;
			color: #e4e4e7;
		}
		.span {
			height: 8px;
			padding: 0;
			border-color: transparent;
			border-radius: 4px;
			background: #3f3f46;
			font-size: 0;
		}
		.span.is-current {
			background: #a1a1aa;
		}
		/* Every other week is labelled; the labelled ones may run into their hidden neighbour. */
		.week {
			overflow: visible;
		}
		.week:nth-child(even) {
			visibility: hidden;
		}
	}
</style>
