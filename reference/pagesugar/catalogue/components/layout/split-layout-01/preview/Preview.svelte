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
	 * The split paints nothing of its own, so this wrapper plays the page around it: a section
	 * frame and two regions of real content. Each fixture picks a scene; the layout props come
	 * from the fixture unchanged.
	 */
	const scene = $derived(
		(
			{
				reversed: 'bakery',
				'ratio-2-1': 'course',
				'align-stretch': 'clinic',
				'long-content': 'long',
				rtl: 'rtl'
			} as Record<string, string>
		)[fixture.id] ?? 'halcyon'
	);
	const rtl = $derived(scene === 'rtl');

	/** Weeks across the top of the timeline surface, and one row per task. */
	// Week starts as day numbers; the month sits once, in the header cell above the task names.
	const weeks = ['6', '13', '20', '27'];
	const weeksAr = ['٦', '١٣', '٢٠', '٢٧'];
	/*
	 * Half-week columns. The beta spec is the task you dragged, with its old slot left as a dashed
	 * ghost; the three tasks that wait on it followed, which is what "3 tasks moved" counts.
	 */
	const rows: { label: string; start: number; span: number; tone: string; ghost?: number }[] = [
		{ label: 'Beta spec', start: 3, span: 2, tone: 'dragged', ghost: 1 },
		{ label: 'Design review', start: 5, span: 2, tone: 'moved' },
		{ label: 'QA pass', start: 6, span: 2, tone: 'moved' },
		{ label: 'Release notes', start: 7, span: 2, tone: 'moved' },
		{ label: 'Public beta', start: 8, span: 1, tone: 'milestone' }
	];
	const rowsAr = [
		'مواصفات النسخة التجريبية',
		'مراجعة التصميم',
		'اختبار الجودة',
		'ملاحظات الإصدار',
		'الإطلاق العام'
	];
</script>

{#snippet timeline(labels: string[], month: string, heads: string[], title: string, meta: string)}
	<figure class="surface" aria-label={title}>
		<header class="chrome">
			<span class="chrome-title">{title}</span>
			<span class="chrome-meta">{meta}</span>
		</header>
		<div class="board">
			<div class="board-head" aria-hidden="true">
				<span class="week">{month}</span>
				<span class="weeks">
					{#each heads as head (head)}<span class="week">{head}</span>{/each}
				</span>
			</div>
			<ul class="board-rows">
				{#each rows as row, i (row.label)}
					<li class="board-row">
						<span class="task">{labels[i]}</span>
						<span class="track" aria-hidden="true">
							{#if row.ghost}
								<span class="ghost" style="grid-column: {row.ghost} / span {row.span}"></span>
							{/if}
							<span
								class="bar"
								data-tone={row.tone}
								style="grid-column: {row.start} / span {row.span}"
							></span>
						</span>
					</li>
				{/each}
			</ul>
		</div>
	</figure>
{/snippet}

{#snippet halcyonText()}
	<div class="copy">
		<p class="eyebrow">Timelines</p>
		<h2 class="title">Move one date. The rest of the plan keeps up.</h2>
		<p class="lede">
			Halcyon links every task to the work it waits on. Push the beta spec back a week and design
			review, QA and the release notes shift with it, and guests see the new dates as soon as you
			save.
		</p>
		<a class="action" href="#timelines"
			><span class="label">See how timelines work</span><span aria-hidden="true">→</span></a
		>
	</div>
{/snippet}

{#snippet halcyonMedia()}
	{@render timeline(
		rows.map((r) => r.label),
		'October',
		weeks,
		'Q4 launch · Timeline',
		'3 tasks moved'
	)}
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if scene === 'bakery'}
		<Subject {...fixture.props}>
			{#snippet primary()}
				<div class="copy">
					<p class="eyebrow">Harbour Street Bakery</p>
					<h2 class="title">Our sourdough takes two days. Order by Thursday for Saturday.</h2>
					<p class="lede">
						Every loaf is mixed on Thursday afternoon, proved overnight in the cool room and baked
						from 5 am on Saturday. Collect from the counter between 7 am and 1 pm.
					</p>
					<a class="action" href="#order"
						><span class="label">Order for Saturday</span><span aria-hidden="true">→</span></a
					>
				</div>
			{/snippet}
			{#snippet secondary()}
				<div class="field field--warm" role="img" aria-label="A round sourdough loaf, scored">
					<svg viewBox="0 8 200 140" fill="none" aria-hidden="true">
						<ellipse cx="100" cy="78" rx="78" ry="46" stroke="currentColor" stroke-width="1.5" />
						<path
							d="M58 70c16-10 34-14 54-13M70 86c16-10 34-14 54-13M82 102c16-10 34-14 54-13"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
						/>
					</svg>
				</div>
			{/snippet}
		</Subject>
	{:else if scene === 'course'}
		<Subject {...fixture.props}>
			{#snippet primary()}
				<div class="copy copy--wide">
					<p class="eyebrow">Evening course</p>
					<h2 class="title">Wheel-throwing for beginners</h2>
					<p class="lede">
						Six Tuesday evenings at the wheel, from centring your first lump of clay to trimming and
						glazing a set of four cups. You keep everything you make.
					</p>
					<p class="body">
						Each session opens with a ten-minute demonstration, then you work at your own wheel with
						the tutor moving between you. Aprons and tools are provided; wear clothes you don't mind
						getting muddy.
					</p>
				</div>
			{/snippet}
			{#snippet secondary()}
				<aside class="details" aria-label="Course details">
					<dl>
						<div>
							<dt>Dates</dt>
							<dd>Tuesdays, 14 Oct to 18 Nov</dd>
						</div>
						<div>
							<dt>Time</dt>
							<dd class="num">6.30 to 9 pm</dd>
						</div>
						<div>
							<dt>Where</dt>
							<dd>Studio 2, Fenwick Arts Centre</dd>
						</div>
						<div>
							<dt>Fee</dt>
							<dd class="num">£185, clay and firing included</dd>
						</div>
						<div>
							<dt>Places</dt>
							<dd class="num">8 wheels per class</dd>
						</div>
					</dl>
					<a class="button" href="#book">Book a place</a>
				</aside>
			{/snippet}
		</Subject>
	{:else if scene === 'clinic'}
		<Subject {...fixture.props}>
			{#snippet primary()}
				<div class="copy">
					<p class="eyebrow">Northside Dental</p>
					<h2 class="title">Toothache on a Saturday? We keep two chairs free.</h2>
					<p class="lede">
						Call before 10 am and we will see you the same morning. Weekday appointments run from 8
						am to 6 pm, and late clinics stay open until 8 pm on Thursdays.
					</p>
					<a class="action" href="tel:+440000000000"
						><span class="label">Call the practice</span><span aria-hidden="true">→</span></a
					>
				</div>
			{/snippet}
			{#snippet secondary()}
				<div
					class="field field--cool"
					role="img"
					aria-label="Map sketch: the practice two streets from the station"
				>
					<svg
						viewBox="0 0 200 140"
						fill="none"
						aria-hidden="true"
						preserveAspectRatio="xMidYMid slice"
					>
						<path
							d="M0 40h200M0 96h200M58 0v140M142 0v140"
							stroke="currentColor"
							stroke-width="1"
							opacity=".35"
						/>
						<path
							d="M58 96h84v-56"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-dasharray="4 3"
							stroke-dashoffset="2"
							stroke-linejoin="round"
						/>
						<circle cx="58" cy="96" r="5" stroke="currentColor" stroke-width="1.5" />
						<circle cx="142" cy="40" r="7" fill="currentColor" />
					</svg>
				</div>
			{/snippet}
		</Subject>
	{:else if scene === 'long'}
		<Subject {...fixture.props}>
			{#snippet primary()}
				<div class="copy">
					<p class="eyebrow">Guest access</p>
					<h2 class="title">
						Invite contractors, agencies and clients to exactly the boards they need, and nothing
						else in the workspace.
					</h2>
					<p class="lede">
						Guests see the boards you share with them, comment on the tasks they are assigned and
						follow the timeline as it changes. They never see other projects, billing or member
						lists, and they don't count towards your seats.
					</p>
					<p class="body">
						Access ends on the date you choose, or when you remove the guest. Every change a guest
						makes is in the activity log with their name and the time, so a review after the project
						is a single filtered view rather than an afternoon of screenshots.
					</p>
					<p class="body">
						Guests sign in with a one-time link sent to their address, for example
						procurement-and-vendor-onboarding@northwind-logistics-group.example, or with single
						sign-on when their company uses it.
					</p>
				</div>
			{/snippet}
			{#snippet secondary()}
				<figure class="surface" aria-label="Guest access summary">
					<header class="chrome">
						<span class="chrome-title">Guests</span>
						<span class="chrome-meta">2 active</span>
					</header>
					<ul class="people">
						<li><span>Mara, Fieldwork Studio</span><span class="chip">Until 31 Dec</span></li>
						<li><span>Tomas, Northwind</span><span class="chip">Until 14 Nov</span></li>
					</ul>
				</figure>
			{/snippet}
		</Subject>
	{:else if scene === 'rtl'}
		<Subject {...fixture.props}>
			{#snippet primary()}
				<div class="copy">
					<p class="eyebrow">الجداول الزمنية</p>
					<h2 class="title">غيّر موعدًا واحدًا، وتتبعه بقية الخطة.</h2>
					<p class="lede">
						يربط Halcyon كل مهمة بالعمل الذي تنتظره. أجّل مواصفات النسخة التجريبية أسبوعًا، فتتحرك
						معها مراجعة التصميم واختبار الجودة وملاحظات الإصدار، ويرى الضيوف المواعيد الجديدة فور
						الحفظ.
					</p>
					<a class="action" href="#timelines"
						><span class="label">كيف تعمل الجداول الزمنية</span><span aria-hidden="true">→</span></a
					>
				</div>
			{/snippet}
			{#snippet secondary()}
				{@render timeline(
					rowsAr,
					'أكتوبر',
					weeksAr,
					'الجدول الزمني لإطلاق الربع الرابع',
					'٣ مهام نُقلت'
				)}
			{/snippet}
		</Subject>
	{:else}
		<Subject {...fixture.props} primary={halcyonText} secondary={halcyonMedia} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		box-sizing: border-box;
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
		color: #18181b;
	}
	@media (min-width: 640px) {
		.stage {
			padding: 6rem 1.5rem;
		}
	}
	@media (min-width: 1024px) {
		.stage {
			padding: 8rem 2rem;
		}
	}

	.copy {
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
		font-size: clamp(1.875rem, 1.6rem + 1vw, 2.25rem);
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
		color: #09090b;
		overflow-wrap: break-word;
	}
	.lede,
	.body {
		margin: 1rem 0 0;
		max-width: 34rem;
		font-size: 1.125rem;
		line-height: 1.55;
		letter-spacing: -0.01em;
		text-wrap: pretty;
		color: #52525b;
		overflow-wrap: anywhere;
	}
	.body {
		max-width: 28rem;
		font-size: 1rem;
		line-height: 1.6;
	}
	/* A wide track (the course at 2:1) gets a display title that uses it; paragraphs keep their measure. */
	.copy--wide {
		max-width: none;
	}
	@container (min-width: 56rem) {
		.copy--wide .title {
			font-size: 3rem;
			line-height: 1.1;
			letter-spacing: -0.022em;
		}
	}
	.action {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-block-size: 2.75rem;
		margin-top: 1.5rem;
		font-size: 1rem;
		font-weight: 500;
		color: #09090b;
		text-decoration: none;
		border-radius: 0.375rem;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.action:hover .label {
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}
	.action:focus-visible,
	.button:focus-visible {
		outline: 2px solid #09090b;
		outline-offset: 2px;
	}
	.action:dir(rtl) span[aria-hidden] {
		transform: scaleX(-1);
	}
	.stage:dir(rtl) .eyebrow {
		font-size: 0.8125rem;
		font-weight: 500;
	}
	.stage:dir(rtl) .eyebrow,
	.stage:dir(rtl) .title,
	.stage:dir(rtl) .lede,
	.stage:dir(rtl) .body {
		letter-spacing: 0;
		text-transform: none;
	}

	/* The one featured surface: a framed product view with hairline chrome. */
	.surface {
		margin: 0;
		overflow: hidden;
		border-radius: 1rem;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.08);
	}
	.chrome {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		background: #fafafa;
	}
	.chrome-title {
		font-size: 0.8125rem;
		font-weight: 500;
		color: #09090b;
	}
	.chrome-meta {
		font-size: 0.75rem;
		color: #52525b;
		font-variant-numeric: tabular-nums;
	}
	.board {
		padding: 0.75rem 1rem 1rem;
	}
	.board-head,
	.board-row {
		display: grid;
		grid-template-columns: minmax(5.5rem, min(8.5rem, 32%)) minmax(0, 1fr);
		align-items: center;
		gap: 0.75rem;
	}
	.weeks {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
	.board-head {
		padding-bottom: 0.5rem;
		border-bottom: 1px solid rgb(0 0 0 / 0.06);
	}
	.week {
		font-size: 0.75rem;
		line-height: 1.35;
		color: #71717a;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.board-rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.board-row {
		min-block-size: 2.5rem;
	}
	.task {
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #18181b;
		overflow-wrap: anywhere;
	}
	.track {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
		align-items: center;
		block-size: 1.5rem;
		background-image: linear-gradient(to right, rgb(0 0 0 / 0.06) 1px, transparent 1px);
		background-size: 25% 100%;
	}
	.track:dir(rtl) {
		background-image: linear-gradient(to left, rgb(0 0 0 / 0.06) 1px, transparent 1px);
		background-position: right;
	}
	.bar {
		block-size: 1rem;
		border-radius: 0.25rem;
		background: #e4e4e7;
	}
	.bar[data-tone='dragged'] {
		background: #18181b;
	}
	.bar[data-tone='moved'] {
		background: #71717a;
	}
	.ghost {
		grid-row: 1;
		block-size: 1rem;
		border-radius: 0.25rem;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.25);
		background-image: repeating-linear-gradient(
			135deg,
			rgb(0 0 0 / 0.08) 0 1px,
			transparent 1px 4px
		);
	}
	.bar {
		grid-row: 1;
	}
	.bar[data-tone='milestone'] {
		inline-size: 0.75rem;
		block-size: 0.75rem;
		justify-self: center;
		border-radius: 0.125rem;
		background: #18181b;
		transform: rotate(45deg);
	}

	.people {
		margin: 0;
		padding: 0.25rem 1rem;
		list-style: none;
	}
	.people li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		min-block-size: 3rem;
		font-size: 0.875rem;
		color: #18181b;
	}
	.people li + li {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.chip {
		flex: none;
		padding: 0.25rem 0.5rem;
		border-radius: 9999px;
		font-size: 0.75rem;
		color: #52525b;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
		font-variant-numeric: tabular-nums;
	}

	/* Plain colour fields for media-only secondaries: no photography, one monochrome mark. */
	.field {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 3;
		block-size: 100%;
		min-block-size: 12rem;
		border-radius: 1rem;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
	}
	.field svg {
		inline-size: 60%;
		max-inline-size: 16rem;
	}
	.field--warm {
		background: #f4ede3;
		color: #7c5a3a;
	}
	/* Takes its height from the row, so align='stretch' shows: the map fills the text's height. */
	.field--cool {
		position: relative;
		aspect-ratio: auto;
		overflow: hidden;
		background: #eef2f1;
		color: #3f5b56;
	}
	.field--cool svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		max-inline-size: none;
		block-size: 100%;
	}

	.details {
		container-type: inline-size;
		padding: 1.5rem;
		border-radius: 1rem;
		background: #fafafa;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.details dl {
		margin: 0;
	}
	.details dl > div {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		gap: 1rem;
		padding: 0.75rem 0;
		font-size: 0.875rem;
		line-height: 1.45;
	}
	@container (max-width: 14rem) {
		.details dl > div {
			grid-template-columns: 3rem minmax(0, 1fr);
			gap: 0.5rem;
		}
	}
	.details dl > div + div {
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.details dt {
		color: #52525b;
	}
	.details dd {
		margin: 0;
		color: #18181b;
	}
	.num {
		font-variant-numeric: tabular-nums;
	}
	.button {
		display: flex;
		align-items: center;
		justify-content: center;
		min-block-size: 2.75rem;
		margin-top: 1rem;
		border-radius: 0.5rem;
		background: #18181b;
		color: #fafafa;
		font-size: 0.9375rem;
		font-weight: 500;
		text-decoration: none;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.button:hover {
		background: #3f3f46;
	}
	.button:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.button:active {
			transform: none;
		}
	}
</style>
