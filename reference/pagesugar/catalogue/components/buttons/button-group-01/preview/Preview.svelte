<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: ButtonGroup, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	type Initiative = { name: string; dates: string; start: number; span: number };

	const ROADMAP = {
		title: 'Q4 roadmap',
		meta: 'Timeline · 5 Oct to 27 Dec 2026',
		nav: { label: 'Timeline navigation', previous: 'Previous', today: 'Today', next: 'Next' },
		initiatives: [
			{ name: 'Guest access for client reviews', dates: '5 Oct to 14 Nov', start: 0, span: 6 },
			{ name: 'Calendar sync', dates: '19 Oct to 5 Dec', start: 2, span: 7 },
			{ name: 'Board templates', dates: '2 Nov to 19 Dec', start: 4, span: 7 }
		] as Initiative[],
		weeks: ['Oct', 'Nov', 'Dec'],
		actions: ['Copy link', 'Export as CSV', 'Share with guests']
	};

	const ROADMAP_AR = {
		title: 'خارطة الربع الرابع',
		meta: 'المخطط الزمني · ٥ أكتوبر إلى ٢٧ ديسمبر ٢٠٢٦',
		nav: { label: 'التنقل في المخطط الزمني', previous: 'السابق', today: 'اليوم', next: 'التالي' },
		initiatives: [
			{ name: 'وصول الضيوف لمراجعات العملاء', dates: '٥ أكتوبر إلى ١٤ نوفمبر', start: 0, span: 6 },
			{ name: 'مزامنة التقويم', dates: '١٩ أكتوبر إلى ٥ ديسمبر', start: 2, span: 7 },
			{ name: 'قوالب اللوحات', dates: '٢ نوفمبر إلى ١٩ ديسمبر', start: 4, span: 7 }
		] as Initiative[],
		weeks: ['أكتوبر', 'نوفمبر', 'ديسمبر'],
		actions: ['انسخ الرابط', 'صدّر كملف CSV', 'شارك مع الضيوف']
	};

	const roadmap = $derived(rtl ? ROADMAP_AR : ROADMAP);

	const REVIEWS = [
		{ day: 'Mon 5 Oct', time: '10:00', name: 'Guest access: permissions review' },
		{ day: 'Wed 7 Oct', time: '14:30', name: 'Calendar sync: design crit' },
		{ day: 'Fri 9 Oct', time: '11:00', name: 'Q4 roadmap: client walkthrough' }
	];
</script>

{#snippet chevron(dir: 'back' | 'forward')}
	<svg class="icon icon--directional" viewBox="0 0 16 16" fill="none" aria-hidden="true"
		><path
			d={dir === 'back' ? 'M9.75 4.5 6.25 8l3.5 3.5' : 'M6.25 4.5 9.75 8l-3.5 3.5'}
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

{#snippet nav(n: typeof ROADMAP.nav, props: Record<string, unknown>, onlyToday = false)}
	<ButtonGroup label={n.label} attached align="end" {...props}>
		{#if !onlyToday}
			<button type="button" class="btn btn--secondary btn--icon-start"
				>{@render chevron('back')}{n.previous}</button
			>
		{/if}
		<button type="button" class="btn btn--secondary">{n.today}</button>
		{#if !onlyToday}
			<button type="button" class="btn btn--secondary btn--icon-end"
				>{n.next}{@render chevron('forward')}</button
			>
		{/if}
	</ButtonGroup>
{/snippet}

{#snippet glyph(d: string)}
	<svg class="icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"
		><path
			{d}
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'rtl'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head">
				<div class="card__intro">
					<h2 class="title" id="{uid}-title">{roadmap.title}</h2>
					<p class="meta">{roadmap.meta}</p>
				</div>
				{@render nav(roadmap.nav, {})}
			</header>
			<div class="timeline" aria-hidden="true">
				<div class="timeline__months">
					{#each roadmap.weeks as month (month)}<span>{month}</span>{/each}
				</div>
				{#each roadmap.initiatives as it (it.name)}
					<div class="timeline__row">
						<span class="timeline__bar" style="grid-column: {it.start + 1} / span {it.span}">
							<span class="timeline__name">{it.name}</span>
							<span class="timeline__dates">{it.dates}</span>
						</span>
					</div>
				{/each}
			</div>
			<footer class="card__foot">
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--ghost">{roadmap.actions[0]}</button>
					<button type="button" class="btn btn--secondary">{roadmap.actions[1]}</button>
					<button type="button" class="btn btn--primary">{roadmap.actions[2]}</button>
				</ButtonGroup>
			</footer>
		</section>
	{:else if fixture.id === 'attached' || fixture.id === 'single'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head">
				<div class="card__intro">
					<h2 class="title" id="{uid}-title">Reviews this week</h2>
					<p class="meta">Week 41 · 5 to 9 Oct 2026</p>
				</div>
				{@render nav(ROADMAP.nav, p, fixture.id === 'single')}
			</header>
			<ul class="rows">
				{#each REVIEWS as r (r.name)}
					<li class="row">
						<span class="row__when"><span>{r.day}</span><span class="num">{r.time}</span></span>
						<span class="row__name">{r.name}</span>
					</li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'vertical'}
		<div class="split">
			<aside class="rail" aria-labelledby="{uid}-title">
				<h2 class="title" id="{uid}-title">Q4 roadmap</h2>
				<p class="meta">Board · 18 initiatives · 4 guests</p>
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--secondary btn--start"
						>{@render glyph(
							'M5.75 5.75V3.5a1 1 0 0 1 1-1h5.75a1 1 0 0 1 1 1v5.75a1 1 0 0 1-1 1h-2.25M3.5 5.75h5.75a1 1 0 0 1 1 1v5.75a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V6.75a1 1 0 0 1 1-1Z'
						)}Duplicate board</button
					>
					<button type="button" class="btn btn--secondary btn--start"
						>{@render glyph('M2.75 8h10.5M9.5 4.25 13.25 8 9.5 11.75')}Move to workspace</button
					>
					<button type="button" class="btn btn--secondary btn--start"
						>{@render glyph('M8 2.75v7.5M5 7.5l3 3 3-3M3 13.25h10')}Export as CSV</button
					>
					<button type="button" class="btn btn--secondary btn--start"
						>{@render glyph('M2.75 3.25h10.5v3H2.75zM3.75 6.25v6.5h8.5v-6.5M6.5 9h3')}Archive board</button
					>
				</ButtonGroup>
			</aside>
			<div class="main">
				<p class="eyebrow">Board summary</p>
				<p class="lead">
					Three initiatives run through December. Guest access ships first, on 14 November.
				</p>
				<dl class="facts">
					<div>
						<dt>Owner</dt>
						<dd>Platform team</dd>
					</div>
					<div>
						<dt>Updated</dt>
						<dd class="num">30 Sep 2026</dd>
					</div>
					<div>
						<dt>Visibility</dt>
						<dd>Workspace and 4 guests</dd>
					</div>
				</dl>
			</div>
		</div>
	{:else if fixture.id === 'wrap'}
		<section class="card card--padded" aria-labelledby="{uid}-title">
			<p class="eyebrow">Harbour Street Dental</p>
			<h2 class="title" id="{uid}-title">Hygienist appointment</h2>
			<p class="meta">Thursday 15 October 2026, 9:30 am · 45 minutes · Room 2</p>
			<div class="actions">
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--primary">Add to calendar</button>
					<button type="button" class="btn btn--secondary">Reschedule</button>
					<button type="button" class="btn btn--secondary">Get directions</button>
					<button type="button" class="btn btn--secondary">Call the clinic</button>
					<button type="button" class="btn btn--secondary">Print</button>
					<button type="button" class="btn btn--ghost">Cancel appointment</button>
				</ButtonGroup>
			</div>
		</section>
	{:else if fixture.id === 'between'}
		<section class="card card--padded" aria-labelledby="{uid}-title">
			<p class="eyebrow">Wheel-throwing · Lesson 3 of 8</p>
			<h2 class="title" id="{uid}-title">Centring the clay</h2>
			<p class="text">
				Wet hands, braced elbows and steady pressure. By the end of this lesson the clay should spin
				without a wobble under a light touch.
			</p>
			<div class="actions actions--fill">
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--secondary btn--icon-start"
						>{@render chevron('back')}Previous lesson</button
					>
					<button type="button" class="btn btn--primary btn--icon-end"
						>Next lesson{@render chevron('forward')}</button
					>
				</ButtonGroup>
			</div>
		</section>
	{:else if fixture.id === 'full-width' || fixture.id === 'stacked'}
		<section
			class={['card card--padded', fixture.id === 'stacked' && 'card--narrow']}
			aria-labelledby="{uid}-title"
		>
			<p class="eyebrow">Mill Lane Bakery</p>
			<h2 class="title" id="{uid}-title">Collect on Saturday 10 October</h2>
			<p class="meta">
				Order 2148 · Between 8 and 10&nbsp;am · Two country sourdough, six cardamom buns
				·&nbsp;$37.00
			</p>
			<div class="actions">
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--secondary">Edit</button>
					<button type="button" class="btn btn--secondary">Add note</button>
					<button type="button" class="btn btn--secondary">Cancel</button>
				</ButtonGroup>
			</div>
		</section>
	{:else if fixture.id === 'scroll'}
		<section class="card card--editor" aria-labelledby="{uid}-title">
			<h2 class="title" id="{uid}-title">Client notes</h2>
			<div class="actions actions--tight">
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Bold"
						>{@render glyph(
							'M4.75 3h4a2.5 2.5 0 0 1 0 5h-4zM4.75 8h4.75a2.5 2.5 0 0 1 0 5H4.75z'
						)}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Italic"
						>{@render glyph('M10 3H6.5M9.5 13H6M9 3 7 13')}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Underline"
						>{@render glyph('M4.75 2.75v4.5a3.25 3.25 0 0 0 6.5 0v-4.5M3.75 13.25h8.5')}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Strikethrough"
						>{@render glyph(
							'M2.75 8h10.5M10.75 4.5C10.25 3.5 9.25 3 8 3 6.25 3 5 3.9 5 5.25M5.5 11c.5 1.25 1.5 2 2.75 2 1.75 0 2.75-.9 2.75-2.25'
						)}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Bulleted list"
						>{@render glyph('M6.25 4h7M6.25 8h7M6.25 12h7M2.75 4h.5M2.75 8h.5M2.75 12h.5')}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Numbered list"
						>{@render glyph(
							'M6.25 4h7M6.25 8h7M6.25 12h7M2.75 3.25 3.5 2.75V5.5M2.75 9.5h1.5l-1.5 2h1.5'
						)}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Link"
						>{@render glyph(
							'M6.75 9.25a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.5.5M9.25 6.75a2.5 2.5 0 0 0-3.5 0l-2 2a2.5 2.5 0 0 0 3.5 3.5l.5-.5'
						)}</button
					>
					<button type="button" class="btn btn--secondary btn--square" aria-label="Code"
						>{@render glyph('M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5')}</button
					>
				</ButtonGroup>
			</div>
			<p class="text">
				Prefers a fortnightly walkthrough. Send the timeline link the day before, not the export.
			</p>
		</section>
	{:else if fixture.id === 'long-content'}
		<section class="card card--padded" aria-labelledby="{uid}-title">
			<h2 class="title" id="{uid}-title">Guest invitation pending</h2>
			<p class="meta">Sent 28 Sep 2026 to the Q4 roadmap · not yet accepted</p>
			<div class="actions actions--fill">
				<ButtonGroup {...p}>
					<button type="button" class="btn btn--ghost">Remove this guest from the Q4 roadmap</button
					>
					<button type="button" class="btn btn--secondary"
						>Copy the guest link to share it another way</button
					>
					<button type="button" class="btn btn--primary">Send the invitation again</button>
				</ButtonGroup>
			</div>
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 40rem;
		color: #18181b;
		font-size: 14px;
		line-height: 1.5;
	}

	.card {
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.card--padded {
		padding: 24px;
	}
	.card--narrow {
		max-width: 14rem;
		padding: 16px;
	}
	.card--editor {
		max-width: 16rem;
		padding: 16px;
	}

	.card__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		padding: 24px;
	}
	.card__intro {
		min-width: 0;
	}
	.card__foot {
		display: flex;
		padding: 16px 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.eyebrow {
		margin: 0 0 8px;
		font-size: 11px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-wrap: balance;
		color: #71717a;
	}
	.stage[dir='rtl'] .eyebrow,
	.stage[dir='rtl'] .title {
		letter-spacing: 0;
		text-transform: none;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
		text-wrap: balance;
	}
	.meta {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
		text-wrap: pretty;
	}
	.text {
		margin: 8px 0 0;
		max-width: 32em;
		color: #52525b;
		text-wrap: pretty;
	}
	.lead {
		margin: 0;
		max-width: 30em;
		font-size: 16px;
		line-height: 1.5;
		color: #18181b;
		text-wrap: pretty;
	}
	.num {
		font-variant-numeric: tabular-nums;
	}
	.actions {
		display: flex;
		margin-top: 24px;
	}
	/* On a phone, a pair that no longer fits one line becomes full-width rows. */
	@media (max-width: 30rem) {
		.actions--fill .btn {
			flex: 1 1 auto;
		}
	}
	.actions--tight {
		margin: 16px 0 0;
	}
	.card--editor .text {
		margin-top: 16px;
	}

	/* A quiet stand-in for the roadmap the strip navigates. */
	.timeline {
		padding: 0 24px 24px;
	}
	.timeline__months {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		padding-bottom: 8px;
		font-size: 12px;
		color: #71717a;
		border-bottom: 1px solid rgb(0 0 0 / 0.06);
	}
	.timeline__row {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		padding-top: 8px;
	}
	.timeline__bar {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 8px 12px;
		border-radius: 6px;
		background: #f4f4f5;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
	}
	.timeline__name {
		overflow: hidden;
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.timeline__dates {
		font-size: 12px;
		color: #52525b;
		white-space: nowrap;
	}

	.rows {
		margin: 0;
		padding: 0 24px 8px;
		list-style: none;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		padding: 12px 0;
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.row__when {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 8px;
		min-width: 8.5rem;
		color: #71717a;
	}
	.row__name {
		font-weight: 500;
	}

	.split {
		display: grid;
		grid-template-columns: 15rem 1fr;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.rail {
		display: flex;
		flex-direction: column;
		padding: 24px;
		border-inline-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.rail .meta {
		margin-bottom: 24px;
	}
	.main {
		padding: 24px;
	}
	.facts {
		display: grid;
		gap: 8px;
		margin: 24px 0 0;
	}
	.facts div {
		display: flex;
		gap: 16px;
	}
	.facts dt {
		min-width: 6rem;
		color: #71717a;
	}
	.facts dd {
		margin: 0;
	}
	@media (max-width: 40rem) {
		.split {
			grid-template-columns: 1fr;
		}
		.rail {
			border-inline-end: 0;
			border-bottom: 1px solid rgb(0 0 0 / 0.08);
		}
	}

	/* Plain buttons standing in for the consumer's own: the group styles none of this. */
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 36px;
		padding: 8px 16px;
		border: 0;
		border-radius: 8px;
		font: inherit;
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
		text-align: start;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1),
			scale 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.btn:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.btn:active {
		scale: 0.98;
	}
	.btn--primary {
		background: #18181b;
		color: #fff;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.12),
			0 1px 2px rgb(0 0 0 / 0.08);
	}
	.btn--secondary {
		background: #fff;
		color: #18181b;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
	}
	.btn--ghost {
		background: transparent;
		color: #18181b;
	}
	@media (hover: hover) {
		.btn--primary:hover {
			background: #2f2f33;
		}
		.btn--secondary:hover {
			background: #f4f4f5;
		}
		.btn--ghost:hover {
			background: rgb(24 24 27 / 0.06);
		}
	}
	.btn--icon-start {
		padding-inline-start: 12px;
	}
	.btn--icon-end {
		padding-inline-end: 12px;
	}
	.btn--start {
		justify-content: flex-start;
	}
	.btn--square {
		padding: 8px;
	}
	.icon {
		flex-shrink: 0;
		width: 16px;
		height: 16px;
		color: #52525b;
	}
	.btn--primary .icon {
		color: currentColor;
	}
	:global(:dir(rtl)) .icon--directional {
		scale: -1 1;
	}
	@media (pointer: coarse) {
		.btn {
			min-height: 44px;
		}
		.btn--square {
			min-width: 44px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.btn {
			transition:
				background-color 150ms cubic-bezier(0.2, 0, 0, 1),
				box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.btn:active {
			scale: none;
		}
	}
</style>
