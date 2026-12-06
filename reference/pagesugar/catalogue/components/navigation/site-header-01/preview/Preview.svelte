<script lang="ts">
	import { onMount, type Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	let root = $state<HTMLElement>();

	const brandName = $derived(String((fixture.props.brand as { name?: string })?.name ?? ''));
	const currentPath = $derived(String(fixture.props.currentPath ?? '/'));
	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : undefined);
	const withLogo = $derived(fixture.id !== 'no-logo');
	const withActions = $derived(!['few-items', 'empty'].includes(fixture.id));
	const signInLabel = $derived(rtl ? 'تسجيل الدخول' : 'Sign in');

	/*
	 * The page under the header reads like the illustrative product's own page for the current
	 * path, so the current-location marker and the page agree. Plain, specific, no proof.
	 */
	interface PageCopy {
		eyebrow: string;
		title: string;
		lede: string;
		/** A framed table for this page; pages without one show the product board. */
		table?: { name: string; views?: string[]; rows: string[][] };
	}
	const pages: Record<string, PageCopy> = {
		'/': {
			eyebrow: 'Halcyon 3',
			title: 'One workspace for the whole team',
			lede: 'Boards, timelines and shared docs for teams of two to two hundred. Halcyon 3 ships in October.'
		},
		'/product/features': {
			eyebrow: 'Features',
			title: 'Plan, track and write in one workspace',
			lede: 'Boards, timelines and shared docs with one set of permissions. Move cards from Backlog to Done as work progresses.'
		},
		'/pricing': {
			eyebrow: 'Pricing',
			title: 'Per-seat plans, billed monthly or yearly',
			lede: 'Starter is free for up to three people. Team is $12 per seat per month, or $120 per seat per year.',
			table: {
				name: 'Plans',
				views: ['Monthly', 'Yearly'],
				rows: [
					['Starter', 'Up to three people, unlimited boards', '$0'],
					['Team', 'Timelines, guests and automations', '$12 per seat'],
					['Business', 'SSO, audit log and priority support', '$24 per seat']
				]
			}
		},
		'/product/security': {
			eyebrow: 'Security',
			title: 'How Halcyon stores and protects your work',
			lede: 'Data is encrypted at rest with AES-256 and in transit with TLS 1.3. Backups run every six hours to a second region.',
			table: {
				name: 'Security overview',
				rows: [
					['Encryption', 'AES-256 at rest, TLS 1.3 in transit'],
					['Backups', 'Every six hours, to a second region'],
					['Access', 'Single sign-on, two-factor and an audit log'],
					['Data residency', 'Frankfurt or Virginia, chosen per workspace']
				]
			}
		},
		'/docs': {
			eyebrow: 'Documentation',
			title: 'Guides, API reference and release notes',
			lede: 'Start with the ten-minute setup, then read the API reference for the endpoints your integration needs.',
			table: {
				name: 'Contents',
				rows: [
					['Ten-minute setup', 'Create a workspace and invite your team'],
					['API reference', 'REST endpoints, webhooks and rate limits'],
					['Release notes', 'Halcyon 2.4, 3 October']
				]
			}
		},
		'/guides': {
			eyebrow: 'Guides',
			title: 'Step-by-step guides for common workflows',
			lede: 'Sprint planning, release checklists and reporting, each written for one role and one afternoon.',
			table: {
				name: 'All guides',
				rows: [
					['Sprint planning', 'For team leads', '40 min'],
					['Release checklists', 'For engineers', '25 min'],
					['Reporting', 'For managers', '30 min']
				]
			}
		},
		'/about': {
			eyebrow: 'About',
			title: 'A team of nine, building Halcyon since 2019',
			lede: 'Halcyon is independent, profitable and based in Lisbon and Cape Town. This page is who we are and how to reach us.',
			table: {
				name: 'Company',
				rows: [
					['Founded', '2019'],
					['Team', 'Nine people in Lisbon and Cape Town'],
					['Contact', 'hello@halcyon.example']
				]
			}
		}
	};
	const localised: Record<string, PageCopy> = {
		ar: {
			eyebrow: 'الأمان',
			title: 'كيف نخزّن عملك ونحميه',
			lede: 'تُشفَّر البيانات أثناء التخزين بمعيار AES-256 وأثناء النقل عبر TLS 1.3، وتُنسخ احتياطياً كل ست ساعات إلى منطقة ثانية.',
			table: {
				name: 'نظرة عامة على الأمان',
				rows: [
					['التشفير', 'AES-256 أثناء التخزين وTLS 1.3 أثناء النقل'],
					['النسخ الاحتياطي', 'كل ست ساعات إلى منطقة ثانية'],
					['الوصول', 'تسجيل دخول موحّد وسجل تدقيق']
				]
			}
		}
	};
	/* The English pages are written for Halcyon; a fixture with another brand reads as that brand's page. */
	const named = (text: string) =>
		lang || !brandName ? text : text.replaceAll('Halcyon', brandName);
	const page = $derived.by(() => {
		const copy = (lang && localised[lang]) ?? pages[currentPath] ?? pages['/'];
		return {
			eyebrow: named(copy.eyebrow),
			title: named(copy.title),
			lede: named(copy.lede),
			table: copy.table && {
				...copy.table,
				name: named(copy.table.name),
				rows: copy.table.rows.map((row) => row.map(named))
			}
		};
	});
	/*
	 * The product surface beside the hero: one board from the illustrative product, drawn in markup.
	 * It is decoration for the page under the header, so it is hidden from assistive technology.
	 */
	interface Board {
		name: string;
		views: string[];
		columns: { name: string; cards: string[][] }[];
	}
	const board: Board = {
		name: 'Q4 roadmap',
		views: ['Board', 'Timeline', 'Docs'],
		columns: [
			{
				name: 'Backlog',
				cards: [
					['Calendar sync', 'MR · 4 Nov'],
					['Board templates', 'TN · 11 Nov'],
					['Offline mode', 'AK · 18 Nov']
				]
			},
			{
				name: 'Doing',
				cards: [
					['Timeline filters', 'AK · 14 Oct'],
					['Guest seats', 'MR · 21 Oct'],
					['Audit log export', 'JS · 28 Oct']
				]
			},
			{
				name: 'Review',
				cards: [
					['Faster search index', 'TN · 9 Oct'],
					['Slack summaries', 'AK · 11 Oct']
				]
			},
			{
				name: 'Done',
				cards: [
					['Card dependencies', 'MR · 2 Oct'],
					['CSV reports', 'JS · 30 Sep'],
					['Two-factor sign-in', 'TN · 26 Sep']
				]
			}
		]
	};

	/* The sticky fixture needs a page long enough to scroll, so it carries the whole features page. */
	interface Section {
		title: string;
		copy: string;
		rows: string[][];
	}
	const sections: Section[] = $derived(
		fixture.id === 'sticky'
			? [
					{
						title: 'Boards',
						copy: 'Every project is a board of cards with an owner, a due date and a status. Drag a card between columns and the timeline updates on its own.',
						rows: [
							['Columns', 'Backlog, Doing, Review and Done, or your own'],
							['Cards', 'Owner, due date, status, checklist and files'],
							['Views', 'Board, list or calendar over the same cards']
						]
					},
					{
						title: 'Timelines',
						copy: 'The timeline shows every board on one calendar. Filter by team or by owner, and drag a bar to move a deadline.',
						rows: [
							['Zoom', 'Week, month or quarter'],
							['Filters', 'Team, owner, label and status'],
							['Dependencies', 'Link two cards and the later one moves with the first']
						]
					},
					{
						title: 'Shared docs',
						copy: 'Specs, meeting notes and decisions live next to the work they describe, with the same permissions as the board.',
						rows: [
							['Editing', 'Several people at once, with comments in the margin'],
							['History', 'Every version kept for ninety days'],
							['Linking', 'Mention a card and its status shows inline']
						]
					},
					{
						title: 'Automations',
						copy: 'Rules run when something changes on a board, so routine moves do not need a person.',
						rows: [
							['On merge', 'Move the card to Done when its pull request merges'],
							['On review', 'Assign a reviewer when a card enters Review'],
							['On Friday', 'Post a summary of the week to a channel']
						]
					},
					{
						title: 'Reporting',
						copy: 'Cycle time, throughput and open work by owner, for any date range.',
						rows: [
							['Cycle time', 'From first move to Done, per card and per board'],
							['Throughput', 'Cards finished per week'],
							['Export', 'CSV for any report and any range']
						]
					},
					{
						title: 'Permissions',
						copy: 'Workspaces, teams and guests, with one place to see who can open what.',
						rows: [
							['Guests', 'See one board and nothing else'],
							['Teams', 'Share boards and docs by default'],
							['Admins', 'Read an audit log of every change']
						]
					},
					{
						title: 'Integrations',
						copy: named(
							'Halcyon connects to the tools a team already uses, and offers an API for the rest.'
						),
						rows: [
							['Chat', 'Slack notifications per board'],
							['Code', 'GitHub pull requests linked to cards'],
							['API', 'REST endpoints and webhooks']
						]
					},
					{
						title: 'Release notes',
						copy: named('Halcyon 2.4 shipped on 3 October.'),
						rows: [
							['Card dependencies', 'Link two cards and the later one moves with the first'],
							['CSV reports', 'Export any report for any date range'],
							['Two-factor sign-in', 'Codes from an authenticator app']
						]
					}
				]
			: []
	);

	/*
	 * The default fixture shows the header at its best: the first dropdown open, so the one elevated
	 * surface is in view. `dropdown-open` and `drawer-open` open the state they are named after.
	 * The dropdown opens at once (its button is server-rendered); the menu button only exists after
	 * the header has hydrated, so that path retries shortly after, and again when the breakpoint changes.
	 */
	onMount(() => {
		if (!['default', 'dropdown-open', 'drawer-open'].includes(fixture.id)) return;
		const selector =
			fixture.id === 'drawer-open'
				? 'button[aria-controls$="-drawer"]'
				: 'nav button[aria-expanded]';
		const apply = () => {
			const button = root?.querySelector<HTMLButtonElement>(selector);
			if (
				button &&
				button.offsetParent !== null &&
				button.getAttribute('aria-expanded') !== 'true'
			) {
				button.click();
			}
		};
		apply();
		const timer = setTimeout(apply, 50);
		const desktop = window.matchMedia('(min-width: 64rem)');
		const onChange = () => setTimeout(apply, 50);
		desktop.addEventListener('change', onChange);
		return () => {
			clearTimeout(timer);
			desktop.removeEventListener('change', onChange);
		};
	});
</script>

{#snippet logo()}
	<svg class="logo-mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
		<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
		<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" fill="var(--_surface, #fff)" />
	</svg>
	<span class="logo-text">{brandName}</span>
{/snippet}

{#snippet actions()}
	<a href="/signin" class="sign-in">{signInLabel}</a>
{/snippet}

<div bind:this={root} class="canvas" dir={rtl ? 'rtl' : undefined} {lang}>
	<Subject
		{...fixture.props}
		logo={withLogo ? logo : undefined}
		actions={withActions ? actions : undefined}
	/>
	<main class={sections.length ? 'page is-long' : 'page'}>
		<div class="hero">
			<div class="hero-copy">
				<p class="eyebrow">{page.eyebrow}</p>
				<h1 class="title">{page.title}</h1>
				<p class="lede">{page.lede}</p>
			</div>
			{#if page.table}
				<!-- The page's own content, framed: a titled hairline table. -->
				<section class="surface" aria-label={page.table.name}>
					<div class="surface-bar">
						<span class="surface-name">{page.table.name}</span>
						{#if page.table.views}
							<span class="surface-views" aria-hidden="true">
								{#each page.table.views as view, index (view)}
									<span class={index === 0 ? 'surface-view is-current' : 'surface-view'}
										>{view}</span
									>
								{/each}
							</span>
						{/if}
					</div>
					<ul class="surface-table" role="list">
						{#each page.table.rows as [name, detail, value] (name)}
							<li class="surface-row">
								<span class="surface-row-name">{name}</span>
								<span class="surface-row-detail">{detail}</span>
								{#if value}<span class="surface-row-value">{value}</span>{/if}
							</li>
						{/each}
					</ul>
				</section>
			{:else}
				<!-- The product board is an illustration, so it is hidden from assistive technology. -->
				<div class="surface" aria-hidden="true">
					<div class="surface-bar">
						<span class="surface-name">{board.name}</span>
						<span class="surface-views">
							{#each board.views as view, index (view)}
								<span class={index === 0 ? 'surface-view is-current' : 'surface-view'}>{view}</span>
							{/each}
						</span>
					</div>
					<div class="surface-columns">
						{#each board.columns as column (column.name)}
							<div class="surface-column">
								<p class="surface-heading">
									<span>{column.name}</span><span class="surface-count">{column.cards.length}</span>
								</p>
								{#each column.cards as [title, meta] (title)}
									<div class="surface-card">
										<span class="surface-card-title">{title}</span>
										<span class="surface-card-meta">{meta}</span>
									</div>
								{/each}
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</div>
		<div class="sections">
			{#each sections as section (section.title)}
				<section class="section">
					<h2 class="section-title">{section.title}</h2>
					<p class="section-copy">{section.copy}</p>
					<ul class="rows section-rows" role="list">
						{#each section.rows as [name, detail] (name)}
							<li class="row">
								<span class="row-name">{name}</span>
								<span class="row-detail">{detail}</span>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</main>
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. Spacing stays on 4, 8, 12, 16, 24 and 48. */
	.logo-mark {
		flex: none;
		margin-inline-end: 8px;
	}
	.logo-text {
		min-width: 0;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}
	.sign-in {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 8px 4px;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		color: var(--_text-2, inherit);
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (min-width: 64rem) and (pointer: fine) {
		.sign-in {
			min-height: 36px;
		}
	}
	.sign-in:hover {
		color: var(--_text, inherit);
	}
	.sign-in:active {
		background: var(--_fill-pressed, rgb(0 0 0 / 0.12));
		transition-duration: 80ms;
	}
	.sign-in:focus-visible {
		outline: 2px solid var(--_accent, currentColor);
		outline-offset: 2px;
	}
	/* Tall enough that the header sits at the top of a real viewport, as it would on a site. */
	.page {
		margin: 0 auto;
		max-width: 80rem;
		min-height: 39rem;
		padding: 48px 16px;
		color: #52525b;
	}
	@media (min-width: 40rem) {
		.page {
			padding-inline: 24px;
		}
	}
	/* Copy on the start side, the product surface on the end side; one column below the desktop bar. */
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 48px;
	}
	/* On a desktop canvas the page is cut at one viewport, so the board runs off the fold as it would on a site. */
	@media (min-width: 64rem) {
		.page:not(.is-long) {
			height: 39rem;
			overflow: hidden;
		}
	}
	/* A framed board: hairline chrome, a quiet field, white cards. A 16 px frame with 12 px padding, so its cards take 4 px. */
	/* In dark mode the canvas colour carries past the preview's own box, so a taller viewport stays dark. */
	:global(.dark) .canvas {
		box-shadow: 0 0 0 100vmax #09090b;
	}
	.surface {
		overflow: hidden;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 16px;
		background: #fafafa;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.surface-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 12px;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		background: #ffffff;
	}
	.surface-name {
		font-size: 14px;
		font-weight: 600;
		color: #18181b;
	}
	.surface-views {
		display: flex;
		gap: 16px;
		font-weight: 500;
	}
	.surface-view.is-current {
		color: #18181b;
	}
	.surface-columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px 12px;
		padding: 12px;
	}
	@media (min-width: 48rem) {
		.surface-columns {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.surface-column {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}
	.surface-heading {
		display: flex;
		justify-content: space-between;
		margin: 0 0 4px;
		font-weight: 500;
		color: #52525b;
	}
	.surface-count {
		font-variant-numeric: tabular-nums;
		color: #71717a;
	}
	.surface-card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 4px;
		background: #ffffff;
	}
	.surface-card-title {
		overflow-wrap: anywhere;
		font-size: 13px;
		font-weight: 600;
		color: #18181b;
	}
	/* The table variant: white rows on the frame, a strong first column, values in tabular figures. */
	.surface-table {
		margin: 0;
		padding: 0 12px;
		list-style: none;
		background: #ffffff;
		font-size: 14px;
		line-height: 1.45;
		color: #52525b;
	}
	.surface-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0 16px;
		padding: 12px 0;
	}
	.surface-row + .surface-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}
	.surface-row-name {
		font-weight: 600;
		color: #18181b;
	}
	.surface-row-detail {
		grid-column: 1;
	}
	.surface-row-value {
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: center;
		font-variant-numeric: tabular-nums;
		font-weight: 500;
		color: #18181b;
	}
	@media (min-width: 40rem) {
		.surface-row {
			grid-template-columns: 16rem minmax(0, 1fr) auto;
		}
		.surface-row-detail {
			grid-column: 2;
		}
		.surface-row-value {
			grid-column: 3;
			grid-row: 1;
		}
	}
	.surface-card-meta {
		font-variant-numeric: tabular-nums;
	}
	.eyebrow {
		margin: 0;
		font-size: 12px;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 8px 0 0;
		max-width: 20ch;
		font-size: 30px;
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.02em;
		text-wrap: balance;
		color: #18181b;
	}
	@media (min-width: 64rem) {
		.title {
			font-size: 40px;
			line-height: 1.1;
			letter-spacing: -0.025em;
		}
	}
	.lede {
		margin: 12px 0 0;
		max-width: 48ch;
		font-size: 16px;
		line-height: 1.55;
		text-wrap: pretty;
	}
	/* One hairline list per section: a strong name column and its detail. */
	.rows {
		margin: 48px 0 0;
		padding: 0;
		max-width: 30rem;
		list-style: none;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
		line-height: 1.45;
	}
	.row {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0 16px;
		padding: 12px 0;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}
	.row-name {
		font-weight: 600;
		color: #18181b;
	}
	.row-detail {
		grid-column: 1;
	}
	@media (min-width: 40rem) {
		.row {
			grid-template-columns: 8rem 1fr;
		}
		.row-detail {
			grid-column: 2;
		}
	}
	/* The long page uses the desktop width: two columns of sections, one on smaller screens. */
	.sections {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0 48px;
	}
	@media (min-width: 64rem) {
		.sections {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.section {
		margin-top: 48px;
	}
	.section-copy {
		max-width: 48ch;
	}
	.section-rows {
		margin-top: 24px;
	}
	/* Arabic sets wider per character, so its measure is capped tighter to stay under 70 characters. */
	[lang='ar'] .lede,
	[lang='ar'] .section-copy {
		max-width: 40ch;
	}
	[lang='ar'] .title {
		letter-spacing: 0;
	}
	.section-title {
		margin: 0;
		font-size: 20px;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
		color: #18181b;
	}
	.section-copy {
		margin: 8px 0 0;
		font-size: 16px;
		line-height: 1.55;
		text-wrap: pretty;
	}
	:global(.dark) .page,
	:global(.dark) .eyebrow {
		color: #a1a1aa;
	}
	:global(.dark) .title,
	:global(.dark) .section-title,
	:global(.dark) .row-name {
		color: #fafafa;
	}
	:global(.dark) .surface {
		border-color: rgb(255 255 255 / 0.1);
		background: #0f0f11;
		color: #a1a1aa;
	}
	:global(.dark) .surface-table {
		background: #18181b;
		color: #a1a1aa;
	}
	:global(.dark) .surface-row + .surface-row {
		border-color: rgb(255 255 255 / 0.1);
	}
	:global(.dark) .surface-row-name,
	:global(.dark) .surface-row-value {
		color: #fafafa;
	}
	:global(.dark) .surface-bar,
	:global(.dark) .surface-card {
		border-color: rgb(255 255 255 / 0.1);
		background: #18181b;
	}
	:global(.dark) .surface-name,
	:global(.dark) .surface-view.is-current,
	:global(.dark) .surface-card-title {
		color: #fafafa;
	}
	:global(.dark) .surface-heading {
		color: #d4d4d8;
	}
	:global(.dark) .surface-count {
		color: #a1a1aa;
	}
	:global(.dark) .rows,
	:global(.dark) .row {
		border-color: rgb(255 255 255 / 0.1);
	}
</style>
