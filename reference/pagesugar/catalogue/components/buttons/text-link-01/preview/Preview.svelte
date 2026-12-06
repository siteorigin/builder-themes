<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Link, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	const guides = [
		{
			title: 'Plan a quarter on one timeline',
			text: 'Set the quarter’s dates, drag cards onto lanes and share the view with guests.',
			meta: '6 min read'
		},
		{
			title: 'Invite guests without opening every board',
			text: 'Guests see one board and its timeline, and can comment on cards.',
			meta: '4 min read'
		},
		{
			title: 'Move a roadmap over from a spreadsheet',
			text: 'Import a CSV, map its columns to card fields and keep the due dates.',
			meta: '8 min read'
		}
	];
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default'}
		<div class="docs">
			<nav class="rail" aria-labelledby="{uid}-rail">
				<h2 class="heading" id="{uid}-rail">Guides</h2>
				<ul class="list rail-list">
					<li><Link href="#start" tone="muted" underline="hover">Getting started</Link></li>
					<li><Link href="#boards" tone="muted" underline="hover">Boards and lanes</Link></li>
					<li><Link href="#timelines" tone="muted" underline="hover">Timelines</Link></li>
					<li>
						<Link href="#guests" tone="muted" underline="hover" current>Guest access</Link>
					</li>
					<li><Link href="#billing" tone="muted" underline="hover">Billing and seats</Link></li>
				</ul>
			</nav>
			<article class="article" aria-labelledby="{uid}-title">
				<p class="meta">Help centre · Sharing</p>
				<h2 class="title" id="{uid}-title">Invite guests to a board</h2>
				<p class="body">
					Guests can open one board, comment on its cards and follow its timeline. They can’t move
					cards or see your other boards. Invite them from <Link href="#board-settings" {...p}
						>board settings</Link
					>, or send a <Link href="#timeline-link" {...p}>read-only timeline link</Link> to people who
					only need the dates.
				</p>
				<p class="action">
					<Link href="#guest-permissions" icon="arrow" underline="hover"
						>See what guests can and can’t do</Link
					>
				</p>
			</article>
		</div>
	{:else if fixture.id === 'tones'}
		<div class="stack">
			<p class="body">
				<span class="label">accent</span>
				Boards hold cards in lanes. Group them by quarter from
				<Link href="#lanes" {...p}>lane settings</Link>.
			</p>
			<p class="note">
				<span class="label">inherit</span>
				Guest links stop working when you archive a board.
				<Link href="#archive" tone="inherit" {...p}>Restore an archived board</Link>.
			</p>
			<p class="footnote">
				<span class="label">muted</span>
				Starter is free for up to three people. Seats are billed monthly; see
				<Link href="#billing" tone="muted" {...p}>billing and seats</Link>.
			</p>
		</div>
	{:else if fixture.id === 'standalone'}
		<nav class="footer" aria-label="Footer">
			<div class="column">
				<h2 class="heading">Product</h2>
				<ul class="list">
					<li><Link href="#boards" {...p}>Boards</Link></li>
					<li><Link href="#timelines" {...p}>Timelines</Link></li>
					<li><Link href="#guests" {...p}>Guest access</Link></li>
					<li><Link href="#pricing" {...p}>Pricing</Link></li>
					<li><Link href="#changelog" {...p}>Changelog</Link></li>
				</ul>
			</div>
			<div class="column">
				<h2 class="heading">Help</h2>
				<ul class="list">
					<li><Link href="#guides" {...p}>Guides</Link></li>
					<li><Link href="#api" {...p}>API reference</Link></li>
					<li><Link href="#status" {...p}>System status</Link></li>
					<li><Link href="#support" {...p}>Contact support</Link></li>
				</ul>
			</div>
		</nav>
	{:else if fixture.id === 'current'}
		<nav class="sidebar" aria-labelledby="{uid}-guides">
			<h2 class="heading" id="{uid}-guides">Guides</h2>
			<ul class="list">
				<li><Link href="#start" {...p}>Getting started</Link></li>
				<li><Link href="#boards" {...p}>Boards and lanes</Link></li>
				<li><Link href="#timelines" current {...p}>Timelines</Link></li>
				<li><Link href="#guests" {...p}>Guest access</Link></li>
				<li><Link href="#billing" {...p}>Billing and seats</Link></li>
			</ul>
		</nav>
	{:else if fixture.id === 'action'}
		<div class="stack">
			<p class="action">
				<Link href="#guide" icon="arrow" underline="hover" {...p}>Read the guest access guide</Link>
			</p>
			<p class="action">
				<Link href="#all" icon="back" underline="hover" {...p}>Back to all guides</Link>
			</p>
			<p class="action">
				<Link href="#settings" icon="chevron" tone="inherit" underline="hover" {...p}
					>Timeline settings</Link
				>
			</p>
		</div>
	{:else if fixture.id === 'stretched'}
		<section aria-labelledby="{uid}-rows">
			<h2 class="heading" id="{uid}-rows">Guides for new teams</h2>
			<ul class="rows" role="list">
				{#each guides as guide (guide.title)}
					<li class="row">
						<h3 class="row-title"><Link href="#guide" {...p}>{guide.title}</Link></h3>
						<p class="row-text">{guide.text}</p>
						<p class="meta">{guide.meta}</p>
					</li>
				{/each}
			</ul>
		</section>
	{:else if fixture.id === 'external'}
		<div class="stack">
			<p class="action">
				<Link href="https://jsonapi.org" underline="hover" {...p}>JSON:API specification</Link>
			</p>
			<p class="action">
				<Link href="https://status.example.com" newTab underline="hover" {...p}
					>Halcyon system status</Link
				>
			</p>
			<p class="action">
				<Link
					href="https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html"
					newTab
					underline="hover"
					{...p}>Understanding Success Criterion 1.4.1: Use of Color</Link
				>
			</p>
			<p class="body">
				Halcyon’s REST API follows the <Link href="https://jsonapi.org" {...p}
					>JSON:API specification</Link
				>, including its rules for paging through long lists.
			</p>
		</div>
	{:else if fixture.id === 'visited'}
		<p class="body">
			You read <Link href="" {...p}>this page</Link> a moment ago, so its link takes the visited colour.
			<Link href="#set-up-timelines" {...p}>Set up timelines</Link> is still unread.
		</p>
	{:else if fixture.id === 'long'}
		<p class="body">
			Before you archive the board, <Link href="#export" {...p}
				>download the Q4 roadmap as a spreadsheet with every card, comment and due date</Link
			> and keep it with your records.
		</p>
	{:else if fixture.id === 'clinic'}
		<article class="article" aria-labelledby="{uid}-clinic">
			<p class="meta">Harbourside Dental · New patients</p>
			<h2 class="title" id="{uid}-clinic">Your first visit</h2>
			<p class="body">
				Please fill in the <Link href="#history" {...p}>medical history form</Link> before you come. We’re
				on Quay Street, opposite the ferry terminal:
				<Link href="https://maps.example.com/harbourside" newTab icon="external" {...p}
					>directions</Link
				>.
			</p>
			<p class="action">
				<Link href="#book" icon="arrow" underline="hover">Book a check-up</Link>
			</p>
		</article>
	{:else if rtl}
		<article class="article" aria-labelledby="{uid}-rtl">
			<p class="meta">مركز المساعدة · المشاركة</p>
			<h2 class="title" id="{uid}-rtl">دعوة ضيوف إلى لوحة</h2>
			<p class="body">
				يستطيع الضيوف فتح لوحة واحدة والتعليق على بطاقاتها ومتابعة جدولها الزمني. ادعُهم من <Link
					href="#settings"
					{...p}>إعدادات اللوحة</Link
				>، أو أرسل <Link href="#timeline" {...p}>رابط الجدول الزمني للقراءة فقط</Link> لمن يحتاج إلى التواريخ
				فقط.
			</p>
			<p class="action">
				<Link href="#guide" icon="arrow" underline="hover">اقرأ دليل وصول الضيوف</Link>
			</p>
		</article>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 34rem;
		color: #18181b;
	}
	/* The default scene is a guides page: a rail of quiet links beside the article. */
	.stage:has(.docs) {
		max-width: 52rem;
	}
	.docs {
		display: grid;
		gap: 32px;
	}
	.list.rail-list {
		flex-direction: row;
		flex-wrap: wrap;
		gap: 12px 20px;
	}
	.article .body {
		max-width: 30em;
	}
	@media (min-width: 640px) {
		.docs {
			grid-template-columns: 12rem minmax(0, 1fr);
		}
		.list.rail-list {
			flex-direction: column;
			gap: 12px;
		}
	}
	.article {
		display: flex;
		flex-direction: column;
	}
	.meta {
		margin: 0;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
	}
	.title {
		margin: 8px 0 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
	.body,
	.note,
	.footnote {
		margin: 0;
		font-size: 16px;
		line-height: 1.6;
		color: #52525b;
		text-wrap: pretty;
	}
	.title + .body {
		margin-top: 12px;
	}
	.note .label {
		color: #52525b;
	}
	.note {
		padding: 12px 16px;
		border-radius: 8px;
		background: #f4f4f5;
		color: #18181b;
		font-size: 14px;
		line-height: 1.5;
	}
	.footnote {
		font-size: 13px;
		line-height: 1.5;
		color: #71717a;
	}
	.label {
		display: block;
		margin-bottom: 6px;
		font-size: 11px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.action {
		margin: 0;
		font-size: 15px;
		line-height: 1.5;
		font-weight: 500;
	}
	.body + .action {
		margin-top: 24px;
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.footer {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 32px;
	}
	.heading {
		margin: 0;
		font-size: 14px;
		line-height: 1.35;
		font-weight: 600;
		color: #18181b;
	}
	.list {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
		font-size: 14px;
		line-height: 1.5;
	}
	/* On touch screens the rows sit 44 px apart, so the links' hit areas never overlap. */
	@media (pointer: coarse) {
		.list,
		.list.rail-list {
			row-gap: 24px;
		}
	}
	.sidebar {
		max-width: 16rem;
	}
	.rows {
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
		border-radius: 12px;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
		background: #fff;
	}
	.row {
		position: relative;
		padding: 16px 20px;
		--text-link-card-radius: 0;
	}
	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.row:first-child {
		border-radius: 12px 12px 0 0;
		--text-link-card-radius: 12px 12px 0 0;
	}
	.row:last-child {
		border-radius: 0 0 12px 12px;
		--text-link-card-radius: 0 0 12px 12px;
	}
	/* The whole row is the link, so the row answers the pointer, not just the title. */
	@media (hover: hover) {
		.row:has(:global(a:hover)) {
			background: #fafafa;
		}
	}
	.row-title {
		margin: 0;
		font-size: 16px;
		line-height: 1.4;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.row-text {
		margin: 4px 0 8px;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
	}
</style>
