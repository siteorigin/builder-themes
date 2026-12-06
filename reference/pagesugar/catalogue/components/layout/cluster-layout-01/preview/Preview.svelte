<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Cluster, fixture }: Props = $props();

	type Initiative = {
		status: string;
		due: string;
		team: string;
		progress: string;
		title: string;
		body: string;
		labelsName: string;
		labels: string[];
		actions: [string, string, string];
		dir?: 'rtl';
	};

	const INITIATIVE: Initiative = {
		status: 'In progress',
		due: 'Due 14 Nov 2026',
		team: 'Platform team',
		progress: '12 of 18 tasks done',
		title: 'Guest access for client reviews',
		body: 'Clients open a read-only timeline, comment on dates and follow changes, without taking a seat on the plan.',
		labelsName: 'Labels',
		labels: [
			'Guest access',
			'Timeline',
			'Permissions',
			'Q4 2026',
			'Client work',
			'Needs design review'
		],
		actions: ['Open timeline', 'Invite a guest', 'Copy link']
	};

	const INITIATIVE_AR: Initiative = {
		status: 'قيد التنفيذ',
		due: 'الاستحقاق ١٤ نوفمبر ٢٠٢٦',
		team: 'فريق المنصة',
		progress: '١٢ من ١٨ مهمة منجزة',
		title: 'وصول الضيوف لمراجعات العملاء',
		body: 'يفتح العملاء مخططًا زمنيًا للقراءة فقط، ويعلّقون على المواعيد ويتابعون التغييرات، دون مقعد في الخطة.',
		labelsName: 'التصنيفات',
		labels: [
			'وصول الضيوف',
			'المخطط الزمني',
			'الصلاحيات',
			'الربع الرابع ٢٠٢٦',
			'أعمال العملاء',
			'بحاجة لمراجعة التصميم'
		],
		actions: ['افتح المخطط الزمني', 'ادعُ ضيفًا', 'انسخ الرابط'],
		dir: 'rtl'
	};

	const LOAVES = [
		'Sourdough',
		'Contains wheat',
		'Contains sesame',
		'Vegan',
		'Baked at 7 am and noon',
		'Two-day ferment',
		'Keeps three days'
	];

	const MANY = [
		'Guest access',
		'Timeline',
		'Permissions',
		'Q4 2026',
		'Client work',
		'Billing',
		'Mobile',
		'Onboarding',
		'Search',
		'Notifications',
		'Integrations',
		'Exports',
		'Performance',
		'Accessibility',
		'Design review',
		'Blocked',
		'Needs copy',
		'Security',
		'Calendar sync',
		'Boards',
		'Comments',
		'API',
		'Docs',
		'Support',
		'Q1 2027',
		'Research'
	];

	const ATTACHMENTS = [
		'halcyon-roadmap-export-2026-09-12-final-v4.csv',
		'https://status.halcyon.example/incidents/2026-09-03-timeline-sync-delay',
		'Q4-agenda.pdf',
		'7f3c9a1e5b2d48c6a0e9f1b7d3c5a8e2f4b6d0c9a7e1f3b5d8c2a4e6f0b9d1c3.sha256'
	];

	const LINKS = [
		'Volunteer',
		'Give food',
		'Where your money goes',
		'Annual report 2025',
		'Contact us',
		'Privacy'
	];

	const SESSIONS = [
		{ day: 'Monday', time: '6:00 to 8:00 am', lanes: '6 lanes' },
		{ day: 'Wednesday', time: '12:00 to 1:30 pm', lanes: '4 lanes' },
		{ day: 'Saturday', time: '7:00 to 9:00 am', lanes: '6 lanes' }
	];

	const ASSIGNEES = ['MK', 'JS', 'AL', 'RT', 'PD'];

	const p = $derived(fixture.props);
	const itemTag = $derived(p.as === 'ul' ? 'li' : 'span');
	const uid = $props.id();
</script>

{#snippet tag(label: string)}
	<svelte:element this={itemTag} class="tag">{label}</svelte:element>
{/snippet}

{#snippet initiative(it: Initiative, labels: string[])}
	<article class="card" aria-labelledby="{uid}-title">
		<Cluster gap="lg" align="baseline" class="details">
			<span class="status"><span class="status__dot" aria-hidden="true"></span>{it.status}</span>
			<span class="detail">{it.due}</span>
			<span class="detail">{it.team}</span>
			<span class="detail detail--quiet">{it.progress}</span>
		</Cluster>
		<h2 class="title" id="{uid}-title">{it.title}</h2>
		<p class="body">{it.body}</p>
		{#if labels.length}
			<Cluster {...p} aria-label={it.labelsName} class="labels">
				{#each labels as label (label)}{@render tag(label)}{/each}
			</Cluster>
		{:else}
			<p class="empty">No labels yet. Add one from the initiative’s menu.</p>
		{/if}
		<Cluster gap="md" class="actions">
			<button type="button" class="button button--primary">{it.actions[0]}</button>
			<button type="button" class="button button--secondary">{it.actions[1]}</button>
			<button type="button" class="button button--text">{it.actions[2]}</button>
		</Cluster>
	</article>
{/snippet}

<div
	class="scene"
	dir={fixture.id === 'rtl' ? 'rtl' : undefined}
	lang={fixture.id === 'rtl' ? 'ar' : undefined}
>
	{#if fixture.id === 'default'}
		{@render initiative(INITIATIVE, INITIATIVE.labels)}
	{:else if fixture.id === 'rtl'}
		{@render initiative(INITIATIVE_AR, INITIATIVE_AR.labels)}
	{:else if fixture.id === 'empty'}
		{@render initiative(INITIATIVE, [])}
	{:else if fixture.id === 'single'}
		{@render initiative(INITIATIVE, INITIATIVE.labels.slice(0, 1))}
	{:else if fixture.id === 'tags'}
		<article class="card" aria-labelledby="{uid}-title">
			<p class="eyebrow">Mill Lane Bakery</p>
			<h2 class="title" id="{uid}-title">Country sourdough</h2>
			<p class="body">
				A white and wholemeal loaf, shaped by hand and proved overnight.
				<span class="nowrap">$9.50 for 900 g.</span>
			</p>
			<Cluster {...p} aria-label="About this loaf" class="labels">
				{#each LOAVES as label (label)}{@render tag(label)}{/each}
			</Cluster>
		</article>
	{:else if fixture.id === 'many'}
		<article class="card" aria-labelledby="{uid}-title">
			<h2 class="title" id="{uid}-title">Workspace labels</h2>
			<p class="body">Every label in use across Halcyon’s boards, in the order they were added.</p>
			<Cluster {...p} aria-labelledby="{uid}-title" class="labels">
				{#each MANY as label (label)}{@render tag(label)}{/each}
			</Cluster>
		</article>
	{:else if fixture.id === 'long-content'}
		<article class="card" aria-labelledby="{uid}-title">
			<h2 class="title" id="{uid}-title">Attachments</h2>
			<p class="body">Files and links added to Bug triage this week.</p>
			<Cluster {...p} aria-labelledby="{uid}-title" class="labels">
				{#each ATTACHMENTS as name (name)}
					<li class="tag tag--file">
						<svg class="tag__icon" viewBox="0 0 16 16" aria-hidden="true">
							{#if name.startsWith('https://')}
								<path
									d="M6.75 9.25a2.5 2.5 0 0 0 3.54 0l2-2a2.5 2.5 0 0 0-3.54-3.54l-.5.5 M9.25 6.75a2.5 2.5 0 0 0-3.54 0l-2 2a2.5 2.5 0 0 0 3.54 3.54l.5-.5"
								/>
							{:else}
								<path d="M4.5 1.75h4.75l3 3v9.5h-7.75z M9.25 1.75v3h3" />
							{/if}
						</svg>
						<span class="tag__name">{name}</span>
					</li>
				{/each}
			</Cluster>
		</article>
	{:else if fixture.id === 'buttons'}
		<form class="card" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Harbour Street Dental</p>
			<h2 class="title" id="{uid}-title">Check-up and clean</h2>
			<p class="body">Thursday 15 October 2026 at 9:30 am with Dr Okafor, 45 minutes, $145.</p>
			<Cluster {...p} class="actions actions--stack">
				<button type="button" class="button button--ghost">Back</button>
				<button type="button" class="button button--secondary">Hold this slot for a day</button>
				<button type="submit" class="button button--primary">Confirm booking</button>
			</Cluster>
		</form>
	{:else if fixture.id === 'baseline'}
		<article class="card" aria-labelledby="{uid}-title">
			<p class="eyebrow">Westside Community Pool</p>
			<h2 class="title" id="{uid}-title">Lane swimming</h2>
			<p class="body">Lanes are split into slow, medium and fast. No booking needed.</p>
			<Cluster {...p} class="price-line">
				<span class="price">$6.50</span>
				<span class="detail">per adult swim</span>
				<span class="detail detail--quiet">Concessions $4.00</span>
				<a class="link link--go" href="#{uid}-title"
					>See the timetable&#8288;<svg class="link__arrow" viewBox="0 0 16 16" aria-hidden="true"
						><path d="M6 3.5 10.5 8 6 12.5" /></svg
					></a
				>
			</Cluster>
		</article>
	{:else if fixture.id === 'between'}
		<section class="card" aria-labelledby="{uid}-title">
			<Cluster {...p}>
				<h2 class="title title--row" id="{uid}-title">Lane swimming this week</h2>
				<a class="link link--go" href="#{uid}-title"
					>Full timetable&#8288;<svg class="link__arrow" viewBox="0 0 16 16" aria-hidden="true"
						><path d="M6 3.5 10.5 8 6 12.5" /></svg
					></a
				>
			</Cluster>
			<ul class="sessions" role="list">
				{#each SESSIONS as s (s.day)}
					<li class="session">
						<span class="session__day">{s.day}</span>
						<span class="detail session__time">{s.time}</span>
						<span class="detail detail--quiet session__lanes">{s.lanes}</span>
					</li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'center'}
		<footer class="footer" aria-labelledby="{uid}-title">
			<p class="footer__name" id="{uid}-title">Northside Food Bank</p>
			<Cluster {...p} aria-labelledby="{uid}-title">
				{#each LINKS as link (link)}
					<li><a class="link link--footer" href="#{uid}-title">{link}</a></li>
				{/each}
			</Cluster>
			<p class="footer__small">Open Tuesday and Friday, 10 am to 2 pm, at 42 Mill Road.</p>
		</footer>
	{:else if fixture.id === 'avatars'}
		<article class="card" aria-labelledby="{uid}-title">
			<h2 class="title" id="{uid}-title">Guest access for client reviews</h2>
			<p class="body">Assigned to five people on the Platform team, and three guests.</p>
			<Cluster {...p} aria-label="Assignees" class="labels">
				{#each ASSIGNEES as initials (initials)}
					<li class="avatar">{initials}</li>
				{/each}
				<li class="avatar avatar--more">+3</li>
			</Cluster>
		</article>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	/*
	 * Spacing inside the card, on the 4 / 8 / 12 / 24 / 32 px set: 24 px card padding on phones
	 * and 32 px above, 8 px inside tags, 16 px across a 44 px button (its control padding, §3.8), and a
	 * -6 px block margin that lets footer link targets meet edge to edge.
	 * The cluster gaps under test (4, 8, 12 and 24 px) are the same set. Scene padding is
	 * excluded, as section padding is.
	 */
	.scene {
		box-sizing: border-box;
		width: 100%;
		max-width: 46rem;
		margin: 0 auto;
		padding: 48px 16px 64px;
		color: #18181b;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 80px 24px 96px;
		}
	}
	.card {
		box-sizing: border-box;
		margin: 0;
		padding: 24px;
		border-radius: 16px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04),
			0 12px 40px rgb(0 0 0 / 0.06);
	}
	@media (min-width: 640px) {
		.card {
			padding: 32px;
		}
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
	.title {
		margin: 12px 0 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.eyebrow + .title,
	.card > .title:first-child {
		margin-block-start: 0;
	}
	.title--row {
		margin: 0;
		font-size: 20px;
		line-height: 1.3;
		letter-spacing: -0.015em;
	}
	.body {
		margin: 8px 0 0;
		max-inline-size: 32rem;
		font-size: 16px;
		line-height: 1.5;
		letter-spacing: -0.011em;
		color: #52525b;
		text-wrap: pretty;
	}
	.card :global(.labels),
	.card .empty {
		margin-block-start: 24px;
	}
	.card :global(.actions) {
		margin-block-start: 32px;
	}
	.card :global(.price-line) {
		margin-block-start: 24px;
	}

	/* Details line: text at one size on a shared baseline, the status leading with a mark. */
	.status,
	.detail {
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		font-variant-numeric: tabular-nums;
	}
	/* Baseline, not centre: the text sets the status's baseline so it lines up with its neighbours. */
	.status {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		font-weight: 500;
		color: #18181b;
	}
	.status__dot {
		inline-size: 8px;
		block-size: 8px;
		border-radius: 9999px;
		flex: none;
		align-self: center;
		background: #18181b;
	}
	.detail--quiet {
		color: #71717a;
	}

	/* Tags: a raised fill and a hairline, sized for 13 px text. */
	.tag {
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-block-size: 28px;
		padding: 4px 8px;
		border-radius: 6px;
		background: #f4f4f5;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.04);
		font-size: 13px;
		line-height: 1.35;
		color: #52525b;
	}
	.tag--file {
		align-items: start;
		background: #fff;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
		color: #18181b;
	}
	/* The name is itself a flex item, so it needs its own zero minimum to wrap inside the tag. */
	.tag__name {
		min-inline-size: 0;
	}
	.tag__icon {
		flex: none;
		inline-size: 14px;
		block-size: 1lh;
		fill: none;
		stroke: #71717a;
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.avatar {
		display: grid;
		place-items: center;
		inline-size: 32px;
		block-size: 32px;
		border-radius: 9999px;
		background: #e4e4e7;
		box-shadow: 0 0 0 2px #fff;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		color: #18181b;
	}
	.avatar--more {
		background: #fff;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		color: #52525b;
		font-variant-numeric: tabular-nums;
	}

	/* Buttons: 44 px for touch, one primary, tone changes on hover, a short press. */
	.button {
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-block-size: 44px;
		padding: 8px 16px;
		border: 0;
		border-radius: 8px;
		font: inherit;
		font-size: 15px;
		line-height: 1.5;
		font-weight: 500;
		text-align: center;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			scale 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.button:active {
		scale: 0.98;
	}
	.button:focus-visible,
	.link:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.button--primary {
		background: #18181b;
		color: #fff;
	}
	.button--secondary {
		background: #fff;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		color: #18181b;
	}
	.button--ghost {
		background: transparent;
		color: #52525b;
	}
	/* A text action carries no box, so it keeps the card's start edge when it wraps. */
	.button--text {
		padding-inline: 0;
		background: transparent;
		color: #52525b;
	}
	/* Phones: a long booking decision stacks into full-width rows, in DOM order. */
	@media (max-width: 639.98px) {
		.card :global(.actions--stack > .button) {
			flex-basis: 100%;
		}
	}
	@media (hover: hover) {
		.button--primary:hover {
			background: #3f3f46;
		}
		.button--secondary:hover {
			background: #f4f4f5;
		}
		.button--ghost:hover {
			background: #f4f4f5;
			color: #18181b;
		}
		.button--text:hover {
			color: #18181b;
		}
		.link--go:hover {
			text-decoration-line: underline;
		}
		.link:hover {
			color: #52525b;
		}
		.link--footer:hover {
			color: #18181b;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.button,
		.link {
			transition: none;
		}
		.button:active {
			scale: 1;
		}
	}

	.link {
		padding-block: 12px;
		border-radius: 4px;
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
		color: #18181b;
		text-decoration: none;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.link__arrow {
		display: inline-block;
		inline-size: 14px;
		block-size: 14px;
		margin-inline-start: 4px;
		vertical-align: -2px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.link__arrow:dir(rtl) {
		scale: -1 1;
	}
	/* 44 px targets that meet edge to edge, so wrapped rows sit 24 px apart like the columns. */
	.link--footer {
		display: inline-block;
		margin-block: -6px;
		font-weight: 400;
		color: #52525b;
	}

	.price {
		font-size: 36px;
		line-height: 1.1;
		font-weight: 600;
		letter-spacing: -0.02em;
		font-variant-numeric: tabular-nums;
	}

	/* Rows share the list's columns (subgrid), so days, times and lane counts line up. */
	.sessions {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr) max-content;
		column-gap: 12px;
		margin: 4px 0 0;
		padding: 0;
		list-style: none;
		box-shadow: 0 -1px 0 rgb(0 0 0 / 0.08);
	}
	.session {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: baseline;
		padding-block: 12px;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.08);
	}
	.session__time {
		white-space: nowrap;
	}
	.session__lanes {
		text-align: end;
	}
	.session__day {
		font-size: 14px;
		line-height: 1.5;
		font-weight: 500;
	}

	.nowrap {
		white-space: nowrap;
	}
	.empty {
		margin: 0;
		text-wrap: pretty;
		font-size: 14px;
		line-height: 1.5;
		color: #71717a;
	}

	.footer {
		text-align: center;
	}
	.footer__name {
		margin: 0 0 8px;
		font-size: 16px;
		line-height: 1.5;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.footer__small {
		margin: 24px 0 0;
		text-wrap: pretty;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
	}

	.scene[dir='rtl'] .title,
	.scene[dir='rtl'] .body,
	.scene[dir='rtl'] .price,
	.scene[dir='rtl'] .eyebrow {
		letter-spacing: 0;
	}
</style>
