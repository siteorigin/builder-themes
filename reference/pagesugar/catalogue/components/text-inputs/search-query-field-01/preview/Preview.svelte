<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Search, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	const boards = [
		{ name: 'Q4 roadmap', meta: '14 cards · updated 21 Oct' },
		{ name: 'Mobile app launch', meta: '32 cards · updated 20 Oct' },
		{ name: 'Support rota', meta: '9 cards · updated 19 Oct' },
		{ name: 'Website refresh', meta: '21 cards · updated 3 Oct' },
		{ name: 'Q3 retrospective', meta: '18 cards · updated 30 Sep' },
		{ name: 'Hiring plan', meta: '6 cards · updated 28 Sep' }
	];
	/* The filter runs on the debounced onInput, as a consumer's list would. */
	let filter = $state('');
	const shown = $derived(
		boards.filter((b) => b.name.toLowerCase().includes(filter.trim().toLowerCase()))
	);
</script>

<div
	class={[
		'stage',
		fixture.id === 'default' && 'stage--page',
		fixture.id === 'narrow' && 'stage--narrow'
	]}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	{#if fixture.id === 'default'}
		<div class="page">
			<header class="bar">
				<a class="brand" href="#{uid}-top">Halcyon <span class="brand-sub">Docs</span></a>
				<nav class="nav" aria-label="Docs sections">
					<a href="#{uid}-top" aria-current="page">Guides</a>
					<a href="#{uid}-top">API</a>
					<a href="#{uid}-top">Changelog</a>
				</nav>
				<Search {...p} class="bar-search" />
			</header>
			<div class="intro" id="{uid}-top">
				<p class="crumb">Guides · Boards</p>
				<h1 class="title">Share a board with guests</h1>
				<p class="text">
					Guests can view and comment on one board without a seat. Invite them by email or with a
					link that expires after 30 days.
				</p>
			</div>
		</div>
	{:else if fixture.id === 'with-query'}
		<div class="hero">
			<p class="eyebrow">Halcyon help centre</p>
			<h1 class="title">How can we help?</h1>
			<Search {...p} class="hero-search" />
		</div>
	{:else if fixture.id === 'pill'}
		<div class="hero">
			<p class="eyebrow">Harbour Street Bakery</p>
			<h1 class="title">Today’s menu</h1>
			<p class="text">
				Baked from 5&nbsp;am. Order by 2&nbsp;pm for pickup from 7&nbsp;am tomorrow.
			</p>
			<Search {...p} class="hero-search" />
		</div>
	{:else if fixture.id === 'live-filter'}
		<p class="demo-label">Demonstration — filtering is simulated</p>
		<section class="panel" aria-labelledby="{uid}-boards">
			<div class="panel-head">
				<h2 class="panel-title" id="{uid}-boards">Boards</h2>
				<Search
					{...p}
					class="panel-search"
					onInput={(q: string) => (filter = q)}
					onSearch={(q: string) => (filter = q)}
				/>
			</div>
			<p class="count" role="status">
				{shown.length === boards.length
					? `${boards.length} boards`
					: `${shown.length} of ${boards.length} boards`}
			</p>
			<ul class="rows">
				{#each shown as board (board.name)}
					<li class="row">
						<span class="row-name">{board.name}</span>
						<span class="row-meta">{board.meta}</span>
					</li>
				{:else}
					<li class="row row--empty">No boards match “{filter.trim()}”.</li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'narrow'}
		<div class="hero">
			<p class="eyebrow">Harbourside Community Pool</p>
			<h1 class="title">Timetable</h1>
			<Search {...p} class="hero-search" />
		</div>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each ['sm', 'md', 'lg'] as const as size (size)}
				<Search
					{...p}
					{size}
					labelVisible
					label={size === 'sm' ? 'Small' : size === 'md' ? 'Medium' : 'Large'}
				/>
			{/each}
		</div>
	{:else}
		<Search {...p} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 30rem;
		color: #18181b;
	}
	.stage--page {
		max-width: 60rem;
	}
	.stage--narrow {
		max-width: 20rem;
	}
	.page {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
		overflow: hidden;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 24px;
		padding: 12px 24px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}
	.brand {
		flex: none;
		font-size: 15px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: #18181b;
		text-decoration: none;
	}
	.brand-sub {
		font-weight: 400;
		color: #52525b;
	}
	.nav {
		display: flex;
		gap: 24px;
		font-size: 14px;
	}
	.nav a {
		color: #52525b;
		text-decoration: none;
	}
	.nav a[aria-current='page'] {
		color: #18181b;
		font-weight: 500;
	}
	.nav a:hover {
		color: #18181b;
	}
	.bar :global(.bar-search) {
		flex: 1;
		max-width: 24rem;
		margin-inline-start: auto;
	}
	@media (max-width: 640px) {
		.bar {
			flex-wrap: wrap;
			gap: 12px;
		}
		.nav {
			display: none;
		}
		.bar :global(.bar-search) {
			flex-basis: 100%;
			max-width: none;
		}
	}
	.intro {
		padding: 48px 24px;
		max-width: 36rem;
	}
	.crumb {
		margin: 0 0 8px;
		font-size: 13px;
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
	.intro .text {
		max-inline-size: 30em;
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
	.hero :global(.hero-search) {
		margin-top: 24px;
	}
	.panel {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.panel-head {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 12px 16px;
	}
	.panel-title {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.panel-head :global(.panel-search) {
		flex: 1;
	}
	.count {
		margin: 0;
		padding: 0 16px 8px;
		font-size: 12px;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}
	.rows {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		/* Holds the full six-row height, so filtering never shortens the panel. */
		min-height: 276px;
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 16px;
		padding: 12px 16px;
		font-size: 14px;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.row-name {
		font-weight: 500;
	}
	.row-meta {
		font-size: 13px;
		color: #71717a;
		text-align: end;
	}
	.row--empty {
		color: #52525b;
	}
	.sizes {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.demo-label {
		width: fit-content;
		margin: 0 0 16px;
		border-radius: 9999px;
		background: #fef3c7;
		color: #78350f;
		padding: 4px 12px;
		font-size: 12px;
		font-weight: 500;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl),
	.brand:dir(rtl) {
		letter-spacing: 0;
	}
	.eyebrow:dir(rtl) {
		text-transform: none;
	}
</style>
