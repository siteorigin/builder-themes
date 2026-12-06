<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/**
	 * Sticky positioning only shows while a page scrolls, and the preview frame grows to fit its
	 * content, so each scene is a page inside its own scroller: a framed window with a header,
	 * scrolled on load so the region is in view. Where the region sticks, the window is scrolled
	 * part way so it is caught stuck; below enableAt, where it sits in the flow, the window is
	 * scrolled to it. The frame sets --sticky-region-viewport to its own height and
	 * --sticky-region-header-height to its header's.
	 */
	const scene = $derived(
		(
			{
				toc: 'help',
				'offset-none': 'help',
				rtl: 'help',
				'bottom-bar': 'bakery',
				'tall-content': 'course',
				'long-content': 'checkout'
			} as Record<string, string>
		)[fixture.id] ?? 'checkout'
	);
	const rtl = $derived(fixture.id === 'rtl');
	const long = $derived(fixture.id === 'long-content');
	const splitAt = $derived(fixture.props.enableAt === 'md' ? 'md' : 'lg');
	/* Scroll position, in px, that catches each region stuck. */
	const stuckAt = $derived(
		({ checkout: 152, help: 520, course: 300, bakery: 0 } as Record<string, number>)[scene] ?? 0
	);
	const hasHeader = $derived(scene !== 'help');

	let viewport: HTMLDivElement | undefined = $state();

	$effect(() => {
		if (!viewport) return;
		const region = viewport.querySelector<HTMLElement>('[data-sticky-region]');
		const stuck = region && getComputedStyle(region).position === 'sticky';
		// The checkout keeps its phone order bar in view whatever the scroll, so it never jumps.
		viewport.scrollTop =
			stuck || scene === 'checkout' || !region ? stuckAt : Math.max(0, region.offsetTop - 72);
		if (scene === 'help') track();
	});

	/* Seats and the bakery basket are live, so the totals in the regions follow the controls. */
	const SEAT_PRICE = 12;
	let seats = $state(8);
	const monthly = $derived(seats * SEAT_PRICE);

	const order = $state([
		{ name: 'Country sourdough', pence: 520, qty: 1 },
		{ name: 'Seeded rye', pence: 480, qty: 2 },
		{ name: 'Cardamom buns, box of four', pence: 900, qty: 1 },
		{ name: 'Fig and walnut loaf', pence: 580, qty: 0 },
		{ name: 'Morning baguette', pence: 260, qty: 0 },
		{ name: 'Cinnamon knots, box of four', pence: 840, qty: 0 }
	]);
	const items = $derived(order.reduce((n, item) => n + item.qty, 0));
	const basket = $derived(order.reduce((n, item) => n + item.qty * item.pence, 0));
	const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

	const sessions = [
		'Wedging and centring',
		'Opening and pulling up',
		'Your first cylinder',
		'Cylinders, taller',
		'Bowls: opening wide',
		'Bowls: a foot ring',
		'Trimming leather-hard pots',
		'Handles: pulling and joining',
		'Mugs from start to finish',
		'Plates and shallow forms',
		'Lids and galleries',
		'Jugs and spouts',
		'Bisque firing, unloading',
		'Glaze theory in one evening',
		'Dipping and pouring',
		'Wax resist and layering',
		'Glaze firing, unloading',
		'Crit night and take-home'
	];

	const help = {
		en: {
			brand: 'Halcyon Help',
			eyebrow: 'Guest access',
			title: 'Share a board with someone outside your workspace',
			lede: 'Guests can follow a board, comment on tasks they are assigned and see the timeline as it changes. They never see other boards, billing or your member list.',
			toc: 'On this page',
			sections: [
				{
					id: 'before',
					title: 'Before you start',
					body: [
						'Guest access is on the Team and Business plans. On Team you can invite up to ten guests across the workspace; they do not count towards your seats.',
						'You need to be an admin of the board you are sharing. Workspace owners can turn guest access off entirely under Settings, then Security.'
					]
				},
				{
					id: 'invite',
					title: 'Invite a guest',
					body: [
						'Open the board, choose Share, and enter the guest’s email address. They get a one-time sign-in link that lasts 24 hours.',
						'If their company uses single sign-on, they can sign in with that instead, and the link becomes optional.'
					]
				},
				{
					id: 'permissions',
					title: 'Choose what they can do',
					body: [
						'A guest is either a viewer or a commenter. Viewers see tasks, dates and attachments. Commenters can also reply on tasks and be assigned to them.',
						'Neither can move dates, create tasks or change the board. If someone needs that, they need a seat.'
					]
				},
				{
					id: 'end-date',
					title: 'Set an end date',
					body: [
						'Every guest invitation has an end date, 90 days out by default. On that day the guest loses access and you get a note in your inbox.',
						'Change the date at any point from the guest list on the board.'
					]
				},
				{
					id: 'remove',
					title: 'Remove a guest',
					body: [
						'From the board’s guest list, choose Remove. They lose access at once, and their comments stay on the tasks with their name.'
					]
				}
			]
		},
		ar: {
			brand: 'مساعدة Halcyon',
			eyebrow: 'وصول الضيوف',
			title: 'شارك لوحة مع شخص من خارج مساحة العمل',
			lede: 'يتابع الضيوف اللوحة ويعلّقون على المهام المسندة إليهم ويرون الجدول الزمني وهو يتغير. ولا يرون أبدًا اللوحات الأخرى أو الفوترة أو قائمة الأعضاء.',
			toc: 'في هذه الصفحة',
			sections: [
				{
					id: 'before',
					title: 'قبل أن تبدأ',
					body: [
						'وصول الضيوف متاح في خطتَي Team وBusiness. في خطة Team يمكنك دعوة ما يصل إلى عشرة ضيوف، ولا يُحتسبون ضمن المقاعد.',
						'يجب أن تكون مشرفًا على اللوحة التي تشاركها. ويستطيع مالكو مساحة العمل إيقاف وصول الضيوف تمامًا من الإعدادات.'
					]
				},
				{
					id: 'invite',
					title: 'ادعُ ضيفًا',
					body: [
						'افتح اللوحة، واختر مشاركة، ثم أدخل البريد الإلكتروني للضيف. يصله رابط دخول لمرة واحدة صالح لمدة ٢٤ ساعة.',
						'إذا كانت شركته تستخدم الدخول الموحّد، فيمكنه الدخول به بدلًا من الرابط.'
					]
				},
				{
					id: 'permissions',
					title: 'اختر ما يمكنه فعله',
					body: [
						'الضيف إما مشاهد أو معلّق. يرى المشاهد المهام والتواريخ والمرفقات، ويستطيع المعلّق أيضًا الرد على المهام وأن تُسند إليه.',
						'لا يستطيع أي منهما نقل التواريخ أو إنشاء المهام أو تغيير اللوحة. من يحتاج ذلك يحتاج مقعدًا.'
					]
				},
				{
					id: 'end-date',
					title: 'حدّد تاريخ انتهاء',
					body: [
						'لكل دعوة ضيف تاريخ انتهاء، بعد ٩٠ يومًا افتراضيًا. في ذلك اليوم يفقد الضيف الوصول وتصلك رسالة.',
						'غيّر التاريخ في أي وقت من قائمة الضيوف في اللوحة.'
					]
				},
				{
					id: 'remove',
					title: 'أزِل ضيفًا',
					body: [
						'من قائمة الضيوف في اللوحة، اختر إزالة. يفقد الوصول فورًا، وتبقى تعليقاته على المهام باسمه.'
					]
				}
			]
		}
	};
	const doc = $derived(rtl ? help.ar : help.en);

	/* The contents marker follows the reading position: the last heading in the top third. */
	let active = $state('before');
	function track() {
		if (!viewport) return;
		const box = viewport.getBoundingClientRect();
		const top = box.top + box.height / 3;
		let current = doc.sections[0].id;
		for (const s of doc.sections) {
			const heading = viewport.querySelector(`#sr-preview-${s.id}`);
			if (heading && heading.getBoundingClientRect().top <= top) current = s.id;
		}
		active = current;
	}

	const captions = $derived<Record<string, string>>(
		rtl
			? {
					help: 'مرّر داخل النافذة: من عرض ١٠٢٤ بكسل يبقى المحتوى بجانب المقال.'
				}
			: {
					checkout:
						'Scroll inside the window. From 1024 px the summary holds 16 px below the header; on a phone the total rides on the bottom edge.',
					help: 'Scroll inside the window. From 1024 px the contents stay beside the article.',
					course: 'From 768 px the outline is capped below the header and scrolls on its own.',
					bakery: 'The order bar stays on the bottom edge of the window until the page runs out.'
				}
	);
</script>

{#snippet stepper(value: number, noun: string, dec: () => void, inc: () => void, min: number)}
	<span class="stepper" role="group" aria-label={noun}>
		<button
			type="button"
			class="step"
			aria-label="One fewer"
			aria-disabled={value <= min ? 'true' : undefined}
			onclick={() => value > min && dec()}>−</button
		>
		<output class="step-value num" aria-live="polite">{value}</output>
		<button type="button" class="step" aria-label="One more" onclick={inc}>+</button>
	</span>
{/snippet}

{#snippet summary()}
	<section class="summary" aria-labelledby="sr-preview-summary">
		<h2 id="sr-preview-summary" class="summary-title">Order summary</h2>
		<dl class="summary-rows">
			<div>
				<dt>Plan</dt>
				<dd>Team, billed monthly</dd>
			</div>
			<div>
				<dt>Seats</dt>
				<dd class="num">{seats} × ${SEAT_PRICE}</dd>
			</div>
			<div>
				<dt>Guest seats</dt>
				<dd>Up to 10, free</dd>
			</div>
			{#if long}
				<div class="summary-stacked">
					<dt>Invoices to</dt>
					<dd class="break">procurement-and-vendor-onboarding@northwind-logistics-group.example</dd>
				</div>
			{/if}
		</dl>
		<p class="total"><span>Per month</span><span class="total-figure num">${monthly}</span></p>
		<p class="note">
			Free for 14 days. Your first charge of ${monthly} is on 15 Oct 2026.{long
				? ' Seats added later are billed from the day you add them, and removing one credits the rest of the month to your next invoice.'
				: ''}
		</p>
		<a class="button" href="#sr-preview-payment">Continue to payment</a>
	</section>
{/snippet}

{#snippet phoneBar()}
	<div class="bar">
		<p class="bar-text">
			<span class="bar-total num">${monthly} per month</span>
			<span class="bar-meta">{seats} seats · 14 days free</span>
		</p>
		<a class="button button--bar" href="#sr-preview-payment">Continue</a>
	</div>
{/snippet}

{#snippet toc()}
	<nav class="toc" aria-label={doc.toc}>
		<p class="toc-title">{doc.toc}</p>
		<ul>
			{#each doc.sections as s (s.id)}
				<li>
					<a
						href="#sr-preview-{s.id}"
						aria-current={s.id === active ? 'location' : undefined}
						class="toc-link"
						onclick={() => (active = s.id)}>{s.title}</a
					>
				</li>
			{/each}
		</ul>
	</nav>
{/snippet}

{#snippet outline()}
	<div class="outline">
		<p class="toc-title">Eighteen Tuesdays</p>
		<ol>
			{#each sessions as s, i (s)}
				<li>
					<span class="outline-num num">{String(i + 1).padStart(2, '0')}</span>
					<span class="outline-name">{s}</span>
				</li>
			{/each}
		</ol>
	</div>
{/snippet}

{#snippet bar()}
	<div class="bar">
		<p class="bar-text">
			<span class="bar-total num">{items} {items === 1 ? 'item' : 'items'} · {pounds(basket)}</span>
			<span class="bar-meta">Collect Saturday, 7&nbsp;am to 1&nbsp;pm</span>
		</p>
		<a class="button button--bar" href="#sr-preview-collect">Review order</a>
	</div>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<div class="frame" class:frame--narrow={scene === 'bakery'}>
		<div
			class="viewport"
			class:viewport--bar={scene === 'bakery' || scene === 'checkout'}
			bind:this={viewport}
			onscroll={scene === 'help' ? track : undefined}
		>
			<header class="site" class:site--static={!hasHeader}>
				{#if hasHeader}
					<span class="wordmark">
						{scene === 'bakery'
							? 'Harbour Street Bakery'
							: scene === 'course'
								? 'Fenwick Arts Centre'
								: 'Halcyon'}
					</span>
					<span class="site-meta">
						{scene === 'bakery'
							? 'Saturday bake'
							: scene === 'course'
								? 'Autumn term'
								: long
									? 'Fieldwork Studio and Northwind Logistics Joint Programme Office'
									: 'Fieldwork Studio'}
					</span>
				{:else}
					<span class="wordmark">{doc.brand}</span>
				{/if}
			</header>

			{#if scene === 'checkout'}
				<main class="page page--{splitAt}">
					<div class="article">
						<p class="eyebrow">Upgrade</p>
						<h1 class="title">
							{long
								? 'Move Fieldwork Studio and Northwind Logistics Joint Programme Office to Team'
								: 'Move Fieldwork Studio to Team'}
						</h1>
						<p class="lede">
							Team adds timelines with dependencies, guest seats and automations. You can switch
							back to Starter whenever you like.
						</p>

						<h2 class="h2">Seats</h2>
						<div class="panel">
							<div class="row">
								<span class="row-label">Members</span>
								{@render stepper(
									seats,
									'Seats',
									() => seats--,
									() => seats++,
									1
								)}
							</div>
						</div>
						<p class="hint">Eight people are in the workspace today. Guests don’t take a seat.</p>

						<h2 class="h2">What changes on Team</h2>
						<ul class="list">
							<li>Timelines with dependencies</li>
							<li>Guest seats for up to ten people</li>
							<li>Automations and Slack summaries</li>
							<li>Everything in Starter stays as it is</li>
						</ul>

						<h2 class="h2">Billing contact</h2>
						<div class="panel">
							<div class="row">
								<span class="row-label">Email</span><span class="value"
									>accounts@fieldwork.example</span
								>
							</div>
							<div class="row">
								<span class="row-label">Address</span><span class="value"
									>14 Quay Street, Bristol</span
								>
							</div>
						</div>

						<h2 class="h2" id="sr-preview-payment">Payment</h2>
						<p class="body">
							Card details are taken on the next step by our payment provider. Halcyon never sees or
							stores your card number.
						</p>
					</div>
					<Subject {...fixture.props} class="sr-preview-card" children={summary} />
					<Subject position="bottom" class="sr-preview-phone-bar" children={phoneBar} />
				</main>
			{:else if scene === 'help'}
				<main class="page page--{splitAt}">
					<article class="article">
						<p class="eyebrow">{doc.eyebrow}</p>
						<h1 class="title">{doc.title}</h1>
						<p class="lede">{doc.lede}</p>
						{#each doc.sections as s (s.id)}
							<h2 class="h2" id="sr-preview-{s.id}">{s.title}</h2>
							{#each s.body as para, i (i)}
								<p class="body">{para}</p>
							{/each}
						{/each}
					</article>
					<Subject {...fixture.props} children={toc} />
				</main>
			{:else if scene === 'course'}
				<main class="page page--{splitAt}">
					<div class="article">
						<p class="eyebrow">Evening course</p>
						<h1 class="title">Throwing and glazing, the full term</h1>
						<p class="lede">
							Eighteen Tuesday evenings at the wheel, from centring your first lump of clay to
							glazing a set of mugs, bowls and a lidded jar. You keep everything you make.
						</p>
						<h2 class="h2">How each evening runs</h2>
						<p class="body">
							Every session opens with a twenty-minute demonstration. Then you work at your own
							wheel while the tutor moves between you. The last half hour is for cleaning down.
						</p>
						<h2 class="h2">What to bring</h2>
						<p class="body">
							Clothes you don’t mind getting muddy, short nails and a towel. Aprons, tools and the
							first 25 kg of clay are provided.
						</p>
						<h2 class="h2">Times and fees</h2>
						<div class="panel">
							<div class="row">
								<span class="row-label">When</span><span class="value">Tuesdays, 6.30 to 9 pm</span>
							</div>
							<div class="row">
								<span class="row-label">Dates</span><span class="value">16 Sep to 13 Jan</span>
							</div>
							<div class="row">
								<span class="row-label">Fee</span><span class="value num"
									>£540, firing included</span
								>
							</div>
							<div class="row">
								<span class="row-label">Places</span><span class="value num">8 wheels</span>
							</div>
						</div>
						<h2 class="h2">Who teaches it</h2>
						<p class="body">
							The studio’s resident potter, who has taught the beginners’ course at Fenwick for six
							years and fires the kilns every Thursday.
						</p>
					</div>
					<Subject {...fixture.props} children={outline} />
				</main>
			{:else}
				<main class="page page--bar">
					<div class="article">
						<p class="eyebrow">Order for Saturday</p>
						<h1 class="title">This week’s bake</h1>
						<p class="lede">
							Order by Thursday at 6 pm. Collect from the counter on Saturday between 7 am and 1 pm.
						</p>
						<ul class="menu">
							{#each order as item (item.name)}
								<li class="menu-row">
									<span class="menu-name">{item.name}</span>
									<span class="menu-price num">{pounds(item.pence)}</span>
									{@render stepper(
										item.qty,
										item.name,
										() => item.qty--,
										() => item.qty++,
										0
									)}
								</li>
							{/each}
						</ul>
						<p class="body">
							Everything is baked from 5 am on the day. Sourdough and rye keep for three days in a
							paper bag; the buns are best by lunchtime.
						</p>
						<h2 class="h2" id="sr-preview-collect">Collection</h2>
						<div class="field">
							<label for="sr-preview-name">Name for the order</label>
							<input id="sr-preview-name" type="text" autocomplete="name" />
						</div>
						<div class="field">
							<label for="sr-preview-phone">Phone, in case we sell out</label>
							<input id="sr-preview-phone" type="tel" autocomplete="tel" />
						</div>
					</div>
					<Subject {...fixture.props} children={bar} />
				</main>
			{/if}
		</div>
	</div>
	<p class="caption">{captions[scene]}</p>
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		box-sizing: border-box;
		max-width: 72rem;
		margin: 0 auto;
		padding: 3rem 1rem;
		color: #18181b;
	}
	@media (min-width: 640px) {
		.stage {
			padding: 4rem 1.5rem;
		}
	}
	@media (min-width: 1024px) {
		.stage {
			padding: 5rem 2rem;
		}
	}

	/* The window: one framed surface, the scene's single elevation. */
	.frame {
		--frame-h: 36rem;
		overflow: hidden;
		border-radius: 1rem;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.08);
	}
	/* A single-column order page gets a window its own width, not a desktop canvas around it. */
	.frame--narrow {
		max-width: 44rem;
		margin-inline: auto;
	}
	/*
	 * The page inside the window. --gutter matches the bottom bar's own inline padding (16, 24 and
	 * 32 px), so the header, the page and the bar share one left edge.
	 */
	.viewport {
		--gutter: 1rem;
		--sticky-region-viewport: var(--frame-h);
		--sticky-region-header-height: 3.5rem;
		position: relative;
		block-size: var(--frame-h);
		overflow-y: auto;
		scroll-padding-top: calc(3.5rem + 1rem);
		scrollbar-width: thin;
		scrollbar-color: rgb(0 0 0 / 0.2) transparent;
	}
	@media (min-width: 640px) {
		.viewport {
			--gutter: 1.5rem;
		}
	}
	@media (min-width: 1024px) {
		.viewport {
			--gutter: 2rem;
		}
	}
	/* Clear of the bar: its content and padding, the safe area it adds, and a gap. */
	.viewport--bar {
		scroll-padding-bottom: calc(6rem + env(safe-area-inset-bottom, 0px));
	}
	/* The checkout's phone bar: the same total on the bottom edge until the summary sits beside. */
	/* Full bleed: the bar spans the window, its own padding lines its content up with the page. */
	.viewport :global(.sr-preview-phone-bar) {
		margin-inline: calc(-1 * var(--gutter));
	}
	/* The capped summary clips on the card's own radius, so its scrolled edge stays rounded. */
	.viewport :global(.sr-preview-card) {
		border-radius: 1rem;
	}
	/* Below 1024 px the phone bar holds the one primary action; the summary keeps the figures. */
	@media (max-width: 1023px) {
		.summary .button {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		.viewport :global(.sr-preview-phone-bar) {
			display: none;
		}
		.viewport--bar:has(:global(.sr-preview-phone-bar)) {
			scroll-padding-bottom: 0;
		}
	}

	.site {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		block-size: 3.5rem;
		padding: 0 var(--gutter);
		background: #fff;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}
	.site--static {
		position: static;
	}
	.wordmark {
		font-size: 0.9375rem;
		font-weight: 600;
		letter-spacing: -0.011em;
		white-space: nowrap;
	}
	.site-meta {
		min-width: 0;
		overflow: hidden;
		font-size: 0.8125rem;
		color: #52525b;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.page {
		display: grid;
		gap: 2.5rem;
		padding: 2rem var(--gutter) 3rem;
	}
	@media (min-width: 768px) {
		.page--md {
			grid-template-columns: minmax(0, 1fr) 16rem;
			gap: 3rem;
		}
	}
	@media (min-width: 1024px) {
		.page--lg,
		.page--md {
			grid-template-columns: minmax(0, 1fr) 18rem;
			gap: 4rem;
			padding-block: 2.5rem 4rem;
		}
	}
	.page--bar {
		display: block;
		padding: 0;
	}
	.page--bar .article {
		max-width: none;
		padding: 2rem var(--gutter) 3rem;
	}
	.page--bar .article > :not(.lede, .body) {
		max-width: 40rem;
	}

	.article {
		min-width: 0;
		max-width: 36rem;
	}
	.eyebrow {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.title {
		margin: 0.5rem 0 0;
		font-size: 1.875rem;
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
		overflow-wrap: break-word;
		color: #09090b;
	}
	.lede {
		margin: 1rem 0 0;
		max-width: 32rem;
		font-size: 1.125rem;
		line-height: 1.55;
		letter-spacing: -0.01em;
		text-wrap: pretty;
		color: #52525b;
	}
	.h2 {
		margin: 2.5rem 0 0;
		font-size: 1.125rem;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: #09090b;
	}
	.body {
		margin: 0.75rem 0 0;
		max-width: 32rem;
		font-size: 1rem;
		line-height: 1.6;
		text-wrap: pretty;
		color: #52525b;
	}
	.hint {
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}
	.list {
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
		color: #52525b;
	}
	.list li {
		padding: 0.5rem 0;
		font-size: 1rem;
		line-height: 1.5;
	}
	.list li + li {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}

	.panel {
		margin-top: 0.75rem;
		border-radius: 0.75rem;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-block-size: 3rem;
		padding: 0.5rem 1rem;
		font-size: 0.9375rem;
		color: #52525b;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.row-label {
		flex: none;
	}
	.value {
		min-width: 0;
		color: #18181b;
		text-align: end;
		overflow-wrap: anywhere;
	}
	.num {
		font-variant-numeric: tabular-nums;
	}

	/* A real stepper: two buttons around a live value, one hairline shape. */
	.stepper {
		display: inline-flex;
		flex: none;
		align-items: center;
		border-radius: 0.5rem;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		color: #18181b;
	}
	.step {
		display: grid;
		place-items: center;
		inline-size: 2.25rem;
		block-size: 2.25rem;
		padding: 0;
		border: 0;
		border-radius: 0.5rem;
		background: none;
		font: inherit;
		font-size: 1rem;
		color: #52525b;
		cursor: pointer;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.step:not([aria-disabled='true']):active {
		background: rgb(0 0 0 / 0.06);
	}
	.step[aria-disabled='true'] {
		cursor: not-allowed;
		color: #d4d4d8;
	}
	@media (hover: hover) {
		.step:not([aria-disabled='true']):hover {
			color: #09090b;
		}
	}
	@media (pointer: coarse), (max-width: 639px) {
		.step {
			inline-size: 2.75rem;
			block-size: 2.75rem;
		}
	}
	.step-value {
		min-inline-size: 1.5rem;
		font-size: 0.9375rem;
		text-align: center;
	}

	/* The order summary: a quiet raised fill on a hairline, the price set large. */
	.summary {
		padding: 1.5rem;
		border-radius: 1rem;
		background: #fafafa;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.summary-title,
	.toc-title {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.summary-rows {
		margin: 1rem 0 0;
	}
	.summary-rows div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.5rem 0;
		font-size: 0.875rem;
		line-height: 1.45;
	}
	.summary-rows dt {
		flex: none;
		color: #52525b;
	}
	.summary-rows dd {
		margin: 0;
		min-width: 0;
		color: #18181b;
		text-align: end;
	}
	/* A long value takes its own line under the label instead of a ragged right-aligned stack. */
	.summary-rows .summary-stacked {
		flex-direction: column;
		gap: 0;
	}
	.summary-stacked dd {
		text-align: start;
	}
	.break {
		overflow-wrap: anywhere;
	}
	.total {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin: 0.75rem 0 0;
		padding-top: 1rem;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 0.875rem;
		color: #52525b;
	}
	.total-figure {
		font-size: 2.25rem;
		line-height: 1;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: #09090b;
	}
	.note {
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.45;
		text-wrap: pretty;
		color: #52525b;
	}
	.button {
		display: flex;
		align-items: center;
		justify-content: center;
		min-block-size: 2.75rem;
		margin-top: 1.5rem;
		padding: 0 1.25rem;
		border-radius: 0.5rem;
		background: #18181b;
		color: #fafafa;
		font-size: 0.9375rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.button:hover {
			background: #3f3f46;
		}
	}
	.button:active {
		transform: scale(0.98);
	}
	.button:focus-visible,
	.toc-link:focus-visible,
	.step:focus-visible,
	.field input:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.button {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.button:active {
			transform: none;
		}
	}

	/* Table of contents: a hairline rail, the current section marked by ink, weight and its rule. */
	.toc ul,
	.outline ol {
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
	}
	.toc ul {
		border-inline-start: 1px solid rgb(0 0 0 / 0.08);
	}
	.toc-link {
		display: block;
		margin-inline-start: -1px;
		padding-block: 0.375rem;
		padding-inline: 1rem 0;
		border-inline-start: 1px solid transparent;
		font-size: 0.875rem;
		line-height: 1.45;
		color: #52525b;
		text-decoration: none;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* Stacked under the article, on phones and tablets, each entry is a full touch target. */
	@media (pointer: coarse), (max-width: 1023px) {
		.toc-link {
			display: flex;
			align-items: center;
			min-block-size: 2.75rem;
			padding-block: 0;
		}
	}
	@media (hover: hover) {
		.toc-link:hover {
			color: #09090b;
		}
	}
	.toc-link[aria-current] {
		border-inline-start-color: #18181b;
		font-weight: 500;
		color: #09090b;
	}
	@media (prefers-reduced-motion: reduce) {
		.toc-link {
			transition: none;
		}
	}

	.outline li {
		display: grid;
		grid-template-columns: 1.75rem minmax(0, 1fr);
		align-items: baseline;
		padding: 0.375rem 0;
		font-size: 0.875rem;
		line-height: 1.45;
	}
	.outline li + li {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.outline-num {
		font-size: 0.75rem;
		color: #71717a;
	}
	.outline-name {
		color: #18181b;
	}

	/* Bakery menu rows and the bars' content. */
	.menu {
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
	}
	.menu-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		align-items: center;
		gap: 1rem;
		min-block-size: 3.5rem;
		font-size: 0.9375rem;
	}
	.menu-row + .menu-row {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.menu-price {
		color: #52525b;
	}
	.field {
		display: grid;
		gap: 0.5rem;
		margin-top: 1.5rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #18181b;
	}
	.field input {
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: 2.75rem;
		padding: 0 0.75rem;
		border: 1px solid #d4d4d8;
		border-radius: 0.5rem;
		background: #fff;
		font: inherit;
		font-weight: 400;
		font-size: 1rem;
		color: #18181b;
	}
	.field input:focus-visible {
		border-color: #18181b;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		max-width: 40rem;
	}
	.bar-text {
		display: grid;
		gap: 0.125rem;
		margin: 0;
		min-width: 0;
	}
	.bar-total {
		font-size: 1rem;
		font-weight: 600;
		color: #09090b;
	}
	.bar-meta {
		font-size: 0.8125rem;
		color: #52525b;
	}
	.button--bar {
		margin-top: 0;
	}

	.caption {
		margin: 1rem auto 0;
		max-width: 40rem;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
		text-align: center;
		text-wrap: balance;
	}

	/* Arabic: no tracking, no caps. */
	.stage:dir(rtl) .eyebrow,
	.stage:dir(rtl) .title,
	.stage:dir(rtl) .lede,
	.stage:dir(rtl) .h2,
	.stage:dir(rtl) .toc-title,
	.stage:dir(rtl) .wordmark {
		letter-spacing: 0;
		text-transform: none;
	}
	.stage:dir(rtl) .eyebrow,
	.stage:dir(rtl) .toc-title {
		font-size: 0.8125rem;
		font-weight: 500;
	}
</style>
