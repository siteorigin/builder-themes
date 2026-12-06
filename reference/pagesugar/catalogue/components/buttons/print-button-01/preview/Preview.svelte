<script lang="ts">
	import { onMount, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: PrintButton, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	const days = [
		{ title: 'Saturday 14 November', summary: 'Arrive 11:40 on TP1351, check in at Casa do Largo' },
		{ title: 'Sunday 15 November', summary: 'Tram 28 to Graça, lunch booked at 13:00' },
		{ title: 'Monday 16 November', summary: 'Ferry to Cacilhas 09:15, back by 16:00' },
		{ title: 'Tuesday 17 November', summary: 'Sintra day trip, train from Rossio 08:41' }
	];
	let open = $state([true, false, false, false]);
	let saved: boolean[] = [];
	let log = $state('');
	let stage = $state<HTMLElement>();

	/*
	 * The preview never opens a real dialog: window.print is replaced while the scene is mounted.
	 * The stand-in reports what the page looked like when it ran, then fires afterprint a moment
	 * later, as a browser does when its dialog closes.
	 */
	onMount(() => {
		const original = window.print;
		let timer: ReturnType<typeof setTimeout> | undefined;
		window.print = () => {
			const shown = open.filter(Boolean).length;
			log =
				fixture.id === 'with-before-print'
					? `window.print() ran with ${shown} of ${days.length} days open. Restoring in a moment.`
					: 'window.print() ran. The real dialog is mocked here.';
			clearTimeout(timer);
			timer = setTimeout(() => {
				window.dispatchEvent(new Event('afterprint'));
				if (fixture.id === 'with-before-print') log = 'afterprint fired. Days restored.';
			}, 1600);
		};
		/* The preparing fixture starts mid-click, with a beforePrint that never settles. */
		if (fixture.id === 'preparing') {
			stage?.querySelector<HTMLButtonElement>('button')?.click();
		}
		return () => {
			clearTimeout(timer);
			window.print = original;
		};
	});

	function expandAll() {
		saved = [...open];
		open = open.map(() => true);
	}
	function restore() {
		open = saved.length ? saved : open;
	}
	const never = () => new Promise<void>(() => {});
</script>

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || rtl}
		<article class="sheet" aria-labelledby="{uid}-title">
			<header class="head">
				<div class="intro">
					<p class="eyebrow">{rtl ? 'خبز وكعك سريع' : 'Loaves and quick breads'}</p>
					<h2 class="title" id="{uid}-title">
						{rtl ? 'خبز الموز بالزبدة البنية' : 'Brown butter banana bread'}
					</h2>
					<p class="text">
						{rtl
							? 'رغيف واحد بوزن ٩٠٠ غرام. تُحمَّص الزبدة أولًا فيصير طعمها أقرب إلى التوفي.'
							: 'One 900 g loaf. The butter is browned first, so the crumb tastes of toffee rather than oil.'}
					</p>
				</div>
				<PrintButton {...p} />
			</header>
			<dl class="facts">
				<div>
					<dt>{rtl ? 'الحصص' : 'Serves'}</dt>
					<dd>{rtl ? '١٠' : '10'}</dd>
				</div>
				<div>
					<dt>{rtl ? 'التحضير' : 'Prep'}</dt>
					<dd>{rtl ? '٢٠ دقيقة' : '20 min'}</dd>
				</div>
				<div>
					<dt>{rtl ? 'الخَبز' : 'Bake'}</dt>
					<dd>{rtl ? '٥٥ دقيقة' : '55 min'}</dd>
				</div>
				<div>
					<dt>{rtl ? 'يُحفظ' : 'Keeps'}</dt>
					<dd>{rtl ? '٤ أيام' : '4 days'}</dd>
				</div>
			</dl>
		</article>
	{:else if fixture.id === 'icon-only'}
		<section class="sheet" aria-labelledby="{uid}-invoice">
			<div class="toolbar">
				<div>
					<h2 class="row-title" id="{uid}-invoice">Invoice HAL-2026-0142</h2>
					<p class="meta">Halcyon Team · 8 seats · issued 1 October 2026</p>
				</div>
				<PrintButton {...p} />
			</div>
			<div class="lines">
				<p class="line"><span>Team plan, 8 seats × $12</span><span class="num">$96.00</span></p>
				<p class="line line--total"><span>Total paid</span><span class="num">$96.00</span></p>
			</div>
		</section>
	{:else if fixture.id === 'with-before-print' || fixture.id === 'preparing'}
		<section class="sheet" aria-labelledby="{uid}-trip">
			<header class="head">
				<div class="intro">
					<p class="eyebrow">Itinerary</p>
					<h2 class="title" id="{uid}-trip">Four days in Lisbon</h2>
				</div>
				{#if fixture.id === 'preparing'}
					<PrintButton {...p} beforePrint={never} />
				{:else}
					<PrintButton {...p} beforePrint={expandAll} afterPrint={restore} />
				{/if}
			</header>
			<div class="days">
				{#each days as day, i (day.title)}
					<details class="day" bind:open={open[i]}>
						<summary class="day__summary">{day.title}</summary>
						<p class="day__body">{day.summary}</p>
					</details>
				{/each}
			</div>
			<p class="demo">
				<span class="demo__tag">Demonstration</span>
				<span role="status">{log || 'The print dialog is mocked in this preview.'}</span>
			</p>
		</section>
	{:else if fixture.id === 'link'}
		<footer class="policy">
			<p class="row-title">Northgate Pool cancellation policy</p>
			<p class="text">
				Cancel a swimming lesson block up to 48 hours before the first session for a full refund.
			</p>
			<div class="policy__foot">
				<p class="meta">Updated 3 October 2026</p>
				<PrintButton {...p} />
			</div>
		</footer>
	{:else if fixture.id === 'ghost'}
		<section class="sheet" aria-labelledby="{uid}-billing">
			<div class="toolbar">
				<div>
					<h2 class="row-title" id="{uid}-billing">Billing</h2>
					<p class="meta">Next invoice on 1 November 2026 · $96.00</p>
				</div>
				<div class="actions">
					<PrintButton {...p} />
					<button class="scene-button" type="button">Change plan</button>
				</div>
			</div>
		</section>
	{:else if fixture.id === 'disabled'}
		<div class="plain">
			<p class="row-title">Order 4471 · Rye &amp; Crumb Bakery</p>
			<p class="meta">Payment pending · placed 21 October 2026, 08:12</p>
			<div class="spaced"><PrintButton {...p} /></div>
		</div>
	{:else if fixture.id === 'long-content'}
		<div class="narrow"><PrintButton {...p} /></div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 40rem;
		color: #18181b;
	}
	.sheet {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px 24px;
		padding: 24px;
	}
	.intro {
		flex: 1 1 18rem;
		min-width: 0;
	}
	.eyebrow {
		margin: 0;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.title {
		margin: 8px 0 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.text {
		margin: 8px 0 0;
		max-width: 30em;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.row-title {
		margin: 0;
		font-size: 14px;
		line-height: 1.4;
		font-weight: 600;
	}
	.meta {
		margin: 4px 0 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}
	.facts {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin: 0;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.facts > div {
		padding: 16px 24px;
	}
	.facts > div + div {
		border-inline-start: 1px solid rgb(0 0 0 / 0.08);
	}
	.facts dt {
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.facts dd {
		margin: 4px 0 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding-block: 16px;
		padding-inline: 24px 16px;
	}
	.toolbar > div:first-child {
		flex: 1 1 14rem;
		min-width: 0;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.scene-button {
		min-height: 36px;
		padding: 0 14px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-size: 14px;
		font-weight: 500;
		white-space: nowrap;
	}
	@media (pointer: coarse) {
		.scene-button {
			min-height: 44px;
		}
	}
	.lines {
		padding: 8px 24px 16px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.line {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		margin: 8px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
	}
	.line--total {
		color: #18181b;
		font-weight: 600;
	}
	.num {
		font-variant-numeric: tabular-nums;
	}
	.days {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.day + .day {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.day__summary {
		padding: 14px 24px;
		font-size: 14px;
		line-height: 1.4;
		font-weight: 500;
		cursor: pointer;
	}
	.day__body {
		margin: 0;
		padding: 0 24px 16px;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
	}
	.demo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 0;
		padding: 12px 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0 0 12px 12px;
		background: #fafafa;
		font-size: 12px;
		line-height: 1.35;
		color: #52525b;
	}
	.demo__tag {
		padding: 2px 6px;
		border-radius: 4px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		font-weight: 500;
		color: #18181b;
	}
	.policy {
		max-width: 32rem;
		padding-top: 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.policy__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
		margin-top: 16px;
	}
	.policy__foot .meta {
		margin: 0;
	}
	.spaced {
		margin-top: 16px;
	}
	.narrow {
		width: 220px;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
		text-transform: none;
	}
	@media (max-width: 480px) {
		.facts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.facts > div:nth-child(3) {
			border-inline-start: 0;
			border-top: 1px solid rgb(0 0 0 / 0.08);
		}
		.facts > div:nth-child(4) {
			border-top: 1px solid rgb(0 0 0 / 0.08);
		}
	}
</style>
