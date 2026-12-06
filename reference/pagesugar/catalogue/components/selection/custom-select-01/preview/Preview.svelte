<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: CustomSelect, fixture }: Props = $props();

	type FixtureOption = { value: string; label: string; iconName?: string } & Record<
		string,
		unknown
	>;

	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl: boolean = $derived(fixture.id === 'rtl');
	const p: Record<string, unknown> = $derived(fixture.props);
	/* Open fixtures need room below the field for the listbox to hang into. */
	const roomy: boolean = $derived(p.open === true && fixture.id !== 'edge');

	/* Stroke paths for the 16 px option icons, drawn on whole pixels per DESIGN §3.7. */
	const ICONS: Record<string, string> = {
		stack: 'M8 2.75 13.25 5.5 8 8.25 2.75 5.5zM2.75 8 8 10.75 13.25 8M2.75 10.5 8 13.25l5.25-2.75',
		phone:
			'M5.25 1.75h5.5a1 1 0 0 1 1 1v10.5a1 1 0 0 1-1 1h-5.5a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1zM7 12h2',
		chart: 'M2.75 13.25h10.5M4.5 10.5V8M8 10.5V4.75M11.5 10.5V6.5',
		pen: 'M10.25 2.75 13.25 5.75 6 13H3v-3zM8.75 4.25l3 3',
		globe:
			'M8 2.75a5.25 5.25 0 1 0 0 10.5A5.25 5.25 0 0 0 8 2.75zM2.75 8h10.5M8 2.75c1.5 1.5 2.25 3.25 2.25 5.25S9.5 11.75 8 13.25C6.5 11.75 5.75 10 5.75 8S6.5 4.25 8 2.75z',
		truck:
			'M1.75 4.25h7.5v6.5h-7.5zM9.25 6.75h2.5l2.5 2.5v1.5h-5M4.5 12.75a1.25 1.25 0 1 0 0-.01M11.5 12.75a1.25 1.25 0 1 0 0-.01',
		bolt: 'M8.75 1.75 3.75 9h4l-.5 5.25 5-7.25h-4z',
		calendar: 'M2.75 3.75h10.5v9.5H2.75zM2.75 6.75h10.5M5.5 2.25v3M10.5 2.25v3',
		store: 'M2.25 6.25 3.5 2.75h9l1.25 3.5M2.25 6.25h11.5M3.25 6.25v7h9.5v-7M6.5 13.25v-3.5h3v3.5',
		status: 'M8 2.75a5.25 5.25 0 1 0 0 10.5A5.25 5.25 0 0 0 8 2.75zM5.75 8l1.5 1.5 3-3',
		user: 'M8 2.75a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM3.25 13.25c.5-2.25 2.4-3.5 4.75-3.5s4.25 1.25 4.75 3.5',
		list: 'M5.75 4h7.5M5.75 8h7.5M5.75 12h7.5M2.75 4h.01M2.75 8h.01M2.75 12h.01'
	};

	/* Top-level snippets below, one per icon name the fixtures use. */
	const icons: Record<string, Snippet> = {
		stack,
		phone,
		chart,
		pen,
		globe,
		truck,
		bolt,
		calendar,
		store,
		status,
		user,
		list
	};

	const options = $derived(
		((p.options as FixtureOption[] | undefined) ?? []).map(({ iconName, ...option }) => ({
			...option,
			icon: iconName ? icons[iconName] : undefined
		}))
	);

	/* Follows the fixture, and the select writes back to it, so the scene reacts to a choice. */
	let value = $derived(p.value as string | undefined);
	const controlProps: Record<string, unknown> = $derived({ ...p, options });
	const chosen = $derived(options.find((option) => option.value === value)?.label);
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

{#snippet stack()}{@render glyph(ICONS.stack)}{/snippet}
{#snippet phone()}{@render glyph(ICONS.phone)}{/snippet}
{#snippet chart()}{@render glyph(ICONS.chart)}{/snippet}
{#snippet pen()}{@render glyph(ICONS.pen)}{/snippet}
{#snippet globe()}{@render glyph(ICONS.globe)}{/snippet}
{#snippet truck()}{@render glyph(ICONS.truck)}{/snippet}
{#snippet bolt()}{@render glyph(ICONS.bolt)}{/snippet}
{#snippet calendar()}{@render glyph(ICONS.calendar)}{/snippet}
{#snippet store()}{@render glyph(ICONS.store)}{/snippet}
{#snippet status()}{@render glyph(ICONS.status)}{/snippet}
{#snippet user()}{@render glyph(ICONS.user)}{/snippet}
{#snippet list()}{@render glyph(ICONS.list)}{/snippet}

<div
	class={[
		'stage',
		roomy && 'stage--roomy',
		fixture.id === 'edge' && 'stage--edge',
		fixture.id === 'small' && 'stage--wide'
	]}
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	{#if fixture.id === 'small'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="bar">
				<div class="intro">
					<h2 class="title" id="{uid}-title">Q4 roadmap board</h2>
					<p class="meta">18 initiatives · 5 Oct to 27 Dec 2026</p>
				</div>
				<div class="tool"><CustomSelect {...controlProps} bind:value /></div>
			</header>
		</section>
	{:else}
		<form class="card" aria-labelledby="{uid}-title" onsubmit={(event) => event.preventDefault()}>
			<div class="body">
				{#if fixture.id === 'descriptions' || fixture.id === 'disabled-option' || fixture.id === 'error'}
					<p class="eyebrow">Hartley's Bakery · Checkout</p>
					<h2 class="title" id="{uid}-title">How should it reach you?</h2>
					<p class="meta">£17.40&nbsp;· 2 sourdough loaves, 6 cinnamon buns</p>
				{:else if fixture.id === 'groups' || fixture.id === 'disabled'}
					<h2 class="title" id="{uid}-title">Workspace settings</h2>
					<p class="meta">Platform team&nbsp;· created 2 March 2026</p>
				{:else if fixture.id === 'long-list'}
					<h2 class="title" id="{uid}-title">Billing address</h2>
					<p class="meta">Business plan · invoices in NZD</p>
				{:else if rtl}
					<h2 class="title" id="{uid}-title">إتمام الطلب</h2>
					<p class="meta">٣ منتجات · ١٢٠ ريالًا</p>
				{:else}
					<h2 class="title" id="{uid}-title">New roadmap</h2>
					<p class="meta">{chosen ? `Created in ${chosen}` : 'Q1 2027 planning'}</p>
				{/if}
				<div class="field"><CustomSelect {...controlProps} bind:value /></div>
			</div>
		</form>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 28rem;
		color: #18181b;
		font-size: 14px;
		line-height: 1.5;
	}
	/* A toolbar holds its title and the compact control on one row on desktop. */
	.stage--wide {
		max-width: 34rem;
	}
	.stage--roomy {
		padding-bottom: 22rem;
	}
	/* The field sits low on the page; in a short viewport the listbox flips above it. */
	.stage--edge {
		padding-top: 24rem;
	}

	.card {
		display: block;
		margin: 0;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.body {
		padding: 24px;
	}
	.field {
		margin-top: 20px;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 16px 24px;
	}
	.intro {
		min-width: 0;
	}
	.tool {
		width: 11rem;
		margin-inline-start: auto;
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
	.stage[dir='rtl'] .title,
	.stage[dir='rtl'] .eyebrow {
		letter-spacing: 0;
	}
	.meta {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}
</style>
