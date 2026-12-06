<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The band's media and content are snippets, which JSON fixtures cannot carry, so each scene is
	 * built here from real copy. The fixture's props go to the band; the page around it is fixed per
	 * scene, and shows the edge the band's content has to share.
	 */
	const uid = $props.id();
	const rtl = $derived(fixture.id === 'rtl');
	const media = '/preview-media/full-bleed-section-01';
</script>

{#snippet quarter()}
	<img src="{media}/halcyon-quarter.svg" alt="" width="1600" height="1000" class="quarter" />
{/snippet}

{#snippet lido()}
	<img src="{media}/lido-lanes.svg" alt="" width="1600" height="1000" />
{/snippet}

<!-- A clip that never arrives: the band falls back to its surface, as it would for any media. -->
{#snippet missing()}
	<video src="{media}/timelines-missing.mp4" muted playsinline preload="metadata"></video>
{/snippet}

{#snippet intro(eyebrow: string, title: string, id: string, lede: string)}
	<p class="eyebrow">{eyebrow}</p>
	<h2 class="title" {id}>{title}</h2>
	<p class="lede">{lede}</p>
{/snippet}

{#snippet header(links: [string, string][])}
	<header class="bar">
		<div class="bar-inner">
			<span class="wordmark">Halcyon</span>
			<nav aria-label="Product">
				<ul class="bar-links">
					{#each links as [label, href] (href)}
						<li><a {href}>{label}</a></li>
					{/each}
				</ul>
			</nav>
		</div>
	</header>
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default'}
		{@render header([
			['Boards', '#boards'],
			['Timelines', '#timelines'],
			['Pricing', '/pricing']
		])}
		<Subject {...fixture.props} background={quarter} labelledby="{uid}-title">
			{@render intro(
				'Timelines',
				'Move one date and the whole quarter follows',
				`${uid}-title`,
				'Halcyon draws the dependencies between cards, so a slipped launch moves everything that waits on it. Timelines come with Team at $12 per seat per month.'
			)}
			<a class="button" href="/timelines">See how timelines work</a>
		</Subject>
	{:else if fixture.id === 'rtl'}
		{@render header([
			['اللوحات', '#boards'],
			['الجداول الزمنية', '#timelines'],
			['الأسعار', '/pricing']
		])}
		<Subject {...fixture.props} background={quarter} labelledby="{uid}-title">
			{@render intro(
				'الجداول الزمنية',
				'غيّر موعدًا واحدًا فيتبعه الربع كله',
				`${uid}-title`,
				'يرسم Halcyon ما تعتمد عليه كل بطاقة، فإذا تأخر إطلاق تحركت معه كل المهام التي تنتظره. الجداول الزمنية متاحة في خطة Team بسعر 12 دولارًا للمقعد شهريًا.'
			)}
			<a class="button" href="/timelines">تعرّف على الجداول الزمنية</a>
		</Subject>
	{:else if fixture.id === 'colour'}
		<section class="page" aria-labelledby="{uid}-boards">
			<div class="page-inner">
				<p class="eyebrow">Boards</p>
				<h2 class="title" id="{uid}-boards">Cards, owners and dates in one place</h2>
				<p class="lede">Every plan includes unlimited boards and shared docs.</p>
			</div>
		</section>
		<Subject {...fixture.props} labelledby="{uid}-title">
			{@render intro(
				'Plans',
				'Starter is free for up to three people',
				`${uid}-title`,
				'Team is $12 per seat per month and Business is $24. Switch plans whenever you like.'
			)}
			<a class="button" href="/pricing">Compare plans</a>
		</Subject>
		<section class="page" aria-labelledby="{uid}-guests">
			<div class="page-inner">
				<p class="eyebrow">Guests</p>
				<h2 class="title" id="{uid}-guests">Invite a client to one board</h2>
				<p class="lede">
					Team includes up to ten guests, and a guest sees only the board you share.
				</p>
			</div>
		</section>
	{:else if fixture.id === 'lido'}
		<Subject {...fixture.props} background={lido} labelledby="{uid}-title">
			{@render intro(
				'Northfield Lido',
				'Lanes open at 6:30 every weekday',
				`${uid}-title`,
				'Eight 50 m lanes, heated to 26 °C from May to September. Book a lane up to seven days ahead, or swim in the two unbooked lanes by the steps.'
			)}
			<a class="button" href="/book">Book a lane</a>
		</Subject>
	{:else if fixture.id === 'overlay-light'}
		<Subject {...fixture.props} background={lido} labelledby="{uid}-title">
			{@render intro(
				'Swimming lessons',
				'Lessons for children from age four',
				`${uid}-title`,
				'Small groups of six on Saturday mornings, in the shallow end with two teachers. Ten weeks for £85, starting 12 April.'
			)}
			<a class="button" href="/lessons">See lesson times</a>
		</Subject>
	{:else if fixture.id === 'missing-media'}
		<Subject {...fixture.props} background={missing} labelledby="{uid}-title">
			{@render intro(
				'Timelines',
				'Move one date and the whole quarter follows',
				`${uid}-title`,
				'Halcyon draws the dependencies between cards, so a slipped launch moves everything that waits on it. Timelines come with Team at $12 per seat per month.'
			)}
			<a class="button" href="/timelines">See how timelines work</a>
		</Subject>
	{:else if fixture.id === 'breakout'}
		<article class="article" aria-labelledby="{uid}-post">
			<p class="eyebrow">Halcyon blog</p>
			<h1 class="title" id="{uid}-post">How we plan a quarter in one afternoon</h1>
			<p class="body">
				We start with the board, not the calendar. Every card that might ship this quarter goes on
				one board, with an owner and a rough size, before anyone talks about dates.
			</p>
			<Subject {...fixture.props} background={quarter} labelledby="{uid}-title">
				{@render intro(
					'The rule we keep',
					'Nothing gets a date until it has an owner',
					`${uid}-title`,
					'Cards without an owner stay on the board and off the timeline, so the plan never promises work nobody has agreed to do.'
				)}
			</Subject>
			<p class="body">
				Then we drag the owned cards onto the timeline. Halcyon draws the links between them, and
				the first conflict usually shows up within ten minutes: two launches that need the same
				designer in the same week.
			</p>
		</article>
	{:else if fixture.id === 'long-content'}
		<Subject {...fixture.props} background={quarter} labelledby="{uid}-title">
			{@render intro(
				'Importing from spreadsheets, trackers and other planning tools',
				'Bring three years of roadmaps, milestones, owners, dependencies and archived boards across from your old planning tool without retyping a single card',
				`${uid}-title`,
				'Export a CSV from your current tool, upload it on the import page and map its columns to Halcyon fields. Owners are matched by email address, dates keep their time zone, and anything Halcyon cannot place goes to a holding board for you to sort by hand. Send large exports to imports.halcyon-planning-workspace.example/uploads/csv-and-json-migrations-2026.'
			)}
			<a class="button" href="/import">Start an import</a>
		</Subject>
	{:else if fixture.id === 'empty'}
		<!-- An empty snippet: the band renders its padding and surface with nothing in it. -->
		<!-- eslint-disable-next-line svelte/no-useless-children-snippet -->
		<Subject {...fixture.props}>{#snippet children()}{/snippet}</Subject>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	/* Content spacing uses four values: 8, 16, 24 and 32 px. */
	.scene {
		color: #18181b;
	}

	/* A plain sticky bar on the page's edge: gutters on the bar, the 1152 px measure inside. */
	.bar {
		position: sticky;
		inset-block-start: 0;
		z-index: 1;
		padding-inline: 16px;
		background: #ffffff;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.08);
	}
	.bar-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		max-width: 72rem;
		height: 64px;
		margin-inline: auto;
	}
	.wordmark {
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.bar-links {
		display: flex;
		gap: 8px;
		margin: 0;
		margin-inline-end: -8px;
		padding: 0;
		list-style: none;
	}
	.bar-links a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding-inline: 8px;
		border-radius: 6px;
		font-size: 14px;
		font-weight: 500;
		color: #52525b;
		text-decoration: none;
		transition: color 120ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.bar-links a:hover {
			color: #18181b;
		}
	}
	.bar-links a:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	/* The bar keeps one link on a phone, so the wordmark and the link never crowd. */
	@media (max-width: 639.98px) {
		.bar-links li:not(:last-child) {
			display: none;
		}
	}

	/* Plain page sections around the colour band, on the same gutters and measure. */
	.page {
		padding: 64px 16px;
	}
	.page-inner {
		max-width: 72rem;
		margin-inline: auto;
	}

	.eyebrow {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-wrap: balance;
		color: var(--full-bleed-tone-muted, #52525b);
	}
	.title {
		max-width: 36rem;
		margin: 8px 0 0;
		font-size: 30px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
		overflow-wrap: break-word;
		color: var(--full-bleed-tone-ink, #18181b);
	}
	.lede {
		max-width: 32rem;
		margin: 16px 0 0;
		font-size: 16px;
		line-height: 1.6;
		text-wrap: pretty;
		overflow-wrap: anywhere;
		color: var(--full-bleed-tone-muted, #52525b);
	}
	.button {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: 32px;
		padding-inline: 20px;
		border-radius: 8px;
		background: var(--full-bleed-tone-ink);
		font-size: 16px;
		font-weight: 500;
		color: var(--full-bleed-tone-surface);
		text-decoration: none;
		transition:
			background-color 120ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.button:hover {
			background: color-mix(
				in oklab,
				var(--full-bleed-tone-ink) 88%,
				var(--full-bleed-tone-surface)
			);
		}
	}
	.button:active {
		transform: scale(0.98);
	}
	.button:focus-visible {
		outline: 2px solid var(--full-bleed-tone-ink);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.button,
		.bar-links a {
			transition: none;
		}
		.button:active {
			transform: none;
		}
	}
	@media (min-width: 640px) {
		.bar,
		.page {
			padding-inline: 24px;
		}
		.page {
			padding-block: 96px;
		}
		.title {
			font-size: 36px;
			line-height: 1.15;
		}
		.lede {
			font-size: 18px;
			line-height: 1.5;
		}
	}
	@media (min-width: 1024px) {
		.bar,
		.page {
			padding-inline: 32px;
		}
		/* The image bands carry a display title; plain page sections stay at section size. */
		.scene :global(.full-bleed-section[data-overlay] .title) {
			max-width: 40rem;
			font-size: 48px;
			line-height: 1.08;
			letter-spacing: -0.022em;
		}
	}
	.scene[dir='rtl'] .eyebrow,
	.scene[dir='rtl'] .title,
	.scene[dir='rtl'] .wordmark {
		letter-spacing: 0 !important;
	}
	/* Arabic has no case, so the label takes a size step instead of caps. */
	.scene[dir='rtl'] .eyebrow {
		font-size: 14px;
		text-transform: none;
	}

	/* The article column the breakout band escapes: 672 px, centred, gutters on phones. */
	.article {
		max-width: 42rem;
		margin-inline: auto;
		padding: 64px 16px;
	}
	.article > .title {
		color: #18181b;
	}
	.article > .eyebrow {
		color: #52525b;
	}
	/* The drawn timeline's early bars and today line belong beside the copy, not behind it: on a
	   phone the crop keeps the start of the quarter, and right to left it mirrors with the page. */
	@media (max-width: 639.98px) {
		.quarter {
			object-position: 20% 50%;
		}
	}
	.scene[dir='rtl'] .quarter {
		transform: scaleX(-1);
	}

	/* The band leaves the column with more air than a paragraph break. */
	.article > :global(.full-bleed-section) {
		margin-block: 48px;
	}
	/* Article prose held to about 65 characters inside the column. */
	.body {
		max-width: 34rem;
		margin: 24px 0;
		font-size: 18px;
		line-height: 1.6;
		text-wrap: pretty;
		color: #52525b;
	}
	@media (min-width: 640px) {
		.article {
			padding-inline: 0;
		}
	}
</style>
