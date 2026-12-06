<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Action, fixture }: Props = $props();

	/**
	 * A fixed control needs a viewport, and the preview frame grows to fit its content, so each
	 * scene is a browser window of fixed height. The window is transformed, which makes it the
	 * containing block for the control's position: fixed, and its page scrolls inside it, so the
	 * scroller is passed to the control as scrollContainer.
	 */
	const scene = $derived(
		(
			{
				'back-to-top': 'changelog',
				clinic: 'clinic',
				'long-content': 'pool',
				rtl: 'pricing-ar'
			} as Record<string, string>
		)[fixture.id] ?? 'pricing'
	);
	const rtl = $derived(scene === 'pricing-ar');
	const address = $derived(
		(
			{
				changelog: 'halcyon.app/changelog',
				clinic: 'harboursidedental.co.uk/new-patients',
				pool: 'northgatepool.org/lane-hire'
			} as Record<string, string>
		)[scene] ?? 'halcyon.app/pricing'
	);

	let page: HTMLDivElement | undefined = $state();

	/* The cookie notice is real: dismissing it drops the offset, so the control settles back down. */
	let cookieOpen = $state(true);

	/* Every fixture opens at the top, except the changelog, which opens past its threshold. */
	$effect(() => {
		if (!page) return;
		page.scrollTop = scene === 'changelog' ? 640 : 0;
		cookieOpen = fixture.id === 'offset';
	});

	const plans = [
		{
			name: 'Starter',
			price: 'Free',
			unit: 'for up to three people',
			note: 'Boards and timelines'
		},
		{ name: 'Team', price: '$12', unit: 'per seat per month', note: 'Ten guests, approvals' },
		{ name: 'Business', price: '$24', unit: 'per seat per month', note: 'SSO, audit log, roles' }
	];
	const plansAr = [
		{ name: 'Starter', price: 'مجانًا', unit: 'لثلاثة أشخاص', note: 'اللوحات والجداول الزمنية' },
		{ name: 'Team', price: '$12', unit: 'للمقعد شهريًا', note: 'عشرة ضيوف، والموافقات' },
		{ name: 'Business', price: '$24', unit: 'للمقعد شهريًا', note: 'الدخول الموحّد وسجل التدقيق' }
	];

	const releases = [
		{
			date: '14 October 2026',
			title: 'Zoom the timeline by quarter',
			body: 'The timeline now zooms from weeks to quarters with the same pinch or Ctrl and scroll. Milestones keep their labels at every level, and the zoom you leave a board at is the zoom it opens at next time.'
		},
		{
			date: '30 September 2026',
			title: 'Guests can follow a single task',
			body: 'A guest on a Team or Business board can now follow one task without following the whole board. They get one email when its status or date changes, and nothing else.'
		},
		{
			date: '16 September 2026',
			title: 'Approvals on the Team plan',
			body: 'Ask a named person to approve a task before it can move to Done. Approvals used to be Business only; they now come with every Team seat at no extra cost.'
		},
		{
			date: '2 September 2026',
			title: 'CSV export keeps your custom fields',
			body: 'Exporting a board to CSV now writes a column for each custom field, in the order the board shows them, so a spreadsheet import lands the same way round.'
		},
		{
			date: '19 August 2026',
			title: 'Faster boards with 2,000 tasks',
			body: 'Boards with more than 2,000 tasks open in under a second on a mid-range laptop. We render the visible columns first and fill the rest while you read.'
		},
		{
			date: '5 August 2026',
			title: 'Dates in your own week',
			body: 'Weeks start on the day your workspace chooses. Timelines, due dates and the calendar view all follow it, and so do the weekly digest emails.'
		}
	];
</script>

{#snippet chat()}
	<svg viewBox="0 0 20 20" fill="none"
		><path
			d="M4.75 4.25h10.5a1.5 1.5 0 0 1 1.5 1.5v6.5a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 2.75v-2.75h-.75a1.5 1.5 0 0 1-1.5-1.5v-6.5a1.5 1.5 0 0 1 1.5-1.5Z"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet up()}
	<svg viewBox="0 0 20 20" fill="none"
		><path
			d="M10 15.75V4.75M5.25 9.5 10 4.75l4.75 4.75"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet calendar()}
	<svg viewBox="0 0 20 20" fill="none"
		><rect
			x="3.25"
			y="4.25"
			width="13.5"
			height="12.5"
			rx="2"
			stroke="currentColor"
			stroke-width="1.5"
		/><path
			d="M3.25 8.25h13.5M7 2.75v3M13 2.75v3"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet question()}
	<svg viewBox="0 0 20 20" fill="none"
		><circle cx="10" cy="10" r="6.75" stroke="currentColor" stroke-width="1.5" /><path
			d="M8.1 8.1a2 2 0 1 1 2.65 1.9c-.45.15-.75.55-.75 1v.5"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
		/><circle cx="10" cy="13.75" r=".9" fill="currentColor" /></svg
	>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<div class="window">
		<div class="chrome" aria-hidden="true">
			<span class="dots"><i></i><i></i><i></i></span>
			<span class="address" dir="ltr">{address}</span>
		</div>
		<div class="page" bind:this={page}>
			{#if scene === 'pricing' || scene === 'pricing-ar'}
				<header class="bar">
					<span class="brand">Halcyon</span>
					<span class="nav">
						<span>{rtl ? 'المنتج' : 'Product'}</span>
						<span aria-current="page">{rtl ? 'الأسعار' : 'Pricing'}</span>
						<span>{rtl ? 'سجل التغييرات' : 'Changelog'}</span>
					</span>
				</header>
				<main class="main">
					<p class="eyebrow">{rtl ? 'الأسعار' : 'Pricing'}</p>
					<h1 class="title">
						{rtl ? 'سعر واحد لكل مقعد. والضيوف بلا مقابل.' : 'One price per seat. Guests are free.'}
					</h1>
					<p class="lede">
						{rtl
							? 'تتضمن كل خطة اللوحات والجداول الزمنية ووصول الضيوف. ادفع شهريًا أو وفّر شهرين بالدفع السنوي.'
							: 'Every plan includes boards, timelines and guest access. Pay monthly, or pay yearly and get two months free.'}
					</p>
					<ul class="plans">
						{#each rtl ? plansAr : plans as plan (plan.name)}
							<li class="plan">
								<span class="plan-name">{plan.name}</span>
								<span class="plan-price"
									><strong>{plan.price}</strong> <span>{plan.unit}</span></span
								>
								<span class="plan-note">{plan.note}</span>
							</li>
						{/each}
					</ul>
					<section class="sales" id="sales" aria-labelledby="sales-title">
						<h2 class="subtitle" id="sales-title">
							{rtl ? 'تخطط لأكثر من ٥٠ شخصًا؟' : 'Planning for more than 50 people?'}
						</h2>
						<p class="text">
							{rtl
								? 'تحدث إلى فريق المبيعات عن الفواتير السنوية والدخول الموحّد ومسؤول حساب مخصص.'
								: 'Talk to sales about annual invoicing, single sign-on and a named contact for your rollout.'}
						</p>
						<p class="text">
							{rtl ? 'راسلنا على' : 'Email'}
							<span class="link" dir="ltr">sales@halcyon.app</span>
							{rtl ? 'لترتيب مكالمة مدتها ٣٠ دقيقة.' : 'to arrange a 30-minute call.'}
						</p>
					</section>
				</main>
				{#if cookieOpen}
					<div class="cookie">
						<p>Halcyon sets one cookie to keep you signed in, and no others.</p>
						<button type="button" class="cookie-button" onclick={() => (cookieOpen = false)}
							>OK</button
						>
					</div>
				{/if}
			{:else if scene === 'changelog'}
				<header class="bar">
					<span class="brand">Halcyon</span>
					<span class="nav"
						><span>Product</span><span>Pricing</span><span aria-current="page">Changelog</span
						></span
					>
				</header>
				<main class="main">
					<h1 class="title" id="top">Changelog</h1>
					<p class="lede">What changed in Halcyon, newest first. Shipped every other Wednesday.</p>
					<ol class="releases">
						{#each releases as release (release.title)}
							<li class="release">
								<p class="date">{release.date}</p>
								<h2 class="subtitle">{release.title}</h2>
								<p class="text">{release.body}</p>
							</li>
						{/each}
					</ol>
				</main>
			{:else if scene === 'clinic'}
				<header class="bar">
					<span class="brand">Harbourside Dental</span>
					<span class="nav"
						><span>Treatments</span><span aria-current="page">New patients</span><span>Find us</span
						></span
					>
				</header>
				<main class="main">
					<p class="eyebrow">New patients</p>
					<h1 class="title">A first check-up, usually within two weeks</h1>
					<p class="lede">
						Your first visit takes 45 minutes: a full check-up, a clean and time to ask questions.
						Bring a list of any medicines you take.
					</p>
					<ul class="plans">
						<li class="plan">
							<span class="plan-name">Weekdays</span><span class="plan-price"
								><strong>8:00–18:00</strong></span
							><span class="plan-note">Late clinic Thursdays to 20:00</span>
						</li>
						<li class="plan">
							<span class="plan-name">Saturdays</span><span class="plan-price"
								><strong>9:00–13:00</strong></span
							><span class="plan-note">Check-ups and hygienist only</span>
						</li>
					</ul>
				</main>
			{:else}
				<header class="bar">
					<span class="brand">Northgate Community Pool</span>
					<span class="nav"><span>Swim times</span><span aria-current="page">Lane hire</span></span>
				</header>
				<main class="main">
					<p class="eyebrow">Lane hire</p>
					<h1 class="title">Book a lane for your club or school</h1>
					<p class="lede">
						Six 25 m lanes, hired by the hour on weekday evenings and Sunday mornings. Lifeguard
						cover is included.
					</p>
					<ul class="plans">
						<li class="plan">
							<span class="plan-name">One lane</span><span class="plan-price"
								><strong>£28</strong> <span>per hour</span></span
							><span class="plan-note">Up to eight swimmers</span>
						</li>
						<li class="plan">
							<span class="plan-name">Whole pool</span><span class="plan-price"
								><strong>£150</strong> <span>per hour</span></span
							><span class="plan-note">Galas and school sessions</span>
						</li>
					</ul>
				</main>
			{/if}

			<Action
				{...fixture.props}
				icon={fixture.id === 'start'
					? undefined
					: scene === 'changelog'
						? up
						: scene === 'clinic'
							? calendar
							: scene === 'pool'
								? question
								: chat}
				offset={cookieOpen ? (fixture.props.offset as string | undefined) : undefined}
				scrollContainer={page}
			/>
		</div>
	</div>
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 64rem;
		margin-inline: auto;
		color: #18181b;
	}
	.window {
		position: relative;
		/* Makes the window the containing block for the fixed control. */
		transform: translateZ(0);
		display: flex;
		flex-direction: column;
		height: 38rem;
		overflow: hidden;
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.chrome {
		display: flex;
		align-items: center;
		gap: 16px;
		height: 40px;
		flex-shrink: 0;
		padding-inline: 16px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		background: #fafafa;
	}
	.dots {
		display: flex;
		gap: 6px;
	}
	.dots i {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: #e4e4e7;
	}
	.address {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 12px;
		color: #71717a;
	}
	.page {
		position: relative;
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		height: 56px;
		padding-inline: 24px;
		border-bottom: 1px solid rgb(0 0 0 / 0.06);
		font-size: 14px;
	}
	.brand {
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.nav {
		display: flex;
		gap: 20px;
		color: #52525b;
	}
	.nav [aria-current] {
		color: #18181b;
		font-weight: 500;
	}
	.main {
		max-width: 44rem;
		padding: 56px 24px 96px;
	}
	.eyebrow,
	.date {
		margin: 0 0 8px;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 0;
		font-size: 36px;
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		margin: 16px 0 0;
		max-width: 34rem;
		font-size: 18px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.plans {
		margin: 40px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.plan {
		display: grid;
		grid-template-columns: 8rem 1fr auto;
		align-items: baseline;
		gap: 16px;
		padding-block: 16px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
	}
	.plan-name {
		font-weight: 500;
	}
	.plan-price {
		color: #52525b;
	}
	.plan-price strong {
		font-size: 20px;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: #18181b;
		font-variant-numeric: tabular-nums;
	}
	.plan-note {
		color: #71717a;
	}
	/* Below the fold, so Talk to sales has somewhere to scroll to. */
	.sales {
		margin-top: 128px;
	}
	.link {
		color: #18181b;
		font-weight: 500;
	}
	.sales:focus {
		outline: none;
	}
	.subtitle {
		margin: 0;
		font-size: 20px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
	}
	.text {
		margin: 8px 0 0;
		max-width: 30em;
		font-size: 16px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.releases {
		margin: 48px 0 0;
		padding: 0;
		list-style: none;
	}
	.release + .release {
		margin-top: 40px;
	}
	.cookie {
		position: sticky;
		bottom: 0;
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 16px 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		background: #fff;
		font-size: 14px;
		line-height: 1.4;
		color: #52525b;
	}
	@media (hover: hover) {
		.cookie-button:hover {
			background: #f4f4f5;
		}
	}
	.cookie-button:active {
		background: #e4e4e7;
	}
	.cookie-button:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.cookie p {
		margin: 0;
		flex: 1;
	}
	.cookie-button {
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		cursor: pointer;
		border: 0;
		background: #fff;
		font: inherit;
		display: inline-flex;
		align-items: center;
		height: 36px;
		padding-inline: 16px;
		border-radius: 8px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		color: #18181b;
		font-weight: 500;
	}
	.title:dir(rtl),
	.subtitle:dir(rtl),
	.brand:dir(rtl),
	.plan-price strong:dir(rtl) {
		letter-spacing: 0;
	}
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
		text-transform: none;
	}
	@media (max-width: 640px) {
		.window {
			height: 46rem;
		}
		.bar {
			padding-inline: 16px;
		}
		.nav span:not([aria-current]) {
			display: none;
		}
		.main {
			padding: 40px 16px 96px;
		}
		.title {
			font-size: 30px;
		}
		.plan {
			grid-template-columns: 1fr auto;
		}
		.plan-note {
			grid-column: 1 / -1;
			margin-top: -12px;
		}
		.cookie {
			padding: 12px 16px;
			font-size: 13px;
		}
		.cookie-button {
			height: 44px;
		}
		.sales {
			margin-top: 144px;
		}
	}
</style>
