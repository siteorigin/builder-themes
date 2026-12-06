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
	 * A container is invisible on its own, so this wrapper plays the page around it and draws the
	 * layout guides a designer would switch on: the gutters hatched, the content measure framed by
	 * two hairlines. The guides are a second instance of the same container behind the content, so
	 * they can only line up if the component does.
	 */
	type Size = 'prose' | 'narrow' | 'default' | 'wide' | 'full';

	/* The maximum content width each size allows, as the guide key names it. */
	const WIDTHS: Record<Size, string> = {
		prose: 'max 65ch',
		narrow: 'max 48rem',
		default: 'max 72rem',
		wide: 'max 80rem',
		full: 'no max'
	};

	const LADDER: { size: Size; use: string }[] = [
		{ size: 'prose', use: 'Articles, help pages, policies' },
		{ size: 'narrow', use: 'Forms, sign-in, checkout' },
		{ size: 'default', use: 'Marketing sections' },
		{ size: 'wide', use: 'Headers, footers, dense grids' },
		{ size: 'full', use: 'Boards, tables, dashboards' }
	];

	const size = $derived((fixture.props.size as Size | undefined) ?? 'default');
	const rtl = $derived(fixture.id === 'rtl');
	const scene = $derived(fixture.id);
	const gutter = $derived(scene === 'custom-gutter' ? 'fluid' : 'steps');
</script>

<!--
	The guide key: the size, the content width it caps, and the gutter in force. The stepped gutter
	prints all three values and the stylesheet shows the one for the current breakpoint.
-->
{#snippet key(name: Size, kind: 'steps' | 'fluid' | 'nested')}
	<span class="measure-label">
		<span lang="en">
			<span class="key-name">{name}</span>
			<span>content {WIDTHS[name]}</span>
			<span class="key-gutter">
				<span class="swatch"></span>
				{#if kind === 'nested'}
					gutter 0, nested
				{:else if kind === 'fluid'}
					gutter 24–80 px, fluid
				{:else}
					gutter <span class="step base">16 px</span><span class="step sm">24 px</span><span
						class="step lg">32 px</span
					>
				{/if}
			</span>
		</span>
	</span>
{/snippet}

<div class="stage" data-scene={scene} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if scene === 'sizes'}
		<div class="ladder">
			<Subject>
				<p class="ladder-note">
					Each size caps its content. When the space between the gutters is narrower than its cap,
					the size fills that space, so neighbouring rows can match at a given width, and on a phone
					all five do.
				</p>
			</Subject>
			{#each LADDER as rung (rung.size)}
				<Subject size={rung.size}>
					<div class="rung">
						<span class="rung-name">{rung.size}</span>
						<span class="rung-width">{WIDTHS[rung.size]}</span>
						<span class="rung-use">{rung.use}</span>
					</div>
				</Subject>
			{/each}
		</div>
	{:else}
		<div class="guides" aria-hidden="true">
			<Subject {size}>
				<div class="measure">
					{@render key(size, gutter)}
					{#if scene === 'nested'}
						<Subject size="prose">
							<div class="measure inner">
								{@render key('prose', 'nested')}
							</div>
						</Subject>
					{/if}
				</div>
			</Subject>
		</div>

		<div class="content">
			{#if scene === 'prose' || scene === 'long-content'}
				<Subject {...fixture.props}>
					<p class="eyebrow">Help centre</p>
					{#if scene === 'long-content'}
						<h2 class="title">
							Invite a guest to one board without giving them a seat on the rest of the workspace
						</h2>
						<p class="body">
							Send the board link from Share, or paste this address into your own email:
							https://halcyon.app/invite/board/mobile-launch-2026/guest?role=commenter&expires=2026-12-31
						</p>
					{:else}
						<h2 class="title">Invite a guest to one board</h2>
						<p class="lead">
							Guests see the board you share with them and nothing else in your workspace.
						</p>
					{/if}
					<p class="body">
						Open the board, choose Share, and enter the guest's email address. They can comment on
						cards and follow the timeline, but they cannot create boards or see other teams.
					</p>
					<p class="body">
						Guests do not take a seat. The Team plan includes up to ten guests, and Business has no
						limit. You can remove a guest from Share at any time, and their comments stay.
					</p>
				</Subject>
			{:else if scene === 'narrow'}
				<Subject {...fixture.props}>
					<p class="eyebrow">Harbour Road Pool</p>
					<h2 class="title">Lane swimming this week</h2>
					<p class="lead">Lanes are split by pace. Book a slot at reception or on the day.</p>
					<dl class="rows">
						<div class="row">
							<dt>Mon to Fri</dt>
							<dd>06:30 to 09:00 · three lanes: slow, medium, fast</dd>
						</div>
						<div class="row">
							<dt>Saturday</dt>
							<dd>08:00 to 10:00 · two lanes, then family swim</dd>
						</div>
						<div class="row">
							<dt>Sunday</dt>
							<dd>Closed for the swimming club gala</dd>
						</div>
					</dl>
				</Subject>
			{:else if scene === 'wide'}
				<Subject {...fixture.props}>
					<p class="eyebrow">Plans</p>
					<h2 class="title">Every plan has boards and timelines</h2>
					<dl class="columns">
						<div class="column">
							<dt>Starter</dt>
							<dd class="figure">$0</dd>
							<dd>Free for up to three people</dd>
						</div>
						<div class="column">
							<dt>Team</dt>
							<dd class="figure">$12</dd>
							<dd>Per seat per month, ten guests included</dd>
						</div>
						<div class="column">
							<dt>Business</dt>
							<dd class="figure">$24</dd>
							<dd>Per seat per month, unlimited guests</dd>
						</div>
					</dl>
				</Subject>
			{:else if scene === 'full'}
				<Subject {...fixture.props}>
					<p class="eyebrow">Mobile launch</p>
					<h2 class="title">Roadmap board</h2>
					<div class="columns board">
						<section class="column">
							<h3>Now</h3>
							<p>Offline drafts for cards</p>
							<p>Push reminders for due dates</p>
						</section>
						<section class="column">
							<h3>Next</h3>
							<p>Timeline view on tablets</p>
							<p>Guest comments on mobile</p>
						</section>
						<section class="column">
							<h3>Later</h3>
							<p>Home-screen widgets</p>
						</section>
					</div>
				</Subject>
			{:else if scene === 'nested'}
				<Subject {...fixture.props}>
					<Subject size="prose" as="article">
						<p class="eyebrow">Release notes</p>
						<h2 class="title">Guests can now follow a timeline</h2>
						<p class="lead">
							This article is a prose container inside a default one. It keeps its 65ch measure,
							centred in the page, and adds no second gutter on a phone.
						</p>
						<p class="body">
							Guests on the Team plan can open a shared timeline, comment on a milestone and get a
							digest when dates move. They still do not take a seat, and they see nothing else in
							your workspace.
						</p>
					</Subject>
				</Subject>
			{:else if rtl}
				<Subject {...fixture.props}>
					<p class="eyebrow">ملاحظات الإصدار</p>
					<h2 class="title">يمكن للضيوف الآن متابعة المخطط الزمني</h2>
					<p class="lead">
						يستطيع الضيوف في خطة الفريق فتح مخطط زمني مشترك والتعليق على أي مرحلة، من دون أن يشغلوا
						مقعدًا مدفوعًا.
					</p>
					<dl class="rows">
						<div class="row">
							<dt>٢ أكتوبر ٢٠٢٦</dt>
							<dd>التعليق على المراحل متاح للضيوف في خطة الفريق.</dd>
						</div>
						<div class="row">
							<dt>٢٥ سبتمبر ٢٠٢٦</dt>
							<dd>العناصر المرتبطة في المخطط الزمني تتحرك معًا عند سحب أولها.</dd>
						</div>
						<div class="row">
							<dt>١٨ سبتمبر ٢٠٢٦</dt>
							<dd>تصدير اللوحات يضع كل حقل مخصص في عمود CSV خاص به.</dd>
						</div>
					</dl>
				</Subject>
			{:else}
				<Subject {...fixture.props}>
					<p class="eyebrow">Release notes</p>
					<h2 class="title">Guests can now follow a timeline</h2>
					<p class="lead">
						Share a timeline with a client or contractor and they can comment on milestones without
						taking a seat. Everything else in your workspace stays private.
					</p>
					<dl class="rows">
						<div class="row">
							<dt>2 Oct 2026</dt>
							<dd>Guests on the Team plan can comment on timeline milestones.</dd>
						</div>
						<div class="row">
							<dt>25 Sep 2026</dt>
							<dd>Linked timeline items move together when you drag the first one.</dd>
						</div>
						<div class="row">
							<dt>18 Sep 2026</dt>
							<dd>Board exports put each custom field in its own CSV column.</dd>
						</div>
					</dl>
				</Subject>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.stage {
		--ink: #18181b;
		--muted: #52525b;
		--quiet: #71717a;
		--hairline: rgb(0 0 0 / 0.08);
		/* The frame's hairlines are solid, so two frames sharing an edge do not darken it. */
		--frame: #ebebeb;
		--hatch: repeating-linear-gradient(135deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 7px);

		position: relative;
		color: var(--ink);
		font-size: 1rem;
		line-height: 1.5;
	}

	.stage[data-scene='custom-gutter'] {
		--page-container-gutter: clamp(1.5rem, 6vw, 5rem);
	}

	/* Guides: the gutters hatched, the measure a white column framed by two hairlines. */
	.guides {
		position: absolute;
		inset: 0;
	}

	.guides > :global(.page-container) {
		block-size: 100%;
		background: var(--hatch);
	}

	.measure {
		position: relative;
		display: flow-root;
		block-size: 100%;
		background: #ffffff;
		box-shadow:
			inset 1px 0 0 var(--frame),
			inset -1px 0 0 var(--frame);
	}

	/* The nested article's frame starts below the page's key, so the two never cross. */
	.measure > :global(.page-container) {
		block-size: calc(100% - 3rem);
		margin-block-start: 3rem;
	}

	/* The inner frame sits on the outer measure's white, so it paints only its hairlines. */
	.measure.inner {
		background: none;
	}

	.measure-label,
	.rung-width {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-size: 0.75rem;
		line-height: 1;
		color: var(--quiet);
		font-variant-numeric: tabular-nums;
	}

	/* The key starts on the measure's edge, the same x as the content. */
	.measure-label {
		position: absolute;
		inset-block-start: 1.5rem;
		inset-inline-start: 0;
		inset-inline-end: 0;
	}

	.measure-label > span {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}

	/* The key flows from the page's start edge; each item inside it is Latin, left to right. */
	.measure-label > span > span {
		direction: ltr;
		unicode-bidi: isolate;
	}

	.key-name {
		color: var(--ink);
	}

	.key-gutter {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}

	/* The swatch repeats the gutter hatch at a finer pitch, so a 12 px square shows several strokes. */
	.swatch {
		inline-size: 0.75rem;
		block-size: 0.75rem;
		background: repeating-linear-gradient(135deg, rgb(0 0 0 / 0.14) 0 1px, transparent 1px 4px);
		box-shadow: inset 0 0 0 1px var(--hairline);
	}

	.step:not(.base) {
		display: none;
	}

	@media (min-width: 640px) {
		.step.base {
			display: none;
		}

		.step.sm {
			display: inline;
		}
	}

	@media (min-width: 1024px) {
		.step.sm {
			display: none;
		}

		.step.lg {
			display: inline;
		}
	}

	.inner > .measure-label {
		inset-block-start: 1.5rem;
	}

	/* The fluid key wraps on a phone, so that scene starts lower; the nested one clears two keys
	   with the same air the others leave under one. */
	.stage[data-scene='custom-gutter'] .content {
		padding-block-start: 6rem;
	}

	.stage[data-scene='nested'] .content {
		padding-block-start: 8.5rem;
	}

	.content {
		position: relative;
		padding-block: 4rem;
	}

	@media (min-width: 640px) {
		.content {
			padding-block: 6rem;
		}
	}

	/* The page content the container holds. */
	.eyebrow {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.title {
		margin: 0.5rem 0 0;
		max-inline-size: 24ch;
		font-size: 1.875rem;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	@media (min-width: 640px) {
		.title {
			font-size: 2.25rem;
			line-height: 1.15;
		}
	}

	.lead {
		margin: 1rem 0 0;
		max-inline-size: 34rem;
		font-size: 1.125rem;
		line-height: 1.5;
		letter-spacing: -0.01em;
		color: var(--muted);
		text-wrap: pretty;
	}

	/* Body copy keeps its own reading measure inside the prose container, as the lead does. */
	.body {
		margin: 1rem 0 0;
		max-inline-size: 32rem;
		color: var(--muted);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}

	.rows {
		margin: 3rem 0 0;
		border-block-start: 1px solid var(--hairline);
	}

	.row {
		display: grid;
		gap: 0.5rem 1.5rem;
		padding-block: 1rem;
		border-block-end: 1px solid var(--hairline);
	}

	@media (min-width: 640px) {
		.row {
			grid-template-columns: 8rem minmax(0, 1fr);
		}
	}

	.row dt {
		font-size: 0.875rem;
		line-height: 1.5rem;
		color: var(--quiet);
		font-variant-numeric: tabular-nums;
	}

	.row dd {
		margin: 0;
		text-wrap: pretty;
		font-variant-numeric: tabular-nums;
	}

	.columns {
		display: grid;
		margin: 3rem 0 0;
		border-block-start: 1px solid var(--hairline);
	}

	@media (min-width: 768px) {
		.columns {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 1.5rem;
		}
	}

	.column {
		padding-block: 1.5rem;
		border-block-end: 1px solid var(--hairline);
	}

	@media (min-width: 768px) {
		.column {
			border-block-end: 0;
		}
	}

	.column dt,
	.column h3 {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
	}

	.column dd,
	.column p {
		margin: 0.5rem 0 0;
		color: var(--muted);
		text-wrap: pretty;
	}

	.column .figure {
		margin-block-start: 1rem;
		font-size: 3rem;
		line-height: 1;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}

	/* The ladder: every size stacked, each with its gutters hatched and its measure framed. */
	.ladder {
		display: grid;
		gap: 1rem;
		padding-block: 4rem;
	}

	/* Every rung hatches its gutters; the note above them is plain text. */
	.ladder > :global(.page-container:not(:first-child)) {
		background: var(--hatch);
	}

	.rung {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 1rem;
		padding: 1rem;
		background: #ffffff;
		box-shadow: inset 0 0 0 1px var(--hairline);
	}

	.rung-name {
		font-weight: 600;
	}

	.rung-use {
		flex-basis: 100%;
		font-size: 0.875rem;
		color: var(--muted);
		text-wrap: pretty;
	}

	.ladder-note {
		margin: 0 0 1rem;
		max-inline-size: 28rem;
		font-size: 0.875rem;
		color: var(--muted);
		text-wrap: pretty;
	}

	@media (min-width: 640px) {
		.rung-use {
			flex-basis: auto;
			margin-inline-start: auto;
		}
	}

	/* Arabic is never letter-spaced and has no capitals to track. */
	.stage:dir(rtl) :is(.eyebrow, .title, .lead, .figure) {
		letter-spacing: 0;
	}
</style>
