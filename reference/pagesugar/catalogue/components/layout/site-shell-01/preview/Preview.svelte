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
	 * The shell draws no header, footer or page of its own, so the scene supplies them: a plain
	 * site header, a one-row footer and a real page for each example. None of it is exported.
	 */
	interface Scene {
		lang?: string;
		dir?: 'rtl';
		brand?: string;
		nav?: { label: string; current?: boolean }[];
		action?: string;
		banner?: { text: string; link: string };
		page: {
			eyebrow?: string;
			title: string;
			lede: string;
			/** Dated or labelled rows, set as one hairline list with a strong first column. */
			rows?: [string, string][];
			/** Sections with in-page links above them. */
			sections?: { id: string; title: string; body: string[] }[];
			links?: string[];
		};
		footer?: { note: string; links: string[] };
	}

	const halcyonNav = [
		{ label: 'Product' },
		{ label: 'Pricing' },
		{ label: 'Docs' },
		{ label: 'Changelog', current: true }
	];
	const halcyonFooter = { note: '© 2026 Halcyon', links: ['Privacy', 'Terms', 'Status'] };

	const scenes: Record<string, Scene> = {
		default: {
			brand: 'Halcyon',
			nav: halcyonNav,
			action: 'Sign in',
			page: {
				eyebrow: 'Changelog',
				title: 'What changed in Halcyon',
				lede: 'Every release, newest first. Features ship on Wednesdays; fixes go out when they are ready.',
				rows: [
					['2 Sep 2026', 'Timelines show the dependencies between cards'],
					['19 Aug 2026', 'Guests can comment on the boards they are invited to'],
					['5 Aug 2026', 'Board exports include archived cards']
				]
			},
			footer: halcyonFooter
		},
		'short-content': {
			brand: 'Halcyon',
			nav: halcyonNav.map(({ label }) => ({ label })),
			action: 'Sign in',
			page: {
				eyebrow: 'Error 404',
				title: 'This page has moved or no longer exists',
				lede: 'Check the address, or start again from the home page.',
				links: ['Go to the home page']
			},
			footer: halcyonFooter
		},
		'sticky-anchors': {
			brand: 'Halcyon',
			nav: [{ label: 'Product', current: true }, { label: 'Pricing' }, { label: 'Docs' }],
			action: 'Sign in',
			page: {
				eyebrow: 'Security',
				title: 'How Halcyon stores and protects your work',
				lede: 'What happens to a workspace’s data at rest, in transit and in a backup, and who can reach it.',
				sections: [
					{
						id: 'encryption',
						title: 'Encryption',
						body: [
							'Workspace data is encrypted at rest with AES-256 and in transit with TLS 1.3. Older protocol versions are refused.',
							'Encryption keys are held in a separate key service and rotated every 90 days.'
						]
					},
					{
						id: 'backups',
						title: 'Backups',
						body: [
							'Backups run every six hours to a second region and are kept for 35 days.',
							'Each month a backup is restored to a copy of production and checked card by card.'
						]
					},
					{
						id: 'access',
						title: 'Access',
						body: [
							'Every account can turn on two-factor authentication, and a workspace can require it.',
							'Business workspaces add single sign-on through SAML or OpenID Connect and an audit log of sign-ins and permission changes.'
						]
					},
					{
						id: 'residency',
						title: 'Data residency',
						body: [
							'A workspace stores its data in Frankfurt or Virginia, chosen when the workspace is created.',
							'Support can move a workspace between regions; the move takes about a day and boards stay readable throughout.'
						]
					}
				]
			},
			footer: halcyonFooter
		},
		'with-banner': {
			brand: 'Halcyon',
			nav: halcyonNav,
			action: 'Sign in',
			banner: {
				text: 'Halcyon 3 ships on 14 October with dependencies on timelines and a new board view.',
				link: 'Read the notes'
			},
			page: {
				eyebrow: 'Changelog',
				title: 'What changed in Halcyon',
				lede: 'Every release, newest first. Features ship on Wednesdays; fixes go out when they are ready.',
				rows: [
					['2 Sep 2026', 'Timelines show the dependencies between cards'],
					['19 Aug 2026', 'Guests can comment on the boards they are invited to']
				]
			},
			footer: halcyonFooter
		},
		'no-footer': {
			brand: 'Halcyon',
			action: 'Create a workspace',
			page: {
				title: 'Sign in to Halcyon',
				lede: 'Halcyon signs you in through your organisation’s single sign-on. You will come straight back to the board you were on.',
				links: ['Continue with single sign-on']
			}
		},
		clinic: {
			brand: 'Harbour Street Dental',
			nav: [{ label: 'Treatments' }, { label: 'Fees' }, { label: 'Opening hours', current: true }],
			action: 'Book a visit',
			page: {
				eyebrow: 'Opening hours',
				title: 'When the practice is open',
				lede: 'Routine appointments and emergency slots, Monday to Saturday. For a same-day emergency, call 01632 960 418 before 9 am.',
				rows: [
					['Monday to Thursday', '8:00 to 18:00'],
					['Friday', '8:00 to 16:00'],
					['Saturday', '9:00 to 13:00, emergencies only'],
					['Sunday', 'Closed']
				]
			},
			footer: {
				note: 'Harbour Street Dental, 14 Harbour Street, Portmere',
				links: ['Privacy', 'Complaints']
			}
		},
		'long-content': {
			brand: 'Halcyon',
			nav: halcyonNav.map(({ label }) => ({ label })),
			action: 'Sign in',
			banner: {
				text: 'Scheduled maintenance: on Saturday 3 October from 02:00 to 04:00 UTC, board exports and the public API will be unavailable while storage moves to a new cluster. Boards stay readable throughout.',
				link: 'Status page'
			},
			page: {
				eyebrow: 'Export reference',
				title:
					'Exporting a board with every archived card, comment, attachment and the full history of each timeline',
				lede: 'A full export arrives as one JSON file, for example halcyon-board-export-2026-09-30-roadmap-and-release-planning-archive.json, with attachments linked rather than embedded.',
				rows: [
					['Cards', 'Every card, including archived cards, with its column and position'],
					['Comments', 'Comment text, author initials and the date each comment was posted'],
					['Attachments', 'Links that stay valid for seven days after the export finishes'],
					['Timelines', 'Start and end dates, dependencies and every change to either']
				]
			},
			footer: halcyonFooter
		},
		rtl: {
			lang: 'ar',
			dir: 'rtl',
			brand: 'هالسيون',
			nav: [
				{ label: 'المنتج' },
				{ label: 'الأسعار' },
				{ label: 'التوثيق' },
				{ label: 'سجل التغييرات', current: true }
			],
			action: 'تسجيل الدخول',
			banner: {
				text: 'يصدر هالسيون 3 في 14 أكتوبر مع الاعتماديات على الجداول الزمنية وعرض جديد للوحات.',
				link: 'اقرأ الملاحظات'
			},
			page: {
				eyebrow: 'سجل التغييرات',
				title: 'ما الجديد في هالسيون',
				lede: 'كل إصدار، الأحدث أولًا. تصدر الميزات أيام الأربعاء، وتُنشر الإصلاحات عند جاهزيتها.',
				rows: [
					['2 سبتمبر 2026', 'تعرض الجداول الزمنية الاعتماديات بين البطاقات'],
					['19 أغسطس 2026', 'يمكن للضيوف التعليق على اللوحات التي دُعوا إليها']
				]
			},
			footer: { note: '© 2026 هالسيون', links: ['الخصوصية', 'الشروط', 'الحالة'] }
		},
		empty: {
			page: {
				title: 'Halcyon is down for scheduled maintenance',
				lede: 'We expect to be back by 04:00 UTC. Boards you have open will reconnect on their own.'
			}
		}
	};

	const scene = $derived(scenes[fixture.id] ?? scenes.default);
</script>

{#snippet header()}
	<div class="bar">
		<div class="wrap bar-row">
			<a href="/" class="brand">
				<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
					<rect width="20" height="20" rx="5" fill="currentColor" />
					<path
						d="M6.5 14V6m7 8V6m-7 4h7"
						stroke="#fff"
						stroke-width="1.75"
						stroke-linecap="round"
						fill="none"
					/>
				</svg>
				<span>{scene.brand}</span>
			</a>
			{#if scene.nav}
				<nav aria-label="Main" class="nav">
					<ul>
						{#each scene.nav as item (item.label)}
							<li>
								<a href="/" aria-current={item.current ? 'page' : undefined}>{item.label}</a>
							</li>
						{/each}
					</ul>
				</nav>
			{/if}
			{#if scene.action}
				<a href="/" class="action">{scene.action}</a>
			{/if}
		</div>
	</div>
{/snippet}

{#snippet banner()}
	<div class="notice">
		<p class="wrap notice-row">
			<span>{scene.banner?.text}</span>
			<a href="/">{scene.banner?.link}<span aria-hidden="true" class="arrow">→</span></a>
		</p>
	</div>
{/snippet}

{#snippet footer()}
	<div class="foot">
		<div class="wrap foot-row">
			<p>{scene.footer?.note}</p>
			<ul>
				{#each scene.footer?.links ?? [] as label (label)}
					<li><a href="/">{label}</a></li>
				{/each}
			</ul>
		</div>
	</div>
{/snippet}

<div lang={scene.lang} dir={scene.dir} class="scene">
	<Subject
		{...fixture.props}
		header={scene.brand ? header : undefined}
		banner={scene.banner ? banner : undefined}
		footer={scene.footer ? footer : undefined}
	>
		<div class="wrap page">
			<div class="intro">
				{#if scene.page.eyebrow}
					<p class="eyebrow">{scene.page.eyebrow}</p>
				{/if}
				<h1>{scene.page.title}</h1>
				<p class="lede">{scene.page.lede}</p>
				{#if scene.page.links}
					<p class="cta"><a href="/">{scene.page.links[0]}</a></p>
				{/if}
			</div>

			{#if scene.page.rows}
				<dl class="rows">
					{#each scene.page.rows as [term, detail] (term)}
						<div>
							<dt>{term}</dt>
							<dd>{detail}</dd>
						</div>
					{/each}
				</dl>
			{/if}

			{#if scene.page.sections}
				<nav aria-labelledby="toc-label" class="toc">
					<p id="toc-label" class="eyebrow">On this page</p>
					<ul>
						{#each scene.page.sections as section (section.id)}
							<li><a href="#{section.id}">{section.title}</a></li>
						{/each}
					</ul>
				</nav>
				{#each scene.page.sections as section (section.id)}
					<section id={section.id} aria-labelledby="{section.id}-title" class="doc">
						<h2 id="{section.id}-title">{section.title}</h2>
						{#each section.body as paragraph, i (i)}
							<p>{paragraph}</p>
						{/each}
					</section>
				{/each}
			{/if}
		</div>
	</Subject>
</div>

<style>
	/*
	 * Scoped CSS: the preview stylesheet does not scan wrappers for utilities. The scene is a
	 * plain site in zinc; none of it is exported. Spacing stays on 8, 16, 24, 32 and 48.
	 */
	.scene {
		--site-shell-min-height: 44rem;
		font-family: var(--font-sans, ui-sans-serif, system-ui, sans-serif);
		-webkit-font-smoothing: antialiased;
	}
	.wrap {
		max-width: 72rem;
		margin-inline: auto;
		padding-inline: 16px;
	}
	@media (min-width: 40rem) {
		.wrap {
			padding-inline: 24px;
		}
	}
	@media (min-width: 64rem) {
		.wrap {
			padding-inline: 32px;
		}
	}
	a {
		color: inherit;
		text-decoration: none;
		border-radius: 6px;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	a:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		column-gap: 24px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	p,
	h1,
	h2,
	dl,
	dd {
		margin: 0;
	}

	/* Header */
	.bar {
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.bar-row {
		display: flex;
		align-items: center;
		column-gap: 16px;
		height: 64px;
	}
	@media (min-width: 48rem) {
		.bar-row {
			column-gap: 32px;
		}
	}
	/* The mark sits level with the first line when a long name wraps: 12 + 20 + 12 = 44 px on one line. */
	.brand {
		display: inline-flex;
		align-items: flex-start;
		gap: 8px;
		min-width: 0;
		padding-block: 12px;
		line-height: 20px;
		color: #09090b;
		font-size: 16px;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.brand svg {
		flex: none;
	}
	.nav {
		display: none;
	}
	@media (min-width: 48rem) {
		.nav {
			display: block;
		}
	}
	.nav a,
	.foot a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 14px;
	}
	.nav a {
		color: #52525b;
	}
	.nav a:hover,
	.nav a[aria-current='page'] {
		color: #09090b;
	}
	.nav a[aria-current='page'] {
		font-weight: 500;
	}
	.action {
		display: inline-flex;
		flex: none;
		align-items: center;
		margin-inline-start: auto;
		white-space: nowrap;
		min-height: 44px;
		padding-inline: 16px;
		border-radius: 8px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
		color: #09090b;
		font-size: 14px;
		font-weight: 500;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.action:hover {
		background-color: #f4f4f5;
	}
	@media (min-width: 48rem) and (pointer: fine) {
		.action {
			min-height: 36px;
		}
	}

	/* Announcement */
	.notice {
		background: #09090b;
		color: #d4d4d8;
	}
	.notice-row {
		display: flex;
		flex-wrap: wrap;
		column-gap: 16px;
		padding-block: 8px;
		font-size: 14px;
		line-height: 24px;
		text-wrap: pretty;
	}
	.notice a {
		/* The padding reaches a 44 px target without making the bar taller. */
		display: inline-block;
		margin-block: -10px;
		padding-block: 10px;
		color: #fafafa;
		font-weight: 500;
	}
	.notice a:focus-visible {
		outline-color: #fafafa;
	}
	.arrow {
		display: inline-block;
		margin-inline-start: 8px;
	}
	.arrow:dir(rtl) {
		transform: scaleX(-1);
	}

	/* Page */
	.page {
		padding-block: 64px;
	}
	@media (min-width: 40rem) {
		.page {
			padding-block: 96px;
		}
	}
	.intro {
		max-width: 42rem;
	}
	.eyebrow {
		margin-block-end: 8px;
		color: #71717a;
		font-size: 12px;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	h1 {
		color: #09090b;
		font-size: 30px;
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.02em;
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	@media (min-width: 40rem) {
		h1 {
			font-size: 36px;
		}
	}
	/* 34rem holds an 18 px lede under 70 characters a line. */
	.lede {
		max-width: 34rem;
		margin-block-start: 16px;
		color: #52525b;
		font-size: 16px;
		line-height: 1.5;
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
	@media (min-width: 40rem) {
		.lede {
			font-size: 18px;
		}
	}
	.cta {
		margin-block-start: 32px;
	}
	.cta a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding-inline: 16px;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font-size: 14px;
		font-weight: 500;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.cta a:hover {
		background: #3f3f46;
	}
	.rows {
		max-width: 48rem;
		margin-block-start: 48px;
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
	}
	.rows > div {
		display: grid;
		gap: 8px;
		padding-block: 16px;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	@media (min-width: 40rem) {
		.rows > div {
			grid-template-columns: 12rem 1fr;
			gap: 32px;
		}
	}
	dt {
		color: #71717a;
		font-size: 14px;
		line-height: 24px;
		font-variant-numeric: tabular-nums;
	}
	dd {
		color: #09090b;
		font-size: 16px;
		line-height: 24px;
		text-wrap: pretty;
	}
	.toc {
		margin-block-start: 48px;
	}
	.toc a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: #09090b;
		font-size: 14px;
		font-weight: 500;
	}
	.doc {
		max-width: 42rem;
		margin-block-start: 48px;
	}
	.doc h2 {
		color: #09090b;
		font-size: 20px;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
	}
	.doc p {
		/* 32rem keeps a line of 16 px Inter under the 70 character measure. */
		max-width: 32rem;
		margin-block-start: 16px;
		color: #52525b;
		font-size: 16px;
		line-height: 1.6;
		text-wrap: pretty;
	}

	/* Footer: the shell sets its inherited colour to the muted tone. */
	.foot {
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
	}
	.foot-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: 32px;
		padding-block: 16px;
		font-size: 14px;
	}
	.foot a {
		justify-content: center;
		min-width: 44px;
	}
	.foot a:hover {
		color: #09090b;
	}

	.brand span,
	h1,
	.doc h2 {
		overflow-wrap: anywhere;
	}
	[dir='rtl'] .brand,
	[dir='rtl'] .eyebrow,
	[dir='rtl'] h1,
	[dir='rtl'] .doc h2 {
		letter-spacing: 0;
	}
</style>
